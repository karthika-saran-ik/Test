import { motion } from 'framer-motion';

interface BreakdownItem {
  label: string;
  xp: number;
}

interface XPSummaryProps {
  breakdown: BreakdownItem[];
  totalXP: number;
}

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const row = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
};

function XPSummary({ breakdown, totalXP }: XPSummaryProps) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 28,
        maxWidth: 400,
        width: '100%',
      }}
    >
      {/* Header */}
      <motion.div
        variants={row}
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: 20,
          color: 'var(--accent-gold)',
          marginBottom: 20,
          textAlign: 'center',
        }}
      >
        &#9889; EPISODE 1 COMPLETE
      </motion.div>

      {/* Breakdown rows */}
      {breakdown.map((item, i) => (
        <motion.div
          key={i}
          variants={row}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 0',
          }}
        >
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{item.label}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--accent-gold)',
              }}
            >
              +{item.xp} XP
            </span>
            <span style={{ color: '#00E5A0', fontSize: 16 }}>&#10003;</span>
          </span>
        </motion.div>
      ))}

      {/* Separator */}
      <motion.div
        variants={row}
        style={{
          height: 1,
          background: 'var(--border)',
          margin: '12px 0',
        }}
      />

      {/* Total row */}
      <motion.div
        variants={row}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 0',
        }}
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: 'var(--text-primary)',
          }}
        >
          TOTAL
        </span>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            fontSize: 18,
            color: 'var(--accent-gold)',
          }}
        >
          +{totalXP} XP
        </span>
      </motion.div>

      {/* Level up section */}
      <motion.div
        variants={row}
        style={{
          marginTop: 20,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: 'var(--accent-gold)',
            letterSpacing: 2,
          }}
        >
          LEVEL UP
        </span>
        <span
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          Trainee
          <motion.span
            animate={{ x: [0, 6, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' as const }}
            style={{ display: 'inline-block', color: 'var(--accent-gold)' }}
          >
            &#8594;
          </motion.span>
          Junior Analyst
        </span>
      </motion.div>
    </motion.div>
  );
}

export default XPSummary;
