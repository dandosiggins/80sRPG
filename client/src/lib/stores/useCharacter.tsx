import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type CharacterTrope = "jock" | "virgin" | "party_girl" | "nerd" | "final_girl";

export interface CharacterStats {
  health: number;
  maxHealth: number;
  strength: number;
  intelligence: number;
  agility: number;
  sanityResistance: number;
}

export interface CharacterAppearance {
  gender: "male" | "female";
  skinTone: number; // 0-4
  hairStyle: number; // 0-7
  hairColor: number; // 0-5
  outfit: number; // 0-6
}

export interface Character {
  name: string;
  trope: CharacterTrope;
  stats: CharacterStats;
  appearance: CharacterAppearance;
  position: [number, number, number];
  health: number;
  inventory: string[];
  experience: number;
}

interface CharacterState {
  character: Character | null;
  level: number;
  sessionStartTime: number;
  
  // Actions
  createCharacter: (character: Character) => void;
  updatePosition: (position: [number, number, number]) => void;
  takeDamage: (damage: number) => void;
  heal: (amount: number) => void;
  addItem: (item: string) => void;
  removeItem: (item: string) => void;
  addExperience: (amount: number) => void;
  levelUp: () => void;
  getExperienceNeeded: () => number;
  getStatsForLevel: (level: number, trope: CharacterTrope) => CharacterStats;
  setFromSave: (saveData: any) => void;
  reset: () => void;
}

// Trope stat templates
const tropeStats: Record<CharacterTrope, CharacterStats> = {
  jock: {
    health: 120,
    maxHealth: 120,
    strength: 8,
    intelligence: 4,
    agility: 7,
    sanityResistance: 6
  },
  virgin: {
    health: 80,
    maxHealth: 80,
    strength: 4,
    intelligence: 7,
    agility: 6,
    sanityResistance: 3
  },
  party_girl: {
    health: 90,
    maxHealth: 90,
    strength: 5,
    intelligence: 5,
    agility: 8,
    sanityResistance: 4
  },
  nerd: {
    health: 70,
    maxHealth: 70,
    strength: 3,
    intelligence: 9,
    agility: 5,
    sanityResistance: 7
  },
  final_girl: {
    health: 100,
    maxHealth: 100,
    strength: 6,
    intelligence: 8,
    agility: 7,
    sanityResistance: 9
  }
};

// Experience required for each individual level (exponential growth)
export const getExperienceForLevel = (level: number): number => {
  return Math.floor(100 * Math.pow(1.5, level - 1));
};

// Get cumulative experience needed to reach a level
export const getCumulativeExperience = (level: number): number => {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += getExperienceForLevel(i);
  }
  return total;
};

// Stat bonuses per level by trope
const levelStatBonuses: Record<CharacterTrope, Partial<CharacterStats>> = {
  jock: {
    strength: 2,
    maxHealth: 15,
    agility: 1,
    sanityResistance: 1
  },
  virgin: {
    intelligence: 2,
    sanityResistance: 2,
    maxHealth: 8,
    agility: 1
  },
  party_girl: {
    agility: 2,
    strength: 1,
    maxHealth: 10,
    sanityResistance: 1
  },
  nerd: {
    intelligence: 3,
    sanityResistance: 2,
    maxHealth: 5,
    agility: 1
  },
  final_girl: {
    strength: 1,
    intelligence: 2,
    agility: 1,
    sanityResistance: 2,
    maxHealth: 12
  }
};

