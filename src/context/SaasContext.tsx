import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_SAAS_STATE } from '../data/seedData';
import type {
  Asset,
  AssetClusterLink,
  BillingPreferences,
  Cluster,
  OutboxEvent,
  PreconfiguredTicket,
  RoleAccess,
  SaasState,
  Ticket,
  TicketSeverity,
  UserIdentity,
} from '../types/saas';

const STORAGE_KEY = 'opssphere_saas_state_v1';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}

interface RegisterTenantInput {
  company_name: string;
  admin_username: string;
  organisation_domain: string;
  platform_id: string;
  plan_id: string;
  billing_preferences: BillingPreferences;
  payment_status: 'Paid' | 'Failed';
  razorpay_payment_id: string;
}

interface SingleOnboardInput {
  email: string;
  FullName?: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  manager_id?: string | null;
}

interface BulkCsvRow {
  employeeId: string;
  FullName: string;
  department: string;
  designation: string;
}

interface RaiseTicketInput {
  template_ticket_id?: string;
  title: string;
  description: string;
  asset_id: string;
  condition: string;
  impacted_reportees: number;
  priority: TicketSeverity;
  created_by_user_id: string;
}

interface SaasContextValue {
  state: SaasState;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  resetDemoData: () => void;
  setActiveTenantId: (tenantId: string) => void;
  setActiveEmployeeUserId: (userId: string) => void;
  setActiveResolverUserId: (userId: string) => void;
  registerTenantAndCheckout: (input: RegisterTenantInput) => {
    tenant_schema: string;
    invoice_id: string;
    ok: boolean;
  };
  onboardSingleUser: (input: SingleOnboardInput) => UserIdentity;
  onboardBulkCsv: (rows: BulkCsvRow[], domain: string) => number;
  offboardEmployee: (user_id: string) => {
    reclaimedAssets: number;
    reassignedTickets: number;
    managerName: string;
  };
  createRole: (role: Omit<RoleAccess, 'user_ids'> & { user_ids?: string[] }) => void;
  toggleUserRole: (access_id: string, user_id: string) => void;
  createCluster: (cluster: Omit<Cluster, 'created_by'>) => void;
  toggleClusterMember: (cluster_id: string, user_id: string) => void;
  linkClusterToAsset: (link: Omit<AssetClusterLink, 'id'>) => void;
  removeAssetClusterLink: (id: string) => void;
  createPreconfiguredTicket: (tpl: PreconfiguredTicket) => void;
  createAsset: (asset: Asset) => void;
  updateAsset: (asset: Asset) => void;
  deleteAsset: (asset_id: string) => void;
  assignAssetToUser: (asset_id: string, user_id: string) => boolean;
  returnAssetAssignment: (assignment_id: string) => void;
  requestAssetForEmployee: (asset_id: string, user_id: string) => void;
  resolveRoutingCluster: (asset_id: string, condition: string, template_ticket_id?: string) => string;
  raiseTicket: (input: RaiseTicketInput) => Ticket;
  cancelTicket: (ticket_id: string, actorName: string) => void;
  assignTicketToMe: (ticket_id: string, resolver_user_id: string) => void;
  changeTicketStage: (ticket_id: string, new_stage: string, target_cluster_id: string, actorName: string) => void;
}

