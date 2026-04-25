import 'package:flutter/foundation.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/network/api_client.dart';
import '../../core/storage/local_storage.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/sync/sync_queue.dart';
import '../models/medicine.dart';

/// Cache-first repository for medicines.
///
///  - Always returns whatever is in the local Hive box immediately.
///  - When online, refreshes from the API and updates the cache.
///  - Mutations go through the [SyncQueue] so they survive offline use.
class MedicineRepository extends ChangeNotifier {
  MedicineRepository({
    required this.api,
    required this.storage,
    required this.connectivity,
    required this.queue,
    required this.engine,
  });

  final ApiClient api;
  final LocalStorage storage;
  final ConnectivityService connectivity;
  final SyncQueue queue;
  final SyncEngine engine;

  bool _refreshing = false;
  String? _lastError;

  bool get refreshing => _refreshing;
  String? get lastError => _lastError;

  List<Medicine> all() {
    final box = storage.box(HiveBoxes.medicines);
    return box.values
        .map((raw) => Medicine.fromJson(Map<String, dynamic>.from(raw as Map)))
        .toList()
      ..sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
  }

  List<Medicine> lowStock() => all().where((m) => m.isLowStock || m.isOutOfStock).toList();
  List<Medicine> expiringSoon() => all().where((m) => m.isExpiringSoon).toList();

  Future<void> refresh() async {
    if (!connectivity.isOnline) {
      _lastError = 'Offline – showing cached data';
      notifyListeners();
      return;
    }
    _refreshing = true;
    _lastError = null;
    notifyListeners();
    try {
      final res = await api.get('/medicines');
      final body = res.data;
      final list = body is List
          ? body
          : (body is Map && body['data'] is List)
              ? body['data'] as List
              : <dynamic>[];

      final box = storage.box(HiveBoxes.medicines);
      await box.clear();
      for (final raw in list) {
        if (raw is Map) {
          final m = Medicine.fromJson(Map<String, dynamic>.from(raw));
          await box.put(m.id, m.toJson());
        }
      }
    } catch (e) {
      _lastError = e.toString();
    } finally {
      _refreshing = false;
      notifyListeners();
    }
  }

  /// Create a medicine. Online → POST + cache. Offline → cache locally and
  /// enqueue for later sync.
  Future<Medicine> create(Medicine medicine) async {
    final box = storage.box(HiveBoxes.medicines);
    await box.put(medicine.id, medicine.toJson());
    notifyListeners();

    await queue.enqueue(
      entity: 'medicine',
      method: 'POST',
      path: '/medicines',
      payload: medicine.toJson(),
    );
    if (connectivity.isOnline) {
      // Fire and forget — the engine handles result + retry.
      // ignore: discarded_futures
      engine.syncNow();
    }
    return medicine;
  }
}
