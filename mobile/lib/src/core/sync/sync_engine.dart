import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import '../connectivity/connectivity_service.dart';
import '../network/api_client.dart';
import 'sync_models.dart';
import 'sync_queue.dart';

/// Drains the [SyncQueue] whenever the device comes back online (or every
/// [_pollInterval] as a safety net). Each operation is replayed against the
/// API; transient failures are kept for retry, terminal client errors (4xx,
/// excluding 408/409/425/429) are surfaced as failed.
class SyncEngine extends ChangeNotifier {
  SyncEngine({
    required this.queue,
    required this.api,
    required this.connectivity,
  }) {
    connectivity.addListener(_onConnectivityChange);
    _timer = Timer.periodic(_pollInterval, (_) {
      if (connectivity.isOnline) {
        unawaited(syncNow());
      }
    });
  }

  static const Duration _pollInterval = Duration(minutes: 2);

  final SyncQueue queue;
  final ApiClient api;
  final ConnectivityService connectivity;

  bool _isSyncing = false;
  DateTime? _lastSyncedAt;
  Timer? _timer;

  bool get isSyncing => _isSyncing;
  DateTime? get lastSyncedAt => _lastSyncedAt;

  void _onConnectivityChange() {
    if (connectivity.isOnline) {
      unawaited(syncNow());
    }
  }

  /// Replay every queued operation. Safe to call concurrently; subsequent
  /// invocations short-circuit while one is already running.
  Future<void> syncNow() async {
    if (_isSyncing || !connectivity.isOnline) return;
    _isSyncing = true;
    notifyListeners();

    try {
      final pending = queue.all().where((op) => op.status != SyncStatus.synced).toList();
      for (final op in pending) {
        op.status = SyncStatus.syncing;
        await queue.update(op);

        try {
          final res = await _execute(op);
          if (res.statusCode != null && res.statusCode! >= 200 && res.statusCode! < 300) {
            await queue.markSynced(op);
          } else {
            await queue.markFailed(
              op,
              'HTTP ${res.statusCode}: ${_extractMessage(res.data)}',
            );
          }
        } on DioException catch (e) {
          // Network errors leave the op pending so it retries; client errors are failures.
          if (_isTransient(e)) {
            op.status = SyncStatus.pending;
            await queue.update(op);
          } else {
            await queue.markFailed(op, _dioMessage(e));
          }
        } catch (e) {
          await queue.markFailed(op, e.toString());
        }
      }
      _lastSyncedAt = DateTime.now();
    } finally {
      _isSyncing = false;
      notifyListeners();
    }
  }

  Future<Response> _execute(SyncOperation op) {
    switch (op.method.toUpperCase()) {
      case 'POST':
        return api.post(op.path, data: op.payload);
      case 'PUT':
        return api.put(op.path, data: op.payload);
      case 'PATCH':
        return api.patch(op.path, data: op.payload);
      case 'DELETE':
        return api.delete(op.path, data: op.payload);
      default:
        return api.get(op.path, query: op.payload);
    }
  }

  bool _isTransient(DioException e) {
    if (e.type == DioExceptionType.connectionError ||
        e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout ||
        e.type == DioExceptionType.sendTimeout) {
      return true;
    }
    final code = e.response?.statusCode ?? 0;
    return code == 408 || code == 425 || code == 429 || code >= 500;
  }

  String _dioMessage(DioException e) {
    final extra = _extractMessage(e.response?.data);
    if (extra.isNotEmpty) return extra;
    return e.message ?? e.type.name;
  }

  String _extractMessage(dynamic data) {
    if (data is Map) {
      for (final key in const ['detail', 'error', 'message']) {
        final v = data[key];
        if (v is String && v.isNotEmpty) return v;
      }
    }
    if (data is String && data.isNotEmpty) return data;
    return '';
  }

  @override
  void dispose() {
    _timer?.cancel();
    connectivity.removeListener(_onConnectivityChange);
    super.dispose();
  }
}
