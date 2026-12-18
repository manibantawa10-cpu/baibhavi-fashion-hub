import { createHash } from 'node:crypto';
import { db } from './db';

// Database-backed fixed windows survive restarts. Keys contain no raw emails.
export async function allowAuthAttempt(scope: string, identity: string, limit: number, minutes = 15) {
  const duration = minutes * 60_000;
  const window = Math.floor(Date.now() / duration);
  const key = createHash('sha256').update(JSON.stringify([scope, identity, window])).digest('hex');
  const expiresAt = new Date((window + 1) * duration);
  const row = await db.authThrottle.upsert({
    where: { key },
    create: { key, expiresAt, count: 1 },
    update: { count: { increment: 1 } },
  });
  await db.authThrottle.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  return row.count <= limit;
}
