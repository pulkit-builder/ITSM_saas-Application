import type {
  Asset,
  AssetAssignment,
  AssetClusterLink,
  Cluster,
  Plan,
  PreconfiguredTicket,
  Role,
  Tenant,
  Ticket,
  User,
} from '../types';

export const PLATFORMS = ['IT Service Management', 'Asset & Identity Suite', 'All-in-One SaaS'];

export const PLANS: Plan[] = [
  {
    id: 'p1',
    platform: 'IT Service Management',
    name: 'Basic Plan',
    price: '₹2,999 / month',
    features: ['Up to 50 employees', '3 Resolver clusters', 'Self-service portal', 'Email alerts'],
  },
  {
    id: 'p2',
    platform: 'IT Service Management',
    name: 'Pro Plan',
    price: '₹6,999 / month',
    features: ['Up to 300 employees', 'Unlimited clusters', 'Auto ticket routing', 'Audit logs'],
  },
  {
    id: 'p3',
    platform: 'Asset & Identity Suite',
    name: 'Starter Plan',
    price: '₹3,499 / month',
    features: ['Single & CSV onboarding', 'Asset pool CRUD', '1-click offboarding', 'Search & filter'],
  },
  {
    id: 'p4',
    platform: 'Asset & Identity Suite',
    name: 'Business Plan',
    price: '₹7,499 / month',
    features: ['Role validity dates', 'Asset-user mapping', 'SFTP invoices', 'Priority support'],
  },
  {
    id: 'p5',
    platform: 'All-in-One SaaS',
    name: 'Growth Plan',
    price: '₹9,999 / month',
    features: ['Separate tenant DB schema', 'IAM + Assets + Tickets', 'Razorpay checkout', 'Full audit trail'],
  },
  {
    id: 'p6',
    platform: 'All-in-One SaaS',
    name: 'Enterprise Plan',
    price: '₹19,999 / month',
    features: ['Unlimited users & assets', 'Custom stage routing', 'SFTP + Email invoicing', '24x7 support'],
  },
];

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'T-1',
    company_name: 'Acme Tech',
    db_schema: 'schema_acme_tech',
    username: 'priya_admin',
    domain: 'acmetech.com',
    billing_preference: 'Annual - UPI/Card',
    plan_name: 'Growth Plan',
    payment_status: 'Paid',
    invoice_status: 'Sent via SFTP & Email',
  },
];

export const INITIAL_USERS: User[] = [
  {
    user_id: 'U-101',
    identity_id: 'IDN-101',
    employeeId: 'EMP001',
    FullName: 'Priya Nair',
    email: 'priya@acmetech.com',
    department: 'IT',
    designation: 'IT Manager',
    manager: 'Admin',
    status: 'Active',
    password_link: 'https://acmetech.com/set-password?id=IDN-101',
  },
  {
    user_id: 'U-102',
    identity_id: 'IDN-102',
    employeeId: 'EMP002',
    FullName: 'Rohan Das',
    email: 'rohan@acmetech.com',
    department: 'IT',
    designation: 'Support Engineer',
    manager: 'U-101',
    status: 'Active',
    password_link: 'https://acmetech.com/set-password?id=IDN-102',
  },
  {
    user_id: 'U-103',
    identity_id: 'IDN-103',
    employeeId: 'EMP003',
    FullName: 'Ananya Roy',
    email: 'ananya@acmetech.com',
    department: 'Security',
    designation: 'Security Analyst',
    manager: 'U-101',
    status: 'Active',
    password_link: 'https://acmetech.com/set-password?id=IDN-103',
  },
  {
    user_id: 'U-104',
    identity_id: 'IDN-104',
    employeeId: 'EMP004',
    FullName: 'Vikram Mehta',
    email: 'vikram@acmetech.com',
    department: 'Engineering',
    designation: 'Software Developer',
    manager: 'U-101',
    status: 'Active',
    password_link: 'https://acmetech.com/set-password?id=IDN-104',
  },
];

