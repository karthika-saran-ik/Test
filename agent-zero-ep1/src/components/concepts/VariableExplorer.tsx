import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import MentorBubble from '../mentor/MentorBubble';

interface VariableExplorerProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

type VarType = 'string' | 'number' | 'boolean';

interface BoxData {
  label: string;
  value: string;
  type: VarType;
}

const boxes: BoxData[] = [
  { label: 'player_name', value: '"Alex"', type: 'string' },
  { label: 'score', value: '42', type: 'number' },
  { label: 'is_logged_in', value: 'True', type: 'boolean' },
];

const typeColor: Record<VarType, string> = {
  string: '#00E5A0',
  number: '#FFD166',
  boolean: '#7C6FFF',
};

const matchLabels = ['age', 'city', 'has_pet'];
const matchValues = ['"Mumbai"', 'True', '29'];
const correctMap: Record<string, string> = {
  age: '29',
  city: '"Mumbai"',
  has_pet: 'True',
};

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

/* ---- Variable Box ---- */
function VariableBox({ box }: { box: BoxData }) {
  const [open, setOpen] = useState(false);
  const [editValue, setEditValue] = useState(box.value);

  return (
    <div
      style={{
        width: 160,
        height: 180,
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
      }}
      onClick={() => setOpen((o) => !o)}
    >
      {/* Label strip */}
      <div
        style={{
          height: 32,
          background: 'var(--bg-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12,
          color: 'var(--accent-primary)',
        }}
      >
        {box.label}
      </div>

      {/* Lid */}
      <div
        style={{
          height: 28,
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          transformOrigin: 'top center',
          transform: open ? 'rotateX(-25deg)' : 'rotateX(0deg)',
          transition: 'transform 0.3s ease',
        }}
      />

      {/* Value inside */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 12,
          gap: 8,
        }}
      >
        {open ? (
          <>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 16,
                fontWeight: 600,
                color: typeColor[box.type],
              }}
            >
              {editValue}
            </span>
            <input
              type="text"
              value={editValue}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setEditValue(e.target.value)}
              style={{
                width: '90%',
                padding: '4px 8px',
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                textAlign: 'center',
                outline: 'none',
              }}
            />
          </>
        ) : (
          <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>Click to open</span>
        )}
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            style={{
              position: 'absolute',
              bottom: -32,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '4px 10px',
              fontSize: 11,
              color: 'var(--text-secondary)',
              whiteSpace: 'nowrap',
              zIndex: 10,
            }}
          >
            {box.type} variable
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---- Main Component ---- */
export default function VariableExplorer({ onComplete, addXP }: VariableExplorerProps) {
  const [openedBoxes, setOpenedBoxes] = useState<Set<number>>(new Set());
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState<{ id: string; color: string } | null>(null);
  const [allMatched, setAllMatched] = useState(false);

  const showExercise = openedBoxes.size >= 3;

  const handleBoxClick = useCallback((index: number) => {
    setOpenedBoxes((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const unmatchedValues = matchValues.filter(
    (v) => !Object.values(matches).includes(v)
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const draggedValue = active.id as string;
      const droppedLabel = over.id as string;

      if (correctMap[droppedLabel] === draggedValue) {
        setFlash({ id: droppedLabel, color: 'var(--accent-secondary)' });
        const next = { ...matches, [droppedLabel]: draggedValue };
        setMatches(next);

        if (Object.keys(next).length === 3) {
          setTimeout(() => {
            setAllMatched(true);
            addXP(15);
          }, 400);
        }
      } else {
        setFlash({ id: droppedLabel, color: 'var(--accent-warm)' });
      }

      setTimeout(() => setFlash(null), 600);
    },
    [matches, addXP]
  );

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
          Concept 1 of 5 — The Labelled Box
        </span>

        <MentorBubble
          animate={true}
          message={
            "Imagine you're moving house. Boxes everywhere. You write labels on them: 'Kitchen stuff', 'Books', 'Cables I'll never use'.\n\nIn programming, a variable is a labelled box for data. The label is the name. The stuff inside is the value. That's it."
          }
        />
      </div>

      {/* Box Visualizer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 24,
          justifyItems: 'center',
          paddingBottom: 36,
        }}
      >
        {boxes.map((box, i) => (
          <div key={box.label} onClick={() => handleBoxClick(i)} style={{ position: 'relative' }}>
            <VariableBox box={box} />
          </div>
        ))}
      </div>

      {/* Drag-Match Exercise */}
      <AnimatePresence>
        {showExercise && (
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
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--text-primary)',
              }}
            >
              Match each label to its value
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
                {/* Left: Droppable labels */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {matchLabels.map((label) => {
                    const isMatched = !!matches[label];
                    const isFlashing = flash?.id === label;
                    return (
                      <Droppable key={label} id={label} matched={isMatched}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            transition: 'all 0.2s',
                            boxShadow: isFlashing
                              ? `0 0 12px ${flash.color}`
                              : 'none',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: 14,
                              color: 'var(--accent-primary)',
                            }}
                          >
                            {label}
                          </span>
                          {isMatched && (
                            <span
                              style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: 13,
                                color: 'var(--accent-secondary)',
                              }}
                            >
                              = {matches[label]}
                            </span>
                          )}
                        </div>
                      </Droppable>
                    );
                  })}
                </div>

                {/* Right: Draggable values */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {unmatchedValues.map((val) => (
                    <Draggable key={val} id={val}>
                      <div
                        style={{
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          padding: '10px 16px',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 14,
                          color: 'var(--accent-gold)',
                          textAlign: 'center',
                        }}
                      >
                        {val}
                      </div>
                    </Draggable>
                  ))}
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
                    message="Perfect! You matched every label to its value. Variables are just labelled containers -- name on the outside, data on the inside. You've got it."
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
                    Got it — Next Concept &rarr;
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
