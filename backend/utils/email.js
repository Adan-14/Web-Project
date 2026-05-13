const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

/**
 * @returns {Promise<void>}
 * @throws {Error} when credentials are set but sending fails
 */
const sendEmail = async (to, subject, text) => {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
    throw new Error(
      'Email not configured: set GMAIL_USER and GMAIL_PASS in backend/.env (use a Gmail App Password).'
    );
  }
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject,
    text,
  });
};

module.exports = sendEmail;
