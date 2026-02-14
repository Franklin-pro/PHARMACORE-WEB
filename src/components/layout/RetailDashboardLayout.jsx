import { RetailSidebar } from './RetailSidebar';

export const RetailDashboardLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-background">
      <RetailSidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};