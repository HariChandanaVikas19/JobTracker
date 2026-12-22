import { useMemo } from "react";
import { COLUMNS, STATUS_LABELS } from "../utils/jobStatus";

const BAR_COLORS = {
  Applied: "bg-cyan-500",
  Interview: "bg-amber-500",
  Offer: "bg-blue-500",
  Rejected: "bg-red-500",
};

export default function StatsStrip({ jobs }) {
  const stats = useMemo(() => {
    const counts = Object.fromEntries(COLUMNS.map((c) => [c, 0]));
    jobs.forEach((job) => {
      if (counts[job.status] !== undefined) counts[job.status] += 1;
    });
    const total = jobs.length;
    const responded = total - counts.Applied;
    const rate = total ? Math.round((responded / total) * 100) : 0;
    return { counts, total, rate };
  }, [jobs]);

  if (stats.total === 0) return null;

  return (
    <section aria-label="Application statistics" className="mb-6 grid gap-3 md:grid-cols-[auto_1fr]">
      <div className="grid grid-cols-2 gap-3 md:w-72">
        <div className="flex flex-col justify-center rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Total</p>
          <p className="mt-1 text-3xl font-bold text-blue-700 dark:text-cyan-300">{stats.total}</p>
        </div>
        <div className="flex flex-col justify-center rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Response rate</p>
          <p className="mt-1 text-3xl font-bold text-blue-700 dark:text-cyan-300">{stats.rate}%</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">By stage</p>
        <ul className="space-y-2">
          {COLUMNS.map((column) => {
            const count = stats.counts[column];
            const pct = (count / stats.total) * 100;
            return (
              <li key={column} className="flex items-center gap-3 text-sm">
                <span className="w-40 shrink-0 truncate text-gray-700 dark:text-slate-300">{STATUS_LABELS[column]}</span>
                <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <span className={`block h-full rounded-full transition-all ${BAR_COLORS[column]}`} style={{ width: `${pct}%` }} />
                </span>
                <span className="w-6 text-right font-semibold text-gray-800 dark:text-slate-100">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}