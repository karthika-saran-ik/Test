import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import MentorBubble from '../mentor/MentorBubble';

interface DataOrganizerProps {
  onComplete: () => void;
  addXP: (n: number) => void;
}

interface DictEntry {
  key: string;
  value: string | number | boolean;
}

const initialPlaylist = ['Blinding Lights', 'Levitating', 'Stay', 'As It Was', 'Flowers'];

const initialDict: DictEntry[] = [
  { key: 'name', value: 'Dr. Maya Chen' },
  { key: 'role', value: 'AI Researcher' },
  { key: 'institution', value: 'NEXUS Lab' },
  { key: 'papers_published', value: 47 },
  { key: 'is_hiring', value: true },
];

const sortChips: { label: string; answer: 'LIST' | 'DICTIONARY' }[] = [
  { label: '["red","blue","green"]', answer: 'LIST' },
  { label: '{name:"Alice", age:30}', answer: 'DICTIONARY' },
  { label: '[100, 200, 300]', answer: 'LIST' },
  { label: '{model:"GPT-4",params:"175B"}', answer: 'DICTIONARY' },
  { label: '["Mon","Tue","Wed"]', answer: 'LIST' },
  { label: '{city:"Chennai",country:"IN"}', answer: 'DICTIONARY' },
  { label: '[1, 2, 3]', answer: 'LIST' },
  { label: '{title:"Inception",year:2010}', answer: 'DICTIONARY' },
];

function valueColor(val: string | number | boolean): string {
  if (typeof val === 'boolean') return 'var(--accent-primary)';
  if (typeof val === 'number') return 'var(--accent-gold)';
  return 'var(--accent-secondary)';
}

function formatValue(val: string | number | boolean): string {
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  return String(val);
}

/* ---- Inline Draggable ---- */
function Draggable({ id, children, disabled }: { id: string; children: React.ReactNode; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled });
  const style: React.CSSProperties = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    opacity: isDragging ? 0.6 : 1,
    cursor: disabled ? 'default' : 'grab',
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
  highlight,
}: {
  id: string;
  children: React.ReactNode;
  highlight?: string;
}) {
  const { isOver, setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        background: highlight
          ? highlight === 'green'
            ? 'rgba(0,229,160,0.08)'
            : 'rgba(255,122,92,0.08)'
          : isOver
          ? 'rgba(124,111,255,0.1)'
          : 'transparent',
        border: `2px dashed ${
          highlight === 'green'
            ? 'var(--accent-secondary)'
            : highlight === 'red'
            ? 'var(--accent-warm)'
            : isOver
            ? 'var(--accent-primary)'
            : 'var(--border)'
        }`,
        borderRadius: 12,
        padding: 16,
        minHeight: 120,
        transition: 'all 0.2s',
      }}
    >
      {children}
    </div>
  );
}

