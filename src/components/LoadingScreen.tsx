const GRID_CELL_SIZE = 30; // Size of each logical grid cell in pixels
const PACMAN_SIZE = 26;
const GHOST_SIZE = 26;
const GHOST_SPEED = 2.5; // Faster ghost speed to hunt the cursor
const PELLET_SIZE = 6;

// Define the core maze pattern (smallest repeating unit of movement logic)
// 1 = Wall, 2 = Pellet/Path
const coreMazePattern = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 2, 1, 1, 2, 1],
  [1, 1, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1],
  [1, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];
const PATTERN_ROWS = coreMazePattern.length;
const PATTERN_COLS = coreMazePattern[0].length;

// --- Helper Functions ---
const getMazeDimensions = () => ({
  cols: Math.ceil(window.innerWidth / GRID_CELL_SIZE),
  rows: Math.ceil(window.innerHeight / GRID_CELL_SIZE),
});

const toPixel = (gridCoord) => gridCoord * GRID_CELL_SIZE + GRID_CELL_SIZE / 2;
const toGrid = (pixelCoord) => Math.floor(pixelCoord / GRID_CELL_SIZE);

const generateFullMaze = () => {
  const { rows, cols } = getMazeDimensions();
  const fullMaze = Array(rows).fill(0).map(() => Array(cols).fill(0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      fullMaze[r][c] = coreMazePattern[r % PATTERN_ROWS][c % PATTERN_COLS];
    }
  }
  return fullMaze;
};

