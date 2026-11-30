import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

export const isEmailConfigured = () =>
  Boolean(
    config.smtpHost &&
    config.emailFrom &&
    Boolean(config.smtpUser) === Boolean(config.smtpPassword),
  );

export const sendPasswordResetEmail = async (email, resetUrl) => {
  if (!isEmailConfigured()) {
    throw new Error('SMTP configuration is incomplete');
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    ...(config.smtpUser && config.smtpPassword
      ? { auth: { user: config.smtpUser, pass: config.smtpPassword } }
      : {}),
  });

  await transporter.sendMail({
    from: config.emailFrom,
    to: email,
    subject: 'Reset your Finch Trade password',
    text: `Use this link to reset your Finch Trade password. It expires in one hour:\n\n${resetUrl}\n\nIf you did not request a password reset, you can ignore this email.`,
  });
};
