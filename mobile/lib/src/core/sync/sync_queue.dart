import 'package:flutter/foundation.dart';
import 'package:hive_flutter/hive_flutter.dart';

import '../storage/local_storage.dart';
import 'sync_models.dart';

/// Persistent FIFO queue of pending mutations. Listens cheaply via
/// [ChangeNotifier] so the Sync Status screen can update in real time.
class SyncQueue extends ChangeNotifier {
  SyncQueue(this._storage);

  final LocalStorage _storage;

  Box get _box => _storage.box(HiveBoxes.syncQueue);
  Box get _history => _storage.box(HiveBoxes.syncHistory);

  List<SyncOperation> all() {
    return _box.values
        .map((raw) => SyncOperation.fromJson(Map<String, dynamic>.from(raw as Map)))
        .toList()
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  List<SyncOperation> history({int limit = 100}) {
    final items = _history.values
        .map((raw) => SyncOperation.fromJson(Map<String, dynamic>.from(raw as Map)))
        .toList()
      ..sort((a, b) => (b.lastAttemptAt ?? b.createdAt)
          .compareTo(a.lastAttemptAt ?? a.createdAt));
    return items.take(limit).toList();
  }

  int get pendingCount =>
      all().where((op) => op.status != SyncStatus.synced).length;

  Future<SyncOperation> enqueue({
    required String entity,
    required String method,
    required String path,
    Map<String, dynamic>? payload,
  }) async {
    final op = SyncOperation(
      entity: entity,
      method: method,
      path: path,
      payload: payload,
    );
    await _box.put(op.id, op.toJson());
    notifyListeners();
    return op;
  }

  Future<void> update(SyncOperation op) async {
    await _box.put(op.id, op.toJson());
    notifyListeners();
  }

  Future<void> markSynced(SyncOperation op) async {
    op.status = SyncStatus.synced;
    op.lastAttemptAt = DateTime.now();
    op.error = null;
    await _history.put(op.id, op.toJson());
    await _box.delete(op.id);
    notifyListeners();
  }

  Future<void> markFailed(SyncOperation op, String message) async {
    op.status = SyncStatus.failed;
    op.lastAttemptAt = DateTime.now();
    op.attempts += 1;
    op.error = message;
    await _box.put(op.id, op.toJson());
    notifyListeners();
  }

  Future<void> retry(SyncOperation op) async {
    op.status = SyncStatus.pending;
    op.error = null;
    await _box.put(op.id, op.toJson());
    notifyListeners();
  }

  Future<void> remove(String id) async {
    await _box.delete(id);
    notifyListeners();
  }

  Future<void> clearHistory() async {
    await _history.clear();
    notifyListeners();
  }
}
