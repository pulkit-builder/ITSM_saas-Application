export type PersonaView = 'main' | 'tenant_admin' | 'employee' | 'resolver';

export type AdminTab = 'users' | 'access' | 'tickets' | 'assets';

export interface SaasPlatform {
  id: string;
  name: string;
  tagline: string;
  description: string;
  modules: string[];
}

export interface SubscriptionPlan {
  id: string;
  platformId: string;
  name: string;
  tier: 'Starter' | 'Growth' | 'Enterprise';
  monthlyPriceInr: number;
  annualPriceInr: number;
  badge?: string;
  description: string;
  features: string[];
  maxSeats: string;
}

export interface BillingPreferences {
  cycle: 'Monthly' | 'Annual';
  currency: 'INR' | 'USD';
  billingEmail: string;
  sftpHost: string;
  gstNumber: string;
  paymentMethod: 'Razorpay UPI / Card' | 'Corporate NetBanking';
}

export interface TenantRecord {
  id: string;
  company_name: string;
  tenant_schema: string;
  admin_username: string;
  organisation_domain: string;
  platform_id: string;
  plan_id: string;
  billing_preferences: BillingPreferences;
  payment_status: 'Paid' | 'Pending' | 'Failed';
  razorpay_payment_id: string;
  invoice_id: string;
  sftp_delivery_status: 'Delivered via SFTP & Email' | 'Queued' | 'Not Sent';
  created_at: string;
}

export interface UserIdentity {
  user_id: string;
  identity_id: string;
  employeeId: string;
  FullName: string;
  email: string;
  department: string;
  designation: string;
  manager_id: string | null;
  status: 'Active' | 'Pending Password Setup' | 'Offboarded';
  password_link: string;
  created_at: string;
}

export interface RoleAccess {
  access_id: string;
  access_name: string;
  description: string;
  valid_from: string;
  valid_to: string;
  department: string;
  user_ids: string[];
}

export interface Cluster {
  cluster_id: string;
  cluster_name: string;
  description: string;
  access_id: string;
  member_user_ids: string[];
  created_by: string;
}

export interface AssetClusterLink {
  id: string;
  asset_id: string;
  cluster_id: string;
  condition: string;
  notes: string;
}

export interface StageRoute {
  stage_name: string;
  target_cluster_id: string;
}

export type TicketSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface PreconfiguredTicket {
  ticket_id: string;
  ticket_name: string;
  description: string;
  group_name: string;
  group_id: string;
  department: string;
  severity: TicketSeverity;
  cluster_id: string;
  default_asset_id?: string;
  default_condition?: string;
  stage_routes: StageRoute[];
}

export interface Asset {
  asset_id: string;
  asset_name: string;
  description: string;
  total_available_units: number;
  free_units: number;
  FutureBasketOrder: boolean;
  requested_from_employees: boolean;
  cluster_id: string;
}

export interface AssetAssignment {
  assignment_id: string;
  asset_id: string;
  user_id: string;
  assigned_at: string;
  status: 'Assigned' | 'Returned' | 'Requested';
}

export interface TicketLog {
  log_id: string;
  timestamp: string;
  actor: string;
  action: string;
  from_status?: string;
  to_status?: string;
  from_cluster_id?: string;
  to_cluster_id?: string;
  details: string;
}

export interface Ticket {
  ticket_id: string;
  template_ticket_id?: string;
  title: string;
  description: string;
  asset_id: string;
  condition: string;
  impacted_reportees: number;
  priority: TicketSeverity;
  ticket_status: string;
  cluster_id: string;
  created_by_user_id: string;
  resolver_worker_id: string | null;
  department: string;
  created_at: string;
  updated_at: string;
  stage_routes: StageRoute[];
  logs: TicketLog[];
}

export interface OutboxEvent {
  id: string;
  type: 'ONBOARDING_MAIL' | 'OFFBOARDING_MAIL' | 'INVOICE_SFTP_EMAIL';
  recipient: string;
  subject: string;
  body: string;
  metadata: Record<string, string>;
  timestamp: string;
}

export interface SaasState {
  tenants: TenantRecord[];
  activeTenantId: string;
  users: UserIdentity[];
  roles: RoleAccess[];
  clusters: Cluster[];
  assetClusterLinks: AssetClusterLink[];
  preconfiguredTickets: PreconfiguredTicket[];
  assets: Asset[];
  assetAssignments: AssetAssignment[];
  tickets: Ticket[];
  outbox: OutboxEvent[];
  activeEmployeeUserId: string;
  activeResolverUserId: string;
}
