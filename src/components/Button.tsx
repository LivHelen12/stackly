import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type Common = { variant?: ButtonVariant; code?: boolean; block?: boolean; children: ReactNode };

function classes(variant: ButtonVariant, code: boolean, block: boolean, extra?: string): string {
  return ['btn', `btn--${variant}`, code ? 'btn--code' : '', block ? 'btn--block' : '', extra ?? ''].filter(Boolean).join(' ');
}

export function Button({
  variant = 'secondary',
  code = false,
  block = false,
  className,
  type = 'button',
  children,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, code, block, className)} {...rest}>
      {children}
    </button>
  );
}

/** Navegação é sempre <a href>, para funcionar com voltar do navegador, abrir em nova aba e leitores de tela. */
export function ButtonLink({
  variant = 'secondary',
  code = false,
  block = false,
  href,
  className,
  children,
  onClick,
  ariaLabel,
}: Common & { href: string; className?: string; onClick?: () => void; ariaLabel?: string }) {
  return (
    <a href={href} className={classes(variant, code, block, className)} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
