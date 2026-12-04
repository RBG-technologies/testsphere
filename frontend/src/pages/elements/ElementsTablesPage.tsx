import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Edit3, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '../../api/client';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

interface RowItem {
  id: number;
  name: string;
  department: string;
  salary: number;
  status: string;
  projects: string[];
}

const INITIAL_ROWS: RowItem[] = [
  { id: 1, name: 'Aarav Sharma', department: 'QA Automation', salary: 1250000, status: 'Active', projects: ['E-commerce', 'Banking'] },
  { id: 2, name: 'Priya Nair', department: 'Platform QA', salary: 1450000, status: 'Active', projects: ['API Suite', 'Travel'] },
  { id: 3, name: 'Rohan Deshmukh', department: 'Engineering', salary: 1850000, status: 'Active', projects: ['Core API'] },
  { id: 4, name: 'Ananya Iyer', department: 'QA Automation', salary: 1120000, status: 'On Leave', projects: ['Healthcare'] },
  { id: 5, name: 'Siddharth Verma', department: 'DevOps', salary: 1620000, status: 'Active', projects: ['CI/CD'] },
  { id: 6, name: 'Meera Krishnan', department: 'Performance QA', salary: 1380000, status: 'Active', projects: ['Load Lab'] },
  { id: 7, name: 'Arjun Kulkarni', department: 'Security QA', salary: 1540000, status: 'Active', projects: ['Auth Audit'] },
];

export const ElementsTablesPage: React.FC = () => {
  const [rows, setRows] = useState<RowItem[]>(INITIAL_ROWS);
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editSalary, setEditSalary] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [asyncLoading, setAsyncLoading] = useState(false);
  const pageSize = 4;

  const handleReset = () => {
    setRows(INITIAL_ROWS);
    setSearch('');
    setSortAsc(true);
    setPage(1);
    setSelectedIds([]);
    setEditingId(null);
    setExpandedId(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter((r) => !q || r.name.toLowerCase().includes(q) || r.department.toLowerCase().includes(q));
    return [...list].sort((a, b) => (sortAsc ? a.salary - b.salary : b.salary - a.salary));
  }, [rows, search, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleAddDynamicRow = () => {
    const nextId = Math.max(0, ...rows.map((r) => r.id)) + 1;
    setRows((prev) => [
      { id: nextId, name: `Dynamic Tester ${nextId}`, department: 'QA Automation', salary: 950000 + nextId * 10000, status: 'Active', projects: ['Dynamic Lab'] },
      ...prev,
    ]);
    setPage(1);
  };

  const handleLoadAsync = () => {
    setAsyncLoading(true);
    setTimeout(() => {
      setRows((prev) => [
        ...prev,
        { id: Date.now() % 10000, name: 'Async Record (API)', department: 'Cloud QA', salary: 1720000, status: 'Active', projects: ['Playwright Cloud'] },
      ]);
      setAsyncLoading(false);
    }, 800);
  };

  return (
    <ElementPracticeShell
      slug="elements-tables"
      title="Tables & Data Grids Playground"
      description="Practice static, dynamic, searchable, sortable, paginated, inline-editable, checkbox-selectable, nested, and async-loaded tables."
      instructions={[
        'Filter rows using Search, click Salary header to toggle sorting, and paginate across pages.',
        'Click Edit on any row to modify salary inline and save.',
        'Expand a row to inspect nested project table records.',
      ]}
      expectedBehavior="Sorting, searching, pagination, checkboxes, inline edits, nested rows, and async appends all update deterministically."
      onReset={handleReset}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search employee or department..."
            data-testid="table-search"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm w-64"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddDynamicRow}
              data-testid="table-add-row"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Dynamic Row
            </button>
            <button
              type="button"
              onClick={handleLoadAsync}
              disabled={asyncLoading}
              data-testid="table-load-async"
              className="rounded-lg border border-indigo-600 px-3 py-2 text-xs font-semibold text-indigo-600"
            >
              {asyncLoading ? 'Loading...' : 'Load Async Record'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" data-testid="playground-table">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-3">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={paged.length > 0 && paged.every((r) => selectedIds.includes(r.id))}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? paged.map((r) => r.id) : [])
                    }
                    data-testid="table-select-all"
                  />
                </th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Department</th>
                <th className="py-2 pr-4">
                  <button
                    type="button"
                    onClick={() => setSortAsc((s) => !s)}
                    data-testid="table-sort-salary"
                    className="inline-flex items-center gap-1 font-semibold hover:text-indigo-600"
                  >
                    Salary (INR) <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((r) => (
                <React.Fragment key={r.id}>
                  <tr data-testid={`table-row-${r.id}`}>
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(r.id)}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(r.id) ? prev.filter((x) => x !== r.id) : [...prev, r.id]
                          )
                        }
                        data-testid={`table-cb-${r.id}`}
                      />
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{r.name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{r.department}</td>
                    <td className="py-2.5 pr-4 font-mono">
                      {editingId === r.id ? (
                        <div className="flex gap-1">
                          <input
                            type="number"
                            value={editSalary}
                            onChange={(e) => setEditSalary(e.target.value)}
                            data-testid={`table-edit-salary-${r.id}`}
                            className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, salary: Number(editSalary) || x.salary } : x)));
                              setEditingId(null);
                            }}
                            data-testid={`table-save-${r.id}`}
                            className="rounded bg-emerald-600 px-2 py-1 text-xs text-white"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        formatINR(r.salary)
                      )}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">{r.status}</span>
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                        data-testid={`table-expand-${r.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        {expandedId === r.id ? 'Hide Nested' : 'Nested'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(r.id);
                          setEditSalary(String(r.salary));
                        }}
                        aria-label={`Edit ${r.name}`}
                        data-testid={`table-edit-${r.id}`}
                        className="text-slate-500 hover:text-indigo-600 inline-flex"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                        aria-label={`Delete ${r.name}`}
                        data-testid={`table-delete-${r.id}`}
                        className="text-slate-400 hover:text-red-600 inline-flex"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                  {expandedId === r.id && (
                    <tr className="bg-slate-50">
                      <td colSpan={6} className="p-3">
                        <table className="w-full text-xs border border-slate-200 bg-white" data-testid={`nested-table-${r.id}`}>
                          <thead>
                            <tr className="bg-slate-100 text-slate-600">
                              <th className="p-2 text-left">Assigned Project</th>
                              <th className="p-2 text-left">Owner</th>
                            </tr>
                          </thead>
                          <tbody>
                            {r.projects.map((p) => (
                              <tr key={p} className="border-t border-slate-100">
                                <td className="p-2 font-medium">{p}</td>
                                <td className="p-2">{r.name}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
          <span>Selected Rows: <strong data-testid="table-selected-count">{selectedIds.length}</strong> | Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} data-testid="table-prev" className="rounded border px-3 py-1 disabled:opacity-50">Prev</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} data-testid="table-next" className="rounded border px-3 py-1 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

