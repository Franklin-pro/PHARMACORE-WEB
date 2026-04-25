import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/repositories/sales_repository.dart';
import '../common/empty_state.dart';

class SalesScreen extends StatefulWidget {
  const SalesScreen({super.key});

  @override
  State<SalesScreen> createState() => _SalesScreenState();
}

class _SalesScreenState extends State<SalesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<SalesRepository>().refresh();
    });
  }

  @override
  Widget build(BuildContext context) {
    final repo = context.watch<SalesRepository>();
    final sales = repo.all();
    final fmt = NumberFormat.decimalPattern();

    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        onPressed: () => Navigator.of(context).pushNamed('/sales/new'),
        icon: const Icon(Icons.add),
        label: const Text('New sale'),
      ),
      body: RefreshIndicator(
        color: AppColors.primary,
        onRefresh: repo.refresh,
        child: sales.isEmpty
            ? ListView(children: const [
                SizedBox(height: 100),
                EmptyState(
                  icon: Icons.point_of_sale_outlined,
                  title: 'No sales yet',
                  description: 'Tap "New sale" to record your first transaction.',
                ),
              ])
            : ListView.separated(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
                itemCount: sales.length,
                separatorBuilder: (_, _) => const SizedBox(height: 8),
                itemBuilder: (_, i) {
                  final s = sales[i];
                  return Card(
                    child: ListTile(
                      contentPadding:
                          const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                      leading: CircleAvatar(
                        backgroundColor: AppColors.primary.withValues(alpha: 0.10),
                        foregroundColor: AppColors.primary,
                        child: const Icon(Icons.receipt_long_outlined),
                      ),
                      title: Row(
                        children: [
                          Expanded(
                            child: Text(
                              s.invoiceNumber,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontWeight: FontWeight.w600),
                            ),
                          ),
                          if (s.isLocal)
                            Container(
                              margin: const EdgeInsets.only(left: 6),
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: AppColors.warning.withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: const Text(
                                'OFFLINE',
                                style: TextStyle(
                                  color: AppColors.warning,
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                        ],
                      ),
                      subtitle: Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: Text(
                          '${DateFormat.yMMMd().add_Hm().format(s.createdAt)} • ${s.items.length} item${s.items.length == 1 ? '' : 's'}',
                          style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                        ),
                      ),
                      trailing: Text(
                        'RWF ${fmt.format(s.total)}',
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                      ),
                    ),
                  );
                },
              ),
      ),
    );
  }
}
