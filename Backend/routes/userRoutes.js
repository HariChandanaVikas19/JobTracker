const express = require("express");
const {
  registerUser,
  loginUser,
  currentUser,
} = require("../controllers/userController");
const validateToken = require("../middleware/TokenValidator");
const router = express.Router();
const { verifyOtp, resendOtp } = require("../controllers/userController");
router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/current").get(validateToken, currentUser);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
module.exports = router;
