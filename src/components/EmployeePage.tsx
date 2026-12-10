import { useState } from 'react';
import type {
  Asset,
  AssetAssignment,
  AssetClusterLink,
  PreconfiguredTicket,
  Ticket,
  User,
} from '../types';
import { TicketPopup } from './TicketPopup';

interface EmployeePageProps {
  users: User[];
  assets: Asset[];
  assignments: AssetAssignment[];
  templates: PreconfiguredTicket[];
  assetLinks: AssetClusterLink[];
  tickets: Ticket[];
  onRaiseTicket: (ticket: Ticket) => void;
  onCancelTicket: (ticketId: string) => void;
}

export function EmployeePage({
  users,
  assets,
  assignments,
  templates,
  assetLinks,
  tickets,
  onRaiseTicket,
  onCancelTicket,
}: EmployeePageProps) {
  const [selectedUserId, setSelectedUserId] = useState(users[3]?.user_id || users[0]?.user_id || '');
  const [assetId, setAssetId] = useState(assets[0]?.asset_id || 'AST-01');
  const [condition, setCondition] = useState('Hardware Failure');
  const [impacted, setImpacted] = useState(1);
  const [priority, setPriority] = useState('Medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [nextStage, setNextStage] = useState('Security Check');
  const [nextClusterId, setNextClusterId] = useState('CLU-SEC');
  const [popupTicket, setPopupTicket] = useState<Ticket | null>(null);

  const employee = users.find((u) => u.user_id === selectedUserId) || users[0];
  const myAssets = assignments.filter((a) => a.user_id === employee?.user_id && a.status === 'Assigned');
  const myTickets = tickets.filter((t) => t.created_by === employee?.user_id);

  // Find matching cluster based on asset + condition (UC-16)
  const matchedLink =
    assetLinks.find((l) => l.asset_id === assetId && l.condition === condition) ||
    assetLinks.find((l) => l.asset_id === assetId);
  const routedCluster = matchedLink ? matchedLink.cluster_id : 'CLU-HW';

  function handleUseTemplate(tpl: PreconfiguredTicket) {
    setTitle(tpl.ticket_name);
    setDescription(tpl.description);
    setPriority(tpl.severity);
    setNextStage(tpl.next_stage);
    setNextClusterId(tpl.next_cluster_id);
  }

  function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!employee || employee.status === 'Offboarded') return;

    const newTicket: Ticket = {
      ticket_id: 'TCK-' + Math.floor(200 + Math.random() * 800),
      title: title.trim() || condition + ' on ' + assetId,
      description: description.trim() || 'Raised by employee.',
      asset_id: assetId,
      condition,
      impacted_reportees: Number(impacted),
      priority,
      ticket_status: 'Open',
      cluster_id: routedCluster,
      created_by: employee.user_id,
      resolver_worker_id: null,
      next_stage: nextStage,
      next_cluster_id: nextClusterId,
      logs: [`Created by ${employee.FullName} (${employee.user_id}) → routed to ${routedCluster}.`],
    };

    onRaiseTicket(newTicket);
    setTitle('');
    setDescription('');
  }

  return (
    <div>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ marginBottom: '4px' }}>Employee Portal</h2>
          <span style={{ fontSize: '13px', color: '#475569' }}>
            Acting as: <strong>{employee?.FullName}</strong> ({employee?.status})
          </span>
        </div>

        <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
          {users.map((u) => (
            <option key={u.user_id} value={u.user_id}>
              {u.FullName} ({u.employeeId})
            </option>
          ))}
        </select>
      </div>

      {/* UC-13: Profile & Assigned Assets */}
      <div className="grid-2">
        <div className="card">
          <h3>UC-13: Employee Profile</h3>
          <p><strong>Identity ID:</strong> {employee?.identity_id}</p>
          <p><strong>Employee ID:</strong> {employee?.employeeId}</p>
          <p><strong>Full Name:</strong> {employee?.FullName}</p>
          <p><strong>Email:</strong> {employee?.email}</p>
          <p><strong>Department:</strong> {employee?.department}</p>
          <p><strong>Designation:</strong> {employee?.designation}</p>
        </div>

        <div className="card">
          <h3>UC-13: Assigned Assets ({myAssets.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Asset ID</th>
                <th>Asset Name</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {myAssets.map((asg) => {
                const a = assets.find((item) => item.asset_id === asg.asset_id);
                return (
                  <tr key={asg.id}>
                    <td>{asg.asset_id}</td>
                    <td>{a?.asset_name}</td>
                    <td><span className="badge badge-green">{asg.status}</span></td>
                  </tr>
                );
              })}
              {myAssets.length === 0 && (
                <tr>
                  <td colSpan={3}>No assets assigned.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* UC-14 Self-Service & UC-15 Raise Ticket */}
      <div className="grid-2">
        <div className="card">
          <h3>UC-14: Self-Service Knowledge</h3>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Ticket Name</th>
                <th>Severity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((tpl) => (
                <tr key={tpl.ticket_id}>
                  <td>{tpl.ticket_id}</td>
                  <td>
                    <strong>{tpl.ticket_name}</strong>
                    <div style={{ fontSize: '12px', color: '#475569' }}>{tpl.description}</div>
                  </td>
                  <td>{tpl.severity}</td>
                  <td>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => handleUseTemplate(tpl)}
                    >
                      Use
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="card" onSubmit={handleSubmitTicket}>
          <h3>UC-15 & UC-16: Raise Ticket</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Asset</label>
              <select value={assetId} onChange={(e) => setAssetId(e.target.value)}>
                {assets.map((a) => (
                  <option key={a.asset_id} value={a.asset_id}>
                    {a.asset_name} ({a.asset_id})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option value="Hardware Failure">Hardware Failure</option>
                <option value="Access Denied">Access Denied</option>
                <option value="Software Issue">Software Issue</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Impacted Reportees</label>
              <input
                type="number"
                min={1}
                className="input"
                value={impacted}
                onChange={(e) => setImpacted(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label>Initial Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Title *</label>
            <input
              required
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="notice">
            UC-16 Auto-Routing: Will route to cluster <strong>{routedCluster}</strong>
          </div>

          <button type="submit" className="btn btn-primary" disabled={employee?.status === 'Offboarded'}>
            Submit Ticket
          </button>
        </form>
      </div>

      {/* UC-17 My Tickets & Cancellation */}
      <div className="card">
        <h3>UC-16 & UC-17: My Tickets & Cancel</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title</th>
                <th>Routed Cluster</th>
                <th>Status</th>
                <th>Cancel (UC-17)</th>
              </tr>
            </thead>
            <tbody>
              {myTickets.map((t) => (
                <tr key={t.ticket_id}>
                  <td>
                    <button type="button" className="link-btn" onClick={() => setPopupTicket(t)}>
                      {t.ticket_id}
                    </button>
                  </td>
                  <td>{t.title}</td>
                  <td>{t.cluster_id}</td>
                  <td><span className="badge badge-blue">{t.ticket_status}</span></td>
                  <td>
                    {t.ticket_status !== 'Done' ? (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => onCancelTicket(t.ticket_id)}
                      >
                        Cancel Ticket
                      </button>
                    ) : (
                      'Done'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <TicketPopup ticket={popupTicket} onClose={() => setPopupTicket(null)} />
    </div>
  );
}
