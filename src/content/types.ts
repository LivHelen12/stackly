import type { ModuleId } from './moduleIds';

/** Texto com ênfases, sem HTML: renderizado por <Rich>, nunca por innerHTML. */
export type Inline =
  | string
  | { readonly em: string }
  | { readonly strong: string }
  | { readonly code: string }
  | { readonly accent: string }
  | { readonly pointer: string };

export type Rich = string | readonly Inline[];

export type FeedbackTone = 'info' | 'ok' | 'warn' | 'err';
export type Feedback = { readonly tone: FeedbackTone; readonly text: Rich };

export type CellTone = 'normal' | 'pointed' | 'empty' | 'moved' | 'new' | 'eliminated' | 'string' | 'double' | 'found';

export type CellSpec = {
  readonly value: string;
  readonly addr?: string;
  readonly label?: string;
  readonly sub?: string;
  readonly tone?: CellTone;
};

export type ColorToken = 'accent' | 'pointer' | 'double' | 'string' | 'danger' | 'muted';

export type Visual =
  | { readonly type: 'cells'; readonly cells: readonly CellSpec[]; readonly caption?: Rich; readonly columns?: number }
  | {
      readonly type: 'before-after';
      readonly before: { readonly label: string; readonly cells: readonly CellSpec[] };
      readonly after: { readonly label: string; readonly cells: readonly CellSpec[] };
      readonly caption?: Rich;
    }
  | {
      readonly type: 'type-bars';
      readonly bars: readonly { readonly name: string; readonly size: number; readonly sample: string; readonly color: ColorToken }[];
    }
  | {
      readonly type: 'pointer';
      readonly pointer: { readonly name: string; readonly value: string };
      readonly target: { readonly name: string; readonly value: string; readonly addr: string };
    }
  | {
      readonly type: 'node-table';
      readonly rows: readonly {
        readonly addr: string;
        readonly name: string;
        readonly value: string;
        readonly next: string;
        readonly color: ColorToken;
        readonly nextColor: ColorToken;
      }[];
    }
  | { readonly type: 'arrow-list'; readonly nodes: readonly string[] }
  | { readonly type: 'stack-vs-queue' }
  | { readonly type: 'halving'; readonly sizes: readonly number[]; readonly caption: Rich }
  | {
      readonly type: 'compare';
      readonly items: readonly { readonly label: string; readonly value: string; readonly color: ColorToken; readonly text?: Rich }[];
    };

export type Extra =
  | { readonly type: 'note'; readonly label?: string; readonly text: Rich }
  | { readonly type: 'code'; readonly code: string }
  | { readonly type: 'cheatsheet'; readonly text: Rich; readonly pairs: readonly (readonly [string, string])[] }
  | {
      readonly type: 'symbols';
      readonly items: readonly { readonly symbol: string; readonly meaning: string; readonly example: string; readonly effect?: string }[];
    }
  | {
      readonly type: 'walkthrough';
      readonly title: Rich;
      readonly steps: readonly Rich[];
      readonly rule: string;
      readonly footer: Rich;
    };

export type ConceptSlide = {
  readonly kind: 'concept';
  readonly title: string;
  readonly body: Rich;
  readonly visuals: readonly Visual[];
  readonly extras?: readonly Extra[];
};

/** Algo que o usuário provocou e que o Resumo pode citar ("Você viu isso acontecer"). */
export type Insight = 'null-dereference' | 'shifted' | 'leak' | 'underflow' | 'overflow' | 'out-of-memory';

export type PlayStep = { readonly kind: 'play'; readonly title: string; readonly intro: Rich };

export type Prediction = {
  readonly question: Rich;
  readonly options: readonly string[];
  readonly correct: number;
  readonly right: Rich;
  readonly wrong: Rich;
};

export type ChallengeStep = { readonly kind: 'challenge'; readonly prediction: Prediction };

export type SummaryItem = {
  readonly kind: 'use' | 'care';
  readonly text: Rich;
  readonly seen?: { readonly insight: Insight; readonly text: string };
};

/** Tabela de consulta no Resumo (ex.: 0–F em binário e decimal). Renderizada como <table>. */
export type ReferenceTable = {
  readonly heading: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
};

export type SummaryStep = {
  readonly kind: 'summary';
  readonly title: string;
  readonly sections: readonly { readonly heading: string; readonly items: readonly SummaryItem[] }[];
  readonly table?: ReferenceTable;
  readonly notes: readonly Rich[];
};

export type Step = ConceptSlide | PlayStep | ChallengeStep | SummaryStep;

export type ModuleContent = {
  readonly id: ModuleId;
  readonly num: string;
  readonly title: string;
  readonly desc: string;
  /** Linha de pré-requisito no primeiro conceito (ordem livre, mas com contexto). */
  readonly prerequisite?: Rich;
  readonly concepts: readonly ConceptSlide[];
  readonly play: PlayStep;
  readonly challenge: ChallengeStep;
  readonly summary: SummaryStep;
};

export function stepsOf(m: ModuleContent): readonly Step[] {
  return [...m.concepts, m.play, m.challenge, m.summary];
}

export function stepLabel(m: ModuleContent, index: number): string {
  const step = stepsOf(m)[index];
  if (step === undefined) return '';
  switch (step.kind) {
    case 'concept':
      return m.concepts.length > 1 ? `Conceito ${index + 1}` : 'Conceito';
    case 'play':
      return 'Brincar';
    case 'challenge':
      return 'Desafio';
    case 'summary':
      return 'Resumo';
  }
}
