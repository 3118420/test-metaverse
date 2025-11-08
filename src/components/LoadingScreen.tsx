import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ Video Intro and VR Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'video-intro' | 'worn-view'>('video-intro');

  const VR_INTRO_VIDEO_URL = 'https://ik.imagekit.io/s2s89dfe5/Apple%20Vision%20Pro%20Reveal%20(4K)%20-%20Apple%20Spectrum%20(1080p,%20h264).mp4?updatedAt=1762596519170';
  const TRANSITION_TIME_SECONDS = 38; // The point at which the screen should go black (0:38)

  const handleComplete = useCallback(() => {
    // A small delay after progress hits 100% before transitioning to the main app
    setTimeout(onComplete, 500); 
  }, [onComplete]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    
    // Phase 1: Worn View (Loading begins)
    if (phase === 'worn-view') {
        // Ensure progress starts at 0 and increments correctly upon entering 'worn-view'
        setProgress(0);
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
    }
    
    // Cleanup function
    return () => {
      if (progressInterval) clearInterval(progressInterval);
    };
  }, [phase, handleComplete]);

  // Handler to manually check video progress and initiate the transition
  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const videoElement = e.currentTarget;
    if (videoElement.currentTime >= TRANSITION_TIME_SECONDS && phase === 'video-intro') {
      videoElement.pause();
      setPhase('worn-view');
    }
  };

  const contentVisible = phase === 'worn-view';
  const progressText = `INITIALIZING SYSTEMS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...';

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

        {/* --- VIDEO INTRO ELEMENT (Phase: 'video-intro') --- */}
        <div 
          className={`absolute inset-0 bg-black 
                      transition-opacity duration-500 ease-in 
                      ${phase === 'video-intro' ? 'opacity-100 z-30' : 'opacity-0 z-0'}`}
        >
          {/* THE VIDEO PLAYER */}
          <video 
            src={VR_INTRO_VIDEO_URL} 
            autoPlay 
            muted 
            playsInline 
            className="w-full h-full object-cover"
            onTimeUpdate={handleVideoTimeUpdate}
            // Ensure the video is paused/hidden when the phase changes
            style={{ display: phase === 'video-intro' ? 'block' : 'none' }}
          />
        </div>

        {/* --- WORN VIEW CONTENT (Phase: 'worn-view') --- */}
        <div className={`absolute inset-0 flex flex-col items-center justify-center z-20 
                        transition-opacity duration-700 delay-300
                        ${contentVisible ? 'opacity-100' : 'opacity-0'}`}>
          
          {/* Background effects */}
          <div className={`absolute inset-0 scanlines-bg opacity-70`}/>

          <div className={`text-center space-y-4 max-w-lg w-full p-4 ${contentVisible ? 'animate-fade-in-content' : 'opacity-0'}`}>
            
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

      {/* --- Custom CSS (Must be in your global stylesheet) --- */}
      <style jsx global>{`
        /* 1. Background Scanlines/Noise Pattern */
        .scanlines-bg {
            background-image: repeating-linear-gradient(
                transparent, 
                transparent 1px, 
                rgba(0, 255, 255, 0.05) 1px, 
                rgba(0, 255, 255, 0.05) 2px
            );
            background-size: 100% 4px;
        }

        /* 2. Glitch Effect for Title */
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