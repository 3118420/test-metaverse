import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'tunnel' | 'grid' | 'entering'>('tunnel');

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 1;
      });
    }, 30); 

    const phase1 = setTimeout(() => setPhase('grid'), 1000);
    const phase2 = setTimeout(() => setPhase('entering'), 2000);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(phase1);
      clearTimeout(phase2);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      <div className="absolute inset-0 loading-tunnel">
        <div className="tunnel-lines" />
        <div className="tunnel-lines delay-1" />
        <div className="tunnel-lines delay-2" />
      </div>

      <div className={`absolute inset-0 holographic-grid ${phase !== 'tunnel' ? 'opacity-100' : 'opacity-0'} transition-opacity duration-1000`}>
        <div className="grid-lines horizontal" />
        <div className="grid-lines vertical" />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <div className="holographic-particles" />

        <div className={`text-center space-y-6 ${phase === 'entering' ? 'scale-110 opacity-100' : 'scale-95 opacity-70'} transition-all duration-700`}>
          <h1 className="text-4xl md:text-6xl font-bold neon-text glitch" data-text="MetaVerse">
            MetaVerse
          </h1>

          <div className="relative w-64 h-2 bg-gray-900 rounded-full overflow-hidden mx-auto">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300 glow-bar"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-cyan-400 text-xl animate-pulse">
            {phase === 'entering' ? 'Entering the MetaVerse...' : 'Initializing...'}
          </p>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="floating-particles" />
      </div>
    </div>
  );
}
