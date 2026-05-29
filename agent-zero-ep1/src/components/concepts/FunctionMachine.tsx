import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import MentorBubble from '../mentor/MentorBubble';

interface FunctionMachineProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

type RecipeKey = 'make_greeting' | 'calculate_tip' | 'is_adult';

interface RecipeDef {
  key: RecipeKey;
  label: string;
  inputLabel: string;
  inputType: 'text' | 'number';
  defaultValue: string;
  steps: string[];
  run: (input: string) => string;
  outputColor: string;
}

const recipes: RecipeDef[] = [
  {
    key: 'make_greeting',
    label: 'make_greeting',
    inputLabel: 'name',
    inputType: 'text',
    defaultValue: 'Alex',
    steps: ['Take the name', 'Add "Hello, " before it', 'Add "!" after it'],
    run: (v) => `Hello, ${v}!`,
    outputColor: 'var(--accent-secondary)',
  },
  {
    key: 'calculate_tip',
    label: 'calculate_tip',
    inputLabel: 'amount',
    inputType: 'number',
    defaultValue: '500',
    steps: ['Take the amount', 'Multiply by 0.1', 'Return the result'],
    run: (v) => String(parseFloat(v) * 0.1 || 0),
    outputColor: 'var(--accent-gold)',
  },
  {
    key: 'is_adult',
    label: 'is_adult',
    inputLabel: 'age',
    inputType: 'number',
    defaultValue: '17',
    steps: ['Take the age', 'Check if age ≥ 18', 'Return Yes or No'],
    run: (v) => (parseFloat(v) >= 18 ? 'Yes' : 'No'),
    outputColor: 'var(--accent-primary)',
  },
];

const matchPairs: { fn: string; desc: string }[] = [
  { fn: 'send_email()', desc: 'Delivers a message to an inbox' },
  { fn: 'check_even_odd()', desc: 'Checks if a number is even or odd' },
  { fn: 'compress_image()', desc: 'Compresses an image to smaller size' },
  { fn: 'sort_playlist()', desc: 'Arranges songs in order' },
];

const correctMatchMap: Record<string, string> = {};
matchPairs.forEach((p) => {
  correctMatchMap[p.desc] = p.fn;
});

/* Shuffled descriptions for right column */
const descriptions = [
  'Checks if a number is even or odd',
  'Compresses an image to smaller size',
  'Delivers a message to an inbox',
  'Arranges songs in order',
];

const functionNames = matchPairs.map((p) => p.fn);

/* ---- Inline Draggable ---- */
function Draggable({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  const style: React.CSSProperties = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    opacity: isDragging ? 0.6 : 1,
    cursor: 'grab',
    touchAction: 'none',
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
}

/* ---- Inline Droppable ---- */
function Droppable({
  id,
  children,
  matched,
}: {
  id: string;
  children: React.ReactNode;
  matched: boolean;
}) {
  const { isOver, setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        background: matched
          ? 'rgba(0,229,160,0.12)'
          : isOver
          ? 'rgba(124,111,255,0.15)'
          : 'var(--bg-elevated)',
        border: `1px dashed ${matched ? 'var(--accent-secondary)' : isOver ? 'var(--accent-primary)' : 'var(--border)'}`,
        borderRadius: 8,
        padding: '10px 16px',
        minHeight: 44,
        transition: 'all 0.2s',
      }}
    >
      {children}
    </div>
  );
}

/* ---- Recipe Machine Card ---- */
function RecipeMachineCard({
  recipe,
  onRun,
}: {
  recipe: RecipeDef;
  onRun: (key: RecipeKey) => void;
}) {
  const [inputVal, setInputVal] = useState(recipe.defaultValue);
  const [output, setOutput] = useState<string | null>(null);
  const [stepsVisible, setStepsVisible] = useState(false);
  const [flashOutput, setFlashOutput] = useState(false);

  const handleRun = () => {
    setStepsVisible(true);
    setTimeout(() => {
      const result = recipe.run(inputVal);
      setOutput(result);
      setFlashOutput(true);
      setTimeout(() => setFlashOutput(false), 600);
      onRun(recipe.key);
    }, recipe.steps.length * 300 + 200);
  };

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Function name header */}
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--accent-primary)',
        }}
      >
        {recipe.label}({recipe.inputLabel})
      </div>

      {/* Three-column machine layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.4fr 1fr',
          gap: 12,
          alignItems: 'start',
        }}
      >
        {/* Input */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            borderRadius: 8,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Input
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{recipe.inputLabel}</span>
          <input
            type={recipe.inputType}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 10px',
              borderRadius: 6,
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Process steps */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            borderRadius: 8,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Process
          </span>
          {recipe.steps.map((step, i) => (
            <AnimatePresence key={i}>
              {stepsVisible && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.3, duration: 0.3 }}
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    gap: 6,
                    alignItems: 'flex-start',
                  }}
                >
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 600, flexShrink: 0 }}>{i + 1}.</span>
                  <span>{step}</span>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
          {!stepsVisible && (
            <span style={{ fontSize: 12, color: 'var(--text-dim)', fontStyle: 'italic' }}>
              Click Run to see steps
            </span>
          )}
        </div>

        {/* Output */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            borderRadius: 8,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Output
          </span>
          {output !== null ? (
            <motion.div
              animate={flashOutput ? { scale: [1, 1.15, 1], opacity: [1, 0.7, 1] } : {}}
              transition={{ duration: 0.4 }}
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 15,
                fontWeight: 600,
                color: recipe.outputColor,
                wordBreak: 'break-word',
              }}
            >
              {output}
            </motion.div>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-dim)', fontStyle: 'italic' }}>—</span>
          )}
        </div>
      </div>

      {/* Run button */}
      <button
        onClick={handleRun}
        style={{
          alignSelf: 'center',
          padding: '8px 24px',
          borderRadius: 8,
          border: 'none',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          color: '#fff',
          fontWeight: 600,
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        &#9654; Run
      </button>
    </div>
  );
}

