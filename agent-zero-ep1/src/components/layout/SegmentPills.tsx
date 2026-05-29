const DEFAULT_SEGMENT_NAMES = [
  'Cold Open',
  'Logic Concepts',
  'Quick Fire',
  'Live Demo',
  'Mission',
  'Boss Challenge',
  'XP Drop',
];

interface SegmentPillsProps {
  currentSegment: number;
  segmentNames?: string[];
}

export default function SegmentPills({
  currentSegment,
  segmentNames = DEFAULT_SEGMENT_NAMES,
}: SegmentPillsProps) {
  return (
    <div className="flex flex-col items-center" style={{ margin: '24px auto' }}>
      {/* Pills row */}
      <div className="flex items-center gap-2">
        {Array.from({ length: 7 }).map((_, i) => {
          const isCompleted = i < currentSegment;
          const isCurrent = i === currentSegment;

          let bg: string;
          if (isCompleted) {
            bg = 'var(--accent-secondary)';
          } else if (isCurrent) {
            bg = 'var(--accent-primary)';
          } else {
            bg = 'var(--border)';
          }

          return (
            <div
              key={i}
              className={isCurrent ? 'pulse-ring' : ''}
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: bg,
                flexShrink: 0,
              }}
            />
          );
        })}
      </div>

      {/* Current segment label */}
      <span
        className="text-xs mt-2"
        style={{ color: 'var(--text-secondary)' }}
      >
        {segmentNames[currentSegment] ?? ''}
      </span>
    </div>
  );
}
