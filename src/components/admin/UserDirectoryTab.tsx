import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  KeyRound,
  Search,
  Upload,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { UserIdentity } from '../../types/saas';
import { StatusBadge } from '../shared/Badges';

interface ParsedCsvRow {
  employeeId: string;
  FullName: string;
  department: string;
  designation: string;
}

const SAMPLE_CSV = `employeeId,FullName,department,designation
EMP-201,Meera Krishnan,Product Engineering,QA Lead
EMP-202,Arjun Deshmukh,IT Infrastructure,Support Engineer
EMP-203,Neha Kapoor,Security & IAM,SOC Analyst`;

export const UserDirectoryTab: React.FC = () => {
  const { state, onboardSingleUser, onboardBulkCsv, offboardEmployee } = useSaas();
  const activeTenant = state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0];

  // UC-04 Single Onboarding
  const [singleEmail, setSingleEmail] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleDept, setSingleDept] = useState('Product Engineering');
  const [singleDesig, setSingleDesig] = useState('Software Engineer');
  const [singleManagerId, setSingleManagerId] = useState('USR-1001');
  const [lastOnboarded, setLastOnboarded] = useState<UserIdentity | null>(null);

  // UC-05 Bulk CSV
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);

  // UC-07 Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const parsedCsvRows = useMemo<ParsedCsvRow[]>(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const empIdx = headers.indexOf('employeeid');
    const nameIdx = headers.indexOf('fullname');
    const deptIdx = headers.indexOf('department');
    const desigIdx = headers.indexOf('designation');

    if (empIdx === -1 || nameIdx === -1 || deptIdx === -1 || desigIdx === -1) {
      return [];
    }

    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      return {
        employeeId: cols[empIdx] || '',
        FullName: cols[nameIdx] || '',
        department: cols[deptIdx] || '',
        designation: cols[desigIdx] || '',
      };
    });
  }, [csvText]);

  const departments = useMemo(() => {
    return Array.from(new Set(state.users.map((u) => u.department))).sort();
  }, [state.users]);

  const filteredUsers = useMemo(() => {
    return state.users.filter((u) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.FullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.identity_id.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q);

      const matchesDept = deptFilter === 'ALL' || u.department === deptFilter;
      const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
      const matchesRole =
        roleFilter === 'ALL' ||
        state.roles.some((r) => r.access_id === roleFilter && r.user_ids.includes(u.user_id));

      return matchesSearch && matchesDept && matchesStatus && matchesRole;
    });
  }, [state.users, state.roles, searchQuery, deptFilter, statusFilter, roleFilter]);

  const handleSingleOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleEmail.trim()) return;
    const created = onboardSingleUser({
      email: singleEmail,
      FullName: singleName || undefined,
      department: singleDept,
      designation: singleDesig,
      manager_id: singleManagerId || null,
    });
    setLastOnboarded(created);
    setSingleEmail('');
    setSingleName('');
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_bulk_onboarding_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = () => {
    if (parsedCsvRows.length === 0) return;
    onboardBulkCsv(parsedCsvRows, activeTenant?.organisation_domain || 'acmecloud.io');
    setCsvModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Cards: UC-04 Single Onboarding & UC-05 Bulk CSV */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* UC-04 Single User Onboarding */}
        <form
          onSubmit={handleSingleOnboard}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-04: Single User Onboarding & Auto-Identity
              </span>
              <h3 className="text-base font-bold text-slate-900">
                Onboard Employee via Email & Trigger Password Setup Link
              </h3>
            </div>
            <UserPlus className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Employee Email *</label>
              <input
                required
                type="email"
                value={singleEmail}
                onChange={(e) => setSingleEmail(e.target.value)}
                placeholder={`new.hire@${activeTenant?.organisation_domain || 'acmecloud.io'}`}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Full Name (Optional)</label>
              <input
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                placeholder="Auto-inferred if blank"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Department</label>
              <input
                value={singleDept}
                onChange={(e) => setSingleDept(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Designation</label>
              <input
                value={singleDesig}
                onChange={(e) => setSingleDesig(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Reporting Manager (for UC-06)</label>
              <select
                value={singleManagerId}
                onChange={(e) => setSingleManagerId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              >
                {state.users
                  .filter((u) => u.status !== 'Offboarded')
                  .map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.FullName} ({u.user_id})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-500">
              Auto-generates unique <code className="rounded bg-slate-100 px-1">identity_id</code> and sends password generation link.
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Generate Identity & Trigger Mail
            </button>
          </div>

          {lastOnboarded && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">
                  Generated Identity: <span className="font-mono">{lastOnboarded.identity_id}</span> ({lastOnboarded.user_id})
                </span>
                <span className="text-[11px] text-emerald-700">Mail logged in Outbox</span>
              </div>
              <p className="mt-1 break-all font-mono text-[11px] text-emerald-800">
                Password Link: {lastOnboarded.password_link}
              </p>
            </div>
          )}
        </form>

        {/* UC-05 Bulk CSV Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              UC-05: Bulk User Onboarding
            </span>
            <h3 className="mt-0.5 text-base font-bold text-slate-900">CSV Batch Import</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Import multiple employees using only the required CSV columns:{' '}
              <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">
                employeeId, FullName, department, designation
              </code>
              .
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => setCsvModalOpen(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Upload className="h-4 w-4" />
              Open Bulk CSV Importer
            </button>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              Download Sample CSV Template
            </button>
          </div>
        </div>
      </div>

      {/* UC-07 & UC-06: Unified Identity Search, Filter & 1-Click Offboarding */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              UC-06 & UC-07: Identity Directory, Search & 1-Click Offboarding
            </span>
            <h3 className="text-base font-bold text-slate-900">
              All Onboarded Identities ({filteredUsers.length} of {state.users.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, email, role..."
                className="w-56 rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="ALL">All Roles</option>
              {state.roles.map((r) => (
                <option key={r.access_id} value={r.access_id}>
                  {r.access_name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending Password Setup">Pending Password Setup</option>
              <option value="Offboarded">Offboarded</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">identity_id / user_id</th>
                <th className="pb-2.5 pr-3 font-semibold">employeeId</th>
                <th className="pb-2.5 pr-3 font-semibold">FullName & Email</th>
                <th className="pb-2.5 pr-3 font-semibold">department</th>
                <th className="pb-2.5 pr-3 font-semibold">designation</th>
                <th className="pb-2.5 pr-3 font-semibold">Manager & Roles</th>
                <th className="pb-2.5 pr-3 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">UC-06 Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const manager = state.users.find((m) => m.user_id === user.manager_id);
                const userRoles = state.roles.filter((r) => r.user_ids.includes(user.user_id));
                const assignedAssetsCount = state.assetAssignments.filter(
                  (a) => a.user_id === user.user_id && a.status === 'Assigned'
                ).length;
                const activeTicketsCount = state.tickets.filter(
                  (t) => t.resolver_worker_id === user.user_id && t.ticket_status !== 'Done'
                ).length;

                return (
                  <tr key={user.user_id} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-3">
                      <p className="font-mono font-semibold text-indigo-700">{user.identity_id}</p>
                      <p className="font-mono text-[11px] text-slate-400">{user.user_id}</p>
                    </td>
                    <td className="py-3 pr-3 font-mono font-medium text-slate-800">
                      {user.employeeId}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900">{user.FullName}</p>
                      <p className="text-slate-500">{user.email}</p>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">{user.department}</td>
                    <td className="py-3 pr-3 text-slate-700">{user.designation}</td>
                    <td className="py-3 pr-3">
                      <p className="text-[11px] text-slate-500">
                        Mgr: {manager ? manager.FullName : 'Root Admin'}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {userRoles.length > 0 ? (
                          userRoles.map((r) => (
                            <span
                              key={r.access_id}
                              className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] text-indigo-700"
                            >
                              {r.access_id}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400">No roles</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={user.status} />
                      <p className="mt-1 text-[10px] tabular-nums text-slate-400">
                        {assignedAssetsCount} asset(s) • {activeTicketsCount} open task(s)
                      </p>
                    </td>
                    <td className="py-3 text-right">
                      {user.status !== 'Offboarded' ? (
                        <button
                          type="button"
                          onClick={() => offboardEmployee(user.user_id)}
                          title="Revoke access, return assets to pool, reassign tickets to manager & send offboarding mail"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                          1-Click Offboard
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">Revoked</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* UC-05 Bulk CSV Modal */}
      {csvModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setCsvModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Bulk CSV Onboarding (UC-05)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Required columns only: employeeId, FullName, department, designation
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCsvModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" />
                  Upload .csv file
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCsvText(SAMPLE_CSV)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Load Sample Batch
                </button>
              </div>

              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-semibold text-slate-700">
                  Parsed Preview ({parsedCsvRows.length} valid row(s))
                </p>
                {parsedCsvRows.length > 0 ? (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="pb-1.5">employeeId</th>
                        <th className="pb-1.5">FullName</th>
                        <th className="pb-1.5">department</th>
                        <th className="pb-1.5">designation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {parsedCsvRows.map((row, idx) => (
                        <tr key={`${row.employeeId}-${idx}`}>
                          <td className="py-1.5 font-mono">{row.employeeId}</td>
                          <td className="py-1.5 font-medium">{row.FullName}</td>
                          <td className="py-1.5">{row.department}</td>
                          <td className="py-1.5">{row.designation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-rose-600">
                    Ensure header row contains: employeeId,FullName,department,designation
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCsvModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={parsedCsvRows.length === 0}
                  onClick={handleImportCsv}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Import {parsedCsvRows.length} User(s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
