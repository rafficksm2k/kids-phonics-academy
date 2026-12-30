import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function createTransport() {
  if (!env.smtp.user || !env.smtp.pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass
    }
  });
}

async function sendWithResend({ to, subject, text, replyTo }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: env.contactFrom,
      to: [to],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {})
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Resend ${response.status}`);
  }
}

async function sendWithSmtp({ to, subject, text, replyTo }) {
  const transporter = createTransport();
  if (!transporter) {
    throw new Error('SMTP is not configured');
  }
  await transporter.sendMail({
    from: env.contactFrom,
    to,
    subject,
    text,
    ...(replyTo ? { replyTo } : {})
  });
}

async function sendEmail(payload) {
  if (env.resendApiKey) {
    await sendWithResend(payload);
    return { skipped: false, provider: 'resend' };
  }
  if (env.smtp.user && env.smtp.pass) {
    await sendWithSmtp(payload);
    return { skipped: false, provider: 'smtp' };
  }
  console.warn('[mail] No RESEND_API_KEY or SMTP configured. Email skipped.');
  console.info(payload.text);
  return { skipped: true };
}

export async function sendContactNotification({ name, email, message, createdAt }) {
  const date = new Date(createdAt).toLocaleString('en-GB', {
    timeZone: 'Europe/Berlin'
  });
  const text = `Name:
${name}

Email:
${email}

Message:
${message}

Date:
${date}`;

  return sendEmail({
    to: env.adminEmail,
    subject: 'New Contact Form Submission',
    text,
    replyTo: email
  });
}

export async function sendPurchaseEmail({ to, name, productTitle, downloadUrl }) {
  const text = `Hi ${name},

Thank you for purchasing ${productTitle} from Preethi's Playful Minds.

Your secure download link (valid for 7 days):
${downloadUrl}

Happy learning!
Preethi's Playful Minds`;

  return sendEmail({
    to,
    subject: `Your ${productTitle} is ready`,
    text
  });
}
