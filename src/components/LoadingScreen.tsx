import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ VR Headset Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'initializing' | 'detection' | 'headset-on'>('initializing');

  const handleComplete = useCallback(() => {
    // 1. Trigger the final visual state (Headset On / Full Screen Fade)
    setPhase('headset-on');
    // 2. Wait for the final visual transition (1000ms total) before calling onComplete
    setTimeout(onComplete, 1000); 
  }, [onComplete]);

  useEffect(() => {
    // --- Progress Bar Simulation ---
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => setPhase('detection'), 50);
          return 100;
        }
        return prev + 0.8; 
      });
    }, 25);

    // --- Phase Transitions ---
    let detectionTimeout: NodeJS.Timeout | null = null;
    
    if (phase === 'detection') {
        // Simulate a brief "detection" phase (e.g., 1.5 seconds)
        detectionTimeout = setTimeout(handleComplete, 1500); 
    }

    return () => {
      clearInterval(progressInterval);
      if (detectionTimeout) clearTimeout(detectionTimeout);
    };
  }, [phase, handleComplete]); 

  const progressText = 
    phase === 'initializing' 
      ? `INITIALIZING SYSTEMS... ${Math.min(99, progress.toFixed(0))}%` 
      : phase === 'detection' 
        ? 'VR HEADSET DETECTED. READY TO ENGAGE...'
        : 'ENTERING VIRTUAL REALITY';

  // The 'headset-overlay' class is key to the final transition
  const headsetOverlayClass = phase === 'headset-on' ? 'headset-on' : 'headset-off';

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden vr-loading-screen ${headsetOverlayClass}`}>
        
        {/* 1. Background Grid and Scanlines (Visual Noise) */}
        <div className="absolute inset-0 scanlines-bg opacity-70">
          <div className="noise-pattern" />
        </div>

        {/* 2. Main Content Area */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-4">
          
          {/* VR Headset Visual (Simulates putting it on) */}
          <div className={`vr-headset-container ${phase}`}>
            {/* This is the visual representation of the headset/viewfinder */}
            <div className="vr-viewfinder">
              <div className="vr-glitch-overlay" />
              <div className="vr-focus-ring" />
            </div>
          </div>

          {/* Text and Progress Bar */}
          <div className={`text-center space-y-4 mt-16 transition-opacity duration-500 ${phase === 'headset-on' ? 'opacity-0' : 'opacity-100'}`}>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-widest text-shadow-cyberpunk">
              NEO-REALITY
            </h1>
            
            <div className="relative w-72 h-3 bg-gray-900 rounded-full overflow-hidden mx-auto border border-cyan-500">
              <div
                className="absolute inset-y-0 left-0 bg-cyan-500 rounded-full transition-all duration-300 shadow-cyan-glow"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-lg text-green-400 font-mono animate-pulse mt-2">
              {progressText}
            </p>
          </div>
        </div>
        
        {/* 3. The Headset Overlay for Transition */}
        <div className="absolute inset-0 pointer-events-none vr-transition-overlay" />

      </div>

      {/* --- Embedded Custom CSS for non-Tailwindable styles --- */}
      <style jsx global>{`
        /* 1. Background Scanlines/Noise */
        .scanlines-bg {
            background-image: repeating-linear-gradient(
                transparent, 
                transparent 1px, 
                rgba(0, 255, 255, 0.05) 1px, 
                rgba(0, 255, 255, 0.05) 2px
            );
            background-size: 100% 4px;
        }

        /* 2. VR Headset Container Structure */
        .vr-headset-container {
            position: relative;
            width: 250px;
            height: 125px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.5s ease-in-out;
        }

        .vr-viewfinder {
            width: 100%;
            height: 100%;
            background-color: #0d1a26;
            /* Custom border styling */
            border: 5px solid #00ffff; 
            border-radius: 10px;
            overflow: hidden;
            position: relative;
            transform: perspective(1000px) rotateY(0deg); 
            transition: all 0.7s cubic-bezier(0.68, -0.55, 0.27, 1.55);
        }

        /* Phase Transitions for the Headset */
        .vr-headset-container.initializing .vr-viewfinder {
            opacity: 0.5;
            transform: perspective(1000px) rotateY(30deg) scale(0.8);
        }

        .vr-headset-container.detection .vr-viewfinder {
            opacity: 1;
            transform: perspective(1000px) rotateY(0deg) scale(1);
            /* Uses the custom Tailwind animation defined in config */
            animation: pulse-ring 1s infinite alternate; 
        }

        /* 3. The Final Transition Overlay (The "Lenses" darkening) */
        .vr-transition-overlay {
            background-color: transparent;
            /* Delay the transition to happen AFTER the detection phase is done */
            transition: background-color 0.5s ease-in 0.5s; 
        }

        .vr-loading-screen.headset-on .vr-transition-overlay {
            /* This color covers the screen when 'Headset On' phase is active */
            background-color: #000; 
        }
      `}</style>
    </>
  );
}