import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../components/mentor/MentorBubble';
import BossCard from '../components/mission/BossCard';
import BadgeCard from '../components/rewards/BadgeCard';
import ParticleBurst from '../components/rewards/ParticleBurst';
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

export default function BossChallenge({
  state,
  addXP,
  setSegment,
  earnBadge,
  setBossComplete,
  onSpendXP,
}: SegmentProps) {
  const [_completed, setCompleted] = useState(false);
  const [particleTrigger, setParticleTrigger] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);

  const handleComplete = () => {
    setCompleted(true);
    setShowOverlay(true);
    setParticleTrigger((t) => t + 1);
  };

  const handleDismiss = () => {
    setShowOverlay(false);
    earnBadge('first-blood');
    setBossComplete();
    setSegment(7);
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}>
      {/* Intro mentor message */}
      <MentorBubble
        message={
          "Last challenge. No scaffolding. No TODO hints. Just you, a problem, and what you learned today.\n\nRookies who complete this are no longer beginners."
        }
        animate
      />

      {/* Boss card */}
      <div className="mt-6">
        <BossCard
          addXP={addXP}
          xp={state.xp}
          onSpendXP={onSpendXP}
          onComplete={handleComplete}
        />
      </div>

      {/* Completion overlay */}
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 flex flex-col items-center justify-center"
            style={{
              zIndex: 9999,
              background: 'rgba(10, 10, 10, 0.92)',
              padding: 24,
              overflowY: 'auto',
            }}
          >
            {/* Particle burst at center */}
            <div className="relative" style={{ width: 100, height: 100 }}>
              <ParticleBurst trigger={particleTrigger} />

              {/* PB Avatar */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="flex items-center justify-center"
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7C6FFF, #00E5A0)',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                }}
              >
                <span
                  className="font-bold"
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 28,
                    color: '#fff',
                  }}
                >
                  PB
                </span>
              </motion.div>
            </div>

            {/* Mentor bubble */}
            <div className="mt-8" style={{ maxWidth: 560 }}>
              <MentorBubble
                message={
                  "You just wrote a loop, conditions, variables, a dictionary, and a counter. From scratch. No hints.\n\nThat's not beginner code. That's code."
                }
                animate
                delay={400}
              />
            </div>

            {/* EPISODE 1 COMPLETE */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="mt-8 font-bold text-center"
              style={{
                fontSize: 28,
                background: 'linear-gradient(135deg, #7C6FFF, #00E5A0)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: 0,
                marginTop: 32,
              }}
            >
              EPISODE 1 COMPLETE
            </motion.h1>

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="mt-6"
            >
              <BadgeCard
                title="First Blood"
                description="Completed the Boss Challenge with no scaffolding"
                icon={"\uD83C\uDFC6"}
                color="#FF7A5C"
              />
            </motion.div>

            {/* Continue button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.4 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleDismiss}
              className="mt-8 rounded-lg px-8 py-3 text-sm font-bold border-none cursor-pointer"
              style={{
                background: 'var(--accent-primary)',
                color: '#fff',
              }}
            >
              See Results &rarr;
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint panel (boss mode) */}
      <HintPanel
        hints={[]}
        xp={state.xp}
        onSpendXP={onSpendXP}
        isBoss
      />
    </div>
  );
}
