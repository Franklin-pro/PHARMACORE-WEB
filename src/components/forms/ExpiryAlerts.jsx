import { Alert, AlertDescription, AlertTitle } from '../ui/Alert';
import { AlertCircle } from 'lucide-react';

export const ExpiryAlerts = ({ medicines }) => {
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  const expiringMedicines = medicines?.filter((med) => {
    const expiryDate = new Date(med.expiryDate);
    return expiryDate <= thirtyDaysFromNow && expiryDate >= today;
  });

  const expiredMedicines = medicines?.filter((med) => {
    const expiryDate = new Date(med.expiryDate);
    return expiryDate < today;
  });

  if (!expiringMedicines?.length && !expiredMedicines?.length) {
    return null;
  }

  return (
    <div className="space-y-4">
      {expiredMedicines?.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Expired Medicines</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 space-y-1">
              {expiredMedicines.map((med) => (
                <li key={med.id}>
                  {med.name} - Expired on {new Date(med.expiryDate).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {expiringMedicines?.length > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Expiring Soon</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 space-y-1">
              {expiringMedicines.map((med) => (
                <li key={med.id}>
                  {med.name} - Expires on {new Date(med.expiryDate).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
