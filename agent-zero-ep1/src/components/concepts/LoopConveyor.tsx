import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import MentorBubble from '../mentor/MentorBubble';

interface LoopConveyorProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

interface CountExercise {
  prompt: string;
  animationType: 'dots' | 'pages' | 'counter';
  animCount: number;
  answer: number;
}

const exercises: CountExercise[] = [
  {
    prompt: 'How many times did the loop run?',
    animationType: 'dots',
    animCount: 5,
    answer: 5,
  },
  {
    prompt: 'How many pages were printed?',
    animationType: 'pages',
    animCount: 8,
    answer: 8,
  },
  {
    prompt: 'What was the final count?',
    animationType: 'counter',
    animCount: 5,
    answer: 5,
  },
];

export default function LoopConveyor({ onComplete, addXP }: LoopConveyorProps) {
  const [itemCount, setItemCount] = useState(5);
  const [running, setRunning] = useState(false);
  const [processed, setProcessed] = useState(0);
  const [stampingIndex, setStampingIndex] = useState(-1);
  const [stamped, setStamped] = useState<Set<number>>(new Set());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Exercise state
  const [exerciseStarted, setExerciseStarted] = useState(false);
  const [currentEx, setCurrentEx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [exFlash, setExFlash] = useState<'correct' | 'wrong' | null>(null);
  const [exDone, setExDone] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [animProgress, setAnimProgress] = useState(0);
  const [xpAwarded, setXpAwarded] = useState(false);

  // Conveyor belt logic
  const startBelt = useCallback(() => {
    setRunning(true);
    setProcessed(0);
    setStamped(new Set());
    setStampingIndex(0);
  }, []);

  const pauseBelt = useCallback(() => {
    setRunning(false);
  }, []);

  const resetBelt = useCallback(() => {
    setRunning(false);
    setProcessed(0);
    setStamped(new Set());
    setStampingIndex(-1);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (running && stampingIndex >= 0 && stampingIndex < itemCount) {
      intervalRef.current = setInterval(() => {
        setStampingIndex((prev) => {
          const next = prev + 1;
          setStamped((s) => {
            const ns = new Set(s);
            ns.add(prev);
            return ns;
          });
          setProcessed((p) => p + 1);
          if (next >= itemCount) {
            setRunning(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
          }
          return next;
        });
      }, 700);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, stampingIndex, itemCount]);

  // Animate exercise items
  useEffect(() => {
    if (!exerciseStarted || exDone) return;
    setAnimProgress(0);
    const ex = exercises[currentEx];
    let count = 0;
    const timer = setInterval(() => {
      count++;
      setAnimProgress(count);
      if (count >= ex.animCount) clearInterval(timer);
    }, 350);
    return () => clearInterval(timer);
  }, [currentEx, exerciseStarted, exDone]);

  const checkAnswer = useCallback(() => {
    const ex = exercises[currentEx];
    const numAnswer = parseInt(userAnswer, 10);
    if (numAnswer === ex.answer) {
      setExFlash('correct');
      setTimeout(() => {
        setExFlash(null);
        if (currentEx < exercises.length - 1) {
          setCurrentEx((c) => c + 1);
          setUserAnswer('');
          setShowAnswer(false);
        } else {
          setExDone(true);
        }
      }, 800);
    } else {
      setExFlash('wrong');
      setShowAnswer(true);
      setTimeout(() => {
        setExFlash(null);
      }, 800);
    }
  }, [currentEx, userAnswer]);

  useEffect(() => {
    if (exDone && !xpAwarded) {
      addXP(15);
      setXpAwarded(true);
    }
  }, [exDone, xpAwarded, addXP]);

  const renderAnimation = () => {
    const ex = exercises[currentEx];
    if (ex.animationType === 'dots') {
      return (
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', minHeight: 40 }}>
          {Array.from({ length: ex.animCount }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={
                i < animProgress ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
              }
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: 'var(--accent-secondary)',
              }}
            />
          ))}
        </div>
      );
    }
    if (ex.animationType === 'pages') {
      return (
        <div
          style={{
            display: 'flex',
            gap: 6,
            justifyContent: 'center',
            flexWrap: 'wrap',
            minHeight: 44,
          }}
        >
          {Array.from({ length: ex.animCount }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={
                i < animProgress ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
              }
              style={{
                width: 28,
                height: 36,
                borderRadius: 4,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                color: 'var(--text-dim)',
              }}
            >
              {i < animProgress ? '\u{1F4C4}' : ''}
            </motion.div>
          ))}
        </div>
      );
    }
    // counter
    return (
      <div
        style={{
          textAlign: 'center',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 32,
          fontWeight: 700,
          color: 'var(--accent-gold)',
          minHeight: 44,
        }}
      >
        {animProgress > 0 ? animProgress : '\u2014'}
      </div>
    );
  };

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
          Concept 3 of 5 — The Repeat Machine
        </span>

        <MentorBubble
          animate={true}
          message={
            "You're at a factory conveyor belt. Your job: stamp every box that passes.\n\nYou don't write 'stamp the box' 500 times. You set a rule: keep stamping every box until there are no more boxes.\n\nThat's a loop. Do something. Repeat. Until done."
          }
        />
      </div>

      {/* Conveyor Belt Widget */}
      <div
        style={{
          background: 'var(--bg-card)',
          borderRadius: 12,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Items:</span>
          <button
            onClick={() => setItemCount((c) => Math.max(1, c - 1))}
            disabled={running}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              fontSize: 18,
              cursor: running ? 'not-allowed' : 'pointer',
              opacity: running ? 0.5 : 1,
            }}
          >
            -
          </button>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--text-primary)',
              minWidth: 24,
              textAlign: 'center',
            }}
          >
            {itemCount}
          </span>
          <button
            onClick={() => setItemCount((c) => Math.min(10, c + 1))}
            disabled={running}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              fontSize: 18,
              cursor: running ? 'not-allowed' : 'pointer',
              opacity: running ? 0.5 : 1,
            }}
          >
            +
          </button>

          <div style={{ flex: 1 }} />

          {!running && processed === 0 && (
            <button
              onClick={startBelt}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--accent-secondary)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Start
            </button>
          )}
          {running && (
            <button
              onClick={pauseBelt}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--accent-gold)',
                color: '#000',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Pause
            </button>
          )}
          {!running && processed > 0 && processed < itemCount && (
            <button
              onClick={startBelt}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--accent-secondary)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Resume
            </button>
          )}
          <button
            onClick={resetBelt}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>

        {/* Belt visual */}
        <div
          style={{
            height: 140,
            background: 'var(--bg-elevated)',
            borderRadius: 10,
            overflow: 'hidden',
            position: 'relative',
            border: '1px solid var(--border)',
          }}
        >
          {/* Dashed belt line */}
          <div
            style={{
              position: 'absolute',
              bottom: 20,
              left: 0,
              right: 0,
              height: 3,
              backgroundImage:
                'repeating-linear-gradient(90deg, var(--text-dim) 0, var(--text-dim) 12px, transparent 12px, transparent 24px)',
              animation: running ? 'beltMove 1s linear infinite' : 'none',
            }}
          />
          <style>{`@keyframes beltMove { from { background-position-x: 0; } to { background-position-x: -24px; } }`}</style>

          {/* Stamper */}
          <motion.div
            animate={{ y: running && stampingIndex >= 0 && stampingIndex < itemCount ? [0, 20, 0] : 0 }}
            transition={{ duration: 0.3, repeat: running ? Infinity : 0, repeatDelay: 0.4 }}
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 40,
              height: 30,
              background: 'var(--accent-primary)',
              borderRadius: '0 0 6px 6px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              zIndex: 3,
            }}
          >
            <span style={{ fontSize: 10, color: '#fff', paddingBottom: 3 }}>STAMP</span>
          </motion.div>

          {/* Items */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              position: 'absolute',
              bottom: 32,
              left: 16,
              right: 16,
            }}
          >
            {Array.from({ length: itemCount }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ x: 200, opacity: 0 }}
                animate={{
                  x: 0,
                  opacity: 1,
                }}
                transition={{ delay: i * 0.15, duration: 0.3 }}
                style={{
                  width: 60,
                  height: 60,
                  background: 'var(--bg-card)',
                  border: `1px solid ${stamped.has(i) ? 'var(--accent-secondary)' : 'var(--border)'}`,
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  color: 'var(--text-secondary)',
                  position: 'relative',
                  flexShrink: 0,
                }}
              >
                <span>Item {i + 1}</span>
                {stamped.has(i) && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{
                      position: 'absolute',
                      top: 2,
                      right: 4,
                      fontSize: 16,
                      color: 'var(--accent-secondary)',
                    }}
                  >
                    &#x2713;
                  </motion.span>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Counter */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 14,
            color: 'var(--text-secondary)',
          }}
        >
          Processed: {processed} of {itemCount}
        </div>
      </div>

      {/* Count-the-Loop Exercise */}
      {!exerciseStarted ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setExerciseStarted(true)}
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
          Start Loop Exercise
        </motion.button>
      ) : !exDone ? (
        <div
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
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            Exercise {currentEx + 1} of {exercises.length}
          </span>

          {/* Animation area */}
          <div
            style={{
              minHeight: 60,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            {renderAnimation()}
          </div>

          {/* Question */}
          <div
            style={{
              fontSize: 15,
              color: 'var(--text-primary)',
              fontWeight: 500,
              textAlign: 'center',
            }}
          >
            {exercises[currentEx].prompt}
          </div>

          {/* Input + check */}
          <div
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <input
              type="number"
              value={userAnswer}
              onChange={(e) => {
                setUserAnswer(e.target.value);
                setShowAnswer(false);
              }}
              style={{
                width: 80,
                padding: '8px 12px',
                borderRadius: 8,
                border: `1px solid ${
                  exFlash === 'correct'
                    ? 'var(--accent-secondary)'
                    : exFlash === 'wrong'
                    ? 'var(--accent-warm)'
                    : 'var(--border)'
                }`,
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 16,
                textAlign: 'center',
                outline: 'none',
                transition: 'border-color 0.2s',
                animation: exFlash === 'wrong' ? 'shake 0.4s ease' : 'none',
              }}
            />
            <style>{`@keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }`}</style>
            <button
              onClick={checkAnswer}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--accent-primary)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Check
            </button>
          </div>

          {showAnswer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                fontSize: 13,
                color: 'var(--accent-warm)',
              }}
            >
              The answer is {exercises[currentEx].answer}. Try entering it!
            </motion.div>
          )}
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
          <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>+15 XP earned!</div>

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
