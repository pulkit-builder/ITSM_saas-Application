import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  ExternalLink,
  Hand,
  Inbox,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { Ticket } from '../../types/saas';
import { SeverityBadge, StatusBadge } from '../shared/Badges';
import { TicketDetailModal } from '../shared/TicketDetailModal';

export const ResolverWorkspace: React.FC = () => {
  const { state, setActiveResolverUserId, assignTicketToMe, changeTicketStage } = useSaas();

  const currentResolver =
    state.users.find((u) => u.user_id === state.activeResolverUserId) || state.users[0];

  const myClusters = useMemo(() => {
    return state.clusters.filter((c) => c.member_user_ids.includes(currentResolver?.user_id));
  }, [state.clusters, currentResolver]);

  const [selectedClusterId, setSelectedClusterId] = useState<string>('ALL_MY_CLUSTERS');
  const [stageSelections, setStageSelections] = useState<Record<string, string>>({});
  const [popupTicket, setPopupTicket] = useState<Ticket | null>(null);

  const inboxTickets = useMemo(() => {
    const myClusterIds = new Set(myClusters.map((c) => c.cluster_id));
    return state.tickets.filter((t) => {
      // UC-17: Cancelled / Done tickets are removed from the inbox screen of the resolver
      if (t.ticket_status === 'Done') return false;
      if (!myClusterIds.has(t.cluster_id)) return false;
      if (selectedClusterId !== 'ALL_MY_CLUSTERS' && t.cluster_id !== selectedClusterId) {
        return false;
      }
      return true;
    });
  }, [state.tickets, myClusters, selectedClusterId]);

  const activeUsers = state.users.filter((u) => u.status !== 'Offboarded');

  const handleStageApply = (ticket: Ticket) => {
    const chosenStageName =
      stageSelections[ticket.ticket_id] || ticket.stage_routes[0]?.stage_name || 'Done';
    const route = ticket.stage_routes.find((r) => r.stage_name === chosenStageName);
    const targetClusterId = route?.target_cluster_id || ticket.cluster_id;
    const actorLabel = `${currentResolver.FullName} (${currentResolver.employeeId})`;

    changeTicketStage(ticket.ticket_id, chosenStageName, targetClusterId, actorLabel);
  };

  return (
    <div className="space-y-6">
      {/* Resolver Header & Persona Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:flex-row lg:items-center">
        <div>
          <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Resolver Group Inbox (UC-18 • UC-19 • UC-20)
          </span>
          <h1 className="mt-0.5 text-xl font-bold text-slate-900">
            Cluster Queue for {currentResolver?.FullName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Member of Clusters:</span>
            {myClusters.length > 0 ? (
              myClusters.map((c) => (
                <span
                  key={c.cluster_id}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700"
                >
                  <Layers className="h-3 w-3" />
                  {c.cluster_id} ({c.cluster_name})
                </span>
              ))
            ) : (
              <span className="text-xs font-medium text-amber-700">
                Not assigned to any resolver cluster
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Acting Resolver:</span>
            <select
              value={currentResolver?.user_id}
              onChange={(e) => {
                setActiveResolverUserId(e.target.value);
                setSelectedClusterId('ALL_MY_CLUSTERS');
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              {activeUsers.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.FullName} ({u.user_id})
                </option>
              ))}
            </select>
          </div>

          <select
            value={selectedClusterId}
            onChange={(e) => setSelectedClusterId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL_MY_CLUSTERS">All My Clusters ({myClusters.length})</option>
            {myClusters.map((c) => (
              <option key={c.cluster_id} value={c.cluster_id}>
                {c.cluster_id} — {c.cluster_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* UC-18 Cluster Inbox */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Inbox className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Active Cluster Inbox ({inboxTickets.length})
              </h2>
              <p className="text-xs text-slate-500">
                Shows requests routed to your clusters. Cancelled tickets and tickets routed away to other clusters are automatically removed.
              </p>
            </div>
          </div>
        </div>

        {inboxTickets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <ShieldCheck className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">Cluster Inbox is Clear</p>
            <p className="mt-1 text-xs text-slate-500">
              No pending tickets in this resolver&apos;s cluster(s). Switch resolver or raise a ticket in the Employee portal.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {inboxTickets.map((ticket) => {
              const creator = state.users.find((u) => u.user_id === ticket.created_by_user_id);
              const assignedResolver = ticket.resolver_worker_id
                ? state.users.find((u) => u.user_id === ticket.resolver_worker_id)
                : null;
              const cluster = state.clusters.find((c) => c.cluster_id === ticket.cluster_id);
              const asset = state.assets.find((a) => a.asset_id === ticket.asset_id);

              const availableStages =
                ticket.stage_routes.length > 0
                  ? ticket.stage_routes
                  : [{ stage_name: 'Done', target_cluster_id: ticket.cluster_id }];

              const currentStageSelection =
                stageSelections[ticket.ticket_id] || availableStages[0].stage_name;

              return (
                <div
                  key={ticket.ticket_id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 transition hover:border-slate-300"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    {/* Ticket Info */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPopupTicket(ticket)}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          {ticket.ticket_id}
                          <ExternalLink className="h-3 w-3" />
                        </button>
                        <StatusBadge status={ticket.ticket_status} />
                        <SeverityBadge severity={ticket.priority} />
                        <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                          {ticket.cluster_id} • {cluster?.cluster_name}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{ticket.title}</h3>
                      <p className="text-xs leading-relaxed text-slate-600">{ticket.description}</p>

                      <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-slate-500">
                        <span>
                          <strong>Asset:</strong> {asset?.asset_name || ticket.asset_id} ({ticket.condition})
                        </span>
                        <span>
                          <strong>Raised by:</strong> {creator?.FullName || ticket.created_by_user_id}
                        </span>
                        <span>
                          <strong>Impacted:</strong> {ticket.impacted_reportees} user(s)
                        </span>
                        <span>
                          <strong>resolver_worker_id:</strong>{' '}
                          <span className="font-mono font-semibold text-slate-800">
                            {ticket.resolver_worker_id || 'null (Unclaimed)'}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* UC-19 & UC-20 Actions */}
                    <div className="flex shrink-0 flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 lg:w-80">
                      {/* UC-19: Assign to Me button removed in runtime for all users once assigned */}
                      {ticket.resolver_worker_id === null ? (
                        <button
                          type="button"
                          onClick={() =>
                            assignTicketToMe(ticket.ticket_id, currentResolver.user_id)
                          }
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Hand className="h-3.5 w-3.5" />
                          Assign to Me (UC-19)
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-900">
                          <UserCheck className="h-4 w-4 shrink-0 text-violet-600" />
                          <span className="truncate">
                            Claimed by{' '}
                            <strong>
                              {assignedResolver?.FullName} ({ticket.resolver_worker_id})
                            </strong>
                          </span>
                        </div>
                      )}

                      {/* UC-20: Stage change -> automatic cluster re-routing */}
                      <div className="space-y-1.5 border-t border-slate-100 pt-2">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          UC-20: Change Stage & Auto-Route Cluster
                        </label>
                        <select
                          value={currentStageSelection}
                          onChange={(e) =>
                            setStageSelections((prev) => ({
                              ...prev,
                              [ticket.ticket_id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {availableStages.map((sr) => (
                            <option key={sr.stage_name} value={sr.stage_name}>
                              {sr.stage_name} → {sr.target_cluster_id}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleStageApply(ticket)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          Update Stage & Route
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TicketDetailModal ticket={popupTicket} onClose={() => setPopupTicket(null)} />
    </div>
  );
};
