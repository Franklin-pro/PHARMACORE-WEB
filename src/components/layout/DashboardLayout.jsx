import { Sidebar } from './Sidebar';
import { Header } from './Header';
import useAuthStore from '../../store/auth.store';

export const DashboardLayout = ({ children }) => {
  const tenantSwitchVersion = useAuthStore((state) => state.tenantSwitchVersion);

  return (
    <div className="flex h-screen overflow-hidden" key={tenantSwitchVersion}>
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto bg-background p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
