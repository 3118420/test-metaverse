import { useEffect, useState, useCallback } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ Video Intro and VR Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  // Phases: 'video-intro' -> 'worn-view'
  const [phase, setPhase] = useState<'video-intro' | 'worn-view'>('video-intro');

  // URL for reference, not directly used in this component's JSX structure
  const VR_INTRO_VIDEO_URL = 'https://ik.imagekit.io/s2s89dfe5/Apple%20Vision%20Pro%20Reveal%20(4K)%20-%20Apple%20Spectrum%20(1080p,%20h264).mp4?updatedAt=1762596519170';

  const handleComplete = useCallback(() => {
    // A small delay after progress hits 100% before transitioning to the main app
    setTimeout(onComplete, 500); 
  }, [onComplete]);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    let videoTimeout: NodeJS.Timeout | null = null;

    // Phase 0: Video Intro
    if (phase === 'video-intro') {
        
        // Simulates the video playing for 38 seconds (38 * 1000 ms)
        // At 38s, the video should end and transition to the loading screen
        videoTimeout = setTimeout(() => {
            setPhase('worn-view');
        }, 38000); 

    } 
    
    // Phase 1: Worn View (Loading begins)
    else if (phase === 'worn-view') {
        // Start the progress bar animation immediately upon entering 'worn-view'
        progressInterval = setInterval(() => {
          setProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval!);
              handleComplete(); // Call handleComplete when progress is done
              return 100;
            }
            // Ensure the progress bar starts and increments correctly
            return Math.min(100, prev + 0.8);
          });
        }, 25);
    }
    
    // Cleanup function
    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (videoTimeout) clearTimeout(videoTimeout);
    };
  }, [phase, handleComplete]);

  const contentVisible = phase === 'worn-view';
  const progressText = `LOADING ASSETS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...';

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

        {/* --- VIDEO INTRO ELEMENT (Phase: 'video-intro') --- */}
        {/* NOTE: You must integrate a video player here (e.g., using <video> or a library) 
           and set its source to: ${VR_INTRO_VIDEO_URL} */}
        <div 
          className={`absolute inset-0 bg-black 
                      transition-opacity duration-500 ease-in 
                      ${phase === 'video-intro' ? 'opacity-100 z-30' : 'opacity-0 z-0'}`}
        >
          {/* PLACE YOUR VIDEO PLAYER HERE 
            It should be configured to play the video and then hide itself.
            Example Placeholder: 
          */}
          <div className="absolute inset-0 flex items-center justify-center text-white text-lg">
            {`PLAYING VIDEO: ${VR_INTRO_VIDEO_URL}`}
            <br/>
            (Video animation simulates 38s duration)
          </div>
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
            /* This animation name is defined in your tailwind.config.js */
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