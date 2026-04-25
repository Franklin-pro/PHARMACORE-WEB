import 'package:flutter/foundation.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/network/api_client.dart';
import '../../core/storage/local_storage.dart';
import '../models/notification.dart';

class NotificationRepository extends ChangeNotifier {
  NotificationRepository({
    required this.api,
    required this.storage,
    required this.connectivity,
  });

  final ApiClient api;
  final LocalStorage storage;
  final ConnectivityService connectivity;

  bool _loading = false;
  bool get loading => _loading;

  List<AppNotification> all() {
    final box = storage.box(HiveBoxes.notifications);
    return box.values
        .map((raw) => AppNotification.fromJson(Map<String, dynamic>.from(raw as Map)))
        .toList()
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  int get unreadCount => all().where((n) => !n.isRead).length;

  Future<void> refresh() async {
    if (!connectivity.isOnline) return;
    _loading = true;
    notifyListeners();
    try {
      final res = await api.get('/finance/notifications');
      final body = res.data;
      final list = body is List
          ? body
          : (body is Map && body['data'] is List)
              ? body['data'] as List
              : <dynamic>[];

      final box = storage.box(HiveBoxes.notifications);
      await box.clear();
      for (final raw in list) {
        if (raw is Map) {
          final n = AppNotification.fromJson(Map<String, dynamic>.from(raw));
          await box.put(n.id, n.toJson());
        }
      }
    } catch (_) {/* keep cached on failure */} finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> markRead(String id) async {
    final box = storage.box(HiveBoxes.notifications);
    final raw = box.get(id);
    if (raw is Map) {
      final n = AppNotification.fromJson(Map<String, dynamic>.from(raw)).copyWith(isRead: true);
      await box.put(id, n.toJson());
      notifyListeners();
    }
    if (connectivity.isOnline) {
      try {
        await api.patch('/owner/notifications/$id/', data: {'isRead': true});
      } catch (_) {}
    }
  }
}
