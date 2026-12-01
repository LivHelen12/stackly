import type { Inline, Rich as RichText } from '../content/types';

function renderInline(part: Inline, key: number) {
  if (typeof part === 'string') return part;
  if ('em' in part) return <em key={key}>{part.em}</em>;
  if ('strong' in part) return <strong key={key}>{part.strong}</strong>;
  if ('code' in part) return <code key={key} className="rich-code">{part.code}</code>;
  if ('accent' in part) return <strong key={key} className="rich-accent">{part.accent}</strong>;
  return <strong key={key} className="rich-pointer">{part.pointer}</strong>;
}

/** Renderiza texto com ênfases como elementos React. Nunca usa innerHTML. */
export function Rich({ text }: { text: RichText }) {
  if (typeof text === 'string') return <>{text}</>;
  return <>{text.map(renderInline)}</>;
}

/** Versão em texto puro, para aria-label e testes. */
export function richToString(text: RichText): string {
  if (typeof text === 'string') return text;
  return text
    .map((p) => {
      if (typeof p === 'string') return p;
      if ('em' in p) return p.em;
      if ('strong' in p) return p.strong;
      if ('code' in p) return p.code;
      if ('accent' in p) return p.accent;
      return p.pointer;
    })
    .join('');
}
