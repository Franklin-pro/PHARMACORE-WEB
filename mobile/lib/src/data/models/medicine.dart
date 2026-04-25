class Medicine {
  Medicine({
    required this.id,
    required this.name,
    this.description,
    this.category,
    this.unitPrice = 0,
    this.stockQuantity = 0,
    this.expiryDate,
    this.batchNumber,
    this.barcode,
    this.imageUrl,
  });

  final String id;
  final String name;
  final String? description;
  final String? category;
  final num unitPrice;
  final num stockQuantity;
  final DateTime? expiryDate;
  final String? batchNumber;
  final String? barcode;
  final String? imageUrl;

  bool get isLowStock => stockQuantity > 0 && stockQuantity <= 10;
  bool get isOutOfStock => stockQuantity <= 0;

  bool get isExpiringSoon {
    if (expiryDate == null) return false;
    return expiryDate!.difference(DateTime.now()).inDays <= 30;
  }

  factory Medicine.fromJson(Map<String, dynamic> json) {
    DateTime? parseDate(dynamic v) {
      if (v == null) return null;
      if (v is DateTime) return v;
      return DateTime.tryParse(v.toString());
    }

    num parseNum(dynamic v) {
      if (v == null) return 0;
      if (v is num) return v;
      return num.tryParse(v.toString()) ?? 0;
    }

    return Medicine(
      id: '${json['id'] ?? json['_id'] ?? json['medicine_id'] ?? ''}',
      name: (json['name'] ?? json['medicine_name'] ?? 'Unnamed') as String,
      description: json['description'] as String?,
      category: (json['category'] ?? json['category_name']) as String?,
      unitPrice: parseNum(json['unit_price'] ?? json['price'] ?? json['selling_price']),
      stockQuantity:
          parseNum(json['stock_quantity'] ?? json['quantity'] ?? json['stock'] ?? 0),
      expiryDate: parseDate(json['expiry_date'] ?? json['expiryDate']),
      batchNumber: (json['batch_number'] ?? json['batchNumber']) as String?,
      barcode: json['barcode'] as String?,
      imageUrl: (json['image'] ?? json['image_url']) as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'description': description,
        'category': category,
        'unit_price': unitPrice,
        'stock_quantity': stockQuantity,
        'expiry_date': expiryDate?.toIso8601String(),
        'batch_number': batchNumber,
        'barcode': barcode,
        'image_url': imageUrl,
      };
}
