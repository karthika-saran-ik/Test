import { ChevronLeft, Volume2, VolumeX, Zap } from 'lucide-react';

interface EpisodeNavProps {
  xp: number;
  streak: number;
  currentSegment: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  flash: { amount: number; key: number } | null;
}

export default function EpisodeNav({
  xp,
  streak,
  currentSegment,
  soundEnabled,
  onToggleSound,
  flash,
}: EpisodeNavProps) {
  const progressPercent = (currentSegment / 7) * 100;

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Nav bar */}
      <div
        className="flex items-center justify-between px-5"
        style={{
          height: 56,
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* Left */}
        <button
          className="flex items-center gap-1.5 bg-transparent border-none cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ChevronLeft size={18} />
          <span className="text-sm">All Episodes</span>
        </button>

        {/* Center */}
        <span
          className="font-bold"
          style={{ fontSize: 15, color: 'var(--text-primary)' }}
        >
          Episode 1: First Contact
        </span>

        {/* Right */}
        <div className="flex items-center gap-4">
          {/* Streak */}
          <div className="flex items-center gap-1" style={{ color: '#FF7A5C' }}>
            <span>🔥</span>
            <span className="font-semibold text-sm">{streak}</span>
          </div>

          {/* Sound toggle */}
          <button
            onClick={onToggleSound}
            className="bg-transparent border-none cursor-pointer flex items-center"
            style={{ color: 'var(--text-secondary)' }}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          {/* XP counter */}
          <div className="flex items-center gap-1 relative">
            <Zap size={16} style={{ color: 'var(--accent-gold)' }} />
            <span
              key={xp}
              className="font-semibold text-sm xp-flash"
              style={{ color: 'var(--text-primary)' }}
            >
              {xp}
            </span>
            {flash && (
              <span
                key={flash.key}
                className="absolute text-xs font-semibold pointer-events-none"
                style={{
                  color: 'var(--accent-gold)',
                  top: -4,
                  right: -8,
                  animation: 'ticker 0.8s ease-out forwards',
                }}
              >
                +{flash.amount} XP
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="w-full"
        style={{ height: 4, background: 'var(--border)' }}
      >
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${progressPercent}%`,
            background: 'var(--accent-primary)',
          }}
        />
      </div>
    </div>
  );
}
