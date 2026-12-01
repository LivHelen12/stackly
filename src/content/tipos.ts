import type { BytesEvent, DataType } from '../engines/bytes';
import { hex } from '../engines/types';
import type { Feedback, ModuleContent } from './types';

export const TYPE_LABEL: Readonly<Record<DataType, string>> = {
  char: 'char',
  int: 'int',
  double: 'double',
  string: 'string "oi"',
};

export const tipos: ModuleContent = {
  id: 'tipos',
  num: '01',
  title: 'Bytes e tipos',
  desc: 'Quanto espaço ocupam int, char e string',
  concepts: [
    {
      kind: 'concept',
      title: 'A memória é medida em bytes.',
      body: [
        'Um ',
        { strong: 'byte' },
        ' é a menor caixinha que tem endereço próprio. Ele guarda 8 bits, ou seja, um número de ',
        { accent: '0 a 255' },
        '.',
      ],
      visuals: [
        {
          type: 'cells',
          columns: 8,
          cells: [
            { value: '0', addr: '0x00' },
            { value: '0', addr: '0x01' },
            { value: '0', addr: '0x02' },
            { value: '42', addr: '0x03', tone: 'pointed' },
            { value: '0', addr: '0x04' },
            { value: '0', addr: '0x05' },
            { value: '0', addr: '0x06' },
            { value: '0', addr: '0x07' },
          ],
          caption: ['o byte ', { pointer: '0x03' }, ' guarda 42 = ', { code: '00101010' }, ' em bits'],
        },
      ],
      extras: [
        {
          type: 'cheatsheet',
          text: ['Sobre o ', { code: '0x' }, ': é só um prefixo dizendo “isto está em hexadecimal” (base 16), que usa 0–9 e depois A–F.'],
          pairs: [
            ['0x09', '9'],
            ['0x0A', '10'],
            ['0x0F', '15'],
            ['0x10', '16'],
          ],
        },
      ],
    },
    {
      kind: 'concept',
      title: 'Cada tipo ocupa um número fixo de bytes.',
      body: ['Um número que vai até 255 cabe em 1 byte. Números maiores precisam de vários bytes ', { strong: 'seguidos' }, '.'],
      visuals: [
        {
          type: 'type-bars',
          bars: [
            { name: 'char', size: 1, sample: "'A'", color: 'accent' },
            { name: 'bool', size: 1, sample: 'true', color: 'accent' },
            { name: 'int', size: 4, sample: '1000000', color: 'pointer' },
            { name: 'double', size: 8, sample: '3.14', color: 'double' },
          ],
        },
      ],
      extras: [
        {
          type: 'note',
          text: ['Tamanhos típicos em C nos computadores de hoje. O endereço de uma variável é o endereço do seu ', { strong: 'primeiro' }, ' byte.'],
        },
      ],
    },
    {
      kind: 'concept',
      title: 'Uma string é uma fileira de chars.',
      body: [
        'Cada letra vira um número (tabela ASCII) e ocupa 1 byte. No fim vem um byte especial, ',
        { code: '\\0' },
        ', que avisa “a string acabou”.',
      ],
      visuals: [
        {
          type: 'cells',
          columns: 3,
          cells: [
            { value: 'o', sub: '111', addr: '0x20', tone: 'string' },
            { value: 'i', sub: '105', addr: '0x21', tone: 'string' },
            { value: '\\0', sub: '0', addr: '0x22', tone: 'string' },
          ],
          caption: '2 letras → 3 bytes',
        },
      ],
      extras: [
        { type: 'code', code: 'char nome[] = "oi";' },
        {
          type: 'note',
          text: [
            'Em JavaScript e Python a string guarda o próprio tamanho e usa Unicode (UTF-8): ',
            { code: '"ã"' },
            ' ocupa 2 bytes. A ideia de bytes em sequência é a mesma.',
          ],
        },
      ],
    },
  ],
  play: {
    kind: 'play',
    title: 'Crie variáveis e veja onde cada uma começa.',
    intro: 'Você tem 16 bytes. Cada variável ocupa bytes seguidos a partir do primeiro livre.',
  },
  challenge: {
    kind: 'challenge',
    prediction: {
      question: ['Quantos bytes a string ', { code: '"oi"' }, ' ocupa na memória, em C?'],
      options: ['2', '3', '4'],
      correct: 1,
      right: ['Isso: o, i e o ', { code: '\\0' }, ' que marca o fim.'],
      wrong: ['São 3: o, i e o ', { code: '\\0' }, ' que marca o fim.'],
    },
  },
  summary: {
    kind: 'summary',
    title: 'O que levar daqui',
    sections: [
      {
        heading: 'Em uma frase',
        items: [
          { kind: 'use', text: 'Memória = bytes numerados. Endereço = o número do byte.' },
          { kind: 'use', text: ['O tipo diz quantos bytes ler: ', { code: 'char' }, ' 1, ', { code: 'int' }, ' 4, ', { code: 'double' }, ' 8.'] },
          { kind: 'use', text: ['String = chars em sequência + ', { code: '\\0' }, ' no fim.'] },
        ],
      },
      {
        heading: 'Cuidado',
        items: [
          {
            kind: 'care',
            text: [
              'Escrever uma string maior que o espaço reservado invade os bytes vizinhos. Isso é um ',
              { strong: 'buffer overflow' },
              ', uma das falhas de segurança mais clássicas.',
            ],
            seen: { insight: 'out-of-memory', text: 'Você viu o espaço acabar no Brincar.' },
          },
        ],
      },
    ],
    notes: [
      'Na vida real o compilador às vezes deixa bytes vazios entre variáveis (alinhamento) para o processador ler mais rápido. Aqui simplificamos.',
    ],
  },
};

export function bytesFeedback(e: BytesEvent): Feedback | null {
  switch (e.type) {
    case 'allocated':
      return {
        tone: 'info',
        text: [
          { code: e.alloc.name },
          ` é um ${TYPE_LABEL[e.alloc.type]}: começa em `,
          { pointer: hex(e.alloc.start) },
          ` e ocupa ${e.alloc.size} byte(s).`,
        ],
      };
    case 'out-of-memory':
      return { tone: 'err', text: `Não cabe: faltam ${e.missing} byte(s). Seria um “out of memory” em miniatura.` };
    case 'filled':
      return null; // tratado pelo desafio
    case 'freed':
      return { tone: 'info', text: 'Memória liberada. Os 16 bytes estão livres de novo.' };
  }
}
