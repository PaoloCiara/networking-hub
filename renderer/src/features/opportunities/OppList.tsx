import type { ReactNode } from 'react';
import type { Opportunity } from '@/types';
import { OppCard } from './OppCard';

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line px-4 py-11 text-center text-[13px] text-ink-3">
      {children}
    </div>
  );
}

/** A plain stack of expandable opportunity cards. */
export function OppList({ items, empty }: { items: Opportunity[]; empty?: ReactNode }) {
  if (items.length === 0) return empty ? <EmptyState>{empty}</EmptyState> : null;
  return (
    <div className="flex flex-col gap-1.5">
      {items.map(o => <OppCard key={o.id} o={o} />)}
    </div>
  );
}
