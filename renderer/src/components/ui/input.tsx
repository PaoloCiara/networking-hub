import * as React from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-control border border-line bg-bg px-[11px] py-2 font-sans text-[13.5px] text-ink',
        'placeholder:text-ink-3 focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/15',
        className,
      )}
      {...props}
    />
  );
}
