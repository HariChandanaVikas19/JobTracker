// const nodemailer = require("nodemailer");

// const sendEmail = async (to, subject, text) => {
//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//   });
//   await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
// };

// module.exports = sendEmail;
const sendEmail = async (to, subject, text) => {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "JobTrail", email: process.env.EMAIL_FROM },
      to: [{ email: to }],
      subject,
      textContent: text,
    }),
    signal: AbortSignal.timeout(10000), // fail after 10s instead of hanging
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Email failed: ${res.status} ${body}`);
  }
};

module.exports = sendEmail;