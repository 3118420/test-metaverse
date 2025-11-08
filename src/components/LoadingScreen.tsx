import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ VR Headset Immersion Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  // Phases: 'intro-unworn' -> 'intro-wearing' -> 'worn-view'
  const [phase, setPhase] = useState<'intro-unworn' | 'intro-wearing' | 'worn-view'>('intro-unworn');

  const VR_HEADSET_IMAGE_URL = 'https://ik.imagekit.io/s2s89dfe5/GammaScientific-114495-Virtual-Reality-Headsets-Blogbanner1.jpg?updatedAt=1762595397133';

  const handleComplete = useCallback(() => {
    setTimeout(onComplete, 500); 
  }, [onComplete]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    let introTransitionTimeout: NodeJS.Timeout | null = null;
    let phaseChangeTimeout: NodeJS.Timeout | null = null;

    // Phase 0: Initial state - short delay to show the "unworn" state
    if (phase === 'intro-unworn') {
      introTransitionTimeout = setTimeout(() => {
        setPhase('intro-wearing');
      }, 500); // Wait 0.5 seconds before starting the animation
    }

    // Phase 1: Headset is animating to be "worn"
    if (phase === 'intro-wearing') {
      phaseChangeTimeout = setTimeout(() => {
        setPhase('worn-view');
        
        // Phase 2: Once 'worn-view', start progress
        progressInterval = setInterval(() => {
          setProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval!);
              handleComplete();
              return 100;
            }
            return Math.min(100, prev + 0.8);
          });
        }, 25);
      }, 2000); // Matches the 2s duration of the headset-intro-zoom animation
    }

    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (introTransitionTimeout) clearTimeout(introTransitionTimeout);
      if (phaseChangeTimeout) clearTimeout(phaseChangeTimeout);
    };
  }, [phase, handleComplete]);

  const contentVisible = phase === 'worn-view';
  const progressText = `INITIALIZING SYSTEMS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = contentVisible 
    ? (progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...')
    : 'PREPARING IMMERSION...';

  return (
    <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

      {/* 1. Background Scanlines/Noise - Visible in the final 'worn' view */}
      <div className={`absolute inset-0 scanlines-bg 
                       transition-opacity duration-700 
                       ${contentVisible ? 'opacity-70' : 'opacity-0'}`}>
        <div className="noise-pattern" />
      </div>

      {/* 2. The Headset Image Container (Visible only during intro phases) */}
      <div 
        className={`absolute inset-0 vr-intro-image-container 
                    ${phase === 'intro-wearing' ? 'animate-headset-intro-zoom' : ''} 
                    ${contentVisible ? 'opacity-0' : 'opacity-100'}
                    transition-opacity duration-500 ease-in-out`}
        style={{ backgroundImage: `url(${VR_HEADSET_IMAGE_URL})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />

      {/* 3. The Full-Screen Loading Content (Only visible in 'worn-view' phase) */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center z-20 
                      transition-opacity duration-700 delay-500
                      ${contentVisible ? 'opacity-100' : 'opacity-0'}`}>
        
        <div className={`text-center space-y-4 max-w-lg w-full p-4 
                        ${contentVisible ? 'animate-fade-in-content' : 'opacity-0'}`}>
            
            {/* Main Title */}
            <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-widest text-shadow-cyberpunk mb-6 glitch-text" data-text="VR DIMENSION">
              VR DIMENSION
            </h1>

            {/* Progress Bar */}
            <div className="relative w-full h-3 bg-gray-900 rounded-full overflow-hidden mx-auto border border-cyan-500">
              <div
                className="absolute inset-y-0 left-0 bg-cyan-500 rounded-full transition-all duration-300 shadow-cyan-glow"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Loading Text */}
            <p className="text-xl text-green-400 font-mono animate-pulse pt-2">
              {mainLoadingText}
            </p>
        </div>
      </div>
    </div>
  );
}