import React, { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCharacter } from "@/lib/stores/useCharacter";
import { useSanity } from "@/lib/stores/useSanity";

interface Phantom {
  id: string;
  position: [number, number, number];
  opacity: number;
  lifespan: number;
  maxLifespan: number;
  size: number;
}

export default function SanityPhantoms() {
  const { character } = useCharacter();
  const { current: sanity, max: maxSanity } = useSanity();
  const [phantoms, setPhantoms] = useState<Phantom[]>([]);
  const spawnTimer = useRef(0);

  const sanityPercentage = (sanity / maxSanity) * 100;

  // Spawn phantoms when sanity is low
  useFrame((state, delta) => {
    if (!character || sanityPercentage >= 25) {
      // Clear phantoms when sanity is not low
      if (phantoms.length > 0) {
        setPhantoms([]);
      }
      return;
    }

    spawnTimer.current += delta;

    // Spawn frequency increases as sanity decreases
    const spawnRate = 5 - (25 - sanityPercentage) / 10; // 2-5 seconds
    
    if (spawnTimer.current > spawnRate) {
      spawnTimer.current = 0;
      
      // Don't spawn too many phantoms at once
      if (phantoms.length < 5) {
        const newPhantom: Phantom = {
          id: `phantom-${Date.now()}-${Math.random()}`,
          position: [
            character.position[0] + (Math.random() - 0.5) * 30,
            0.5,
            character.position[2] + (Math.random() - 0.5) * 30
          ],
          opacity: 0,
          lifespan: 0,
          maxLifespan: 2 + Math.random() * 3, // 2-5 seconds
          size: 0.5 + Math.random() * 1 // Random size for variety
        };
        
        setPhantoms(prev => [...prev, newPhantom]);
      }
    }

    // Update existing phantoms
    setPhantoms(prev => prev
      .map(phantom => ({
        ...phantom,
        lifespan: phantom.lifespan + delta,
        opacity: phantom.lifespan < phantom.maxLifespan * 0.2 
          ? phantom.lifespan / (phantom.maxLifespan * 0.2) // Fade in
          : phantom.lifespan > phantom.maxLifespan * 0.8
          ? 1 - ((phantom.lifespan - phantom.maxLifespan * 0.8) / (phantom.maxLifespan * 0.2)) // Fade out
          : 1 // Full opacity
      }))
      .filter(phantom => phantom.lifespan < phantom.maxLifespan)
    );
  });

  if (!character || sanityPercentage >= 25) return null;

  return (
    <>
      {phantoms.map((phantom) => (
        <group key={phantom.id} position={phantom.position}>
          {/* Shadow phantom - dark humanoid silhouette */}
          <mesh castShadow>
            <capsuleGeometry args={[phantom.size * 0.4, phantom.size * 1.8]} />
            <meshBasicMaterial 
              color="#000000"
              transparent
              opacity={phantom.opacity * 0.6}
            />
          </mesh>
          
          {/* Eerie glow effect */}
          <mesh>
            <sphereGeometry args={[phantom.size * 1.2]} />
            <meshBasicMaterial 
              color="#4B0082"
              transparent
              opacity={phantom.opacity * 0.1}
            />
          </mesh>
          
          {/* Red "eyes" for extra creepiness */}
          <mesh position={[-0.15 * phantom.size, phantom.size * 0.8, 0.3 * phantom.size]}>
            <sphereGeometry args={[0.05 * phantom.size]} />
            <meshBasicMaterial 
              color="#FF0000"
              transparent
              opacity={phantom.opacity * 0.8}
            />
          </mesh>
          <mesh position={[0.15 * phantom.size, phantom.size * 0.8, 0.3 * phantom.size]}>
            <sphereGeometry args={[0.05 * phantom.size]} />
            <meshBasicMaterial 
              color="#FF0000"
              transparent
              opacity={phantom.opacity * 0.8}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}