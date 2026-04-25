import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/network/api_client.dart';
import '../../core/storage/local_storage.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/sync/sync_queue.dart';
import '../models/sale.dart';

class SalesRepository extends ChangeNotifier {
  SalesRepository({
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

  List<Sale> all() {
    final box = storage.box(HiveBoxes.sales);
    return box.values
        .map((raw) => Sale.fromJson(Map<String, dynamic>.from(raw as Map)))
        .toList()
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  List<Sale> today() {
    final now = DateTime.now();
    return all().where((s) =>
        s.createdAt.year == now.year &&
        s.createdAt.month == now.month &&
        s.createdAt.day == now.day).toList();
  }

  num totalToday() => today().fold<num>(0, (sum, s) => sum + s.total);

  Future<void> refresh() async {
    if (!connectivity.isOnline) return;
    _refreshing = true;
    _lastError = null;
    notifyListeners();
    try {
      final res = await api.get('/sales');
      final body = res.data;
      final list = body is List
          ? body
          : (body is Map && body['data'] is List)
              ? body['data'] as List
              : <dynamic>[];

      final box = storage.box(HiveBoxes.sales);
      // Preserve any local-only (unsynced) sales, replace the rest.
      final localOnly = box.values
          .map((raw) => Sale.fromJson(Map<String, dynamic>.from(raw as Map)))
          .where((s) => s.isLocal)
          .toList();
      await box.clear();
      for (final s in localOnly) {
        await box.put(s.id, s.toJson());
      }
      for (final raw in list) {
        if (raw is Map) {
          final s = Sale.fromJson(Map<String, dynamic>.from(raw));
          await box.put(s.id, s.toJson());
        }
      }
    } catch (e) {
      _lastError = e.toString();
    } finally {
      _refreshing = false;
      notifyListeners();
    }
  }

  /// Records a sale. The user always sees an instant success; whether it
  /// reaches the API now or later is the sync engine's problem.
  Future<Sale> recordSale({
    required List<SaleItem> items,
    required PaymentMethod paymentMethod,
    String? customerName,
    String? customerPhone,
  }) async {
    if (items.isEmpty) {
      throw 'Add at least one item before completing the sale';
    }
    final id = const Uuid().v4();
    final invoice =
        'INV-${DateTime.now().millisecondsSinceEpoch}-${id.substring(0, 5).toUpperCase()}';
    final total = items.fold<num>(0, (sum, i) => sum + i.subtotal);

    final sale = Sale(
      id: id,
      invoiceNumber: invoice,
      items: items,
      total: total,
      paymentMethod: paymentMethod,
      customerName: customerName,
      customerPhone: customerPhone,
      isLocal: !connectivity.isOnline,
    );

    await storage.box(HiveBoxes.sales).put(sale.id, sale.toJson());
    notifyListeners();

    await queue.enqueue(
      entity: 'sale',
      method: 'POST',
      path: '/sales/add',
      payload: sale.toApiPayload(),
    );

    if (connectivity.isOnline) {
      // ignore: discarded_futures
      engine.syncNow();
    }
    return sale;
  }
}
