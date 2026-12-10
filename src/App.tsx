import { useState } from 'react';
import { EmployeePage } from './components/EmployeePage';
import { MainScreen } from './components/MainScreen';
import { ResolverPage } from './components/ResolverPage';
import { TenantAdmin } from './components/TenantAdmin';
import {
  INITIAL_ASSET_ASSIGNMENTS,
  INITIAL_ASSET_LINKS,
  INITIAL_ASSETS,
  INITIAL_CLUSTERS,
  INITIAL_ROLES,
  INITIAL_TEMPLATES,
  INITIAL_TENANTS,
  INITIAL_TICKETS,
  INITIAL_USERS,
} from './data/sampleData';
import type {
  Asset,
  AssetAssignment,
  AssetClusterLink,
  Cluster,
  PreconfiguredTicket,
  Role,
  Tenant,
  Ticket,
  User,
} from './types';

export default function App() {
  const [page, setPage] = useState<'main' | 'admin' | 'employee' | 'resolver'>('main');

  const [tenants, setTenants] = useState<Tenant[]>(INITIAL_TENANTS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [clusters, setClusters] = useState<Cluster[]>(INITIAL_CLUSTERS);
  const [assetLinks, setAssetLinks] = useState<AssetClusterLink[]>(INITIAL_ASSET_LINKS);
  const [templates, setTemplates] = useState<PreconfiguredTicket[]>(INITIAL_TEMPLATES);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [assignments, setAssignments] = useState<AssetAssignment[]>(INITIAL_ASSET_ASSIGNMENTS);

  // UC-02 & UC-03: Register Company
  function handleRegisterTenant(newTenant: Tenant) {
    setTenants([newTenant, ...tenants]);
  }

  // UC-04: Single User Onboarding
  function handleSingleOnboard(
    email: string,
    name: string,
    dept: string,
    desig: string,
    manager: string
  ): User {
    const nextNum = 101 + users.length;
    const identityId = 'IDN-' + nextNum;
    const newUser: User = {
      user_id: 'U-' + nextNum,
      identity_id: identityId,
      employeeId: 'EMP00' + (users.length + 1),
      FullName: name || email.split('@')[0],
      email,
      department: dept,
      designation: desig,
      manager,
      status: 'Pending',
      password_link: `https://acmetech.com/set-password?id=${identityId}`,
    };
    setUsers([newUser, ...users]);
    return newUser;
  }

  // UC-05: Bulk CSV Onboarding
  function handleCsvOnboard(
    rows: { employeeId: string; FullName: string; department: string; designation: string }[]
  ): number {
    const newUsers: User[] = [];
    rows.forEach((row, index) => {
      if (!row.employeeId || !row.FullName) return;
      const num = 101 + users.length + index;
      const identityId = 'IDN-' + num;
      newUsers.push({
        user_id: 'U-' + num,
        identity_id: identityId,
        employeeId: row.employeeId,
        FullName: row.FullName,
        email: row.FullName.toLowerCase().replace(/\s+/g, '.') + '@acmetech.com',
        department: row.department,
        designation: row.designation,
        manager: 'U-101',
        status: 'Pending',
        password_link: `https://acmetech.com/set-password?id=${identityId}`,
      });
    });
    setUsers([...newUsers, ...users]);
    return newUsers.length;
  }

  // UC-06: 1-Click Employee Offboarding
  function handleOffboardUser(userId: string): string {
    const target = users.find((u) => u.user_id === userId);
    if (!target) return 'User not found';

    const managerId = target.manager === 'Admin' ? 'U-101' : target.manager;

    // 1. Mark user Offboarded
    setUsers(users.map((u) => (u.user_id === userId ? { ...u, status: 'Offboarded' } : u)));

    // 2. Return user's assigned assets to free pool
    const userAssetIds = assignments
      .filter((a) => a.user_id === userId && a.status === 'Assigned')
      .map((a) => a.asset_id);

    setAssignments(
      assignments.map((a) =>
        a.user_id === userId && a.status === 'Assigned' ? { ...a, status: 'Returned' } : a
      )
    );

    setAssets(
      assets.map((asset) => {
        const returnedCount = userAssetIds.filter((id) => id === asset.asset_id).length;
        return returnedCount > 0
          ? { ...asset, free_units: asset.free_units + returnedCount }
          : asset;
      })
    );

    // 3. Reassign resolver tickets to manager
    let reassignedCount = 0;
    setTickets(
      tickets.map((t) => {
        if (t.resolver_worker_id === userId && t.ticket_status !== 'Done') {
          reassignedCount++;
          return {
            ...t,
            resolver_worker_id: managerId,
            logs: [...t.logs, `UC-06: ${target.FullName} offboarded → reassigned to ${managerId}.`],
          };
        }
        return t;
      })
    );

    return `UC-06: Offboarded ${target.FullName}. Returned ${userAssetIds.length} asset(s), reassigned ${reassignedCount} ticket(s) to ${managerId}, and sent offboarding email.`;
  }

  // UC-08, UC-09, Asset-Cluster link, UC-10
  function handleAddRole(role: Role) {
    setRoles([role, ...roles]);
  }

  function handleAddCluster(cluster: Cluster) {
    setClusters([cluster, ...clusters]);
  }

  function handleLinkAssetCluster(link: AssetClusterLink) {
    setAssetLinks([link, ...assetLinks]);
  }

  function handleAddTemplate(tpl: PreconfiguredTicket) {
    setTemplates([tpl, ...templates]);
  }

  // UC-12 Asset CRUD & User Assignment
  function handleSaveAsset(asset: Asset, isEdit: boolean) {
    if (isEdit) {
      setAssets(assets.map((a) => (a.asset_id === asset.asset_id ? asset : a)));
    } else {
      setAssets([asset, ...assets]);
    }
  }

  function handleDeleteAsset(assetId: string) {
    setAssets(assets.filter((a) => a.asset_id !== assetId));
  }

  function handleAssignAsset(assetId: string, userId: string): boolean {
    const target = assets.find((a) => a.asset_id === assetId);
    if (!target || target.free_units <= 0) return false;

    setAssets(
      assets.map((a) => (a.asset_id === assetId ? { ...a, free_units: a.free_units - 1 } : a))
    );
    setAssignments([
      { id: 'ASG-' + (assignments.length + 1), asset_id: assetId, user_id: userId, status: 'Assigned' },
      ...assignments,
    ]);
    return true;
  }

  // UC-15, UC-16, UC-17 Employee Tickets
  function handleRaiseTicket(ticket: Ticket) {
    setTickets([ticket, ...tickets]);
  }

  function handleCancelTicket(ticketId: string) {
    setTickets(
      tickets.map((t) =>
        t.ticket_id === ticketId
          ? {
              ...t,
              ticket_status: 'Done',
              logs: [...t.logs, 'UC-17: Cancelled by employee (marked Done & removed from resolver inbox).'],
            }
          : t
      )
    );
  }

  // UC-19 & UC-20 Resolver Actions
  function handleAssignToMe(ticketId: string, resolverUserId: string) {
    setTickets(
      tickets.map((t) =>
        t.ticket_id === ticketId
          ? {
              ...t,
              resolver_worker_id: resolverUserId,
              ticket_status: 'Work in Progress',
              logs: [...t.logs, `UC-19: Assigned to ${resolverUserId} (Status: Work in Progress).`],
            }
          : t
      )
    );
  }

  function handleChangeStage(
    ticketId: string,
    newStage: string,
    targetClusterId: string,
    actorName: string
  ) {
    setTickets(
      tickets.map((t) =>
        t.ticket_id === ticketId
          ? {
              ...t,
              ticket_status: newStage,
              cluster_id: targetClusterId,
              resolver_worker_id: t.cluster_id !== targetClusterId ? null : t.resolver_worker_id,
              logs: [
                ...t.logs,
                `UC-20: ${actorName} changed stage to "${newStage}" → moved from ${t.cluster_id} to ${targetClusterId}.`,
              ],
            }
          : t
      )
    );
  }

  return (
    <div>
      {/* Navigation Bar */}
      <header className="navbar">
        <div className="brand">SaaS IT & Asset Portal</div>
        <nav className="nav-links">
          <button
            type="button"
            className={`nav-btn ${page === 'main' ? 'active' : ''}`}
            onClick={() => setPage('main')}
          >
            Main Screen
          </button>
          <button
            type="button"
            className={`nav-btn ${page === 'admin' ? 'active' : ''}`}
            onClick={() => setPage('admin')}
          >
            Tenant Admin
          </button>
          <button
            type="button"
            className={`nav-btn ${page === 'employee' ? 'active' : ''}`}
            onClick={() => setPage('employee')}
          >
            Employee
          </button>
          <button
            type="button"
            className={`nav-btn ${page === 'resolver' ? 'active' : ''}`}
            onClick={() => setPage('resolver')}
          >
            Resolver Group
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="container">
        {page === 'main' && (
          <MainScreen
            tenants={tenants}
            onRegisterTenant={handleRegisterTenant}
            onGoToAdmin={() => setPage('admin')}
          />
        )}

        {page === 'admin' && (
          <TenantAdmin
            users={users}
            roles={roles}
            clusters={clusters}
            assetLinks={assetLinks}
            templates={templates}
            tickets={tickets}
            assets={assets}
            assignments={assignments}
            onSingleOnboard={handleSingleOnboard}
            onCsvOnboard={handleCsvOnboard}
            onOffboardUser={handleOffboardUser}
            onAddRole={handleAddRole}
            onAddCluster={handleAddCluster}
            onLinkAssetCluster={handleLinkAssetCluster}
            onAddTemplate={handleAddTemplate}
            onSaveAsset={handleSaveAsset}
            onDeleteAsset={handleDeleteAsset}
            onAssignAsset={handleAssignAsset}
          />
        )}

        {page === 'employee' && (
          <EmployeePage
            users={users}
            assets={assets}
            assignments={assignments}
            templates={templates}
            assetLinks={assetLinks}
            tickets={tickets}
            onRaiseTicket={handleRaiseTicket}
            onCancelTicket={handleCancelTicket}
          />
        )}

        {page === 'resolver' && (
          <ResolverPage
            users={users}
            clusters={clusters}
            tickets={tickets}
            onAssignToMe={handleAssignToMe}
            onChangeStage={handleChangeStage}
          />
        )}
      </main>
    </div>
  );
}
