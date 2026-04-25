import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/sync/sync_models.dart';
import '../../core/sync/sync_queue.dart';
import '../../core/theme/app_colors.dart';
import '../common/empty_state.dart';

class SyncStatusScreen extends StatelessWidget {
  const SyncStatusScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Sync status'),
          bottom: const TabBar(
            isScrollable: true,
            indicatorColor: AppColors.primary,
            labelColor: AppColors.primary,
            unselectedLabelColor: AppColors.mutedFg,
            labelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
            tabs: [
              Tab(text: 'Overview'),
              Tab(text: 'Pending'),
              Tab(text: 'Failed'),
              Tab(text: 'Synced'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            _OverviewTab(),
            _PendingTab(),
            _FailedTab(),
            _SyncedTab(),
          ],
        ),
      ),
    );
  }
}

class _OverviewTab extends StatelessWidget {
  const _OverviewTab();

  @override
  Widget build(BuildContext context) {
    final conn = context.watch<ConnectivityService>();
    final engine = context.watch<SyncEngine>();
    final queue = context.watch<SyncQueue>();

    final pending = queue.all().where((o) => o.status == SyncStatus.pending).length;
    final syncing = queue.all().where((o) => o.status == SyncStatus.syncing).length;
    final failed = queue.all().where((o) => o.status == SyncStatus.failed).length;
    final synced = queue.history().length;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _NetworkCard(online: conn.isOnline, lastSyncedAt: engine.lastSyncedAt),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _CountTile(
                label: 'Pending',
                count: pending + syncing,
                color: AppColors.syncPending,
                icon: Icons.schedule,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _CountTile(
                label: 'Failed',
                count: failed,
                color: AppColors.syncFailed,
                icon: Icons.error_outline,
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        _CountTile(
          label: 'Synced',
          count: synced,
          color: AppColors.syncSynced,
          icon: Icons.check_circle_outline,
        ),
        const SizedBox(height: 16),
        ElevatedButton.icon(
          onPressed: (engine.isSyncing || !conn.isOnline)
              ? null
              : () => engine.syncNow(),
          icon: engine.isSyncing
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: Colors.white,
                  ),
                )
              : const Icon(Icons.sync),
          label: Text(engine.isSyncing
              ? 'Syncing…'
              : conn.isOnline
                  ? 'Sync now'
                  : 'Offline – cannot sync'),
        ),
      ],
    );
  }
}

class _NetworkCard extends StatelessWidget {
  const _NetworkCard({required this.online, required this.lastSyncedAt});
  final bool online;
  final DateTime? lastSyncedAt;

