import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import '../../core/network/api_client.dart';
import '../../core/storage/local_storage.dart';
import '../models/user.dart';

class AuthRepository extends ChangeNotifier {
  AuthRepository({
    required this.api,
    required this.storage,
  });

  final ApiClient api;
  final LocalStorage storage;

  AppUser? _user;
  bool _initialized = false;

  AppUser? get user => _user;
  bool get isAuthenticated => _user != null;
  bool get initialized => _initialized;

  Future<void> bootstrap() async {
    final token = await storage.readToken();
    if (token == null) {
      _initialized = true;
      notifyListeners();
      return;
    }
    final cached = storage.box(HiveBoxes.auth).get('user');
    if (cached is Map) {
      _user = AppUser.fromJson(Map<String, dynamic>.from(cached));
    }
    _initialized = true;
    notifyListeners();
  }

  Future<AppUser> login({
    required String email,
    required String password,
    String? tenantId,
    bool rememberMe = false,
  }) async {
    final res = await api.post<Map<String, dynamic>>(
      '/login/',
      data: {
        'email': email,
        'password': password,
        'pharmacyId': ?tenantId,
        'remember_me': rememberMe,
      },
    );

    if (res.statusCode == null || res.statusCode! >= 400 || res.data == null) {
      throw _readableError(res);
    }

    final data = res.data!;
    final token = (data['token'] ?? data['access'] ?? data['accessToken']) as String?;
    if (token == null) throw 'Login response missing token';

    await storage.saveToken(token);

    final userJson = (data['user'] as Map?)?.cast<String, dynamic>() ?? data;
    final user = AppUser.fromJson(userJson);
    _user = user;
    await storage.box(HiveBoxes.auth).put('user', user.toJson());

    notifyListeners();
    return user;
  }

  Future<AppUser?> register(Map<String, dynamic> payload) async {
    final res = await api.post<Map<String, dynamic>>('/register-tenant/', data: payload);
    if (res.statusCode == null || res.statusCode! >= 400) {
      throw _readableError(res);
    }

    // The web response is wrapped: { data: { token: { access }, user, tenant } }
    // but some backends return the inner shape directly. Handle both.
    final body = res.data ?? const <String, dynamic>{};
    final inner = (body['data'] is Map ? body['data'] as Map : body).cast<String, dynamic>();

    final tokenField = inner['token'];
    final token = tokenField is Map
        ? (tokenField['access'] ?? tokenField['accessToken']) as String?
        : tokenField as String?;
    if (token == null) return null;

    await storage.saveToken(token);

    final userJson = (inner['user'] as Map?)?.cast<String, dynamic>();
    if (userJson == null) return null;
    final user = AppUser.fromJson(userJson);
    _user = user;
    await storage.box(HiveBoxes.auth).put('user', user.toJson());

    final tenant = inner['tenant'];
    if (tenant is Map) {
      await storage.box(HiveBoxes.auth).put('tenant', Map<String, dynamic>.from(tenant));
    }

    notifyListeners();
    return user;
  }

  Future<void> logout() async {
    try {
      await api.post('/auth/logout/');
    } on DioException {
      // Ignore — we still clear local state.
    }
    await storage.clearAuth();
    _user = null;
    notifyListeners();
  }

  String _readableError(Response res) {
    final data = res.data;
    if (data is Map) {
      for (final k in const ['detail', 'message', 'error']) {
        final v = data[k];
        if (v is String && v.isNotEmpty) return v;
      }
    }
    return 'Request failed (${res.statusCode})';
  }
}
