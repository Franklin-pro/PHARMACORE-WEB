import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/foundation.dart';

/// Wraps `connectivity_plus` and exposes a simple ChangeNotifier so the UI
/// can react to online/offline transitions, and the sync engine can listen
/// for "back online" events to flush its queue.
class ConnectivityService extends ChangeNotifier {
  ConnectivityService(this._connectivity);

  final Connectivity _connectivity;
  bool _isOnline = true;
  StreamSubscription<List<ConnectivityResult>>? _sub;

  bool get isOnline => _isOnline;

  Future<void> init() async {
    final results = await _connectivity.checkConnectivity();
    _updateFromResults(results);
    _sub = _connectivity.onConnectivityChanged.listen(_updateFromResults);
  }

  void _updateFromResults(List<ConnectivityResult> results) {
    final online = results.any((r) =>
        r != ConnectivityResult.none && r != ConnectivityResult.bluetooth);
    if (online != _isOnline) {
      _isOnline = online;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }
}
