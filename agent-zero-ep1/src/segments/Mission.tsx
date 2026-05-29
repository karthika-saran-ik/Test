import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../components/mentor/MentorBubble';
import MissionCard from '../components/mission/MissionCard';
import BadgeCard from '../components/rewards/BadgeCard';
import HintPanel from '../components/mentor/HintPanel';

interface SegmentProps {
  state: {
    currentSegment: number;
    currentConcept: number;
    xp: number;
    streak: number;
    conceptsCompleted: Record<string, boolean>;
    quickFireScore: number | null;
    demoStep: number;
    soundEnabled: boolean;
    missionComplete: boolean;
    bossComplete: boolean;
    badges: { id: string; title: string; description: string; color: string; earned: boolean }[];
  };
  addXP: (n: number) => void;
  setSegment: (s: any) => void;
  setConcept: (c: number) => void;
  completeConcept: (id: string) => void;
  earnBadge: (id: string) => void;
  setQuickFireScore: (s: number) => void;
  setDemoStep: (s: number) => void;
  setMissionComplete: () => void;
  setBossComplete: () => void;
  flash: { amount: number; key: number } | null;
  toggleSound: () => void;
  onSpendXP: (n: number) => void;
}

const HINTS = [
  "Make sure you've replaced every TODO with real values before running cells.",
  "Run each cell one at a time using the \u25b6 button on its left side.",
  "If you see red error text, read the last line \u2014 it tells you what went wrong.",
];

export default function Mission({
  state,
  addXP,
  setSegment,
  setMissionComplete,
  earnBadge,
  onSpendXP,
}: SegmentProps) {
  const [completed, setCompleted] = useState(state.missionComplete);

  const handleComplete = () => {
    setCompleted(true);
    setMissionComplete();
    earnBadge('mission-01');
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}>
      {/* Pre-mission mentor message */}
      {!completed && (
        <MentorBubble
          message="Your first real mission. Open the notebook below, complete the five tasks, and come back with your completion code. I'll be here if you need a hint."
          animate
        />
      )}

      {/* Mission card */}
      <div className="mt-6">
        <MissionCard addXP={addXP} onComplete={handleComplete} />
      </div>

      {/* Post-completion UI */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex flex-col gap-6"
          >
            <MentorBubble
              message="Mission complete. That code you just ran? That's real Python. You wrote real Python."
              animate
              delay={200}
            />

            <div className="flex justify-center mt-4">
              <BadgeCard
                title="Mission 01 Complete"
                description="Completed your first real Python mission"
                icon="\uD83D\uDCCB"
                color="var(--accent-secondary)"
              />
            </div>

            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ delay: 0.6 }}
              onClick={() => setSegment(6)}
              className="mx-auto rounded-lg px-6 py-3 text-sm font-bold border-none cursor-pointer"
              style={{
                background: 'var(--accent-primary)',
                color: '#fff',
              }}
            >
              Continue to Boss Challenge &rarr;
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint panel */}
      <HintPanel
        hints={HINTS}
        xp={state.xp}
        onSpendXP={onSpendXP}
      />
    </div>
  );
}
