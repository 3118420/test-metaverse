import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'initializing' | 'detection' | 'worn'>('intro');

  const handleComplete = useCallback(() => {
    // Transition to the final 'worn' phase
    setPhase('worn');
    // After the headset lenses fully cover the screen, trigger onComplete
    setTimeout(onComplete, 1000); // Allow 1s for the lenses to black out the screen
  }, [onComplete]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    let introTimeout: NodeJS.Timeout | null = null;
    let detectionTimeout: NodeJS.Timeout | null = null;

    // Phase 0: Intro Animation for Headset
    if (phase === 'intro') {
      introTimeout = setTimeout(() => {
        setPhase('initializing');
      }, 2000); // 2 seconds for the headset intro animation to play
    }

    // Phase 1: Initializing (progress bar)
    if (phase === 'initializing') {
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval!); // Use ! for non-null assertion
            setTimeout(() => setPhase('detection'), 50); // Move to detection after progress
            return 100;
          }
          return prev + 0.8;
        });
      }, 25);
    }

    // Phase 2: Detection
    if (phase === 'detection') {
      detectionTimeout = setTimeout(handleComplete, 1500); // Simulate 1.5s detection
    }

    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (introTimeout) clearTimeout(introTimeout);
      if (detectionTimeout) clearTimeout(detectionTimeout);
    };
  }, [phase, handleComplete]);

  const progressText =
    phase === 'initializing'
      ? `INITIALIZING SYSTEMS... ${Math.min(99, progress.toFixed(0))}%`
      : phase === 'detection'
        ? 'VR HEADSET DETECTED. READY TO ENGAGE...'
        : 'NEO-REALITY AWAITS...'; // Text for intro and final worn state

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

        {/* Background Scanlines/Noise - Always present */}
        <div className="absolute inset-0 scanlines-bg opacity-70">
          <div className="noise-pattern" />
        </div>

        {/* The VR Headset Container - Positioned to animate */}
        <div className={`absolute vr-headset-container 
                        ${phase === 'intro' ? 'animate-headset-intro' : ''} 
                        ${phase === 'initializing' || phase === 'detection' ? 'headset-content-visible' : ''} 
                        ${phase === 'worn' ? 'headset-full-screen' : ''} 
                        flex items-center justify-center`}>

          {/* This is the visual representation of the headset/viewfinder */}
          <div className="vr-viewfinder relative flex items-center justify-center">
            {/* Loading Content - Only visible when headset is 'on' */}
            <div className={`absolute inset-0 flex flex-col items-center justify-center p-4
                            transition-opacity duration-500 delay-500
                            ${(phase === 'initializing' || phase === 'detection') ? 'opacity-100' : 'opacity-0'}`}>
                <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-widest text-shadow-cyberpunk mb-6">
                  NEO-REALITY
                </h1>

                <div className="relative w-72 h-3 bg-gray-900 rounded-full overflow-hidden mx-auto border border-cyan-500">
                  <div
                    className="absolute inset-y-0 left-0 bg-cyan-500 rounded-full transition-all duration-300 shadow-cyan-glow"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="text-lg text-green-400 font-mono animate-pulse mt-4">
                  {progressText}
                </p>
            </div>
            
            {/* Visual effects inside the viewfinder (glitch/focus ring) */}
            <div className={`vr-glitch-overlay transition-opacity duration-300 ${phase === 'worn' ? 'opacity-0' : 'opacity-100'}`} />
            <div className={`vr-focus-ring transition-opacity duration-300 ${phase === 'worn' ? 'opacity-0' : 'opacity-100'}`} />
          </div>
        </div>
      </div>

      {/* --- Embedded Custom CSS for non-Tailwindable styles --- */}
      <style jsx global>{`
        .scanlines-bg {
            background-image: repeating-linear-gradient(
                transparent, 
                transparent 1px, 
                rgba(0, 255, 255, 0.05) 1px, 
                rgba(0, 255, 255, 0.05) 2px
            );
            background-size: 100% 4px;
        }

        .vr-headset-container {
            width: 250px;
            height: 125px;
            /* Start centered for the intro, then transform */
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%); 
            transition: all 1s ease-in-out; /* Smooth transition for scale/position after intro */
        }

        .vr-viewfinder {
            width: 100%;
            height: 100%;
            background-color: #0d1a26;
            border: 5px solid #00ffff; 
            box-shadow: 0 0 20px #00ffff, inset 0 0 20px #00ffff;
            border-radius: 10px;
            overflow: hidden;
            position: relative;
            transform-style: preserve-3d;
            perspective: 1000px;
            transition: all 1s ease-in-out;
        }

        /* State when headset is "on" and content should be visible */
        .vr-headset-container.headset-content-visible .vr-viewfinder {
            animation: pulse-ring 1s infinite alternate;
        }

        /* Final state: headset view becomes full screen */
        .vr-headset-container.headset-full-screen {
            width: 100vw;
            height: 100vh;
            border-radius: 0;
            top: 0;
            left: 0;
            transform: translate(0, 0);
            z-index: 60; /* Higher z-index to cover everything */
        }

        .vr-headset-container.headset-full-screen .vr-viewfinder {
            width: 100%;
            height: 100%;
            border-radius: 0;
            border: none; /* Remove border when full screen */
            background-color: #000; /* Fully black out */
            box-shadow: none;
            opacity: 1; /* Ensure full opacity */
        }

        /* Glitch and Focus Ring effects (optional, for detail) */
        .vr-glitch-overlay {
            position: absolute;
            inset: 0;
            background: linear-gradient(rgba(0,0,0,0.1), rgba(0,255,255,0.05), rgba(0,0,0,0.1));
            mix-blend-mode: overlay;
            animation: slight-glitch 0.5s infinite alternate;
            opacity: 0.5;
            pointer-events: none;
        }
        @keyframes slight-glitch {
            0% { transform: translate(1px, 1px) scale(1.01); }
            50% { transform: translate(-1px, -1px) scale(0.99); }
            100% { transform: translate(1px, 1px) scale(1.01); }
        }

        .vr-focus-ring {
            position: absolute;
            width: 80%;
            height: 80%;
            border: 2px dashed rgba(0, 255, 255, 0.5);
            border-radius: 50%;
            animation: rotate-focus 10s linear infinite;
            pointer-events: none;
        }
        @keyframes rotate-focus {
            0% { transform: rotate(0deg) scale(1); }
            50% { transform: rotate(180deg) scale(0.98); }
            100% { transform: rotate(360deg) scale(1); }
        }
      `}</style>
    </>
  );
}