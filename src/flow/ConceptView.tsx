import { ConceptExtra, ConceptVisual } from '../components/ConceptVisual';
import { Rich } from '../components/Rich';
import type { ConceptSlide, Rich as RichText } from '../content/types';

type Props = { slide: ConceptSlide; index: number; total: number; prerequisite?: RichText | undefined };

export function ConceptView({ slide, index, total, prerequisite }: Props) {
  return (
    <article className="reading">
      <p className="eyebrow">{total > 1 ? `CONCEITO · ${index + 1}/${total}` : 'CONCEITO'}</p>
      <h1 className="slide-title" tabIndex={-1} data-autofocus>
        {slide.title}
      </h1>
      {prerequisite !== undefined && index === 0 && (
        <p className="prereq">
          <span className="eyebrow eyebrow--pointer">ANTES</span> <Rich text={prerequisite} />
        </p>
      )}
      <p className="slide-body">
        <Rich text={slide.body} />
      </p>
      {slide.visuals.map((v, i) => (
        <ConceptVisual key={i} visual={v} />
      ))}
      {slide.extras?.map((e, i) => <ConceptExtra key={i} extra={e} />)}
    </article>
  );
}
