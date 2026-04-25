import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_colors.dart';
import '../../data/models/medicine.dart';
import '../../data/models/sale.dart';
import '../../data/repositories/medicine_repository.dart';
import '../../data/repositories/sales_repository.dart';

class NewSaleScreen extends StatefulWidget {
  const NewSaleScreen({super.key});

  @override
  State<NewSaleScreen> createState() => _NewSaleScreenState();
}

class _NewSaleScreenState extends State<NewSaleScreen> {
  final Map<String, _CartLine> _cart = {};
  PaymentMethod _payment = PaymentMethod.cash;
  final _customerNameCtrl = TextEditingController();
  final _customerPhoneCtrl = TextEditingController();
  String _query = '';
  bool _saving = false;

  @override
  void dispose() {
    _customerNameCtrl.dispose();
    _customerPhoneCtrl.dispose();
    super.dispose();
  }

  num get _total => _cart.values.fold<num>(0, (sum, l) => sum + l.subtotal);

  void _add(Medicine m) {
    setState(() {
      final existing = _cart[m.id];
      if (existing == null) {
        _cart[m.id] = _CartLine(medicine: m, quantity: 1);
      } else {
        existing.quantity += 1;
      }
    });
  }

  void _setQty(String id, int qty) {
    setState(() {
      if (qty <= 0) {
        _cart.remove(id);
      } else {
        _cart[id]?.quantity = qty;
      }
    });
  }

  Future<void> _complete() async {
    if (_cart.isEmpty) return;
    setState(() => _saving = true);
    try {
      final sale = await context.read<SalesRepository>().recordSale(
            items: _cart.values
                .map((l) => SaleItem(
                      medicineId: l.medicine.id,
                      medicineName: l.medicine.name,
                      quantity: l.quantity,
                      unitPrice: l.medicine.unitPrice,
                    ))
                .toList(),
            paymentMethod: _payment,
            customerName: _customerNameCtrl.text.trim().isEmpty
                ? null
                : _customerNameCtrl.text.trim(),
            customerPhone: _customerPhoneCtrl.text.trim().isEmpty
                ? null
                : _customerPhoneCtrl.text.trim(),
          );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AppColors.success,
          content: Text(
            sale.isLocal
                ? 'Sale ${sale.invoiceNumber} saved offline – will sync when online'
                : 'Sale ${sale.invoiceNumber} recorded',
          ),
        ),
      );
      Navigator.of(context).pop();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(backgroundColor: AppColors.destructive, content: Text('$e')),
      );
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final medicines = context.watch<MedicineRepository>().all();
    final filtered = _query.isEmpty
        ? medicines
        : medicines.where((m) =>
            m.name.toLowerCase().contains(_query.toLowerCase())).toList();
    final fmt = NumberFormat.decimalPattern();

    return Scaffold(
      appBar: AppBar(title: const Text('New sale')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search medicines',
                prefixIcon: Icon(Icons.search),
              ),
              onChanged: (v) => setState(() => _query = v),
            ),
          ),
          Expanded(
            child: filtered.isEmpty
                ? Center(
                    child: Text('No medicines available',
                        style: TextStyle(color: AppColors.mutedFg)),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    itemCount: filtered.length,
                    separatorBuilder: (_, _) => const Divider(height: 1),
                    itemBuilder: (_, i) {
                      final m = filtered[i];
                      final inCart = _cart[m.id];
                      return ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text(m.name,
                            style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text('Stock: ${m.stockQuantity}',
                            style: TextStyle(color: AppColors.mutedFg, fontSize: 12)),
                        trailing: Wrap(
                          spacing: 6,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Text('RWF ${fmt.format(m.unitPrice)}',
                                style:
                                    const TextStyle(fontWeight: FontWeight.w700)),
                            if (inCart != null)
                              Row(
                                children: [
                                  IconButton(
                                    onPressed: () =>
                                        _setQty(m.id, inCart.quantity - 1),
                                    icon: const Icon(Icons.remove_circle_outline),
                                    color: AppColors.destructive,
                                  ),
                                  Text('${inCart.quantity}',
                                      style: const TextStyle(
                                          fontWeight: FontWeight.w600)),
                                  IconButton(
                                    onPressed: () => _add(m),
                                    icon: const Icon(Icons.add_circle_outline),
                                    color: AppColors.primary,
                                  ),
                                ],
                              )
                            else
                              IconButton(
                                onPressed: () => _add(m),
                                icon: const Icon(Icons.add_circle, color: AppColors.primary),
                              ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
          if (_cart.isNotEmpty)
            _CheckoutPanel(
              total: _total,
              payment: _payment,
              onPaymentChanged: (p) => setState(() => _payment = p),
              customerName: _customerNameCtrl,
              customerPhone: _customerPhoneCtrl,
              saving: _saving,
              onComplete: _complete,
              itemCount: _cart.values.fold<int>(0, (sum, l) => sum + l.quantity),
            ),
        ],
      ),
    );
  }
}

class _CartLine {
  _CartLine({required this.medicine, required this.quantity});
  final Medicine medicine;
  int quantity;
  num get subtotal => medicine.unitPrice * quantity;
}

class _CheckoutPanel extends StatelessWidget {
  const _CheckoutPanel({
    required this.total,
    required this.payment,
    required this.onPaymentChanged,
    required this.customerName,
    required this.customerPhone,
    required this.saving,
    required this.onComplete,
    required this.itemCount,
  });

  final num total;
  final PaymentMethod payment;
  final ValueChanged<PaymentMethod> onPaymentChanged;
  final TextEditingController customerName;
  final TextEditingController customerPhone;
  final bool saving;
  final VoidCallback onComplete;
  final int itemCount;

  @override
  Widget build(BuildContext context) {
    final fmt = NumberFormat.decimalPattern();
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      padding: EdgeInsets.fromLTRB(16, 14, 16, MediaQuery.of(context).padding.bottom + 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              Text('$itemCount item${itemCount == 1 ? '' : 's'}',
                  style: TextStyle(color: AppColors.mutedFg)),
              const Spacer(),
              Text('RWF ${fmt.format(total)}',
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 36,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: PaymentMethod.values
                  .map((p) => Padding(
                        padding: const EdgeInsets.only(right: 6),
                        child: ChoiceChip(
                          label: Text(p.label),
                          selected: payment == p,
                          onSelected: (_) => onPaymentChanged(p),
                          showCheckmark: false,
                          selectedColor: AppColors.primary,
                          labelStyle: TextStyle(
                            color: payment == p ? Colors.white : AppColors.foreground,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: saving ? null : onComplete,
            child: saving
                ? const SizedBox(
                    height: 20,
                    width: 20,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Text('Complete sale'),
          ),
        ],
      ),
    );
  }
}
