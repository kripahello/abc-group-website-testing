/** Escape a string so it can be embedded in a RegExp. */
export const escapeRegex = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Case-insensitive, whole-string match. Use for accessible names:
 * `exactly('Services')` matches "Services" but not "All Services Overview".
 * (Plain `{ name: 'Services', exact: true }` is case-sensitive, and this site
 * writes "About us" in the header but "About Us" in the footer.)
 */
export const exactly = (s: string): RegExp =>
  new RegExp(`^\\s*${escapeRegex(s)}\\s*$`, 'i');

/**
 * Matches a full URL for a path (and optional #hash) on any host, so the same
 * specs work against production, staging or localhost.
 *   urlFor('/')                  -> https://host  or  https://host/
 *   urlFor('/about', 'our-team') -> https://host/about#our-team
 */
export function urlFor(path: string, hash?: string): RegExp {
  const p = path === '/' ? '' : escapeRegex(path);
  const h = hash ? `#${escapeRegex(hash)}` : '';
  return new RegExp(`^https?://[^/]+${p}/?${h}$`);
}