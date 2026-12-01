import { useId } from 'react';
import type { Prediction } from '../content/types';
import { Rich } from './Rich';
import { Tag } from './Tag';

type Props = { prediction: Prediction; answer: number | null; onAnswer: (index: number) => void };

/** Recall ativo: responder de cabeça antes de mexer. Não é registrado em lugar nenhum. */
export function PredictionCard({ prediction, answer, onAnswer }: Props) {
  const questionId = useId(); // pode haver mais de um cartão na tela
  const answered = answer !== null;
  const correct = answer === prediction.correct;
  const state = !answered ? 'pending' : correct ? 'right' : 'wrong';
  return (
    <div className={`prediction prediction--${state}`}>
      <div className="prediction__head">
        <Tag tone={!answered ? 'pointer' : correct ? 'accent' : 'danger'}>{!answered ? 'PREVISÃO' : correct ? 'ACERTOU' : 'ERROU'}</Tag>
        <span className="prediction__hint">Antes de mexer, responda de cabeça</span>
      </div>
      <p className="prediction__question" id={questionId}>
        <Rich text={prediction.question} />
      </p>
      <div className="prediction__options" role="group" aria-labelledby={questionId}>
        {prediction.options.map((opt, i) => {
          const isRight = answered && i === prediction.correct;
          const isChosenWrong = answered && i === answer && !correct;
          return (
            <button
              key={opt}
              type="button"
              className={['prediction__option', isRight ? 'is-right' : '', isChosenWrong ? 'is-wrong' : ''].filter(Boolean).join(' ')}
              onClick={() => onAnswer(i)}
              disabled={answered}
              aria-pressed={answer === i}
            >
              {opt}
              {isRight && <span className="visually-hidden"> (resposta certa)</span>}
            </button>
          );
        })}
      </div>
      <p className="prediction__feedback" aria-live="polite">
        {answered && <Rich text={correct ? prediction.right : prediction.wrong} />}
      </p>
    </div>
  );
}
