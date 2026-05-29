import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import XPSummary from '../components/rewards/XPSummary';
import BadgeCard from '../components/rewards/BadgeCard';
import MentorBubble from '../components/mentor/MentorBubble';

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

const BADGE_META: Record<string, { icon: string; color: string }> = {
  'cold-open': { icon: '\u2744\uFE0F', color: '#7C6FFF' },
  'quick-thinker': { icon: '\u26A1', color: '#FFD166' },
  'mission-01': { icon: '\uD83D\uDCCB', color: '#00E5A0' },
  'first-blood': { icon: '\uD83C\uDFC6', color: '#FF7A5C' },
  'streak-3': { icon: '\uD83D\uDD25', color: '#FF7A5C' },
  'concept-master': { icon: '\uD83E\uDDE0', color: '#7C6FFF' },
};

export default function XPDrop({ state, setSegment }: SegmentProps) {
  const [countdown, setCountdown] = useState(10);
  const [cancelled, setCancelled] = useState(false);

  const qfScore = state.quickFireScore ?? 0;

  const breakdown = useMemo(
    () => [
      { label: 'Cold Open', xp: 5 },
      { label: 'Concept: Variables', xp: 15 },
      { label: 'Concept: Conditions', xp: 15 },
      { label: 'Concept: Loops', xp: 15 },
      { label: 'Concept: Functions', xp: 15 },
      { label: 'Concept: Data Structures', xp: 20 },
      {
        label: `Quick Fire (${qfScore}/5)`,
        xp: qfScore === 5 ? 50 : qfScore === 4 ? 35 : 20,
      },
      { label: 'Live Demo', xp: 30 },
      { label: 'Mission 01', xp: 50 },
      { label: 'Boss Challenge', xp: 100 },
    ],
    [qfScore]
  );

  const totalXP = useMemo(
    () => breakdown.reduce((sum, item) => sum + item.xp, 0),
    [breakdown]
  );

  const earnedBadges = state.badges.filter((b) => b.earned);

  // Countdown timer
  useEffect(() => {
    if (cancelled) return;
    if (countdown <= 0) {
      setSegment(8); // Episode 2
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, cancelled, setSegment]);

  const cancelCountdown = useCallback(() => {
    setCancelled(true);
  }, []);

  // Cancel on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCancelled(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div
      style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}
      onClick={!cancelled ? cancelCountdown : undefined}
    >
      {/* XP Summary */}
      <XPSummary breakdown={breakdown} totalXP={totalXP} />

      {/* Badges section */}
      {earnedBadges.length > 0 && (
        <div className="mt-10">
          <p
            className="mb-4 font-semibold uppercase tracking-widest"
            style={{
              fontSize: 11,
              color: 'var(--text-dim)',
              letterSpacing: '0.1em',
            }}
          >
            Badges earned this episode
          </p>
          <div className="flex flex-wrap gap-4">
            {earnedBadges.map((badge) => {
              const meta = BADGE_META[badge.id] || {
                icon: '\uD83C\uDFC5',
                color: badge.color,
              };
              return (
                <BadgeCard
                  key={badge.id}
                  title={badge.title}
                  description={badge.description}
                  icon={meta.icon}
                  color={meta.color}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Next Episode Teaser */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="mt-10 rounded-xl"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--accent-secondary)',
          padding: 24,
        }}
      >
        <p
          className="m-0 mb-2 font-semibold uppercase tracking-widest"
          style={{ fontSize: 11, color: 'var(--text-dim)' }}
        >
          Coming Next
        </p>

        <h2
          className="m-0 mb-1 font-bold"
          style={{ fontSize: 18, color: 'var(--text-primary)' }}
        >
          Episode 2: &ldquo;The Data Vault&rdquo;
        </h2>

        <p
          className="m-0 mb-4"
          style={{ fontSize: 14, color: 'var(--text-secondary)' }}
        >
          Variables &amp; Data Types
        </p>

        <MentorBubble
          message={
            "You met variables today. Next time, we go deep. Integers, strings, floats, booleans \u2014 the 4 building blocks of all data.\n\nAnd you'll meet your first real AI dataset."
          }
        />

        {/* Buttons */}
        <div className="mt-6 flex items-center gap-3 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSegment(8)}
            className="rounded-lg px-6 py-3 text-sm font-bold border-none cursor-pointer"
            style={{
              background: 'var(--accent-primary)',
              color: '#fff',
            }}
          >
            Continue to Episode 2 &rarr;
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSegment(0)}
            className="rounded-lg px-6 py-3 text-sm font-bold cursor-pointer"
            style={{
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            Back to Dashboard
          </motion.button>
        </div>

        {/* Countdown */}
        {!cancelled && (
          <div className="mt-4">
            <p
              className="m-0 mb-2 text-xs"
              style={{ color: 'var(--text-dim)' }}
            >
              Auto-continuing in {countdown}s...
            </p>
            <div
              className="rounded-full overflow-hidden"
              style={{
                height: 4,
                background: 'var(--bg-elevated)',
                width: '100%',
              }}
            >
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 10, ease: 'linear' }}
                className="rounded-full"
                style={{
                  height: '100%',
                  background: 'var(--accent-secondary)',
                }}
              />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
