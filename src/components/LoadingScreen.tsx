import { useEffect, useState, useCallback, useRef } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

// 🕶️ Video Intro, Warp Zoom, and VR Loading Screen Component
export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'video-intro' | 'warp-transition' | 'worn-view'>('video-intro');
  const videoRef = useRef<HTMLVideoElement>(null);

  const VR_INTRO_VIDEO_URL = 'https://ik.imagekit.io/s2s89dfe5/Apple%20Vision%20Pro%20Reveal%20(4K)%20-%20Apple%20Spectrum%20(1080p,%20h264).mp4?updatedAt=1762596519170';
  const TRANSITION_TIME_SECONDS = 38; 

  const handleComplete = useCallback(() => {
    setTimeout(onComplete, 500); 
  }, [onComplete]);

  // Function to transition to the warp and then to the loading screen
  const switchToLoadingScreen = useCallback(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.pause(); 
    }
    
    // 1. Start the warp transition
    setPhase('warp-transition'); 
    
    // 2. Wait for the 1s warp animation to finish, then show the loading content
    setTimeout(() => {
      setPhase('worn-view');
    }, 1000); 
  }, []);

  useEffect(() => {
    let progressInterval: NodeJS.Timeout | null = null;
    let videoAutoTransitionTimeout: NodeJS.Timeout | null = null;

    if (phase === 'video-intro') {
        // Set a timeout for the automatic transition at 38s
        videoAutoTransitionTimeout = setTimeout(() => {
            if (phase === 'video-intro') {
              switchToLoadingScreen();
            }
        }, TRANSITION_TIME_SECONDS * 1000); 
    } 
    else if (phase === 'worn-view') {
        setProgress(0); // Reset progress for the new phase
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
    
    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (videoAutoTransitionTimeout) clearTimeout(videoAutoTransitionTimeout);
    };
  }, [phase, handleComplete, switchToLoadingScreen]);

  // Handler for video's time update (Triggers the switch at 38 seconds)
  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const videoElement = e.currentTarget;
    if (videoElement.currentTime >= TRANSITION_TIME_SECONDS && phase === 'video-intro') {
        switchToLoadingScreen();
    }
  };

  const contentVisible = phase === 'worn-view';
  const showVideo = phase === 'video-intro';
  const showWarpEffect = phase === 'warp-transition';

  const progressText = `INITIALIZING SYSTEMS... ${Math.min(100, progress.toFixed(0))}%`;
  const mainLoadingText = progress < 100 ? progressText : 'LOADING COMPLETE. ENTERING VR...';

  // State to hold a screenshot/data URL of the video's last frame
  const [lastFrameData, setLastFrameData] = useState<string | null>(null);

  // Function to capture the current frame of the video
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (video) {
        // Create a canvas element
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
            // Draw the current video frame onto the canvas
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            // Convert the canvas image to a data URL
            setLastFrameData(canvas.toDataURL('image/jpeg'));
        }
    }
  }, []);

  useEffect(() => {
      // Capture the frame just before the transition starts
      if (phase === 'intro-wearing') { // Using 'intro-wearing' logic as the trigger point
          captureFrame();
      }
  }, [phase, captureFrame]);


  return (
    <>
      <div className={`fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center`}>

        {/* --- VIDEO INTRO ELEMENT (Phase: 'video-intro') --- */}
        <div 
          className={`absolute inset-0 bg-black 
                      transition-opacity duration-500 ease-in 
                      ${showVideo ? 'opacity-100 z-30' : 'opacity-0 z-0'}`}
          style={{ display: showVideo ? 'block' : 'none' }}
        >
          <video 
            ref={videoRef}
            src={VR_INTRO_VIDEO_URL} 
            autoPlay 
            muted 
            playsInline 
            className="w-full h-full object-cover"
            onTimeUpdate={handleVideoTimeUpdate}
            onPlaying={captureFrame} // Capture a frame when playing starts/resumes
          />
          
          {/* Skip Button */}
          <button 
            onClick={() => {
              captureFrame(); // Capture frame on skip too
              switchToLoadingScreen();
            }}
            className="absolute bottom-6 right-6 px-6 py-3 bg-white bg-opacity-20 text-white 
                       rounded-full backdrop-blur-sm hover:bg-opacity-30 transition-all 
                       text-lg font-semibold z-40 border border-white border-opacity-30 shadow-lg"
          >
            SKIP
          </button>
        </div>

        {/* --- WARP TRANSITION EFFECT (Phase: 'warp-transition') --- */}
        <div 
          className={`absolute inset-0 z-40 bg-cover bg-center 
                      ${showWarpEffect ? 'opacity-100 animate-warp-zoom-out' : 'opacity-0'}`}
          style={{ 
            backgroundImage: lastFrameData ? `url(${lastFrameData})` : undefined, // Use captured frame
            display: showWarpEffect ? 'block' : 'none',
            backgroundColor: 'black', // Fallback
          }}
        />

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