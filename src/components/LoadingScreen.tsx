import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ VR Headset Immersion Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  // Phases: 'intro-unworn' -> 'intro-wearing' -> 'worn-view'
  const [phase, setPhase] = useState<'intro-unworn' | 'intro-wearing' | 'worn-view'>('intro-unworn');

  // The external URL for the Meta Quest headset image
  const VR_HEADSET_IMAGE_URL = 'https://ik.imagekit.io/s2s89dfe5/GammaScientific-114495-Virtual-Reality-Headsets-Blogbanner1.jpg?updatedAt=1762595397133';

  const handleComplete = useCallback(() => {
    // A small delay after progress hits 100% before transitioning to the main app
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
              handleComplete(); // Call handleComplete when progress is done
              return 100;
            }
            // Use Math.min to prevent exceeding 100 on the last step
            return Math.min(100, prev + 0.8);
          });
        }, 25);
      }, 2000); // Duration of the headset zoom animation (from tailwind config)
    }

    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (introTransitionTimeout) clearTimeout(introTransitionTimeout);
      if (phaseChangeTimeout) clearTimeout(phaseChangeTimeout);
    };
  }, [phase, handleComplete]);

  const progressText = `INITIALIZING SYSTEMS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = contentVisible 
    ? (progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...')
    : 'PREPARING IMMERSION...';
  
  const contentVisible = phase === 'worn-view';

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

        {/* 1. Background Scanlines/Noise - Always present in the final view */}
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
          style={{ backgroundImage: `${vrHeadsetImage}`, backgroundSize: 'cover', backgroundPosition: 'center' }}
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

        /* 2. Intro Image Container */
        .vr-intro-image-container {
            /* Ensures the image fills the screen but maintains aspect ratio */
            background-repeat: no-repeat;
            /* Using a combination of scale and opacity to simulate the wearing effect */
            transform-origin: center;
        }

        /* 3. Glitch Effect for Title (optional flair) */
        .glitch-text {
            position: relative;
        }
        .glitch-text:before,
        .glitch-text:after {
            content: attr(data-text);
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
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
        @keyframes glitch-anim {
            0% { clip: rect(28px, 9999px, 34px, 0); transform: skew(0.5deg); }
            10% { clip: rect(78px, 9999px, 86px, 0); transform: skew(0.2deg); }
            20% { clip: rect(61px, 9999px, 73px, 0); transform: skew(-0.5deg); }
            30% { clip: rect(10px, 9999px, 20px, 0); transform: skew(0.7deg); }
            40% { clip: rect(54px, 9999px, 66px, 0); transform: skew(-0.3deg); }
            50% { clip: rect(12px, 9999px, 25px, 0); transform: skew(0.1deg); }
            60% { clip: rect(80px, 9999px, 95px, 0); transform: skew(-0.6deg); }
            70% { clip: rect(33px, 9999px, 49px, 0); transform: skew(0.4deg); }
            80% { clip: rect(66px, 9999px, 79px, 0); transform: skew(-0.2deg); }
            90% { clip: rect(40px, 9999px, 55px, 0); transform: skew(0.3deg); }
            100% { clip: rect(15px, 9999px, 27px, 0); transform: skew(-0.4deg); }
        }
      `}</style>
    </>
  );
}