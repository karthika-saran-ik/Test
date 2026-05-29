import { motion } from 'framer-motion';

interface XPCounterProps {
  xp: number;
}

function XPCounter({ xp }: XPCounterProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span>&#9889;</span>
      <motion.span
        key={xp}
        initial={{ scale: 1.5, color: 'var(--accent-gold)' }}
        animate={{ scale: 1, color: 'var(--text-primary)' }}
        transition={{ duration: 0.4, ease: 'easeOut' as const }}
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          display: 'inline-block',
        }}
      >
        {xp} XP
      </motion.span>
    </span>
  );
}

export default XPCounter;
