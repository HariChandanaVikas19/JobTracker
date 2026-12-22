import { useEffect, useRef, useState } from "react";
import BaseURL from "../Axios/AxiosInstance";
import { COLUMNS, STATUS_LABELS } from "../utils/jobStatus";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 " +
  "placeholder-gray-400 shadow-sm transition focus:border-cyan-600 focus:outline-none " +
  "focus:ring-2 focus:ring-cyan-200 dark:border-slate-600 dark:bg-slate-900 " +
  "dark:text-slate-100 dark:placeholder-slate-500";

const labelClass = "mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300";

export default function EditJobModal({ job, onClose, onSaved }) {
  const [form, setForm] = useState({
    company: job.company || "",
    role: job.role || "",
    location: job.location || "",
    package: job.package || "",
    status: job.status || "Applied",
  });
  const [skills, setSkills] = useState(job.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const firstField = useRef(null);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addSkill = () => {
    const value = skillInput.trim();
    if (!value) return;
    if (!skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      setSkills((prev) => [...prev, value]);
    }
    setSkillInput("");
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    } else if (e.key === "Backspace" && !skillInput && skills.length > 0) {
      setSkills((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const pending = skillInput.trim();
    const finalSkills =
      pending && !skills.some((s) => s.toLowerCase() === pending.toLowerCase())
        ? [...skills, pending]
        : skills;

    setSaving(true);
    try {
      const res = await BaseURL.put(`/api/jobs/${job._id}`, { ...form, skills: finalSkills });
      onSaved(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the changes");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-job-title"
        onSubmit={handleSubmit}
        className="max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-800 sm:p-6"
      >
        <h2 id="edit-job-title" className="text-lg font-semibold text-blue-700 dark:text-cyan-300 sm:text-xl">
          Edit application
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-company" className={labelClass}>Company</label>
            <input ref={firstField} id="edit-company" name="company" value={form.company} onChange={handleChange} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="edit-role" className={labelClass}>Role</label>
            <input id="edit-role" name="role" value={form.role} onChange={handleChange} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="edit-location" className={labelClass}>Location</label>
            <input id="edit-location" name="location" value={form.location} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label htmlFor="edit-package" className={labelClass}>Package</label>
            <input id="edit-package" name="package" value={form.package} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="edit-status" className={labelClass}>Status</label>
          <select id="edit-status" name="status" value={form.status} onChange={handleChange} className={inputClass}>
            {COLUMNS.map((c) => (
              <option key={c} value={c}>{STATUS_LABELS[c]}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="edit-skills" className={labelClass}>Skills</label>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white px-2 py-2 shadow-sm focus-within:border-cyan-600 focus-within:ring-2 focus-within:ring-cyan-200 dark:border-slate-600 dark:bg-slate-900">
            {skills.map((skill) => (
              <span key={skill} className="inline-flex max-w-full items-center gap-1 rounded-full bg-cyan-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-cyan-900/50 dark:text-cyan-200">
                <span className="break-all">{skill}</span>
                <button
                  type="button"
                  onClick={() => setSkills((p) => p.filter((s) => s !== skill))}
                  aria-label={`Remove ${skill}`}
                  className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-cyan-200 dark:hover:bg-cyan-800"
                >
                  &times;
                </button>
              </span>
            ))}
            <input
              id="edit-skills"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder={skills.length === 0 ? "Type a skill and press Enter" : ""}
              className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-slate-100"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-300">{error}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-700">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-cyan-600 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-blue-600 disabled:opacity-60">
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}