import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/models/medicine.dart';
import '../../data/repositories/medicine_repository.dart';
import '../common/empty_state.dart';

class InventoryScreen extends StatefulWidget {
  const InventoryScreen({super.key});

  @override
  State<InventoryScreen> createState() => _InventoryScreenState();
}

class _InventoryScreenState extends State<InventoryScreen> {
  String _query = '';
  _Filter _filter = _Filter.all;

  List<Medicine> _filtered(List<Medicine> all) {
    Iterable<Medicine> list = all;
    switch (_filter) {
      case _Filter.low:
        list = list.where((m) => m.isLowStock || m.isOutOfStock);
        break;
      case _Filter.expiring:
        list = list.where((m) => m.isExpiringSoon);
        break;
      case _Filter.all:
        break;
    }
    if (_query.isNotEmpty) {
      final q = _query.toLowerCase();
      list = list.where((m) =>
          m.name.toLowerCase().contains(q) ||
          (m.barcode ?? '').contains(q) ||
          (m.category ?? '').toLowerCase().contains(q));
    }
    return list.toList();
  }

  @override
  Widget build(BuildContext context) {
    final repo = context.watch<MedicineRepository>();
    final items = _filtered(repo.all());

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: TextField(
            decoration: const InputDecoration(
              hintText: 'Search by name, barcode or category',
              prefixIcon: Icon(Icons.search),
            ),
            onChanged: (v) => setState(() => _query = v),
          ),
        ),
        SizedBox(
          height: 44,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            children: [
              _FilterChip(
                label: 'All (${repo.all().length})',
                selected: _filter == _Filter.all,
                onSelect: () => setState(() => _filter = _Filter.all),
              ),
              _FilterChip(
                label: 'Low stock (${repo.lowStock().length})',
                selected: _filter == _Filter.low,
                color: AppColors.warning,
                onSelect: () => setState(() => _filter = _Filter.low),
              ),
              _FilterChip(
                label: 'Expiring (${repo.expiringSoon().length})',
                selected: _filter == _Filter.expiring,
                color: AppColors.destructive,
                onSelect: () => setState(() => _filter = _Filter.expiring),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: RefreshIndicator(
            color: AppColors.primary,
            onRefresh: repo.refresh,
            child: items.isEmpty
                ? ListView(children: const [
                    SizedBox(height: 80),
                    EmptyState(
                      icon: Icons.inventory_2_outlined,
                      title: 'No medicines found',
                      description: 'Pull down to refresh, or check your filters.',
                    ),
                  ])
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
                    itemCount: items.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 8),
                    itemBuilder: (_, i) => _MedicineCard(medicine: items[i]),
                  ),
          ),
        ),
      ],
    );
  }
}

enum _Filter { all, low, expiring }

class _FilterChip extends StatelessWidget {
  const _FilterChip({
    required this.label,
    required this.selected,
    required this.onSelect,
    this.color,
  });

  final String label;
  final bool selected;
  final VoidCallback onSelect;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final base = color ?? AppColors.primary;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: selected,
        onSelected: (_) => onSelect(),
        labelStyle: TextStyle(
          color: selected ? Colors.white : AppColors.foreground,
          fontWeight: FontWeight.w600,
          fontSize: 12,
        ),
        selectedColor: base,
        backgroundColor: AppColors.muted,
        showCheckmark: false,
        side: BorderSide(color: selected ? base : AppColors.border),
      ),
    );
  }
}

class _MedicineCard extends StatelessWidget {
  const _MedicineCard({required this.medicine});
  final Medicine medicine;

  @override
  Widget build(BuildContext context) {
    final fmt = NumberFormat.decimalPattern();
    final stockColor = medicine.isOutOfStock
        ? AppColors.destructive
        : medicine.isLowStock
            ? AppColors.warning
            : AppColors.success;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.10),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.medication_outlined, color: AppColors.primary),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    medicine.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    medicine.category ?? 'Uncategorized',
                    style: TextStyle(color: AppColors.mutedFg, fontSize: 12),
                  ),
                  const SizedBox(height: 6),
                  Wrap(
                    spacing: 6,
                    runSpacing: 4,
                    children: [
                      _Pill(
                        label: medicine.isOutOfStock
                            ? 'Out of stock'
                            : medicine.isLowStock
                                ? 'Low: ${fmt.format(medicine.stockQuantity)}'
                                : '${fmt.format(medicine.stockQuantity)} in stock',
                        color: stockColor,
                      ),
                      if (medicine.isExpiringSoon && medicine.expiryDate != null)
                        _Pill(
                          label: 'Expires ${DateFormat.yMMMd().format(medicine.expiryDate!)}',
                          color: AppColors.destructive,
                        ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            Text(
              'RWF ${fmt.format(medicine.unitPrice)}',
              style: const TextStyle(fontWeight: FontWeight.w700),
            ),
          ],
        ),
      ),
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill({required this.label, required this.color});
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.10),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withValues(alpha: 0.20)),
      ),
      child: Text(
        label,
        style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w600),
      ),
    );
  }
}
