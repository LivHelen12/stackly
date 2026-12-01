import { HEX_DIGITS, hexDigit, hexDistractors, nibbleBits, nibbles, toBinary, toHex, type BitsEvent } from '../engines/bits';
import type { BytesEvent, DataType } from '../engines/bytes';
import { hex } from '../engines/types';
import { shuffle, type Rng } from '../lib/random';
import type { Feedback, ModuleContent, Prediction, Rich } from './types';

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
  desc: 'Bits, hexadecimal e o espaço de int, char e string',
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
          text: [
            'Sobre o ',
            { code: '0x' },
            ': é só um prefixo dizendo “isto está em hexadecimal” (base 16), que usa 0–9 e depois A–F. Cada dígito hex vale 4 bits, então 1 byte = 2 dígitos. Você vai montar isso no Brincar.',
          ],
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
        heading: 'Hexadecimal',
        items: [
          { kind: 'use', text: ['1 dígito hex = 4 bits (um ', { strong: 'nibble' }, '). 1 byte = 8 bits = 2 dígitos: de ', { code: '0x00' }, ' a ', { code: '0xFF' }, '.'] },
          {
            kind: 'use',
            text: ['Binário → hex: agrupe de 4 em 4 a partir da direita e troque cada grupo pelo dígito. ', { code: '0011 1100' }, ' → ', { code: '3' }, ' e ', { code: 'C' }, ' → ', { code: '0x3C' }, '.'],
          },
          {
            kind: 'use',
            text: ['Hex → decimal: dígito da esquerda × 16 + dígito da direita. ', { code: '0x3C' }, ' = 3 × 16 + 12 = ', { accent: '60' }, '.'],
          },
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
          {
            kind: 'care',
            text: ['Um byte sem sinal vai só até 255. ', { code: '255 + 1' }, ' dá a volta para 0 (', { strong: 'overflow' }, ') e ', { code: '0 − 1' }, ' vira 255.'],
            seen: { insight: 'overflow', text: 'Você viu o byte dar a volta no Brincar.' },
          },
        ],
      },
    ],
    table: {
      heading: 'Os 16 dígitos',
      columns: ['Hex', 'Binário', 'Decimal'],
      rows: Array.from(HEX_DIGITS, (digit, n) => [digit, nibbleBits(n), String(n)]),
    },
    notes: [
      'Por que hex? Porque 4 bits viram exatamente 1 dígito: é o jeito curto de escrever bytes, endereços e cores (#5EEAD4).',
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

/** Segunda parte do Brincar e do Desafio: um byte visto bit a bit. */
export const hexPlay = {
  title: 'Ligue os bits e veja o byte em binário, decimal e hex.',
  intro: [
    'Cada bit vale o dobro do vizinho da direita: 1, 2, 4, …, 128. Os 8 bits se dividem em dois grupos de 4 (',
    { strong: 'nibbles' },
    '), e cada grupo vira um dígito hex.',
  ] as Rich,
  hint: 'Toque nos bits para ligar ou desligar.',
} as const;

export const hexChallenge = {
  title: 'Monte o byte pedido.',
  goal: (value: number): Rich => ['Ligue os bits até o byte valer ', { code: '0x' + toHex(value) }, '.'],
  solved: (value: number): Rich => [{ code: '0x' + toHex(value) }, ' = ', { code: toBinary(value) }, ' = ', String(value), '. Byte montado.'],
  again: 'Outro byte',
} as const;

function nibbleExplanation(value: number): Rich {
  const { high, low } = nibbles(value);
  return [{ code: hexDigit(high) }, ' → ', { code: nibbleBits(high) }, ' e ', { code: hexDigit(low) }, ' → ', { code: nibbleBits(low) }, '. Cada dígito vira 4 bits.'];
}

/** Pergunta de previsão com valor sorteado: as alternativas erradas vêm de erros comuns (ver hexDistractors). */
export function hexPrediction(value: number, rng: Rng): Prediction {
  const [swapped, offByOne] = hexDistractors(value);
  const options = shuffle(rng, [value, swapped, offByOne]);
  const explanation = nibbleExplanation(value);
  return {
    question: ['Quanto é ', { code: '0x' + toHex(value) }, ' em binário?'],
    options: options.map(toBinary),
    correct: options.indexOf(value),
    right: ['Isso: ', ...explanation],
    wrong: ['É ', { code: toBinary(value) }, ': ', ...explanation],
  };
}

export function bitsFeedback(e: BitsEvent): Feedback {
  switch (e.type) {
    case 'changed': {
      const { high, low } = nibbles(e.value);
      return {
        tone: 'info',
        text: [{ code: nibbleBits(high) }, ' vira ', { code: hexDigit(high) }, ' e ', { code: nibbleBits(low) }, ' vira ', { code: hexDigit(low) }, ': ', { code: '0x' + toHex(e.value) }, ` = ${e.value}.`],
      };
    }
    case 'overflow':
      return { tone: 'err', text: ['255 + 1 precisaria de 9 bits, mas o byte só tem 8: o bit extra se perde e sobra 0. Isso é um ', { strong: 'overflow' }, '.'] };
    case 'underflow':
      return { tone: 'err', text: ['0 − 1 não cabe num byte sem sinal: ele dá a volta para 255 (', { code: '0xFF' }, '). Isso é um ', { strong: 'underflow' }, '.'] };
    case 'cleared':
      return { tone: 'info', text: 'Todos os bits em 0.' };
  }
}
