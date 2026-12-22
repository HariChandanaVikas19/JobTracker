import { STATUS_LABELS, STATUS_STYLES, formatDate } from "../utils/jobStatus";

const HistoryTimeline = ({ history }) => {
  if (!history || history.length === 0) return null;
  return (
    <div className="mt-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Timeline</p>
      <p className="flex flex-wrap items-center gap-x-1 text-xs text-gray-600 dark:text-slate-300">
        {history.map((entry, i) => (
          <span key={`${entry.status}-${entry.date}-${i}`}>
            {i > 0 && <span className="mr-1 text-gray-400">→</span>}
            {STATUS_LABELS[entry.status] || entry.status}{" "}
            <span className="text-gray-400">{formatDate(entry.date)}</span>
          </span>
        ))}
      </p>
    </div>
  );
};

export default function JobCard({ job, onEdit, onDelete }) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-gray-900 dark:text-slate-100">{job.company}</h2>
          <p className="truncate text-sm text-gray-600 dark:text-slate-300">{job.role}</p>
        </div>
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onEdit(job)}
            aria-label={`Edit ${job.company} application`}
            title="Edit"
            className="flex h-7 w-7 items-center justify-center rounded-full text-sm text-gray-400 transition hover:bg-cyan-50 hover:text-blue-700 dark:hover:bg-slate-700 dark:hover:text-cyan-300"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={() => onDelete(job._id)}
            aria-label={`Delete ${job.company} application`}
            title="Delete"
            className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-slate-700 dark:hover:text-red-400"
          >
            &times;
          </button>
        </div>
      </div>

      <div className="mt-3">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[job.status] || "bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200"}`}>
          {STATUS_LABELS[job.status] || job.status}
        </span>
      </div>

      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-gray-500 dark:text-slate-400">Location</dt>
          <dd className="min-w-0 break-words text-gray-800 dark:text-slate-100"><span>📍</span> {job.location || "—"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-gray-500 dark:text-slate-400">Package</dt>
          <dd className="min-w-0 break-words text-gray-800 dark:text-slate-100"><span>💰</span> {job.package || "—"}</dd>
        </div>
      </dl>

      <HistoryTimeline history={job.history} />

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Skills</p>
        {!job.skills || job.skills.length === 0 ? (
          <p className="text-sm text-gray-400">No skills added</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-cyan-900/50 dark:text-cyan-200">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}