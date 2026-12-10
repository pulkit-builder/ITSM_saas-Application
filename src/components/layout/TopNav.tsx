import React from 'react';
import {
  Building2,
  Inbox,
  LayoutGrid,
  Mail,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { PersonaView } from '../../types/saas';

interface TopNavProps {
  activePersona: PersonaView;
  onChangePersona: (p: PersonaView) => void;
  onOpenOutbox: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activePersona,
  onChangePersona,
  onOpenOutbox,
}) => {
  const { state, setActiveTenantId, resetDemoData } = useSaas();
  const activeTenant = state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0];

  const navItems: { id: PersonaView; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'main', label: 'Main Screen', sub: 'UC-01..03', icon: LayoutGrid },
    { id: 'tenant_admin', label: 'Tenant Admin', sub: 'UC-04..12', icon: ShieldCheck },
    { id: 'employee', label: 'Employee', sub: 'UC-13..17', icon: UserCheck },
    { id: 'resolver', label: 'Resolver Group', sub: 'UC-18..20', icon: Inbox },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-slate-900">OpsSphere SaaS</span>
              <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-700 sm:inline-block">
                {activeTenant?.tenant_schema}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Multi-Tenant ITSM, Asset & Identity Control</p>
          </div>
        </div>

        {/* Persona Switcher */}
        <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePersona === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangePersona(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                <span className="hidden rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-500 md:inline-block">
                  {item.sub}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {state.tenants.length > 1 && (
            <select
              value={state.activeTenantId}
              onChange={(e) => setActiveTenantId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
              title="Switch active provisioned tenant"
            >
              {state.tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.company_name}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={onOpenOutbox}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Mail className="h-3.5 w-3.5 text-indigo-600" />
            <span>Outbox & Logs</span>
            <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[11px] font-semibold tabular-nums text-indigo-700">
              {state.outbox.length}
            </span>
          </button>

          <button
            onClick={resetDemoData}
            title="Reset demo data to initial seed"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
