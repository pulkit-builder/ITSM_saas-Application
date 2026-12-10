import React, { useState } from 'react';
import { Boxes, Shield, Ticket, Users } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { AdminTab } from '../../types/saas';
import { AccessControlTab } from './AccessControlTab';
import { AssetsTab } from './AssetsTab';
import { TicketsAdminTab } from './TicketsAdminTab';
import { UserDirectoryTab } from './UserDirectoryTab';

export const TenantAdminLayout: React.FC = () => {
  const { state } = useSaas();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const activeTenant = state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0];

  const tabs: {
    id: AdminTab;
    label: string;
    ucs: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'users', label: 'Tenant Identity Directory', ucs: 'UC-04..07', icon: Users },
    { id: 'access', label: 'Access & Clusters', ucs: 'UC-08..09', icon: Shield },
    { id: 'tickets', label: 'Ticket Screen', ucs: 'UC-10..11', icon: Ticket },
    { id: 'assets', label: 'Asset Screen', ucs: 'UC-12', icon: Boxes },
  ];

  return (
    <div className="space-y-6">
      {/* Tenant Admin Header + Sub-nav */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                Tenant Admin Console
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                Schema: {activeTenant?.tenant_schema}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              {activeTenant?.company_name} — Administration & Governance
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded px-1 py-0.5 font-mono text-[10px] ${
                      active ? 'bg-indigo-500 text-indigo-50' : 'bg-slate-200/70 text-slate-500'
                    }`}
                  >
                    {tab.ucs}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeTab === 'users' && <UserDirectoryTab />}
      {activeTab === 'access' && <AccessControlTab />}
      {activeTab === 'tickets' && <TicketsAdminTab />}
      {activeTab === 'assets' && <AssetsTab />}
    </div>
  );
};
