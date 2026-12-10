import { useState } from 'react';
import { PLANS, PLATFORMS } from '../data/sampleData';
import type { Tenant } from '../types';

interface MainScreenProps {
  tenants: Tenant[];
  onRegisterTenant: (newTenant: Tenant) => void;
  onGoToAdmin: () => void;
}

export function MainScreen({ tenants, onRegisterTenant, onGoToAdmin }: MainScreenProps) {
  // UC-01 states
  const [selectedPlatform, setSelectedPlatform] = useState(PLATFORMS[0]);
  const [selectedPlanName, setSelectedPlanName] = useState('Basic Plan');

  // UC-02 states
  const [companyName, setCompanyName] = useState('');
  const [username, setUsername] = useState('');
  const [domain, setDomain] = useState('');
  const [billingPref, setBillingPref] = useState('Monthly - Razorpay Card/UPI');

  // UC-03 states
  const [paymentMessage, setPaymentMessage] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const filteredPlans = PLANS.filter((p) => p.platform === selectedPlatform);

  function handlePlatformChange(platform: string) {
    setSelectedPlatform(platform);
    const firstPlan = PLANS.find((p) => p.platform === platform);
    if (firstPlan) setSelectedPlanName(firstPlan.name);
  }

  function handleCheckout(isSuccess: boolean) {
    setPaymentMessage('');
    setPaymentError('');

    if (!companyName.trim() || !username.trim() || !domain.trim()) {
      setPaymentError('Please fill Company Name, Username, and Domain first.');
      return;
    }

    if (!isSuccess) {
      setPaymentError('Razorpay Error: Payment failed. Please try again.');
      return;
    }

    const schemaName = 'schema_' + companyName.trim().toLowerCase().replace(/\s+/g, '_');
    const invoiceId = 'INV-' + Math.floor(100 + Math.random() * 900);

    const newTenant: Tenant = {
      id: 'T-' + (tenants.length + 1),
      company_name: companyName.trim(),
      db_schema: schemaName,
      username: username.trim(),
      domain: domain.trim(),
      billing_preference: billingPref,
      plan_name: selectedPlanName,
      payment_status: 'Paid',
      invoice_status: invoiceId + ' sent via SFTP & Email',
    };

    onRegisterTenant(newTenant);
    setPaymentMessage(
      `Payment Success! Created DB schema "${schemaName}" and forwarded ${invoiceId} to ${domain} via SFTP/Email.`
    );
    setCompanyName('');
    setUsername('');
    setDomain('');
  }

  return (
    <div>
      {/* UC-01: Browse Subscription Plans */}
      <div className="card">
        <h2>UC-01: Select SaaS Platform & Subscription Plan</h2>
        <div className="form-group" style={{ maxWidth: '320px' }}>
          <label>Select SaaS Platform</label>
          <select value={selectedPlatform} onChange={(e) => handlePlatformChange(e.target.value)}>
            {PLATFORMS.map((plat) => (
              <option key={plat} value={plat}>
                {plat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid-2">
          {filteredPlans.map((plan) => (
            <div
              key={plan.id}
              className={`plan-card ${selectedPlanName === plan.name ? 'selected' : ''}`}
            >
              <h3>{plan.name}</h3>
              <p>
                <strong>{plan.price}</strong>
              </p>
              <ul>
                {plan.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <button
                type="button"
                className={`btn ${selectedPlanName === plan.name ? 'btn-primary' : ''}`}
                onClick={() => setSelectedPlanName(plan.name)}
              >
                {selectedPlanName === plan.name ? 'Selected' : 'Choose Plan'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* UC-02 & UC-03: Register Company & Razorpay Checkout */}
      <div className="grid-2">
        <div className="card">
          <h2>UC-02 & UC-03: Register Company & Checkout</h2>
          <p>
            Selected Plan: <strong>{selectedPlanName}</strong> ({selectedPlatform})
          </p>

          <div className="form-group">
            <label>Company Name</label>
            <input
              className="input"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Star Tech"
            />
          </div>

          <div className="form-group">
            <label>Admin Username</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. rahul_admin"
            />
          </div>

          <div className="form-group">
            <label>Organisation Domain</label>
            <input
              className="input"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. startech.com"
            />
          </div>

          <div className="form-group">
            <label>Billing Preference</label>
            <select value={billingPref} onChange={(e) => setBillingPref(e.target.value)}>
              <option value="Monthly - Razorpay Card/UPI">Monthly - Razorpay Card/UPI</option>
              <option value="Annual - Razorpay NetBanking">Annual - Razorpay NetBanking</option>
            </select>
          </div>

          {paymentError && <div className="error-box">{paymentError}</div>}
          {paymentMessage && <div className="notice">{paymentMessage}</div>}

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => handleCheckout(true)}
            >
              Pay with Razorpay (Success)
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleCheckout(false)}
            >
              Simulate Payment Error
            </button>
          </div>
        </div>

        {/* System Admin Details Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>System Admin: Company & DB Schemas</h3>
            <button type="button" className="btn btn-primary" onClick={onGoToAdmin}>
              Open Tenant Admin →
            </button>
          </div>

          <div className="table-wrap" style={{ marginTop: '12px' }}>
            <table>
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>DB Schema</th>
                  <th>Domain</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id}>
                    <td>{t.company_name}</td>
                    <td>{t.db_schema}</td>
                    <td>{t.domain}</td>
                    <td>{t.invoice_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
