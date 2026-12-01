import { addressOf, type DerefOp, type MemoryEvent } from '../engines/memory';
import { hex } from '../engines/types';
import type { Feedback, ModuleContent } from './types';

export const OP_LABEL: Readonly<Record<DerefOp, string>> = { add1: '*p += 1', mul2: '*p *= 2' };

export const memoria: ModuleContent = {
  id: 'memoria',
  num: '02',
  title: 'Memória e ponteiros',
  desc: 'Endereços e setas que apontam',
  concepts: [
    {
      kind: 'concept',
      title: 'A memória é uma fileira de caixinhas.',
      body: ['Cada caixinha guarda um valor e tem um número fixo que nunca muda: o ', { pointer: 'endereço' }, '.'],
      visuals: [
        {
          type: 'cells',
          columns: 5,
          cells: [
            { value: '12', addr: '0x00' },
            { value: '7', addr: '0x04' },
            { value: '25', addr: '0x08' },
            { value: '42', addr: '0x0C' },
            { value: '3', addr: '0x10' },
          ],
          caption: ['Um ', { code: 'int' }, ' ocupa 4 bytes, por isso os endereços pulam de 4 em 4 (+4).'],
        },
      ],
      extras: [{ type: 'note', label: '0x', text: 'Endereços costumam ser escritos em hexadecimal (base 16).' }],
    },
    {
      kind: 'concept',
      title: 'Uma variável é um apelido para uma caixinha.',
      body: [
        'O processador não conhece ',
        { code: 'idade' },
        '. Ele só conhece ',
        { pointer: '0x08' },
        '. O nome existe para ',
        { strong: 'você' },
        '; o compilador traduz um no outro.',
      ],
      visuals: [
        {
          type: 'cells',
          columns: 5,
          cells: [
            { value: '12', addr: '0x00' },
            { value: '7', addr: '0x04' },
            { value: '25', addr: '0x08', label: 'idade', tone: 'pointed' },
            { value: '42', addr: '0x0C' },
            { value: '3', addr: '0x10' },
          ],
        },
      ],
      extras: [{ type: 'code', code: 'int idade = 25;' }],
    },
    {
      kind: 'concept',
      title: 'Um ponteiro guarda um endereço.',
      body: ['É uma variável como outra qualquer, mas o valor dentro dela é o ', { pointer: 'endereço' }, ' de outra caixinha.'],
      visuals: [{ type: 'pointer', pointer: { name: 'p', value: '0x08' }, target: { name: 'idade', value: '25', addr: '0x08' } }],
      extras: [
        {
          type: 'symbols',
          items: [
            { symbol: '&', meaning: '“endereço de”', example: 'p = &idade' },
            { symbol: '*', meaning: '“o que mora lá”', example: '*p = 26', effect: 'muda idade' },
          ],
        },
        {
          type: 'note',
          label: 'Analogia',
          text: 'Anotar o endereço de uma casa num papel, em vez de construir uma cópia dela. Quem tem o papel chega à casa original.',
        },
      ],
    },
  ],
  play: {
    kind: 'play',
    title: 'Aponte e mexa pelo endereço.',
    intro: ['Sem regras. Toque numa célula para apontar ', { pointer: 'p' }, ' para ela e mude o valor pelo ponteiro.'],
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: ['p aponta para uma célula que vale 7. Depois de ', { code: '*p *= 2' }, ', o que muda?'],
      options: ['p passa a valer 14', 'A célula apontada vale 14', 'Nada muda'],
      correct: 1,
      right: ['Isso. ', { code: '*p' }, ' é “o que mora lá”: muda a célula, e p continua guardando o mesmo endereço.'],
      wrong: ['Não. ', { code: '*p' }, ' é “o que mora lá”: quem vira 14 é a célula, e p continua guardando o mesmo endereço.'],
    },
  },
  summary: {
    kind: 'summary',
    title: 'Quando usar ponteiros',
    sections: [
      {
        heading: 'Use para',
        items: [
          { kind: 'use', text: 'Compartilhar dados grandes sem copiá-los.' },
          { kind: 'use', text: 'Ligar pedaços de memória: é assim que nascem listas, árvores e grafos.' },
        ],
      },
      {
        heading: 'Cuidados',
        items: [
          {
            kind: 'care',
            text: [{ strong: 'NULL' }, ': usar ', { code: '*p' }, ' sem destino derruba o programa.'],
            seen: { insight: 'null-dereference', text: 'Você viu isso acontecer.' },
          },
          { kind: 'care', text: 'Ponteiro solto: apontar para memória já liberada.' },
          { kind: 'care', text: 'Vazamento: memória que ninguém aponta nunca é devolvida.' },
        ],
      },
    ],
    notes: ['Em JavaScript, Python ou Java você não vê ponteiros, mas toda referência a objeto funciona assim por baixo.'],
  },
};

export function memoryFeedback(e: MemoryEvent): Feedback {
  switch (e.type) {
    case 'pointed':
      return { tone: 'info', text: [{ code: `p = &mem[${hex(addressOf(e.index))}]` }, ': p guarda o endereço, não o valor.'] };
    case 'changed':
      return {
        tone: 'info',
        text: [{ code: OP_LABEL[e.op] }, `: mem[${hex(addressOf(e.index))}] foi de ${e.before} para ${e.after}.`],
      };
    case 'null-dereference':
      return { tone: 'err', text: 'Erro: p é NULL. Desreferenciar NULL derruba o programa (segfault).' };
    case 'nulled':
      return { tone: 'info', text: ['p agora não aponta para nada. Tente usar ', { code: '*p' }, '.'] };
  }
}
