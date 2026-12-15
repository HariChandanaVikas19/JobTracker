const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@!#*]).{8,}$/;

const registerUser = asyncHandler(async (req, res) => {
  console.log("register hit:", email);
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    res.status(400);
    throw new Error("All fields are mandatory!!");
  }

  if (!passwordRegex.test(password)) {
    res.status(400);
    throw new Error(
      "Password must be at least 8 characters with one uppercase letter, one lowercase letter, one number and one special character (@ ! # *)",
    );
  }

  let user = await User.findOne({ email });
  if (user && user.isVerified) {
    res.status(400);
    throw new Error("User already existed");
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const hashedOtp = await bcrypt.hash(otp, 10);
  const hashedPassword = await bcrypt.hash(password, 10);
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 min

  if (user) {
    // unverified user signing up again: refresh details and OTP
    user.username = username;
    user.password = hashedPassword;
    user.otp = hashedOtp;
    user.otpExpires = otpExpires;
    await user.save();
  } else {
    user = await User.create({
      username,
      email,
      password: hashedPassword,
      otp: hashedOtp,
      otpExpires,
    });
  }
  console.log("sending email...");
  await sendEmail(
    email,
    "Verify your email",
    `Your OTP is ${otp}. It expires in 10 minutes.`,
  );

  res.status(201).json({ message: "OTP sent to your email", email });
});

const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.status(400);
    throw new Error("User not found");
  }
  if (user.isVerified) {
    res.status(400);
    throw new Error("Already verified");
  }
  if (!user.otp || user.otpExpires < Date.now()) {
    res.status(400);
    throw new Error("OTP expired. Please request a new one");
  }

  const match = await bcrypt.compare(String(otp), user.otp);
  if (!match) {
    res.status(400);
    throw new Error("Invalid OTP");
  }

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();

  res.status(200).json({ message: "Email verified successfully" });
});

const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user || user.isVerified) {
    res.status(400);
    throw new Error("Cannot resend OTP");
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  user.otp = await bcrypt.hash(otp, 10);
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  await sendEmail(
    email,
    "Your new OTP",
    `Your OTP is ${otp}. It expires in 10 minutes.`,
  );

  res.status(200).json({ message: "New OTP sent" });
  console.log("email sent");
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    if (!user.isVerified) {
      res.status(403);
      throw new Error("Please verify your email first");
    }
    if (!user.isVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email first" });
    }
    const accessToken = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.SECRET_KEY,
      { expiresIn: "1440 min" },
    );
    res.status(200).send(accessToken);
  } else {
    res.status(400);
    throw new Error("wrong credentials");
  }
});

const currentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  });
});

module.exports = { registerUser, verifyOtp, resendOtp, loginUser, currentUser };