/* ---- Main Component ---- */
export default function FunctionMachine({ onComplete, addXP }: FunctionMachineProps) {
  const [activeTab, setActiveTab] = useState<RecipeKey>('make_greeting');
  const [recipesRun, setRecipesRun] = useState<Set<RecipeKey>>(new Set());
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState<{ id: string; color: string } | null>(null);
  const [allMatched, setAllMatched] = useState(false);

  const allRecipesRun = recipesRun.size >= 3;

  const handleRecipeRun = useCallback((key: RecipeKey) => {
    setRecipesRun((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const unmatchedFns = functionNames.filter((fn) => !Object.values(matches).includes(fn));

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const draggedFn = active.id as string;
      const droppedDesc = over.id as string;

      if (correctMatchMap[droppedDesc] === draggedFn) {
        setFlash({ id: droppedDesc, color: 'var(--accent-secondary)' });
        const next = { ...matches, [droppedDesc]: draggedFn };
        setMatches(next);

        if (Object.keys(next).length === 4) {
          setTimeout(() => {
            setAllMatched(true);
            addXP(15);
          }, 400);
        }
      } else {
        setFlash({ id: droppedDesc, color: 'var(--accent-warm)' });
      }

      setTimeout(() => setFlash(null), 600);
    },
    [matches, addXP]
  );

  const tabs: RecipeKey[] = ['make_greeting', 'calculate_tip', 'is_adult'];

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
          Concept 4 of 5 — The Named Recipe
        </span>

        <MentorBubble
          animate={true}
          message={
            "You make coffee every morning. You don't re-learn how each time. You have a process with a name: make_coffee.\n\nA function is a named recipe. Write the steps once, give it a name, call the name whenever you need it. All those steps happen. Every time. For free."
          }
        />
      </div>

      {/* Recipe Machine Widget */}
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
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
          Recipe Machine
        </h3>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8 }}>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: 'none',
                background: activeTab === tab ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              {tab}
              {recipesRun.has(tab) && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: 'var(--accent-secondary)',
                  }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Active recipe card */}
        {recipes
          .filter((r) => r.key === activeTab)
          .map((r) => (
            <RecipeMachineCard key={r.key} recipe={r} onRun={handleRecipeRun} />
          ))}

        {/* Progress indicator */}
        <div style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>
          Recipes run: {recipesRun.size} / 3
        </div>
      </div>

      {/* Function Matcher */}
      <AnimatePresence>
        {allRecipesRun && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              background: 'var(--bg-card)',
              borderRadius: 12,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
              Function Matcher — Drag the function to its description
            </h3>

            <DndContext onDragEnd={handleDragEnd}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 24,
                  alignItems: 'start',
                }}
              >
                {/* Left: Draggable function names */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Functions
                  </span>
                  {unmatchedFns.map((fn) => (
                    <Draggable key={fn} id={fn}>
                      <div
                        style={{
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          padding: '10px 16px',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 13,
                          color: 'var(--accent-primary)',
                          textAlign: 'center',
                        }}
                      >
                        {fn}
                      </div>
                    </Draggable>
                  ))}
                </div>

                {/* Right: Droppable descriptions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Descriptions
                  </span>
                  {descriptions.map((desc) => {
                    const isMatched = !!matches[desc];
                    const isFlashing = flash?.id === desc;
                    return (
                      <Droppable key={desc} id={desc} matched={isMatched}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            transition: 'all 0.2s',
                            boxShadow: isFlashing ? `0 0 12px ${flash.color}` : 'none',
                          }}
                        >
                          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{desc}</span>
                          {isMatched && (
                            <span
                              style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: 12,
                                color: 'var(--accent-secondary)',
                                flexShrink: 0,
                              }}
                            >
                              ✓ {matches[desc]}
                            </span>
                          )}
                        </div>
                      </Droppable>
                    );
                  })}
                </div>
              </div>
            </DndContext>

            {/* Completion */}
            <AnimatePresence>
              {allMatched && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <MentorBubble
                    animate={true}
                    message="You see it now. Functions are named recipes — define once, call anywhere. That's how every real program is built: small, named pieces working together."
                  />

                  <button
                    onClick={onComplete}
                    style={{
                      alignSelf: 'flex-end',
                      padding: '12px 28px',
                      borderRadius: 10,
                      border: 'none',
                      background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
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
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
