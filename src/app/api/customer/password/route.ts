import { createHash, randomBytes } from 'node:crypto';
import { db } from '../../../../lib/db';
import { passwordHash, sameOrigin } from '../../../../lib/customer';
import { allowAuthAttempt } from '../../../../lib/auth-throttle';
import { resetEmailConfigured, sendResetEmail } from '../../../../lib/reset-email';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const reply = (data: object, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const generic = 'If an account exists, a password reset link will be sent to its email address.';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply({ error: 'Invalid origin' }, 403);
  try {
    const body = await req.json();
    if (body.action === 'request') {
      if (!resetEmailConfigured()) return reply({ error: 'Password recovery is not configured. Please contact the store.' }, 503);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: 'Enter a valid email address.' }, 400);
      if (!await allowAuthAttempt('reset-request', email, 3)) return reply({ message: generic });
      const customer = await db.customer.findUnique({ where: { email }, select: { id: true } });
      if (customer) {
        const token = randomBytes(32).toString('hex');
        const tokenHash = digest(token);
        const expiresAt = new Date(Date.now() + 30 * 60_000);
        await db.passwordReset.upsert({ where: { customerId: customer.id }, create: { customerId: customer.id, tokenHash, expiresAt }, update: { tokenHash, expiresAt } });
        try { await sendResetEmail(email, token); }
        catch { await db.passwordReset.deleteMany({ where: { tokenHash } }); console.error('Password reset email delivery failed'); }
      }
      return reply({ message: generic });
    }
    if (body.action !== 'reset') return reply({ error: 'Invalid action' }, 400);
    const { token, password } = body;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) || typeof password !== 'string' || password.length < 12 || password.length > 128) return reply({ error: 'Invalid link or password. Use 12–128 characters.' }, 400);
    const tokenHash = digest(token);
    const reset = await db.passwordReset.findUnique({ where: { tokenHash } });
    if (!reset || reset.expiresAt <= new Date()) return reply({ error: 'This link has expired or already been used.' }, 400);
    const newHash = await passwordHash(password);
    const changed = await db.$transaction(async tx => {
      const claimed = await tx.passwordReset.deleteMany({ where: { tokenHash, expiresAt: { gt: new Date() } } });
      if (claimed.count !== 1) return false;
      await tx.customer.update({ where: { id: reset.customerId }, data: { passwordHash: newHash } });
      await tx.customerSession.deleteMany({ where: { customerId: reset.customerId } });
      return true;
    });
    return changed ? reply({ message: 'Password changed. Please sign in again.' }) : reply({ error: 'This link has expired or already been used.' }, 400);
  } catch { return reply({ error: 'Unable to complete password recovery.' }, 500); }
}
