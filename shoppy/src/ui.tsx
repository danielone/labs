import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Check, Loader2, X } from 'lucide-react';

export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'link';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  iconOnly?: boolean;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconOnly,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-1.5 text-sm font-semibold rounded-lg transition-all duration-150 outline-none select-none whitespace-nowrap focus-visible:ring-4';
  const dims = {
    sm: iconOnly ? 'size-9' : 'h-9 px-3',
    md: iconOnly ? 'size-10' : 'h-10 px-3.5',
    lg: iconOnly ? 'size-11' : 'h-11 px-4',
  }[size];
  const styles = {
    primary:
      'bg-brand-600 text-white border border-brand-600 shadow-xs hover:bg-brand-700 hover:border-brand-700 active:scale-[0.98] focus-visible:ring-brand-100 disabled:bg-brand-200 disabled:border-brand-200 disabled:shadow-none disabled:active:scale-100',
    secondary:
      'bg-white text-gray-700 border border-gray-300 shadow-xs hover:bg-gray-50 active:scale-[0.98] focus-visible:ring-gray-100 disabled:text-gray-400 disabled:border-gray-200 disabled:shadow-none disabled:hover:bg-white disabled:active:scale-100',
    link: 'text-brand-700 hover:text-brand-800 h-auto p-0 border-0 focus-visible:ring-brand-100 disabled:text-gray-400',
  }[variant];
  return (
    <button
      className={cn(base, variant === 'link' ? '' : dims, styles, className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

export function IconButton({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-lg text-gray-400 outline-none transition-colors hover:bg-gray-50 hover:text-gray-600 focus-visible:ring-4 focus-visible:ring-gray-100 disabled:opacity-40 disabled:hover:bg-transparent',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = 'gray', children, className }: { tone?: 'success' | 'gray' | 'brand'; children: ReactNode; className?: string }) {
  const tones = {
    success: 'bg-success-50 border-success-200 text-success-700',
    gray: 'bg-gray-50 border-gray-200 text-gray-700',
    brand: 'bg-brand-50 border-brand-200 text-brand-700',
  }[tone];
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-full border px-2 py-px text-xs font-medium', tones, className)}>
      {children}
    </span>
  );
}

export function Count({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span
      key={n}
      className="animate-pop inline-flex min-w-[22px] items-center justify-center rounded-md border border-gray-200 bg-white px-1.5 text-xs font-medium text-gray-700"
    >
      {n}
    </span>
  );
}

export function Chip({
  children,
  selected,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium outline-none transition-all duration-150 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:opacity-50',
        selected
          ? 'border-brand-600 bg-brand-50 text-brand-900'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:hover:bg-white',
        className,
      )}
    >
      {selected && <Check className="size-4 animate-pop text-brand-900" aria-hidden />}
      {children}
    </button>
  );
}

export function Tag({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) {
  return (
    <span className="animate-pop inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white py-0.5 pl-2 pr-1 text-sm font-medium text-gray-700 shadow-xs">
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${String(children)}`}
          className="rounded p-0.5 text-gray-400 outline-none hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-brand-200"
        >
          <X className="size-3.5" />
        </button>
      )}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-md', className)} aria-hidden />;
}

export function Avatar({ initials, size = 40 }: { initials: string; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-sm font-medium text-gray-600"
    >
      {initials}
    </span>
  );
}

export function IconCircle({ children, size = 56 }: { children: ReactNode; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-900"
    >
      {children}
    </span>
  );
}
