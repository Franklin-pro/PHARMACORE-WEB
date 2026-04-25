import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/repositories/notification_repository.dart';
import '../common/empty_state.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<NotificationRepository>().refresh();
    });
  }

  @override
  Widget build(BuildContext context) {
    final repo = context.watch<NotificationRepository>();
    final items = repo.all();

    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: repo.refresh,
      child: items.isEmpty
          ? ListView(children: const [
              SizedBox(height: 100),
              EmptyState(
                icon: Icons.notifications_none,
                title: 'No notifications',
                description: 'You\'re all caught up.',
              ),
            ])
          : ListView.separated(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
              itemCount: items.length,
              separatorBuilder: (_, _) => const SizedBox(height: 8),
              itemBuilder: (_, i) {
                final n = items[i];
                return Card(
                  child: ListTile(
                    onTap: () => repo.markRead(n.id),
                    leading: CircleAvatar(
                      backgroundColor: (n.isRead ? AppColors.muted : AppColors.primary)
                          .withValues(alpha: 0.15),
                      foregroundColor: n.isRead ? AppColors.mutedFg : AppColors.primary,
                      child: const Icon(Icons.notifications_outlined),
                    ),
                    title: Text(
                      n.title,
                      style: TextStyle(
                        fontWeight: n.isRead ? FontWeight.w500 : FontWeight.w700,
                      ),
                    ),
                    subtitle: Text(
                      n.body,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                    ),
                    trailing: Text(
                      DateFormat.MMMd().format(n.createdAt),
                      style: TextStyle(color: AppColors.mutedFg, fontSize: 11),
                    ),
                  ),
                );
              },
            ),
    );
  }
}
