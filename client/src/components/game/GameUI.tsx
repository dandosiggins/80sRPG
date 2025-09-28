import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Heart, Brain, Package, Volume2, VolumeX, Pause, RotateCcw } from "lucide-react";
import { useCharacter } from "@/lib/stores/useCharacter";
import { useSanity } from "@/lib/stores/useSanity";
import { useChapter } from "@/lib/stores/useChapter";
import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";
import { useCombat } from "@/lib/stores/useCombat";

export default function GameUI() {
  const { character } = useCharacter();
  const { current: sanity, max: maxSanity } = useSanity();
  const { currentChapter } = useChapter();
  const { restart } = useGame();
  const { isMuted, toggleMute } = useAudio();
  const { enemies } = useCombat();
  const [showInventory, setShowInventory] = useState(false);
  const [characterReaction, setCharacterReaction] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  // Listen for character reactions
  useEffect(() => {
    const handleReaction = (event: any) => {
      setCharacterReaction(event.detail.reaction);
      setTimeout(() => setCharacterReaction(""), 3000);
    };

    window.addEventListener('character-reaction', handleReaction);
    return () => window.removeEventListener('character-reaction', handleReaction);
  }, []);

  if (!character || !currentChapter) return null;

  const healthPercentage = (character.health / character.stats.maxHealth) * 100;
  const sanityPercentage = (sanity / maxSanity) * 100;
  const aliveEnemies = enemies.filter(e => e.isAlive).length;

  return (
    <div className="fixed inset-0 pointer-events-none">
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

      {/* Low Sanity Warning */}
      {sanityPercentage < 25 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-full bg-purple-900/20 animate-pulse"></div>
        </div>
      )}
    </div>
  );
}
