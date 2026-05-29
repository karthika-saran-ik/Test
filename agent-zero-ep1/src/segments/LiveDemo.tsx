import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MentorBubble from '../components/mentor/MentorBubble';
import { useTypewriter } from '../hooks/useTypewriter';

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

/* ── Demo Steps Data ─────────────────────────────────── */

const STEPS = [
  {
    title: 'Variables',
    code: `# Remember the labelled boxes?
player_name = "Alex"
score = 42
is_logged_in = True

print(player_name)   # Output: Alex
print(score)         # Output: 42`,
    explanation:
      "See how natural that is? Label = value. Python uses '=' to put a value into a box. The hashtag # is a comment \u2014 Python ignores it. It's a note for humans.",
  },
  {
    title: 'Conditions',
    code: `# Remember the airport gate?
bag_weight = 5.5

if bag_weight < 7:
    print("Allowed through \u2713")
else:
    print("Bag too heavy \u2717")

# Output: Allowed through \u2713`,
    explanation:
      "'if' is the gate. The condition comes right after it. The indentation \u2014 those spaces \u2014 means 'this belongs inside the if'. Python uses spaces instead of curly braces. Clean.",
  },
  {
    title: 'Loops',
    code: `# The conveyor belt, in code:
songs = ["Blinding Lights", "Levitating", "Stay"]

for song in songs:
    print("Now playing: " + song)

# Now playing: Blinding Lights
# Now playing: Levitating
# Now playing: Stay`,
    explanation:
      "'for song in songs' means: take each item from the list, call it 'song', and do the indented thing. Python reads almost like English. That's intentional.",
  },
  {
    title: 'Functions',
    code: `# The recipe, in code:
def make_greeting(name):
    greeting = "Hello, " + name + "!"
    return greeting

print(make_greeting("Alex"))   # Hello, Alex!
print(make_greeting("You"))    # Hello, You!`,
    explanation:
      "'def' means 'I'm defining a recipe'. The name after it is the function name. The bracket is the ingredient. 'return' sends the result back. Written once. Used twice. Works forever.",
  },
  {
    title: 'Data Structures',
    code: `# The playlist (list):
top_models = ["GPT-4", "Claude", "Gemini", "Llama"]

# The contact card (dictionary):
pb_profile = {
    "name": "Programming Basics",
    "role": "Your Python Guide",
    "episodes_completed": 0,
    "is_ready": True
}

print(top_models[0])       # GPT-4
print(pb_profile["name"])  # Programming Basics`,
    explanation:
      "Square brackets for lists. Curly braces for dictionaries. Lists use position numbers. Dicts use key names. You already know this \u2014 this is just how Python spells it.",
  },
];

/* ── Syntax Highlighter ──────────────────────────────── */

const KEYWORDS = new Set([
  'if', 'else', 'for', 'def', 'return', 'print', 'True', 'False', 'in',
]);

function highlightCode(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, lineIdx) => {
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < line.length) {
      // Comment
      if (line[i] === '#') {
        elements.push(
          <span key={`${lineIdx}-${i}`} style={{ color: 'var(--text-dim)' }}>
            {line.slice(i)}
          </span>
        );
        i = line.length;
        continue;
      }

      // String (double or single quote)
      if (line[i] === '"' || line[i] === "'") {
        const quote = line[i];
        let j = i + 1;
        while (j < line.length && line[j] !== quote) j++;
        j++; // include closing quote
        elements.push(
          <span key={`${lineIdx}-${i}`} style={{ color: 'var(--accent-secondary)' }}>
            {line.slice(i, j)}
          </span>
        );
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(line[i]) && (i === 0 || /[\s=<>:,([{+\-*/]/.test(line[i - 1]))) {
        let j = i;
        while (j < line.length && /[0-9.]/.test(line[j])) j++;
        elements.push(
          <span key={`${lineIdx}-${i}`} style={{ color: 'var(--accent-gold)' }}>
            {line.slice(i, j)}
          </span>
        );
        i = j;
        continue;
      }

      // Word (keyword or function name)
      if (/[a-zA-Z_]/.test(line[i])) {
        let j = i;
        while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);

        if (KEYWORDS.has(word)) {
          elements.push(
            <span key={`${lineIdx}-${i}`} style={{ color: 'var(--accent-warm)' }}>
              {word}
            </span>
          );
        } else if (j < line.length && line[j] === '(') {
          // Function name
          elements.push(
            <span key={`${lineIdx}-${i}`} style={{ color: 'var(--accent-primary)' }}>
              {word}
            </span>
          );
        } else {
          elements.push(
            <span key={`${lineIdx}-${i}`} style={{ color: 'var(--text-primary)' }}>
              {word}
            </span>
          );
        }
        i = j;
        continue;
      }

      // Anything else
      elements.push(
        <span key={`${lineIdx}-${i}`} style={{ color: 'var(--text-primary)' }}>
          {line[i]}
        </span>
      );
      i++;
    }

    return (
      <div key={lineIdx} style={{ minHeight: '1.5em' }}>
        {elements.length > 0 ? elements : '\u00A0'}
      </div>
    );
  });
}

/* ── Typewriter Code Display ─────────────────────────── */

