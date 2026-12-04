import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface HrRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

export const HrAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<HrRecord[]>([]);
  const [autoApproveLeave, setAutoApproveLeave] = useState(false);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDept, setEmpDept] = useState('Quality Engineering');
  const [empRole, setEmpRole] = useState('QA Engineer');
  const [empSalary, setEmpSalary] = useState('1200000');

  const [leaveEmp, setLeaveEmp] = useState('Ananya Iyer');
  const [leaveType, setLeaveType] = useState('Earned Leave');
  const [leaveReason, setLeaveReason] = useState('Personal travel');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{
        records: HrRecord[];
        rules: { hrAutoApproveLeave: boolean };
      }>('/playground/apps/hr');
      setRecords(res.records || []);
      setAutoApproveLeave(Boolean(res.rules?.hrAutoApproveLeave));
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load HR data.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const departments = records.filter((r) => r.recordType === 'department');
  const employees = records
    .filter((r) => r.recordType === 'employee')
    .filter((r) => {
      const q = search.trim().toLowerCase();
      const matchText =
        !q ||
        r.title.toLowerCase().includes(q) ||
        String(r.data.role || '').toLowerCase().includes(q) ||
        String(r.data.empCode || '').toLowerCase().includes(q);
      const matchDept = deptFilter === 'ALL' || r.data.department === deptFilter;
      return matchText && matchDept;
    });
  const leaves = records.filter((r) => r.recordType === 'leave');

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empEmail.trim()) {
      showToast('Employee name and email are required.', 'error');
      return;
    }
    try {
      await apiRequest('/playground/apps/hr', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'employee',
          title: `${empName.trim()} (${targetEnv})`,
          status: 'Active',
          data: {
            empCode: `EMP-${targetEnv}-${Math.floor(200 + Math.random() * 799)}`,
            fullName: empName.trim(),
            email: empEmail.trim(),
            department: empDept,
            role: empRole.trim(),
            salaryINR: Number(empSalary || 1000000),
            attendance: 'Present',
          },
        }),
      });
      setEmpName('');
      setEmpEmail('');
      showToast('Employee onboarded.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to add employee.', 'error');
    }
  };

  const toggleAttendance = async (emp: HrRecord) => {
    const order = ['Present', 'WFH', 'Absent'];
    const current = emp.data.attendance || 'Present';
    const next = order[(order.indexOf(current) + 1) % order.length];
    try {
      await apiRequest(`/playground/apps/hr/${emp.id}`, {
        method: 'PUT',
        body: JSON.stringify({ data: { attendance: next } }),
      });
      showToast(`${emp.data.fullName} marked ${next}`, 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update attendance.', 'error');
    }
  };

  const removeEmployee = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/hr/${id}`, { method: 'DELETE' });
      showToast('Employee removed.', 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete employee.', 'error');
    }
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/playground/apps/hr', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'leave',
          title: `${leaveType} — ${leaveEmp}`,
          status: 'Pending',
          data: {
            employeeName: leaveEmp,
            leaveType,
            fromDate: '2026-12-20',
            toDate: '2026-12-21',
            reason: leaveReason,
          },
        }),
      });
      showToast(
        autoApproveLeave ? 'DEV Rule: Leave automatically approved!' : 'Leave application submitted as Pending.',
        'success'
      );
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to submit leave.', 'error');
    }
  };

  const updateLeaveStatus = async (leaveId: number, nextStatus: 'Approved' | 'Rejected') => {
    try {
      await apiRequest(`/playground/apps/hr/${leaveId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update leave.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
            {targetEnv} HR Rule: Auto-Approve Leave = {autoApproveLeave ? 'ENABLED (DEV)' : 'MANUAL APPROVAL'}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">HR Management System</h1>
        </div>
        <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
          All Apps
        </Link>
      </div>

      {/* Departments */}
      <div className="grid gap-4 md:grid-cols-2">
        {departments.map((dept) => (
          <div key={dept.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-bold text-slate-900">{dept.title}</p>
            <p className="text-xs text-slate-500">
              Head: {dept.data.head} • Annual Budget: {formatINR(dept.data.budgetINR)}
            </p>
          </div>
        ))}
      </div>

      {/* Employee Directory & Add */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Employee Directory ({employees.length})</h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="hr-search"
                  className="rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                data-testid="hr-dept-filter"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Depts</option>
                <option value="Quality Engineering">Quality Engineering</option>
                <option value="Platform Engineering">Platform Engineering</option>
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table data-testid="hr-employee-table" className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Code</th>
                  <th className="py-2">Name & Email</th>
                  <th className="py-2">Dept / Role</th>
                  <th className="py-2">CTC (INR)</th>
                  <th className="py-2">Attendance</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="py-2 font-mono">{emp.data.empCode}</td>
                    <td className="py-2">
                      <p className="font-semibold text-slate-900">{emp.data.fullName}</p>
                      <p className="text-slate-500">{emp.data.email}</p>
                    </td>
                    <td className="py-2">
                      <p>{emp.data.department}</p>
                      <p className="text-slate-500">{emp.data.role}</p>
                    </td>
                    <td className="py-2 font-semibold">{formatINR(emp.data.salaryINR)}</td>
                    <td className="py-2">
                      <button
                        type="button"
                        data-testid={`hr-attendance-${emp.id}`}
                        onClick={() => toggleAttendance(emp)}
                        className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800 hover:bg-emerald-200"
                      >
                        {emp.data.attendance || 'Present'}
                      </button>
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        data-testid={`hr-delete-${emp.id}`}
                        onClick={() => removeEmployee(emp.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Employee */}
        <form onSubmit={addEmployee} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Add New Employee</h2>
          <input
            type="text"
            placeholder="Full Name"
            value={empName}
            onChange={(e) => setEmpName(e.target.value)}
            data-testid="hr-add-name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={empEmail}
            onChange={(e) => setEmpEmail(e.target.value)}
            data-testid="hr-add-email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={empDept}
            onChange={(e) => setEmpDept(e.target.value)}
            data-testid="hr-add-dept"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="Quality Engineering">Quality Engineering</option>
            <option value="Platform Engineering">Platform Engineering</option>
          </select>
          <input
            type="text"
            placeholder="Role Title"
            value={empRole}
            onChange={(e) => setEmpRole(e.target.value)}
            data-testid="hr-add-role"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Annual CTC (INR)"
            value={empSalary}
            onChange={(e) => setEmpSalary(e.target.value)}
            data-testid="hr-add-salary"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            data-testid="hr-add-submit"
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Employee
          </button>
        </form>
      </div>

      {/* Leave Workflow */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submitLeave} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Apply for Leave</h2>
          <input
            type="text"
            value={leaveEmp}
            onChange={(e) => setLeaveEmp(e.target.value)}
            data-testid="hr-leave-emp"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            data-testid="hr-leave-type"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="Earned Leave">Earned Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Casual Leave">Casual Leave</option>
          </select>
          <input
            type="text"
            value={leaveReason}
            onChange={(e) => setLeaveReason(e.target.value)}
            data-testid="hr-leave-reason"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            data-testid="hr-leave-submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Submit Leave Request
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Leave Requests & Approval</h2>
          <ul data-testid="hr-leave-list" className="mt-3 divide-y divide-slate-200 text-xs">
            {leaves.map((lv) => (
              <li key={lv.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold text-slate-900">{lv.title}</p>
                  <p className="text-slate-500">
                    {lv.data.fromDate} to {lv.data.toDate} • Status:{' '}
                    <strong data-testid={`hr-leave-status-${lv.id}`}>{lv.status}</strong>
                  </p>
                </div>
                {lv.status === 'Pending' && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      data-testid={`hr-leave-approve-${lv.id}`}
                      onClick={() => updateLeaveStatus(lv.id, 'Approved')}
                      className="rounded bg-emerald-600 p-1.5 text-white"
                      title="Approve"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      data-testid={`hr-leave-reject-${lv.id}`}
                      onClick={() => updateLeaveStatus(lv.id, 'Rejected')}
                      className="rounded bg-rose-600 p-1.5 text-white"
                      title="Reject"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

