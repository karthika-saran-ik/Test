import { useState, useEffect } from 'react';

const COLORS = ['#7C6FFF', '#00E5A0', '#FFD166', '#FF7A5C'];
const PARTICLE_COUNT = 20;

interface ParticleBurstProps {
  trigger: number;
}

function Burst() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div style={{ position: 'absolute', top: '50%', left: '50%', pointerEvents: 'none' }}>
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 4,
            height: 4,
            borderRadius: '50%',
            backgroundColor: COLORS[i % COLORS.length],
            top: 0,
            left: 0,
            transform: 'translate(-50%, -50%)',
            ['--angle' as string]: `${i * 18}deg`,
            animation: 'particle-burst 0.7s ease-out forwards',
          }}
        />
      ))}
    </div>
  );
}

function ParticleBurst({ trigger }: ParticleBurstProps) {
  return <Burst key={trigger} />;
}

export default ParticleBurst;
