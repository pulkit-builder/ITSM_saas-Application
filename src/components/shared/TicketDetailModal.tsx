import React from 'react';
import {
  Activity,
  ArrowRight,
  Clock,
  Cpu,
  Layers,
  ShieldAlert,
  User,
  Users,
  X,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { Ticket } from '../../types/saas';
import { SeverityBadge, StatusBadge } from './Badges';

interface TicketDetailModalProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ ticket, onClose }) => {
  const { state } = useSaas();

  if (!ticket) return null;

  const creator = state.users.find((u) => u.user_id === ticket.created_by_user_id);
  const resolver = ticket.resolver_worker_id
    ? state.users.find((u) => u.user_id === ticket.resolver_worker_id)
    : null;
  const asset = state.assets.find((a) => a.asset_id === ticket.asset_id);
  const cluster = state.clusters.find((c) => c.cluster_id === ticket.cluster_id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50/80 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                {ticket.ticket_id}
              </span>
              <StatusBadge status={ticket.ticket_status} />
              <SeverityBadge severity={ticket.priority} />
              {ticket.template_ticket_id && (
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs text-indigo-700">
                  Template: {ticket.template_ticket_id}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">{ticket.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            aria-label="Close popup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[calc(90vh-88px)] space-y-6 overflow-y-auto px-6 py-5">
          {/* Employee-submitted description */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Employee Issue Description
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{ticket.description}</p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <User className="h-3.5 w-3.5" />
                Raised By
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {creator ? creator.FullName : ticket.created_by_user_id}
              </p>
              <p className="text-xs text-slate-500">
                {creator?.identity_id} • {ticket.department}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Cpu className="h-3.5 w-3.5" />
                Asset & Condition
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {asset ? asset.asset_name : ticket.asset_id}
              </p>
              <p className="text-xs text-slate-500">
                {ticket.asset_id} • {ticket.condition}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Layers className="h-3.5 w-3.5" />
                Current Cluster Inbox
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {cluster ? cluster.cluster_name : ticket.cluster_id}
              </p>
              <p className="font-mono text-xs text-indigo-600">{ticket.cluster_id}</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5" />
                Resolver Worker ID
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {resolver ? `${resolver.FullName} (${resolver.user_id})` : 'Unassigned (In Cluster Pool)'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" />
                Impacted Reportees
              </div>
              <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
                {ticket.impacted_reportees} user(s)
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                Last Updated
              </div>
              <p className="mt-1 text-sm font-medium tabular-nums text-slate-900">
                {new Date(ticket.updated_at).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Audit Logs & History */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Activity className="h-4 w-4 text-indigo-600" />
                Immutable Logs & Audit History ({ticket.logs.length})
              </h4>
              <span className="text-xs text-slate-500">Append-only audit trail</span>
            </div>

            <div className="space-y-2.5 border-l-2 border-indigo-200 pl-4">
              {ticket.logs.map((log) => (
                <div
                  key={log.log_id}
                  className="relative rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                >
                  <span className="absolute -left-[23px] top-4 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">{log.log_id}</span>
                      <span className="text-sm font-semibold text-slate-900">{log.action}</span>
                    </div>
                    <span className="text-xs tabular-nums text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{log.details}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                      Actor: {log.actor}
                    </span>
                    {(log.from_status || log.to_status) && (
                      <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-700">
                        {log.from_status || 'New'} <ArrowRight className="h-3 w-3" /> {log.to_status}
                      </span>
                    )}
                    {(log.from_cluster_id || log.to_cluster_id) && (
                      <span className="inline-flex items-center gap-1 rounded bg-violet-50 px-1.5 py-0.5 font-mono text-violet-700">
                        {log.from_cluster_id || 'Router'} <ArrowRight className="h-3 w-3" />{' '}
                        {log.to_cluster_id || log.from_cluster_id}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
