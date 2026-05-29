import { lazy, Suspense, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import EpisodeNav from './components/layout/EpisodeNav';
import SegmentPills from './components/layout/SegmentPills';
import { useLessonState } from './hooks/useLessonState';
import type { Segment } from './types/lesson';

const ColdOpen = lazy(() => import('./segments/ColdOpen'));
const Briefing = lazy(() => import('./segments/Briefing'));
const QuickFire = lazy(() => import('./segments/QuickFire'));
const LiveDemo = lazy(() => import('./segments/LiveDemo'));
const Mission = lazy(() => import('./segments/Mission'));
const BossChallenge = lazy(() => import('./segments/BossChallenge'));
const XPDrop = lazy(() => import('./segments/XPDrop'));

const segmentVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

function App() {
  const {
    state,
    flash,
    addXP,
    setSegment,
    setConcept,
    completeConcept,
    earnBadge,
    setQuickFireScore,
    setMissionComplete,
    setBossComplete,
    setDemoStep,
    toggleSound,
    resetState,
  } = useLessonState();

  const [showResume, setShowResume] = useState(() => {
    try {
      const stored = localStorage.getItem('agent-zero-ep1');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.currentSegment > 1;
      }
    } catch {}
    return false;
  });

  const onSpendXP = useCallback((amount: number) => {
    addXP(-amount);
  }, [addXP]);

  const segmentProps = {
    state,
    addXP,
    setSegment: (s: number) => setSegment(s as Segment),
    setConcept,
    completeConcept,
    earnBadge,
    setQuickFireScore,
    setDemoStep,
    setMissionComplete,
    setBossComplete,
    flash,
    toggleSound,
    onSpendXP,
  };

  const segmentNames = ['Cold Open', 'Logic Concepts', 'Quick Fire', 'Live Demo', 'Mission', 'Boss Challenge', 'XP Drop'];

  const renderSegment = () => {
    switch (state.currentSegment) {
      case 1: return <ColdOpen key="cold-open" {...segmentProps} />;
      case 2: return <Briefing key="briefing" {...segmentProps} />;
      case 3: return <QuickFire key="quickfire" {...segmentProps} />;
      case 4: return <LiveDemo key="livedemo" {...segmentProps} />;
      case 5: return <Mission key="mission" {...segmentProps} />;
      case 6: return <BossChallenge key="boss" {...segmentProps} />;
      case 7: return <XPDrop key="xpdrop" {...segmentProps} />;
      default: return <ColdOpen key="cold-open" {...segmentProps} />;
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Resume Modal */}
      {showResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(10,10,15,0.9)' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-2xl max-w-md w-full mx-4 text-center"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <div
              className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7C6FFF, #00E5A0)' }}
            >
              <span className="text-white font-bold text-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>PB</span>
            </div>
            <h2 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>Welcome back!</h2>
            <p className="mb-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
              You were on <strong>{segmentNames[state.currentSegment - 1]}</strong>. Pick up where you left off?
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowResume(false)}
                className="px-6 py-3 rounded-xl font-semibold text-sm text-white"
                style={{ background: 'var(--accent-primary)' }}
                aria-label="Resume lesson"
              >
                Resume
              </button>
              <button
                onClick={() => { resetState(); setShowResume(false); }}
                className="px-6 py-3 rounded-xl font-semibold text-sm"
                style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)', background: 'transparent' }}
                aria-label="Start over from beginning"
              >
                Start Over
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Nav */}
      <EpisodeNav
        xp={state.xp}
        streak={state.streak}
        currentSegment={state.currentSegment}
        soundEnabled={state.soundEnabled}
        onToggleSound={toggleSound}
        flash={flash}
      />

      {/* Content */}
      <div className="pt-16 pb-24 px-4">
        <SegmentPills currentSegment={state.currentSegment} segmentNames={segmentNames} />

        <div className="max-w-4xl mx-auto">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-32">
                <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
              </div>
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={state.currentSegment}
                variants={segmentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {renderSegment()}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default App;
