export interface Plan {
  id: string;
  platform: string;
  name: string;
  price: string;
  features: string[];
}

export interface Tenant {
  id: string;
  company_name: string;
  db_schema: string;
  username: string;
  domain: string;
  billing_preference: string;
  plan_name: string;
  payment_status: string;
  invoice_status: string;
}

export interface User {
  user_id: string;
  identity_id: string;
  employeeId: string;
  FullName: string;
  email: string;
  department: string;
  designation: string;
  manager: string;
  status: 'Active' | 'Pending' | 'Offboarded';
  password_link: string;
}

export interface Role {
  access_id: string;
  access_name: string;
  description: string;
  valid_from: string;
  valid_to: string;
  department: string;
  user_id: string;
}

export interface Cluster {
  cluster_id: string;
  cluster_name: string;
  description: string;
  access_id: string;
  member_ids: string[];
}

export interface AssetClusterLink {
  id: string;
  asset_id: string;
  cluster_id: string;
  condition: string;
}

export interface PreconfiguredTicket {
  ticket_id: string;
  ticket_name: string;
  description: string;
  group_name: string;
  group_id: string;
  department: string;
  severity: string;
  cluster_id: string;
  next_stage: string;
  next_cluster_id: string;
}

export interface Asset {
  asset_id: string;
  asset_name: string;
  description: string;
  total_available_units: number;
  free_units: number;
  FutureBasketOrder: boolean;
  requested_from_employees: boolean;
}

export interface AssetAssignment {
  id: string;
  asset_id: string;
  user_id: string;
  status: 'Assigned' | 'Returned';
}

export interface Ticket {
  ticket_id: string;
  title: string;
  description: string;
  asset_id: string;
  condition: string;
  impacted_reportees: number;
  priority: string;
  ticket_status: string;
  cluster_id: string;
  created_by: string;
  resolver_worker_id: string | null;
  next_stage: string;
  next_cluster_id: string;
  logs: string[];
}
