import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard, Modal } from '../components/UIPrimitives';

export default function FinancePage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [txFilter, setTxFilter] = useState('all'); // all | expense | income

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [envModalOpen, setEnvModalOpen] = useState(false);
  const [txForm, setTxForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    entity: '',
    subtitle: '',
    category: 'Essential Foundation',
    vaultSource: 'Treasury Operating',
    type: 'expense',
    amount: '',
  });
  const [envForm, setEnvForm] = useState({ name: '', description: '', limit: 1000, spent: 0 });

  const loadFinance = useCallback(async () => {
    try {
      const res = await apiRequest('/finance/overview');
      setData(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance, refreshTick]);

  const handleAddTx = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/finance/transactions', {
        method: 'POST',
        body: JSON.stringify({ ...txForm, amount: Number(txForm.amount) }),
      });
      showToast('Transaction recorded in ledger.');
      setTxModalOpen(false);
      setTxForm({
        date: new Date().toISOString().slice(0, 10),
        entity: '',
        subtitle: '',
        category: data?.envelopes?.[0]?.name || 'Essential Foundation',
        vaultSource: 'Treasury Operating',
        type: 'expense',
        amount: '',
      });
      loadFinance();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTx = async (id) => {
    try {
      await apiRequest(`/finance/transactions/${id}`, { method: 'DELETE' });
      showToast('Transaction removed.');
      loadFinance();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddEnvelope = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/finance/envelopes', {
        method: 'POST',
        body: JSON.stringify({ ...envForm, limit: Number(envForm.limit), spent: Number(envForm.spent) }),
      });
      showToast('Allocation envelope created.');
      setEnvModalOpen(false);
      setEnvForm({ name: '', description: '', limit: 1000, spent: 0 });
      loadFinance();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const summary = data?.summary || {
    netWorth: 0,
    monthlyInflow: 0,
    monthlyOutflow: 0,
    budgetCap: 8000,
    runwayMonths: 0,
    savingsRate: 0,
  };
  const envelopes = data?.envelopes || [];
  const transactions = (data?.transactions || []).filter((t) => txFilter === 'all' || t.type === txFilter);
  const outflowPct = summary.budgetCap > 0 ? Math.min(100, Math.round((summary.monthlyOutflow / summary.budgetCap) * 100)) : 0;

  return (
    <div className="w-full px-margin-mobile md:px-gutter-lg py-space-lg flex flex-col gap-space-xl max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant font-semibold">
              Capital Stewardship
            </span>
            <span className="text-outline-variant">/</span>
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-container font-semibold">
              Monetary Equilibrium
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Intentional Wealth &amp; Allocation
          </h1>
          <p className="font-meta-italic text-meta-italic text-on-surface-variant">
            Calibrating mindful liquidity, steady compounding, and regenerative runway reserves.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEnvModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-primary font-label-md text-label-md hover:bg-surface-container transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">balance</span>
            <span>Add Envelope</span>
          </button>
          <button
            type="button"
            onClick={() => setTxModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm hover:bg-primary-container transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Log Transaction</span>
          </button>
        </div>
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        <GlassCard className="p-space-lg flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Net Worth Reserve
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-semibold">
              +3.4%
            </span>
          </div>
          <div>
            <div className="font-headline-lg text-headline-lg text-primary font-medium">
              ${summary.netWorth.toLocaleString()}
            </div>
            <div className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">
              Across intentional vaults
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: '78%' }} />
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Monthly Inflow
            </span>
            <span className="material-symbols-outlined text-[20px] text-primary">south_west</span>
          </div>
          <div>
            <div className="font-headline-lg text-headline-lg text-primary font-medium">
              ${summary.monthlyInflow.toLocaleString()}
            </div>
            <div className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">
              Retainers &amp; royalties reconciled
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary-container h-full rounded-full" style={{ width: '92%' }} />
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Mindful Outflow
            </span>
            <span className="px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant font-medium">
              {outflowPct}% utilized
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-headline-lg text-headline-lg text-primary font-medium">
                ${summary.monthlyOutflow.toLocaleString()}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                / ${summary.budgetCap.toLocaleString()} cap
              </span>
            </div>
            <div className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">
              ${Math.max(0, summary.budgetCap - summary.monthlyOutflow).toLocaleString()} quiet buffer left
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: `${outflowPct}%` }} />
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Runway Horizon
            </span>
            <span className="material-symbols-outlined text-[18px] text-primary">verified</span>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-headline-lg text-headline-lg text-primary font-medium">{summary.runwayMonths}</span>
              <span className="font-headline-sm text-headline-sm text-on-surface-variant">Months</span>
            </div>
            <div className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">
              Savings velocity: {summary.savingsRate}%
            </div>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: '100%' }} />
          </div>
        </GlassCard>
      </div>

      {/* Middle Split: Allocation Envelopes & Runway Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <GlassCard className="lg:col-span-5 p-space-lg flex flex-col gap-space-md justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Allocation Envelopes</h2>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                Strict bounds for deliberate living
              </span>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              {envelopes.length} Active
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {envelopes.map((env) => {
              const pct = env.limit > 0 ? Math.min(100, Math.round((env.spent / env.limit) * 100)) : 0;
              const over = env.spent > env.limit;
              return (
                <div
                  key={env._id}
                  className={`flex flex-col gap-1.5 p-2.5 rounded-lg ${
                    over ? 'bg-error-container/35' : 'hover:bg-surface-container/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${over ? 'bg-tertiary-container' : 'bg-primary'}`} />
                      <span className="font-label-md text-label-md text-primary">{env.name}</span>
                    </div>
                    <div className="font-body-sm text-body-sm">
                      <span className={`font-semibold ${over ? 'text-tertiary' : 'text-primary'}`}>
                        ${Number(env.spent).toLocaleString()}
                      </span>
                      <span className={over ? 'text-tertiary' : 'text-on-surface-variant'}>
                        {' '}
                        / ${Number(env.limit).toLocaleString()} {over ? '(Surpassed)' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${over ? 'bg-tertiary-container' : 'bg-primary'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {env.description && (
                    <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">
                      {env.description}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-7 p-space-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Runway Projection &amp; Growth</h2>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                Compounding trajectory based on {summary.savingsRate}% savings velocity
              </span>
            </div>
            <div className="flex items-center gap-3 font-label-sm text-label-sm">
              <span className="flex items-center gap-1.5 text-primary">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Reserve Trajectory
              </span>
              <span className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" /> Baseline
              </span>
            </div>
          </div>

          <div className="w-full py-2">
            <svg className="w-full h-56 overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 220">
              <defs>
                <linearGradient id="reserveGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#244a38" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#244a38" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[30, 80, 130, 180].map((y) => (
                <line key={y} stroke="#c1c8c2" strokeDasharray="3 3" strokeOpacity="0.4" x1="30" x2="680" y1={y} y2={y} />
              ))}
              <path d="M 40 168 Q 200 165 360 160 T 670 155" fill="none" stroke="#c1c8c2" strokeDasharray="4 4" strokeWidth="2" />
              <path
                d="M 40 145 C 150 135, 230 118, 360 95 C 480 75, 570 50, 670 34 L 670 195 L 40 195 Z"
                fill="url(#reserveGrad)"
              />
              <path
                d="M 40 145 C 150 135, 230 118, 360 95 C 480 75, 570 50, 670 34"
                fill="none"
                stroke="#244a38"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
              {[
                [40, 145],
                [200, 126],
                [360, 95],
                [520, 64],
                [670, 34],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r={idx === 4 ? 5 : 4} fill={idx === 4 ? '#244a38' : '#fff8f0'} stroke="#244a38" strokeWidth="2" />
              ))}
            </svg>
            <div className="flex justify-between px-4 pt-1 font-label-sm text-label-sm text-on-surface-variant">
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep</span>
              <span>Oct (Now)</span>
              <span>Nov (Proj.)</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-surface-container/60">
              <span className="font-label-sm text-label-sm text-on-surface-variant block">Monthly Burn</span>
              <span className="font-headline-sm text-headline-sm text-primary">
                ${summary.monthlyOutflow.toLocaleString()}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container/60">
              <span className="font-label-sm text-label-sm text-on-surface-variant block">Retention Velocity</span>
              <span className="font-headline-sm text-headline-sm text-primary">+{summary.savingsRate}%</span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container/60">
              <span className="font-label-sm text-label-sm text-on-surface-variant block">Net Surplus</span>
              <span className="font-headline-sm text-headline-sm text-primary">
                ${(summary.monthlyInflow - summary.monthlyOutflow).toLocaleString()}
              </span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Recent Transactions Ledger */}
      <GlassCard className="p-space-lg flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-headline-sm text-primary">Recent Transactions Ledger</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
              Audited Daily
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: 'All Types' },
              { id: 'expense', label: 'Expenditures' },
              { id: 'income', label: 'Yield & Inflows' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTxFilter(f.id)}
                className={`px-3 py-1 rounded-lg font-label-sm text-label-sm transition-colors ${
                  txFilter === f.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface-variant hover:text-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-40 rounded-lg bg-surface-container animate-pulse" />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-2.5 px-4 rounded-l-lg">Date</th>
                  <th className="py-2.5 px-4">Entity / Source</th>
                  <th className="py-2.5 px-4">Intent Category</th>
                  <th className="py-2.5 px-4">Vault Source</th>
                  <th className="py-2.5 px-4 text-right">Value</th>
                  <th className="py-2.5 px-4 rounded-r-lg text-right">Action</th>
                </tr>
              </thead>
              <tbody className="font-body-sm text-body-sm">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-surface-container/30 transition-colors border-b border-outline-variant/15">
                    <td className="py-3 px-4 text-on-surface-variant font-medium whitespace-nowrap">{tx.date}</td>
                    <td className="py-3 px-4">
                      <div className="font-label-md text-label-md text-primary font-semibold">{tx.entity}</div>
                      {tx.subtitle && (
                        <div className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">{tx.subtitle}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ${
                          tx.type === 'income'
                            ? 'bg-primary-fixed text-primary font-semibold'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">{tx.vaultSource}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span
                        className={`font-headline-sm text-headline-sm font-medium ${
                          tx.type === 'income' ? 'text-primary' : 'text-tertiary'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteTx(tx._id)}
                        className="p-1 text-on-surface-variant hover:text-tertiary"
                        title="Delete transaction"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Log Transaction Modal */}
      <Modal open={txModalOpen} onClose={() => setTxModalOpen(false)} title="Log Transaction">
        <form onSubmit={handleAddTx} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Type</label>
              <select
                value={txForm.type}
                onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="expense">Expenditure</option>
                <option value="income">Revenue Inflow</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={txForm.amount}
                onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Entity / Merchant</label>
            <input
              required
              value={txForm.entity}
              onChange={(e) => setTxForm({ ...txForm, entity: e.target.value })}
              placeholder="e.g., Studio Retainer or Bookshop"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Envelope / Category</label>
              <select
                value={txForm.category}
                onChange={(e) => setTxForm({ ...txForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                {envelopes.map((e) => (
                  <option key={e._id} value={e.name}>
                    {e.name}
                  </option>
                ))}
                <option value="Revenue Inflow">Revenue Inflow</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Date</label>
              <input
                type="date"
                value={txForm.date}
                onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Notes</label>
            <input
              value={txForm.subtitle}
              onChange={(e) => setTxForm({ ...txForm, subtitle: e.target.value })}
              placeholder="Optional memo..."
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTxModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md">
              Save Transaction
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Envelope Modal */}
      <Modal open={envModalOpen} onClose={() => setEnvModalOpen(false)} title="Create Allocation Envelope">
        <form onSubmit={handleAddEnvelope} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Envelope Name</label>
            <input
              required
              value={envForm.name}
              onChange={(e) => setEnvForm({ ...envForm, name: e.target.value })}
              placeholder="e.g., Learning & Books"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Monthly Limit ($)</label>
            <input
              type="number"
              required
              value={envForm.limit}
              onChange={(e) => setEnvForm({ ...envForm, limit: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Description</label>
            <input
              value={envForm.description}
              onChange={(e) => setEnvForm({ ...envForm, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEnvModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md">
              Create Envelope
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
