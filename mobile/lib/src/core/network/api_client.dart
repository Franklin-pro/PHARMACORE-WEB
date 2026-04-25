import 'package:dio/dio.dart';
import 'package:jwt_decoder/jwt_decoder.dart';

import '../storage/local_storage.dart';

/// Dio-based HTTP client mirroring the React `api.js`:
///   - attaches Bearer JWT from secure storage
///   - extracts `tenant_id` from the JWT and adds it as a query param
///   - clears auth on 401
class ApiClient {
  ApiClient({String? baseUrl, LocalStorage? storage})
      : _storage = storage ?? LocalStorage.instance,
        dio = Dio(
          BaseOptions(
            baseUrl: baseUrl ?? defaultBaseUrl,
            connectTimeout: const Duration(seconds: 20),
            receiveTimeout: const Duration(seconds: 30),
            sendTimeout: const Duration(seconds: 30),
            headers: {'Content-Type': 'application/json'},
            validateStatus: (status) => status != null && status < 500,
          ),
        ) {
    dio.interceptors.add(_AuthInterceptor(_storage));
  }

  static const String defaultBaseUrl = 'https://api.pharmalinkr.com/api';

  final Dio dio;
  final LocalStorage _storage;

  void onUnauthorized(void Function() callback) {
    _onUnauthorized = callback;
  }

  void Function()? _onUnauthorized;

  Future<Response<T>> get<T>(String path, {Map<String, dynamic>? query}) =>
      _wrap(() => dio.get<T>(path, queryParameters: query));

  Future<Response<T>> post<T>(String path, {dynamic data, Map<String, dynamic>? query}) =>
      _wrap(() => dio.post<T>(path, data: data, queryParameters: query));

  Future<Response<T>> put<T>(String path, {dynamic data}) =>
      _wrap(() => dio.put<T>(path, data: data));

  Future<Response<T>> patch<T>(String path, {dynamic data}) =>
      _wrap(() => dio.patch<T>(path, data: data));

  Future<Response<T>> delete<T>(String path, {dynamic data}) =>
      _wrap(() => dio.delete<T>(path, data: data));

  Future<Response<T>> _wrap<T>(Future<Response<T>> Function() fn) async {
    final res = await fn();
    if (res.statusCode == 401) {
      await _storage.clearAuth();
      _onUnauthorized?.call();
    }
    return res;
  }
}

class _AuthInterceptor extends Interceptor {
  _AuthInterceptor(this._storage);

  final LocalStorage _storage;

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _storage.readToken();
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';

      try {
        final decoded = JwtDecoder.decode(token);
        final tenantId = decoded['tenant_id'] ?? decoded['tenantId'];
        if (tenantId != null) {
          options.queryParameters = {
            ...options.queryParameters,
            'tenantId': tenantId,
          };
        }
      } catch (_) {/* ignore – token may be malformed */}
    }
    handler.next(options);
  }
}
