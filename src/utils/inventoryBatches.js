const getExpiryValue = (batch) => batch?.expiry_date || batch?.expiryDate || batch?.expiry;

export const getBatchQuantity = (batch) =>
  Number(batch?.current_quantity ?? batch?.currentQuantity ?? batch?.quantity ?? 0) || 0;

export const getMedicineBatches = (medicine) =>
  Array.isArray(medicine?.batches) ? medicine.batches : [];

export const getMedicineTotalQuantity = (medicine) => {
  const batches = getMedicineBatches(medicine);
  if (batches.length > 0) return batches.reduce((sum, batch) => sum + getBatchQuantity(batch), 0);
  return Number(
    medicine?.totalStock ??
    medicine?.total_stock ??
    medicine?.stock ??
    medicine?.quantity ??
    0
  ) || 0;
};

export const getBatchExpiryStatus = (batch, now = new Date()) => {
  const expiryValue = getExpiryValue(batch);
  if (!expiryValue) return 'Good';
  const expiry = new Date(expiryValue);
  if (Number.isNaN(expiry.getTime())) return 'Good';
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const expiryDay = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  if (expiryDay < today) return 'Expired';
  const warningDate = new Date(today);
  warningDate.setDate(warningDate.getDate() + 90);
  if (expiryDay <= warningDate) return 'Expiring Soon';
  return 'Good';
};

export const getMedicineEarliestExpiry = (medicine) => {
  const expiries = getMedicineBatches(medicine)
    .map((batch) => getExpiryValue(batch))
    .filter(Boolean)
    .map((value) => new Date(value))
    .filter((date) => !Number.isNaN(date.getTime()))
    .sort((left, right) => left - right);
  return expiries[0] || null;
};

export const getMedicineExpiryStatus = (medicine) => {
  const batches = getMedicineBatches(medicine).filter((batch) => getBatchQuantity(batch) > 0);
  if (batches.length === 0) return 'Good';
  const statuses = batches.map((batch) => getBatchExpiryStatus(batch));
  if (statuses.includes('Expired')) return 'Expired';
  if (statuses.includes('Expiring Soon')) return 'Expiring Soon';
  return 'Good';
};

export const sortBatchesByFefo = (batches = []) =>
  [...batches].sort((left, right) => {
    const leftDate = getExpiryValue(left) ? new Date(getExpiryValue(left)).getTime() : Infinity;
    const rightDate = getExpiryValue(right) ? new Date(getExpiryValue(right)).getTime() : Infinity;
    return leftDate - rightDate;
  });

