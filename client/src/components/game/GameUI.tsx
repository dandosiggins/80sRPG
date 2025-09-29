import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Heart, Brain, Package, Volume2, VolumeX, Pause, RotateCcw, Save, FolderOpen, Star } from "lucide-react";
import { useCharacter, getCumulativeExperience } from "@/lib/stores/useCharacter";
import { useSanity } from "@/lib/stores/useSanity";
import { useChapter } from "@/lib/stores/useChapter";
import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";
import { useCombat } from "@/lib/stores/useCombat";
import SaveLoadMenu from "./SaveLoadMenu";
import LevelUpNotification from "./LevelUpNotification";

export default function GameUI() {
  const { character, level, getExperienceNeeded } = useCharacter();
  const { current: sanity, max: maxSanity } = useSanity();
  const { currentChapter } = useChapter();
  const { restart } = useGame();
  const { isMuted, toggleMute } = useAudio();
  const { enemies } = useCombat();
  const [showInventory, setShowInventory] = useState(false);
  const [characterReaction, setCharacterReaction] = useState("");
  const [isPaused, setIsPaused] = useState(false);
  const [hallucinationText, setHallucinationText] = useState("");
  const [screenShake, setScreenShake] = useState(0);
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [showLoadMenu, setShowLoadMenu] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState<any>(null);
  const [damageFlash, setDamageFlash] = useState(0);
  const [combatShake, setCombatShake] = useState(0);
  const distortionTimer = useRef(0);

  // Listen for character reactions
  useEffect(() => {
    const handleReaction = (event: any) => {
      setCharacterReaction(event.detail.reaction);
      setTimeout(() => setCharacterReaction(""), 3000);
    };

    window.addEventListener('character-reaction', handleReaction);
    return () => window.removeEventListener('character-reaction', handleReaction);
  }, []);

  // Listen for level up events
  useEffect(() => {
    const handleLevelUp = (event: any) => {
      const { oldLevel, newLevel, trope } = event.detail;
      
      // Get actual stat bonuses for this trope
      const tropeBonuses: Record<string, Record<string, number>> = {
        jock: { strength: 2, maxHealth: 15, agility: 1, sanityResistance: 1 },
        virgin: { intelligence: 2, sanityResistance: 2, maxHealth: 8, agility: 1 },
        party_girl: { agility: 2, strength: 1, maxHealth: 10, sanityResistance: 1 },
        nerd: { intelligence: 3, sanityResistance: 2, maxHealth: 5, agility: 1 },
        final_girl: { strength: 1, intelligence: 2, agility: 1, sanityResistance: 2, maxHealth: 12 }
      };
      
      const statBonuses = tropeBonuses[trope] || {};
      
      setLevelUpData({ newLevel, trope, statBonuses });
      setShowLevelUp(true);
    };

    window.addEventListener('character-level-up', handleLevelUp);
    return () => window.removeEventListener('character-level-up', handleLevelUp);
  }, []);

  // Listen for damage events
  useEffect(() => {
    const handleDamage = (event: any) => {
      const { damage } = event.detail;
      
      // Trigger red damage flash
      setDamageFlash(Math.min(damage / 30, 1)); // Scale flash by damage (max 30 damage = full flash)
      setTimeout(() => setDamageFlash(0), 200);
      
      // Trigger screen shake based on damage
      setCombatShake(Math.min(damage / 10, 5)); // More damage = more shake
      setTimeout(() => setCombatShake(0), 150);
    };

    window.addEventListener('player-damage-taken', handleDamage);
    return () => window.removeEventListener('player-damage-taken', handleDamage);
  }, []);

  if (!character || !currentChapter) return null;

  const healthPercentage = (character.health / character.stats.maxHealth) * 100;
  const sanityPercentage = (sanity / maxSanity) * 100;

  // Sanity effect system
  useEffect(() => {
    const interval = setInterval(() => {
      if (sanityPercentage < 25) {
        // Screen shake intensity based on sanity level
        const shakeIntensity = (25 - sanityPercentage) / 25;
        setScreenShake(Math.random() * 3 * shakeIntensity);
        
        // Random hallucination text for very low sanity
        if (sanityPercentage < 15 && Math.random() < 0.3) {
          const hallucinations = [
            "They're watching you...",
            "You're not alone...",
            "Did you hear that?",
            "Something moved in the shadows...",
            "Turn around...",
            "It's behind you...",
            "You can't escape...",
            "This isn't real... is it?"
          ];
          const randomHallucination = hallucinations[Math.floor(Math.random() * hallucinations.length)];
          setHallucinationText(randomHallucination);
          setTimeout(() => setHallucinationText(""), 2000);
        }
      } else {
        setScreenShake(0);
      }
    }, 200); // Update every 200ms for smooth effects

    return () => clearInterval(interval);
  }, [sanityPercentage]);
  const aliveEnemies = enemies.filter(e => e.isAlive).length;

  const totalShake = screenShake + combatShake;
  
  return (
    <div 
      className="fixed inset-0 pointer-events-none" 
      style={{
        transform: `translate(${totalShake}px, ${totalShake}px)`,
        filter: sanityPercentage < 15 ? `hue-rotate(${Math.sin(Date.now() * 0.01) * 30}deg) saturate(${0.5 + Math.sin(Date.now() * 0.008) * 0.3})` : 'none'
      }}
    >
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-auto">
        {/* Character Stats */}
        <Card className="bg-black/80 border-purple-500 text-green-400">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {/* Health */}
              <div className="flex items-center gap-2 min-w-[120px]">
                <Heart className="w-5 h-5 text-red-500" />
                <div className="flex-1">
                  <Progress 
                    value={healthPercentage} 
                    className="h-3"
                    style={{
                      background: '#1a1a1a'
                    }}
                  />
                  <div className="text-xs mt-1 text-center">
                    {character.health}/{character.stats.maxHealth}
                  </div>
                </div>
              </div>

              {/* Sanity */}
              <div className="flex items-center gap-2 min-w-[120px]">
                <Brain className="w-5 h-5 text-purple-500" />
                <div className="flex-1">
                  <Progress 
                    value={sanityPercentage} 
                    className="h-3"
                    style={{
                      background: '#1a1a1a'
                    }}
                  />
                  <div className="text-xs mt-1 text-center">
                    {Math.round(sanity)}/{maxSanity}
                  </div>
                </div>
              </div>

              {/* Experience */}
              <div className="flex items-center gap-2 min-w-[120px]">
                <Star className="w-5 h-5 text-yellow-500" />
                <div className="flex-1">
                  <Progress 
                    value={level >= 50 ? 100 : ((character.experience - getCumulativeExperience(level)) / (getCumulativeExperience(level + 1) - getCumulativeExperience(level))) * 100} 
                    className="h-3"
                    style={{
                      background: '#1a1a1a'
                    }}
                  />
                  <div className="text-xs mt-1 text-center">
                    Lvl {level} {level >= 50 ? '• MAX' : `• ${getExperienceNeeded()} XP`}
                  </div>
                </div>
              </div>

              {/* Character Info */}
              <div className="text-right">
                <div className="text-sm font-bold text-purple-300">
                  {character.name}
                </div>
                <Badge variant="outline" className="text-xs border-purple-400 text-purple-400">
                  {character.trope.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chapter Info */}
        <Card className="bg-black/80 border-red-500 text-green-400">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-sm font-bold text-red-400 mb-1">
                {currentChapter.title}
              </div>
              <div className="text-xs text-green-300">
                {currentChapter.movieInspiration}
              </div>
              <div className="text-xs text-yellow-400 mt-1">
                Enemies: {aliveEnemies}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Character Reaction Dialogue */}
      {characterReaction && (
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <Card className="bg-black/90 border-yellow-500 max-w-md">
            <CardContent className="p-4 text-center">
              <div className="text-yellow-400 italic text-lg">
                "{characterReaction}"
              </div>
              <div className="text-xs text-gray-400 mt-2">
                - {character.name}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between pointer-events-auto">
        {/* Controls Help */}
        <Card className="bg-black/80 border-gray-500 text-green-400">
          <CardContent className="p-3">
            <div className="text-xs space-y-1">
              <div><strong>WASD:</strong> Move</div>
              <div><strong>SPACE:</strong> Attack</div>
              <div><strong>E:</strong> Interact</div>
              <div><strong>I:</strong> Inventory</div>
              <div><strong>ESC:</strong> Pause</div>
            </div>
          </CardContent>
        </Card>

        {/* Game Controls */}
        <div className="flex gap-2">
          <Button
            onClick={() => setShowSaveMenu(true)}
            variant="outline"
            size="sm"
            className="border-green-400 text-green-400 hover:bg-green-900/50"
          >
            <Save className="w-4 h-4" />
          </Button>

          <Button
            onClick={() => setShowLoadMenu(true)}
            variant="outline"
            size="sm"
            className="border-orange-400 text-orange-400 hover:bg-orange-900/50"
          >
            <FolderOpen className="w-4 h-4" />
          </Button>

          <Button
            onClick={() => setShowInventory(!showInventory)}
            variant="outline"
            size="sm"
            className="border-purple-400 text-purple-400 hover:bg-purple-900/50"
          >
            <Package className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={toggleMute}
            variant="outline"
            size="sm"
            className="border-blue-400 text-blue-400 hover:bg-blue-900/50"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          
          <Button
            onClick={() => setIsPaused(!isPaused)}
            variant="outline"
            size="sm"
            className="border-yellow-400 text-yellow-400 hover:bg-yellow-900/50"
          >
            <Pause className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={restart}
            variant="outline"
            size="sm"
            className="border-red-400 text-red-400 hover:bg-red-900/50"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Inventory Panel */}
      {showInventory && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
          <Card className="bg-black/95 border-purple-500 text-green-400 w-96">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold text-purple-400 mb-4">Inventory</h3>
              {character.inventory.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No items collected</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {character.inventory.map((item, index) => (
                    <div key={index} className="p-2 border border-gray-600 rounded text-center text-sm">
                      {item}
                    </div>
                  ))}
                </div>
              )}
              
              <Button
                onClick={() => setShowInventory(false)}
                className="mt-4 w-full bg-purple-600 hover:bg-purple-700"
              >
                Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Pause Menu */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
          <Card className="bg-black/95 border-yellow-500 text-green-400">
            <CardContent className="p-8 text-center space-y-4">
              <h2 className="text-3xl font-mono text-yellow-400">PAUSED</h2>
              <div className="space-y-2">
                <Button
                  onClick={() => setIsPaused(false)}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Resume
                </Button>
                <Button
                  onClick={restart}
                  variant="outline"
                  className="w-full border-red-400 text-red-400 hover:bg-red-900/50"
                >
                  Restart Chapter
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Low Health Warning */}
      {healthPercentage < 25 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-full border-8 border-red-500 animate-pulse opacity-50"></div>
        </div>
      )}

      {/* Enhanced Sanity Effects */}
      {sanityPercentage < 25 && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Progressive visual distortion based on sanity level */}
          <div 
            className="w-full h-full bg-purple-900/30 animate-pulse"
            style={{
              background: `radial-gradient(circle at 50% 50%, 
                rgba(138, 43, 226, ${0.2 + (25 - sanityPercentage) / 50}) 0%, 
                rgba(75, 0, 130, ${0.1 + (25 - sanityPercentage) / 100}) 50%, 
                transparent 100%)`
            }}
          />
          
          {/* Static noise effect for very low sanity */}
          {sanityPercentage < 15 && (
            <div 
              className="w-full h-full opacity-20"
              style={{
                background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='1' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")`,
                animation: `flicker 0.1s infinite`
              }}
            />
          )}
          
          {/* Vignette effect intensifying with low sanity */}
          <div 
            className="w-full h-full"
            style={{
              background: `radial-gradient(circle at center, transparent 40%, 
                rgba(0, 0, 0, ${0.3 + (25 - sanityPercentage) / 40}) 100%)`
            }}
          />
        </div>
      )}

      {/* Hallucination Text */}
      {hallucinationText && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div 
            className="text-red-400 text-2xl font-mono text-center animate-pulse"
            style={{
              textShadow: '0 0 10px rgba(255, 0, 0, 0.8), 0 0 20px rgba(255, 0, 0, 0.6)',
              filter: 'blur(0.5px)'
            }}
          >
            {hallucinationText}
          </div>
        </div>
      )}

      {/* Damage Flash Overlay */}
      {damageFlash > 0 && (
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            backgroundColor: `rgba(255, 0, 0, ${damageFlash * 0.3})`,
            mixBlendMode: 'screen'
          }}
        />
      )}

      {/* Save/Load Menus */}
      <SaveLoadMenu 
        isOpen={showSaveMenu}
        onClose={() => setShowSaveMenu(false)}
        mode="save"
      />
      
      <SaveLoadMenu 
        isOpen={showLoadMenu}
        onClose={() => setShowLoadMenu(false)}
        mode="load"
      />

      {/* Level Up Notification */}
      {levelUpData && (
        <LevelUpNotification
          isOpen={showLevelUp}
          onClose={() => {
            setShowLevelUp(false);
            setLevelUpData(null);
          }}
          newLevel={levelUpData.newLevel}
          trope={levelUpData.trope}
          statBonuses={levelUpData.statBonuses}
        />
      )}
    </div>
  );
}