export default function HeroSection() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0
  });

  const [fullMaze, setFullMaze] = useState(generateFullMaze);
  const [pellets, setPellets] = useState([]);
  const [ghosts, setGhosts] = useState([]);
  const [score, setScore] = useState(0); // Track pellets collected
  
  // Mouse position is now the Pac-Man cursor
  const mousePosition = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const mouseMoveDirection = useRef(0);
  const lastMousePosition = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  
  const animationFrameRef = useRef(null);
  const mazeRef = useRef(fullMaze);

  useEffect(() => {
    mazeRef.current = fullMaze;
  }, [fullMaze]);

  // --- Initial Game Setup & Resizing ---
  useEffect(() => {
    const setupGame = () => {
      const newMaze = generateFullMaze();
      setFullMaze(newMaze);

      const initialPellets = [];
      const initialGhosts = [];
      const { rows, cols } = getMazeDimensions();

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = newMaze[r][c];
          if (cell === 2) {
            initialPellets.push({ id: `${r}-${c}`, gridX: c, gridY: r, isPower: false });
          }
        }
      }

      // Spawn 4 ghosts in different corners
      const ghostColors = ['#FF0000', '#FFB8FF', '#00FFFF', '#FFB852'];
      const spawnPoints = [
        { x: cols * 0.2, y: rows * 0.2 },
        { x: cols * 0.8, y: rows * 0.2 },
        { x: cols * 0.2, y: rows * 0.8 },
        { x: cols * 0.8, y: rows * 0.8 },
      ];

      spawnPoints.forEach((point, idx) => {
        initialGhosts.push({
          id: `ghost-${idx}`,
          x: toPixel(Math.floor(point.x)),
          y: toPixel(Math.floor(point.y)),
          color: ghostColors[idx],
        });
      });

      setPellets(initialPellets);
      setGhosts(initialGhosts);
      setScore(0); // Reset score on game setup
    };

    setupGame();

    const handleResize = () => {
      setupGame();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Mouse Tracking Handler (Pac-Man Cursor) ---
  const handleMouseMove = useCallback((e) => {
    const newX = e.clientX;
    const newY = e.clientY;
    
    // Calculate direction based on mouse movement
    const dx = newX - lastMousePosition.current.x;
    const dy = newY - lastMousePosition.current.y;
    
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      mouseMoveDirection.current = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    }
    
    mousePosition.current = { x: newX, y: newY };
    lastMousePosition.current = { x: newX, y: newY };
    
    // Remove pellets when cursor (Pac-Man) hovers over them and increment score
    setPellets(prevPellets => {
      const remainingPellets = prevPellets.filter(pellet => {
        const distance = Math.hypot(
          toPixel(pellet.gridX) - newX,
          toPixel(pellet.gridY) - newY
        );
        if (distance <= PELLET_SIZE * 3) {
          // Pellet eaten, increment score
          setScore(prev => prev + 1);
          return false; // Remove pellet
        }
        return true; // Keep pellet
      });
      return remainingPellets;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  // --- Ghost AI: Chase the Pac-Man Cursor (No Walls) ---
  useEffect(() => {
    const animate = () => {
      setGhosts(prevGhosts => {
        return prevGhosts.map(ghost => {
          const targetX = mousePosition.current.x;
          const targetY = mousePosition.current.y;

          let dx = targetX - ghost.x;
          let dy = targetY - ghost.y;
          const dist = Math.hypot(dx, dy);

          let newX = ghost.x;
          let newY = ghost.y;

          if (dist > GHOST_SPEED) {
            // Normalized direction
            const nx = dx / dist;
            const ny = dy / dist;

            // Move directly toward cursor, ignoring walls
            newX = ghost.x + nx * GHOST_SPEED;
            newY = ghost.y + ny * GHOST_SPEED;
          } else {
            // Close enough, snap to target
            newX = targetX;
            newY = targetY;
          }

          return {
            ...ghost,
            x: newX,
            y: newY,
          };
        });
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      <style>{`
        /* Hide default cursor */
        body {
          cursor: none;
        }

        /* Pac-Man Cursor Animation */
        @keyframes pacman-chomp {
          0% { 
            clip-path: polygon(
              50% 50%, 
              100% 0%, 
              100% 100%
            ); 
          }
          50% { 
            clip-path: polygon(
              50% 50%, 
              100% 25%, 
              100% 0%, 
              100% 100%, 
              100% 75%
            ); 
          }
          100% { 
            clip-path: polygon(
              50% 50%, 
              100% 0%, 
              100% 100%
            ); 
          }
        }
        
        .pac-man-cursor {
          position: fixed;
          width: ${PACMAN_SIZE}px;
          height: ${PACMAN_SIZE}px;
          background-color: #fce303; 
          border-radius: 50%;
          z-index: 1000;
          transform-origin: center center; 
          box-shadow: 0 0 10px rgba(252, 227, 3, 0.8), 0 0 20px rgba(252, 227, 3, 0.4);
          pointer-events: none;
          animation: pacman-chomp 0.2s linear infinite;
        }

        /* Pellet Style */
        .pellet {
          position: absolute;
          width: ${PELLET_SIZE}px;
          height: ${PELLET_SIZE}px;
          background-color: #fce303;
          border-radius: 50%;
          z-index: 50;
          box-shadow: 0 0 5px #fce303;
        }

        /* Ghost Style */
        .ghost {
          position: absolute;
          width: ${GHOST_SIZE}px;
          height: ${GHOST_SIZE}px;
          border-top-left-radius: 50%;
          border-top-right-radius: 50%;
          z-index: 60;
          box-shadow: 0 0 15px currentColor;
          transition: transform 0.1s ease;
        }
        
        .ghost:hover {
          transform: scale(1.1);
        }
        
        /* Ghost skirt effect */
        .ghost::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 100%;
          height: 8px;
          background: linear-gradient(to right, 
            currentColor 0%, currentColor 20%, 
            transparent 20%, transparent 40%,
            currentColor 40%, currentColor 60%,
            transparent 60%, transparent 80%,
            currentColor 80%, currentColor 100%
          );
        }
        
        .ghost-eyes {
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 6px;
        }
        
        .ghost-eye {
          width: 8px;
          height: 8px;
          background-color: white;
          border-radius: 50%;
          position: relative;
        }
        
        .ghost-eye::after {
          content: '';
          position: absolute;
          width: 4px;
          height: 4px;
          background-color: #000;
          border-radius: 50%;
          top: 2px;
          left: 2px;
        }

        /* Score Display */
        .score-display {
          position: fixed;
          top: 20px;
          left: 20px;
          z-index: 100;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(12px);
          border: 2px solid #ff00ff;
          padding: 15px 25px;
          border-radius: 10px;
          box-shadow: 0 0 30px rgba(255, 0, 255, 0.6);
        }
        
        .score-label {
          color: #00ffff;
          font-size: 14px;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 5px;
          text-shadow: 0 0 10px rgba(0, 255, 255, 0.8), 0 0 20px rgba(0, 255, 255, 0.5);
        }
        
        .score-value {
          color: #ff00ff;
          font-size: 36px;
          font-weight: bold;
          text-shadow: 0 0 10px rgba(255, 0, 255, 0.8), 0 0 20px rgba(255, 0, 255, 0.6), 0 0 30px rgba(255, 0, 255, 0.4);
        }

        /* Neon Text Styles */
        .neon-text-multi { 
          background: rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(10px);
          padding: 20px;
          border-radius: 15px;
          background: linear-gradient(45deg, #ff00ff, #00ffff, #ff00ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 0 20px rgba(255, 0, 255, 0.8)) drop-shadow(0 0 40px rgba(0, 255, 255, 0.6));
        }
        
        .glow-text {
          background: rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(8px);
          padding: 10px 20px;
          border-radius: 10px;
          color: #bb86fc;
          text-shadow: 0 0 10px rgba(187, 134, 252, 0.8), 0 0 20px rgba(187, 134, 252, 0.6), 0 0 30px rgba(187, 134, 252, 0.4);
        }
        
        .neon-button {
          background: rgba(6, 182, 212, 0.1);
          border: 2px solid #06b6d4;
          color: #06b6d4;
          transition: all 0.3s ease;
        }
        
        .neon-button:hover {
          background: rgba(255, 0, 255, 0.2);
          box-shadow: 0 0 30px rgba(255, 0, 255, 0.6), 0 0 60px rgba(255, 0, 255, 0.4);
        }
        
        .holographic-card {
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(0, 255, 255, 0.5);
          border-radius: 12px;
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
        }
        
        .neon-text {
          color: #00ffff;
          text-shadow: 0 0 10px rgba(0, 255, 255, 0.8), 0 0 20px rgba(0, 255, 255, 0.6), 0 0 30px rgba(0, 255, 255, 0.4);
        }
      `}</style>

      {/* Score Display - Top Left Corner */}
      <div className="score-display">
        <div className="score-label">Score</div>
        <div className="score-value">{score}</div>
      </div>

      {/* Pellets */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {pellets.map(pellet => (
          <div
            key={pellet.id}
            className="pellet"
            style={{
              left: `${toPixel(pellet.gridX) - PELLET_SIZE / 2}px`,
              top: `${toPixel(pellet.gridY) - PELLET_SIZE / 2}px`,
            }}
          />
        ))}

        {/* Ghosts chasing the cursor - No wall collision */}
        {ghosts.map(ghost => (
          <div
            key={ghost.id}
            className="ghost"
            style={{
              left: `${ghost.x - GHOST_SIZE / 2}px`,
              top: `${ghost.y - GHOST_SIZE / 2}px`,
              backgroundColor: ghost.color,
              color: ghost.color,
            }}
          >
            <div className="ghost-eyes">
              <div className="ghost-eye"></div>
              <div className="ghost-eye"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Pac-Man Cursor */}
      <div
        className="pac-man-cursor"
        style={{
          left: `${mousePosition.current.x}px`,
          top: `${mousePosition.current.y}px`,
          transform: `translate(-50%, -50%) rotate(${mouseMoveDirection.current}deg)`,
        }}
      />

      {/* Foreground Content */}
      <div className="relative z-20 text-center px-4 max-w-6xl mx-auto">
        <div className="space-y-8">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold neon-text-multi leading-tight">
            <span className="block">MetaVerse</span>
            <span className="block text-3xl md:text-5xl lg:text-6xl mt-4" style={{
              background: 'linear-gradient(45deg, #00ffff, #ff00ff, #00ffff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 15px rgba(0, 255, 255, 0.7)) drop-shadow(0 0 30px rgba(255, 0, 255, 0.5))',
            }}>
              24 Hours National Level Hackathon
            </span>
          </h1>
          <p className="text-xl md:text-3xl text-purple-300 font-light tracking-wide glow-text">
            Innovation meets Imagination in the Digital Frontier
          </p>
          <div className="flex flex-wrap gap-6 justify-center mt-12">
            <button className="neon-button group relative px-8 py-4 text-lg font-bold">
              <span className="relative z-10">Register Now</span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
            </button>
          </div>
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { label: 'Days', value: 12 },
              { label: 'Hours', value: 23 },
              { label: 'Minutes', value: 59 },
              { label: 'Seconds', value: 45 }
            ].map((item, index) => (
              <div key={index} className="holographic-card p-6 group hover:scale-105 transition-transform duration-300">
                <div className="text-4xl md:text-5xl font-bold neon-text mb-2">
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="text-cyan-400 text-sm uppercase tracking-wider" style={{
                  color: '#bb86fc',
                  textShadow: '0 0 10px rgba(187, 134, 252, 0.8)',
                }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce z-20">
        <div className="w-6 h-10 border-2 rounded-full flex items-start justify-center p-2" style={{
          borderColor: '#ff00ff',
          boxShadow: '0 0 15px rgba(255, 0, 255, 0.6)',
        }}>
          <div className="w-1 h-3 rounded-full animate-pulse" style={{
            backgroundColor: '#ff00ff',
            boxShadow: '0 0 10px rgba(255, 0, 255, 0.8)',
          }} />
        </div>
      </div>
    </section>
  );
}