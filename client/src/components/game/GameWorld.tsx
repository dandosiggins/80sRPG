import React, { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture, useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import Player from "./Player";
import ShadowSystem from "./ShadowSystem";
import SanityPhantoms from "./SanityPhantoms";
import Enemy from "./enemies/Enemy";
import { useCharacter } from "@/lib/stores/useCharacter";
import { useChapter } from "@/lib/stores/useChapter";
import { useCombat } from "@/lib/stores/useCombat";
import { useSanity } from "@/lib/stores/useSanity";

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

export default function GameWorld() {
  const { character, updatePosition } = useCharacter();
  const { currentChapter } = useChapter();
  const { enemies, spawnEnemy } = useCombat();
  const { initialize, loseSanity } = useSanity();
  const grassTexture = useTexture("/textures/grass.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const playerRef = useRef<THREE.Group>(null);
  const enemySpawnTimer = useRef(0);
  const environmentalSanityTimer = useRef(0);
  const isolationTimer = useRef(0);

  // Initialize sanity system when chapter starts
  useEffect(() => {
    if (character) {
      initialize(character.trope);
    }
  }, [character, initialize]);

  // Spawn enemies periodically based on chapter
  useFrame((state, delta) => {
    if (!currentChapter || !character) return;

    enemySpawnTimer.current += delta;
    
    // Spawn enemy every 10-15 seconds
    if (enemySpawnTimer.current > 10 + Math.random() * 5) {
      enemySpawnTimer.current = 0;
      
      // Get random enemy type for current chapter
      const enemyTypes = currentChapter.enemies;
      const randomType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
      
      // Spawn at random position around player
      const angle = Math.random() * Math.PI * 2;
      const distance = 15 + Math.random() * 10;
      const spawnX = character.position[0] + Math.cos(angle) * distance;
      const spawnZ = character.position[2] + Math.sin(angle) * distance;
      
      spawnEnemy(randomType, [spawnX, 0, spawnZ]);
      console.log(`Spawned ${randomType} at [${spawnX.toFixed(1)}, 0, ${spawnZ.toFixed(1)}]`);
    }
  });

  // Handle environmental sanity effects
  useFrame((state, delta) => {
    if (!character || !currentChapter) return;

    environmentalSanityTimer.current += delta;
    isolationTimer.current += delta;

    // Darkness effect - triggers every 30 seconds in darker chapters
    if (environmentalSanityTimer.current > 30) {
      environmentalSanityTimer.current = 0;
      
      if (currentChapter.id === "haunted_house" || currentChapter.id === "slasher_camp") {
        loseSanity("darkness", character.trope);
        console.log("Darkness overwhelms the character...");
      }
    }

    // Isolation effect - triggers if no enemies are nearby for 45 seconds
    const nearbyEnemies = enemies.filter(enemy => {
      if (!enemy.isAlive) return false;
      const playerPos = new THREE.Vector3(...character.position);
      const enemyPos = new THREE.Vector3(...enemy.position);
      return playerPos.distanceTo(enemyPos) < 15;
    });

    if (nearbyEnemies.length === 0) {
      if (isolationTimer.current > 45) {
        isolationTimer.current = 0;
        loseSanity("isolation", character.trope);
        console.log("The silence is deafening...");
      }
    } else {
      isolationTimer.current = 0; // Reset isolation timer when enemies are nearby
    }
  });

  // Handle player movement
  useFrame((state, delta) => {
    if (!playerRef.current || !character) return;

    const keys = getKeys();
    const speed = 8 * delta;
    const currentPos = playerRef.current.position;
    
    let moved = false;
    
    if (keys.forward) {
      currentPos.z -= speed;
      moved = true;
    }
    if (keys.backward) {
      currentPos.z += speed;
      moved = true;
    }
    if (keys.leftward) {
      currentPos.x -= speed;
      moved = true;
    }
    if (keys.rightward) {
      currentPos.x += speed;
      moved = true;
    }
    
    // Constrain player to world bounds
    currentPos.x = Math.max(-50, Math.min(50, currentPos.x));
    currentPos.z = Math.max(-50, Math.min(50, currentPos.z));
    
    if (moved) {
      updatePosition([currentPos.x, currentPos.y, currentPos.z]);
      console.log(`Player moved to: [${currentPos.x.toFixed(1)}, ${currentPos.y.toFixed(1)}, ${currentPos.z.toFixed(1)}]`);
    }
  });

  if (!currentChapter || !character) return null;

  // Configure textures
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(20, 20);
  
  woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(5, 5);

  return (
    <>
      {/* World Lighting */}
      <ShadowSystem chapter={currentChapter} />
      
      {/* Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshLambertMaterial map={grassTexture} />
      </mesh>
      
      {/* Environment objects based on chapter */}
      {currentChapter.id === "slasher_camp" && (
        <>
          {/* Campfire area */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[2, 2, 1]} />
            <meshLambertMaterial color="#8B4513" />
          </mesh>
          
          {/* Trees around the camp */}
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const radius = 20 + Math.random() * 10;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            
            return (
              <mesh key={i} position={[x, 2, z]} castShadow>
                <cylinderGeometry args={[0.5, 0.8, 4]} />
                <meshLambertMaterial color="#4A5D23" />
              </mesh>
            );
          })}
          
          {/* Cabin */}
          <mesh position={[15, 1.5, 15]} castShadow>
            <boxGeometry args={[6, 3, 8]} />
            <meshLambertMaterial map={woodTexture} />
          </mesh>
        </>
      )}
      
      {currentChapter.id === "haunted_house" && (
        <>
          {/* Main house structure */}
          <mesh position={[0, 2, 0]} castShadow>
            <boxGeometry args={[12, 4, 10]} />
            <meshLambertMaterial color="#4A4A4A" />
          </mesh>
          
          {/* House details */}
          <mesh position={[0, 4.5, -5]} castShadow>
            <boxGeometry args={[14, 1, 1]} />
            <meshLambertMaterial color="#2A2A2A" />
          </mesh>
        </>
      )}
      
      {currentChapter.id === "alien_invasion" && (
        <>
          {/* UFO landing site */}
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <cylinderGeometry args={[8, 8, 0.2]} />
            <meshLambertMaterial color="#333333" />
          </mesh>
          
          {/* Mysterious structures */}
          {Array.from({ length: 5 }, (_, i) => {
            const angle = (i / 5) * Math.PI * 2;
            const x = Math.cos(angle) * 12;
            const z = Math.sin(angle) * 12;
            
            return (
              <mesh key={i} position={[x, 1, z]} castShadow>
                <coneGeometry args={[1, 2]} />
                <meshLambertMaterial color="#00FF00" emissive="#004400" />
              </mesh>
            );
          })}
        </>
      )}
      
      {currentChapter.id === "zombie_outbreak" && (
        <>
          {/* Abandoned cars */}
          {Array.from({ length: 6 }, (_, i) => {
            const x = (i % 3 - 1) * 8 + Math.random() * 4;
            const z = Math.floor(i / 3) * 10 - 5;
            
            return (
              <mesh key={i} position={[x, 0.5, z]} castShadow>
                <boxGeometry args={[4, 1, 2]} />
                <meshLambertMaterial color="#666666" />
              </mesh>
            );
          })}
          
          {/* Barricades */}
          <mesh position={[10, 0.5, 0]} castShadow>
            <boxGeometry args={[1, 1, 8]} />
            <meshLambertMaterial map={woodTexture} />
          </mesh>
          <mesh position={[-10, 0.5, 0]} castShadow>
            <boxGeometry args={[1, 1, 8]} />
            <meshLambertMaterial map={woodTexture} />
          </mesh>
        </>
      )}
      
      {/* Player */}
      <group ref={playerRef} position={character.position}>
        <Player character={character} />
      </group>
      
      {/* Enemies */}
      {enemies.map((enemy) => (
        <Enemy key={enemy.id} enemy={enemy} />
      ))}
      
      {/* Sanity Phantoms */}
      <SanityPhantoms />
    </>
  );
}
