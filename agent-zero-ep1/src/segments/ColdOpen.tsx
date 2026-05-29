import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

const openingMessage =
  "Welcome to Agent Zero. I'm your Programming Basics guide \u2014 built to make sure you actually learn Python, not just read about it.\n\nIn 4 weeks, you'll write Python code that powers real AI. But today? We don't write a single line of code.\n\nToday you learn to think like a programmer. And by the end of this episode, you already will be one.";

const unlocks = [
  { icon: '\uD83D\uDD12', label: 'Build a rule-based chatbot' },
  { icon: '\uD83D\uDD12', label: 'Analyze 10,000 rows in 3 lines' },
  { icon: '\uD83D\uDD12', label: 'Write a pipeline for an AI model' },
];

export default function ColdOpen({ addXP, setSegment }: SegmentProps) {
  const [mentorVisible, setMentorVisible] = useState(false);
  const [messageComplete, setMessageComplete] = useState(false);

  return (
    <div
      className="flex min-h-screen items-center justify-center"
      style={{ padding: '48px 24px' }}
    >
      <div style={{ maxWidth: 600, width: '100%', margin: '0 auto' }}>
        {/* 1. Purple dot */}
        <motion.div
          className="flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* 2. Expands to 80px circle */}
          <motion.div
            className="flex items-center justify-center pulse-ring"
            initial={{ width: 12, height: 12, borderRadius: '50%' }}
            animate={{ width: 80, height: 80 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              borderRadius: '50%',
            }}
          >
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-bold"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 22,
                color: '#fff',
              }}
            >
              PB
            </motion.span>
          </motion.div>

          {/* 3. "PROGRAMMING BASICS" */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-5 text-center font-bold"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 13,
              letterSpacing: '0.12em',
              color: 'var(--accent-secondary)',
            }}
          >
            PROGRAMMING BASICS
          </motion.p>

          {/* 4. Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="mt-1 text-center"
            style={{ fontSize: 13, color: 'var(--text-secondary)' }}
            onAnimationComplete={() => {
              setTimeout(() => setMentorVisible(true), 400);
            }}
          >
            Your Python Learning Guide
          </motion.p>
        </motion.div>

        {/* 5. MentorBubble */}
        <AnimatePresence>
          {mentorVisible && (
            <motion.div
              className="mt-10"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <MentorBubble
                message={openingMessage}
                animate
                delay={200}
                onComplete={() => setMessageComplete(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 6. Unlock panel + CTA */}
        <AnimatePresence>
          {messageComplete && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-8"
            >
              {/* Unlock panel */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <p
                  className="mb-4"
                  style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}
                >
                  What this course unlocks
                </p>

                <div className="flex flex-col gap-3">
                  {unlocks.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between"
                      style={{
                        background: 'var(--bg-elevated)',
                        borderRadius: 10,
                        padding: '10px 14px',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span style={{ fontSize: 16 }}>{item.icon}</span>
                        <span
                          style={{
                            fontSize: 14,
                            color: 'var(--text-primary)',
                          }}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--text-dim)',
                          background: 'var(--bg-card)',
                          padding: '3px 10px',
                          borderRadius: 20,
                        }}
                      >
                        Coming soon
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  addXP(5);
                  setSegment(2);
                }}
                className="mt-6 w-full cursor-pointer font-bold"
                style={{
                  background: 'var(--accent-primary)',
                  color: '#fff',
                  fontSize: 16,
                  height: 52,
                  borderRadius: 12,
                  border: 'none',
                }}
              >
                &#9654; Begin Mission
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
