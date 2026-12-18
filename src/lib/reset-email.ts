import nodemailer from 'nodemailer';

export function resetEmailConfigured() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, APP_URL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM || !APP_URL) return false;
  try {
    const url = new URL(APP_URL);
    return url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname));
  } catch { return false; }
}

export async function sendResetEmail(email: string, token: string) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const port = Number(process.env.SMTP_PORT || 587);
  const link = new URL('/account/reset-password', process.env.APP_URL);
  // Fragment avoids sending the secret in page request URLs and referrers.
  link.hash = token;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
  });
  await transport.sendMail({
    from: SMTP_FROM, to: email,
    subject: 'Baibhavi Fashion Hub — Reset your password',
    text: `A password reset was requested for your account. Open this link within 30 minutes:\n${link.href}\n\nIf you did not request this, ignore this email.`,
  });
}
