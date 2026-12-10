import { useState } from 'react';
import type {
  Asset,
  AssetAssignment,
  AssetClusterLink,
  Cluster,
  PreconfiguredTicket,
  Role,
  Ticket,
  User,
} from '../types';
import { TicketPopup } from './TicketPopup';

interface TenantAdminProps {
  users: User[];
  roles: Role[];
  clusters: Cluster[];
  assetLinks: AssetClusterLink[];
  templates: PreconfiguredTicket[];
  tickets: Ticket[];
  assets: Asset[];
  assignments: AssetAssignment[];
  onSingleOnboard: (email: string, name: string, dept: string, desig: string, manager: string) => User;
  onCsvOnboard: (rows: { employeeId: string; FullName: string; department: string; designation: string }[]) => number;
  onOffboardUser: (userId: string) => string;
  onAddRole: (role: Role) => void;
  onAddCluster: (cluster: Cluster) => void;
  onLinkAssetCluster: (link: AssetClusterLink) => void;
  onAddTemplate: (tpl: PreconfiguredTicket) => void;
  onSaveAsset: (asset: Asset, isEdit: boolean) => void;
  onDeleteAsset: (assetId: string) => void;
  onAssignAsset: (assetId: string, userId: string) => boolean;
}

const SAMPLE_CSV = `employeeId,FullName,department,designation
EMP005,Meera Nair,Engineering,QA Engineer
EMP006,Arjun Verma,IT,Support Analyst`;

