import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap ' +
  'rounded-control border font-sans font-medium transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 ' +
  'disabled:cursor-default disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-line bg-bg text-ink hover:border-ink-3 hover:bg-bg-2',
        primary: 'border-primary bg-primary text-on-primary shadow-primary hover:border-primary-dark hover:bg-primary-dark',
        danger: 'border-line bg-bg text-bad hover:border-bad hover:bg-bad-soft',
        ghost: 'border-transparent bg-transparent text-ink-2 hover:bg-bg-2 hover:text-ink',
      },
      size: {
        default: 'px-3.5 py-[7px] text-[13px]',
        sm: 'px-2.5 py-1 text-xs',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a spinner in place of the label and disables the button. */
  loading?: boolean;
}

export function Button({ className, variant, size, asChild, loading, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible inline-flex items-center gap-1.5">{children}</span>
          <Loader2 className="absolute size-3.5 animate-spin" aria-hidden />
        </>
      ) : children}
    </Comp>
  );
}

export { buttonVariants };
