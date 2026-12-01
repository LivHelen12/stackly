import { MAX_TRIES, type BSEvent } from '../engines/binarySearch';
import type { Feedback, ModuleContent } from './types';

export const buscaBinaria: ModuleContent = {
  id: 'busca-binaria',
  num: '06',
  title: 'Busca binária',
  desc: 'Ache o número cortando pela metade',
  concepts: [
    {
      kind: 'concept',
      title: 'Procurar um por um é lento.',
      body: ['A ', { strong: 'busca linear' }, ' olha cada caixinha até achar. Se o alvo for o último, ou não existir, ela olha ', { strong: 'todas' }, '.'],
      visuals: [
        {
          type: 'cells',
          columns: 8,
          cells: [
            { value: '2', tone: 'eliminated' },
            { value: '8', tone: 'eliminated' },
            { value: '12', tone: 'eliminated' },
            { value: '23', tone: 'eliminated' },
            { value: '37', tone: 'eliminated' },
            { value: '41', tone: 'eliminated' },
            { value: '45', tone: 'eliminated' },
            { value: '49', tone: 'found' },
          ],
          caption: 'procurando 49 · 8 olhadas para 8 itens',
        },
      ],
      extras: [{ type: 'note', text: ['O custo cresce junto com os dados: ', { pointer: 'O(n)' }, '. Com 1 milhão de itens, até 1 milhão de olhadas.'] }],
    },
    {
      kind: 'concept',
      title: 'Se está ordenado, corte pela metade.',
      body: ['Olhe o ', { pointer: 'meio' }, '. Se o alvo for maior, a metade esquerda inteira está descartada, sem precisar olhar.'],
      visuals: [
        { type: 'halving', sizes: [16, 8, 4, 2, 1], caption: '4 cortes para 16 itens · no máximo 5 olhadas' },
        {
          type: 'compare',
          items: [
            { label: '1 milhão · linear', value: '1.000.000', color: 'danger' },
            { label: '1 milhão · binária', value: '~20', color: 'accent' },
          ],
        },
      ],
      extras: [{ type: 'note', text: ['Isso é ', { accent: 'O(log n)' }, '. A condição: os dados precisam estar ', { strong: 'ordenados' }, '.'] }],
    },
  ],
  play: {
    kind: 'play',
    title: 'Toque em qualquer número.',
    intro: 'Cada toque compara com o alvo e descarta uma parte. Use “Mostrar o meio” se quiser ver o que o algoritmo faria.',
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: 'Em 16 números ordenados, quantas olhadas a busca binária precisa no pior caso?',
      options: ['4', '5', '8'],
      correct: 1,
      right: 'Isso: 16 → 8 → 4 → 2 → 1 são 4 cortes, e a última olhada confirma. ⌊log₂ 16⌋ + 1 = 5.',
      wrong: 'São 5: 16 → 8 → 4 → 2 → 1 são 4 cortes, e ainda falta olhar o último que sobrou.',
    },
  },
  summary: {
    kind: 'summary',
    title: 'Quando usar busca binária',
    sections: [
      {
        heading: 'Use para',
        items: [
          { kind: 'use', text: 'Dados ordenados consultados muitas vezes.' },
          { kind: 'use', text: ['A ideia está em índices de banco de dados e no ', { code: 'git bisect' }, ', que acha o commit com bug cortando o histórico pela metade.'] },
        ],
      },
      {
        heading: 'Evite quando',
        items: [
          { kind: 'care', text: 'Os dados não estão ordenados. Ordenar só para buscar uma vez custa mais que a busca linear.' },
          { kind: 'care', text: 'A estrutura é uma linked list: sem acesso ao meio em O(1), a vantagem some.' },
        ],
      },
    ],
    notes: ['Isso fecha a Fase 1: memória, as duas estruturas básicas, as regras de saída e o primeiro algoritmo de verdade.'],
  },
};

export function bsFeedback(e: BSEvent, target: number): Feedback | null {
  switch (e.type) {
    case 'found':
      return e.withinIdeal
        ? { tone: 'ok', text: `Achou em ${e.tries} tentativa(s). Isso é O(log n).` }
        : { tone: 'warn', text: `Achou em ${e.tries} tentativas. Escolhendo sempre o meio, seriam no máximo ${MAX_TRIES}.` };
    case 'discarded':
      return {
        tone: 'info',
        text: `${target} ${e.side === 'left' ? '>' : '<'} ${e.value}: tudo à ${e.side === 'left' ? 'esquerda' : 'direita'} de [${e.index}], inclusive, foi descartado.`,
      };
    case 'already-discarded':
      return { tone: 'warn', text: `[${e.index}] já foi descartado: o alvo não pode estar ali.` };
    case 'out-of-tries':
      return { tone: 'err', text: 'Acabaram as 5 tentativas. Dica: meio = (lo + hi) / 2, arredondando para baixo.' };
    case 'middle':
      return { tone: 'warn', text: `meio = (${e.lo} + ${e.hi}) / 2 = ${e.mid}. Tente o índice destacado.` };
    case 'new-target':
      return { tone: 'info', text: `Novo alvo: ${e.value}. Toque num número para começar.` };
    case 'finished':
      return null;
  }
}
