import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/repositories/auth_repository.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthRepository>().user;
    final initials = (user?.fullName ?? user?.email ?? '?')
        .trim()
        .split(RegExp(r'[ @.]'))
        .where((p) => p.isNotEmpty)
        .take(2)
        .map((p) => p[0].toUpperCase())
        .join();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 32,
                  backgroundColor: AppColors.primary,
                  child: Text(
                    initials.isEmpty ? '?' : initials,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w700,
                      fontSize: 22,
                    ),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        user?.fullName ?? user?.email ?? 'Unknown user',
                        style: const TextStyle(
                            fontSize: 16, fontWeight: FontWeight.w700),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(user?.email ?? '',
                          style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis),
                      const SizedBox(height: 6),
                      if (user?.role != null)
                        Container(
                          padding:
                              const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: AppColors.primary.withValues(alpha: 0.10),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            user!.role!.replaceAll('_', ' '),
                            style: const TextStyle(
                              color: AppColors.primary,
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              _Item(
                icon: Icons.business_outlined,
                title: 'Pharmacy',
                value: user?.tenantName ?? '—',
              ),
              const Divider(height: 1),
              _Item(
                icon: Icons.badge_outlined,
                title: 'Tenant ID',
                value: user?.tenantId ?? '—',
              ),
              if (user?.businessType != null) ...[
                const Divider(height: 1),
                _Item(
                  icon: Icons.storefront_outlined,
                  title: 'Business type',
                  value: user!.businessType!,
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              _Item(
                icon: Icons.cloud_sync_outlined,
                title: 'Sync status',
                onTap: () => Navigator.of(context).pushNamed('/sync'),
              ),
              const Divider(height: 1),
              _Item(
                icon: Icons.lock_outline,
                title: 'Change password',
                onTap: () {},
              ),
              const Divider(height: 1),
              _Item(
                icon: Icons.logout,
                title: 'Sign out',
                color: AppColors.destructive,
                onTap: () async {
                  await context.read<AuthRepository>().logout();
                  if (!context.mounted) return;
                  Navigator.of(context).pushNamedAndRemoveUntil('/login', (_) => false);
                },
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _Item extends StatelessWidget {
  const _Item({
    required this.icon,
    required this.title,
    this.value,
    this.onTap,
    this.color,
  });

  final IconData icon;
  final String title;
  final String? value;
  final VoidCallback? onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: color ?? AppColors.foreground),
      title: Text(
        title,
        style: TextStyle(
          fontWeight: FontWeight.w600,
          color: color ?? AppColors.foreground,
        ),
      ),
      subtitle: value == null
          ? null
          : Text(value!, style: TextStyle(color: AppColors.mutedFg)),
      trailing: onTap != null ? const Icon(Icons.chevron_right) : null,
      onTap: onTap,
    );
  }
}
