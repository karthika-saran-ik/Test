import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BossCardProps {
  onComplete: () => void;
  addXP: (n: number) => void;
  xp: number;
  onSpendXP: (n: number) => void;
}

const CORRECT_CODE = 'BOSS-EP01-COMPLETE';
const HINT_COST = 20;
const HINT_TEXT =
  'Use a dictionary to store names and scores, then loop through it.';

const BRIEFING = `MISSION BRIEFING
──────────────────────────────────────
FROM:  NEXUS Analytics Lab
TO:    New Recruit
RE:    Student Report System

We have 5 students in our first AI bootcamp.
Write a Python program that:

  1. Stores each student's name and score
  2. Loops through all students
  3. Prints PASS if score ≥ 70, FAIL otherwise
  4. Counts and prints total students who passed

Students:
  Priya   →  85
  Ravi    →  62
  Sam     →  91
  Meena   →  47
  Arjun   →  73

Expected output:
  Priya: PASS
  Ravi: FAIL
  Sam: PASS
  Meena: FAIL
  Arjun: PASS
  Total passed: 3
──────────────────────────────────────`;

const BossCard: React.FC<BossCardProps> = ({
  onComplete,
  addXP,
  xp,
  onSpendXP,
}) => {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHintConfirm, setShowHintConfirm] = useState(false);
  const [hintRevealed, setHintRevealed] = useState(false);

  const handleVerify = useCallback(() => {
    if (status === 'correct') return;
    if (code.trim().toUpperCase() === CORRECT_CODE) {
      setStatus('correct');
      addXP(100);
      onComplete();
    } else {
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 1500);
    }
  }, [code, status, addXP, onComplete]);

  const handleConfirmHint = useCallback(() => {
    if (xp >= HINT_COST) {
      onSpendXP(HINT_COST);
      setHintRevealed(true);
    }
    setShowHintConfirm(false);
  }, [xp, onSpendXP]);

  return (
    <div className="relative rounded-2xl border border-[var(--accent-warm)] bg-[var(--bg-card)] p-6">
      {/* BOSS pill */}
      <span className="absolute right-4 top-4 rounded-full bg-[var(--accent-warm)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
        BOSS
      </span>

      {/* Title */}
      <h3 className="mb-5 text-[18px] font-bold text-[var(--text-primary)]">
        Boss Challenge
      </h3>

      {/* Mission Dossier */}
      <div className="mb-6 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <pre className="whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-[var(--text-secondary)]">
          {BRIEFING}
        </pre>
      </div>

      {/* Colab button */}
      <a
        href="#colab-link"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          console.log('TODO: Replace with real Boss Colab notebook URL')
        }
        className="mb-6 flex h-[56px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[var(--accent-warm)] to-[#FF9E7C] text-[16px] font-bold text-white transition-opacity hover:opacity-90"
      >
        <span className="mr-2">&#9876;&#65039;</span> Open Boss Challenge in
        Google Colab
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
            placeholder="BOSS-EP01-COMPLETE"
            animate={status === 'wrong' ? { x: [-4, 4, -4, 4, 0] } : {}}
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
            className="rounded-xl bg-[var(--accent-warm)] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {status === 'correct' ? (
              <span className="text-white">&#10003;</span>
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
            Incorrect code. Try again!
          </motion.p>
        )}

        {status === 'correct' && (
          <motion.p
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-[13px] font-semibold text-[var(--accent-secondary)]"
          >
            &#10003; Boss defeated! +100 XP
          </motion.p>
        )}
      </div>

      {/* Hint section */}
      <div className="mt-5 border-t border-[var(--border)] pt-4">
        {!hintRevealed && (
          <button
            onClick={() => setShowHintConfirm(true)}
            className="text-[12px] text-[var(--text-dim)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--text-secondary)]"
          >
            Spend {HINT_COST} XP for one hint
          </button>
        )}

        {hintRevealed && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/10 p-3"
          >
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold)]">
              Hint
            </p>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {HINT_TEXT}
            </p>
          </motion.div>
        )}
      </div>

      {/* Hint confirm modal */}
      <AnimatePresence>
        {showHintConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="mx-6 max-w-sm rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 text-center"
            >
              <p className="mb-2 text-[15px] font-semibold text-[var(--text-primary)]">
                Spend {HINT_COST} XP for a hint?
              </p>
              <p className="mb-5 text-[13px] text-[var(--text-dim)]">
                {xp >= HINT_COST
                  ? `You have ${xp} XP.`
                  : `You only have ${xp} XP. You need at least ${HINT_COST}.`}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowHintConfirm(false)}
                  className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] py-2 text-sm text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmHint}
                  disabled={xp < HINT_COST}
                  className="flex-1 rounded-lg bg-[var(--accent-gold)] py-2 text-sm font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BossCard;
