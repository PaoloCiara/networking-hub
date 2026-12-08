// Display helpers shared by the React views and the legacy app.js.

import type { Opportunity } from '@/types';

export const STATUS_LABELS: Record<string, string> = {
  emailed: 'Emailed', replied: 'Replied',
  needs_follow_up: 'Needs Follow-up', archived: 'Archived',
  new: 'New', saved: 'Saved', applied: 'Applied', dismissed: 'Dismissed',
};

const PALETTE = ['#1a73e8', '#188038', '#d93025', '#e37400', '#8430ce', '#007b83', '#c5221f', '#0d652d'];

export const avatarColor = (s: string | undefined) => {
  let h = 0;
  for (const c of s || '?') h = c.charCodeAt(0) + ((h << 5) - h);
  return PALETTE[Math.abs(h) % PALETTE.length];
};

export const initials = (n: string | undefined) =>
  (n || '?').trim().split(/\s+/).map(w => w[0] || '').slice(0, 2).join('').toUpperCase();

export const timeAgo = (iso: string | undefined) => {
  if (!iso) return '—';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d}d ago`;
};

// ── Title casing ──────────────────────────────────────────────────────────────
// Postings arrive in every style ("SOFTWARE ENGINEER", "analyst, private
// credit"). Normalize for display while preserving acronyms and names that
// already carry intentional capitalization (iOS, McKinsey).
const ACRONYMS = new Set([
  'ai', 'ml', 'ui', 'ux', 'qa', 'api', 'sre', 'swe', 'sde', 'it', 'hr',
  'ib', 'pe', 'vc', 'etf', 'fpga', 'llm', 'nyc', 'ny', 'us', 'usa', 'uk',
  'vp', 'ceo', 'cto', 'cfo', 'ii', 'iii', 'iv',
]);
const SMALL_WORDS = new Set(['of', 'and', 'the', 'for', 'at', 'in', 'to', 'on', 'a', 'an', 'or', 'with']);

export function titleCase(s: string | undefined) {
  return (s || '').split(' ').map((w, i) => {
    const bare = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (ACRONYMS.has(bare)) return w.toUpperCase();
    if (i > 0 && SMALL_WORDS.has(bare)) return w.toLowerCase();
    if (/[A-Z]/.test(w.slice(1))) return w; // already intentionally cased
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}

// ── Job level classification ─────────────────────────────────────────────────
// Derived from the title at render time so it also applies to postings
// fetched before this feature existed.
export type Level = 'internship' | 'fellowship' | 'senior' | 'entry' | 'fulltime';

export function classifyLevel(title: string | undefined): Level {
  const t = (title || '').toLowerCase();
  if (/\bintern(ship)?\b|\bco-?op\b|summer analyst|summer associate/.test(t)) return 'internship';
  if (/\bfellow(ship)?\b/.test(t)) return 'fellowship';
  if (/senior|staff|principal|\blead\b|manager|director|\bvp\b|head of|chief|\bsr\.?\b/.test(t)) return 'senior';
  if (/new grad|entry.level|junior|early career|university grad|campus|graduate program/.test(t)) return 'entry';
  return 'fulltime';
}

// Short display title: cut trailing qualifiers ("… - Payments Platform",
// "… (Remote)") so lists scan cleanly. The full title lives in the detail pane.
export function displayTitle(o: Pick<Opportunity, 'title'>) {
  let t = (o.title || '').replace(/\[[^\]]*\]/g, ' ');
  t = t.split(/\s+[-–—|/]\s+|\s+\(/)[0].replace(/\s+/g, ' ').trim();
  if (t.length > 60) t = t.slice(0, 59).trimEnd() + '…';
  return titleCase(t) || 'Untitled role';
}

// ── Company logos ─────────────────────────────────────────────────────────────
export function companyDomainGuess(name: string | undefined) {
  return (name || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[,.]?\s+(inc|llc|ltd|corp|co|gmbh|labs)\.?$/i, '')
    .trim()
    .replace(/[^a-z0-9]/g, '') + '.com';
}
