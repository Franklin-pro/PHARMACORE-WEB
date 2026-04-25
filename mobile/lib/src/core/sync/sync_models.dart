import 'package:uuid/uuid.dart';

enum SyncStatus { pending, syncing, synced, failed }

extension SyncStatusX on SyncStatus {
  String get label {
    switch (this) {
      case SyncStatus.pending:
        return 'Pending';
      case SyncStatus.syncing:
        return 'Syncing';
      case SyncStatus.synced:
        return 'Synced';
      case SyncStatus.failed:
        return 'Failed';
    }
  }
}

/// A single mutation queued while offline (or after a transient failure).
/// Stored in Hive so it survives app restarts.
class SyncOperation {
  SyncOperation({
    String? id,
    required this.entity,
    required this.method,
    required this.path,
    this.payload,
    this.status = SyncStatus.pending,
    DateTime? createdAt,
    this.lastAttemptAt,
    this.attempts = 0,
    this.error,
  })  : id = id ?? const Uuid().v4(),
        createdAt = createdAt ?? DateTime.now();

  final String id;
  final String entity;     // e.g. 'sale', 'medicine', 'stock'
  final String method;     // GET, POST, PUT, PATCH, DELETE
  final String path;       // /sales/add
  final Map<String, dynamic>? payload;
  SyncStatus status;
  final DateTime createdAt;
  DateTime? lastAttemptAt;
  int attempts;
  String? error;

  Map<String, dynamic> toJson() => {
        'id': id,
        'entity': entity,
        'method': method,
        'path': path,
        'payload': payload,
        'status': status.name,
        'createdAt': createdAt.toIso8601String(),
        'lastAttemptAt': lastAttemptAt?.toIso8601String(),
        'attempts': attempts,
        'error': error,
      };

  static SyncOperation fromJson(Map json) {
    return SyncOperation(
      id: json['id'] as String,
      entity: json['entity'] as String,
      method: json['method'] as String,
      path: json['path'] as String,
      payload: (json['payload'] as Map?)?.cast<String, dynamic>(),
      status: SyncStatus.values.firstWhere(
        (s) => s.name == json['status'],
        orElse: () => SyncStatus.pending,
      ),
      createdAt: DateTime.tryParse(json['createdAt'] as String? ?? '') ?? DateTime.now(),
      lastAttemptAt: json['lastAttemptAt'] != null
          ? DateTime.tryParse(json['lastAttemptAt'] as String)
          : null,
      attempts: (json['attempts'] as num?)?.toInt() ?? 0,
      error: json['error'] as String?,
    );
  }
}
