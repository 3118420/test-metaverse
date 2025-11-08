import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ 3D VR Headset Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  // Phases: 'initial' -> 'zooming' -> 'worn'
  const [phase, setPhase] = useState<'initial' | 'zooming' | 'worn'>('initial');

  const handleComplete = useCallback(() => {
    // A small delay after progress hits 100% before transitioning to the main app
    setTimeout(onComplete, 500); 
  }, [onComplete]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    let zoomTimeout: NodeJS.Timeout | null = null;

    // Phase 0: Initial state - short delay to trigger the zoom
    if (phase === 'initial') {
      zoomTimeout = setTimeout(() => {
        setPhase('zooming');
      }, 500);
    }

    // Phase 1: Headset Zooming in (Animation takes 1.5 seconds via CSS)
    if (phase === 'zooming') {
      zoomTimeout = setTimeout(() => {
        setPhase('worn');
        // Immediately start the loading process once 'worn'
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
      }, 1500); 
    }
    
    // Clear intervals/timeouts on cleanup
    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (zoomTimeout) clearTimeout(zoomTimeout);
    };
  }, [phase, handleComplete]);

  const progressText = `INITIALIZING SYSTEMS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...';

  // State flags for applying classes
  const isWorn = phase === 'worn';
  const isZooming = phase === 'zooming';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center">

        {/* 1. Headset Visual (Visible until phase is 'worn') */}
        <div 
          className={`vr-headset-visual 
                      ${isZooming ? 'zooming' : 'initial'} 
                      ${isWorn ? 'opacity-0' : 'opacity-100'}`}>
          <div className="headset-body">
            <div className="headset-lense left"></div>
            <div className="headset-lense right"></div>
            <div className="headset-strap"></div>
            
            {/* Minimal content preview inside the lens */}
            <div className={`headset-preview ${isWorn ? 'opacity-0' : 'opacity-100'}`}>
                <div className="w-10 h-1 bg-cyan-500 rounded animate-pulse"/>
            </div>
          </div>
        </div>
        
        {/* 2. Worn View Content (Visible only when phase is 'worn') */}
        <div className={`absolute inset-0 flex flex-col items-center justify-center z-20 
                        transition-opacity duration-500 delay-500
                        ${isWorn ? 'opacity-100' : 'opacity-0'}`}>
          
          {/* Background effects only visible when worn */}
          <div className={`absolute inset-0 scanlines-bg opacity-70`}/>

          <div className={`text-center space-y-4 max-w-lg w-full p-4 ${isWorn ? 'animate-fade-in-content' : 'opacity-0'}`}>
            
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

      {/* --- Embedded Custom CSS for non-Tailwindable styles --- */}
      <style jsx global>{`
        /* 1. Base Setup */
        .scanlines-bg {
            background-image: repeating-linear-gradient(transparent, transparent 1px, rgba(0, 255, 255, 0.05) 1px, rgba(0, 255, 255, 0.05) 2px);
            background-size: 100% 4px;
        }

        /* 2. VR Headset Visual Container */
        .vr-headset-visual {
            position: absolute;
            width: 300px; 
            height: 150px;
            perspective: 1000px;
            transition: all 0.5s ease-out;
        }

        /* Headset Body and Lenses (3D styling) */
        .headset-body {
            position: absolute;
            width: 100%;
            height: 100%;
            transform-style: preserve-3d;
            transition: transform 1.5s ease-in-out, opacity 0.5s;
            background: #111;
            border-radius: 15px;
            border: 3px solid #00ffff;
            box-shadow: 0 0 20px #00ffff, inset 0 0 10px #00ffff;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        /* Initial Position (Slight tilt/distance) */
        .vr-headset-visual.initial .headset-body {
            transform: translateZ(-300px) rotateY(15deg) scale(0.8);
        }

        /* Zooming Phase (Moving towards the viewer) */
        .vr-headset-visual.zooming .headset-body {
            transform: translateZ(500px) rotateY(0deg) scale(5); /* Large scale to fill the screen */
        }
        
        /* The virtual lenses */
        .headset-lense {
            position: absolute;
            width: 40%;
            height: 70%;
            background: rgba(0, 0, 0, 0.7);
            border-radius: 5px;
            border: 2px solid #00ffff;
            box-shadow: inset 0 0 10px #00ffff;
            transition: all 1.5s ease-in-out;
        }
        .headset-lense.left {
            left: 5%;
        }
        .headset-lense.right {
            right: 5%;
        }

        /* Strap is cosmetic */
        .headset-strap {
            position: absolute;
            width: 100%;
            height: 20px;
            top: -10px;
            background: #333;
            border-radius: 5px;
            opacity: 0.8;
        }

        /* Content Preview in the headset */
        .headset-preview {
            position: absolute;
            z-index: 10;
            transition: opacity 0.3s;
        }

        /* Glitch Effect for Title */
        .glitch-text {
            position: relative;
            animation: glitch 3s infinite linear alternate-reverse; 
        }
        .glitch-text:before,
        .glitch-text:after {
            content: attr(data-text);
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            color: white;
        }
        .glitch-text:before {
            left: 2px;
            text-shadow: -1px 0 #ff00c1;
            clip: rect(44px, 450px, 56px, 0);
            animation: glitch-anim 2s infinite linear alternate-reverse;
        }
        .glitch-text:after {
            left: -2px;
            text-shadow: -1px 0 #00ffff;
            clip: rect(85px, 450px, 100px, 0);
            animation: glitch-anim 3s infinite linear alternate-reverse;
        }
      `}</style>
    </>
  );
}