/* ---- Main Component ---- */
export default function DataOrganizer({ onComplete, addXP }: DataOrganizerProps) {
  // List state
  const [playlist, setPlaylist] = useState<string[]>([...initialPlaylist]);
  const [selectedListIndex, setSelectedListIndex] = useState<number | null>(null);
  const [newItem, setNewItem] = useState('');
  const [listInteracted, setListInteracted] = useState(false);

  // Dict state
  const [dict, setDict] = useState<DictEntry[]>(initialDict.map((d) => ({ ...d })));
  const [selectedDictKey, setSelectedDictKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [dictInteracted, setDictInteracted] = useState(false);

  // Sort exercise state
  const [sorted, setSorted] = useState<Record<string, 'LIST' | 'DICTIONARY'>>({});
  const [chipFlash, setChipFlash] = useState<{ label: string; color: 'green' | 'red' } | null>(null);
  const [zoneFlash, setZoneFlash] = useState<{ zone: string; color: 'green' | 'red' } | null>(null);
  const [allSorted, setAllSorted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const showSortExercise = listInteracted && dictInteracted;

  // List handlers
  const handleListClick = (i: number) => {
    setSelectedListIndex(i);
    setListInteracted(true);
  };

  const handleAddItem = () => {
    if (newItem.trim()) {
      setPlaylist((prev) => [...prev, newItem.trim()]);
      setNewItem('');
    }
  };

  const handleRemoveItem = (i: number) => {
    setPlaylist((prev) => prev.filter((_, idx) => idx !== i));
    if (selectedListIndex === i) setSelectedListIndex(null);
  };

  // Dict handlers
  const handleDictClick = (key: string) => {
    setSelectedDictKey(key);
    setDictInteracted(true);
  };

  const handleValueClick = (key: string, val: string | number | boolean) => {
    setEditingKey(key);
    setEditValue(String(val));
    setDictInteracted(true);
  };

  const handleValueSave = (key: string) => {
    setDict((prev) =>
      prev.map((entry) => {
        if (entry.key !== key) return entry;
        const orig = initialDict.find((d) => d.key === key);
        let newVal: string | number | boolean = editValue;
        if (orig && typeof orig.value === 'number') {
          const parsed = parseFloat(editValue);
          if (!isNaN(parsed)) newVal = parsed;
        } else if (orig && typeof orig.value === 'boolean') {
          newVal = editValue.toLowerCase() === 'true';
        }
        return { ...entry, value: newVal };
      })
    );
    setEditingKey(null);
  };

  // Sort drag handler
  const handleSortDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const chipLabel = active.id as string;
      const zone = over.id as 'LIST' | 'DICTIONARY';

      const chip = sortChips.find((c) => c.label === chipLabel);
      if (!chip) return;

      if (chip.answer === zone) {
        setChipFlash({ label: chipLabel, color: 'green' });
        setZoneFlash({ zone, color: 'green' });
        const next = { ...sorted, [chipLabel]: zone };
        setSorted(next);

        if (Object.keys(next).length === 8) {
          setTimeout(() => {
            setAllSorted(true);
            addXP(20);
          }, 500);
        }
      } else {
        setChipFlash({ label: chipLabel, color: 'red' });
        setZoneFlash({ zone, color: 'red' });
      }

      setTimeout(() => {
        setChipFlash(null);
        setZoneFlash(null);
      }, 600);
    },
    [sorted, addXP]
  );

  const handleFinalComplete = useCallback(() => {
    setCompleted(true);
    onComplete();
  }, [onComplete]);

  const unsortedChips = sortChips.filter((c) => !sorted[c.label]);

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
          Concept 5 of 5 — Organising Your World
        </span>

        <MentorBubble
          animate={true}
          message={
            "You have 100 songs. You make a playlist — one container, all songs, in order. That's a List.\n\nYou have a person's details: name, phone, email. You create a contact card — one container, labelled. That's a Dictionary.\n\nTwo ways to organise data. You'll use both every single day."
          }
        />
      </div>

      {/* Two-Panel Explorer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        {/* Left Panel — The List */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--accent-secondary)',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            List — ordered items
          </h3>

          <div
            style={{
              background: 'var(--bg-elevated)',
              borderRadius: 8,
              maxHeight: 300,
              overflowY: 'auto',
            }}
          >
            {playlist.map((item, i) => (
              <div
                key={`${item}-${i}`}
                onClick={() => handleListClick(i)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderBottom: i < playlist.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer',
                  background: selectedListIndex === i ? 'rgba(124,111,255,0.12)' : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11,
                      color: 'var(--text-dim)',
                      minWidth: 16,
                    }}
                  >
                    {i}
                  </span>
                  <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>{item}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveItem(i);
                  }}
                  className="opacity-0 group-hover:opacity-100"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-warm)',
                    cursor: 'pointer',
                    fontSize: 16,
                    padding: '0 4px',
                    opacity: 0.4,
                  }}
                  onMouseEnter={(e) => ((e.target as HTMLElement).style.opacity = '1')}
                  onMouseLeave={(e) => ((e.target as HTMLElement).style.opacity = '0.4')}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>

          {/* Tooltip */}
          <AnimatePresence>
            {selectedListIndex !== null && selectedListIndex < playlist.length && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--accent-primary)',
                  borderRadius: 8,
                  padding: '8px 14px',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                Item at position {selectedListIndex}: &apos;{playlist[selectedListIndex]}&apos;
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add item */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
              placeholder="Add a song..."
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button
              onClick={handleAddItem}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--accent-secondary)',
                color: '#111',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Add
            </button>
          </div>
        </div>

        {/* Right Panel — The Dictionary */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--accent-gold)',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Dictionary — labelled items
          </h3>

          <div
            style={{
              background: 'var(--bg-elevated)',
              borderRadius: 8,
              padding: 4,
            }}
          >
            {/* Opening brace */}
            <div
              style={{
                padding: '6px 14px',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                color: 'var(--text-dim)',
              }}
            >
              {'{'}
            </div>

            {dict.map((entry) => (
              <div
                key={entry.key}
                onClick={() => handleDictClick(entry.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 14px 8px 28px',
                  cursor: 'pointer',
                  background: selectedDictKey === entry.key ? 'rgba(124,111,255,0.12)' : 'transparent',
                  transition: 'background 0.15s',
                  borderRadius: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13,
                    color: 'var(--text-dim)',
                  }}
                >
                  &quot;{entry.key}&quot;:
                </span>

                {editingKey === entry.key ? (
                  <input
                    autoFocus
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleValueSave(entry.key)}
                    onKeyDown={(e) => e.key === 'Enter' && handleValueSave(entry.key)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      border: `1px solid var(--accent-primary)`,
                      background: 'var(--bg-card)',
                      color: valueColor(entry.value),
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 13,
                      outline: 'none',
                      width: 140,
                    }}
                  />
                ) : (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      handleValueClick(entry.key, entry.value);
                    }}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 13,
                      color: valueColor(entry.value),
                      cursor: 'text',
                    }}
                  >
                    {formatValue(entry.value)}
                  </span>
                )}
              </div>
            ))}

            {/* Closing brace */}
            <div
              style={{
                padding: '6px 14px',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                color: 'var(--text-dim)',
              }}
            >
              {'}'}
            </div>
          </div>

          {/* Tooltip */}
          <AnimatePresence>
            {selectedDictKey && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--accent-gold)',
                  borderRadius: 8,
                  padding: '8px 14px',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                Key &quot;{selectedDictKey}&quot;:{' '}
                {formatValue(dict.find((d) => d.key === selectedDictKey)?.value ?? '')}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Sort Exercise */}
      <AnimatePresence>
        {showSortExercise && !completed && (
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
              Sort the Data — Drag each chip to LIST or DICTIONARY
            </h3>

            <DndContext onDragEnd={handleSortDragEnd}>
              {/* Unsorted chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                {unsortedChips.map((chip) => {
                  const isFlashing = chipFlash?.label === chip.label;
                  return (
                    <Draggable key={chip.label} id={chip.label}>
                      <motion.div
                        animate={
                          isFlashing
                            ? chipFlash.color === 'red'
                              ? { x: [0, -6, 6, -4, 4, 0] }
                              : {}
                            : {}
                        }
                        transition={{ duration: 0.4 }}
                        style={{
                          background: isFlashing && chipFlash.color === 'red'
                            ? 'rgba(255,122,92,0.15)'
                            : 'var(--bg-elevated)',
                          border: `1px solid ${
                            isFlashing
                              ? chipFlash.color === 'red'
                                ? 'var(--accent-warm)'
                                : 'var(--accent-secondary)'
                              : 'var(--border)'
                          }`,
                          borderRadius: 8,
                          padding: '8px 14px',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 12,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {chip.label}
                      </motion.div>
                    </Draggable>
                  );
                })}
              </div>

              {/* Drop zones */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* LIST zone */}
                <Droppable
                  id="LIST"
                  highlight={zoneFlash?.zone === 'LIST' ? zoneFlash.color : undefined}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 14,
                        fontWeight: 600,
                        color: 'var(--accent-secondary)',
                        textAlign: 'center',
                      }}
                    >
                      LIST
                    </span>
                    {sortChips
                      .filter((c) => sorted[c.label] === 'LIST')
                      .map((c) => (
                        <motion.div
                          key={c.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          style={{
                            background: 'rgba(0,229,160,0.1)',
                            border: '1px solid var(--accent-secondary)',
                            borderRadius: 6,
                            padding: '6px 12px',
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: 11,
                            color: 'var(--accent-secondary)',
                          }}
                        >
                          {c.label}
                        </motion.div>
                      ))}
                  </div>
                </Droppable>

                {/* DICTIONARY zone */}
                <Droppable
                  id="DICTIONARY"
                  highlight={zoneFlash?.zone === 'DICTIONARY' ? zoneFlash.color : undefined}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 14,
                        fontWeight: 600,
                        color: 'var(--accent-gold)',
                        textAlign: 'center',
                      }}
                    >
                      DICTIONARY
                    </span>
                    {sortChips
                      .filter((c) => sorted[c.label] === 'DICTIONARY')
                      .map((c) => (
                        <motion.div
                          key={c.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          style={{
                            background: 'rgba(255,209,102,0.1)',
                            border: '1px solid var(--accent-gold)',
                            borderRadius: 6,
                            padding: '6px 12px',
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: 11,
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {c.label}
                        </motion.div>
                      ))}
                  </div>
                </Droppable>
              </div>
            </DndContext>

            {/* Progress */}
            <div style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>
              Sorted: {Object.keys(sorted).length} / 8
            </div>

            {/* Completion */}
            <AnimatePresence>
              {allSorted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
                >
                  {/* Congratulations */}
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 20,
                      background: 'linear-gradient(135deg, rgba(124,111,255,0.1), rgba(0,229,160,0.1))',
                      borderRadius: 12,
                    }}
                  >
                    <motion.h2
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                      style={{
                        margin: '0 0 8px',
                        fontSize: 28,
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      Concept Master
                    </motion.h2>
                    <p style={{ margin: 0, fontSize: 16, color: 'var(--text-secondary)' }}>
                      You think like a programmer.
                    </p>
                  </div>

                  <MentorBubble
                    animate={true}
                    message="Variables, conditions, loops, functions, and data structures — you've understood all five core concepts. These aren't just theory. Every app, every website, every game is built from these exact building blocks. You now have the mental model. The rest is practice."
                    onComplete={handleFinalComplete}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
