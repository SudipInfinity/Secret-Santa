import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { buildEmailHtml } from '../../../lib/email-template.mjs';

export const dynamic = 'force-dynamic';

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');

// Sends each participant their personal reveal link by email
export async function POST(request) {
  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;

  if (!user || !password) {
    return NextResponse.json(
      { error: 'Email is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD to .env.local (see .env.example).' },
      { status: 500 }
    );
  }

  const { recipients = [], budget = '', exchangeDate = '', customRules = '' } = await request.json();

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const results = [];
  for (const recipient of recipients) {
    if (!isValidEmail(recipient.email)) {
      results.push({ name: recipient.name, email: recipient.email || '', sent: false, reason: 'no-email' });
      continue;
    }
    try {
      await transporter.sendMail({
        from: `"Secret Santa 🎄" <${user}>`,
        to: recipient.email,
        subject: "🎄 You're a Secret Santa - see who you're gifting!",
        html: buildEmailHtml({
          name: recipient.name,
          link: recipient.link,
          budget,
          exchangeDate,
          customRules,
        }),
      });
      results.push({ name: recipient.name, email: recipient.email, sent: true });
    } catch {
      results.push({ name: recipient.name, email: recipient.email, sent: false, reason: 'send-failed' });
    }
  }

  return NextResponse.json({ results });
}
