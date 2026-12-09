// Put this in your BACKEND jobs controller (replace the body of your "get all jobs" function).
// Match the names Job / req.user to your own code.
export const getJobs = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = { user: req.user.id }; // keep your existing "only my jobs" field

    // only allow known statuses
    if (["Applied", "Interview", "Offer", "Rejected"].includes(status)) {
      query.status = status;
    }

    if (search && search.trim()) {
      // escape special characters so input like "c++" doesn't break the regex
      const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safe, "i");
      query.$or = [{ company: regex }, { role: regex }];
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Could not load jobs" });
  }
};
