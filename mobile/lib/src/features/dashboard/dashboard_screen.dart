import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/connectivity/connectivity_service.dart';
import '../../core/sync/sync_engine.dart';
import '../../core/sync/sync_queue.dart';
import '../../core/theme/app_colors.dart';
import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/medicine_repository.dart';
import '../../data/repositories/notification_repository.dart';
import '../../data/repositories/sales_repository.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _refresh());
  }

  Future<void> _refresh() async {
    final medicines = context.read<MedicineRepository>();
    final sales = context.read<SalesRepository>();
    final notifs = context.read<NotificationRepository>();
    await Future.wait([medicines.refresh(), sales.refresh(), notifs.refresh()]);
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthRepository>().user;
    final medicines = context.watch<MedicineRepository>();
    final sales = context.watch<SalesRepository>();
    final notifs = context.watch<NotificationRepository>();
    final queue = context.watch<SyncQueue>();
    final fmt = NumberFormat.decimalPattern();

    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: _refresh,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        children: [
          _Greeting(name: user?.fullName ?? user?.email ?? 'there'),
          const SizedBox(height: 18),
          GridView.count(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 1.4,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            children: [
              _StatCard(
                label: 'Sales today',
                value: 'RWF ${fmt.format(sales.totalToday())}',
                icon: Icons.payments_outlined,
                color: AppColors.primary,
              ),
              _StatCard(
                label: 'Transactions',
                value: '${sales.today().length}',
                icon: Icons.receipt_long_outlined,
                color: AppColors.info,
              ),
              _StatCard(
                label: 'Medicines',
                value: '${medicines.all().length}',
                icon: Icons.medication_outlined,
                color: AppColors.primaryDark,
              ),
              _StatCard(
                label: 'Low stock',
                value: '${medicines.lowStock().length}',
                icon: Icons.warning_amber_outlined,
                color: AppColors.warning,
              ),
            ],
          ),
          const SizedBox(height: 20),
          _SectionHeader(
            title: 'Quick actions',
            subtitle: 'Jump into the most common tasks',
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _ActionTile(
                  label: 'New sale',
                  icon: Icons.point_of_sale_outlined,
                  onTap: () => Navigator.of(context).pushNamed('/sales/new'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _ActionTile(
                  label: 'Inventory',
                  icon: Icons.inventory_2_outlined,
                  onTap: () => DefaultTabController.of(context).animateTo(2),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _ActionTile(
                  label: 'Sync',
                  icon: Icons.sync,
                  badge: queue.pendingCount,
                  onTap: () => Navigator.of(context).pushNamed('/sync'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          _SyncSummary(notifs: notifs.unreadCount),
          const SizedBox(height: 24),
          _SectionHeader(title: 'Expiring soon'),
          const SizedBox(height: 8),
          if (medicines.expiringSoon().isEmpty)
            _EmptyHint(text: 'No medicines expiring in the next 30 days.'),
          ...medicines.expiringSoon().take(5).map(
                (m) => Card(
                  child: ListTile(
                    leading: const CircleAvatar(
                      backgroundColor: AppColors.muted,
                      foregroundColor: AppColors.warning,
                      child: Icon(Icons.schedule),
                    ),
                    title: Text(m.name,
                        style: const TextStyle(fontWeight: FontWeight.w600)),
                    subtitle: Text(
                      m.expiryDate == null
                          ? 'Unknown expiry'
                          : 'Expires ${DateFormat.yMMMd().format(m.expiryDate!)}',
                    ),
                    trailing: Text('${m.stockQuantity}'),
                  ),
                ),
              ),
        ],
      ),
    );
  }
}

class _Greeting extends StatelessWidget {
  const _Greeting({required this.name});
  final String name;

  @override
  Widget build(BuildContext context) {
    final hour = DateTime.now().hour;
    final greeting = hour < 12
        ? 'Good morning'
        : hour < 18
            ? 'Good afternoon'
            : 'Good evening';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('$greeting,',
            style: TextStyle(color: AppColors.mutedFg, fontSize: 14)),
        const SizedBox(height: 2),
        Text(
          name,
          style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700),
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
    required this.label,
    required this.value,
    required this.icon,
    required this.color,
  });

  final String label;
  final String value;
  final IconData icon;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: color, size: 20),
            ),
            const SizedBox(height: 8),
            Text(
              value,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            Text(label, style: TextStyle(color: AppColors.mutedFg, fontSize: 12)),
          ],
        ),
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader({required this.title, this.subtitle});
  final String title;
  final String? subtitle;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        if (subtitle != null)
          Padding(
            padding: const EdgeInsets.only(top: 2),
            child: Text(subtitle!,
                style: TextStyle(color: AppColors.mutedFg, fontSize: 12)),
          ),
      ],
    );
  }
}

class _ActionTile extends StatelessWidget {
  const _ActionTile({
    required this.label,
    required this.icon,
    required this.onTap,
    this.badge = 0,
  });
  final String label;
  final IconData icon;
  final VoidCallback onTap;
  final int badge;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 18),
          child: Column(
            children: [
              Stack(
                clipBehavior: Clip.none,
                children: [
                  Icon(icon, color: AppColors.primary, size: 26),
                  if (badge > 0)
                    Positioned(
                      right: -10,
                      top: -6,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.warning,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          '$badge',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 8),
              Text(label,
                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12.5)),
            ],
          ),
        ),
      ),
    );
  }
}

class _SyncSummary extends StatelessWidget {
  const _SyncSummary({required this.notifs});
  final int notifs;

  @override
  Widget build(BuildContext context) {
    final conn = context.watch<ConnectivityService>();
    final engine = context.watch<SyncEngine>();
    final queue = context.watch<SyncQueue>();

    final pending = queue.all().where((o) => o.status.name == 'pending').length;
    final failed = queue.all().where((o) => o.status.name == 'failed').length;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  conn.isOnline ? Icons.cloud_done_outlined : Icons.cloud_off_outlined,
                  color: conn.isOnline ? AppColors.syncSynced : AppColors.syncOffline,
                  size: 20,
                ),
                const SizedBox(width: 8),
                Text(
                  conn.isOnline ? 'Connected' : 'Working offline',
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                const Spacer(),
                if (engine.lastSyncedAt != null)
                  Text(
                    'Last sync ${DateFormat.Hm().format(engine.lastSyncedAt!)}',
                    style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                _SyncPill(label: 'Pending', count: pending, color: AppColors.syncPending),
                const SizedBox(width: 8),
                _SyncPill(label: 'Failed', count: failed, color: AppColors.syncFailed),
                const SizedBox(width: 8),
                _SyncPill(label: 'Unread', count: notifs, color: AppColors.info),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _SyncPill extends StatelessWidget {
  const _SyncPill({required this.label, required this.count, required this.color});
  final String label;
  final int count;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 10),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: color.withValues(alpha: 0.20)),
        ),
        child: Column(
          children: [
            Text('$count',
                style: TextStyle(
                  color: color,
                  fontWeight: FontWeight.w700,
                  fontSize: 18,
                )),
            Text(label,
                style: TextStyle(color: AppColors.mutedFg, fontSize: 11)),
          ],
        ),
      ),
    );
  }
}

class _EmptyHint extends StatelessWidget {
  const _EmptyHint({required this.text});
  final String text;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Text(text, style: TextStyle(color: AppColors.mutedFg)),
      );
}
