import { ButtonLink } from '../components/Button';
import { hrefFor } from '../lib/route';

export function NotFound() {
  return (
    <main id="conteudo" className="reading reading--page">
      <p className="eyebrow eyebrow--danger">404</p>
      <h1 className="summary-title" tabIndex={-1} data-autofocus>
        Este endereço não aponta para nada.
      </h1>
      <p className="slide-body">Como um ponteiro NULL: nada mora aqui.</p>
      <ButtonLink variant="primary" href={hrefFor({ name: 'trail' })}>
        Voltar para a trilha
      </ButtonLink>
    </main>
  );
}
