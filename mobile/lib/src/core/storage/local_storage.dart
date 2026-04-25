import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:hive_flutter/hive_flutter.dart';

/// Names of the Hive boxes used across the app. Each feature has a dedicated
/// box so cache invalidation can be reasoned about per-domain.
class HiveBoxes {
  static const String auth = 'auth';
  static const String medicines = 'medicines';
  static const String sales = 'sales';
  static const String stock = 'stock';
  static const String notifications = 'notifications';
  static const String syncQueue = 'sync_queue';
  static const String syncHistory = 'sync_history';
  static const String settings = 'settings';
}

class LocalStorage {
  LocalStorage._();
  static final LocalStorage instance = LocalStorage._();

  final FlutterSecureStorage _secure = const FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );

  static const String _kToken = 'jwt_token';
  static const String _kRefresh = 'refresh_token';

  Future<void> init() async {
    await Hive.initFlutter();
    await Future.wait([
      Hive.openBox(HiveBoxes.auth),
      Hive.openBox(HiveBoxes.medicines),
      Hive.openBox(HiveBoxes.sales),
      Hive.openBox(HiveBoxes.stock),
      Hive.openBox(HiveBoxes.notifications),
      Hive.openBox(HiveBoxes.syncQueue),
      Hive.openBox(HiveBoxes.syncHistory),
      Hive.openBox(HiveBoxes.settings),
    ]);
  }

  Box box(String name) => Hive.box(name);

  // Secure token helpers ---------------------------------------------------

  Future<void> saveToken(String token) => _secure.write(key: _kToken, value: token);
  Future<String?> readToken() => _secure.read(key: _kToken);
  Future<void> deleteToken() => _secure.delete(key: _kToken);

  Future<void> saveRefreshToken(String token) =>
      _secure.write(key: _kRefresh, value: token);
  Future<String?> readRefreshToken() => _secure.read(key: _kRefresh);

  Future<void> clearAuth() async {
    await _secure.delete(key: _kToken);
    await _secure.delete(key: _kRefresh);
    await Hive.box(HiveBoxes.auth).clear();
  }
}
