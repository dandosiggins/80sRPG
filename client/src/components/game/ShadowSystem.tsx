import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type Chapter } from "@/lib/stores/useChapter";

interface ShadowSystemProps {
  chapter: Chapter;
}

export default function ShadowSystem({ chapter }: ShadowSystemProps) {
  const directionalLightRef = useRef<THREE.DirectionalLight>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);

  // Animate lights based on chapter theme
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (chapter.id === "slasher_camp") {
      // Flickering campfire effect
      if (pointLightRef.current) {
        pointLightRef.current.intensity = 1.5 + Math.sin(time * 10) * 0.3 + Math.random() * 0.2;
        pointLightRef.current.position.set(
          Math.sin(time * 2) * 0.5,
          2 + Math.sin(time * 3) * 0.3,
          Math.cos(time * 2) * 0.5
        );
      }
    } else if (chapter.id === "haunted_house") {
      // Flickering house lights
      if (spotLightRef.current) {
        spotLightRef.current.intensity = Math.random() > 0.1 ? 2 : 0;
      }
    } else if (chapter.id === "alien_invasion") {
      // Moving UFO beam
      if (spotLightRef.current) {
        spotLightRef.current.position.set(
          Math.sin(time * 0.5) * 20,
          15,
          Math.cos(time * 0.5) * 20
        );
        spotLightRef.current.target.position.set(
          Math.sin(time * 0.5) * 15,
          0,
          Math.cos(time * 0.5) * 15
        );
      }
    } else if (chapter.id === "zombie_outbreak") {
      // Flickering emergency lights
      if (directionalLightRef.current) {
        directionalLightRef.current.intensity = Math.sin(time * 8) > 0 ? 0.8 : 0.2;
      }
    }
  });

  return (
    <>
      {/* Ambient lighting */}
      <ambientLight intensity={0.1} color="#1a1a2e" />
      
      {/* Chapter-specific lighting */}
      {chapter.id === "slasher_camp" && (
        <>
          {/* Moonlight */}
          <directionalLight
            ref={directionalLightRef}
            position={[10, 20, 5]}
            intensity={0.3}
            color="#b8d4f0"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={0.1}
            shadow-camera-far={50}
            shadow-camera-left={-25}
            shadow-camera-right={25}
            shadow-camera-top={25}
            shadow-camera-bottom={-25}
          />
          
          {/* Campfire */}
          <pointLight
            ref={pointLightRef}
            position={[0, 2, 0]}
            intensity={1.5}
            color={chapter.environment.primaryColor}
            distance={15}
            decay={2}
            castShadow
          />
        </>
      )}
      
      {chapter.id === "haunted_house" && (
        <>
          {/* Dim house lighting */}
          <directionalLight
            position={[5, 15, 10]}
            intensity={0.2}
            color="#4a4a7a"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          
          {/* Flickering window light */}
          <spotLight
            ref={spotLightRef}
            position={[0, 8, -5]}
            angle={Math.PI / 6}
            penumbra={0.5}
            intensity={2}
            color={chapter.environment.primaryColor}
            distance={20}
            castShadow
          />
        </>
      )}
      
      {chapter.id === "alien_invasion" && (
        <>
          {/* Eerie green atmosphere */}
          <directionalLight
            position={[0, 20, 0]}
            intensity={0.4}
            color="#004400"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          
          {/* UFO beam */}
          <spotLight
            ref={spotLightRef}
            position={[0, 15, 0]}
            angle={Math.PI / 8}
            penumbra={0.2}
            intensity={3}
            color={chapter.environment.primaryColor}
            distance={25}
            castShadow
          />
        </>
      )}
      
      {chapter.id === "zombie_outbreak" && (
        <>
          {/* Emergency lighting */}
          <directionalLight
            ref={directionalLightRef}
            position={[5, 10, 5]}
            intensity={0.8}
            color={chapter.environment.primaryColor}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          
          {/* Flickering overhead lights */}
          <pointLight
            position={[10, 8, 0]}
            intensity={1}
            color="#ff4444"
            distance={12}
            decay={2}
          />
          <pointLight
            position={[-10, 8, 0]}
            intensity={1}
            color="#ff4444"
            distance={12}
            decay={2}
          />
        </>
      )}
    </>
  );
}