export const INITIAL_ROLES: Role[] = [
  {
    access_id: 'ACC-01',
    access_name: 'Hardware Resolver',
    description: 'Resolves laptop and monitor issues',
    valid_from: '2026-01-01',
    valid_to: '2026-12-31',
    department: 'IT',
    user_id: 'U-102',
  },
  {
    access_id: 'ACC-02',
    access_name: 'Security Resolver',
    description: 'Handles login and VPN access',
    valid_from: '2026-01-01',
    valid_to: '2026-12-31',
    department: 'Security',
    user_id: 'U-103',
  },
];

export const INITIAL_CLUSTERS: Cluster[] = [
  {
    cluster_id: 'CLU-HW',
    cluster_name: 'Hardware Team',
    description: 'Laptop and hardware issues',
    access_id: 'ACC-01',
    member_ids: ['U-101', 'U-102'],
  },
  {
    cluster_id: 'CLU-SEC',
    cluster_name: 'Security Team',
    description: 'VPN, password and access issues',
    access_id: 'ACC-02',
    member_ids: ['U-101', 'U-103'],
  },
];

export const INITIAL_ASSETS: Asset[] = [
  {
    asset_id: 'AST-01',
    asset_name: 'Dell Latitude Laptop',
    description: '16GB RAM developer laptop',
    total_available_units: 10,
    free_units: 8,
    FutureBasketOrder: true,
    requested_from_employees: true,
  },
  {
    asset_id: 'AST-02',
    asset_name: 'Office VPN Token',
    description: 'Remote access security token',
    total_available_units: 20,
    free_units: 19,
    FutureBasketOrder: false,
    requested_from_employees: false,
  },
];

export const INITIAL_ASSET_ASSIGNMENTS: AssetAssignment[] = [
  { id: 'ASG-1', asset_id: 'AST-01', user_id: 'U-104', status: 'Assigned' },
  { id: 'ASG-2', asset_id: 'AST-01', user_id: 'U-102', status: 'Assigned' },
  { id: 'ASG-3', asset_id: 'AST-02', user_id: 'U-104', status: 'Assigned' },
];

export const INITIAL_ASSET_LINKS: AssetClusterLink[] = [
  { id: 'L-1', asset_id: 'AST-01', cluster_id: 'CLU-HW', condition: 'Hardware Failure' },
  { id: 'L-2', asset_id: 'AST-02', cluster_id: 'CLU-SEC', condition: 'Access Denied' },
];

export const INITIAL_TEMPLATES: PreconfiguredTicket[] = [
  {
    ticket_id: 'TPL-01',
    ticket_name: 'Laptop Not Charging',
    description: 'Battery or charger stopped working',
    group_name: 'Hardware Support',
    group_id: 'GRP-01',
    department: 'IT',
    severity: 'High',
    cluster_id: 'CLU-HW',
    next_stage: 'Security Check',
    next_cluster_id: 'CLU-SEC',
  },
  {
    ticket_id: 'TPL-02',
    ticket_name: 'VPN Access Locked',
    description: 'Unable to connect to company VPN',
    group_name: 'Security Support',
    group_id: 'GRP-02',
    department: 'Security',
    severity: 'Critical',
    cluster_id: 'CLU-SEC',
    next_stage: 'Hardware Check',
    next_cluster_id: 'CLU-HW',
  },
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    ticket_id: 'TCK-101',
    title: 'Laptop Not Charging',
    description: 'Power adapter port is loose',
    asset_id: 'AST-01',
    condition: 'Hardware Failure',
    impacted_reportees: 1,
    priority: 'High',
    ticket_status: 'Open',
    cluster_id: 'CLU-HW',
    created_by: 'U-104',
    resolver_worker_id: null,
    next_stage: 'Security Check',
    next_cluster_id: 'CLU-SEC',
    logs: ['Ticket created by Vikram Mehta (U-104) and routed to CLU-HW.'],
  },
  {
    ticket_id: 'TCK-102',
    title: 'VPN Access Locked',
    description: 'Token shows invalid code',
    asset_id: 'AST-02',
    condition: 'Access Denied',
    impacted_reportees: 2,
    priority: 'Critical',
    ticket_status: 'Open',
    cluster_id: 'CLU-SEC',
    created_by: 'U-104',
    resolver_worker_id: null,
    next_stage: 'Hardware Check',
    next_cluster_id: 'CLU-HW',
    logs: ['Ticket created by Vikram Mehta (U-104) and routed to CLU-SEC.'],
  },
];
