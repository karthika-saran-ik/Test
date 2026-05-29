import { motion } from 'framer-motion';

interface BadgeCardProps {
  title: string;
  description: string;
  icon: string;
  color: string;
  animate?: boolean;
}

function BadgeCard({ title, description, icon, color, animate = true }: BadgeCardProps) {
  return (
    <motion.div
      initial={animate ? { rotateY: 90 } : false}
      animate={{ rotateY: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' as const }}
      style={{
        width: 140,
        height: 180,
        background: 'var(--bg-card)',
        border: `1px solid ${color}`,
        borderRadius: 12,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 12,
        perspective: 800,
      }}
    >
      <span style={{ fontSize: 36, lineHeight: 1 }}>{icon}</span>

      <span
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: 14,
          color: 'var(--text-primary)',
          textAlign: 'center',
        }}
      >
        {title}
      </span>

      <span
        style={{
          fontSize: 12,
          color: 'var(--text-dim)',
          textAlign: 'center',
          lineHeight: 1.3,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {description}
      </span>

      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: '#0a0a0a',
          background: '#00E5A0',
          borderRadius: 999,
          padding: '2px 10px',
          marginTop: 'auto',
        }}
      >
        Earned!
      </span>
    </motion.div>
  );
}

export default BadgeCard;
