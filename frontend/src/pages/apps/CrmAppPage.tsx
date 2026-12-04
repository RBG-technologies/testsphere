import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface CrmRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

const LEAD_STAGES = ['New', 'Qualified', 'Proposal', 'Won'];

export const CrmAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<CrmRecord[]>([]);
  const [search, setSearch] = useState('');

  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [city, setCity] = useState('Bengaluru');

  const [leadTitle, setLeadTitle] = useState('');
  const [leadCompany, setLeadCompany] = useState('Apex Retail Pvt Ltd');
  const [leadValue, setLeadValue] = useState('250000');
  const [followUp, setFollowUp] = useState('2026-12-28');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ records: CrmRecord[] }>('/playground/apps/crm');
      setRecords(res.records || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load CRM data.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const customers = records
    .filter((r) => r.recordType === 'customer')
    .filter((c) => !search.trim() || c.title.toLowerCase().includes(search.toLowerCase()));
  const leads = records
    .filter((r) => r.recordType === 'lead')
    .filter((l) => !search.trim() || l.title.toLowerCase().includes(search.toLowerCase()));

  const addCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim()) return;
    try {
      await apiRequest('/playground/apps/crm', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'customer',
          title: company.trim(),
          status: 'Active',
          data: {
            company: company.trim(),
            contactName: contactName.trim(),
            city,
            email: `contact@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.example`,
            phone: '+91 98450 44001',
            tier: 'Growth',
          },
        }),
      });
      setCompany('');
      setContactName('');
      showToast('CRM Customer created.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create customer.', 'error');
    }
  };

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadTitle.trim()) return;
    try {
      await apiRequest('/playground/apps/crm', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'lead',
          title: `${leadTitle.trim()} — ${leadCompany}`,
          status: 'New',
          data: {
            title: leadTitle.trim(),
            company: leadCompany,
            owner: 'QA Sales Rep',
            valueINR: Number(leadValue || 100000),
            stage: 'New',
            nextFollowUp: followUp,
            notes: `Created in ${targetEnv}`,
          },
        }),
      });
      setLeadTitle('');
      showToast('Lead added to pipeline.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to add lead.', 'error');
    }
  };

  const moveStage = async (lead: CrmRecord, nextStage: string) => {
    try {
      await apiRequest(`/playground/apps/crm/${lead.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStage, data: { stage: nextStage } }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update stage.', 'error');
    }
  };

  const deleteRecord = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/crm/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            B2B Pipeline • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">CRM Application</h1>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search customers & leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="crm-search"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
            All Apps
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-emerald-600" /> Customers ({customers.length})
          </h2>
          <form onSubmit={addCustomer} className="grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              data-testid="crm-cust-company"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Contact Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              data-testid="crm-cust-contact"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <div className="flex gap-1">
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                data-testid="crm-cust-add"
                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
          <ul data-testid="crm-cust-list" className="divide-y divide-slate-100 text-xs">
            {customers.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-bold text-slate-900">{c.data.company}</p>
                  <p className="text-slate-500">
                    {c.data.contactName} • {c.data.city} ({c.data.tier})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRecord(c.id)}
                  className="rounded p-1 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Leads Pipeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Lead Pipeline & Follow-ups ({leads.length})</h2>
          <form onSubmit={addLead} className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Deal Title"
              value={leadTitle}
              onChange={(e) => setLeadTitle(e.target.value)}
              data-testid="crm-lead-title"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Account Name"
              value={leadCompany}
              onChange={(e) => setLeadCompany(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              placeholder="Deal Value (INR)"
              value={leadValue}
              onChange={(e) => setLeadValue(e.target.value)}
              data-testid="crm-lead-value"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <div className="flex gap-1">
              <input
                type="date"
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
              />
              <button
                type="submit"
                data-testid="crm-lead-add"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Add Lead
              </button>
            </div>
          </form>

          <ul data-testid="crm-lead-list" className="divide-y divide-slate-100 text-xs">
            {leads.map((l) => (
              <li key={l.id} className="space-y-1.5 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{l.title}</span>
                  <span className="font-bold text-emerald-700">{formatINR(l.data.valueINR)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500">Follow-up: {l.data.nextFollowUp}</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={l.status}
                      data-testid={`crm-lead-stage-${l.id}`}
                      onChange={(e) => moveStage(l, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold"
                    >
                      {LEAD_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteRecord(l.id)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

