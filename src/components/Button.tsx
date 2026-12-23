import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-peach text-peach-ink shadow-pill hover:bg-peach-hover',
  secondary: 'border border-teal/25 bg-white text-teal shadow-sm hover:border-teal/50',
  ghost: 'bg-transparent text-teal hover:bg-teal/5',
  danger: 'bg-coral text-white hover:bg-[#8F382F]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', className = ''): string {
  return [
    'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-medium transition-colors duration-150',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variantClasses[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', className = '', type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClasses(variant, className)} {...rest} />;
});
