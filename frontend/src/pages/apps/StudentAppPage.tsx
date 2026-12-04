import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Plus, Trash2 } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface StudentRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

export const StudentAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [batch, setBatch] = useState(`${targetEnv}-Batch-A`);
  const [marks, setMarks] = useState('85');
  const [docName, setDocName] = useState('id_proof.pdf');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ records: StudentRecord[] }>('/playground/apps/students');
      setRecords(res.records || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load students.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    setBatch(`${targetEnv}-Batch-A`);
    void loadData();
  }, [loadData, targetEnv]);

  const courses = records.filter((r) => r.recordType === 'course');
  const students = records
    .filter((r) => r.recordType === 'student')
    .filter((s) => !search.trim() || s.title.toLowerCase().includes(search.toLowerCase()));

  const computeGrade = (m: number) => (m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B' : 'C');

  const enrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Student name and email required.', 'error');
      return;
    }
    const m = Math.min(100, Math.max(0, Number(marks || 0)));
    try {
      await apiRequest('/playground/apps/students', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'student',
          title: `${name.trim()} (${targetEnv})`,
          status: 'Enrolled',
          data: {
            rollNo: `STU-${targetEnv}-${Math.floor(100 + Math.random() * 899)}`,
            fullName: name.trim(),
            email: email.trim(),
            course: courses[0]?.title || 'Playwright TypeScript Mastery',
            batch,
            attendancePct: 90,
            marks: m,
            grade: computeGrade(m),
            documentName: docName || 'transcript.pdf',
          },
        }),
      });
      setName('');
      setEmail('');
      showToast('Student enrolled cleanly.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Enrollment failed.', 'error');
    }
  };

  const bumpMarks = async (s: StudentRecord, delta: number) => {
    const nextMarks = Math.min(100, Math.max(0, Number(s.data.marks || 0) + delta));
    try {
      await apiRequest(`/playground/apps/students/${s.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          data: { marks: nextMarks, grade: computeGrade(nextMarks) },
        }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update marks.', 'error');
    }
  };

  const deleteStudent = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/students/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800">
            Campus Portal • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Student Management System</h1>
        </div>
        <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
          All Apps
        </Link>
      </div>

      {courses.map((c) => (
        <div key={c.id} className="flex items-center justify-between rounded-xl border border-purple-200 bg-purple-50 p-4">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-6 w-6 text-purple-700" />
            <div>
              <p className="text-sm font-bold text-slate-900">{c.data.name}</p>
              <p className="text-xs text-slate-600">
                Code: {c.data.code} • Instructor: {c.data.instructor} • Batch: {c.data.batch}
              </p>
            </div>
          </div>
          <span className="text-sm font-bold text-purple-900">Fee: {formatINR(c.data.feeINR)}</span>
        </div>
      ))}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Enrolled Students ({students.length})</h2>
            <input
              type="text"
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="stu-search"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table data-testid="stu-table" className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Roll No</th>
                  <th className="py-2">Student</th>
                  <th className="py-2">Batch</th>
                  <th className="py-2">Marks / Grade</th>
                  <th className="py-2">Document</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2 font-mono">{s.data.rollNo}</td>
                    <td className="py-2">
                      <p className="font-semibold text-slate-900">{s.data.fullName}</p>
                      <p className="text-slate-500">{s.data.email}</p>
                    </td>
                    <td className="py-2">{s.data.batch}</td>
                    <td className="py-2">
                      <span className="font-bold">{s.data.marks}</span> ({s.data.grade})
                      <button
                        type="button"
                        data-testid={`stu-bump-marks-${s.id}`}
                        onClick={() => bumpMarks(s, 5)}
                        className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold hover:bg-slate-200"
                      >
                        +5
                      </button>
                    </td>
                    <td className="py-2 text-slate-500">{s.data.documentName}</td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        data-testid={`stu-delete-${s.id}`}
                        onClick={() => deleteStudent(s.id)}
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

        <form onSubmit={enrollStudent} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Enroll Student</h2>
          <input
            type="text"
            placeholder="Student Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            data-testid="stu-add-name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-testid="stu-add-email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Batch"
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            data-testid="stu-add-batch"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="number"
            min={0}
            max={100}
            placeholder="Exam Marks (0-100)"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            data-testid="stu-add-marks"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="file"
            data-testid="stu-doc-upload"
            onChange={(e) => setDocName(e.target.files?.[0]?.name || 'document.pdf')}
            className="block w-full text-xs text-slate-600"
          />
          <button
            type="submit"
            data-testid="stu-add-submit"
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Enroll Student
          </button>
        </form>
      </div>
    </div>
  );
};

