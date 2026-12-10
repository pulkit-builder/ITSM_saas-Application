import React, { useState } from 'react';
import { Boxes, Edit3, Plus, RotateCcw, Trash2, UserPlus } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import type { Asset } from '../../types/saas';
import { StatusBadge } from '../shared/Badges';

export const AssetsTab: React.FC = () => {
  const { state, createAsset, updateAsset, deleteAsset, assignAssetToUser, returnAssetAssignment } =
    useSaas();

  // CRUD Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [assetId, setAssetId] = useState('AST-DOC-USB');
  const [assetName, setAssetName] = useState('CalDigit TS4 Thunderbolt Dock');
  const [description, setDescription] = useState('18-port desktop docking station for dual 4K displays.');
  const [totalUnits, setTotalUnits] = useState(15);
  const [freeUnits, setFreeUnits] = useState(15);
  const [futureBasketOrder, setFutureBasketOrder] = useState(true);
  const [requestedFromEmployees, setRequestedFromEmployees] = useState(false);
  const [clusterId, setClusterId] = useState(state.clusters[0]?.cluster_id || 'CLU-HW-01');

  // Assign Asset to User Form State
  const [assignAssetId, setAssignAssetId] = useState(state.assets[0]?.asset_id || 'AST-MBP-16');
  const [assignUserId, setAssignUserId] = useState(
    state.users.find((u) => u.status !== 'Offboarded')?.user_id || 'USR-1004'
  );

  const activeUsers = state.users.filter((u) => u.status !== 'Offboarded');

  const resetForm = () => {
    setEditingId(null);
    setAssetId(`AST-${Math.floor(100 + Math.random() * 900)}`);
    setAssetName('');
    setDescription('');
    setTotalUnits(10);
    setFreeUnits(10);
    setFutureBasketOrder(false);
    setRequestedFromEmployees(false);
  };

  const handleEditClick = (asset: Asset) => {
    setEditingId(asset.asset_id);
    setAssetId(asset.asset_id);
    setAssetName(asset.asset_name);
    setDescription(asset.description);
    setTotalUnits(asset.total_available_units);
    setFreeUnits(asset.free_units);
    setFutureBasketOrder(asset.FutureBasketOrder);
    setRequestedFromEmployees(asset.requested_from_employees);
    setClusterId(asset.cluster_id);
  };

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId.trim() || !assetName.trim()) return;

    const payload: Asset = {
      asset_id: assetId.trim().toUpperCase(),
      asset_name: assetName.trim(),
      description: description.trim(),
      total_available_units: Number(totalUnits),
      free_units: Math.min(Number(totalUnits), Number(freeUnits)),
      FutureBasketOrder: futureBasketOrder,
      requested_from_employees: requestedFromEmployees,
      cluster_id: clusterId,
    };

    if (editingId) {
      updateAsset(payload);
    } else {
      createAsset(payload);
    }
    resetForm();
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    assignAssetToUser(assignAssetId, assignUserId);
  };

  return (
    <div className="space-y-6">
      {/* Asset CRUD Form + Quick Assign to User */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveAsset}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                UC-12: Asset CRUD Operations
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? `Edit Asset (${editingId})` : 'Add New Asset Group'}
              </h3>
            </div>
            <Boxes className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">asset_id *</label>
              <input
                required
                disabled={Boolean(editingId)}
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs disabled:bg-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">asset_name *</label>
              <input
                required
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="e.g. ThinkPad X1 Carbon Gen 12"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700">description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">total_available_units</label>
              <input
                type="number"
                min={0}
                value={totalUnits}
                onChange={(e) => setTotalUnits(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">free_units</label>
              <input
                type="number"
                min={0}
                max={totalUnits}
                value={freeUnits}
                onChange={(e) => setFreeUnits(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Default Resolver Cluster</label>
              <select
                value={clusterId}
                onChange={(e) => setClusterId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                {state.clusters.map((c) => (
                  <option key={c.cluster_id} value={c.cluster_id}>
                    {c.cluster_id} — {c.cluster_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={futureBasketOrder}
                onChange={(e) => setFutureBasketOrder(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              FutureBasketOrder (boolean)
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={requestedFromEmployees}
                onChange={(e) => setRequestedFromEmployees(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              requested_from_employees (boolean)
            </label>
          </div>

          <div className="flex items-center justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {editingId ? 'Save Asset Changes' : 'Create Asset'}
            </button>
          </div>
        </form>

        {/* Assign Asset to Employee Form */}
        <form
          onSubmit={handleAssignSubmit}
          className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                  User-Asset Mapping
                </span>
                <h3 className="text-base font-bold text-slate-900">Assign Asset to User</h3>
              </div>
              <UserPlus className="h-5 w-5 text-slate-400" />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Select Asset</label>
                <select
                  value={assignAssetId}
                  onChange={(e) => setAssignAssetId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  {state.assets.map((a) => (
                    <option key={a.asset_id} value={a.asset_id}>
                      {a.asset_name} ({a.free_units} free)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Target user_id</label>
                <select
                  value={assignUserId}
                  onChange={(e) => setAssignUserId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  {activeUsers.map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.FullName} ({u.user_id})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Assign Unit (Decrements free_units)
          </button>
        </form>
      </div>

      {/* Table 1: Asset Catalog / Group Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-3">
          <h3 className="text-base font-bold text-slate-900">
            Table 1: Asset Details & Group Inventory ({state.assets.length})
          </h3>
          <p className="text-xs text-slate-500">
            Master asset pool showing total units, free units, boolean order/request flags, and linked cluster.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">asset_id</th>
                <th className="pb-2.5 pr-3 font-semibold">asset_name & description</th>
                <th className="pb-2.5 pr-3 font-semibold">total_available_units</th>
                <th className="pb-2.5 pr-3 font-semibold">free_units</th>
                <th className="pb-2.5 pr-3 font-semibold">FutureBasketOrder</th>
                <th className="pb-2.5 pr-3 font-semibold">requested_from_employees</th>
                <th className="pb-2.5 pr-3 font-semibold">Cluster</th>
                <th className="pb-2.5 text-right font-semibold">CRUD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.assets.map((asset) => (
                <tr key={asset.asset_id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-3 font-mono font-semibold text-indigo-700">
                    {asset.asset_id}
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-slate-900">{asset.asset_name}</p>
                    <p className="text-slate-500">{asset.description}</p>
                  </td>
                  <td className="py-3 pr-3 font-semibold tabular-nums">
                    {asset.total_available_units}
                  </td>
                  <td className="py-3 pr-3 font-semibold tabular-nums text-emerald-700">
                    {asset.free_units}
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                        asset.FutureBasketOrder
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {String(asset.FutureBasketOrder)}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                        asset.requested_from_employees
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {String(asset.requested_from_employees)}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-700">
                    {asset.cluster_id}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEditClick(asset)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                        title="Edit asset"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAsset(asset.asset_id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete asset"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 2: User-Asset Assignment Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-3">
          <h3 className="text-base font-bold text-slate-900">
            Table 2: Assets Linked with Users ({state.assetAssignments.length})
          </h3>
          <p className="text-xs text-slate-500">
            Tracks every asset unit assigned to or requested by a user_id. Offboarding (UC-06) automatically returns Assigned rows.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-3 font-semibold">assignment_id</th>
                <th className="pb-2.5 pr-3 font-semibold">asset_id & Name</th>
                <th className="pb-2.5 pr-3 font-semibold">user_id & Employee</th>
                <th className="pb-2.5 pr-3 font-semibold">Assigned Date</th>
                <th className="pb-2.5 pr-3 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.assetAssignments.map((asg) => {
                const asset = state.assets.find((a) => a.asset_id === asg.asset_id);
                const user = state.users.find((u) => u.user_id === asg.user_id);
                return (
                  <tr key={asg.assignment_id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-3 font-mono text-slate-600">{asg.assignment_id}</td>
                    <td className="py-2.5 pr-3">
                      <span className="font-mono font-semibold text-slate-800">{asg.asset_id}</span>
                      <span className="ml-1.5 text-slate-500">{asset?.asset_name}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium text-slate-900">
                        {user?.FullName || asg.user_id}
                      </span>
                      <span className="ml-1.5 font-mono text-[11px] text-slate-400">
                        ({asg.user_id})
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-slate-600">{asg.assigned_at}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={asg.status} />
                    </td>
                    <td className="py-2.5 text-right">
                      {asg.status === 'Assigned' ? (
                        <button
                          type="button"
                          onClick={() => returnAssetAssignment(asg.assignment_id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Return to Pool
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
                      )}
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
