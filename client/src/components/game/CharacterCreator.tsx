import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCharacter, type CharacterTrope, type CharacterAppearance } from "@/lib/stores/useCharacter";
import { tropeDescriptions, appearanceOptions } from "@/lib/gameData";

export default function CharacterCreator() {
  const { createCharacter } = useCharacter();
  const [selectedTrope, setSelectedTrope] = useState<CharacterTrope | null>(null);
  const [characterName, setCharacterName] = useState("");
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    gender: "female",
    skinTone: 0,
    hairStyle: 0,
    hairColor: 0,
    outfit: 0
  });

  const handleCreateCharacter = () => {
    if (!selectedTrope || !characterName.trim()) return;
    
    createCharacter({
      name: characterName.trim(),
      trope: selectedTrope,
      appearance,
      stats: { health: 100, maxHealth: 100, strength: 5, intelligence: 5, agility: 5, sanityResistance: 5 },
      position: [0, 0, 0],
      health: 100,
      inventory: [],
      experience: 0
    });
  };

  const tropes: CharacterTrope[] = ["jock", "virgin", "party_girl", "nerd", "final_girl"];

  return (
    <div className="w-full h-full bg-gradient-to-b from-black via-purple-900 to-black flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Character Selection */}
        <Card className="bg-black/80 border-purple-500 text-green-400">
          <CardHeader>
            <CardTitle className="text-3xl font-mono text-center text-purple-400">
              Choose Your Trope
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tropes.map((trope) => {
              const data = tropeDescriptions[trope];
              const isSelected = selectedTrope === trope;
              
              return (
                <div
                  key={trope}
                  onClick={() => setSelectedTrope(trope)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    isSelected 
                      ? "border-purple-400 bg-purple-900/30" 
                      : "border-gray-600 hover:border-purple-300"
                  }`}
                >
                  <h3 className="text-xl font-bold text-purple-300 mb-2">
                    {data.name}
                  </h3>
                  <p className="text-sm text-green-300 mb-3">
                    {data.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {data.traits.map((trait, index) => (
                      <Badge key={index} variant="outline" className="text-xs border-green-400 text-green-400">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs italic text-purple-200">
                    "{data.quote}"
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Character Customization */}
        <Card className="bg-black/80 border-purple-500 text-green-400">
          <CardHeader>
            <CardTitle className="text-3xl font-mono text-center text-purple-400">
              Customize Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Name Input */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Character Name
              </label>
              <Input
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Enter your character's name"
                className="bg-black/50 border-purple-400 text-green-400 placeholder-gray-500"
                maxLength={20}
              />
            </div>

            {/* Gender Selection */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Gender
              </label>
              <div className="flex gap-2">
                {["male", "female"].map((gender) => (
                  <Button
                    key={gender}
                    variant={appearance.gender === gender ? "default" : "outline"}
                    onClick={() => setAppearance(prev => ({ ...prev, gender: gender as "male" | "female" }))}
                    className="capitalize"
                  >
                    {gender}
                  </Button>
                ))}
              </div>
            </div>

            {/* Skin Tone */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Skin Tone
              </label>
              <div className="flex gap-2">
                {appearanceOptions.skinTones.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => setAppearance(prev => ({ ...prev, skinTone: index }))}
                    className={`w-8 h-8 rounded-full border-2 ${
                      appearance.skinTone === index ? "border-purple-400" : "border-gray-600"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Hair Style */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Hair Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {appearanceOptions.hairStyles[appearance.gender].map((style, index) => (
                  <Button
                    key={index}
                    variant={appearance.hairStyle === index ? "default" : "outline"}
                    onClick={() => setAppearance(prev => ({ ...prev, hairStyle: index }))}
                    className="text-xs"
                  >
                    {style}
                  </Button>
                ))}
              </div>
            </div>

            {/* Hair Color */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Hair Color
              </label>
              <div className="flex gap-2">
                {appearanceOptions.hairColors.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => setAppearance(prev => ({ ...prev, hairColor: index }))}
                    className={`w-8 h-8 rounded-full border-2 ${
                      appearance.hairColor === index ? "border-purple-400" : "border-gray-600"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Outfit */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                80s Outfit
              </label>
              <div className="grid grid-cols-1 gap-2">
                {appearanceOptions.outfits.map((outfit, index) => (
                  <Button
                    key={index}
                    variant={appearance.outfit === index ? "default" : "outline"}
                    onClick={() => setAppearance(prev => ({ ...prev, outfit: index }))}
                    className="text-sm justify-start"
                  >
                    {outfit}
                  </Button>
                ))}
              </div>
            </div>

            {/* Create Button */}
            <Button
              onClick={handleCreateCharacter}
              disabled={!selectedTrope || !characterName.trim()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-mono text-lg py-3"
            >
              Enter the Horror
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
