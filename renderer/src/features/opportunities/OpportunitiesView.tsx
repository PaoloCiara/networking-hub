import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip';
import { ipcErrorMessage, needsApiKey } from '@/lib/utils';
import { legacy, useHub } from '@/store';
import { AddOpportunityForm } from './AddOpportunityForm';
import {
  DEFAULT_FILTERS, STATUS_OPTIONS, TYPE_OPTIONS,
  areaOptions, filterOpportunities, roleOptions,
  type OppFilters,
} from './filters';
import { EmptyState, OppList } from './OppList';

const PAGE_SIZE = 50;

export function OpportunitiesView() {
  const opportunities = useHub(s => s.opportunities);
  const settings = useHub(s => s.settings);
  const all = useMemo(() => Object.values(opportunities), [opportunities]);

  const [filters, setFilters] = useState<OppFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState<'fetch' | 'match' | null>(null);
  const [adding, setAdding] = useState(false);

  // Typing stays responsive while the (possibly large) list re-filters.
  const search = useDeferredValue(filters.search);
  const roles = useMemo(() => roleOptions(settings), [settings]);
  const areas = useMemo(() => areaOptions(all, settings), [all, settings]);

  // A chip can disappear when settings or the feed change; fall back to "all".
  const role = roles.some(r => r.value === filters.role) ? filters.role : 'all';
  const area = areas.some(a => a.value === filters.area) ? filters.area : 'all';

  const rows = useMemo(
    () => filterOpportunities(all, { ...filters, role, area, search }, settings),
    [all, filters, role, area, search, settings],
  );

  const update = (patch: Partial<OppFilters>) => {
    setFilters(f => ({ ...f, ...patch }));
    setPage(0); // any filter change goes back to page one
  };

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const start = current * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);

  useEffect(() => {
    document.querySelector('.main')?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [current]);

  const fetchLatest = async () => {
    setBusy('fetch');
    setStatus('Fetching from all your sources: job boards, aggregators, and watched careers pages…');
    try {
      const { added, removed, total, errors } = await window.api.opps.refresh();
      setStatus(
        `Found ${total} matching postings · ${added} new` +
        (removed ? ` · ${removed} taken down or expired, removed` : '') +
        (errors.length ? ` · ${errors.length} source error(s): ${errors[0]}` : ''),
      );
      await legacy().refreshAll();
    } catch (err) {
      setStatus(`Fetch failed: ${ipcErrorMessage(err)}`);
    } finally {
      setBusy(null);
    }
  };

  const match = async () => {
    setBusy('match');
    setStatus('Scoring postings against your profile with AI…');
    try {
      const { matched, rescored } = await window.api.ai.match();
      setStatus(
        matched === 0
          ? 'No active postings to match. Fetch some first.'
          : rescored
            ? `Everything was already scored, so all ${matched} postings were re-scored fresh.`
            : `Scored ${matched} new postings (already-scored ones kept their results). Sorted best-fit first.`,
      );
      await legacy().refreshAll();
    } catch (err) {
      setStatus(needsApiKey(err)
        ? 'Add your Anthropic API key in Settings to enable matching.'
        : `Matching failed: ${ipcErrorMessage(err)}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <header className="mb-[22px] flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.2px]">Opportunities</h1>
          <p className="mt-[3px] text-[13px] text-ink-2">
            Jobs and openings from job boards, aggregators, and your watched careers pages
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button onClick={() => setAdding(a => !a)} aria-expanded={adding}>Add manually</Button>
          <Button onClick={match} loading={busy === 'match'} disabled={busy === 'fetch'}>
            Match to my profile
          </Button>
          <Button variant="primary" onClick={fetchLatest} loading={busy === 'fetch'} disabled={busy === 'match'}>
            Fetch latest
          </Button>
        </div>
      </header>

      {adding && <AddOpportunityForm onDone={() => setAdding(false)} />}

      <p className="mb-1.5 min-h-[18px] text-[12.5px] text-ink-2" role="status">{status}</p>

      <label className="mb-3 flex items-center gap-2 rounded-card border border-line bg-bg px-3 transition-colors focus-within:border-ink-3">
        <Search className="size-[18px] shrink-0 text-ink-3" aria-hidden />
        <span className="sr-only">Search opportunities</span>
        <input
          type="search"
          autoComplete="off"
          placeholder="Search title, company, location, or source…"
          value={filters.search}
          onChange={e => update({ search: e.target.value })}
          className="flex-1 border-none bg-transparent py-2.5 font-sans text-[13.5px] text-ink outline-none placeholder:text-ink-3"
        />
      </label>

      <ChipGroup label="Job type" options={TYPE_OPTIONS} value={filters.type} onChange={type => update({ type })} />
      <ChipGroup label="Area" options={areas} value={area} onChange={area => update({ area })} />
      <ChipGroup label="Role" options={roles} value={role} onChange={role => update({ role })} />
      <ChipGroup label="Status" options={STATUS_OPTIONS} value={filters.status} onChange={status => update({ status })} />

      {rows.length === 0 ? (
        <EmptyState>
          {all.length === 0 ? (
            <>
              Nothing here yet. Pull postings from all your sources to get started.
              <br />
              <Button variant="primary" className="mt-2.5" onClick={fetchLatest} loading={busy === 'fetch'}>
                Fetch latest opportunities
              </Button>
            </>
          ) : (
            <>
              Nothing matches the current filters.
              <br />
              <Button variant="primary" className="mt-2.5" onClick={() => update(DEFAULT_FILTERS)}>
                Reset filters
              </Button>
            </>
          )}
        </EmptyState>
      ) : (
        <>
          <OppList items={visible} />
          <nav aria-label="Pagination" className="mx-0.5 mt-4 mb-1 flex items-center gap-3">
            {pageCount > 1 && (
              <Button size="sm" className="min-w-[84px]" disabled={current === 0} onClick={() => setPage(current - 1)}>
                ‹ Prev
              </Button>
            )}
            <span className="flex-1 text-center text-[12.5px] text-ink-2">
              {pageCount > 1
                ? `Page ${current + 1} of ${pageCount} · ${start + 1}–${Math.min(start + PAGE_SIZE, rows.length)} of ${rows.length}`
                : `${rows.length} result${rows.length === 1 ? '' : 's'}`}
            </span>
            {pageCount > 1 && (
              <Button size="sm" className="min-w-[84px]" disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
                Next ›
              </Button>
            )}
          </nav>
        </>
      )}
    </>
  );
}
