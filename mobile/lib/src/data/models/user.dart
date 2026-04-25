/// Mirrors the user payload shape from the React app's auth store.
class AppUser {
  AppUser({
    required this.id,
    required this.email,
    this.fullName,
    this.role,
    this.tenantId,
    this.tenantName,
    this.businessType,
    this.department,
    this.mustChangePassword = false,
  });

  final String id;
  final String email;
  final String? fullName;
  final String? role;
  final String? tenantId;
  final String? tenantName;
  final String? businessType;
  final String? department;
  final bool mustChangePassword;

  factory AppUser.fromJson(Map<String, dynamic> json) {
    return AppUser(
      id: '${json['id'] ?? json['_id'] ?? json['user_id'] ?? ''}',
      email: (json['email'] ?? '') as String,
      fullName: (json['full_name'] ?? json['name'] ?? json['fullName']) as String?,
      role: (json['role'] as String?)?.toUpperCase(),
      tenantId: '${json['tenant_id'] ?? json['tenantId'] ?? ''}'.isEmpty
          ? null
          : '${json['tenant_id'] ?? json['tenantId']}',
      tenantName: (json['tenant_name'] ?? json['tenantName']) as String?,
      businessType: (json['business_type'] ?? json['pharmacy_type'] ?? json['pharmacyType'])
          ?.toString()
          .toUpperCase(),
      department: (json['department'] ?? json['department_type'] ?? json['departmentType'])
          ?.toString()
          .toUpperCase(),
      mustChangePassword: json['must_change_password'] == true,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'email': email,
        'full_name': fullName,
        'role': role,
        'tenant_id': tenantId,
        'tenant_name': tenantName,
        'business_type': businessType,
        'department': department,
        'must_change_password': mustChangePassword,
      };
}
