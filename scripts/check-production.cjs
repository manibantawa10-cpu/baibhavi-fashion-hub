const errors = [];
const warnings = [];
const env = process.env;
for (const key of ['DATABASE_URL', 'ADMIN_USER', 'ADMIN_PASSWORD', 'SITE_URL', 'APP_URL']) {
  if (!env[key]?.trim()) errors.push(`${key} is required`);
}
if ((env.ADMIN_PASSWORD || '').length < 16 || /replace-with|password123|changeme/i.test(env.ADMIN_PASSWORD || '')) errors.push('Use a unique admin password of at least 16 characters.');
for (const key of ['SITE_URL','APP_URL']) {
  try {
    const u = new URL(env[key]);
    if (u.protocol !== 'https:' || ['localhost','127.0.0.1','[::1]'].includes(u.hostname) || u.username || u.password || u.pathname !== '/' || u.search || u.hash) errors.push(`${key} must be a public HTTPS origin.`);
  } catch { errors.push(`${key} is invalid.`); }
}
try { if(new URL(env.SITE_URL).origin !== new URL(env.APP_URL).origin) errors.push('SITE_URL and APP_URL must match.'); } catch {}
if (!/^postgres(?:ql)?:\/\//.test(env.DATABASE_URL || '')) errors.push('DATABASE_URL must be a PostgreSQL connection URL.');
if (env.ESEWA_TEST_ENABLED === 'true' || env.KHALTI_TEST_SECRET) errors.push('Disable sandbox payment settings for COD-only production.');
if (env.ALLOW_INDEXING === 'true') warnings.push('Search indexing enabled; confirm the store is ready.');
if (!env.SMTP_HOST || !env.SMTP_FROM) warnings.push('SMTP not configured; email delivery is not verified.');
for (const e of errors) console.error('FAIL:', e);
for (const w of warnings) console.warn('WARN:', w);
console.log(errors.length ? 'Production configuration is not ready.' : 'Configuration checks passed. Runtime and security testing still required.');
process.exitCode = errors.length ? 1 : 0;
