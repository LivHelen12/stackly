import { ButtonLink } from '../components/Button';
import { stepsOf, type ModuleContent } from '../content/types';
import { nextModule } from '../content/modules';
import { hrefFor } from '../lib/route';

const NEXT_LABEL = { concept: 'Próximo', play: 'Vamos brincar', challenge: 'Ir para o desafio', summary: 'Ver resumo' } as const;

type Props = { module: ModuleContent; step: number; challengeSolved: boolean; onConclude: () => void };

export function FooterNav({ module, step, challengeSolved, onConclude }: Props) {
  const steps = stepsOf(module);
  const next = steps[step + 1];
  const following = nextModule(module.id);
  const isChallenge = steps[step]?.kind === 'challenge';
  return (
    <footer className="footer-nav">
      <div className="footer-nav__inner">
        {step > 0 && (
          <ButtonLink href={hrefFor({ name: 'module', id: module.id, step: step - 1 })} className="footer-nav__back">
            Voltar
          </ButtonLink>
        )}
        {next !== undefined && isChallenge && !challengeSolved ? (
          // Nada é travado: dá para pular o desafio, mas o destaque só vem quando ele é resolvido.
          <ButtonLink variant="secondary" block href={hrefFor({ name: 'module', id: module.id, step: step + 1 })}>
            Pular para o resumo
          </ButtonLink>
        ) : next !== undefined ? (
          <ButtonLink variant="primary" block href={hrefFor({ name: 'module', id: module.id, step: step + 1 })}>
            {NEXT_LABEL[next.kind]}
          </ButtonLink>
        ) : (
          <ButtonLink
            variant="primary"
            block
            href={following === null ? hrefFor({ name: 'trail' }) : hrefFor({ name: 'module', id: following.id, step: 0 })}
            onClick={onConclude}
          >
            <span className="footer-nav__conclude">
              <span>{following === null ? 'Concluir a Fase 1' : 'Concluir módulo'}</span>
              <span className="footer-nav__next">{following === null ? 'voltar para a trilha' : `próximo: ${following.title}`}</span>
            </span>
          </ButtonLink>
        )}
      </div>
    </footer>
  );
}
