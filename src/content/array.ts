import type { ArrayEvent, SortedEvent } from '../engines/array';
import type { Feedback, ModuleContent } from './types';

export const array: ModuleContent = {
  id: 'array',
  num: '03',
  title: 'Array',
  desc: 'Leitura instantânea, inserção cara',
  prerequisite: ['Usa o tamanho do ', { code: 'int' }, ' (4 bytes) visto em Bytes e tipos.'],
  concepts: [
    {
      kind: 'concept',
      title: 'Um array é uma fileira de caixinhas coladas.',
      body: ['Os elementos ficam ', { strong: 'lado a lado' }, ', sem buracos. Por isso dá para calcular onde qualquer um está, sem procurar.'],
      visuals: [
        {
          type: 'cells',
          columns: 5,
          cells: [
            { label: '[0]', value: '4', addr: '0x00', sub: 'byte 0' },
            { label: '[1]', value: '8', addr: '0x04', sub: 'byte 4' },
            { label: '[2]', value: '15', addr: '0x08', sub: 'byte 8' },
            { label: '[3]', value: '16', addr: '0x0C', sub: 'byte 12', tone: 'pointed' },
            { label: '[4]', value: '23', addr: '0x10', sub: 'byte 16' },
          ],
        },
      ],
      extras: [
        {
          type: 'walkthrough',
          title: ['Como achar o ', { code: '[3]' }],
          steps: [
            ['O array começa no byte ', { pointer: '0x00' }, '. É lá que mora o ', { code: '[0]' }, '.'],
            ['Antes do ', { code: '[3]' }, ' existem 3 itens: ', { code: '[0]' }, ', ', { code: '[1]' }, ' e ', { code: '[2]' }, '.'],
            ['Cada item é um ', { code: 'int' }, ' e ocupa 4 bytes.'],
            ['Então é só pular 3 × 4 = ', { strong: '12 bytes' }, '.'],
            ['0 + 12 = byte 12, que em hexadecimal se escreve ', { pointer: '0x0C' }, '.'],
          ],
          rule: 'endereço = início + índice × tamanho',
          footer: ['São sempre essas mesmas contas, tenha o array 5 ou 5 milhões de itens. Por isso o acesso é ', { accent: 'O(1)' }, ': tempo constante.'],
        },
      ],
    },
    {
      kind: 'concept',
      title: 'Abrir espaço no meio custa caro.',
      body: ['Como não há buracos, inserir no meio obriga todo mundo à direita a ', { pointer: 'andar uma casa' }, '.'],
      visuals: [
        {
          type: 'before-after',
          before: {
            label: 'antes · inserir 99 em [1]',
            cells: [{ value: '4' }, { value: '8' }, { value: '15' }, { value: '16' }],
          },
          after: {
            label: 'depois',
            cells: [{ value: '4' }, { value: '99', tone: 'new' }, { value: '8', tone: 'moved' }, { value: '15', tone: 'moved' }, { value: '16', tone: 'moved' }],
          },
          caption: '3 deslocamentos',
        },
      ],
      extras: [
        {
          type: 'note',
          text: ['No pior caso (inserir no início), ', { strong: 'todos' }, ' os n elementos andam: ', { pointer: 'O(n)' }, '. No fim, ninguém anda.'],
        },
      ],
    },
  ],
  play: {
    kind: 'play',
    title: 'Leia e insira. Compare o custo.',
    intro: 'Toque num índice para ler. Insira no início, no meio ou no fim e veja quantos elementos andam.',
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: 'Inserir no início de um array com n itens desloca quantos elementos?',
      options: ['0', '1', 'n'],
      correct: 2,
      right: ['Isso: todos andam uma casa. É ', { pointer: 'O(n)' }, '.'],
      wrong: ['São n: todos andam uma casa para abrir o [0]. É ', { pointer: 'O(n)' }, '.'],
    },
  },
  summary: {
    kind: 'summary',
    title: 'Quando usar arrays',
    sections: [
      {
        heading: 'Use para',
        items: [
          { kind: 'use', text: ['Acessar por índice: ', { accent: 'O(1)' }, '.'] },
          { kind: 'use', text: 'Percorrer em ordem: elementos colados são rápidos para o cache do processador.' },
          { kind: 'use', text: 'Adicionar sempre no fim.' },
        ],
      },
      {
        heading: 'Evite quando',
        items: [
          {
            kind: 'care',
            text: ['Insere ou remove muito no início ou no meio: ', { pointer: 'O(n)' }, ' a cada vez.'],
            seen: { insight: 'shifted', text: 'Você viu os elementos andando.' },
          },
        ],
      },
    ],
    notes: [['O ', { code: 'Array' }, ' do JavaScript e a ', { code: 'list' }, ' do Python são arrays dinâmicos: quando enchem, alocam um bloco maior e copiam tudo.']],
  },
};

export function arrayFeedback(e: ArrayEvent): Feedback {
  switch (e.type) {
    case 'read':
      return { tone: 'ok', text: [{ code: `arr[${e.index}] = ${e.value}` }, `. Endereço = 0 + ${e.index} × 4 = byte ${e.byte}.`] };
    case 'out-of-bounds':
      return { tone: 'err', text: [{ code: `arr[${e.index}]` }, ' está fora do tamanho atual: ler aqui é comportamento indefinido.'] };
    case 'inserted':
      return e.shifts === 0
        ? { tone: 'ok', text: 'Inseriu no fim: ninguém precisou se mexer.' }
        : { tone: 'warn', text: `Para abrir o [${e.index}], ${e.shifts} elemento(s) andaram uma casa.` };
    case 'full':
      return { tone: 'err', text: 'Array cheio! Um array dinâmico alocaria um bloco maior e copiaria os 8 elementos.' };
  }
}

export function sortedFeedback(e: SortedEvent): Feedback | null {
  switch (e.type) {
    case 'inserted':
      return e.shifts === 0
        ? { tone: 'ok', text: `${e.value} entrou no [${e.index}] sem deslocar ninguém.` }
        : { tone: 'warn', text: `${e.value} entrou no [${e.index}]: ${e.shifts} elemento(s) andaram.` };
    case 'finished':
      return e.total === e.minimum
        ? { tone: 'ok', text: `Custo mínimo: ${e.total} deslocamento(s). Inserir em ordem crescente nunca empurra quem acabou de entrar.` }
        : { tone: 'err', text: `Gastou ${e.total}, mas dá para fazer com ${e.minimum}. Dica: quem entrou antes pode ser empurrado por quem entra depois.` };
    case 'not-pending':
      return null;
  }
}
