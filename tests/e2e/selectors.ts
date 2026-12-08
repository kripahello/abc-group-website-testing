/**
 * The ONLY place that knows how the page layout is built.
 *
 * Everything else in the POM finds links by role + visible text, which survives
 * redesigns. These two CSS selectors are the exceptions: they scope searches
 * to the header and the footer, because the same link texts ("Home", "Blog",
 * "Contact"...) appear in both.
 *
 * If either one stops matching, change it here and nothing else needs to move.
 * e.g. header: '#site-header'  or  '[data-testid="header"]'
 */
export const LAYOUT = {
  header: 'header',
  footer: 'footer',
} as const;