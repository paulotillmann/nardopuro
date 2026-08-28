import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'relative group inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 disabled:pointer-events-none disabled:opacity-60 disabled:cursor-not-allowed rounded-xl cursor-pointer select-none active:scale-[0.99]',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-[#0a0f1d] via-[#111827] to-[#0a0f1d] text-white border border-slate-800 shadow-md shadow-slate-950/20 hover:border-sky-500/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] hover:text-white',
        secondary:
          'bg-brand-100 text-fg-primary hover:bg-brand-200 border border-border/50',
        ghost:
          'bg-transparent text-fg-primary hover:bg-brand-100',
        destructive:
          'bg-danger-bg text-danger hover:bg-danger hover:text-white',
        outline:
          'border border-border bg-transparent text-fg-primary hover:bg-brand-100 hover:border-border/80',
      },
      size: {
        sm: 'h-8 px-3.5 text-xs',
        md: 'h-9.5 px-4 text-sm',
        lg: 'h-11 px-5 text-base',
        icon: 'h-9.5 w-9.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
