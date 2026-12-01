import type { Mode, SQEvent } from '../engines/stackQueue';
import type { Feedback, ModuleContent } from './types';

export const PUT_LABEL: Readonly<Record<Mode, string>> = { stack: 'push', queue: 'enqueue' };
export const TAKE_LABEL: Readonly<Record<Mode, string>> = { stack: 'pop()', queue: 'dequeue()' };

export const stackQueue: ModuleContent = {
  id: 'stack-queue',
  num: '05',
  title: 'Stack e queue',
  desc: 'Quem entra primeiro sai primeiro?',
  concepts: [
    {
      kind: 'concept',
      title: 'Mesmos itens, regras diferentes de saída.',
      body: ['Stack e queue não mudam o que você guarda. Elas só decidem ', { pointer: 'quem sai primeiro' }, '.'],
      visuals: [{ type: 'stack-vs-queue' }],
      extras: [{ type: 'note', text: ['Em ambas, colocar e tirar custa ', { accent: 'O(1)' }, '. O destaque mostra quem sairia agora.'] }],
    },
  ],
  play: {
    kind: 'play',
    title: 'Mesmos itens, regras diferentes de saída.',
    intro: 'Sem regras aqui. Coloque e retire itens nos dois modos e compare a ordem em que eles saem.',
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: ['Numa ', { strong: 'stack' }, ', você faz ', { code: 'push(1)' }, ', ', { code: 'push(2)' }, ', ', { code: 'push(3)' }, ' e um ', { code: 'pop()' }, '. Quem fica no topo?'],
      options: ['1', '2', '3'],
      correct: 1,
      right: 'Isso. O pop() tira o 3, o último a entrar, e o 2 vira o topo.',
      wrong: 'Não. O pop() tira o 3, o último a entrar, então o topo vira o 2.',
    },
  },
  summary: {
    kind: 'summary',
    title: 'Onde elas aparecem',
    sections: [
      {
        heading: 'Stack · LIFO',
        items: [
          { kind: 'use', text: 'Desfazer (Ctrl+Z) e o botão voltar do navegador.' },
          { kind: 'use', text: 'A call stack: cada função chamada é empilhada.' },
          { kind: 'use', text: 'DFS em grafos (Fase 3).' },
        ],
      },
      {
        heading: 'Queue · FIFO',
        items: [
          { kind: 'use', text: 'Fila de impressão e tarefas em background.' },
          { kind: 'use', text: 'Filas de mensagens entre serviços.' },
          { kind: 'use', text: 'BFS em grafos (Fase 3).' },
        ],
      },
      {
        heading: 'Cuidado',
        items: [
          {
            kind: 'care',
            text: 'Tirar de uma estrutura vazia (underflow) ou encher demais (overflow) são erros clássicos.',
            seen: { insight: 'underflow', text: 'Você provocou um underflow.' },
          },
        ],
      },
    ],
    notes: [],
  },
};

export function sqFeedback(e: SQEvent): Feedback {
  switch (e.type) {
    case 'put':
      return { tone: 'info', text: `${e.value} entrou ${e.mode === 'stack' ? 'no topo.' : 'no fim da fila.'}` };
    case 'took':
      return {
        tone: 'info',
        text: `${e.value} saiu ${e.mode === 'stack' ? 'do topo: foi o último a entrar.' : 'da frente: foi o primeiro a entrar.'}`,
      };
    case 'overflow':
      return { tone: 'err', text: 'Cheio! Na vida real seria um stack overflow ou uma fila recusando itens.' };
    case 'underflow':
      return { tone: 'err', text: 'Vazio! Tirar de uma estrutura vazia é um erro (underflow).' };
    case 'mode-changed':
      return { tone: 'info', text: e.mode === 'stack' ? 'Modo stack: entra e sai pelo topo.' : 'Modo queue: entra pelo fim, sai pela frente.' };
    case 'cleared':
      return { tone: 'info', text: 'Limpo.' };
  }
}
