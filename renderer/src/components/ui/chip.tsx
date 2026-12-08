import * as React from 'react';
import { cn } from '@/lib/utils';

/** Single-select row of filter chips. Renders nothing for an empty option list. */
export function ChipGroup<T extends string>({
  label, options, value, onChange, className,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  if (options.length === 0) return null;
  return (
    <div role="group" aria-label={label} className={cn('mb-3 flex flex-wrap gap-1.5', className)}>
      {options.map(o => (
        <Chip key={o.value} active={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  );
}

export function Chip({ active, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'cursor-pointer rounded-chip border px-3.5 py-[5px] font-sans text-[12.5px] transition-colors',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20',
        active
          ? 'border-inverse-surface bg-inverse-surface font-medium text-inverse-on-surface'
          : 'border-line bg-bg text-ink-2 hover:border-ink-3 hover:text-ink',
        className,
      )}
      {...props}
    />
  );
}
