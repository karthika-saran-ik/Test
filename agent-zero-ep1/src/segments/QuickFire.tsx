import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../components/mentor/MentorBubble';
import QuickFireCard from '../components/exercises/QuickFireCard';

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

const QUESTIONS = [
  {
    id: 1,
    type: 'choice' as const,
    question: 'A variable is like a ________ for data.',
    options: ['Labelled box', 'Magic spell', 'Coloured pen', 'Random number'],
    correct: 'Labelled box',
    explanation: 'A variable is a labelled container that holds a value you can use later.',
  },
  {
    id: 2,
    type: 'truefalse' as const,
    question: 'A condition always results in either YES or NO.',
    correct: 'true',
    explanation: 'Conditions evaluate to True or False \u2014 yes or no. That\u2019s the whole point.',
  },
  {
    id: 3,
    type: 'choice' as const,
    question:
      'You want to wish 500 contacts Happy Birthday. One action, 500 times. Which concept?',
    options: ['Variable', 'Condition', 'Loop', 'Function'],
    correct: 'Loop',
    explanation: 'A loop repeats an action. One instruction, many executions.',
  },
  {
    id: 4,
    type: 'number' as const,
    question:
      'A function called double() takes a number and returns it \u00d7 2. What does double(7) return?',
    correct: 14,
    explanation: '7 \u00d7 2 = 14. double() is the recipe. 7 is the ingredient.',
  },
  {
    id: 5,
    type: 'choice' as const,
    question: 'Assign each to its structure type: ["Python","Java","Rust"] is a...',
    options: ['List', 'Dictionary'],
    correct: 'List',
    explanation: 'Square brackets with ordered items = a list. Curly braces with key-value pairs = a dictionary.',
  },
];

const TIMER_DURATION = 30; // seconds per question

export default function QuickFire({
  addXP,
  setSegment,
  earnBadge,
  setQuickFireScore,
}: SegmentProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timerPct, setTimerPct] = useState(100);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(Date.now());
  const answeredRef = useRef(false);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const advance = useCallback(() => {
    stopTimer();
    if (currentQ < 4) {
      setCurrentQ((q) => q + 1);
      answeredRef.current = false;
    } else {
      setFinished(true);
    }
  }, [currentQ, stopTimer]);

  // Timer tick
  useEffect(() => {
    if (finished) return;
    startRef.current = Date.now();
    answeredRef.current = false;
    setTimerPct(100);

    const tick = () => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const remaining = Math.max(0, 1 - elapsed / TIMER_DURATION);
      setTimerPct(remaining * 100);

      if (remaining <= 0) {
        // Timeout - mark wrong and advance
        if (!answeredRef.current) {
          answeredRef.current = true;
          setTimeout(advance, 500);
        }
        return;
      }
      timerRef.current = requestAnimationFrame(tick);
    };

    timerRef.current = requestAnimationFrame(tick);
    return stopTimer;
  }, [currentQ, finished, advance, stopTimer]);

  const handleAnswer = useCallback(
    (correct: boolean) => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      stopTimer();
      if (correct) setScore((s) => s + 1);
      setTimeout(advance, 1800);
    },
    [advance, stopTimer]
  );

  // Apply rewards when finished
  useEffect(() => {
    if (!finished) return;
    const finalScore = score;
    setQuickFireScore(finalScore);
    if (finalScore === 5) {
      addXP(50);
      earnBadge('quick-fire-ace');
    } else if (finalScore === 4) {
      addXP(35);
    } else {
      addXP(20);
    }
  }, [finished, score, addXP, earnBadge, setQuickFireScore]);

  const resultMessage =
    score === 5
      ? 'Perfect score. Programming Basics is impressed.'
      : score === 4
      ? 'So close.'
      : "Let's make sure the concepts are solid.";

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 20px' }}>
      <MentorBubble
        message="Brain check. Five questions. No tricks \u2014 just making sure the ideas stuck. Go fast."
        animate
      />

      {!finished && (
        <div className="mt-8">
          {/* Timer bar */}
          <div
            className="mb-4 overflow-hidden rounded-full"
            style={{
              width: '100%',
              height: 6,
              background: 'var(--bg-elevated)',
            }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                width: `${timerPct}%`,
                background:
                  timerPct > 30 ? 'var(--accent-warm)' : '#ff3b3b',
                transition: 'background 0.3s',
              }}
            />
          </div>

          {/* Question counter */}
          <p
            className="mb-4 text-right text-xs"
            style={{ color: 'var(--text-dim)' }}
          >
            Question {currentQ + 1} of 5
          </p>

          {/* Question card */}
          <AnimatePresence mode="wait">
            <QuickFireCard
              key={QUESTIONS[currentQ].id}
              question={QUESTIONS[currentQ].question}
              type={QUESTIONS[currentQ].type}
              options={QUESTIONS[currentQ].options}
              correct={QUESTIONS[currentQ].correct}
              explanation={QUESTIONS[currentQ].explanation}
              onAnswer={handleAnswer}
            />
          </AnimatePresence>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 20 }}
            className="mt-8 rounded-2xl text-center"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              padding: 32,
            }}
          >
            <p
              className="font-mono text-4xl font-bold"
              style={{ color: score >= 4 ? 'var(--accent-secondary)' : 'var(--accent-warm)' }}
            >
              {score}/5
            </p>
            <p
              className="mt-3"
              style={{ fontSize: 15, color: 'var(--text-secondary)' }}
            >
              {resultMessage}
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSegment(4)}
              className="mt-6 cursor-pointer rounded-xl px-8 py-3 font-bold"
              style={{
                background: 'var(--accent-primary)',
                color: '#fff',
                fontSize: 15,
                border: 'none',
                height: 48,
              }}
            >
              Continue to Live Demo &rarr;
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
