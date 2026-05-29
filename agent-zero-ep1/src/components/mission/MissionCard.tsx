import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface MissionCardProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

const CORRECT_CODE = 'AGENT-ZERO-EP01';

const TASKS = [
  'Create your first variables and print them',
  'Write your first condition',
  'Write your first loop',
];

const MissionCard: React.FC<MissionCardProps> = ({ onComplete, addXP }) => {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const handleVerify = useCallback(() => {
    if (code.trim().toUpperCase() === CORRECT_CODE) {
      setStatus('correct');
      addXP(50);
      onComplete();
    } else {
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 1500);
    }
  }, [code, addXP, onComplete]);

  return (
    <div className="rounded-2xl border border-[var(--border)] border-l-4 border-l-[var(--accent-primary)] bg-[var(--bg-card)] p-6">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-dim)]">
            Mission 01
          </p>
          <h3 className="mt-1 text-[18px] font-bold leading-snug text-[var(--text-primary)]">
            Variables and Thinking Like a Computer
          </h3>
        </div>

        {/* Difficulty dots */}
        <div className="flex items-center gap-1 pt-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`inline-block h-2 w-2 rounded-full ${
                i <= 3
                  ? 'bg-[var(--accent-primary)]'
                  : 'bg-[var(--border)]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Estimated time */}
      <p className="mb-5 text-[13px] text-[var(--text-dim)]">
        Estimated time: ~15 minutes
      </p>

      {/* What you'll do */}
      <div className="mb-6 space-y-2">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          What you'll do
        </p>
        {TASKS.map((task) => (
          <div key={task} className="flex items-start gap-2">
            <span className="mt-0.5 text-[var(--accent-secondary)]">&#10003;</span>
            <span className="text-[14px] text-[var(--text-primary)]">
              {task}
            </span>
          </div>
        ))}
      </div>

      {/* Colab button */}
      <a
        href="#colab-link"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          console.log('TODO: Replace with real Colab notebook URL')
        }
        className="mb-6 flex h-[56px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[#9B8AFF] text-[16px] font-bold text-white transition-opacity hover:opacity-90"
      >
        <span className="mr-2">&#128640;</span> Open Mission in Google Colab
      </a>

      {/* Completion code entry */}
      <div className="space-y-3">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Completion Code
        </p>

        <div className="flex gap-3">
          <motion.input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            placeholder="AGENT-ZERO-EP01"
            animate={
              status === 'wrong' ? { x: [-4, 4, -4, 4, 0] } : {}
            }
            transition={{ duration: 0.35 }}
            className={`
              flex-1 rounded-xl border bg-[var(--bg-elevated)] px-4 py-3
              font-mono text-[15px] text-[var(--text-primary)] outline-none
              placeholder:text-[var(--text-dim)] transition-colors
              ${
                status === 'correct'
                  ? 'border-[var(--accent-secondary)]'
                  : status === 'wrong'
                  ? 'border-[var(--accent-warm)]'
                  : 'border-[var(--border)] focus:border-[var(--accent-secondary)]'
              }
            `}
          />
          <button
            onClick={handleVerify}
            disabled={status === 'correct'}
            className="rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {status === 'correct' ? (
              <span className="text-[var(--accent-secondary)]">&#10003;</span>
            ) : (
              'Verify'
            )}
          </button>
        </div>

        {status === 'wrong' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[13px] text-[var(--accent-warm)]"
          >
            Incorrect code. Double-check the completion code from Colab.
          </motion.p>
        )}

        {status === 'correct' && (
          <motion.p
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-[13px] font-semibold text-[var(--accent-secondary)]"
          >
            &#10003; Mission complete! +50 XP
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default MissionCard;
