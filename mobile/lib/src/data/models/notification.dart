class AppNotification {
  AppNotification({
    required this.id,
    required this.title,
    required this.body,
    DateTime? createdAt,
    this.isRead = false,
    this.type,
  }) : createdAt = createdAt ?? DateTime.now();

  final String id;
  final String title;
  final String body;
  final DateTime createdAt;
  final bool isRead;
  final String? type;

  AppNotification copyWith({bool? isRead}) => AppNotification(
        id: id,
        title: title,
        body: body,
        createdAt: createdAt,
        isRead: isRead ?? this.isRead,
        type: type,
      );

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: '${json['id'] ?? json['_id'] ?? ''}',
      title: (json['title'] ?? json['subject'] ?? 'Notification') as String,
      body: (json['message'] ?? json['body'] ?? '') as String,
      createdAt: DateTime.tryParse(
            (json['created_at'] ?? json['createdAt'] ?? '').toString(),
          ) ??
          DateTime.now(),
      isRead: json['isRead'] == true || json['is_read'] == true,
      type: json['type'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'body': body,
        'created_at': createdAt.toIso8601String(),
        'isRead': isRead,
        'type': type,
      };
}
