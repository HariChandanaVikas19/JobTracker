// let express = require("express");
// const { getJob, getAllJobs, createJob, updateJob, deleteJob } = require("../controllers/jobController");
// const validateToken = require("../middleware/TokenValidator");
// let router = express.Router();
// router.use(validateToken);
// //! GET single job
// router.route("/:id").get(getJob);
// //! GET all jobs
// router.route("/").get(getAllJobs);
// //! POST the job 
// router.route("/").post(createJob);
// //! EDIT the job
// router.route("/:id").put(updateJob);
// //! DELETE the job
// router.route("/:id").delete(deleteJob);
// module.exports = router;
let express = require("express");
const {
  getJob, getAllJobs, createJob, updateJob, deleteJob, reorderJobs,
} = require("../controllers/jobController");
const validateToken = require("../middleware/TokenValidator");
let router = express.Router();
router.use(validateToken);

//! SAVE drag and drop layout (must be before the /:id routes)
router.route("/reorder").patch(reorderJobs);
router.route("/:id").get(getJob);
router.route("/").get(getAllJobs);
router.route("/").post(createJob);
router.route("/:id").put(updateJob);
router.route("/:id").delete(deleteJob);
module.exports = router;