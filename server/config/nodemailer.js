const nodemailer = require('nodemailer');
const env = require('./env');
const logger = require('../utils/logger');

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (env.SMTP_USER && env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });

      const info = await transporter.sendMail({
        from: `"${env.FROM_NAME}" <${env.FROM_EMAIL}>`,
        to,
        subject,
        text: text || html.replace(/<[^>]*>?/gm, ''),
        html,
      });

      logger.success(`[Email Service] Dispatched email to ${to}. Message ID: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } else {
      logger.info(`[Email Service Simulated] Destination: ${to} | Subject: ${subject}`);
      logger.info(`[Email Content Preview]: ${text || html.substring(0, 100)}...`);
      return { success: true, simulated: true };
    }
  } catch (error) {
    logger.error(`[Email Service Error] Failed to send email to ${to}`, error.message);
    return { success: false, error: error.message };
  }
};

module.exports = sendEmail;
