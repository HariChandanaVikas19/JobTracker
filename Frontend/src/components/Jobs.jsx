import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BaseURL from "../Axios/AxiosInstance";
import { useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import SearchBar from "./SearchBar";
import { useDebounce } from "../Hooks/useDebounce";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import toast from "react-hot-toast";
import StatsStrip from "./StatsStrip";
import JobCard from "./JobCard";
import EditJobModal from "./EditJobModal";
import { COLUMNS, COLUMN_BORDERS, EMPTY_COLUMN, STATUS_LABELS } from "../utils/jobStatus";

// how many cards a column shows before "Show more"
const PAGE_SIZE = 5;

const arrange = (list, layout) => {
  const byId = new Map(list.map((job) => [job._id, job]));
  const placed = new Set(Object.values(layout).flat());
  const rest = list.filter((job) => !placed.has(job._id));
  const moved = Object.entries(layout).flatMap(([status, ids]) =>
    ids.filter((id) => byId.has(id)).map((id) => ({ ...byId.get(id), status })),
  );
  return [...rest, ...moved];
};

const Jobs = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingJob, setEditingJob] = useState(null);
  const [limits, setLimits] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const jobsRef = useRef([]);
  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    let ignore = false;
    const fetchJobs = async () => {
      if (!localStorage.getItem("userToken")) {
        navigate("/login");
        return;
      }
      try {
        const res = await BaseURL.get("/api/jobs", {
          params: {
            search: debouncedSearch.trim() || undefined,
            status: statusFilter || undefined,
          },
        });
        if (ignore) return;
        setJobs(Array.isArray(res.data) ? res.data : (res.data.jobs ?? []));
        setError("");
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 401) {
          dispatch(logout());
          navigate("/login");
        } else {
          setError(err.response?.data?.message || "Could not load jobs");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchJobs();
    return () => {
      ignore = true;
    };
  }, [navigate, dispatch, debouncedSearch, statusFilter]);

  const term = debouncedSearch.trim().toLowerCase();
  const visibleJobs = jobs.filter((job) => {
    const matchesSearch =
      !term ||
      (job.company || "").toLowerCase().includes(term) ||
      (job.role || "").toLowerCase().includes(term);
    const matchesStatus = !statusFilter || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // with a search or filter on, columns show only some cards, so the
  // positions on screen would not match the saved order
  const dragLocked = Boolean(statusFilter) || Boolean(term);
  const filtering = dragLocked;

  const removeJob = async (id) => {
    try {
      await BaseURL.delete(`/api/jobs/${id}`);
      setJobs((prev) => prev.filter((job) => job._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the job");
    }
  };

  // called by the edit form after the server saved the changes
  const handleSaved = (updated) => {
    setJobs((prev) => {
      const old = prev.find((j) => j._id === updated._id);
      // status changed: the server puts the card at the bottom of its new column
      if (old && old.status !== updated.status) {
        return [...prev.filter((j) => j._id !== updated._id), updated];
      }
      return prev.map((j) => (j._id === updated._id ? updated : j));
    });
    setEditingJob(null);
    toast.success("Application updated");
  };

  const closeEditor = useCallback(() => setEditingJob(null), []);

  const showMore = (column) =>
    setLimits((prev) => ({ ...prev, [column]: (prev[column] ?? PAGE_SIZE) + PAGE_SIZE }));
  const showLess = (column) =>
    setLimits((prev) => ({ ...prev, [column]: PAGE_SIZE }));

  const saveLayout = useCallback(async (layout) => {
    const before = jobsRef.current;
    setJobs(arrange(before, layout));
    try {
      const res = await BaseURL.patch("/api/jobs/reorder", { columns: layout });
      const fresh = new Map(res.data.map((job) => [job._id, job]));
      setJobs((prev) => prev.map((job) => fresh.get(job._id) ?? job));
      setError("");
      return true;
    } catch (err) {
      setJobs(before);
      setError(err.response?.data?.message || "Could not move the job");
      return false;
    }
  }, []);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const job = jobs.find((j) => j._id === draggableId);
    if (!job) return;

    const from = source.droppableId;
    const to = destination.droppableId;

    const lists = {};
    COLUMNS.forEach((c) => {
      lists[c] = jobs.filter((j) => j.status === c).map((j) => j._id);
    });

    const previousLayout = { [from]: [...lists[from]], [to]: [...lists[to]] };

    lists[from].splice(source.index, 1);
    lists[to].splice(destination.index, 0, draggableId);
    const nextLayout = { [from]: lists[from], [to]: lists[to] };

    const saved = await saveLayout(nextLayout);
    if (!saved) return;

    const message =
      from === to
        ? `Reordered "${job.company}"`
        : `Moved "${job.company}" to ${STATUS_LABELS[to]}`;

    toast(
      (t) => (
        <span className="flex items-center gap-3 text-sm">
          {message}
          <button
            type="button"
            onClick={async () => {
              toast.dismiss(t.id);
              const undone = await saveLayout(previousLayout);
              if (undone) toast.success("Move undone");
            }}
            className="rounded-md bg-cyan-600 px-2 py-1 text-xs font-semibold text-white hover:bg-blue-600"
          >
            Undo
          </button>
        </span>
      ),
      { duration: 6000 },
    );
  };

  return (
    <div className="app-page px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-blue-700 dark:text-cyan-300 sm:text-2xl lg:text-3xl">
              My job applications
            </h1>
            {!loading && (
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                {visibleJobs.length} {visibleJobs.length === 1 ? "application" : "applications"}
              </p>
            )}
          </div>

          <Link
            to="/add-job-form"
            className="app-action inline-flex items-center justify-center rounded-lg bg-cyan-600 px-5 py-2.5 text-center text-sm font-bold text-white shadow transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-cyan-300"
          >
            + Add job
          </Link>
        </div>

        {/* Stats use ALL jobs, so they hide while a search/filter is on */}
        {!loading && !filtering && <StatsStrip jobs={jobs} />}

        <div className="mb-6 flex w-full flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="auth-input rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:w-56"
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {dragLocked && (
          <p className="mb-4 text-xs text-gray-500 dark:text-slate-400">
            Drag and drop is paused while a search or status filter is on. Clear it to move cards.
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-gray-500 dark:text-slate-400">Loading...</p>
        ) : visibleJobs.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-white px-4 py-16 text-center dark:border-slate-600 dark:bg-slate-800">
            {filtering ? (
              <>
                <p className="text-base font-medium text-gray-700 dark:text-slate-200">No matching applications</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">Try a different search or status.</p>
              </>
            ) : (
              <>
                <p className="text-base font-medium text-gray-700 dark:text-slate-200">No applications yet</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">Click "Add job" to track your first one.</p>
              </>
            )}
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {COLUMNS.map((column) => {
                const columnJobs = visibleJobs.filter((j) => j.status === column);
                const limit = limits[column] ?? PAGE_SIZE;
                const shown = columnJobs.slice(0, limit);
                const hiddenCount = columnJobs.length - shown.length;
                const empty = EMPTY_COLUMN[column];

                return (
                  <Droppable droppableId={column} key={column}>
                    {(dropProvided, dropSnapshot) => (
                      <div
                        ref={dropProvided.innerRef}
                        {...dropProvided.droppableProps}
                        className={`job-column min-h-[200px] rounded-xl border-t-4 p-3 transition-colors ${
                          COLUMN_BORDERS[column]
                        } ${
                          dropSnapshot.isDraggingOver
                            ? "bg-cyan-50 dark:bg-cyan-950/40"
                            : "bg-slate-100 dark:bg-slate-800/60"
                        }`}
                      >
                        <h3 className="mb-3 flex items-center justify-between text-sm font-semibold text-gray-700 dark:text-slate-200">
                          {STATUS_LABELS[column]}
                          <span className="rounded-full bg-white px-2 text-xs text-gray-600 dark:bg-slate-700 dark:text-slate-200">
                            {columnJobs.length}
                          </span>
                        </h3>

                        {columnJobs.length === 0 && !dropSnapshot.isDraggingOver && (
                          <div className="rounded-xl border-2 border-dashed border-slate-300 px-3 py-8 text-center dark:border-slate-600">
                            <p className="text-2xl" aria-hidden="true">{empty.icon}</p>
                            <p className="mt-2 text-sm font-medium text-gray-600 dark:text-slate-300">{empty.title}</p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">{empty.hint}</p>
                          </div>
                        )}

                        {shown.map((job, index) => (
                          <Draggable
                            key={job._id}
                            draggableId={String(job._id)}
                            index={index}
                            isDragDisabled={dragLocked}
                          >
                            {(dragProvided, dragSnapshot) => (
                              <div
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                style={dragProvided.draggableProps.style}
                                className={`job-card mb-3 flex flex-col rounded-2xl bg-white p-4 shadow-md
                           transition-shadow hover:shadow-lg dark:bg-slate-800 sm:p-5 ${
                             dragSnapshot.isDragging ? "shadow-xl ring-2 ring-cyan-300" : ""
                           }`}
                              >
                                <JobCard job={job} onEdit={setEditingJob} onDelete={removeJob} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {dropProvided.placeholder}

                        {hiddenCount > 0 && (
                          <button
                            type="button"
                            onClick={() => showMore(column)}
                            className="w-full rounded-lg py-2 text-sm font-semibold text-blue-700 transition hover:bg-white dark:text-cyan-300 dark:hover:bg-slate-700"
                          >
                            Show {Math.min(PAGE_SIZE, hiddenCount)} more ({hiddenCount} hidden)
                          </button>
                        )}
                        {hiddenCount === 0 && columnJobs.length > PAGE_SIZE && (
                          <button
                            type="button"
                            onClick={() => showLess(column)}
                            className="w-full rounded-lg py-2 text-sm font-medium text-gray-500 transition hover:bg-white dark:text-slate-400 dark:hover:bg-slate-700"
                          >
                            Show less
                          </button>
                        )}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </DragDropContext>
        )}
      </div>

      {editingJob && (
        <EditJobModal
          key={editingJob._id}
          job={editingJob}
          onClose={closeEditor}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Jobs;