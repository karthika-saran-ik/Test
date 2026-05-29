import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useXP } from './useXP';
import type { Segment, Badge, LessonState } from '../types/lesson';

const defaultBadges: Badge[] = [
  { id: 'concept-master', title: 'Concept Master', description: 'Completed all 5 concepts', color: '#00E5A0', earned: false },
  { id: 'quick-fire-ace', title: 'Quick Fire Ace', description: 'Perfect score on Quick Fire', color: '#FFD166', earned: false },
  { id: 'mission-01', title: 'Mission 01 Complete', description: 'Completed your first mission', color: '#7C6FFF', earned: false },
  { id: 'first-blood', title: 'First Blood', description: 'Completed Episode 1', color: '#FF7A5C', earned: false },
];

const defaultState: LessonState = {
  currentSegment: 1,
  currentConcept: 1,
  xp: 0,
  streak: 0,
  badges: defaultBadges,
  conceptsCompleted: { variables: false, conditions: false, loops: false, functions: false, data: false },
  quickFireScore: null,
  missionComplete: false,
  bossComplete: false,
  demoStep: 1,
  soundEnabled: false,
};

export function useLessonState() {
  const [state, setState] = useLocalStorage<LessonState>('agent-zero-ep1', defaultState);
  const { xp, addXP: rawAddXP, flash } = useXP(state.xp);

  const playDing = useCallback(() => {
    if (!state.soundEnabled) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 220;
      gain.gain.value = 0.1;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }, [state.soundEnabled]);

  const addXP = useCallback((amount: number) => {
    rawAddXP(amount);
    setState(prev => ({ ...prev, xp: prev.xp + amount, streak: prev.streak + 1 }));
    playDing();
  }, [rawAddXP, setState, playDing]);

  const setSegment = useCallback((seg: Segment) => {
    setState(prev => ({ ...prev, currentSegment: seg }));
  }, [setState]);

  const setConcept = useCallback((c: number) => {
    setState(prev => ({ ...prev, currentConcept: c }));
  }, [setState]);

  const completeConcept = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      conceptsCompleted: { ...prev.conceptsCompleted, [id]: true },
    }));
  }, [setState]);

  const earnBadge = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      badges: prev.badges.map(b => b.id === id ? { ...b, earned: true } : b),
    }));
  }, [setState]);

  const setQuickFireScore = useCallback((score: number) => {
    setState(prev => ({ ...prev, quickFireScore: score }));
  }, [setState]);

  const setMissionComplete = useCallback(() => {
    setState(prev => ({ ...prev, missionComplete: true }));
  }, [setState]);

  const setBossComplete = useCallback(() => {
    setState(prev => ({ ...prev, bossComplete: true }));
  }, [setState]);

  const setDemoStep = useCallback((step: number) => {
    setState(prev => ({ ...prev, demoStep: step }));
  }, [setState]);

  const toggleSound = useCallback(() => {
    setState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, [setState]);

  const resetState = useCallback(() => {
    setState(defaultState);
  }, [setState]);

  return {
    state: { ...state, xp },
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
  };
}
