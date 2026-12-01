import type { MouseEvent } from 'react';

/** As rotas usam o hash, então o atalho foca o título da tela em vez de mudar a URL. */
export function SkipLink() {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  };
  return (
    <a className="skip-link" href="#conteudo" onClick={onClick}>
      Pular para o conteúdo
    </a>
  );
}
