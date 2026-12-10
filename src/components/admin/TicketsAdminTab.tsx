import React, { useMemo, useState } from 'react';
import { ExternalLink, Filter, Plus, Ticket as TicketIcon, Trash2 } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import { ASSET_CONDITIONS } from '../../data/seedData';
import type { StageRoute, Ticket, TicketSeverity } from '../../types/saas';
import { SeverityBadge, StatusBadge } from '../shared/Badges';
import { TicketDetailModal } from '../shared/TicketDetailModal';

export const TicketsAdminTab: React.FC = () => {
  const { state, createPreconfiguredTicket } = useSaas();

  // UC-10 Preconfigured Ticket Form
  const [ticketId, setTicketId] = useState('TPL-NET-505');
  const [ticketName, setTicketName] = useState('Office Wi-Fi Certificate Renewal');
  const [description, setDescription] = useState(
    'Renew expired 802.1X EAP-TLS device certificate for corporate SSID.'
  );
  const [groupName, setGroupName] = useState('Network Reliability Group');
  const [groupId, setGroupId] = useState('GRP-NET-03');
  const [department, setDepartment] = useState('Network Ops');
  const [severity, setSeverity] = useState<TicketSeverity>('Medium');
  const [clusterId, setClusterId] = useState(state.clusters[0]?.cluster_id || 'CLU-NET-03');
  const [defaultAssetId, setDefaultAssetId] = useState(state.assets[0]?.asset_id || 'AST-VPN-GW');
  const [defaultCondition, setDefaultCondition] = useState(ASSET_CONDITIONS[3]);

  // UC-20 Stage routes decided at ticket creation stage by Tenant Admin
  const [stageRoutes, setStageRoutes] = useState<StageRoute[]>([
    { stage_name: 'IAM Certificate Reissue', target_cluster_id: 'CLU-IAM-02' },
    { stage_name: 'Hardware NIC Escalation', target_cluster_id: 'CLU-HW-01' },
    { stage_name: 'Done', target_cluster_id: 'CLU-NET-03' },
  ]);
  const [newStageName, setNewStageName] = useState('');
  const [newStageCluster, setNewStageCluster] = useState(state.clusters[0]?.cluster_id || 'CLU-HW-01');

  // UC-11 Dashboard Filters & Popup
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [clusterFilter, setClusterFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const dashboardTickets = useMemo(() => {
    return state.tickets.filter((t) => {
      const matchStatus = statusFilter === 'ALL' || t.ticket_status === statusFilter;
      const matchCluster = clusterFilter === 'ALL' || t.cluster_id === clusterFilter;
      return matchStatus && matchCluster;
    });
  }, [state.tickets, statusFilter, clusterFilter]);

  const kpis = useMemo(() => {
    const total = state.tickets.length;
    const open = state.tickets.filter((t) => t.ticket_status === 'Open').length;
    const wip = state.tickets.filter(
      (t) => t.ticket_status !== 'Open' && t.ticket_status !== 'Done'
    ).length;
    const done = state.tickets.filter((t) => t.ticket_status === 'Done').length;
    return { total, open, wip, done };
  }, [state.tickets]);

  const handleAddStageRoute = () => {
    if (!newStageName.trim()) return;
    setStageRoutes((prev) => [
      ...prev,
      { stage_name: newStageName.trim(), target_cluster_id: newStageCluster },
    ]);
    setNewStageName('');
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketId.trim() || !ticketName.trim()) return;
    createPreconfiguredTicket({
      ticket_id: ticketId.trim().toUpperCase(),
      ticket_name: ticketName.trim(),
      description: description.trim(),
      group_name: groupName.trim(),
      group_id: groupId.trim().toUpperCase(),
      department: department.trim(),
      severity,
      cluster_id: clusterId,
      default_asset_id: defaultAssetId,
      default_condition: defaultCondition,
      stage_routes: stageRoutes,
    });
    setTicketId(`TPL-${Math.floor(100 + Math.random() * 900)}`);
    setTicketName('');
  };

  return (
    <div className="space-y-6">
      {/* UC-11 KPI Aggregations */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Tickets', value: kpis.total, tone: 'text-slate-900' },
          { label: 'Open / Unclaimed', value: kpis.open, tone: 'text-sky-700' },
          { label: 'In Progress / Routed', value: kpis.wip, tone: 'text-violet-700' },
          { label: 'Done / Cancelled', value: kpis.done, tone: 'text-emerald-700' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* UC-11 Tickets Dashboard with Link Popup */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              UC-11: Tickets Dashboard & Link Popup Inspector
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Aggregated Ticket Ledger ({dashboardTickets.length})
            </h3>
            <p className="text-xs text-slate-500">
              Click any ticket link to open the full employee submission popup with logs & audit history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Work in Progress">Work in Progress</option>
              <option value="Done">Done</option>
            </select>
            <select
              value={clusterFilter}
              onChange={(e) => setClusterFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Clusters</option>
              {state.clusters.map((c) => (
                <option key={c.cluster_id} value={c.cluster_id}>
                  {c.cluster_id} — {c.cluster_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">Ticket Link</th>
                <th className="pb-2.5 pr-3 font-semibold">Issue Title & Asset</th>
                <th className="pb-2.5 pr-3 font-semibold">Raised By</th>
                <th className="pb-2.5 pr-3 font-semibold">Current Cluster</th>
                <th className="pb-2.5 pr-3 font-semibold">Resolver</th>
                <th className="pb-2.5 pr-3 font-semibold">Priority</th>
                <th className="pb-2.5 pr-3 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Audit Logs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dashboardTickets.map((t) => {
                const creator = state.users.find((u) => u.user_id === t.created_by_user_id);
                const resolver = t.resolver_worker_id
                  ? state.users.find((u) => u.user_id === t.resolver_worker_id)
                  : null;
                return (
                  <tr key={t.ticket_id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(t)}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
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
                    <td className="py-3 pr-3 text-slate-700">
                      {creator?.FullName || t.created_by_user_id}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-700">
                        {t.cluster_id}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">
                      {resolver ? `${resolver.FullName} (${resolver.user_id})` : 'Unassigned'}
                    </td>
                    <td className="py-3 pr-3">
                      <SeverityBadge severity={t.priority} />
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={t.ticket_status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(t)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                      >
                        View ({t.logs.length})
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* UC-10: Create Pre-Configured Tickets (Tenant Admin Only) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateTemplate}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-10: Pre-Configured Ticket Builder (Tenant Admin Only)
              </span>
              <h3 className="text-base font-bold text-slate-900">
                Create Self-Service Ticket Template & Stage Routing
              </h3>
            </div>
            <TicketIcon className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">ticket_id *</label>
              <input
                required
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">severity *</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as TicketSeverity)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">ticket_name *</label>
            <input
              required
              value={ticketName}
              onChange={(e) => setTicketName(e.target.value)}
              placeholder="e.g. Cloud Bastion Access Issue"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">description *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">group_id</label>
              <input
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">group_name</label>
              <input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Assigned Cluster</label>
              <select
                value={clusterId}
                onChange={(e) => setClusterId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs"
              >
                {state.clusters.map((c) => (
                  <option key={c.cluster_id} value={c.cluster_id}>
                    {c.cluster_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Default Asset</label>
              <select
                value={defaultAssetId}
                onChange={(e) => setDefaultAssetId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs"
              >
                {state.assets.map((a) => (
                  <option key={a.asset_id} value={a.asset_id}>
                    {a.asset_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Default Condition</label>
              <select
                value={defaultCondition}
                onChange={(e) => setDefaultCondition(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs"
              >
                {ASSET_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stage Transition Configurator for UC-20 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-800">
              Configured Stage → Cluster Transitions (Used by Resolvers in UC-20)
            </p>
            <div className="mt-2 space-y-1.5">
              {stageRoutes.map((sr, i) => (
                <div
                  key={`${sr.stage_name}-${i}`}
                  className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs"
                >
                  <span>
                    Stage: <strong>{sr.stage_name}</strong> →{' '}
                    <span className="font-mono text-indigo-700">{sr.target_cluster_id}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStageRoutes((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                placeholder="Stage name (e.g. L2 Escalation)"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
              />
              <select
                value={newStageCluster}
                onChange={(e) => setNewStageCluster(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
              >
                {state.clusters.map((c) => (
                  <option key={c.cluster_id} value={c.cluster_id}>
                    {c.cluster_id}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddStageRoute}
                className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Add
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Publish Pre-Configured Ticket
          </button>
        </form>

        {/* Pre-Configured Catalog Preview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-6">
          <h3 className="text-base font-bold text-slate-900">
            Published Pre-Configured Tickets ({state.preconfiguredTickets.length})
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Visible to employees in Self-Service Knowledge (UC-14) with employee-relevant fields.
          </p>

          <div className="mt-4 space-y-3">
            {state.preconfiguredTickets.map((tpl) => (
              <div key={tpl.ticket_id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {tpl.ticket_id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{tpl.ticket_name}</h4>
                  </div>
                  <SeverityBadge severity={tpl.severity} />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{tpl.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-slate-500">
                  <span className="rounded bg-slate-100 px-2 py-0.5">
                    Group: {tpl.group_name} ({tpl.group_id})
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">Dept: {tpl.department}</span>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-indigo-700">
                    Cluster: {tpl.cluster_id}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
    </div>
  );
};
