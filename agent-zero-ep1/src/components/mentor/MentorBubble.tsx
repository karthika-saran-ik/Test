import { useEffect } from 'react';
import { useTypewriter } from '../../hooks/useTypewriter';

interface MentorBubbleProps {
  message: string;
  animate?: boolean;
  delay?: number;
  onComplete?: () => void;
}

export default function MentorBubble({
  message,
  animate = false,
  delay = 0,
  onComplete,
}: MentorBubbleProps) {
  const { displayed, done, skip } = useTypewriter(
    message,
    22,
    animate ? delay : 0
  );

  const text = animate ? displayed : message;
  const isFinished = animate ? done : true;

  useEffect(() => {
    if (isFinished && onComplete) {
      onComplete();
    }
  }, [isFinished, onComplete]);

  return (
    <div className="flex items-start gap-3">
      {/* Avatar */}
      <div
        className="flex-shrink-0 flex items-center justify-center pulse-ring"
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #7C6FFF, #00E5A0)',
        }}
      >
        <span
          className="font-bold"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            color: '#fff',
          }}
        >
          PB
        </span>
      </div>

      {/* Speech bubble */}
      <div
        style={{
          background: 'var(--bg-elevated)',
          borderLeft: '2px solid var(--accent-primary)',
          padding: '14px 18px',
          borderRadius: '4px 12px 12px 12px',
          color: 'var(--text-primary)',
          fontSize: 15,
          lineHeight: 1.7,
          flex: 1,
        }}
      >
        <p className="m-0">{text}</p>

        {animate && !isFinished && (
          <button
            onClick={skip}
            className="mt-2 bg-transparent border-none cursor-pointer text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            Read instantly &rarr;
          </button>
        )}
      </div>
    </div>
  );
}
