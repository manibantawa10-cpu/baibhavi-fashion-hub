# Version 16 — production preparation

## Local upgrade
Back up the V15 directory and database. Extract into a separate directory, copy your existing `.env` and any custom public assets. Use Node.js 22, run `npm install`, `npm run check`, `npm run dev`. No Prisma schema change; do not seed an existing database. Keep SITE_URL and APP_URL equal to the exact browser origin (normally http://localhost:3000).

## Verify CMS persistence
Save a temporary footer description in Admin > Appearance & shipping. Reload the settings page, check the storefront, stop and restart Next.js, then check both again. Restore the original description and save. The settings API now explicitly sends Cache-Control: no-store; this does not itself prove database persistence.

## Database backup (Windows PowerShell)
Use pgAdmin Backup with Custom format, or use PostgreSQL command-line tools (add the PostgreSQL bin directory to PATH if necessary). Substitute your actual database user, host and port. The password is prompted when required.

```powershell
pg_dump -h localhost -p 5432 -U postgres -F c -f "baibhavi-backup.dump" baibhavi_fashion_hub
pg_restore --list "baibhavi-backup.dump"
```
Store encrypted backups off the production host; uploaded product and CMS images are in the database. Test restore into a separate empty database, never your live database:

```powershell
createdb -h localhost -p 5432 -U postgres baibhavi_restore_test
pg_restore -h localhost -p 5432 -U postgres --exit-on-error -d baibhavi_restore_test "baibhavi-backup.dump"
```
Use a separate test .env pointing at the restored database to verify orders, stock, images and CMS. Back up local public assets separately. Restrict access to backup files because they contain customer data. Configure daily backups with your hosting provider and verify restore periodically.

## Before deployment
- Choose Node.js 22 hosting and a persistent PostgreSQL database; configure HTTPS, restrictive database access and secret environment variables. Never commit .env. Set SITE_URL and APP_URL to the same public HTTPS origin, without a path. The origin check intentionally rejects requests from other origins, including alternate domains; redirect those domains to the canonical domain first.
- Keep payment sandbox variables disabled and ALLOW_INDEXING=false until ready. Configure SMTP and send test emails if needed. Change the admin password to a unique strong password (at least 16 characters); Basic authentication still requires HTTPS and external rate limiting/access controls.
- Run `npm run check:production` with the production configuration in a local .env, or `node scripts/check-production.cjs` when the host injects environment variables. The check does not expose secret values or connect to the database.
- Run `npm run check`, `npm run build`, `npm start` with production environment and database available. Production customer cookies require HTTPS; test behind the actual HTTPS endpoint, not plain localhost.
- Review `npm audit` and supported dependency security releases. Configure proxy request limits, login rate limits, logging, monitoring and database backups. Test admin, CMS, guest checkout, accounts, stock, returns, email, and mobile behavior. Keep public indexing disabled until approved.
- This version is not a complete security audit or a deployment. No live host was configured.
