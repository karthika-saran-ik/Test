import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface FillBlankProps {
  sentence: string; // contains ________ as placeholder
  options: string[];
  correct: string;
  onAnswer: (correct: boolean) => void;
}

const BLANK_TOKEN = '________';

const FillBlank: React.FC<FillBlankProps> = ({
  sentence,
  options,
  correct,
  onAnswer,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === correct;

  const handleSelect = useCallback(
    (option: string) => {
      if (answered) return;
      setSelected(option);
      const match = option === correct;
      setTimeout(() => onAnswer(match), 1200);
    },
    [answered, correct, onAnswer]
  );

  // Split sentence around the blank
  const parts = sentence.split(BLANK_TOKEN);

  return (
    <div className="space-y-5">
      {/* Sentence with blank */}
      <p className="text-[15px] leading-relaxed text-[var(--text-primary)]">
        {parts[0]}
        <motion.span
          animate={
            answered
              ? isCorrect
                ? { borderColor: 'var(--accent-secondary)' }
                : { borderColor: 'var(--accent-warm)' }
              : {}
          }
          className={`
            mx-1 inline-block min-w-[100px] rounded-lg border-b-2 px-3 py-1
            text-center font-mono text-[14px] font-semibold
            ${
              !answered
                ? 'border-[var(--accent-primary)] text-[var(--text-dim)]'
                : isCorrect
                ? 'border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                : 'border-[var(--accent-warm)] text-[var(--accent-warm)]'
            }
          `}
        >
          {selected ?? BLANK_TOKEN}
        </motion.span>
        {parts[1] ?? ''}
      </p>

      {/* Option pills */}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isThis = selected === opt;
          const optIsCorrect = opt === correct;

          let bg = 'bg-[var(--bg-elevated)]';
          let border = 'border-[var(--border)]';
          let textColor = 'text-[var(--text-primary)]';

          if (answered && isThis && isCorrect) {
            bg = 'bg-[var(--accent-secondary)]/15';
            border = 'border-[var(--accent-secondary)]';
            textColor = 'text-[var(--accent-secondary)]';
          } else if (answered && isThis && !isCorrect) {
            bg = 'bg-[var(--accent-warm)]/15';
            border = 'border-[var(--accent-warm)]';
            textColor = 'text-[var(--accent-warm)]';
          } else if (answered && optIsCorrect) {
            bg = 'bg-[var(--accent-secondary)]/10';
            border = 'border-[var(--accent-secondary)]/50';
            textColor = 'text-[var(--accent-secondary)]';
          }

          return (
            <motion.button
              key={opt}
              onClick={() => handleSelect(opt)}
              animate={
                answered && isThis && !isCorrect
                  ? { x: [-3, 3, -3, 3, 0] }
                  : {}
              }
              transition={{ duration: 0.35 }}
              disabled={answered}
              className={`
                rounded-full border ${border} ${bg} ${textColor}
                px-4 py-2 font-mono text-[13px] font-medium
                transition-colors hover:border-[var(--accent-primary)]
                disabled:cursor-default
              `}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default FillBlank;
