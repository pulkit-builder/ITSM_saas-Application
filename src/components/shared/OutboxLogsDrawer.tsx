import React, { useState } from 'react';
import { Database, FileText, Mail, Server, X } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import { StatusBadge } from './Badges';

interface OutboxLogsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const OutboxLogsDrawer: React.FC<OutboxLogsDrawerProps> = ({ open, onClose }) => {
  const { state } = useSaas();
  const [tab, setTab] = useState<'outbox' | 'schemas' | 'tech'>('outbox');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              System Telemetry, Mail/SFTP Outbox & Architecture
            </h3>
            <p className="text-xs text-slate-500">
              Inspect triggered onboarding/offboarding emails, SFTP invoices, tenant schemas, and logging design.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-6 pt-3">
          {[
            { id: 'outbox', label: `Mail & SFTP Outbox (${state.outbox.length})`, icon: Mail },
            { id: 'schemas', label: `Tenant DB Schemas (${state.tenants.length})`, icon: Database },
            { id: 'tech', label: 'Ticket Logging Tech Notes', icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as 'outbox' | 'schemas' | 'tech')}
                className={`inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 px-3 py-2 text-xs font-medium transition ${
                  active
                    ? 'border-slate-200 bg-white text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'outbox' && (
            <div className="space-y-3">
              {state.outbox.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                      {ev.type}
                    </span>
                    <span className="text-xs tabular-nums text-slate-500">
                      {new Date(ev.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{ev.subject}</p>
                  <p className="mt-0.5 text-xs text-slate-500">To: {ev.recipient}</p>
                  <p className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-700">
                    {ev.body}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(ev.metadata).map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded bg-slate-200/70 px-2 py-0.5 font-mono text-[11px] text-slate-700"
                      >
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'schemas' && (
            <div className="space-y-3">
              {state.tenants.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">{t.company_name}</h4>
                      <p className="text-xs text-slate-500">
                        Domain: {t.organisation_domain} • Admin: {t.admin_username}
                      </p>
                    </div>
                    <StatusBadge status={t.payment_status} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="text-slate-500">PostgreSQL Schema:</span>
                      <p className="font-mono font-semibold text-indigo-700">{t.tenant_schema}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Invoice & SFTP:</span>
                      <p className="font-medium text-slate-800">
                        {t.invoice_id} ({t.sftp_delivery_status})
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'tech' && (
            <div className="space-y-4 text-sm text-slate-700">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                <h4 className="flex items-center gap-2 font-semibold text-indigo-950">
                  <Server className="h-4 w-4 text-indigo-600" />
                  Technical Architecture Note: Ticket Audit Logging & Multi-Tenancy
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-indigo-900/80">
                  Every ticket transition in this frontend emits structured, append-only audit records matching the recommended backend schema below.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 p-4 text-xs leading-relaxed">
                <div>
                  <h5 className="font-semibold text-slate-900">1. Append-Only Ticket Audit Table (per Tenant Schema)</h5>
                  <p className="mt-1 text-slate-600">
                    Store logs in <code className="rounded bg-slate-100 px-1 py-0.5">{'<tenant_schema>.ticket_audit_logs'}</code> with fields:
                    <code className="ml-1 rounded bg-slate-100 px-1 py-0.5">log_id, ticket_id, actor_user_id, action, from_status, to_status, from_cluster_id, to_cluster_id, correlation_id, created_at</code>.
                    Never UPDATE/DELETE log rows—only INSERT inside the same DB transaction as the ticket mutation.
                  </p>
                </div>
                <div>
                  <h5 className="font-semibold text-slate-900">2. Concurrency Lock on "Assign to Me" (UC-19)</h5>
                  <p className="mt-1 text-slate-600">
                    Use an optimistic atomic update: <code className="rounded bg-slate-100 px-1 py-0.5">UPDATE tickets SET resolver_worker_id = :uid, ticket_status = 'Work in Progress' WHERE ticket_id = :tid AND resolver_worker_id IS NULL</code>. Broadcast the assignment via WebSocket/SSE so all cluster peers lose the button in runtime.
                  </p>
                </div>
                <div>
                  <h5 className="font-semibold text-slate-900">3. Invoice Generation & SFTP Delivery (UC-03)</h5>
                  <p className="mt-1 text-slate-600">
                    Verify Razorpay webhook signature (<code className="rounded bg-slate-100 px-1 py-0.5">X-Razorpay-Signature</code>), generate PDF/UBL invoice via an internal worker (e.g., Puppeteer/PDFKit or Zoho/Razorpay Invoices API), upload to the tenant&apos;s configured SFTP bucket, and dispatch email via SES/SendGrid.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
