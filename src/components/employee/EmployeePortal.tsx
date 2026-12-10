import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Laptop,
  PlusCircle,
  Send,
  User,
  XCircle,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import { ASSET_CONDITIONS } from '../../data/seedData';
import type { PreconfiguredTicket, Ticket, TicketSeverity } from '../../types/saas';
import { SeverityBadge, StatusBadge } from '../shared/Badges';
import { TicketDetailModal } from '../shared/TicketDetailModal';

export const EmployeePortal: React.FC = () => {
  const {
    state,
    setActiveEmployeeUserId,
    requestAssetForEmployee,
    resolveRoutingCluster,
    raiseTicket,
    cancelTicket,
  } = useSaas();

  const currentEmployee =
    state.users.find((u) => u.user_id === state.activeEmployeeUserId) || state.users[0];
  const manager = state.users.find((u) => u.user_id === currentEmployee?.manager_id);

  // Raise Ticket Form (UC-15)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assetId, setAssetId] = useState(state.assets[0]?.asset_id || 'AST-MBP-16');
  const [condition, setCondition] = useState(ASSET_CONDITIONS[0]);
  const [impactedReportees, setImpactedReportees] = useState(1);
  const [priority, setPriority] = useState<TicketSeverity>('Medium');
  const [requestAssetId, setRequestAssetId] = useState(state.assets[0]?.asset_id || 'AST-MBP-16');
  const [popupTicket, setPopupTicket] = useState<Ticket | null>(null);

  const employeeAssets = useMemo(() => {
    return state.assetAssignments.filter((a) => a.user_id === currentEmployee?.user_id);
  }, [state.assetAssignments, currentEmployee]);

  const myTickets = useMemo(() => {
    return state.tickets.filter((t) => t.created_by_user_id === currentEmployee?.user_id);
  }, [state.tickets, currentEmployee]);

  const predictedClusterId = useMemo(() => {
    return resolveRoutingCluster(assetId, condition, selectedTemplateId || undefined);
  }, [assetId, condition, selectedTemplateId, resolveRoutingCluster]);

  const predictedCluster = state.clusters.find((c) => c.cluster_id === predictedClusterId);

  const handleApplyTemplate = (tpl: PreconfiguredTicket) => {
    setSelectedTemplateId(tpl.ticket_id);
    setTitle(tpl.ticket_name);
    setDescription(tpl.description);
    if (tpl.default_asset_id) setAssetId(tpl.default_asset_id);
    if (tpl.default_condition) setCondition(tpl.default_condition);
    setPriority(tpl.severity);
  };

  const handleRaiseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee || currentEmployee.status === 'Offboarded') return;
    raiseTicket({
      template_ticket_id: selectedTemplateId || undefined,
      title: title.trim() || `${condition} on ${assetId}`,
      description: description.trim() || 'Submitted via Employee Self-Service Portal.',
      asset_id: assetId,
      condition,
      impacted_reportees: Number(impactedReportees),
      priority,
      created_by_user_id: currentEmployee.user_id,
    });
    setTitle('');
    setDescription('');
    setSelectedTemplateId('');
  };

  return (
    <div className="space-y-6">
      {/* Employee Persona Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Employee Self-Service Portal (UC-13 to UC-17)
          </span>
          <h1 className="mt-0.5 text-xl font-bold text-slate-900">
            Welcome, {currentEmployee?.FullName}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Acting as Employee:</span>
          <select
            value={currentEmployee?.user_id}
            onChange={(e) => setActiveEmployeeUserId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {state.users.map((u) => (
              <option key={u.user_id} value={u.user_id}>
                {u.FullName} ({u.employeeId}) — {u.status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {currentEmployee?.status === 'Offboarded' && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800">
          This employee was offboarded (UC-06): access revoked, assets returned to pool, and active resolver tasks reassigned.
        </div>
      )}

      {/* UC-13: Profile & Assigned Assets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-13: Onboarding Profile
              </span>
              <h2 className="text-base font-bold text-slate-900">Employee Identity Details</h2>
            </div>
            <User className="h-5 w-5 text-indigo-600" />
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-slate-500">FullName</dt>
              <dd className="font-semibold text-slate-900">{currentEmployee?.FullName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">identity_id</dt>
              <dd className="font-mono font-semibold text-indigo-700">
                {currentEmployee?.identity_id}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">employeeId</dt>
              <dd className="font-mono text-slate-800">{currentEmployee?.employeeId}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge status={currentEmployee?.status || 'Active'} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">department</dt>
              <dd className="font-medium text-slate-800">{currentEmployee?.department}</dd>
            </div>
            <div>
              <dt className="text-slate-500">designation</dt>
              <dd className="font-medium text-slate-800">{currentEmployee?.designation}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">email</dt>
              <dd className="font-medium text-slate-800">{currentEmployee?.email}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Reporting Manager</dt>
              <dd className="font-medium text-slate-800">
                {manager ? `${manager.FullName} (${manager.user_id})` : 'Top-level Tenant Admin'}
              </dd>
            </div>
          </dl>
        </div>

        {/* UC-13: Assigned Assets */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                  UC-13: Assigned Assets (From Asset Table)
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  My Hardware & Software Assets ({employeeAssets.length})
                </h2>
              </div>
              <Laptop className="h-5 w-5 text-indigo-600" />
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 font-semibold">asset_id</th>
                    <th className="pb-2 font-semibold">Asset Name</th>
                    <th className="pb-2 font-semibold">Assigned Date</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employeeAssets.map((asg) => {
                    const asset = state.assets.find((a) => a.asset_id === asg.asset_id);
                    return (
                      <tr key={asg.assignment_id}>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-indigo-700">
                          {asg.asset_id}
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-slate-900">{asset?.asset_name}</p>
                          <p className="text-[11px] text-slate-500">{asset?.description}</p>
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums text-slate-600">{asg.assigned_at}</td>
                        <td className="py-2.5">
                          <StatusBadge status={asg.status} />
                        </td>
                      </tr>
                    );
                  })}
                  {employeeAssets.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-400">
                        No assets currently assigned to this employee.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="text-xs font-medium text-slate-700">Need another asset?</span>
            <div className="flex items-center gap-2">
              <select
                value={requestAssetId}
                onChange={(e) => setRequestAssetId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                {state.assets.map((a) => (
                  <option key={a.asset_id} value={a.asset_id}>
                    {a.asset_name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={currentEmployee?.status === 'Offboarded'}
                onClick={() => requestAssetForEmployee(requestAssetId, currentEmployee.user_id)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Request Asset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UC-14 Self-Service Knowledge & UC-15 Raise Ticket */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* UC-14: Browsing Self-Service Knowledge (only required fields) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-14: Browsing Self-Service Knowledge
              </span>
              <h2 className="text-base font-bold text-slate-900">
                Pre-Configured Support Catalog
              </h2>
            </div>
            <BookOpen className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="mt-4 space-y-3">
            {state.preconfiguredTickets.map((tpl) => (
              <div
                key={tpl.ticket_id}
                className={`rounded-xl border p-3.5 transition ${
                  selectedTemplateId === tpl.ticket_id
                    ? 'border-indigo-500 bg-indigo-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-indigo-700">
                    {tpl.ticket_id}
                  </span>
                  <SeverityBadge severity={tpl.severity} />
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{tpl.ticket_name}</h3>
                <p className="mt-1 text-xs text-slate-600">{tpl.description}</p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Dept: {tpl.department}</span>
                  <button
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <PlusCircle className="h-3 w-3" />
                    Raise Using Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* UC-15 & UC-16: Raise Ticket & Live Routing Preview */}
        <form
          onSubmit={handleRaiseTicket}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-15 & UC-16: Raise Ticket & Auto-Cluster Routing
              </span>
              <h2 className="text-base font-bold text-slate-900">Submit New Support Request</h2>
            </div>
            <Send className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Asset *</label>
              <select
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {state.assets.map((a) => (
                  <option key={a.asset_id} value={a.asset_id}>
                    {a.asset_name} ({a.asset_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Condition *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {ASSET_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Impacted Reportees (Count) *
              </label>
              <input
                type="number"
                min={1}
                value={impactedReportees}
                onChange={(e) => setImpactedReportees(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Initial Priority *</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketSeverity)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Issue Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Briefly describe the issue or pick a template on the left"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Detailed Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Steps to reproduce, error codes, or urgency details..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          {/* UC-16 Live Auto-Routing Preview */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-950">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-indigo-600" />
              <span>
                <strong>UC-16 Auto-Route Match:</strong> Asset{' '}
                <span className="font-mono">{assetId}</span> + Condition{' '}
                <span className="font-semibold">{condition}</span> →{' '}
                <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                  {predictedClusterId}
                </span>{' '}
                ({predictedCluster?.cluster_name})
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={currentEmployee?.status === 'Offboarded'}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Submit & Auto-Route Ticket
            </button>
          </div>
        </form>
      </div>

      {/* UC-16 & UC-17: My Tickets Status, Routing & Cancellation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4">
          <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
            UC-16 & UC-17: My Ticket Status, Routing & Cancellation
          </span>
          <h2 className="text-base font-bold text-slate-900">
            My Raised Tickets ({myTickets.length})
          </h2>
          <p className="text-xs text-slate-500">
            Cancelling a ticket sets ticket_status to Done and removes it from the resolver inbox.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">Ticket ID</th>
                <th className="pb-2.5 pr-3 font-semibold">Title & Asset</th>
                <th className="pb-2.5 pr-3 font-semibold">Routed Cluster</th>
                <th className="pb-2.5 pr-3 font-semibold">Priority</th>
                <th className="pb-2.5 pr-3 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">UC-17 Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myTickets.map((t) => {
                const cluster = state.clusters.find((c) => c.cluster_id === t.cluster_id);
                return (
                  <tr key={t.ticket_id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => setPopupTicket(t)}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2"
                      >
                        {t.ticket_id}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900">{t.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.asset_id} • {t.condition} • {t.impacted_reportees} impacted
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-700">
                        {t.cluster_id}
                      </span>
                      <span className="ml-1.5 text-slate-600">{cluster?.cluster_name}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <SeverityBadge severity={t.priority} />
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={t.ticket_status} />
                    </td>
                    <td className="py-3 text-right">
                      {t.ticket_status !== 'Done' ? (
                        <button
                          type="button"
                          onClick={() =>
                            cancelTicket(
                              t.ticket_id,
                              `${currentEmployee.FullName} (${currentEmployee.employeeId})`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel Ticket
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Closed (Done)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {myTickets.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-5 text-center text-slate-400">
                    No tickets raised by {currentEmployee?.FullName} yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <TicketDetailModal ticket={popupTicket} onClose={() => setPopupTicket(null)} />
    </div>
  );
};
