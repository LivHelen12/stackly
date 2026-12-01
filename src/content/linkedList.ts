import { TRAVERSE_NODES, type InsertEvent, type TraverseEvent } from '../engines/linkedList';
import type { Feedback, ModuleContent } from './types';

export const linkedList: ModuleContent = {
  id: 'linked-list',
  num: '04',
  title: 'Linked list',
  desc: 'Religue os nós sem perder ninguém',
  prerequisite: 'Usa a ideia de ponteiro vista em Memória e ponteiros.',
  concepts: [
    {
      kind: 'concept',
      title: 'Cada nó guarda o endereço do próximo.',
      body: ['Um nó tem duas partes: o ', { accent: 'valor' }, ' e o ', { pointer: 'next' }, ', um ponteiro com o endereço de onde o próximo nó mora.'],
      visuals: [
        {
          type: 'node-table',
          rows: [
            { addr: '0x10', name: 'A', value: '10', next: '0x3A', color: 'accent', nextColor: 'pointer' },
            { addr: '0x3A', name: 'B', value: '20', next: '0x24', color: 'pointer', nextColor: 'double' },
            { addr: '0x24', name: 'C', value: '30', next: 'NULL', color: 'double', nextColor: 'danger' },
          ],
        },
        { type: 'arrow-list', nodes: ['A·10', 'B·20', 'C·30'] },
      ],
      extras: [
        {
          type: 'note',
          label: 'NULL',
          text: 'Um endereço especial que significa “lugar nenhum” (em C vale 0). C é o último, então seu next é NULL: é assim que se sabe que a lista acabou.',
        },
        {
          type: 'note',
          text: [{ code: 'head' }, ' é só um ponteiro para o primeiro nó. Repare que os nós estão espalhados (0x10, 0x3A, 0x24), diferente do array.'],
        },
      ],
    },
    {
      kind: 'concept',
      title: 'Inserir é barato. Achar é que custa.',
      body: 'É o trade-off inverso do array. Nos próximos passos você vai sentir os dois lados.',
      visuals: [
        {
          type: 'compare',
          items: [
            {
              label: 'inserir com o nó anterior em mãos',
              value: 'O(1)',
              color: 'accent',
              text: ['É só ', { pointer: 'religar 2 setas' }, '. Ninguém precisa andar, como no array. Remover também, desde que você tenha o nó anterior.'],
            },
            {
              label: 'chegar a uma posição',
              value: 'O(n)',
              color: 'pointer',
              text: ['Não existe ', { code: 'lista[2]' }, '. Para chegar ao 3º nó, você sai do ', { code: 'head' }, ' e segue ', { code: 'next' }, ' um por um.'],
            },
          ],
        },
      ],
    },
  ],
  play: {
    kind: 'play',
    title: 'Percorra a lista até o fim, e um passo além.',
    intro: ['Comece no ', { code: 'head' }, ' e avance com ', { code: 'atual = atual.next' }, '.'],
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: ['Partindo de ', { code: 'atual = head' }, ', quantos ', { code: 'atual = atual.next' }, ' são precisos para chegar ao 3º nó?'],
      options: ['1', '2', '3'],
      correct: 1,
      right: 'Isso: o head já é o 1º nó, então são 2 passos. Por isso achar a posição k custa O(k).',
      wrong: 'São 2: o head já é o 1º nó. Por isso achar a posição k custa O(k).',
    },
  },
  summary: {
    kind: 'summary',
    title: 'Quando usar linked list',
    sections: [
      {
        heading: 'Use para',
        items: [
          { kind: 'use', text: 'Muitas inserções e remoções onde você já tem o nó em mãos.' },
          { kind: 'use', text: 'Base de outras estruturas: filas, pilhas, listas de adjacência em grafos.' },
        ],
      },
      {
        heading: 'Evite quando',
        items: [
          { kind: 'care', text: 'Precisa de acesso por posição: o 500º nó custa 500 passos.' },
          { kind: 'care', text: 'Religar na ordem errada perde nós.', seen: { insight: 'leak', text: 'Você viu B e C sumirem.' } },
        ],
      },
    ],
    notes: ['Na prática, arrays costumam ganhar mesmo em inserções, porque nós espalhados na memória aproveitam mal o cache do processador.'],
  },
};

export function traverseFeedback(e: TraverseEvent): Feedback {
  switch (e.type) {
    case 'moved':
      return { tone: 'info', text: `atual agora é ${TRAVERSE_NODES[e.to] ?? '?'}. Chegar ao nó ${e.to + 1} custou ${e.steps} passo(s).` };
    case 'reached-null':
      return { tone: 'ok', text: `Chegou em NULL: fim da lista. Foram ${e.steps} passos para atravessar 3 nós.` };
    case 'null-dereference':
      return { tone: 'err', text: 'atual é NULL: não existe atual.next. É o mesmo erro de NULL do módulo Memória e ponteiros.' };
    case 'back-to-head':
      return { tone: 'info', text: 'De volta ao head.' };
  }
}

/** Uma operação pode gerar vários eventos; o mais importante define a mensagem. */
export function insertFeedback(events: readonly InsertEvent[]): Feedback | null {
  if (events.some((e) => e.type === 'solved')) {
    return { tone: 'ok', text: 'Perfeito: A → X → B → C. Primeiro segure o resto da lista, depois religue.' };
  }
  if (events.some((e) => e.type === 'cycle')) {
    return { tone: 'err', text: 'A.next já era X, então X.next = A.next faz X apontar para si mesmo: um ciclo. E B e C continuam perdidos.' };
  }
  const leak = events.find((e) => e.type === 'leak');
  if (leak !== undefined && leak.type === 'leak') {
    return { tone: 'err', text: `A agora aponta para X, mas ninguém aponta para ${leak.lost.join(' e ')}. Viraram vazamento de memória.` };
  }
  const link = events.find((e) => e.type === 'linked');
  if (link !== undefined && link.type === 'linked') {
    return link.from === 'X'
      ? { tone: 'info', text: `X agora aponta para ${link.to ?? 'NULL'}. A lista continua inteira.` }
      : { tone: 'info', text: 'A agora aponta para X.' };
  }
  return null;
}
