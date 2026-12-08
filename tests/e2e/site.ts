/**
 * Single source of truth for what the site's navigation and footer SHOULD
 * contain. Specs loop over this data, so when the site changes you edit one
 * place instead of many tests.
 *
 * Values below were read from https://abcgroupnepal.com in December 2026.
 */

/** Phone-sized viewport used by the mobile-menu tests. */
export const MOBILE_VIEWPORT = { width: 390, height: 844 };

export interface NavTarget {
  /** Visible link text (without the "(n)" count). */
  label: string;
  path: string;
  /** In-page anchor, e.g. "our-team" for /about#our-team. */
  hash?: string;
  /** True when the link text carries a count suffix, e.g. "Oil (1)". */
  counted?: boolean;
}

export interface PageTarget {
  label: string;
  path: string;
  /** Exact <title> of the destination page. */
  title: string;
}

/** Top-level header links, in display order. */
export const TOP_LEVEL_PAGES: PageTarget[] = [
  { label: 'Home', path: '/', title: 'ABC Group' },
  { label: 'Services', path: '/services', title: 'Services | ABC Group' },
  { label: 'About us', path: '/about', title: 'About Us | ABC Group' },
  { label: 'Blog', path: '/blog', title: 'Blog | ABC Group' },
  { label: 'How it Works', path: '/how-it-works', title: 'How It Works | ABC Group' },
  { label: 'Contact us', path: '/contact', title: 'Contact Us | ABC Group' },
];

export type MenuName = 'Services' | 'About us' | 'How it Works';

export interface MenuDef {
  items: NavTarget[];
}

/** Header dropdown menus. The key is the text of the top-level trigger link. */
export const MENUS: Record<MenuName, MenuDef> = {
  Services: {
    items: [
      { label: 'All Services Overview', path: '/services' },
      { label: 'Manufacturing Divisions', path: '/services', hash: 'capabilities' },
      { label: 'Oil', path: '/services/category/oil', counted: true },
      { label: 'Packaging', path: '/services/category/packaging', counted: true },
      { label: 'Plastic', path: '/services/category/plastic', counted: true },
      {
        label: 'Soaps and Chemicals',
        path: '/services/category/soaps-and-chemicals',
        counted: true,
      },
    ],
  },
  'About us': {
    items: [
      { label: 'About ABC Group', path: '/about' },
      { label: 'Group Companies', path: '/about', hash: 'group-companies' },
      { label: 'Our Team', path: '/about', hash: 'our-team' },
      { label: 'Our Journey', path: '/about', hash: 'our-journey' },
      { label: 'Frequently Asked Questions', path: '/about', hash: 'faq' },
    ],
  },
  'How it Works': {
    items: [
      { label: 'Overview', path: '/how-it-works' },
      { label: 'Our Strategy', path: '/how-it-works', hash: 'strategy' },
      { label: 'Strategic Sourcing', path: '/how-it-works/strategic-sourcing' },
      { label: 'Advanced Manufacturing', path: '/how-it-works/advanced-manufacturing' },
      { label: 'Quality Assurance & Compliance', path: '/how-it-works/quality-assurance' },
      { label: 'Research & Product Development', path: '/how-it-works/research-development' },
      { label: 'Custom Formulation & Blending', path: '/how-it-works/custom-formulation' },