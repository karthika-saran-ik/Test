import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface QuickFireCardProps {
  question: string;
  type: 'choice' | 'truefalse' | 'number' | 'dragmatch';
  options?: string[];
  correct: string | number | boolean;
  explanation: string;
  onAnswer: (correct: boolean) => void;
}

/* ── Choice Grid ────────────────────────────────────── */

function ChoiceGrid({
  options,
  correct,
  explanation,
  onAnswer,
}: {
  options: string[];
  correct: string | number | boolean;
  explanation: string;
  onAnswer: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const answered = selected !== null;

  const handleTap = useCallback(
    (option: string) => {
      if (answered) return;
      setSelected(option);
      const isCorrect = String(option) === String(correct);
      setTimeout(() => onAnswer(isCorrect), 1500);
    },
    [answered, correct, onAnswer]
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => {
          const isThis = selected === opt;
          const isCorrect = String(opt) === String(correct);
          let bg = 'bg-[var(--bg-elevated)]';
          let border = 'border-[var(--border)]';

          if (answered && isThis && isCorrect) {
            bg = 'bg-[var(--accent-secondary)]/15';
            border = 'border-[var(--accent-secondary)]';
          } else if (answered && isThis && !isCorrect) {
            bg = 'bg-[var(--accent-warm)]/15';
            border = 'border-[var(--accent-warm)]';
          } else if (answered && isCorrect) {
            bg = 'bg-[var(--accent-secondary)]/10';
            border = 'border-[var(--accent-secondary)]/50';
          }

          return (
            <motion.button
              key={opt}
              onClick={() => handleTap(opt)}
              animate={
                answered && isThis && !isCorrect
                  ? { x: [-4, 4, -4, 4, 0] }
                  : {}
              }
              transition={{ duration: 0.4 }}
              disabled={answered}
              className={`
                min-h-[52px] rounded-xl border ${border} ${bg}
                px-4 py-3 text-sm font-medium text-[var(--text-primary)]
                transition-colors hover:border-[var(--accent-primary)]
                disabled:cursor-default
              `}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>

      {answered && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg bg-[var(--bg-elevated)] p-3 text-[13px] leading-relaxed text-[var(--text-secondary)]"
        >
          {explanation}
        </motion.p>
      )}
    </div>
  );
}

/* ── True / False ───────────────────────────────────── */

function TrueFalseButtons({
  correct,
  explanation,
  onAnswer,
}: {
  correct: string | number | boolean;
  explanation: string;
  onAnswer: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<boolean | null>(null);
  const answered = selected !== null;

  const handleTap = useCallback(
    (value: boolean) => {
      if (answered) return;
      setSelected(value);
      const isCorrect = value === correct;
      setTimeout(() => onAnswer(isCorrect), 1500);
    },
    [answered, correct, onAnswer]
  );

  const btnClass = (value: boolean) => {
    let bg = 'bg-[var(--bg-elevated)]';
    let border = 'border-[var(--border)]';
    const isCorrectAnswer = value === correct;

    if (answered && selected === value && isCorrectAnswer) {
      bg = 'bg-[var(--accent-secondary)]/15';
      border = 'border-[var(--accent-secondary)]';
    } else if (answered && selected === value && !isCorrectAnswer) {
      bg = 'bg-[var(--accent-warm)]/15';
      border = 'border-[var(--accent-warm)]';
    } else if (answered && isCorrectAnswer) {
      bg = 'bg-[var(--accent-secondary)]/10';
      border = 'border-[var(--accent-secondary)]/50';
    }

    return `min-h-[52px] w-full rounded-xl border ${border} ${bg} px-4 py-3 text-base font-bold text-[var(--text-primary)] transition-colors disabled:cursor-default`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <motion.button
          onClick={() => handleTap(true)}
          animate={
            answered && selected === true && true !== correct
              ? { x: [-4, 4, -4, 4, 0] }
              : {}
          }
          transition={{ duration: 0.4 }}
          disabled={answered}
          className={btnClass(true)}
        >
          TRUE
        </motion.button>
        <motion.button
          onClick={() => handleTap(false)}
          animate={
            answered && selected === false && false !== correct
              ? { x: [-4, 4, -4, 4, 0] }
              : {}
          }
          transition={{ duration: 0.4 }}
          disabled={answered}
          className={btnClass(false)}
        >
          FALSE
        </motion.button>
      </div>

      {answered && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg bg-[var(--bg-elevated)] p-3 text-[13px] leading-relaxed text-[var(--text-secondary)]"
        >
          {explanation}
        </motion.p>
      )}
    </div>
  );
}

/* ── Number Input ───────────────────────────────────── */

function NumberInput({
  correct,
  explanation,
  onAnswer,
}: {
  correct: string | number | boolean;
  explanation: string;
  onAnswer: (correct: boolean) => void;
}) {
  const [value, setValue] = useState('');
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSubmit = useCallback(() => {
    if (answered || value.trim() === '') return;
    const match = String(value).trim() === String(correct).trim();
    setIsCorrect(match);
    setAnswered(true);
    setTimeout(() => onAnswer(match), 1500);
  }, [answered, value, correct, onAnswer]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <motion.input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          disabled={answered}
          animate={
            answered && !isCorrect ? { x: [-4, 4, -4, 4, 0] } : {}
          }
          transition={{ duration: 0.4 }}
          className={`
            flex-1 rounded-xl border bg-[var(--bg-elevated)] px-4 py-3
            text-center font-mono text-lg text-[var(--text-primary)]
            outline-none transition-colors
            focus:border-[var(--accent-primary)]
            disabled:cursor-default
            ${
              answered
                ? isCorrect
                  ? 'border-[var(--accent-secondary)]'
                  : 'border-[var(--accent-warm)]'
                : 'border-[var(--border)]'
            }
          `}
          placeholder="Your answer"
        />
        {!answered && (
          <button
            onClick={handleSubmit}
            className="rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            Submit
          </button>
        )}
      </div>

      {answered && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg bg-[var(--bg-elevated)] p-3 text-[13px] leading-relaxed text-[var(--text-secondary)]"
        >
          {explanation}
        </motion.p>
      )}
    </div>
  );
}

/* ── Drag Match (tap-to-assign simplified) ──────────── */

function TapDragMatch({
  options,
  correct,
  explanation,
  onAnswer,
}: {
  options: string[];
  correct: string | number | boolean;
  explanation: string;
  onAnswer: (correct: boolean) => void;
}) {
  const [leftZone, setLeftZone] = useState<string[]>([]);
  const [rightZone, setRightZone] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [_isCorrect, setIsCorrect] = useState(false);

  const remaining = options.filter(
    (o) => !leftZone.includes(o) && !rightZone.includes(o)
  );

  const assign = useCallback(
    (item: string, zone: 'left' | 'right') => {
      if (answered) return;
      if (zone === 'left') setLeftZone((p) => [...p, item]);
      else setRightZone((p) => [...p, item]);
    },
    [answered]
  );

  const handleSubmit = useCallback(() => {
    if (remaining.length > 0 || answered) return;
    // Simple correctness: compare sorted assignment to correct string
    const result = `${leftZone.join(',')}|${rightZone.join(',')}`;
    const match = result === String(correct);
    setIsCorrect(match);
    setAnswered(true);
    setTimeout(() => onAnswer(match), 1500);
  }, [remaining, answered, leftZone, rightZone, correct, onAnswer]);

  return (
    <div className="space-y-4">
      {/* Remaining items */}
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {remaining.map((item) => (
            <div key={item} className="flex items-center gap-1">
              <span className="rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] px-[14px] py-[8px] font-mono text-[12px] text-[var(--text-primary)]">
                {item}
              </span>
              <button
                onClick={() => assign(item, 'left')}
                className="rounded bg-[var(--accent-primary)]/20 px-2 py-1 text-[10px] text-[var(--accent-primary)]"
              >
                L
              </button>
              <button
                onClick={() => assign(item, 'right')}
                className="rounded bg-[var(--accent-secondary)]/20 px-2 py-1 text-[10px] text-[var(--accent-secondary)]"
              >
                R
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Zones */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-dashed border-[var(--accent-primary)]/40 bg-[var(--bg-elevated)] p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-dim)]">
            Left
          </p>
          {leftZone.map((item) => (
            <span
              key={item}
              className="mb-1 mr-1 inline-block rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] px-[14px] py-[8px] font-mono text-[12px] text-[var(--text-primary)]"
            >
              {item}
            </span>
          ))}
        </div>
        <div className="rounded-xl border border-dashed border-[var(--accent-secondary)]/40 bg-[var(--bg-elevated)] p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-dim)]">
            Right
          </p>
          {rightZone.map((item) => (
            <span
              key={item}
              className="mb-1 mr-1 inline-block rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] px-[14px] py-[8px] font-mono text-[12px] text-[var(--text-primary)]"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {remaining.length === 0 && !answered && (
        <button
          onClick={handleSubmit}
          className="w-full rounded-xl bg-[var(--accent-primary)] py-3 text-sm font-bold text-white"
        >
          Check
        </button>
      )}

      {answered && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg bg-[var(--bg-elevated)] p-3 text-[13px] leading-relaxed text-[var(--text-secondary)]"
        >
          {explanation}
        </motion.p>
      )}
    </div>
  );
}

/* ── Main QuickFireCard ─────────────────────────────── */

const QuickFireCard: React.FC<QuickFireCardProps> = ({
  question,
  type,
  options = [],
  correct,
  explanation,
  onAnswer,
}) => {
  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6"
    >
      <p className="mb-5 text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
        {question}
      </p>

      {type === 'choice' && (
        <ChoiceGrid
          options={options}
          correct={correct}
          explanation={explanation}
          onAnswer={onAnswer}
        />
      )}

      {type === 'truefalse' && (
        <TrueFalseButtons
          correct={correct}
          explanation={explanation}
          onAnswer={onAnswer}
        />
      )}

      {type === 'number' && (
        <NumberInput
          correct={correct}
          explanation={explanation}
          onAnswer={onAnswer}
        />
      )}

      {type === 'dragmatch' && (
        <TapDragMatch
          options={options}
          correct={correct}
          explanation={explanation}
          onAnswer={onAnswer}
        />
      )}
    </motion.div>
  );
};

export default QuickFireCard;
