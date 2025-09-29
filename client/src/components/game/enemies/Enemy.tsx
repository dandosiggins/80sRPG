import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCharacter } from "@/lib/stores/useCharacter";
import { useCombat, type Enemy as EnemyType } from "@/lib/stores/useCombat";

interface EnemyProps {
  enemy: EnemyType;
}

export default function Enemy({ enemy }: EnemyProps) {
  const { character } = useCharacter();
  const { removeEnemy } = useCombat();
  const enemyRef = useRef<THREE.Group>(null);
  const moveSpeed = useRef(2 + Math.random() * 2); // Random speed per enemy
  const circleAngle = useRef(Math.random() * Math.PI * 2); // For circling behavior
  const aggroDistance = useRef(15 + Math.random() * 10); // When to start chasing

  // Remove enemy when dead
  useEffect(() => {
    if (!enemy.isAlive) {
      const timer = setTimeout(() => {
        removeEnemy(enemy.id);
      }, 1000); // Delay for death animation
      
      return () => clearTimeout(timer);
    }
  }, [enemy.isAlive, enemy.id, removeEnemy]);

  // AI movement with varied behaviors based on type
  useFrame((state, delta) => {
    if (!enemyRef.current || !character || !enemy.isAlive) return;

    const enemyPos = enemyRef.current.position;
    const playerPos = new THREE.Vector3(...character.position);
    const distanceToPlayer = enemyPos.distanceTo(playerPos);
    
    // Calculate direction to player
    const direction = new THREE.Vector3()
      .subVectors(playerPos, enemyPos)
      .normalize();
    
    let speed = moveSpeed.current * delta;
    let movement = new THREE.Vector3();

    // Different AI behaviors based on enemy type
    if (enemy.type === "zombie_walker" || enemy.type === "possessed_camper") {
      // Slow, shambling approach
      speed *= 0.6;
      movement.copy(direction).multiplyScalar(speed);
      
      // Add stumbling effect
      if (Math.random() < 0.1) {
        movement.x += (Math.random() - 0.5) * 2 * delta;
        movement.z += (Math.random() - 0.5) * 2 * delta;
      }
    }
    else if (enemy.type === "zombie_runner" || enemy.type === "wild_animal") {
      // Fast, aggressive chase
      speed *= 1.5;
      if (distanceToPlayer < aggroDistance.current) {
        movement.copy(direction).multiplyScalar(speed);
      } else {
        // Wander until player is close
        movement.x = (Math.random() - 0.5) * delta;
        movement.z = (Math.random() - 0.5) * delta;
      }
    }
    else if (enemy.type === "shadow_creature" || enemy.type === "masked_killer") {
      // Stalker: circles around player while spiraling inward, then lunges
      circleAngle.current += delta * 1.5;
      
      if (distanceToPlayer > 8) {
        // Move toward player
        movement.copy(direction).multiplyScalar(speed);
      } else if (distanceToPlayer > 3.5) {
        // Circle around player while spiraling inward
        const spiralRadius = Math.max(2.5, distanceToPlayer - delta * 2.5); // Spiral inward faster
        const targetX = playerPos.x + Math.cos(circleAngle.current) * spiralRadius;
        const targetZ = playerPos.z + Math.sin(circleAngle.current) * spiralRadius;
        const targetPos = new THREE.Vector3(targetX, 0, targetZ);
        const circleDir = new THREE.Vector3().subVectors(targetPos, enemyPos).normalize();
        movement.copy(circleDir).multiplyScalar(speed);
        
        // Add slight inward bias to guarantee closing distance
        movement.add(direction.clone().multiplyScalar(speed * 0.15));
      } else {
        // Lunge at player
        movement.copy(direction).multiplyScalar(speed * 2.5);
      }
    }
    else if (enemy.type === "poltergeist" || enemy.type === "ufo_drone") {
      // Floating/hovering: move unpredictably, dart toward player
      if (Math.random() < 0.3) {
        movement.copy(direction).multiplyScalar(speed * 1.5);
      } else {
        movement.x = (Math.random() - 0.5) * speed * 3;
        movement.z = (Math.random() - 0.5) * speed * 3;
      }
      // Add vertical bobbing for floating effect
      enemyPos.y = 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
    }
    else if (enemy.type === "zombie_hulk") {
      // Heavy, slow but unstoppable
      speed *= 0.4;
      movement.copy(direction).multiplyScalar(speed);
      // No wandering - straight line to player
    }
    else {
      // Default behavior: chase with slight wandering
      movement.copy(direction).multiplyScalar(speed);
      movement.x += (Math.random() - 0.5) * 0.5 * delta;
      movement.z += (Math.random() - 0.5) * 0.5 * delta;
    }
    
    // Apply movement
    enemyPos.add(movement);
    
    // Look at player (except for floating enemies that bob)
    if (enemy.type !== "poltergeist" && enemy.type !== "ufo_drone") {
      enemyRef.current.lookAt(playerPos.x, enemyPos.y, playerPos.z);
    }
    
    // Keep grounded enemies on ground
    if (enemy.type !== "poltergeist" && enemy.type !== "ufo_drone") {
      enemyPos.y = 0;
    }
  });

  // Get enemy appearance based on type
  const getEnemyAppearance = () => {
    switch (enemy.type) {
      case "masked_killer":
        return {
          color: "#333333",
          size: [0.8, 2, 0.6],
          shape: "box"
        };
      case "wild_animal":
        return {
          color: "#8B4513",
          size: [1.2, 0.6, 0.8],
          shape: "box"
        };
      case "possessed_camper":
        return {
          color: "#654321",
          size: [0.6, 1.8, 0.5],
          shape: "capsule"
        };
      case "poltergeist":
        return {
          color: "#9932CC",
          size: [1, 1.5, 1],
          shape: "sphere"
        };
      case "shadow_creature":
        return {
          color: "#1a1a1a",
          size: [0.8, 2.2, 0.8],
          shape: "box"
        };
      case "possessed_doll":
        return {
          color: "#FFB6C1",
          size: [0.4, 0.8, 0.3],
          shape: "box"
        };
      case "alien_infiltrator":
        return {
          color: "#00FF00",
          size: [0.7, 1.9, 0.6],
          shape: "capsule"
        };
      case "pod_person":
        return {
          color: "#90EE90",
          size: [0.6, 1.8, 0.5],
          shape: "capsule"
        };
      case "ufo_drone":
        return {
          color: "#32CD32",
          size: [1.5, 0.3, 1.5],
          shape: "cylinder"
        };
      case "zombie_walker":
        return {
          color: "#8FBC8F",
          size: [0.6, 1.7, 0.5],
          shape: "capsule"
        };
      case "zombie_runner":
        return {
          color: "#A0522D",
          size: [0.5, 1.6, 0.4],
          shape: "capsule"
        };
      case "zombie_hulk":
        return {
          color: "#556B2F",
          size: [1.2, 2.5, 1],
          shape: "box"
        };
      default:
        return {
          color: "#FF0000",
          size: [0.8, 1.8, 0.6],
          shape: "box"
        };
    }
  };

  const appearance = getEnemyAppearance();
  const healthPercentage = enemy.health / enemy.maxHealth;

  return (
    <group 
      ref={enemyRef} 
      position={enemy.position}
      scale={enemy.isAlive ? 1 : 0.5} // Shrink when dead
    >
      {/* Enemy body */}
      <mesh castShadow>
        {appearance.shape === "box" && (
          <boxGeometry args={appearance.size as [number, number, number]} />
        )}
        {appearance.shape === "capsule" && (
          <capsuleGeometry args={[appearance.size[0], appearance.size[1]] as [number, number]} />
        )}
        {appearance.shape === "sphere" && (
          <sphereGeometry args={[appearance.size[0]]} />
        )}
        {appearance.shape === "cylinder" && (
          <cylinderGeometry args={[appearance.size[0], appearance.size[0], appearance.size[1]]} />
        )}
        <meshLambertMaterial 
          color={appearance.color}
          transparent={!enemy.isAlive}
          opacity={enemy.isAlive ? 1 : 0.3}
        />
      </mesh>
      
      {/* Enemy eyes (for living enemies) */}
      {enemy.isAlive && (
        <>
          <mesh position={[-0.15, appearance.size[1] * 0.3, appearance.size[2] * 0.4]}>
            <sphereGeometry args={[0.05]} />
            <meshBasicMaterial color="#FF0000" />
          </mesh>
          <mesh position={[0.15, appearance.size[1] * 0.3, appearance.size[2] * 0.4]}>
            <sphereGeometry args={[0.05]} />
            <meshBasicMaterial color="#FF0000" />
          </mesh>
        </>
      )}
      
      {/* Health bar */}
      {enemy.isAlive && (
        <>
          <mesh position={[0, appearance.size[1] + 0.5, 0]}>
            <planeGeometry args={[1.5, 0.1]} />
            <meshBasicMaterial color="#333333" transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, appearance.size[1] + 0.5, 0.01]}>
            <planeGeometry args={[1.5 * healthPercentage, 0.1]} />
            <meshBasicMaterial 
              color={healthPercentage > 0.6 ? "#00FF00" : healthPercentage > 0.3 ? "#FFFF00" : "#FF0000"}
              transparent 
              opacity={0.9} 
            />
          </mesh>
        </>
      )}
      
      {/* Type indicator */}
      <mesh position={[0, appearance.size[1] + 0.8, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <ringGeometry args={[0.3, 0.4]} />
        <meshBasicMaterial 
          color={
            enemy.type.includes("zombie") ? "#8FBC8F" :
            enemy.type.includes("alien") ? "#00FF00" :
            enemy.type.includes("ghost") || enemy.type.includes("poltergeist") || enemy.type.includes("shadow") ? "#9932CC" :
            "#FF4500"
          }
          transparent
          opacity={0.7}
        />
      </mesh>
    </group>
  );
}
