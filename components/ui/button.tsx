import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'relative group inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A05D]/40 focus-visible:border-[#C7A05D] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed rounded-lg cursor-pointer select-none active:scale-[0.99]',
  {
    variants: {
      variant: {
        primary:
          'bg-[#C7A05D] text-[#17130D] font-semibold hover:bg-[#A3814C] active:bg-[#7C633D] shadow-sm border border-[#C7A05D]/20',
        secondary:
          'bg-surface text-fg-primary hover:bg-brand-100 border border-border-strong shadow-xs',
        ghost:
          'bg-transparent text-fg-primary hover:bg-brand-100',
        destructive:
          'bg-danger-bg text-danger border border-danger/20 hover:bg-danger hover:text-white shadow-xs',
        outline:
          'border border-border bg-surface text-fg-primary hover:bg-brand-100 hover:border-border-strong shadow-xs',
      },
      size: {
        sm: 'h-8.5 px-3 text-[13px]',
        md: 'h-9 px-4 text-sm',
        lg: 'h-10.5 px-5 text-base',
        icon: 'h-9 w-9',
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