export function TenantAdmin({
  users,
  roles,
  clusters,
  assetLinks,
  templates,
  tickets,
  assets,
  assignments,
  onSingleOnboard,
  onCsvOnboard,
  onOffboardUser,
  onAddRole,
  onAddCluster,
  onLinkAssetCluster,
  onAddTemplate,
  onSaveAsset,
  onDeleteAsset,
  onAssignAsset,
}: TenantAdminProps) {
  const [tab, setTab] = useState<'users' | 'access' | 'tickets' | 'assets'>('users');
  const [message, setMessage] = useState('');

  // UC-04 Single Onboard
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [desig, setDesig] = useState('Developer');
  const [manager, setManager] = useState('U-101');

  // UC-05 CSV Onboard
  const [csvText, setCsvText] = useState(SAMPLE_CSV);

  // UC-07 Search & Filter
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // UC-08 Role
  const [accessId, setAccessId] = useState('ACC-03');
  const [accessName, setAccessName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');
  const [validFrom, setValidFrom] = useState('2026-01-01');
  const [validTo, setValidTo] = useState('2026-12-31');
  const [roleDept, setRoleDept] = useState('IT');
  const [roleUserId, setRoleUserId] = useState('U-102');

  // UC-09 Cluster
  const [clusterId, setClusterId] = useState('CLU-NET');
  const [clusterName, setClusterName] = useState('');
  const [clusterDesc, setClusterDesc] = useState('');
  const [clusterAccessId, setClusterAccessId] = useState(roles[0]?.access_id || 'ACC-01');
  const [clusterMemberId, setClusterMemberId] = useState('U-102');

  // Asset-Cluster Link
  const [linkAssetId, setLinkAssetId] = useState(assets[0]?.asset_id || 'AST-01');
  const [linkClusterId, setLinkClusterId] = useState(clusters[0]?.cluster_id || 'CLU-HW');
  const [linkCondition, setLinkCondition] = useState('Hardware Failure');

  // UC-10 Pre-configured Ticket
  const [tplId, setTplId] = useState('TPL-03');
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplGroupName, setTplGroupName] = useState('IT Support');
  const [tplGroupId, setTplGroupId] = useState('GRP-01');
  const [tplDept, setTplDept] = useState('IT');
  const [tplSeverity, setTplSeverity] = useState('Medium');
  const [tplClusterId, setTplClusterId] = useState(clusters[0]?.cluster_id || 'CLU-HW');
  const [tplNextStage, setTplNextStage] = useState('Security Check');
  const [tplNextClusterId, setTplNextClusterId] = useState(clusters[1]?.cluster_id || 'CLU-SEC');

  // UC-11 Popup
  const [popupTicket, setPopupTicket] = useState<Ticket | null>(null);

  // UC-12 Assets CRUD
  const [isEditingAsset, setIsEditingAsset] = useState(false);
  const [assetId, setAssetId] = useState('AST-03');
  const [assetName, setAssetName] = useState('');
  const [assetDesc, setAssetDesc] = useState('');
  const [totalUnits, setTotalUnits] = useState(10);
  const [freeUnits, setFreeUnits] = useState(10);
  const [futureOrder, setFutureOrder] = useState(false);
  const [reqFromEmp, setReqFromEmp] = useState(false);

  const [assignAssetId, setAssignAssetId] = useState(assets[0]?.asset_id || 'AST-01');
  const [assignUserId, setAssignUserId] = useState('U-104');

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    const matchText =
      u.FullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.identity_id.toLowerCase().includes(q) ||
      u.employeeId.toLowerCase().includes(q);
    const matchDept = deptFilter === 'ALL' || u.department === deptFilter;
    const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return matchText && matchDept && matchStatus;
  });

  function handleSingleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    const created = onSingleOnboard(email.trim(), fullName.trim(), dept, desig, manager);
    setMessage(
      `UC-04 Mail Sent to ${created.email} | Identity ID: ${created.identity_id} | Password Link: ${created.password_link}`
    );
    setEmail('');
    setFullName('');
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  }

  function handleCsvSubmit() {
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) return;
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      return {
        employeeId: cols[0] || '',
        FullName: cols[1] || '',
        department: cols[2] || '',
        designation: cols[3] || '',
      };
    });
    const count = onCsvOnboard(rows);
    setMessage(`UC-05: Imported ${count} users from CSV.`);
  }

  function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    onAddRole({
      access_id: accessId,
      access_name: accessName,
      description: roleDesc,
      valid_from: validFrom,
      valid_to: validTo,
      department: roleDept,
      user_id: roleUserId,
    });
    setMessage(`UC-08: Created role ${accessId} and assigned to ${roleUserId}.`);
    setAccessId('ACC-0' + (roles.length + 2));
    setAccessName('');
    setRoleDesc('');
  }

  function handleCreateCluster(e: React.FormEvent) {
    e.preventDefault();
    onAddCluster({
      cluster_id: clusterId,
      cluster_name: clusterName,
      description: clusterDesc,
      access_id: clusterAccessId,
      member_ids: [clusterMemberId],
    });
    setMessage(`UC-09: Created cluster ${clusterId} for role ${clusterAccessId}.`);
    setClusterId('CLU-' + (clusters.length + 1));
    setClusterName('');
    setClusterDesc('');
  }

  function handleLinkAsset(e: React.FormEvent) {
    e.preventDefault();
    onLinkAssetCluster({
      id: 'L-' + (assetLinks.length + 1),
      asset_id: linkAssetId,
      cluster_id: linkClusterId,
      condition: linkCondition,
    });
    setMessage(`Linked ${linkAssetId} (${linkCondition}) → ${linkClusterId}.`);
  }

  function handleCreateTemplate(e: React.FormEvent) {
    e.preventDefault();
    onAddTemplate({
      ticket_id: tplId,
      ticket_name: tplName,
      description: tplDesc,
      group_name: tplGroupName,
      group_id: tplGroupId,
      department: tplDept,
      severity: tplSeverity,
      cluster_id: tplClusterId,
      next_stage: tplNextStage,
      next_cluster_id: tplNextClusterId,
    });
    setMessage(`UC-10: Created pre-configured ticket ${tplId}.`);
    setTplId('TPL-0' + (templates.length + 2));
    setTplName('');
    setTplDesc('');
  }

  function handleSaveAsset(e: React.FormEvent) {
    e.preventDefault();
    onSaveAsset(
      {
        asset_id: assetId,
        asset_name: assetName,
        description: assetDesc,
        total_available_units: Number(totalUnits),
        free_units: Number(freeUnits),
        FutureBasketOrder: futureOrder,
        requested_from_employees: reqFromEmp,
      },
      isEditingAsset
    );
    setMessage(isEditingAsset ? `Updated asset ${assetId}.` : `Added asset ${assetId}.`);
    setIsEditingAsset(false);
    setAssetId('AST-0' + (assets.length + 2));
    setAssetName('');
    setAssetDesc('');
  }

  function handleEditAsset(a: Asset) {
    setIsEditingAsset(true);
    setAssetId(a.asset_id);
    setAssetName(a.asset_name);
    setAssetDesc(a.description);
    setTotalUnits(a.total_available_units);
    setFreeUnits(a.free_units);
    setFutureOrder(a.FutureBasketOrder);
    setReqFromEmp(a.requested_from_employees);
  }

  return (
    <div>
      {/* Tenant Admin Sub-Tabs */}
      <div className="tabs">
        <button
          type="button"
          className={`nav-btn ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          1. Users (UC-04..07)
        </button>
        <button
          type="button"
          className={`nav-btn ${tab === 'access' ? 'active' : ''}`}
          onClick={() => setTab('access')}
        >
          2. Access & Clusters (UC-08..09)
        </button>
        <button
          type="button"
          className={`nav-btn ${tab === 'tickets' ? 'active' : ''}`}
          onClick={() => setTab('tickets')}
        >
          3. Tickets (UC-10..11)
        </button>
        <button
          type="button"
          className={`nav-btn ${tab === 'assets' ? 'active' : ''}`}
          onClick={() => setTab('assets')}
        >
          4. Assets (UC-12)
        </button>
      </div>

      {message && <div className="notice">{message}</div>}

      {/* TAB 1: USERS */}
      {tab === 'users' && (
        <div>
          <div className="grid-2">
            {/* UC-04 Single User Onboarding */}
            <form className="card" onSubmit={handleSingleSubmit}>
              <h3>UC-04: Single User Onboarding</h3>
              <div className="form-group">
                <label>Email *</label>
                <input
                  required
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@acmetech.com"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    className="input"
                    value={dept}
                    onChange={(e) => setDept(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Designation</label>
                  <input
                    className="input"
                    value={desig}
                    onChange={(e) => setDesig(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Manager</label>
                  <select value={manager} onChange={(e) => setManager(e.target.value)}>
                    {users
                      .filter((u) => u.status !== 'Offboarded')
                      .map((u) => (
                        <option key={u.user_id} value={u.user_id}>
                          {u.FullName} ({u.user_id})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Onboard & Send Password Link
              </button>
            </form>

            {/* UC-05 Bulk CSV Onboarding */}
            <div className="card">
              <h3>UC-05: Bulk CSV Onboarding</h3>
              <p style={{ fontSize: '13px', color: '#475569' }}>
                Required fields: employeeId, FullName, department, designation
              </p>
              <div className="form-group">
                <input type="file" accept=".csv" onChange={handleCsvFile} />
              </div>
              <div className="form-group">
                <textarea
                  rows={4}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                />
              </div>
              <button type="button" className="btn btn-primary" onClick={handleCsvSubmit}>
                Import CSV Users
              </button>
            </div>
          </div>

          {/* UC-06 & UC-07 Search, Filter & 1-Click Offboarding */}
          <div className="card">
            <h3>UC-06 & UC-07: User Identity Directory</h3>
            <div className="form-row">
              <input
                className="input"
                placeholder="Search name, email, employeeId..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                <option value="ALL">All Departments</option>
                <option value="IT">IT</option>
                <option value="Security">Security</option>
                <option value="Engineering">Engineering</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Offboarded">Offboarded</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>identity_id</th>
                    <th>employeeId</th>
                    <th>FullName</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Offboard (UC-06)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.user_id}>
                      <td>{u.identity_id}</td>
                      <td>{u.employeeId}</td>
                      <td>{u.FullName}</td>
                      <td>{u.email}</td>
                      <td>{u.department}</td>
                      <td>{u.designation}</td>
                      <td>
                        <span
                          className={`badge ${
                            u.status === 'Active'
                              ? 'badge-green'
                              : u.status === 'Offboarded'
                                ? 'badge-red'
                                : 'badge-blue'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>
                        {u.status !== 'Offboarded' ? (
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => setMessage(onOffboardUser(u.user_id))}
                          >
                            1-Click Offboard
                          </button>
                        ) : (
                          'Revoked'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ACCESS & CLUSTERS */}
      {tab === 'access' && (
        <div>
          <div className="grid-2">
            {/* UC-08 Role */}
            <form className="card" onSubmit={handleCreateRole}>
              <h3>UC-08: Create Role & Assign User</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>access_id</label>
                  <input
                    required
                    className="input"
                    value={accessId}
                    onChange={(e) => setAccessId(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>access_name</label>
                  <input
                    required
                    className="input"
                    value={accessName}
                    onChange={(e) => setAccessName(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>description</label>
                <input
                  className="input"
                  value={roleDesc}
                  onChange={(e) => setRoleDesc(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>valid_from</label>
                  <input
                    type="date"
                    className="input"
                    value={validFrom}
                    onChange={(e) => setValidFrom(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>valid_to</label>
                  <input
                    type="date"
                    className="input"
                    value={validTo}
                    onChange={(e) => setValidTo(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>department</label>
                  <input
                    className="input"
                    value={roleDept}
                    onChange={(e) => setRoleDept(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>user_id</label>
                  <select value={roleUserId} onChange={(e) => setRoleUserId(e.target.value)}>
                    {users
                      .filter((u) => u.status !== 'Offboarded')
                      .map((u) => (
                        <option key={u.user_id} value={u.user_id}>
                          {u.FullName} ({u.user_id})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Create Role
              </button>
            </form>

            {/* UC-09 Cluster */}
            <form className="card" onSubmit={handleCreateCluster}>
              <h3>UC-09: Create Cluster for Role</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>cluster_id</label>
                  <input
                    required
                    className="input"
                    value={clusterId}
                    onChange={(e) => setClusterId(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>cluster_name</label>
                  <input
                    required
                    className="input"
                    value={clusterName}
                    onChange={(e) => setClusterName(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>description</label>
                <input
                  className="input"
                  value={clusterDesc}
                  onChange={(e) => setClusterDesc(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Role (access_id)</label>
                  <select
                    value={clusterAccessId}
                    onChange={(e) => setClusterAccessId(e.target.value)}
                  >
                    {roles.map((r) => (
                      <option key={r.access_id} value={r.access_id}>
                        {r.access_id} - {r.access_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Member User</label>
                  <select
                    value={clusterMemberId}
                    onChange={(e) => setClusterMemberId(e.target.value)}
                  >
                    {users
                      .filter((u) => u.status !== 'Offboarded')
                      .map((u) => (
                        <option key={u.user_id} value={u.user_id}>
                          {u.FullName} ({u.user_id})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Create Cluster
              </button>
            </form>
          </div>

          {/* Link Cluster to Asset */}
          <form className="card" onSubmit={handleLinkAsset}>
            <h3>Link Cluster to Specific Asset (Auto-Routing)</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Asset</label>
                <select value={linkAssetId} onChange={(e) => setLinkAssetId(e.target.value)}>
                  {assets.map((a) => (
                    <option key={a.asset_id} value={a.asset_id}>
                      {a.asset_id} - {a.asset_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Condition</label>
                <select value={linkCondition} onChange={(e) => setLinkCondition(e.target.value)}>
                  <option value="Hardware Failure">Hardware Failure</option>
                  <option value="Access Denied">Access Denied</option>
                  <option value="Software Issue">Software Issue</option>
                </select>
              </div>
              <div className="form-group">
                <label>Target Cluster</label>
                <select value={linkClusterId} onChange={(e) => setLinkClusterId(e.target.value)}>
                  {clusters.map((c) => (
                    <option key={c.cluster_id} value={c.cluster_id}>
                      {c.cluster_id} - {c.cluster_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Link Asset to Cluster
            </button>

            <div className="table-wrap" style={{ marginTop: '14px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Condition</th>
                    <th>Routed Cluster</th>
                  </tr>
                </thead>
                <tbody>
                  {assetLinks.map((l) => (
                    <tr key={l.id}>
                      <td>{l.asset_id}</td>
                      <td>{l.condition}</td>
                      <td>{l.cluster_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </form>

          {/* Roles & Clusters List */}
          <div className="grid-2">
            <div className="card">
              <h3>Roles ({roles.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>access_id</th>
                    <th>access_name</th>
                    <th>user_id</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map((r) => (
                    <tr key={r.access_id}>
                      <td>{r.access_id}</td>
                      <td>{r.access_name}</td>
                      <td>{r.user_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card">
              <h3>Clusters ({clusters.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>cluster_id</th>
                    <th>cluster_name</th>
                    <th>members</th>
                  </tr>
                </thead>
                <tbody>
                  {clusters.map((c) => (
                    <tr key={c.cluster_id}>
                      <td>{c.cluster_id}</td>
                      <td>{c.cluster_name}</td>
                      <td>{c.member_ids.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TICKETS */}
      {tab === 'tickets' && (
        <div>
          {/* UC-11 Ticket Dashboard */}
          <div className="card">
            <h3>UC-11: Ticket Dashboard (Click Ticket ID to Open Popup)</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ticket Link</th>
                    <th>Title</th>
                    <th>Asset</th>
                    <th>Cluster</th>
                    <th>Resolver</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t.ticket_id}>
                      <td>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => setPopupTicket(t)}
                        >
                          {t.ticket_id}
                        </button>
                      </td>
                      <td>{t.title}</td>
                      <td>{t.asset_id}</td>
                      <td>{t.cluster_id}</td>
                      <td>{t.resolver_worker_id || 'Unassigned'}</td>
                      <td>{t.priority}</td>
                      <td>
                        <span className="badge badge-blue">{t.ticket_status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* UC-10 Create Pre-Configured Ticket */}
          <form className="card" onSubmit={handleCreateTemplate}>
            <h3>UC-10: Create Pre-Configured Ticket (Tenant Admin Only)</h3>
            <div className="form-row">
              <div className="form-group">
                <label>ticket_id</label>
                <input
                  required
                  className="input"
                  value={tplId}
                  onChange={(e) => setTplId(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>ticket_name</label>
                <input
                  required
                  className="input"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>severity</label>
                <select value={tplSeverity} onChange={(e) => setTplSeverity(e.target.value)}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>description</label>
              <input
                required
                className="input"
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>group_id</label>
                <input
                  className="input"
                  value={tplGroupId}
                  onChange={(e) => setTplGroupId(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>group_name</label>
                <input
                  className="input"
                  value={tplGroupName}
                  onChange={(e) => setTplGroupName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>department</label>
                <input
                  className="input"
                  value={tplDept}
                  onChange={(e) => setTplDept(e.target.value)}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Initial Cluster</label>
                <select value={tplClusterId} onChange={(e) => setTplClusterId(e.target.value)}>
                  {clusters.map((c) => (
                    <option key={c.cluster_id} value={c.cluster_id}>
                      {c.cluster_id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Next Stage Name (UC-20)</label>
                <input
                  className="input"
                  value={tplNextStage}
                  onChange={(e) => setTplNextStage(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Next Cluster (UC-20)</label>
                <select
                  value={tplNextClusterId}
                  onChange={(e) => setTplNextClusterId(e.target.value)}
                >
                  {clusters.map((c) => (
                    <option key={c.cluster_id} value={c.cluster_id}>
                      {c.cluster_id}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Save Pre-Configured Ticket
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: ASSETS */}
      {tab === 'assets' && (
        <div>
          <div className="grid-2">
            <form className="card" onSubmit={handleSaveAsset}>
              <h3>UC-12: {isEditingAsset ? 'Edit Asset' : 'Create Asset'}</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>asset_id</label>
                  <input
                    required
                    disabled={isEditingAsset}
                    className="input"
                    value={assetId}
                    onChange={(e) => setAssetId(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>asset_name</label>
                  <input
                    required
                    className="input"
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>description</label>
                <input
                  className="input"
                  value={assetDesc}
                  onChange={(e) => setAssetDesc(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>total_available_units</label>
                  <input
                    type="number"
                    className="input"
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>free_units</label>
                  <input
                    type="number"
                    className="input"
                    value={freeUnits}
                    onChange={(e) => setFreeUnits(Number(e.target.value))}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '13px' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={futureOrder}
                    onChange={(e) => setFutureOrder(e.target.checked)}
                  />{' '}
                  FutureBasketOrder
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={reqFromEmp}
                    onChange={(e) => setReqFromEmp(e.target.checked)}
                  />{' '}
                  requested_from_employees
                </label>
              </div>
              <button type="submit" className="btn btn-primary">
                {isEditingAsset ? 'Update Asset' : 'Add Asset'}
              </button>
            </form>

            <div className="card">
              <h3>Assign Asset to User</h3>
              <div className="form-group">
                <label>Asset</label>
                <select value={assignAssetId} onChange={(e) => setAssignAssetId(e.target.value)}>
                  {assets.map((a) => (
                    <option key={a.asset_id} value={a.asset_id}>
                      {a.asset_name} ({a.free_units} free)
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>User</label>
                <select value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)}>
                  {users
                    .filter((u) => u.status !== 'Offboarded')
                    .map((u) => (
                      <option key={u.user_id} value={u.user_id}>
                        {u.FullName} ({u.user_id})
                      </option>
                    ))}
                </select>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const ok = onAssignAsset(assignAssetId, assignUserId);
                  setMessage(ok ? `Assigned ${assignAssetId} to ${assignUserId}.` : 'No free units!');
                }}
              >
                Assign Asset
              </button>
            </div>
          </div>

          {/* Table 1: Asset Details */}
          <div className="card">
            <h3>Table 1: Asset Details (Group of Assets)</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>asset_id</th>
                    <th>asset_name</th>
                    <th>total_available_units</th>
                    <th>free_units</th>
                    <th>FutureBasketOrder</th>
                    <th>requested_from_employees</th>
                    <th>CRUD</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a) => (
                    <tr key={a.asset_id}>
                      <td>{a.asset_id}</td>
                      <td>{a.asset_name}</td>
                      <td>{a.total_available_units}</td>
                      <td>{a.free_units}</td>
                      <td>{String(a.FutureBasketOrder)}</td>
                      <td>{String(a.requested_from_employees)}</td>
                      <td style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" className="btn" onClick={() => handleEditAsset(a)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => onDeleteAsset(a.asset_id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 2: Assets Linked with Users */}
          <div className="card">
            <h3>Table 2: Assets Linked with Users</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Assignment ID</th>
                    <th>asset_id</th>
                    <th>user_id</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((asg) => (
                    <tr key={asg.id}>
                      <td>{asg.id}</td>
                      <td>{asg.asset_id}</td>
                      <td>{asg.user_id}</td>
                      <td>
                        <span
                          className={`badge ${
                            asg.status === 'Assigned' ? 'badge-green' : 'badge-blue'
                          }`}
                        >
                          {asg.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <TicketPopup ticket={popupTicket} onClose={() => setPopupTicket(null)} />
    </div>
  );
}
