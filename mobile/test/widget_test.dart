import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalinkr_mobile/src/core/sync/sync_models.dart';

void main() {
  test('SyncOperation round-trips through JSON', () {
    final op = SyncOperation(
      entity: 'sale',
      method: 'POST',
      path: '/sales/add',
      payload: {'invoice_number': 'INV-1', 'total_amount': 100},
    );

    final restored = SyncOperation.fromJson(op.toJson());
    expect(restored.id, op.id);
    expect(restored.entity, 'sale');
    expect(restored.method, 'POST');
    expect(restored.path, '/sales/add');
    expect(restored.payload?['invoice_number'], 'INV-1');
    expect(restored.status, SyncStatus.pending);
  });
}
