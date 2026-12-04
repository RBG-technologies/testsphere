import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, Lock, Plus, ShieldCheck, Trash2, Unlock } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface BankRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
  createdAt?: string;
}

export const BankingAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<BankRecord[]>([]);
  const [maxTransfer, setMaxTransfer] = useState(50000);
  const [loading, setLoading] = useState(true);

  // Simulated PIN Gate (client practice flow, demo PIN 1234 displayed as instruction)
  const [pinInput, setPinInput] = useState('1234');
  const [unlocked, setUnlocked] = useState(true);

  // Add Beneficiary Form
  const [benName, setBenName] = useState('');
  const [benAcc, setBenAcc] = useState('');
  const [benBank, setBenBank] = useState('HDFC Bank');
  const [benIfsc, setBenIfsc] = useState('HDFC0000240');

  // Transfer Form
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('1500');
  const [remarks, setRemarks] = useState('QA Test Transfer');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Transaction filter
  const [txnFilter, setTxnFilter] = useState('ALL');
  const [statementOpen, setStatementOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        records: BankRecord[];
        rules: { bankingMaxTransferINR: number };
      }>('/playground/apps/banking');
      setRecords(res.records || []);
      setMaxTransfer(res.rules?.bankingMaxTransferINR || 50000);
      const firstBen = (res.records || []).find((r) => r.recordType === 'beneficiary');
      if (firstBen && !recipient) setRecipient(firstBen.title);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load banking data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [recipient, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const account = records.find((r) => r.recordType === 'account');
  const beneficiaries = records.filter((r) => r.recordType === 'beneficiary');
  const transactions = records
    .filter((r) => r.recordType === 'transaction')
    .filter((r) => txnFilter === 'ALL' || (r.data?.type || 'Debit') === txnFilter);

  const handleAddBeneficiary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!benName.trim() || !benAcc.trim()) {
      showToast('Beneficiary name and account number are required.', 'error');
      return;
    }
    try {
      await apiRequest('/playground/apps/banking', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'beneficiary',
          title: `${benName.trim()} (${benBank})`,
          status: 'Verified',
          data: {
            name: benName.trim(),
            accountNumber: benAcc.trim(),
            bank: benBank.trim(),
            ifsc: benIfsc.trim().toUpperCase(),
          },
        }),
      });
      setBenName('');
      setBenAcc('');
      showToast('Beneficiary added.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not add beneficiary.', 'error');
    }
  };

  const handleDeleteBeneficiary = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/banking/${id}`, { method: 'DELETE' });
      showToast('Beneficiary removed.', 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete beneficiary.', 'error');
    }
  };

  const handleTransferConfirm = async () => {
    try {
      await apiRequest('/playground/apps/banking', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'transaction',
          title: `Transfer to ${recipient || 'External Beneficiary'}`,
          status: 'Completed',
          data: {
            ref: `TXN-${targetEnv}-${Date.now().toString().slice(-5)}`,
            type: 'Debit',
            amount: Number(amount),
            counterparty: recipient || 'External Beneficiary',
            remarks: remarks || 'Simulated Transfer',
          },
        }),
      });
      setConfirmOpen(false);
      showToast(`Transferred ${formatINR(Number(amount))} successfully!`, 'success');
      await loadData();
    } catch (err) {
      setConfirmOpen(false);
      showToast(err instanceof ApiError ? err.message : 'Transfer failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
            Simulated Banking Sandbox • {targetEnv} Max Transfer: {formatINR(maxTransfer)}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">RBG NetBanking Practice App</h1>
          <p className="mt-1 text-xs text-slate-600">
            Educational banking simulator with fictional balances & accounts only. No real funds are processed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="bank-toggle-lock"
            onClick={() => setUnlocked((u) => !u)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            {unlocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            {unlocked ? 'Lock Session' : 'Unlock'}
          </button>
          <button
            type="button"
            data-testid="bank-mini-statement-btn"
            onClick={() => setStatementOpen((s) => !s)}
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
          >
            {statementOpen ? 'Hide Mini Statement' : 'View Mini Statement'}
          </button>
          <Link
            to="/apps"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            All Apps
          </Link>
        </div>
      </div>

      {!unlocked ? (
        <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-8 w-8 text-brand-600" />
          <h2 className="mt-2 text-lg font-bold text-slate-900">Simulated PIN Verification</h2>
          <p className="mt-1 text-xs text-slate-500">Enter practice PIN `1234` to unlock portal.</p>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            data-testid="bank-pin-input"
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-center tracking-widest"
          />
          <button
            type="button"
            data-testid="bank-pin-submit"
            onClick={() => {
              if (pinInput === '1234') {
                setUnlocked(true);
              } else {
                showToast('Invalid practice PIN. Use 1234.', 'error');
              }
            }}
            className="mt-3 w-full rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Verify & Unlock
          </button>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading {targetEnv} account ledger...
        </div>
      ) : (
        <>
          {/* Account Summary */}
          {account && (
            <div className="grid gap-4 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 to-indigo-50 p-6 md:grid-cols-4">
              <div>
                <p className="text-xs font-semibold uppercase text-brand-700">Account Number</p>
                <p data-testid="bank-acc-number" className="mt-1 font-mono text-base font-bold text-slate-900">
                  {account.data.accountNumber}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-brand-700">Holder / Branch</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{account.data.holderName}</p>
                <p className="text-xs text-slate-600">
                  {account.data.branch} • IFSC {account.data.ifsc}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-brand-700">{targetEnv} Transfer Limit</p>
                <p data-testid="bank-transfer-limit" className="mt-1 text-base font-bold text-slate-900">
                  {formatINR(maxTransfer)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-brand-700">Available Balance</p>
                <p data-testid="bank-balance" className="mt-1 text-2xl font-extrabold text-emerald-700">
                  {formatINR(account.data.balance)}
                </p>
              </div>
            </div>
          )}

          {statementOpen && (
            <div data-testid="bank-mini-statement" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Mini Statement (Latest 5 Transactions)</h2>
              <div className="mt-3 divide-y divide-slate-200 text-xs">
                {records
                  .filter((r) => r.recordType === 'transaction')
                  .slice(0, 5)
                  .map((txn) => (
                    <div key={txn.id} className="flex items-center justify-between py-2">
                      <span>
                        <strong>{txn.data.ref}</strong> — {txn.title} ({txn.data.type})
                      </span>
                      <span className={txn.data.type === 'Credit' ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>
                        {txn.data.type === 'Credit' ? '+' : '-'}
                        {formatINR(txn.data.amount)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Fund Transfer */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <ArrowRightLeft className="h-4 w-4 text-brand-600" />
                Fund Transfer Simulation
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Select Beneficiary</label>
                  <select
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    data-testid="bank-transfer-recipient"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {beneficiaries.map((b) => (
                      <option key={b.id} value={b.title}>
                        {b.title} ({b.data.accountNumber})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Amount (₹)</label>
                    <input
                      type="number"
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      data-testid="bank-transfer-amount"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Remarks</label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      data-testid="bank-transfer-remarks"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="bank-transfer-submit"
                  onClick={() => setConfirmOpen(true)}
                  className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Review & Transfer {formatINR(Number(amount || 0))}
                </button>
              </div>
            </div>

            {/* Beneficiary CRUD */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Beneficiaries</h2>
              <form onSubmit={handleAddBeneficiary} className="mt-3 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Beneficiary Name"
                  value={benName}
                  onChange={(e) => setBenName(e.target.value)}
                  data-testid="bank-ben-name"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Account No."
                  value={benAcc}
                  onChange={(e) => setBenAcc(e.target.value)}
                  data-testid="bank-ben-acc"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Bank Name"
                  value={benBank}
                  onChange={(e) => setBenBank(e.target.value)}
                  data-testid="bank-ben-bank"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="IFSC"
                    value={benIfsc}
                    onChange={(e) => setBenIfsc(e.target.value)}
                    data-testid="bank-ben-ifsc"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    data-testid="bank-ben-add"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </form>

              <ul data-testid="bank-ben-list" className="mt-4 divide-y divide-slate-200 text-xs">
                {beneficiaries.map((b) => (
                  <li key={b.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-semibold text-slate-900">{b.title}</p>
                      <p className="text-slate-500">
                        A/C {b.data.accountNumber} • {b.data.ifsc}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid={`bank-ben-delete-${b.id}`}
                      onClick={() => handleDeleteBeneficiary(b.id)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                      aria-label={`Delete ${b.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Transaction History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">Transaction History</h2>
              <select
                value={txnFilter}
                onChange={(e) => setTxnFilter(e.target.value)}
                data-testid="bank-txn-filter"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              >
                <option value="ALL">All Types</option>
                <option value="Credit">Credits Only</option>
                <option value="Debit">Debits Only</option>
              </select>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table data-testid="bank-txn-table" className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Ref ID</th>
                    <th className="py-2">Description</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Remarks</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((txn) => (
                    <tr key={txn.id}>
                      <td className="py-2 font-mono text-slate-600">{txn.data.ref}</td>
                      <td className="py-2 font-semibold text-slate-900">{txn.title}</td>
                      <td className="py-2">{txn.data.type}</td>
                      <td className="py-2 text-slate-500">{txn.data.remarks}</td>
                      <td className="py-2 text-right font-bold">
                        {txn.data.type === 'Credit' ? '+' : '-'}
                        {formatINR(txn.data.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="bank-confirm-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Fund Transfer</h3>
            <p className="mt-2 text-xs text-slate-600">
              Send <strong>{formatINR(Number(amount || 0))}</strong> to <strong>{recipient}</strong> in {targetEnv}?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                data-testid="bank-confirm-cancel"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="bank-confirm-proceed"
                onClick={handleTransferConfirm}
                className="rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

