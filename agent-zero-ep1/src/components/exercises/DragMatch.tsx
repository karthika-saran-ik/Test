import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';

interface Pair {
  left: string;
  right: string;
}

interface DragMatchProps {
  pairs: Pair[];
  onAllMatched: () => void;
}

/* ── Draggable Chip ─────────────────────────────────── */

function DraggableChip({
  id,
  label,
  matched,
}: {
  id: string;
  label: string;
  matched: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id, disabled: matched });

  const style: React.CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.4 : 1,
    cursor: matched ? 'default' : 'grab',
  };

  return (
    <motion.div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className={`
        select-none rounded-[10px] border px-[14px] py-[8px]
        font-mono text-[12px] leading-tight transition-colors
        ${
          matched
            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]'
            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
        }
      `}
      layout
    >
      <span className="flex items-center gap-2">
        {label}
        {matched && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-[var(--accent-secondary)]"
          >
            ✓
          </motion.span>
        )}
      </span>
    </motion.div>
  );
}

/* ── Droppable Zone ─────────────────────────────────── */

function DroppableZone({
  id,
  label,
  matched,
  flash,
}: {
  id: string;
  label: string;
  matched: boolean;
  flash: 'correct' | 'incorrect' | null;
}) {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <motion.div
      ref={setNodeRef}
      animate={
        flash === 'correct'
          ? { borderColor: 'var(--accent-secondary)' }
          : flash === 'incorrect'
          ? { borderColor: 'var(--accent-warm)' }
          : {}
      }
      transition={{ duration: 0.4 }}
      className={`
        flex min-h-[44px] items-center justify-center rounded-[10px] border
        px-[14px] py-[8px] font-mono text-[12px] transition-colors
        ${
          matched
            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]'
            : isOver
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
            : 'border-dashed border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
        }
      `}
    >
      {label}
      {matched && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-2 text-[var(--accent-secondary)]"
        >
          ✓
        </motion.span>
      )}
    </motion.div>
  );
}

/* ── Main Component ─────────────────────────────────── */

const DragMatch: React.FC<DragMatchProps> = ({ pairs, onAllMatched }) => {
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [flashes, setFlashes] = useState<
    Record<string, 'correct' | 'incorrect' | null>
  >({});
  const [activeId, setActiveId] = useState<string | null>(null);

  // Shuffle the right-side items once
  const [shuffledRight] = useState(() =>
    [...pairs].sort(() => Math.random() - 0.5)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveId(null);
      const { active, over } = event;
      if (!over) return;

      const draggedLeft = active.id as string;
      const droppedRight = over.id as string;

      // Find the correct match for the dragged item
      const pair = pairs.find((p) => p.left === draggedLeft);
      if (!pair) return;

      if (pair.right === droppedRight) {
        // Correct match
        setFlashes((prev) => ({ ...prev, [droppedRight]: 'correct' }));
        setMatchedPairs((prev) => {
          const next = new Set(prev);
          next.add(draggedLeft);
          return next;
        });
        setTimeout(() => {
          setFlashes((prev) => ({ ...prev, [droppedRight]: null }));
        }, 600);
      } else {
        // Incorrect match
        setFlashes((prev) => ({ ...prev, [droppedRight]: 'incorrect' }));
        setTimeout(() => {
          setFlashes((prev) => ({ ...prev, [droppedRight]: null }));
        }, 400);
      }
    },
    [pairs]
  );

  // Check if all matched
  useEffect(() => {
    if (matchedPairs.size === pairs.length && pairs.length > 0) {
      onAllMatched();
    }
  }, [matchedPairs, pairs.length, onAllMatched]);

  const activeLabel = activeId || '';

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-2 gap-6">
        {/* Left column — draggable chips */}
        <div className="flex flex-col gap-3">
          {pairs.map((p) => (
            <DraggableChip
              key={p.left}
              id={p.left}
              label={p.left}
              matched={matchedPairs.has(p.left)}
            />
          ))}
        </div>

        {/* Right column — drop zones */}
        <div className="flex flex-col gap-3">
          {shuffledRight.map((p) => (
            <DroppableZone
              key={p.right}
              id={p.right}
              label={p.right}
              matched={[...matchedPairs].some(
                (left) => pairs.find((pr) => pr.left === left)?.right === p.right
              )}
              flash={flashes[p.right] ?? null}
            />
          ))}
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeId ? (
          <div className="rounded-[10px] border border-[var(--accent-primary)] bg-[var(--bg-card)] px-[14px] py-[8px] font-mono text-[12px] text-[var(--text-primary)] shadow-lg">
            {activeLabel}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default DragMatch;