export const useCharacter = create<CharacterState>()(
  subscribeWithSelector((set, get) => ({
    character: null,
    level: 1,
    sessionStartTime: Date.now(),
    
    createCharacter: (character) => {
      const stats = tropeStats[character.trope];
      set({ 
        character: {
          ...character,
          stats,
          health: stats.health,
          position: [0, 0, 0],
          inventory: [],
          experience: 0
        }
      });
    },
    
    updatePosition: (position) => {
      set((state) => ({
        character: state.character ? {
          ...state.character,
          position
        } : null
      }));
    },
    
    takeDamage: (damage) => {
      set((state) => {
        if (!state.character) return {};
        const newHealth = Math.max(0, state.character.health - damage);
        
        // Trigger damage visual effect event
        window.dispatchEvent(new CustomEvent('player-damage-taken', {
          detail: { damage, newHealth, maxHealth: state.character.stats.maxHealth }
        }));
        
        return {
          character: {
            ...state.character,
            health: newHealth
          }
        };
      });
    },
    
    heal: (amount) => {
      set((state) => {
        if (!state.character) return {};
        const newHealth = Math.min(
          state.character.stats.maxHealth, 
          state.character.health + amount
        );
        return {
          character: {
            ...state.character,
            health: newHealth
          }
        };
      });
    },
    
    addItem: (item) => {
      set((state) => ({
        character: state.character ? {
          ...state.character,
          inventory: [...state.character.inventory, item]
        } : null
      }));
    },
    
    removeItem: (item) => {
      set((state) => ({
        character: state.character ? {
          ...state.character,
          inventory: state.character.inventory.filter(i => i !== item)
        } : null
      }));
    },
    
    addExperience: (amount) => {
      set((state) => {
        if (!state.character) return {};
        
        let newExperience = state.character.experience + amount;
        let newLevel = state.level;
        let levelsGained = 0;
        
        // Check for multiple level-ups (loop while we have enough XP)
        while (newLevel < 50 && newExperience >= getCumulativeExperience(newLevel + 1)) {
          newLevel++;
          levelsGained++;
        }
        
        const updatedCharacter = {
          ...state.character,
          experience: newExperience
        };
        
        // Trigger level up event if needed
        if (levelsGained > 0) {
          // Dispatch level up event for UI notification
          window.dispatchEvent(new CustomEvent('character-level-up', {
            detail: { oldLevel: state.level, newLevel, trope: state.character.trope }
          }));
          
          // Update character stats for new level
          const newStats = get().getStatsForLevel(newLevel, state.character.trope);
          updatedCharacter.stats = newStats;
          updatedCharacter.health = newStats.maxHealth; // Restore health on level up
        }
        
        return {
          character: updatedCharacter,
          level: newLevel
        };
      });
    },

    levelUp: () => {
      set((state) => {
        if (!state.character) return {};
        
        const newLevel = state.level + 1;
        const newStats = get().getStatsForLevel(newLevel, state.character.trope);
        
        return {
          level: newLevel,
          character: {
            ...state.character,
            stats: newStats,
            health: newStats.maxHealth // Restore health on level up
          }
        };
      });
    },

    getExperienceNeeded: () => {
      const state = get();
      const nextLevelCumulativeExp = getCumulativeExperience(state.level + 1);
      const currentExp = state.character?.experience || 0;
      return Math.max(0, nextLevelCumulativeExp - currentExp);
    },

    getStatsForLevel: (level: number, trope: CharacterTrope) => {
      const baseStats = tropeStats[trope];
      const bonuses = levelStatBonuses[trope];
      const levelsGained = level - 1; // Level 1 = base stats
      
      return {
        health: baseStats.health + (bonuses.maxHealth || 0) * levelsGained,
        maxHealth: baseStats.maxHealth + (bonuses.maxHealth || 0) * levelsGained,
        strength: baseStats.strength + (bonuses.strength || 0) * levelsGained,
        intelligence: baseStats.intelligence + (bonuses.intelligence || 0) * levelsGained,
        agility: baseStats.agility + (bonuses.agility || 0) * levelsGained,
        sanityResistance: baseStats.sanityResistance + (bonuses.sanityResistance || 0) * levelsGained,
      };
    },

    setFromSave: (saveData) => {
      // Clamp level to reasonable range (1-50)
      const level = Math.max(1, Math.min(50, saveData.level || 1));
      
      // Validate trope or use default
      const validTropes: CharacterTrope[] = ['jock', 'virgin', 'party_girl', 'nerd', 'final_girl'];
      const trope = validTropes.includes(saveData.trope) ? saveData.trope : 'jock';
      
      // Get stats adjusted for the saved level
      const stats = get().getStatsForLevel(level, trope);
      
      set({
        character: {
          name: saveData.name || "Unknown",
          trope,
          stats,
          appearance: saveData.appearance || {},
          position: saveData.position || [0, 0, 0],
          health: stats.maxHealth, // Restore health to max for loaded level
          inventory: saveData.inventory || [],
          experience: Math.max(0, saveData.experience || 0)
        },
        level,
        sessionStartTime: Date.now()
      });
    },
    
    reset: () => {
      set({ character: null, level: 1, sessionStartTime: Date.now() });
    }
  }))
);

export { tropeStats };
