import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-violet text-[#0B0C10] font-medium hover:bg-accent-violet-hover active:translate-y-[0.5px] shadow-[0_1px_0_rgba(255,255,255,0.22)_inset]',
  secondary:
    'bg-surface-elevated text-ink-primary border border-line-strong hover:border-[#424658] hover:bg-[#1B1E29] active:translate-y-[0.5px]',
  outline:
    'bg-transparent text-ink-primary border border-line hover:border-line-strong hover:bg-surface/70',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-surface/70',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[12.5px] rounded-[7px] gap-1.5',
  md: 'h-9 px-3.5 text-[13px] rounded-[8px] gap-2',
  lg: 'h-10 px-4.5 text-[13.5px] rounded-[8px] gap-2',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center whitespace-nowrap font-medium tracking-[-0.01em] transition-all duration-150 ease-craft disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

export function buttonClasses(
  variant: ButtonVariant = 'secondary',
  size: ButtonSize = 'md',
  className?: string
): string {
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: ButtonLinkProps) {
  return <a className={buttonClasses(variant, size, className)} {...props} />;
}
