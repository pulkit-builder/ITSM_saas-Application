import type { Ticket } from '../types';

interface TicketPopupProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export function TicketPopup({ ticket, onClose }: TicketPopupProps) {
  if (!ticket) return null;

  return (
    <div className="popup-backdrop" onClick={onClose}>
      <div className="popup-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>
            {ticket.ticket_id} — {ticket.title}
          </h3>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>

        <p>{ticket.description}</p>

        <div className="form-row">
          <div>
            <strong>Status:</strong> {ticket.ticket_status}
          </div>
          <div>
            <strong>Priority:</strong> {ticket.priority}
          </div>
          <div>
            <strong>Cluster:</strong> {ticket.cluster_id}
          </div>
          <div>
            <strong>Asset:</strong> {ticket.asset_id}
          </div>
          <div>
            <strong>Condition:</strong> {ticket.condition}
          </div>
          <div>
            <strong>Impacted Reportees:</strong> {ticket.impacted_reportees}
          </div>
          <div>
            <strong>Created By:</strong> {ticket.created_by}
          </div>
          <div>
            <strong>Resolver ID:</strong> {ticket.resolver_worker_id || 'Unassigned'}
          </div>
        </div>

        <h4>Ticket Logs / Audit History</h4>
        <ul>
          {ticket.logs.map((log, index) => (
            <li key={index}>{log}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
