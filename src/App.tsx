import { useState } from 'react';
import { TenantAdminLayout } from './components/admin/TenantAdminLayout';
import { EmployeePortal } from './components/employee/EmployeePortal';
import { TopNav } from './components/layout/TopNav';
import { MainScreen } from './components/main/MainScreen';
import { ResolverWorkspace } from './components/resolver/ResolverWorkspace';
import { OutboxLogsDrawer } from './components/shared/OutboxLogsDrawer';
import { ToastContainer } from './components/shared/ToastContainer';
import { SaasProvider } from './context/SaasContext';
import type { PersonaView } from './types/saas';

function AppShell() {
  const [activePersona, setActivePersona] = useState<PersonaView>('main');
  const [outboxOpen, setOutboxOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav
        activePersona={activePersona}
        onChangePersona={setActivePersona}
        onOpenOutbox={() => setOutboxOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {activePersona === 'main' && (
          <MainScreen onGoToAdmin={() => setActivePersona('tenant_admin')} />
        )}
        {activePersona === 'tenant_admin' && <TenantAdminLayout />}
        {activePersona === 'employee' && <EmployeePortal />}
        {activePersona === 'resolver' && <ResolverWorkspace />}
      </main>

      <OutboxLogsDrawer open={outboxOpen} onClose={() => setOutboxOpen(false)} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <SaasProvider>
      <AppShell />
    </SaasProvider>
  );
}
