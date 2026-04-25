import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/sync/sync_queue.dart';
import '../../core/theme/app_colors.dart';

/// Slim banner that appears at the top of every authenticated screen.
/// Surfaces network state, in-flight sync, and pending count at a glance.
class ConnectionBanner extends StatelessWidget {
  const ConnectionBanner({super.key});

  @override
  Widget build(BuildContext context) {
    final conn = context.watch<ConnectivityService>();
    final engine = context.watch<SyncEngine>();
    final queue = context.watch<SyncQueue>();
    final pending = queue.pendingCount;

    final showOfflineBanner = !conn.isOnline;
    final showSyncBanner = conn.isOnline && (engine.isSyncing || pending > 0);

    if (!showOfflineBanner && !showSyncBanner) {
      return const SizedBox.shrink();
    }

    final color = showOfflineBanner
        ? AppColors.syncOffline
        : engine.isSyncing
            ? AppColors.info
            : AppColors.warning;

    final icon = showOfflineBanner
        ? Icons.cloud_off_outlined
        : engine.isSyncing
            ? Icons.sync
            : Icons.cloud_upload_outlined;

    final text = showOfflineBanner
        ? 'You\'re offline – changes will sync when reconnected${pending > 0 ? ' ($pending pending)' : ''}'
        : engine.isSyncing
            ? 'Syncing $pending pending change${pending == 1 ? '' : 's'}…'
            : '$pending change${pending == 1 ? '' : 's'} waiting to sync';

    return Material(
      color: color,
      child: SafeArea(
        bottom: false,
        child: InkWell(
          onTap: () => Navigator.of(context).pushNamed('/sync'),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                Icon(icon, color: Colors.white, size: 18),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    text,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                const Icon(Icons.chevron_right, color: Colors.white, size: 18),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
