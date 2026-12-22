const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Job = require("../models/jobModel");

//! Find a job by id and make sure it belongs to the logged-in user.
//! Throws 400 for a bad id, 404 if missing, 403 if it belongs to someone else.
const findOwnedJob = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid job id");
  }

  const job = await Job.findById(id);

  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }

  if (job.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("Not authorized to access this job");
  }

  return job;
};
const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

//! Next free position at the bottom of a column
const nextOrder = async (userId, status) => {
  const last = await Job.findOne({ user_id: userId, status })
    .sort({ order: -1 })
    .select("order");
  return last && typeof last.order === "number" ? last.order + 1 : 0;
};

//! History entries to add when a job moves to newStatus.
//! Older jobs have no history yet, so we first record where they started.
const historyEntries = (job, newStatus) => {
  const entries = [];
  if (!job.history || job.history.length === 0) {
    entries.push({ status: job.status, date: job.createdAt || new Date() });
  }
  entries.push({ status: newStatus, date: new Date() });
  return entries;
};
// @desc    Get a single job
// @route   GET /api/jobs/:id
const getJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req, res);
  res.status(200).json(job);
});

// @desc    Get all jobs of the logged-in user
// @route   GET /api/jobs
// @desc    Get all jobs of the logged-in user
// @route   GET /api/jobs
const getAllJobs = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const query = { user_id: req.user.id };

  // only allow known statuses
  if (["Applied", "Interview", "Offer", "Rejected"].includes(status)) {
    query.status = status;
  }

  if (typeof search === "string" && search.trim()) {
    // escape special characters so input like "c++" doesn't break the regex
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safe, "i");
    query.$or = [{ company: regex }, { role: regex }];
  }
  const jobs = await Job.find(query).sort({ order: 1, createdAt: -1 });
  res.status(200).json(jobs);
});
// @desc    Create a job
// @route   POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
  const {
    company,
    role,
    location,
    package: salaryPackage,
    skills,
    status,
  } = req.body;

  if (!company || !role) {
    res.status(400);
    throw new Error("Company and role are required");
  }

  const startStatus = status || "Applied";

  const job = await Job.create({
    company,
    role,
    location,
    package: salaryPackage,
    skills,
    status: startStatus,
    order: await nextOrder(req.user.id, startStatus),
    history: [{ status: startStatus, date: new Date() }],
    user_id: req.user.id,
  });

  res.status(201).json(job);
});

// @desc    Update a job
// @route   PUT /api/jobs/:id
const updateJob = asyncHandler(async (req, res) => {
  const existingJob = await findOwnedJob(req, res);

  // Only allowing these fields to be changed (prevents overwriting user_id etc.)
  const {
    company,
    role,
    location,
    package: salaryPackage,
    skills,
    status,
  } = req.body;
  const updates = {
    company,
    role,
    location,
    package: salaryPackage,
    skills,
    status,
  };
  Object.keys(updates).forEach(
    (key) => updates[key] === undefined && delete updates[key],
  );

  if (updates.status !== undefined && !STATUSES.includes(updates.status)) {
    res.status(400);
    throw new Error("Invalid status");
  }

  const update = { $set: updates };

  // Status changed: record it in the history and put the card at the
  // bottom of its new column
  if (updates.status && updates.status !== existingJob.status) {
    update.$set.order = await nextOrder(req.user.id, updates.status);
    update.$push = {
      history: { $each: historyEntries(existingJob, updates.status) },
    };
  }

  const updatedJob = await Job.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(updatedJob);
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
const deleteJob = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(req, res);
  await job.deleteOne();
  res.status(200).json(job);
});
// @route   PATCH /api/jobs/reorder
// @body    { columns: { Applied: ["id1","id2"], Interview: ["id3"] } }
const reorderJobs = asyncHandler(async (req, res) => {
  const { columns } = req.body || {};

  if (!columns || typeof columns !== "object" || Array.isArray(columns)) {
    res.status(400);
    throw new Error("columns must be an object of status -> list of job ids");
  }

  const allIds = [];
  for (const [status, ids] of Object.entries(columns)) {
    if (!STATUSES.includes(status) || !Array.isArray(ids)) {
      res.status(400);
      throw new Error(`Invalid column "${status}"`);
    }
    for (const id of ids) {
      if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        res.status(400);
        throw new Error("Invalid job id");
      }
      allIds.push(id);
    }
  }

  if (new Set(allIds).size !== allIds.length) {
    res.status(400);
    throw new Error("A job id appears more than once");
  }
  if (allIds.length === 0) return res.status(200).json([]);

  // only the logged-in user's jobs can be found here
  const jobs = await Job.find({ _id: { $in: allIds }, user_id: req.user.id });
  if (jobs.length !== allIds.length) {
    res.status(404);
    throw new Error("One or more jobs were not found");
  }
  const byId = new Map(jobs.map((job) => [String(job._id), job]));

  const operations = [];
  for (const [status, ids] of Object.entries(columns)) {
    ids.forEach((id, index) => {
      const job = byId.get(id);
      const update = { $set: { status, order: index } };
      if (job.status !== status) {
        update.$push = { history: { $each: historyEntries(job, status) } };
      }
      operations.push({
        updateOne: { filter: { _id: id, user_id: req.user.id }, update },
      });
    });
  }

  await Job.bulkWrite(operations);

  const updatedJobs = await Job.find({ _id: { $in: allIds } });
  res.status(200).json(updatedJobs);
});

module.exports = {
  getJob,
  getAllJobs,
  createJob,
  updateJob,
  deleteJob,
  reorderJobs,
};

