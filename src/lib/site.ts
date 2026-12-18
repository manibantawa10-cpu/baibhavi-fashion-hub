// Set SITE_URL to the real HTTPS storefront domain before allowing indexing.
export function siteUrl(): URL | null {
  try {
    const url = new URL(process.env.SITE_URL || '');
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    return new URL(url.origin);
  } catch { return null; }
}
export function indexingEnabled(): boolean {
  const url = siteUrl();
  return process.env.ALLOW_INDEXING === 'true' && url?.protocol === 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}
