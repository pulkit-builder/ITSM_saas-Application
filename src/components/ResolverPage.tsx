import { useState } from 'react';
import type { Cluster, Ticket, User } from '../types';
import { TicketPopup } from './TicketPopup';

interface ResolverPageProps {
  users: User[];
  clusters: Cluster[];
  tickets: Ticket[];
  onAssignToMe: (ticketId: string, resolverUserId: string) => void;
  onChangeStage: (ticketId: string, newStage: string, targetClusterId: string, actorName: string) => void;
}

export function ResolverPage({
  users,
  clusters,
  tickets,
  onAssignToMe,
  onChangeStage,
}: ResolverPageProps) {
  const [resolverId, setResolverId] = useState(users[1]?.user_id || users[0]?.user_id || '');
  const [popupTicket, setPopupTicket] = useState<Ticket | null>(null);

  const resolver = users.find((u) => u.user_id === resolverId) || users[0];
  const myClusters = clusters.filter((c) => c.member_ids.includes(resolver?.user_id));
  const myClusterIds = myClusters.map((c) => c.cluster_id);

  // UC-18 & UC-17: Only show active (non-Done) tickets in clusters this user belongs to
  const inboxTickets = tickets.filter(
    (t) => t.ticket_status !== 'Done' && myClusterIds.includes(t.cluster_id)
  );

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ marginBottom: '4px' }}>Resolver Group Inbox</h2>
          <span style={{ fontSize: '13px', color: '#475569' }}>
            Clusters for {resolver?.FullName}:{' '}
            <strong>{myClusterIds.length > 0 ? myClusterIds.join(', ') : 'None'}</strong>
          </span>
        </div>

        <select value={resolverId} onChange={(e) => setResolverId(e.target.value)}>
          {users
            .filter((u) => u.status !== 'Offboarded')
            .map((u) => (
              <option key={u.user_id} value={u.user_id}>
                {u.FullName} ({u.user_id})
              </option>
            ))}
        </select>
      </div>

      <div className="card">
        <h3>UC-18, UC-19 & UC-20: Active Cluster Requests ({inboxTickets.length})</h3>
        {inboxTickets.length === 0 ? (
          <p>No active tickets in your cluster inbox.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Cluster</th>
                  <th>Status</th>
                  <th>Assign to Me (UC-19)</th>
                  <th>Stage Route (UC-20)</th>
                </tr>
              </thead>
              <tbody>
                {inboxTickets.map((t) => (
                  <tr key={t.ticket_id}>
                    <td>
                      <button type="button" className="link-btn" onClick={() => setPopupTicket(t)}>
                        {t.ticket_id}
                      </button>
                    </td>
                    <td>
                      <strong>{t.title}</strong>
                      <div style={{ fontSize: '12px', color: '#475569' }}>
                        {t.asset_id} • {t.condition}
                      </div>
                    </td>
                    <td>{t.cluster_id}</td>
                    <td>
                      <span className="badge badge-blue">{t.ticket_status}</span>
                    </td>
                    <td>
                      {/* UC-19: Removed for all users once resolver_worker_id is set */}
                      {t.resolver_worker_id === null ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => onAssignToMe(t.ticket_id, resolver.user_id)}
                        >
                          Assign to Me
                        </button>
                      ) : (
                        <span>Assigned to {t.resolver_worker_id}</span>
                      )}
                    </td>
                    <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          onChangeStage(
                            t.ticket_id,
                            t.next_stage,
                            t.next_cluster_id,
                            resolver.FullName
                          )
                        }
                      >
                        Move to {t.next_stage} ({t.next_cluster_id})
                      </button>
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={() =>
                          onChangeStage(t.ticket_id, 'Done', t.cluster_id, resolver.FullName)
                        }
                      >
                        Mark Done
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TicketPopup ticket={popupTicket} onClose={() => setPopupTicket(null)} />
    </div>
  );
}
