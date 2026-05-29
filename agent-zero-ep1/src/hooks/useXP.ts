import { useState, useCallback } from 'react';

export function useXP(initial = 0) {
  const [xp, setXp] = useState(initial);
  const [flash, setFlash] = useState<{ amount: number; key: number } | null>(null);

  const addXP = useCallback((amount: number) => {
    setXp(prev => prev + amount);
    setFlash({ amount, key: Date.now() });
    setTimeout(() => setFlash(null), 1200);
  }, []);

  return { xp, addXP, flash };
}
