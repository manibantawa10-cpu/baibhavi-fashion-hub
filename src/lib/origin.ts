/** Configure SITE_URL to the public HTTPS origin when deployed behind a proxy. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    const expected = new URL(process.env.SITE_URL || req.url);
    return origin === expected.origin;
  } catch {
    return false;
  }
}
