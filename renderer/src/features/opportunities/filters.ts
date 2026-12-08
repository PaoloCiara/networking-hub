// Pure filtering, sorting and chip-option logic for the Opportunities feed.

import { classifyLevel, displayTitle } from '@/lib/format';
import type { Course, Opportunity, Settings } from '@/types';

export type StatusFilter = 'active' | 'saved' | 'applied' | 'dismissed';
export type TypeFilter = 'all' | 'internship' | 'fellowship' | 'entry' | 'fulltime';

export interface OppFilters {
  status: StatusFilter;
  type: TypeFilter;
  role: string; // 'all' or a keyword from Settings
  area: string; // 'all', 'remote', or a city
  search: string;
}

export const DEFAULT_FILTERS: OppFilters = {
  status: 'active', type: 'all', role: 'all', area: 'all', search: '',
};

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'dismissed', label: 'Dismissed' },
];

export const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'internship', label: 'Internships' },
  { value: 'fellowship', label: 'Fellowships' },
  { value: 'entry', label: 'New grad & entry' },
  { value: 'fulltime', label: 'Full-time' },
];

// Postings whose title or explicit role tag matches one of the user's keywords.
function matchesRole(o: Opportunity, role: string) {
  if (role === 'all') return true;
  const needle = role.toLowerCase();
  return (o.role || '').toLowerCase() === needle || (o.title || '').toLowerCase().includes(needle);
}

function matchesArea(o: Opportunity, area: string) {
  if (area === 'all') return true;
  if (area === 'remote') return /remote/i.test(`${o.location} ${o.title}`);
  const loc = (o.location || '').toLowerCase();
  // New York gets alias matching: postings say "NYC", "NY", or "New York".
  if (area.toLowerCase() === 'new york') return /new york|nyc|\bny\b/.test(loc);
  return loc.includes(area.toLowerCase());
}

const time = (o: Opportunity) => new Date(o.postedAt || o.createdAt || 0).getTime();
const score = (o: Opportunity) => (Number.isFinite(o.matchScore) ? (o.matchScore as number) : -1);

/** Matched postings first by fit score; the rest fall back to recency. */
export const byFitThenRecency = (a: Opportunity, b: Opportunity) =>
  score(b) - score(a) || time(b) - time(a);

export function filterOpportunities(all: Opportunity[], f: OppFilters, settings: Settings) {
  const terms = f.search.toLowerCase().split(/\s+/).filter(Boolean);
  const hideSenior = settings.hideSeniorRoles !== false;
  return all
    .filter(o => (f.status === 'active' ? o.status === 'new' || o.status === 'saved' : o.status === f.status))
    .filter(o => matchesRole(o, f.role))
    .filter(o => {
      const level = classifyLevel(o.title);
      if (hideSenior && level === 'senior') return false;
      return f.type === 'all' || level === f.type;
    })
    .filter(o => matchesArea(o, f.area))
    .filter(o => {
      if (!terms.length) return true;
      const hay = `${o.title} ${o.company} ${o.location} ${o.source}`.toLowerCase();
      return terms.every(t => hay.includes(t)); // all words must match
    })
    .sort(byFitThenRecency);
}

export function roleOptions(settings: Settings) {
  const roles = settings.jobKeywords || [];
  if (roles.length === 0) return [];
  return [{ value: 'all', label: 'All roles' }, ...roles.map(r => ({ value: r, label: r }))];
}

/**
 * Area chips come from the locations actually present in the feed: the six
 * most common cities, plus Remote when any posting mentions it. The preferred
 * area from Settings is always pinned, even with few postings there yet.
 */
export function areaOptions(all: Opportunity[], settings: Settings) {
  const counts = new Map<string, number>();
  let remoteCount = 0;
  for (const o of all) {
    if (o.status === 'dismissed') continue;
    if (/remote/i.test(`${o.location} ${o.title}`)) remoteCount++;
    const area = (o.location || '').split(/[,;·|]/)[0].trim();
    if (area && !/remote/i.test(area)) counts.set(area, (counts.get(area) || 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e[0]);
  const pinned = (settings.jobLocation || '').split(',')[0].trim();
  if (pinned && !top.some(a => a.toLowerCase() === pinned.toLowerCase())) top.unshift(pinned);

  if (top.length === 0 && remoteCount === 0) return [];
  return [
    { value: 'all', label: 'All areas' },
    ...(remoteCount > 0 ? [{ value: 'remote', label: 'Remote' }] : []),
    ...top.map(a => ({ value: a, label: a })),
  ];
}

// Courses relevant to a posting: significant title words overlapping the
// course title or the role it was generated for.
export function relatedCourses(o: Opportunity, courses: Course[]) {
  const stop = new Set(['with', 'from', 'this', 'that', 'team']);
  const words = displayTitle(o).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !stop.has(w));
  if (words.length === 0) return [];
  const needed = Math.min(2, words.length);
  return courses.filter(c => {
    const hay = `${c.title} ${c.roleFor || ''}`.toLowerCase();
    return words.filter(w => hay.includes(w)).length >= needed;
  });
}