function TypewriterCode({
  code,
  immediate,
}: {
  code: string;
  immediate?: boolean;
}) {
  const { displayed } = useTypewriter(code, 15, immediate ? 0 : 200);
  const text = immediate ? code : displayed;
  const highlighted = useMemo(() => highlightCode(text), [text]);

  return (
    <pre
      className="mono m-0 overflow-x-auto"
      style={{
        fontSize: 13,
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {highlighted}
    </pre>
  );
}

/* ── Main LiveDemo Component ─────────────────────────── */

export default function LiveDemo({
  state,
  addXP,
  setSegment,
  setDemoStep,
}: SegmentProps) {
  const step = state.demoStep;
  const [autoPlay, setAutoPlay] = useState(false);
  const [completed, setCompleted] = useState(false);
  const autoRef = useRef<number | null>(null);

  const currentStep = STEPS[step] || STEPS[0];

  // Auto-play
  useEffect(() => {
    if (!autoPlay) {
      if (autoRef.current) clearTimeout(autoRef.current);
      return;
    }
    autoRef.current = window.setTimeout(() => {
      if (step < 4) {
        setDemoStep(step + 1);
      } else {
        setAutoPlay(false);
        setCompleted(true);
      }
    }, 5000);
    return () => {
      if (autoRef.current) clearTimeout(autoRef.current);
    };
  }, [autoPlay, step, setDemoStep]);

  const goNext = useCallback(() => {
    if (step < 4) {
      setDemoStep(step + 1);
    } else if (!completed) {
      setCompleted(true);
    }
  }, [step, setDemoStep, completed]);

  const goPrev = useCallback(() => {
    if (step > 0) setDemoStep(step - 1);
  }, [step, setDemoStep]);

  // Grant XP on completing step 5
  useEffect(() => {
    if (completed) {
      addXP(30);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);

  // Build combined code for all previous steps shown instantly + current step typed
  const previousCode = STEPS.slice(0, step)
    .map((s) => s.code)
    .join('\n\n');

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}>
      <MentorBubble
        message="Now I'll show you how Python actually writes what you just learned. Watch first. Don't memorise \u2014 just feel the pattern. It'll look familiar."
        animate
      />

      {/* Two-column layout */}
      <div
        className="mt-8"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr 1fr',
          gap: 20,
        }}
      >
        {/* Left - Code Panel */}
        <div
          className="overflow-hidden rounded-xl"
          style={{
            background: '#0D1117',
            border: '1px solid var(--border)',
          }}
        >
          {/* Header bar */}
          <div
            className="flex items-center gap-2 px-4 py-3"
            style={{
              borderBottom: '1px solid var(--border)',
              background: '#161B22',
            }}
          >
            <span
              className="inline-block rounded-full"
              style={{ width: 10, height: 10, background: '#FF5F56' }}
            />
            <span
              className="inline-block rounded-full"
              style={{ width: 10, height: 10, background: '#FFBD2E' }}
            />
            <span
              className="inline-block rounded-full"
              style={{ width: 10, height: 10, background: '#27C93F' }}
            />
            <span
              className="ml-3 text-xs"
              style={{ color: 'var(--text-dim)', fontFamily: "'JetBrains Mono', monospace" }}
            >
              episode_01.py
            </span>
          </div>

          {/* Code body */}
          <div className="p-4" style={{ minHeight: 260 }}>
            {/* Previous steps shown instantly */}
            {previousCode && (
              <div className="mb-4" style={{ opacity: 0.5 }}>
                <TypewriterCode code={previousCode} immediate />
              </div>
            )}
            {/* Current step typed char by char */}
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <TypewriterCode code={currentStep.code} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right - Explanation Panel */}
        <div className="flex flex-col gap-4">
          <div
            className="rounded-xl p-1"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="p-3">
              <p
                className="mb-2 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-primary)' }}
              >
                Step {step + 1}: {currentStep.title}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <MentorBubble message={currentStep.explanation} animate />
            </motion.div>
          </AnimatePresence>

          {/* Completed message */}
          {completed && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <MentorBubble
                message="That's Python. Five concepts, five patterns. You already recognise them because you learned the ideas first. That's the secret."
                animate
                delay={300}
              />
            </motion.div>
          )}
        </div>
      </div>

      {/* Step controls */}
      <div
        className="mt-6 flex items-center justify-between"
        style={{ maxWidth: 960 }}
      >
        <button
          onClick={goPrev}
          disabled={step === 0}
          className="rounded-lg px-5 py-2 text-sm font-semibold transition-opacity"
          style={{
            background: 'var(--bg-elevated)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border)',
            opacity: step === 0 ? 0.3 : 1,
            cursor: step === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          Prev
        </button>

        {/* Step indicators */}
        <div className="flex items-center gap-2">
          {STEPS.map((_, idx) => (
            <div
              key={idx}
              className="rounded-full transition-all"
              style={{
                width: idx === step ? 24 : 8,
                height: 8,
                background:
                  idx === step
                    ? 'var(--accent-primary)'
                    : idx < step
                    ? 'var(--accent-secondary)'
                    : 'var(--bg-elevated)',
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Auto-play toggle */}
          <button
            onClick={() => setAutoPlay((a) => !a)}
            className="rounded-lg px-4 py-2 text-xs font-semibold"
            style={{
              background: autoPlay ? 'var(--accent-primary)' : 'var(--bg-elevated)',
              color: autoPlay ? '#fff' : 'var(--text-secondary)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
            }}
          >
            {autoPlay ? 'Pause' : 'Auto-play'}
          </button>

          {!completed ? (
            <button
              onClick={goNext}
              className="rounded-lg px-5 py-2 text-sm font-semibold"
              style={{
                background: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Next
            </button>
          ) : (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSegment(5)}
              className="rounded-lg px-5 py-2 text-sm font-bold"
              style={{
                background: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Continue to Mission &rarr;
            </motion.button>
          )}
        </div>
      </div>

      {/* Responsive: stack on mobile */}
      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: 1.5fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
