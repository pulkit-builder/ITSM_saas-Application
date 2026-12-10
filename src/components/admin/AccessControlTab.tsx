import React, { useState } from 'react';
import { Layers, Link2, Plus, Shield, Trash2, Users } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import { ASSET_CONDITIONS } from '../../data/seedData';

export const AccessControlTab: React.FC = () => {
  const {
    state,
    createRole,
    toggleUserRole,
    createCluster,
    toggleClusterMember,
    linkClusterToAsset,
    removeAssetClusterLink,
  } = useSaas();

  // UC-08 Role Form
  const [accessId, setAccessId] = useState('ACC-DB-OPS');
  const [accessName, setAccessName] = useState('Database & Storage Resolver');
  const [roleDesc, setRoleDesc] = useState('Manages production RDS and backup volume requests.');
  const [validFrom, setValidFrom] = useState('2026-12-01');
  const [validTo, setValidTo] = useState('2027-12-31');
  const [roleDept, setRoleDept] = useState('IT Infrastructure');
  const [initialUserId, setInitialUserId] = useState('USR-1002');

  // UC-09 Cluster Form
  const [clusterId, setClusterId] = useState('CLU-DB-05');
  const [clusterName, setClusterName] = useState('Database Operations Cluster');
  const [clusterDesc, setClusterDesc] = useState('Dedicated resolver pool for storage & DB incidents.');
  const [clusterAccessId, setClusterAccessId] = useState(state.roles[0]?.access_id || 'ACC-L1-IT');
  const [clusterMemberId, setClusterMemberId] = useState('USR-1002');

  // UC: Asset -> Cluster Link Form
  const [linkAssetId, setLinkAssetId] = useState(state.assets[0]?.asset_id || 'AST-MBP-16');
  const [linkClusterId, setLinkClusterId] = useState(state.clusters[0]?.cluster_id || 'CLU-HW-01');
  const [linkCondition, setLinkCondition] = useState(ASSET_CONDITIONS[0]);
  const [linkNotes, setLinkNotes] = useState('Auto-route matching asset condition to resolver cluster.');

  const activeUsers = state.users.filter((u) => u.status !== 'Offboarded');

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessId.trim() || !accessName.trim()) return;
    createRole({
      access_id: accessId.trim().toUpperCase(),
      access_name: accessName.trim(),
      description: roleDesc.trim(),
      valid_from: validFrom,
      valid_to: validTo,
      department: roleDept.trim(),
      user_ids: initialUserId ? [initialUserId] : [],
    });
    setAccessId(`ACC-${Math.floor(100 + Math.random() * 900)}`);
    setAccessName('');
  };

  const handleCreateCluster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clusterId.trim() || !clusterName.trim()) return;
    createCluster({
      cluster_id: clusterId.trim().toUpperCase(),
      cluster_name: clusterName.trim(),
      description: clusterDesc.trim(),
      access_id: clusterAccessId,
      member_user_ids: clusterMemberId ? [clusterMemberId] : [],
    });
    setClusterId(`CLU-${Math.floor(100 + Math.random() * 900)}`);
    setClusterName('');
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    linkClusterToAsset({
      asset_id: linkAssetId,
      cluster_id: linkClusterId,
      condition: linkCondition,
      notes: linkNotes.trim(),
    });
  };

  return (
    <div className="space-y-6">
      {/* UC-08: Create Role & Assign to Identity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateRole}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-08: Create Role & Assign Identity
              </span>
              <h3 className="text-base font-bold text-slate-900">Role Access Configuration</h3>
            </div>
            <Shield className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">access_id *</label>
              <input
                required
                value={accessId}
                onChange={(e) => setAccessId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">department *</label>
              <input
                required
                value={roleDept}
                onChange={(e) => setRoleDept(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">access_name *</label>
            <input
              required
              value={accessName}
              onChange={(e) => setAccessName(e.target.value)}
              placeholder="e.g. L2 Cloud Security Admin"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">description</label>
            <textarea
              rows={2}
              value={roleDesc}
              onChange={(e) => setRoleDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">valid_from</label>
              <input
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">valid_to</label>
              <input
                type="date"
                value={validTo}
                onChange={(e) => setValidTo(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Initial user_id Assignment</label>
            <select
              value={initialUserId}
              onChange={(e) => setInitialUserId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            >
              {activeUsers.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.FullName} ({u.user_id} / {u.identity_id})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create Role & Assign Identity
          </button>
        </form>

        {/* Roles List + Interactive Identity Assignment */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Configured Roles & Assigned Identities ({state.roles.length})
              </h3>
              <p className="text-xs text-slate-500">
                Toggle users on any role to configure identity access directly.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {state.roles.map((role) => (
              <div key={role.access_id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {role.access_id}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{role.access_name}</h4>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{role.description}</p>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <p className="font-semibold text-slate-700">{role.department}</p>
                    <p className="tabular-nums">
                      {role.valid_from} → {role.valid_to}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                  <span className="mr-1 text-[11px] font-medium text-slate-500">Assigned users:</span>
                  {activeUsers.map((u) => {
                    const assigned = role.user_ids.includes(u.user_id);
                    return (
                      <button
                        key={u.user_id}
                        type="button"
                        onClick={() => toggleUserRole(role.access_id, u.user_id)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                          assigned
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {u.FullName.split(' ')[0]} ({u.user_id})
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UC-09: Creating Clusters for Specific Role */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateCluster}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-09: Resolver Clusters (Tenant Admin Only)
              </span>
              <h3 className="text-base font-bold text-slate-900">Create Role-Bound Cluster</h3>
            </div>
            <Layers className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">cluster_id *</label>
              <input
                required
                value={clusterId}
                onChange={(e) => setClusterId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Linked Role (access_id) *</label>
              <select
                value={clusterAccessId}
                onChange={(e) => setClusterAccessId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              >
                {state.roles.map((r) => (
                  <option key={r.access_id} value={r.access_id}>
                    {r.access_id} — {r.access_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">cluster_name *</label>
            <input
              required
              value={clusterName}
              onChange={(e) => setClusterName(e.target.value)}
              placeholder="e.g. Cloud Security Triage"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">description</label>
            <textarea
              rows={2}
              value={clusterDesc}
              onChange={(e) => setClusterDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Initial Resolver Member</label>
            <select
              value={clusterMemberId}
              onChange={(e) => setClusterMemberId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            >
              {activeUsers.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.FullName} ({u.department})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Create Resolver Cluster
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Active Resolver Clusters ({state.clusters.length})
              </h3>
              <p className="text-xs text-slate-500">
                Each cluster deals with specific ticket categories and controls resolver inbox visibility.
              </p>
            </div>
            <Users className="h-5 w-5 text-slate-400" />
          </div>

          <div className="space-y-3">
            {state.clusters.map((cluster) => (
              <div key={cluster.cluster_id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {cluster.cluster_id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{cluster.cluster_name}</h4>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                    Role: {cluster.access_id}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{cluster.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                  <span className="mr-1 text-[11px] font-medium text-slate-500">Cluster members:</span>
                  {activeUsers.map((u) => {
                    const isMember = cluster.member_user_ids.includes(u.user_id);
                    return (
                      <button
                        key={u.user_id}
                        type="button"
                        onClick={() => toggleClusterMember(cluster.cluster_id, u.user_id)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                          isMember
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {u.FullName.split(' ')[0]} ({u.user_id})
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UC: Adding Cluster for Specific Asset (Auto-Routing Rules) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              UC: Link Cluster to Specific Asset & Condition
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Asset-to-Cluster Automatic Ticket Routing Rules
            </h3>
            <p className="text-xs text-slate-500">
              Ensures employee tickets for a given asset & condition route straight to the exact resolver cluster.
            </p>
          </div>
          <Link2 className="h-5 w-5 text-indigo-600" />
        </div>

        <form onSubmit={handleCreateLink} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
          <div>
            <label className="block text-xs font-medium text-slate-700">Asset (asset_id)</label>
            <select
              value={linkAssetId}
              onChange={(e) => setLinkAssetId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              {state.assets.map((a) => (
                <option key={a.asset_id} value={a.asset_id}>
                  {a.asset_id} — {a.asset_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Issue Condition</label>
            <select
              value={linkCondition}
              onChange={(e) => setLinkCondition(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              {ASSET_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Target Cluster (cluster_id)</label>
            <select
              value={linkClusterId}
              onChange={(e) => setLinkClusterId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
            >
              {state.clusters.map((c) => (
                <option key={c.cluster_id} value={c.cluster_id}>
                  {c.cluster_id} — {c.cluster_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Routing Notes</label>
            <input
              value={linkNotes}
              onChange={(e) => setLinkNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Link2 className="h-3.5 w-3.5" />
              Link Asset → Cluster
            </button>
          </div>
        </form>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2 font-semibold">Asset</th>
                <th className="pb-2 font-semibold">Condition</th>
                <th className="pb-2 font-semibold">Routed Cluster</th>
                <th className="pb-2 font-semibold">Notes</th>
                <th className="pb-2 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.assetClusterLinks.map((link) => {
                const asset = state.assets.find((a) => a.asset_id === link.asset_id);
                const cluster = state.clusters.find((c) => c.cluster_id === link.cluster_id);
                return (
                  <tr key={link.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <span className="font-mono font-semibold text-slate-800">{link.asset_id}</span>
                      <span className="ml-1.5 text-slate-500">{asset?.asset_name}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                        {link.condition}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700">
                        {link.cluster_id}
                      </span>
                      <span className="ml-1.5 text-slate-600">{cluster?.cluster_name}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{link.notes}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeAssetClusterLink(link.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