const SaasContext = createContext<SaasContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export const SaasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SaasState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as SaasState;
      }
    } catch {
      // Ignore invalid localStorage payload
    }
    return INITIAL_SAAS_STATE;
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = makeId('TST');
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SAAS_STATE);
    pushToast({
      title: 'Demo Workspace Reset',
      description: 'Restored initial seeded tenant, identities, assets, clusters, and tickets.',
      variant: 'info',
    });
  };

  const setActiveTenantId = (tenantId: string) => {
    setState((prev) => ({ ...prev, activeTenantId: tenantId }));
  };

  const setActiveEmployeeUserId = (userId: string) => {
    setState((prev) => ({ ...prev, activeEmployeeUserId: userId }));
  };

  const setActiveResolverUserId = (userId: string) => {
    setState((prev) => ({ ...prev, activeResolverUserId: userId }));
  };

  const registerTenantAndCheckout = (input: RegisterTenantInput) => {
    const slug = input.company_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const tenant_schema = `tenant_${slug || 'org'}`;
    const invoice_id = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    if (input.payment_status === 'Failed') {
      pushToast({
        title: 'Razorpay Payment Failed',
        description: `Gateway declined transaction for ${input.company_name}. Please retry checkout.`,
        variant: 'error',
      });
      return { tenant_schema, invoice_id, ok: false };
    }

    const newTenantId = makeId('ten');
    const outboxEvent: OutboxEvent = {
      id: makeId('OUT'),
      type: 'INVOICE_SFTP_EMAIL',
      recipient: input.billing_preferences.billingEmail,
      subject: `Invoice ${invoice_id} — ${input.company_name} Subscription Activated`,
      body: `Razorpay Payment ${input.razorpay_payment_id} confirmed. Dedicated DB schema "${tenant_schema}" provisioned. Invoice forwarded to SFTP (${input.billing_preferences.sftpHost}) and emailed to ${input.billing_preferences.billingEmail}.`,
      metadata: {
        schema: tenant_schema,
        razorpay_id: input.razorpay_payment_id,
        sftp_host: input.billing_preferences.sftpHost,
      },
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      tenants: [
        {
          id: newTenantId,
          company_name: input.company_name,
          tenant_schema,
          admin_username: input.admin_username,
          organisation_domain: input.organisation_domain,
          platform_id: input.platform_id,
          plan_id: input.plan_id,
          billing_preferences: input.billing_preferences,
          payment_status: 'Paid',
          razorpay_payment_id: input.razorpay_payment_id,
          invoice_id,
          sftp_delivery_status: 'Delivered via SFTP & Email',
          created_at: now,
        },
        ...prev.tenants,
      ],
      activeTenantId: newTenantId,
      outbox: [outboxEvent, ...prev.outbox],
    }));

    pushToast({
      title: `Tenant "${input.company_name}" Provisioned`,
      description: `Schema ${tenant_schema} created & invoice ${invoice_id} sent via SFTP/Email.`,
      variant: 'success',
    });

    return { tenant_schema, invoice_id, ok: true };
  };

  const onboardSingleUser = (input: SingleOnboardInput): UserIdentity => {
    const now = new Date().toISOString();
    const seq = state.users.length + 1;
    const user_id = `USR-${1000 + seq}`;
    const identity_id = `IDN-2026-${String(seq).padStart(4, '0')}`;
    const employeeId = input.employeeId?.trim() || `EMP-${100 + seq}`;
    const localPart = input.email.split('@')[0] || 'employee';
    const inferredName =
      input.FullName?.trim() ||
      localPart
        .split(/[._-]/)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ');
    const token = Math.random().toString(36).slice(2, 10);
    const domain = input.email.split('@')[1] || 'acmecloud.io';
    const password_link = `https://auth.${domain}/setup-password?id=${identity_id}&token=${token}`;

    const newUser: UserIdentity = {
      user_id,
      identity_id,
      employeeId,
      FullName: inferredName,
      email: input.email.trim(),
      department: input.department?.trim() || 'General Operations',
      designation: input.designation?.trim() || 'Associate',
      manager_id: input.manager_id ?? 'USR-1001',
      status: 'Pending Password Setup',
      password_link,
      created_at: now,
    };

    const mailEvent: OutboxEvent = {
      id: makeId('OUT'),
      type: 'ONBOARDING_MAIL',
      recipient: newUser.email,
      subject: `Welcome to OpsSphere — Your Identity ID ${identity_id} & Password Setup`,
      body: `Hello ${newUser.FullName}, your unique Identity ID is ${identity_id} (User ID: ${user_id}). Set your password using this secure one-time link: ${password_link}`,
      metadata: {
        identity_id,
        user_id,
        password_link,
      },
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      outbox: [mailEvent, ...prev.outbox],
    }));

    pushToast({
      title: `Onboarded ${newUser.FullName}`,
      description: `Identity ${identity_id} generated and password setup email triggered.`,
      variant: 'success',
    });

    return newUser;
  };

  const onboardBulkCsv = (rows: BulkCsvRow[], domain: string): number => {
    const now = new Date().toISOString();
    let added = 0;

    setState((prev) => {
      const existingEmpIds = new Set(prev.users.map((u) => u.employeeId.toLowerCase()));
      const newUsers: UserIdentity[] = [];
      const newMails: OutboxEvent[] = [];

      rows.forEach((row) => {
        if (!row.employeeId || !row.FullName || existingEmpIds.has(row.employeeId.toLowerCase())) {
          return;
        }
        existingEmpIds.add(row.employeeId.toLowerCase());
        const seq = prev.users.length + newUsers.length + 1;
        const user_id = `USR-${1000 + seq}`;
        const identity_id = `IDN-2026-${String(seq).padStart(4, '0')}`;
        const emailHandle = row.FullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
        const email = `${emailHandle}@${domain}`;
        const password_link = `https://auth.${domain}/setup-password?id=${identity_id}&token=${Math.random()
          .toString(36)
          .slice(2, 9)}`;

        newUsers.push({
          user_id,
          identity_id,
          employeeId: row.employeeId.trim(),
          FullName: row.FullName.trim(),
          email,
          department: row.department.trim() || 'Operations',
          designation: row.designation.trim() || 'Specialist',
          manager_id: 'USR-1001',
          status: 'Pending Password Setup',
          password_link,
          created_at: now,
        });

        newMails.push({
          id: makeId('OUT'),
          type: 'ONBOARDING_MAIL',
          recipient: email,
          subject: `Bulk Onboarding: Identity ${identity_id} Created`,
          body: `Hi ${row.FullName}, your employee account (${row.employeeId}) has been provisioned via CSV import. Setup password: ${password_link}`,
          metadata: { identity_id, employeeId: row.employeeId },
          timestamp: now,
        });
      });

      added = newUsers.length;
      if (added === 0) return prev;

      return {
        ...prev,
        users: [...newUsers, ...prev.users],
        outbox: [...newMails, ...prev.outbox],
      };
    });

    pushToast({
      title: 'Bulk CSV Onboarding Complete',
      description: `Imported ${added} new employee identities and dispatched onboarding mails.`,
      variant: added > 0 ? 'success' : 'info',
    });

    return added;
  };

  const offboardEmployee = (user_id: string) => {
    const targetUser = state.users.find((u) => u.user_id === user_id);
    if (!targetUser) {
      return { reclaimedAssets: 0, reassignedTickets: 0, managerName: 'N/A' };
    }

    const manager =
      state.users.find((u) => u.user_id === targetUser.manager_id && u.status !== 'Offboarded') ||
      state.users.find((u) => u.user_id !== user_id && u.status === 'Active');
    const managerId = manager?.user_id || null;
    const managerName = manager ? `${manager.FullName} (${manager.user_id})` : 'Department Admin';
    const now = new Date().toISOString();

    const activeAssignments = state.assetAssignments.filter(
      (a) => a.user_id === user_id && a.status === 'Assigned'
    );
    const reclaimedByAsset = new Map<string, number>();
    activeAssignments.forEach((a) => {
      reclaimedByAsset.set(a.asset_id, (reclaimedByAsset.get(a.asset_id) || 0) + 1);
    });

    const affectedTickets = state.tickets.filter(
      (t) => t.resolver_worker_id === user_id && t.ticket_status !== 'Done'
    );

    const offboardMail: OutboxEvent = {
      id: makeId('OUT'),
      type: 'OFFBOARDING_MAIL',
      recipient: targetUser.email,
      subject: `Offboarding & Access Revocation Confirmation — ${targetUser.identity_id}`,
      body: `Access for ${targetUser.FullName} (${targetUser.identity_id}) has been revoked. ${activeAssignments.length} assigned asset(s) returned to pool. ${affectedTickets.length} active resolver ticket(s) reassigned to ${managerName}.`,
      metadata: {
        user_id,
        identity_id: targetUser.identity_id,
        reclaimed_assets: String(activeAssignments.length),
        reassigned_tickets: String(affectedTickets.length),
        reassigned_to: managerName,
      },
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.user_id === user_id ? { ...u, status: 'Offboarded' } : u)),
      roles: prev.roles.map((r) => ({
        ...r,
        user_ids: r.user_ids.filter((id) => id !== user_id),
      })),
      clusters: prev.clusters.map((c) => ({
        ...c,
        member_user_ids: c.member_user_ids.filter((id) => id !== user_id),
      })),
      assetAssignments: prev.assetAssignments.map((a) =>
        a.user_id === user_id && a.status === 'Assigned' ? { ...a, status: 'Returned' } : a
      ),
      assets: prev.assets.map((asset) => {
        const delta = reclaimedByAsset.get(asset.asset_id) || 0;
        if (delta === 0) return asset;
        return {
          ...asset,
          free_units: Math.min(asset.total_available_units, asset.free_units + delta),
        };
      }),
      tickets: prev.tickets.map((t) => {
        if (t.resolver_worker_id === user_id && t.ticket_status !== 'Done') {
          return {
            ...t,
            resolver_worker_id: managerId,
            updated_at: now,
            logs: [
              ...t.logs,
              {
                log_id: makeId('LOG'),
                timestamp: now,
                actor: 'System Offboarding Automation',
                action: 'Resolver Reassigned on Offboarding',
                from_status: t.ticket_status,
                to_status: t.ticket_status,
                details: `${targetUser.FullName} offboarded → ticket reassigned to manager ${managerName}.`,
              },
            ],
          };
        }
        return t;
      }),
      outbox: [offboardMail, ...prev.outbox],
    }));

    pushToast({
      title: `Offboarded ${targetUser.FullName}`,
      description: `${activeAssignments.length} asset(s) returned to pool, ${affectedTickets.length} ticket(s) reassigned to ${managerName}, mail sent.`,
      variant: 'info',
    });

    return {
      reclaimedAssets: activeAssignments.length,
      reassignedTickets: affectedTickets.length,
      managerName,
    };
  };

  const createRole = (role: Omit<RoleAccess, 'user_ids'> & { user_ids?: string[] }) => {
    setState((prev) => ({
      ...prev,
      roles: [
        {
          ...role,
          user_ids: role.user_ids ?? [],
        },
        ...prev.roles,
      ],
    }));
    pushToast({
      title: `Role "${role.access_name}" Created`,
      description: `Access ID ${role.access_id} is now active for ${role.department}.`,
      variant: 'success',
    });
  };

  const toggleUserRole = (access_id: string, user_id: string) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.access_id !== access_id) return r;
        const exists = r.user_ids.includes(user_id);
        return {
          ...r,
          user_ids: exists ? r.user_ids.filter((id) => id !== user_id) : [...r.user_ids, user_id],
        };
      }),
    }));
  };

  const createCluster = (cluster: Omit<Cluster, 'created_by'>) => {
    setState((prev) => ({
      ...prev,
      clusters: [{ ...cluster, created_by: 'Tenant Admin' }, ...prev.clusters],
    }));
    pushToast({
      title: `Cluster "${cluster.cluster_name}" Created`,
      description: `Cluster ${cluster.cluster_id} linked to role ${cluster.access_id}.`,
      variant: 'success',
    });
  };

  const toggleClusterMember = (cluster_id: string, user_id: string) => {
    setState((prev) => ({
      ...prev,
      clusters: prev.clusters.map((c) => {
        if (c.cluster_id !== cluster_id) return c;
        const exists = c.member_user_ids.includes(user_id);
        return {
          ...c,
          member_user_ids: exists
            ? c.member_user_ids.filter((id) => id !== user_id)
            : [...c.member_user_ids, user_id],
        };
      }),
    }));
  };

  const linkClusterToAsset = (link: Omit<AssetClusterLink, 'id'>) => {
    const newLink: AssetClusterLink = { ...link, id: makeId('ACL') };
    setState((prev) => ({
      ...prev,
      assetClusterLinks: [newLink, ...prev.assetClusterLinks],
      assets: prev.assets.map((a) =>
        a.asset_id === link.asset_id ? { ...a, cluster_id: link.cluster_id } : a
      ),
    }));
    pushToast({
      title: 'Asset-Cluster Route Linked',
      description: `${link.asset_id} (${link.condition}) → ${link.cluster_id}`,
      variant: 'success',
    });
  };

  const removeAssetClusterLink = (id: string) => {
    setState((prev) => ({
      ...prev,
      assetClusterLinks: prev.assetClusterLinks.filter((l) => l.id !== id),
    }));
  };

  const createPreconfiguredTicket = (tpl: PreconfiguredTicket) => {
    setState((prev) => ({
      ...prev,
      preconfiguredTickets: [tpl, ...prev.preconfiguredTickets],
    }));
    pushToast({
      title: `Template "${tpl.ticket_name}" Published`,
      description: `Available in Employee Self-Service Catalog & routed to ${tpl.cluster_id}.`,
      variant: 'success',
    });
  };

  const createAsset = (asset: Asset) => {
    setState((prev) => ({
      ...prev,
      assets: [asset, ...prev.assets],
    }));
    pushToast({
      title: `Asset "${asset.asset_name}" Added`,
      description: `${asset.total_available_units} total unit(s) added to inventory.`,
      variant: 'success',
    });
  };

  const updateAsset = (asset: Asset) => {
    setState((prev) => ({
      ...prev,
      assets: prev.assets.map((a) => (a.asset_id === asset.asset_id ? asset : a)),
    }));
    pushToast({
      title: `Asset ${asset.asset_id} Updated`,
      variant: 'success',
    });
  };

  const deleteAsset = (asset_id: string) => {
    setState((prev) => ({
      ...prev,
      assets: prev.assets.filter((a) => a.asset_id !== asset_id),
      assetAssignments: prev.assetAssignments.filter((asg) => asg.asset_id !== asset_id),
      assetClusterLinks: prev.assetClusterLinks.filter((l) => l.asset_id !== asset_id),
    }));
    pushToast({
      title: `Asset ${asset_id} Deleted`,
      variant: 'info',
    });
  };

  const assignAssetToUser = (asset_id: string, user_id: string): boolean => {
    const asset = state.assets.find((a) => a.asset_id === asset_id);
    if (!asset || asset.free_units <= 0) {
      pushToast({
        title: 'No Free Units Available',
        description: `Asset ${asset_id} has 0 free units left.`,
        variant: 'error',
      });
      return false;
    }

    const assignmentId = makeId('ASG');
    setState((prev) => ({
      ...prev,
      assets: prev.assets.map((a) =>
        a.asset_id === asset_id ? { ...a, free_units: Math.max(0, a.free_units - 1) } : a
      ),
      assetAssignments: [
        {
          assignment_id: assignmentId,
          asset_id,
          user_id,
          assigned_at: new Date().toISOString().slice(0, 10),
          status: 'Assigned',
        },
        ...prev.assetAssignments,
      ],
    }));

    pushToast({
      title: 'Asset Assigned to User',
      description: `${asset.asset_name} assigned (${assignmentId}). Free units decremented.`,
      variant: 'success',
    });
    return true;
  };

  const returnAssetAssignment = (assignment_id: string) => {
    const target = state.assetAssignments.find((a) => a.assignment_id === assignment_id);
    if (!target || target.status !== 'Assigned') return;

    setState((prev) => ({
      ...prev,
      assetAssignments: prev.assetAssignments.map((a) =>
        a.assignment_id === assignment_id ? { ...a, status: 'Returned' } : a
      ),
      assets: prev.assets.map((asset) =>
        asset.asset_id === target.asset_id
          ? { ...asset, free_units: Math.min(asset.total_available_units, asset.free_units + 1) }
          : asset
      ),
    }));

    pushToast({
      title: 'Asset Returned to Pool',
      description: `Assignment ${assignment_id} closed and free unit restored.`,
      variant: 'info',
    });
  };

  const requestAssetForEmployee = (asset_id: string, user_id: string) => {
    setState((prev) => ({
      ...prev,
      assets: prev.assets.map((a) =>
        a.asset_id === asset_id ? { ...a, requested_from_employees: true } : a
      ),
      assetAssignments: [
        {
          assignment_id: makeId('REQ'),
          asset_id,
          user_id,
          assigned_at: new Date().toISOString().slice(0, 10),
          status: 'Requested',
        },
        ...prev.assetAssignments,
      ],
    }));
    pushToast({
      title: 'Asset Request Submitted',
      description: `Marked requested_from_employees = true on ${asset_id}.`,
      variant: 'success',
    });
  };

  const resolveRoutingCluster = (
    asset_id: string,
    condition: string,
    template_ticket_id?: string
  ): string => {
    const exactLink = state.assetClusterLinks.find(
      (l) => l.asset_id === asset_id && l.condition.toLowerCase() === condition.toLowerCase()
    );
    if (exactLink) return exactLink.cluster_id;

    const anyAssetLink = state.assetClusterLinks.find((l) => l.asset_id === asset_id);
    if (anyAssetLink) return anyAssetLink.cluster_id;

    const asset = state.assets.find((a) => a.asset_id === asset_id);
    if (asset?.cluster_id) return asset.cluster_id;

    if (template_ticket_id) {
      const tpl = state.preconfiguredTickets.find((t) => t.ticket_id === template_ticket_id);
      if (tpl) return tpl.cluster_id;
    }

    return state.clusters[0]?.cluster_id || 'CLU-HW-01';
  };

  const raiseTicket = (input: RaiseTicketInput): Ticket => {
    const now = new Date().toISOString();
    const ticket_id = `INC-2026-${Math.floor(100 + Math.random() * 900)}`;
    const matchedClusterId = resolveRoutingCluster(
      input.asset_id,
      input.condition,
      input.template_ticket_id
    );
    const tpl = input.template_ticket_id
      ? state.preconfiguredTickets.find((t) => t.ticket_id === input.template_ticket_id)
      : undefined;
    const creator = state.users.find((u) => u.user_id === input.created_by_user_id);
    const actorLabel = creator ? `${creator.FullName} (${creator.employeeId})` : input.created_by_user_id;

    const defaultStages =
      tpl?.stage_routes && tpl.stage_routes.length > 0
        ? tpl.stage_routes
        : state.clusters.map((c) => ({
            stage_name: `Route to ${c.cluster_name}`,
            target_cluster_id: c.cluster_id,
          }));

    const newTicket: Ticket = {
      ticket_id,
      template_ticket_id: input.template_ticket_id,
      title: input.title,
      description: input.description,
      asset_id: input.asset_id,
      condition: input.condition,
      impacted_reportees: input.impacted_reportees,
      priority: input.priority,
      ticket_status: 'Open',
      cluster_id: matchedClusterId,
      created_by_user_id: input.created_by_user_id,
      resolver_worker_id: null,
      department: tpl?.department || creator?.department || 'IT Infrastructure',
      created_at: now,
      updated_at: now,
      stage_routes: defaultStages,
      logs: [
        {
          log_id: makeId('LOG'),
          timestamp: now,
          actor: actorLabel,
          action: 'Ticket Raised & Auto-Routed',
          to_status: 'Open',
          to_cluster_id: matchedClusterId,
          details: `Asset ${input.asset_id} + Condition "${input.condition}" (Impacted reportees: ${input.impacted_reportees}) → routed to cluster ${matchedClusterId}.`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));

    pushToast({
      title: `Ticket ${ticket_id} Raised`,
      description: `Auto-routed to cluster ${matchedClusterId}.`,
      variant: 'success',
    });

    return newTicket;
  };

  const cancelTicket = (ticket_id: string, actorName: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.ticket_id !== ticket_id) return t;
        return {
          ...t,
          ticket_status: 'Done',
          updated_at: now,
          logs: [
            ...t.logs,
            {
              log_id: makeId('LOG'),
              timestamp: now,
              actor: actorName,
              action: 'Ticket Cancelled by Employee',
              from_status: t.ticket_status,
              to_status: 'Done',
              from_cluster_id: t.cluster_id,
              details:
                'Cancelled by employee (UC-17): ticket_status set to "Done" and removed from resolver inbox.',
            },
          ],
        };
      }),
    }));

    pushToast({
      title: `Ticket ${ticket_id} Cancelled`,
      description: 'Status marked as Done and removed from resolver cluster inbox.',
      variant: 'info',
    });
  };

  const assignTicketToMe = (ticket_id: string, resolver_user_id: string) => {
    const resolver = state.users.find((u) => u.user_id === resolver_user_id);
    const actorLabel = resolver ? `${resolver.FullName} (${resolver.employeeId})` : resolver_user_id;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.ticket_id !== ticket_id || t.resolver_worker_id !== null) return t;
        return {
          ...t,
          resolver_worker_id: resolver_user_id,
          ticket_status: 'Work in Progress',
          updated_at: now,
          logs: [
            ...t.logs,
            {
              log_id: makeId('LOG'),
              timestamp: now,
              actor: actorLabel,
              action: 'Resolver Self-Assigned (UC-19)',
              from_status: t.ticket_status,
              to_status: 'Work in Progress',
              details: `resolver_worker_id updated to ${resolver_user_id}; status changed to Work in Progress; "Assign to Me" removed for all users.`,
            },
          ],
        };
      }),
    }));

    pushToast({
      title: `Assigned ${ticket_id} to ${resolver?.FullName || resolver_user_id}`,
      description: 'Status changed to Work in Progress.',
      variant: 'success',
    });
  };

  const changeTicketStage = (
    ticket_id: string,
    new_stage: string,
    target_cluster_id: string,
    actorName: string
  ) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.ticket_id !== ticket_id) return t;
        const clusterChanged = t.cluster_id !== target_cluster_id;
        return {
          ...t,
          ticket_status: new_stage,
          cluster_id: target_cluster_id,
          resolver_worker_id:
            new_stage === 'Done' ? t.resolver_worker_id : clusterChanged ? null : t.resolver_worker_id,
          updated_at: now,
          logs: [
            ...t.logs,
            {
              log_id: makeId('LOG'),
              timestamp: now,
              actor: actorName,
              action: 'Stage & Cluster Route Transition (UC-20)',
              from_status: t.ticket_status,
              to_status: new_stage,
              from_cluster_id: t.cluster_id,
              to_cluster_id: target_cluster_id,
              details: clusterChanged
                ? `Stage set to "${new_stage}" → moved from ${t.cluster_id} to ${target_cluster_id} and removed from previous inbox.`
                : `Stage updated from "${t.ticket_status}" to "${new_stage}".`,
            },
          ],
        };
      }),
    }));

    pushToast({
      title: `Ticket ${ticket_id} → ${new_stage}`,
      description: `Routed to cluster ${target_cluster_id}.`,
      variant: 'success',
    });
  };

  return (
    <SaasContext.Provider
      value={{
        state,
        toasts,
        dismissToast,
        pushToast,
        resetDemoData,
        setActiveTenantId,
        setActiveEmployeeUserId,
        setActiveResolverUserId,
        registerTenantAndCheckout,
        onboardSingleUser,
        onboardBulkCsv,
        offboardEmployee,
        createRole,
        toggleUserRole,
        createCluster,
        toggleClusterMember,
        linkClusterToAsset,
        removeAssetClusterLink,
        createPreconfiguredTicket,
        createAsset,
        updateAsset,
        deleteAsset,
        assignAssetToUser,
        returnAssetAssignment,
        requestAssetForEmployee,
        resolveRoutingCluster,
        raiseTicket,
        cancelTicket,
        assignTicketToMe,
        changeTicketStage,
      }}
    >
      {children}
    </SaasContext.Provider>
  );
};

export function useSaas(): SaasContextValue {
  const ctx = useContext(SaasContext);
  if (!ctx) {
    throw new Error('useSaas must be used within a SaasProvider');
  }
  return ctx;
}
