import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../mentor/MentorBubble';

interface ConditionGateProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

interface Scenario {
  question: string;
  answer: boolean;
}

const scenarios: Scenario[] = [
  { question: 'Temperature is 38\u00B0C \u2014 Is it hot?', answer: true },
  { question: 'You have 0 coins \u2014 Can you buy for 5?', answer: false },
  { question: 'The door is locked \u2014 Can you enter?', answer: false },
  { question: 'Speed 90kmph, limit 100kmph \u2014 Speeding?', answer: false },
  { question: 'The list has 0 items \u2014 Is it empty?', answer: true },
];

export default function ConditionGate({ onComplete, addXP }: ConditionGateProps) {
  const [weight, setWeight] = useState(5);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const [xpAwarded, setXpAwarded] = useState(false);

  const allowed = weight < 7;

  const handleAnswer = useCallback(
    (answer: boolean) => {
      if (flash) return; // prevent double-tap during flash
      const correct = answer === scenarios[currentQ].answer;
      setFlash(correct ? 'correct' : 'wrong');
      if (correct) setScore((s) => s + 1);

      setTimeout(() => {
        setFlash(null);
        if (currentQ < scenarios.length - 1) {
          setCurrentQ((q) => q + 1);
        } else {
          setQuizDone(true);
        }
      }, 1200);
    },
    [currentQ, flash]
  );

  useEffect(() => {
    if (quizDone && !xpAwarded) {
      addXP(15);
      setXpAwarded(true);
    }
  }, [quizDone, xpAwarded, addXP]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Card */}
      <div
        style={{
          background: 'var(--bg-card)',
          borderLeft: '3px solid var(--accent-primary)',
          borderRadius: 12,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <span
          style={{
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--text-dim)',
          }}
        >
          Concept 2 of 5 — The Yes/No Gate
        </span>

        <MentorBubble
          animate={true}
          message={
            "Every decision you make is a condition. Alarm goes off \u2014 do you snooze or get up? Depends on: is it a weekday?\n\nA condition is a yes-or-no question that controls what happens next. Programmers call this an if/else."
          }
        />
      </div>

      {/* Airport Gate Widget */}
      <div
        style={{
          background: 'var(--bg-card)',
          borderRadius: 12,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Question */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '14px 20px',
            fontSize: 15,
            color: 'var(--text-primary)',
            fontWeight: 500,
          }}
        >
          Is the passenger's bag under 7kg?
        </div>

        {/* Slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: 'var(--text-dim)', fontSize: 13, minWidth: 32 }}>1kg</span>
          <input
            type="range"
            min={1}
            max={15}
            step={0.5}
            value={weight}
            onChange={(e) => setWeight(parseFloat(e.target.value))}
            style={{
              flex: 1,
              accentColor: 'var(--accent-primary)',
              cursor: 'pointer',
            }}
          />
          <span style={{ color: 'var(--text-dim)', fontSize: 13, minWidth: 38 }}>15kg</span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 18,
              fontWeight: 700,
              color: allowed ? 'var(--accent-secondary)' : 'var(--accent-warm)',
              minWidth: 56,
              textAlign: 'right',
            }}
          >
            {weight}kg
          </span>
        </div>

        {/* Gate visual */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            gap: 16,
            alignItems: 'center',
            minHeight: 120,
          }}
        >
          {/* BLOCKED path */}
          <div
            style={{
              background: !allowed ? 'rgba(255,122,92,0.12)' : 'var(--bg-elevated)',
              border: `1px solid ${!allowed ? 'var(--accent-warm)' : 'var(--border)'}`,
              borderRadius: 10,
              padding: 16,
              textAlign: 'center',
              transition: 'all 0.3s',
              boxShadow: !allowed ? '0 0 20px rgba(255,122,92,0.2)' : 'none',
            }}
          >
            <div style={{ fontSize: 28 }}>&#x1F6AB;</div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent-warm)',
                marginTop: 6,
                textTransform: 'uppercase',
              }}
            >
              Blocked
            </div>
          </div>

          {/* Traveler */}
          <motion.div
            animate={{ x: allowed ? 60 : -60 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: allowed
                ? 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))'
                : 'linear-gradient(135deg, var(--accent-warm), var(--accent-gold))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              boxShadow: allowed
                ? '0 0 16px rgba(0,229,160,0.4)'
                : '0 0 16px rgba(255,122,92,0.4)',
              transition: 'background 0.3s, box-shadow 0.3s',
            }}
          >
            &#x1F9CD;
          </motion.div>

          {/* ALLOWED path */}
          <div
            style={{
              background: allowed ? 'rgba(0,229,160,0.12)' : 'var(--bg-elevated)',
              border: `1px solid ${allowed ? 'var(--accent-secondary)' : 'var(--border)'}`,
              borderRadius: 10,
              padding: 16,
              textAlign: 'center',
              transition: 'all 0.3s',
              boxShadow: allowed ? '0 0 20px rgba(0,229,160,0.2)' : 'none',
            }}
          >
            <div style={{ fontSize: 28 }}>&#x2705;</div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent-secondary)',
                marginTop: 6,
                textTransform: 'uppercase',
              }}
            >
              Allowed
            </div>
          </div>
        </div>

        {/* Result line */}
        <div
          style={{
            textAlign: 'center',
            fontWeight: 600,
            fontSize: 15,
            color: allowed ? 'var(--accent-secondary)' : 'var(--accent-warm)',
          }}
        >
          {allowed ? 'YES \u2192 Allowed through' : 'NO \u2192 Stopped'}
        </div>

        {/* Live code statement */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            borderRadius: 8,
            padding: '10px 16px',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ color: 'var(--accent-primary)' }}>if</span> bag_weight {'<'} 7:
          &nbsp;&nbsp;
          <span style={{ color: allowed ? 'var(--accent-secondary)' : 'var(--text-dim)' }}>
            allow_through()
          </span>
          <br />
          <span style={{ color: 'var(--accent-primary)' }}>else</span>:&nbsp;&nbsp;
          <span style={{ color: !allowed ? 'var(--accent-warm)' : 'var(--text-dim)' }}>
            stop_passenger()
          </span>
        </div>
      </div>

      {/* Quick Tap Exercise */}
      {!quizStarted ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setQuizStarted(true)}
          style={{
            alignSelf: 'center',
            padding: '12px 32px',
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontWeight: 600,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          Start Quick-Tap Exercise
        </motion.button>
      ) : !quizDone ? (
        <div
          style={{
            background: 'var(--bg-card)',
            borderRadius: 12,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            Question {currentQ + 1} of {scenarios.length}
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '20px 28px',
                fontSize: 16,
                color: 'var(--text-primary)',
                textAlign: 'center',
                width: '100%',
                maxWidth: 500,
                boxShadow:
                  flash === 'correct'
                    ? '0 0 24px rgba(0,229,160,0.4)'
                    : flash === 'wrong'
                    ? '0 0 24px rgba(255,122,92,0.4)'
                    : 'none',
                transition: 'box-shadow 0.2s',
              }}
            >
              {scenarios[currentQ].question}
            </motion.div>
          </AnimatePresence>

          <div style={{ display: 'flex', gap: 16 }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAnswer(true)}
              style={{
                width: 120,
                height: 52,
                borderRadius: 10,
                border: 'none',
                background:
                  flash === 'correct' && scenarios[currentQ].answer === true
                    ? 'var(--accent-secondary)'
                    : flash === 'wrong' && scenarios[currentQ].answer !== true
                    ? 'var(--accent-warm)'
                    : 'var(--accent-secondary)',
                color: '#fff',
                fontWeight: 700,
                fontSize: 18,
                cursor: 'pointer',
                opacity: flash ? 0.8 : 1,
              }}
            >
              YES
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAnswer(false)}
              style={{
                width: 120,
                height: 52,
                borderRadius: 10,
                border: 'none',
                background:
                  flash === 'correct' && scenarios[currentQ].answer === false
                    ? 'var(--accent-secondary)'
                    : flash === 'wrong' && scenarios[currentQ].answer !== false
                    ? 'var(--accent-warm)'
                    : 'var(--accent-warm)',
                color: '#fff',
                fontWeight: 700,
                fontSize: 18,
                cursor: 'pointer',
                opacity: flash ? 0.8 : 1,
              }}
            >
              NO
            </motion.button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'var(--bg-card)',
            borderRadius: 12,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
            Score: {score} / {scenarios.length}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            +15 XP earned!
          </div>

          <button
            onClick={onComplete}
            style={{
              padding: '12px 28px',
              borderRadius: 10,
              border: 'none',
              background:
                'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              color: '#fff',
              fontWeight: 600,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            Next Concept &rarr;
          </button>
        </motion.div>
      )}
    </div>
  );
}
