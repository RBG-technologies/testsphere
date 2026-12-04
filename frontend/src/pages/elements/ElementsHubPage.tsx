import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, CheckCircle2, Search } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface PlaygroundModule {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  route: string;
  difficulty: string;
}

export const ElementsHubPage: React.FC = () => {
  const { user, targetEnv } = useApp();
  const [modules, setModules] = useState<PlaygroundModule[]>([]);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');

  useEffect(() => {
    apiRequest<{ modules: PlaygroundModule[] }>('/playground/modules', { skipAuthRedirect: true })
      .then((res) => setModules(res.modules.filter((m) => m.category === 'Elements Playground')))
      .catch(() => undefined);

    if (user) {
      apiRequest<{ completedElementSlugs: string[] }>('/playground/progress', { skipAuthRedirect: true })
        .then((res) => setCompletedSlugs(res.completedElementSlugs))
        .catch(() => undefined);
    }
  }, [targetEnv, user]);

  const filtered = modules.filter((m) => {
    if (difficulty !== 'ALL' && m.difficulty !== difficulty) return false;
    if (search.trim() && !`${m.title} ${m.description}`.toLowerCase().includes(search.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Boxes className="h-6 w-6 text-indigo-600" />
            Elements Testing Playground
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Dedicated interactive pages for every HTML element and Playwright interaction pattern ({targetEnv} environment).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter elements..."
              data-testid="elements-search"
              className="rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            data-testid="elements-difficulty-filter"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          No element modules match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="elements-grid">
          {filtered.map((m) => {
            const done = completedSlugs.includes(m.slug);
            return (
              <Link
                key={m.slug}
                to={m.route}
                data-testid={`element-card-${m.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        m.difficulty === 'Beginner'
                          ? 'bg-emerald-50 text-emerald-700'
                          : m.difficulty === 'Intermediate'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      {m.difficulty}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Practiced
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-indigo-600">{m.title}</h2>
                  <p className="mt-1.5 text-sm text-slate-600">{m.description}</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-indigo-600">Open Practice Lab &rarr;</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
