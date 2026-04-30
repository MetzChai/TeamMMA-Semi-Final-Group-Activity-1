const nodemailer = require("nodemailer");
const { ENV } = require("../config/env");

async function sendVerificationEmail({ to, verifyUrl, name }) {
  if (!ENV.SMTP_HOST || !ENV.SMTP_USER || !ENV.SMTP_PASSWORD || !ENV.SMTP_FROM) {
    console.log(`[Email Simulation] To: ${to}`);
    console.log(`[Email Simulation] Hi ${name}, verify here: ${verifyUrl}`);
    return { simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host: ENV.SMTP_HOST,
    port: ENV.SMTP_PORT,
    secure: ENV.SMTP_PORT === 465,
    auth: {
      user: ENV.SMTP_USER,
      pass: ENV.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: ENV.SMTP_FROM,
    to,
    subject: "Verify your email",
    html: `
      <h2>Email Verification</h2>
      <p>Hi ${name}, click the link below to verify your account:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
    `,
  });

  return { simulated: false };
}

module.exports = { sendVerificationEmail };
