import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface HintPanelProps {
  hints: string[];
  xp: number;
  onSpendXP: (amount: number) => void;
  isBoss?: boolean;
}

const HINT_COSTS = [0, 5, 10];

export default function HintPanel({
  hints,
  xp,
  onSpendXP,
  isBoss = false,
}: HintPanelProps) {
  const [open, setOpen] = useState(false);
  const [unlockedCount, setUnlockedCount] = useState(1); // hint 0 is free

  const unlockHint = (index: number) => {
    const cost = HINT_COSTS[index];
    if (cost > 0 && xp >= cost) {
      onSpendXP(cost);
      setUnlockedCount((prev) => Math.max(prev, index + 1));
    }
  };

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed z-40 flex items-center justify-center border-none cursor-pointer pulse-ring"
        style={{
          bottom: 20,
          right: 20,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'var(--accent-primary)',
          color: '#fff',
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        ?
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            className="fixed bottom-0 left-0 right-0 z-50"
            style={{
              background: 'var(--bg-card)',
              borderTop: '1px solid var(--border)',
              borderRadius: '16px 16px 0 0',
              maxHeight: 300,
              padding: 24,
              overflowY: 'auto',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3
                className="m-0 font-semibold"
                style={{ fontSize: 16, color: 'var(--text-primary)' }}
              >
                Programming Basics Hints
              </h3>
              <button
                onClick={() => setOpen(false)}
                className="bg-transparent border-none cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Boss mode block */}
            {isBoss ? (
              <p
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                No hints during Boss Challenge. This is your moment.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {hints.slice(0, 3).map((hint, i) => {
                  const isUnlocked = i < unlockedCount;
                  const cost = HINT_COSTS[i];

                  return (
                    <div key={i} className="flex items-start gap-2">
                      {/* Bullet */}
                      <span
                        className="mt-1 flex-shrink-0"
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: isUnlocked
                            ? 'var(--accent-secondary)'
                            : 'var(--border)',
                          display: 'inline-block',
                        }}
                      />

                      {isUnlocked ? (
                        <span
                          className="text-sm"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {hint}
                        </span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span
                            className="text-sm"
                            style={{
                              color: 'var(--text-dim)',
                              filter: 'blur(4px)',
                              userSelect: 'none',
                            }}
                          >
                            {hint}
                          </span>
                          <button
                            onClick={() => unlockHint(i)}
                            disabled={xp < cost}
                            className="text-xs font-semibold border-none rounded px-2 py-1 cursor-pointer self-start"
                            style={{
                              background:
                                xp >= cost
                                  ? 'var(--accent-primary)'
                                  : 'var(--border)',
                              color:
                                xp >= cost
                                  ? '#fff'
                                  : 'var(--text-dim)',
                              opacity: xp >= cost ? 1 : 0.6,
                            }}
                          >
                            Unlock for {cost} XP
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
