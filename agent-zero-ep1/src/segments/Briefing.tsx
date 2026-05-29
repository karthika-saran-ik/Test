import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../components/mentor/MentorBubble';
import VariableExplorer from '../components/concepts/VariableExplorer';
import ConditionGate from '../components/concepts/ConditionGate';
import LoopConveyor from '../components/concepts/LoopConveyor';
import FunctionMachine from '../components/concepts/FunctionMachine';
import DataOrganizer from '../components/concepts/DataOrganizer';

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

const CONCEPT_IDS = ['variables', 'conditions', 'loops', 'functions', 'data'] as const;
const CONCEPT_LABELS = ['Variables', 'Conditions', 'Loops', 'Functions', 'Data'];

export default function Briefing({
  state,
  addXP,
  setSegment,
  setConcept,
  completeConcept,
  earnBadge,
}: SegmentProps) {
  const [allDone, setAllDone] = useState(false);
  const current = state.currentConcept;

  const isCompleted = (idx: number) =>
    state.conceptsCompleted[CONCEPT_IDS[idx]] === true;

  const isUnlocked = (idx: number) => {
    if (idx === 0) return true;
    return isCompleted(idx - 1);
  };

  const handleConceptComplete = () => {
    const conceptId = CONCEPT_IDS[current - 1];
    completeConcept(conceptId);

    if (current < 5) {
      setConcept(current + 1);
    } else {
      earnBadge('concept-master');
      setAllDone(true);
    }
  };

  const ConceptComponent = useMemo(() => {
    switch (current) {
      case 1:
        return VariableExplorer;
      case 2:
        return ConditionGate;
      case 3:
        return LoopConveyor;
      case 4:
        return FunctionMachine;
      case 5:
        return DataOrganizer;
      default:
        return VariableExplorer;
    }
  }, [current]);

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 20px' }}>
      {/* Mentor intro */}
      <MentorBubble
        message="Let's wire up your brain before we touch any code. Five concepts. No syntax. Just ideas. Complete each one in order."
        animate
      />

      {/* Concept navigator */}
      <div className="mt-8 flex flex-wrap gap-2">
        {CONCEPT_LABELS.map((label, idx) => {
          const conceptIdx = idx + 1;
          const completed = isCompleted(idx);
          const unlocked = isUnlocked(idx);
          const active = current === conceptIdx;

          let bg = 'var(--bg-elevated)';
          let color = 'var(--text-dim)';
          let border = '1px solid var(--border)';
          let cursor = 'not-allowed';
          let opacity = 0.5;

          if (active) {
            bg = 'var(--accent-primary)';
            color = '#fff';
            border = '1px solid var(--accent-primary)';
            cursor = 'default';
            opacity = 1;
          } else if (completed) {
            bg = 'var(--accent-secondary)';
            color = 'var(--bg-primary)';
            border = '1px solid var(--accent-secondary)';
            cursor = 'pointer';
            opacity = 1;
          } else if (unlocked) {
            bg = 'var(--bg-elevated)';
            color = 'var(--text-secondary)';
            border = '1px solid var(--border)';
            cursor = 'pointer';
            opacity = 0.8;
          }

          return (
            <button
              key={label}
              disabled={!unlocked}
              onClick={() => {
                if (unlocked && !active) setConcept(conceptIdx);
              }}
              className="rounded-full px-4 py-2 text-xs font-semibold transition-all"
              style={{
                background: bg,
                color,
                border,
                cursor,
                opacity,
              }}
            >
              {completed ? '\u2713 ' : ''}
              {label}
            </button>
          );
        })}
      </div>

      {/* Current concept */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {!allDone && (
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <ConceptComponent
                onComplete={handleConceptComplete}
                addXP={addXP}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* All done - continue */}
        <AnimatePresence>
          {allDone && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 text-center"
            >
              <p
                className="mb-4 font-semibold"
                style={{ color: 'var(--accent-secondary)', fontSize: 16 }}
              >
                All 5 concepts mastered. You think like a programmer now.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSegment(3)}
                className="cursor-pointer rounded-xl px-8 py-3 font-bold"
                style={{
                  background: 'var(--accent-primary)',
                  color: '#fff',
                  fontSize: 15,
                  border: 'none',
                  height: 48,
                }}
              >
                Continue to Quick-Fire &rarr;
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
