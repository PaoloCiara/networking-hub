import { useState, type ReactNode } from 'react';
import * as Collapsible from '@radix-ui/react-collapsible';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CompanyLogo } from '@/components/CompanyLogo';
import { STATUS_LABELS, displayTitle, timeAgo, titleCase } from '@/lib/format';
import { cn, ipcErrorMessage, needsApiKey } from '@/lib/utils';
import { legacy, useHub } from '@/store';
import type { OppStatus, Opportunity } from '@/types';
import { relatedCourses } from './filters';

const STATUS_TONE: Record<string, BadgeProps['tone']> = {
  new: 'accent', saved: 'warn', applied: 'good', dismissed: 'neutral',
};

function MatchScore({ o }: { o: Opportunity }) {
  if (!Number.isFinite(o.matchScore)) return null;
  const s = o.matchScore as number;
  return (
    <Badge
      tone={s >= 70 ? 'good' : s < 40 ? 'neutral' : 'accent'}
      className="px-2 font-bold"
      title={o.matchReason || ''}
    >
      {s}%
    </Badge>
  );
}

function DetailBlock({ label, children, muted }: { label: string; children: ReactNode; muted?: boolean }) {
  return (
    <div>
      <div className="mb-[3px] text-[10.5px] font-semibold uppercase tracking-[0.5px] text-ink-2">{label}</div>
      <div className={cn('text-[13px] leading-relaxed', muted ? 'text-ink-2' : 'text-ink')}>
        {children}
      </div>
    </div>
  );
}

export function OppCard({ o, defaultOpen = false }: { o: Opportunity; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const meta = [titleCase(o.company), o.location, o.source].filter(Boolean).join(' · ');

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      className="rounded-item border border-line bg-bg shadow-card transition-[border-color,box-shadow] hover:border-ink-3 hover:shadow-card-hover"
    >
      <Collapsible.Trigger asChild>
        <button
          type="button"
          className={cn(
            'flex w-full cursor-pointer items-center gap-3 rounded-item border-0 bg-transparent px-3.5 py-3 text-left font-sans',
            'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20',
            open && 'rounded-b-none border-b border-solid border-line',
          )}
        >
          <CompanyLogo name={o.company || o.title} size={36} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-medium text-ink">{displayTitle(o)}</div>
            <div className="mt-0.5 truncate text-xs text-ink-2">{meta}</div>
          </div>
          <MatchScore o={o} />
          <Badge tone={STATUS_TONE[o.status] ?? 'accent'}>{STATUS_LABELS[o.status] || o.status}</Badge>
          <ChevronRight
            aria-hidden
            className={cn('size-4 shrink-0 text-ink-3 transition-transform', open && 'rotate-90')}
          />
        </button>
      </Collapsible.Trigger>

      <Collapsible.Content>
        {open && <OppDetail o={o} />}
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

function OppDetail({ o }: { o: Opportunity }) {
  const [pending, setPending] = useState<OppStatus | null>(null);

  const setStatus = async (status: OppStatus) => {
    setPending(status);
    try {
      await window.api.opps.save({ ...o, status });
      await legacy().refreshAll();
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-col gap-3 px-4 pt-3.5 pb-4">
      <DetailBlock label="Role">
        {o.title}
        <br />
        {[o.company, o.location, o.source, timeAgo(o.postedAt || o.createdAt)].filter(Boolean).join(' · ')}
      </DetailBlock>
      {o.matchReason && <DetailBlock label="Why it fits you">{o.matchReason}</DetailBlock>}
      {o.description && <DetailBlock label="Posting excerpt" muted>{o.description}</DetailBlock>}

      <div className="flex flex-wrap items-center gap-2">
        {o.url && (
          <Button size="sm" variant="primary" onClick={() => window.api.openExternal(o.url!)}>
            Open posting <ExternalLink className="size-3" aria-hidden />
          </Button>
        )}
        {o.company && (
          <Button size="sm" onClick={() => legacy().openCompany(o.company!)}>View company</Button>
        )}
        {(['saved', 'applied', 'dismissed'] as const).map(status => (
          <Button
            key={status}
            size="sm"
            disabled={o.status === status || (pending !== null && pending !== status)}
            loading={pending === status}
            onClick={() => setStatus(status)}
          >
            {status === 'saved' ? 'Save' : status === 'applied' ? 'Applied' : 'Dismiss'}
          </Button>
        ))}
      </div>

      <PrepCourses o={o} />
    </div>
  );
}

function PrepCourses({ o }: { o: Opportunity }) {
  const courses = useHub(s => s.courses);
  const related = relatedCourses(o, Object.values(courses)).slice(0, 3);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const build = async () => {
    setBuilding(true);
    setError(null);
    try {
      const course = await window.api.ai.courseRole(displayTitle(o));
      await legacy().openNewCourse(course.id);
    } catch (err) {
      setError(needsApiKey(err) ? 'Needs an Anthropic API key (Settings).' : ipcErrorMessage(err));
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div>
      <div className="mb-[3px] text-[10.5px] font-semibold uppercase tracking-[0.5px] text-ink-2">
        Prepare for this role
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {related.map(c => (
          <Button key={c.id} size="sm" onClick={() => legacy().openCourse(c.id)}>
            Course: {c.title.slice(0, 40)}
          </Button>
        ))}
        <Button size="sm" loading={building} onClick={build}>
          {related.length > 0 ? 'New prep course' : 'Create prep course'}
        </Button>
      </div>
      {error && <p className="mt-2 text-[11.5px] text-bad">{error}</p>}
    </div>
  );
}
