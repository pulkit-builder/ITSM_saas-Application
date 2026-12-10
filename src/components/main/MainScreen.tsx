import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CreditCard,
  Database,
  FileCheck2,
  Globe,
  Lock,
  Mail,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSaas } from '../../context/SaasContext';
import { SAAS_PLATFORMS, SUBSCRIPTION_PLANS } from '../../data/seedData';
import type { BillingPreferences } from '../../types/saas';
import { StatusBadge } from '../shared/Badges';

interface MainScreenProps {
  onGoToAdmin: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({ onGoToAdmin }) => {
  const { state, registerTenantAndCheckout } = useSaas();

  // UC-01 states
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>('plat_unified_enterprise');
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Annual'>('Annual');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan_uni_growth');

  // UC-02 states
  const [companyName, setCompanyName] = useState('NovaTech Systems');
  const [adminUsername, setAdminUsername] = useState('kiran.ops');
  const [orgDomain, setOrgDomain] = useState('novatech.io');
  const [billingEmail, setBillingEmail] = useState('ap-invoices@novatech.io');
  const [sftpHost, setSftpHost] = useState('sftp://billing.novatech.io/invoices');
  const [gstNumber, setGstNumber] = useState('27AABCN8821K1Z9');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay UPI / Card' | 'Corporate NetBanking'>(
    'Razorpay UPI / Card'
  );

  // UC-03 Checkout Modal state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    tenant_schema: string;
    invoice_id: string;
    razorpay_id: string;
  } | null>(null);

  const visiblePlans = SUBSCRIPTION_PLANS.filter((p) => p.platformId === selectedPlatformId);
  const activePlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) || visiblePlans[1] || visiblePlans[0];
  const activePlatform =
    SAAS_PLATFORMS.find((pl) => pl.id === selectedPlatformId) || SAAS_PLATFORMS[0];

  const previewSchema = `tenant_${
    companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'company'
  }`;

  const handleSelectPlatform = (platId: string) => {
    setSelectedPlatformId(platId);
    const matching = SUBSCRIPTION_PLANS.filter((p) => p.platformId === platId);
    if (matching[1]) {
      setSelectedPlanId(matching[1].id);
    } else if (matching[0]) {
      setSelectedPlanId(matching[0].id);
    }
  };

  const handleOpenCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);
    setCheckoutSuccess(null);
    setCheckoutOpen(true);
  };

  const handleSimulatePayment = (outcome: 'Paid' | 'Failed') => {
    const razorpayId = `pay_Rzp${Math.random().toString(36).slice(2, 10)}`;
    const prefs: BillingPreferences = {
      cycle: billingCycle,
      currency,
      billingEmail,
      sftpHost,
      gstNumber,
      paymentMethod,
    };

    const res = registerTenantAndCheckout({
      company_name: companyName.trim(),
      admin_username: adminUsername.trim(),
      organisation_domain: orgDomain.trim(),
      platform_id: selectedPlatformId,
      plan_id: activePlan.id,
      billing_preferences: prefs,
      payment_status: outcome,
      razorpay_payment_id: razorpayId,
    });

    if (!res.ok) {
      setPaymentError(
        `Razorpay Error (BAD_REQUEST_ERROR / GATEWAY_TIMEOUT): Authorization declined for ${companyName}. Retry payment or switch payment method.`
      );
      return;
    }

    setPaymentError(null);
    setCheckoutSuccess({
      tenant_schema: res.tenant_schema,
      invoice_id: res.invoice_id,
      razorpay_id: razorpayId,
    });
  };

  const priceDisplay = (plan: (typeof SUBSCRIPTION_PLANS)[number]) => {
    const inr = billingCycle === 'Monthly' ? plan.monthlyPriceInr : Math.round(plan.annualPriceInr / 12);
    if (currency === 'USD') {
      const usd = Math.round(inr / 84);
      return `$${usd.toLocaleString()}/mo`;
    }
    return `₹${inr.toLocaleString('en-IN')}/mo`;
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              UC-01 • UC-02 • UC-03 — SaaS Storefront & Automated Tenant Provisioning
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Select Your SaaS Platform, Provision an Isolated Schema & Go Live
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Choose the operational suite tailored to your organization, register your tenant domain and billing
              preferences, and complete Razorpay checkout with automated SFTP & email invoice forwarding.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
            <div className="flex items-center gap-2 text-indigo-200">
              <Database className="h-4 w-4" />
              <span>Active Provisioned Tenants: {state.tenants.length}</span>
            </div>
            <button
              onClick={onGoToAdmin}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
            >
              Open Active Tenant Admin
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* UC-01: Platform Selection & Subscription Cards */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              UC-01: Browse Subscription Plans & Feature Tiers
            </span>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              1. Select Your SaaS Platform
            </h2>
          </div>

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
            {(['Monthly', 'Annual'] as const).map((cycle) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setBillingCycle(cycle)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  billingCycle === cycle
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cycle} {cycle === 'Annual' && <span className="ml-1 opacity-80">(Save ~17%)</span>}
              </button>
            ))}
          </div>
        </div>

        {/* SaaS Platform Selector */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAAS_PLATFORMS.map((plat) => {
            const active = plat.id === selectedPlatformId;
            return (
              <button
                key={plat.id}
                type="button"
                onClick={() => handleSelectPlatform(plat.id)}
                className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">{plat.name}</h3>
                    {active && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-indigo-700">{plat.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{plat.description}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {plat.modules.map((m) => (
                    <span
                      key={m}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Subscription Plan Cards with Unordered List Features */}
        <div>
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            2. Compare Plans for {activePlatform.name}
          </h2>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {visiblePlans.map((plan) => {
              const isSelected = plan.id === activePlan.id;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition ${
                    isSelected
                      ? 'border-indigo-600 shadow-md ring-2 ring-indigo-600/15'
                      : 'border-slate-200 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        {plan.tier} Tier
                      </span>
                      {plan.badge && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{plan.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{plan.description}</p>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tabular-nums text-slate-900">
                        {priceDisplay(plan)}
                      </span>
                      <span className="text-xs text-slate-500">• {plan.maxSeats}</span>
                    </div>

                    <div className="my-5 border-t border-slate-100" />

                    {/* Unordered list of features as requested in UC-01 */}
                    <ul className="list-disc space-y-2.5 pl-4 text-xs leading-relaxed text-slate-700 marker:text-indigo-600">
                      {plan.features.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-4 w-4" />
                        Selected for Provisioning
                      </>
                    ) : (
                      'Choose Plan'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* UC-02 & UC-03: Registration, Tenant Schema Provisioning & Razorpay Checkout */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Registration Form */}
        <form
          onSubmit={handleOpenCheckout}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7"
        >
          <div>
            <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              UC-02: Register Company Account & Tenant Provisioning
            </span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Company Onboarding & Billing Preferences
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Stores company details in System Admin table and provisions a dedicated isolated DB schema.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Company Name *</label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. NovaTech Systems"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Admin Username *</label>
              <input
                required
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                placeholder="e.g. kiran.ops"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Organisation Domain *</label>
              <div className="relative mt-1">
                <Globe className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  value={orgDomain}
                  onChange={(e) => setOrgDomain(e.target.value)}
                  placeholder="novatech.io"
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Auto-Provisioned DB Schema</label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 font-mono text-xs font-semibold text-indigo-800">
                <Database className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{previewSchema}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Billing Email (Invoice Target) *</label>
              <input
                required
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">SFTP Invoice Endpoint *</label>
              <input
                required
                value={sftpHost}
                onChange={(e) => setSftpHost(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Currency & Payment Mode</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as 'Razorpay UPI / Card' | 'Corporate NetBanking')
                  }
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Razorpay UPI / Card">Razorpay UPI / Card</option>
                  <option value="Corporate NetBanking">Corporate NetBanking</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">GST / Tax Identifier</label>
              <input
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs">
              <p className="font-semibold text-slate-900">
                Selected Plan: {activePlan.name} ({billingCycle})
              </p>
              <p className="text-slate-500">
                {activePlatform.name} • {priceDisplay(activePlan)}
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <CreditCard className="h-4 w-4" />
              Proceed to Razorpay Checkout (UC-03)
            </button>
          </div>
        </form>

        {/* System Admin Details Table (Company Name & Dedicated DB Schema) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                  System Admin Registry
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  Provisioned Company Schemas
                </h3>
              </div>
              <Server className="h-5 w-5 text-slate-400" />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 font-semibold">company_name</th>
                    <th className="pb-2 font-semibold">DB Schema</th>
                    <th className="pb-2 font-semibold">Domain</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.tenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 pr-2 font-semibold text-slate-900">{t.company_name}</td>
                      <td className="py-2.5 pr-2 font-mono text-[11px] text-indigo-700">
                        {t.tenant_schema}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-600">{t.organisation_domain}</td>
                      <td className="py-2.5">
                        <StatusBadge status={t.payment_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
            <p className="font-semibold">UC-03 Invoice & SFTP Architecture Note</p>
            <p className="mt-1 leading-relaxed text-amber-800">
              Upon Razorpay payment verification, the system generates the invoice (either via internal PDF
              generator or third-party Invoice API) and dispatches it to the tenant&apos;s SFTP host and billing
              email automatically.
            </p>
          </div>
        </div>
      </section>

      {/* UC-03 Razorpay Checkout Simulator Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 font-bold text-white">
                  R
                </div>
                <div>
                  <p className="text-sm font-semibold">Razorpay Checkout Gateway</p>
                  <p className="text-[11px] text-slate-300">
                    {companyName} • {activePlan.name} ({billingCycle})
                  </p>
                </div>
              </div>
              <Lock className="h-4 w-4 text-emerald-400" />
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Target DB Schema:</span>
                  <span className="font-mono font-semibold text-indigo-700">{previewSchema}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-slate-500">Payment Mode:</span>
                  <span className="font-medium text-slate-900">{paymentMethod}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-slate-500">SFTP Invoice Destination:</span>
                  <span className="font-mono text-[11px] text-slate-700">{sftpHost}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                  <span>Payable Now:</span>
                  <span className="tabular-nums">{priceDisplay(activePlan)}</span>
                </div>
              </div>

              {paymentError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-semibold">Payment Gateway Error</p>
                    <p className="mt-0.5">{paymentError}</p>
                  </div>
                </div>
              )}

              {checkoutSuccess ? (
                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <FileCheck2 className="h-5 w-5 text-emerald-600" />
                    <h4 className="text-sm font-bold">Payment Verified & Tenant Provisioned!</h4>
                  </div>
                  <div className="space-y-1 text-xs text-emerald-900">
                    <p>
                      <strong>Razorpay Payment ID:</strong>{' '}
                      <span className="font-mono">{checkoutSuccess.razorpay_id}</span>
                    </p>
                    <p>
                      <strong>DB Schema Created:</strong>{' '}
                      <span className="font-mono">{checkoutSuccess.tenant_schema}</span>
                    </p>
                    <p>
                      <strong>Generated Invoice:</strong>{' '}
                      <span className="font-mono">{checkoutSuccess.invoice_id}</span>
                    </p>
                    <p className="flex items-center gap-1 pt-1">
                      <Mail className="h-3.5 w-3.5" />
                      Forwarded to <span className="font-mono">{sftpHost}</span> & {billingEmail}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutOpen(false);
                        onGoToAdmin();
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Launch Tenant Admin Workspace
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleSimulatePayment('Paid')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Simulate Payment Success
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulatePayment('Failed')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Simulate Payment Error
                  </button>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
