export type Track = 'rookie' | 'switcher' | 'pythonista' | 'architect';
export type Segment = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ConceptId = 'variables' | 'conditions' | 'loops' | 'functions' | 'data';

export interface Badge {
  id: string;
  title: string;
  description: string;
  color: string;
  earned: boolean;
}

export interface LessonState {
  currentSegment: Segment;
  currentConcept: number;
  xp: number;
  streak: number;
  badges: Badge[];
  conceptsCompleted: Record<ConceptId, boolean>;
  quickFireScore: number | null;
  missionComplete: boolean;
  bossComplete: boolean;
  demoStep: number;
  soundEnabled: boolean;
}

export interface QuickFireQuestion {
  id: number;
  type: 'choice' | 'truefalse' | 'number' | 'dragmatch';
  question: string;
  options?: string[];
  correct: string | number | boolean;
  explanation: string;
  zetaHint?: string;
}
