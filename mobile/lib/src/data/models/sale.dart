class SaleItem {
  SaleItem({
    required this.medicineId,
    required this.medicineName,
    required this.quantity,
    required this.unitPrice,
  });

  final String medicineId;
  final String medicineName;
  final num quantity;
  final num unitPrice;

  num get subtotal => quantity * unitPrice;

  Map<String, dynamic> toJson() => {
        'medicine_id': medicineId,
        'medicine_name': medicineName,
        'quantity': quantity,
        'unit_price': unitPrice,
      };

  factory SaleItem.fromJson(Map json) => SaleItem(
        medicineId: '${json['medicine_id'] ?? json['medicineId'] ?? ''}',
        medicineName: (json['medicine_name'] ?? json['medicineName'] ?? '') as String,
        quantity: (json['quantity'] as num?) ?? 0,
        unitPrice: (json['unit_price'] as num?) ?? (json['price'] as num?) ?? 0,
      );
}

enum PaymentMethod { cash, mobileMoney, card, credit }

extension PaymentMethodX on PaymentMethod {
  String get apiValue {
    switch (this) {
      case PaymentMethod.cash:
        return 'CASH';
      case PaymentMethod.mobileMoney:
        return 'MOBILE_MONEY';
      case PaymentMethod.card:
        return 'CARD';
      case PaymentMethod.credit:
        return 'CREDIT';
    }
  }

  String get label {
    switch (this) {
      case PaymentMethod.cash:
        return 'Cash';
      case PaymentMethod.mobileMoney:
        return 'Mobile Money';
      case PaymentMethod.card:
        return 'Card';
      case PaymentMethod.credit:
        return 'Credit';
    }
  }
}

class Sale {
  Sale({
    required this.id,
    required this.invoiceNumber,
    required this.items,
    required this.total,
    required this.paymentMethod,
    DateTime? createdAt,
    this.customerName,
    this.customerPhone,
    this.isLocal = false,
  }) : createdAt = createdAt ?? DateTime.now();

  final String id;
  final String invoiceNumber;
  final List<SaleItem> items;
  final num total;
  final PaymentMethod paymentMethod;
  final DateTime createdAt;
  final String? customerName;
  final String? customerPhone;

  /// `true` when the sale was created offline and is waiting for sync.
  final bool isLocal;

  Map<String, dynamic> toApiPayload() => {
        'invoice_number': invoiceNumber,
        'items': items.map((i) => i.toJson()).toList(),
        'total_amount': total,
        'payment_method': paymentMethod.apiValue,
        'customer_name': customerName,
        'customer_phone': customerPhone,
        'created_at': createdAt.toIso8601String(),
      };

  Map<String, dynamic> toJson() => {
        ...toApiPayload(),
        'id': id,
        'is_local': isLocal,
      };

  factory Sale.fromJson(Map<String, dynamic> json) {
    final rawItems = (json['items'] as List?) ?? const [];
    return Sale(
      id: '${json['id'] ?? json['_id'] ?? json['sale_id'] ?? ''}',
      invoiceNumber: (json['invoice_number'] ?? json['invoiceNumber'] ?? '') as String,
      items: rawItems
          .whereType<Map>()
          .map((m) => SaleItem.fromJson(m))
          .toList(),
      total: (json['total_amount'] ?? json['total'] ?? 0) as num,
      paymentMethod: _parsePayment(json['payment_method'] ?? json['paymentMethod']),
      createdAt: DateTime.tryParse(
            (json['created_at'] ?? json['createdAt'] ?? '').toString(),
          ) ??
          DateTime.now(),
      customerName: json['customer_name'] as String?,
      customerPhone: json['customer_phone'] as String?,
      isLocal: json['is_local'] == true,
    );
  }

  static PaymentMethod _parsePayment(dynamic v) {
    final s = v?.toString().toUpperCase();
    switch (s) {
      case 'MOBILE_MONEY':
        return PaymentMethod.mobileMoney;
      case 'CARD':
        return PaymentMethod.card;
      case 'CREDIT':
        return PaymentMethod.credit;
      default:
        return PaymentMethod.cash;
    }
  }
}
