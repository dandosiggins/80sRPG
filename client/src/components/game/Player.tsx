import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";
import { useCharacter, type Character } from "@/lib/stores/useCharacter";
import { useCombat } from "@/lib/stores/useCombat";
import { useChapter } from "@/lib/stores/useChapter";
import { useAudio } from "@/lib/stores/useAudio";
import { useSanity } from "@/lib/stores/useSanity";
import { appearanceOptions } from "@/lib/gameData";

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

interface PlayerProps {
  character: Character;
}

export default function Player({ character }: PlayerProps) {
  const { takeDamage, addExperience } = useCharacter();
  const { enemies, damageEnemy, removeEnemy } = useCombat();
  const { currentChapter } = useChapter();
  const { playHit } = useAudio();
  const { loseSanity } = useSanity();
  
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const playerRef = useRef<THREE.Group>(null);
  const attackCooldown = useRef(0);
  const sanityEventCooldown = useRef(0);
  const encounteredEnemies = useRef(new Set<string>());

  // Experience values for different enemy types
  const experienceValues: Record<string, number> = {
    // Camp enemies
    masked_killer: 50,
    wild_animal: 20,
    possessed_camper: 30,
    
    // House enemies
    poltergeist: 40,
    shadow_creature: 25,
    possessed_doll: 15,
    
    // Alien enemies
    alien_infiltrator: 35,
    pod_person: 28,
    ufo_drone: 18,
    
    // Zombie enemies
    zombie_walker: 20,
    zombie_runner: 25,
    zombie_hulk: 60
  };

  // Handle combat
  useFrame((state, delta) => {
    if (!playerRef.current || !currentChapter) return;

    attackCooldown.current = Math.max(0, attackCooldown.current - delta);
    sanityEventCooldown.current = Math.max(0, sanityEventCooldown.current - delta);
    
    const keys = getKeys();
    const playerPos = playerRef.current.position;
    
    // Attack nearby enemies
    if (keys.attack && attackCooldown.current === 0) {
      attackCooldown.current = 0.5; // Attack cooldown
      
      enemies.forEach((enemy) => {
        if (!enemy.isAlive) return;
        
        const distance = playerPos.distanceTo(new THREE.Vector3(...enemy.position));
        if (distance < 3) { // Attack range
          const damage = character.stats.strength * 5 + Math.random() * 10;
          damageEnemy(enemy.id, damage, character.trope, currentChapter.id);
          playHit();
          
          console.log(`Player attacked ${enemy.type} for ${damage} damage at distance ${distance.toFixed(1)}`);
          
          // Remove enemy if dead and trigger sanity loss for witnessing death
          if (enemy.health <= damage) {
            loseSanity("witness_death", character.trope);
            
            // Award experience for killing the enemy
            const expGained = experienceValues[enemy.type] || 10;
            addExperience(expGained);
            
            console.log(`Witnessed death of ${enemy.type} - sanity decreased! Gained ${expGained} XP!`);
            setTimeout(() => removeEnemy(enemy.id), 100);
          }
        }
      });
    }
    
    // Handle enemy encounters and sanity loss
    enemies.forEach((enemy) => {
      if (!enemy.isAlive) return;
      
      const distance = playerPos.distanceTo(new THREE.Vector3(...enemy.position));
      
      // First encounter with this enemy type triggers sanity loss
      if (distance < 8 && !encounteredEnemies.current.has(enemy.type) && sanityEventCooldown.current === 0) {
        encounteredEnemies.current.add(enemy.type);
        loseSanity("monster_encounter", character.trope);
        sanityEventCooldown.current = 2; // Prevent rapid sanity loss
        console.log(`First encounter with ${enemy.type} - sanity decreased!`);
      }
      
      // Jump scares for close encounters
      if (distance < 4 && distance > 3.5 && sanityEventCooldown.current === 0) {
        loseSanity("jump_scare", character.trope);
        sanityEventCooldown.current = 5; // Longer cooldown for jump scares
        console.log(`Jump scare from ${enemy.type}!`);
      }
      
      // Take damage from nearby enemies
      if (distance < 2) { // Enemy attack range
        // Damage player occasionally
        if (Math.random() < 0.01) { // 1% chance per frame when in range
          takeDamage(enemy.damage);
          console.log(`Player took ${enemy.damage} damage from ${enemy.type}`);
        }
      }
    });
  });

  // Get appearance colors
  const skinColor = appearanceOptions.skinTones[character.appearance.skinTone];
  const hairColor = appearanceOptions.hairColors[character.appearance.hairColor];

  return (
    <group ref={playerRef}>
      {/* Player body */}
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.5, 1]} />
        <meshLambertMaterial color={skinColor} />
      </mesh>
      
      {/* Player head */}
      <mesh position={[0, 2, 0]} castShadow>
        <sphereGeometry args={[0.4]} />
        <meshLambertMaterial color={skinColor} />
      </mesh>
      
      {/* Hair */}
      <mesh position={[0, 2.3, 0]} castShadow>
        <sphereGeometry args={[0.35]} />
        <meshLambertMaterial color={hairColor} />
      </mesh>
      
      {/* Trope-specific indicator */}
      <mesh position={[0, 3, 0]}>
        <ringGeometry args={[0.6, 0.8]} />
        <meshBasicMaterial 
          color={
            character.trope === "jock" ? "#FF6B35" :
            character.trope === "virgin" ? "#FFFFFF" :
            character.trope === "party_girl" ? "#FF69B4" :
            character.trope === "nerd" ? "#32CD32" :
            "#8A2BE2" // final_girl
          }
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* Health indicator */}
      <mesh position={[0, 3.5, 0]}>
        <planeGeometry args={[2, 0.2]} />
        <meshBasicMaterial 
          color={character.health > 60 ? "#00FF00" : character.health > 30 ? "#FFFF00" : "#FF0000"}
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh position={[0, 3.5, 0.01]}>
        <planeGeometry args={[2 * (character.health / character.stats.maxHealth), 0.2]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
      </mesh>
    </group>
  );
}