  @override
  Widget build(BuildContext context) {
    final color = online ? AppColors.syncSynced : AppColors.syncOffline;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Container(
              width: 50,
              height: 50,
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(
                online ? Icons.cloud_done_outlined : Icons.cloud_off_outlined,
                color: color,
                size: 26,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(online ? 'Connected' : 'Offline mode',
                      style: const TextStyle(
                          fontWeight: FontWeight.w700, fontSize: 16)),
                  const SizedBox(height: 4),
                  Text(
                    lastSyncedAt == null
                        ? 'No sync yet this session'
                        : 'Last sync: ${DateFormat.yMMMd().add_Hm().format(lastSyncedAt!)}',
                    style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CountTile extends StatelessWidget {
  const _CountTile({
    required this.label,
    required this.count,
    required this.color,
    required this.icon,
  });
  final String label;
  final int count;
  final Color color;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: color),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('$count',
                      style: const TextStyle(
                          fontSize: 20, fontWeight: FontWeight.w700)),
                  Text(label, style: TextStyle(color: AppColors.mutedFg, fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PendingTab extends StatelessWidget {
  const _PendingTab();
  @override
  Widget build(BuildContext context) {
    final queue = context.watch<SyncQueue>();
    final ops = queue
        .all()
        .where((o) => o.status == SyncStatus.pending || o.status == SyncStatus.syncing)
        .toList();
    if (ops.isEmpty) {
      return const EmptyState(
        icon: Icons.check_circle_outline,
        title: 'Nothing pending',
        description: 'All your changes are up to date with the server.',
      );
    }
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: ops.length,
      separatorBuilder: (_, _) => const SizedBox(height: 8),
      itemBuilder: (_, i) => _OpTile(op: ops[i]),
    );
  }
}

class _FailedTab extends StatelessWidget {
  const _FailedTab();
  @override
  Widget build(BuildContext context) {
    final queue = context.watch<SyncQueue>();
    final ops = queue.all().where((o) => o.status == SyncStatus.failed).toList();
    if (ops.isEmpty) {
      return const EmptyState(
        icon: Icons.shield_outlined,
        title: 'No failed operations',
        description: 'Operations that fail more than once will appear here.',
      );
    }
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: ops.length,
      separatorBuilder: (_, _) => const SizedBox(height: 8),
      itemBuilder: (_, i) => _OpTile(op: ops[i], showActions: true),
    );
  }
}

class _SyncedTab extends StatelessWidget {
  const _SyncedTab();
  @override
  Widget build(BuildContext context) {
    final queue = context.watch<SyncQueue>();
    final ops = queue.history();
    if (ops.isEmpty) {
      return const EmptyState(
        icon: Icons.history,
        title: 'No sync history yet',
        description: 'Successfully synced operations will appear here.',
      );
    }
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: Row(
            children: [
              Text('${ops.length} successful operation${ops.length == 1 ? '' : 's'}',
                  style: TextStyle(color: AppColors.mutedFg)),
              const Spacer(),
              TextButton.icon(
                onPressed: () => queue.clearHistory(),
                icon: const Icon(Icons.delete_outline, size: 18),
                label: const Text('Clear'),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.separated(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
            itemCount: ops.length,
            separatorBuilder: (_, _) => const SizedBox(height: 8),
            itemBuilder: (_, i) => _OpTile(op: ops[i]),
          ),
        ),
      ],
    );
  }
}

class _OpTile extends StatelessWidget {
  const _OpTile({required this.op, this.showActions = false});
  final SyncOperation op;
  final bool showActions;

  Color get _color {
    switch (op.status) {
      case SyncStatus.synced:
        return AppColors.syncSynced;
      case SyncStatus.pending:
        return AppColors.syncPending;
      case SyncStatus.syncing:
        return AppColors.info;
      case SyncStatus.failed:
        return AppColors.syncFailed;
    }
  }

  IconData get _icon {
    switch (op.status) {
      case SyncStatus.synced:
        return Icons.check_circle;
      case SyncStatus.pending:
        return Icons.schedule;
      case SyncStatus.syncing:
        return Icons.sync;
      case SyncStatus.failed:
        return Icons.error;
    }
  }

  @override
  Widget build(BuildContext context) {
    final time = op.lastAttemptAt ?? op.createdAt;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(_icon, color: _color, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    '${op.entity[0].toUpperCase()}${op.entity.substring(1)} • ${op.method}',
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: _color.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    op.status.label.toUpperCase(),
                    style: TextStyle(
                      color: _color,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(op.path,
                style: TextStyle(
                  color: AppColors.mutedFg,
                  fontSize: 12.5,
                  fontFamily: 'monospace',
                )),
            const SizedBox(height: 4),
            Text(
              '${DateFormat.yMd().add_Hm().format(time)}'
              '${op.attempts > 0 ? ' • ${op.attempts} attempt${op.attempts == 1 ? '' : 's'}' : ''}',
              style: TextStyle(color: AppColors.mutedFg, fontSize: 11),
            ),
            if (op.error != null) ...[
              const SizedBox(height: 8),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.destructive.withValues(alpha: 0.08),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  op.error!,
                  style: const TextStyle(color: AppColors.destructive, fontSize: 12),
                ),
              ),
            ],
            if (showActions) ...[
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => context.read<SyncQueue>().retry(op),
                      icon: const Icon(Icons.refresh, size: 18),
                      label: const Text('Retry'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => context.read<SyncQueue>().remove(op.id),
                      icon: const Icon(Icons.delete_outline,
                          size: 18, color: AppColors.destructive),
                      label: const Text('Discard',
                          style: TextStyle(color: AppColors.destructive)),
                    ),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}
