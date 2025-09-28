import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";

import CharacterCreator from "./components/game/CharacterCreator";
import ChapterSelector from "./components/game/ChapterSelector";
import GameWorld from "./components/game/GameWorld";
import GameUI from "./components/game/GameUI";
import { useGame } from "./lib/stores/useGame";
import { useCharacter } from "./lib/stores/useCharacter";
import { useChapter } from "./lib/stores/useChapter";
import { useAudio } from "./lib/stores/useAudio";

// Define control keys for the game
enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  interact = 'interact',
  attack = 'attack',
  inventory = 'inventory',
  pause = 'pause'
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.leftward, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.rightward, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.interact, keys: ["KeyE"] },
  { name: Controls.attack, keys: ["Space"] },
  { name: Controls.inventory, keys: ["KeyI"] },
  { name: Controls.pause, keys: ["Escape"] },
];

// Main App component
function App() {
  const { phase } = useGame();
  const { character } = useCharacter();
  const { currentChapter } = useChapter();
  const [showCanvas, setShowCanvas] = useState(false);

  // Initialize audio
  useEffect(() => {
    const audio = new Audio('/sounds/background.mp3');
    audio.loop = true;
    audio.volume = 0.3;
    
    // Try to play background music (will be muted by default)
    audio.play().catch(() => {
      console.log("Background music autoplay prevented");
    });
  }, []);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  if (!showCanvas) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black text-green-400">
        <div className="text-2xl font-mono">Loading...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-black">
      <KeyboardControls map={controls}>
        {/* Character Creation Phase */}
        {phase === 'ready' && !character && <CharacterCreator />}
        
        {/* Chapter Selection Phase */}
        {phase === 'ready' && character && !currentChapter && <ChapterSelector />}
        
        {/* Game Phase */}
        {phase === 'playing' && character && currentChapter && (
          <>
            <Canvas
              shadows
              camera={{
                position: [0, 10, 8],
                fov: 45,
                near: 0.1,
                far: 1000
              }}
              gl={{
                antialias: true,
                powerPreference: "default"
              }}
            >
              <color attach="background" args={["#000000"]} />
              
              <Suspense fallback={null}>
                <GameWorld />
              </Suspense>
            </Canvas>
            <GameUI />
          </>
        )}
        
        {/* Game Over Phase */}
        {phase === 'ended' && (
          <div className="w-full h-full flex items-center justify-center bg-black text-red-400">
            <div className="text-center">
              <h1 className="text-6xl font-mono mb-4">GAME OVER</h1>
              <p className="text-xl mb-8">The horror consumed you...</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-4 bg-red-600 text-white font-mono text-xl hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </KeyboardControls>
    </div>
  );
}

export default App;
