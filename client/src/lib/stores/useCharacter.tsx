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
      set((state) => ({
        character: state.character ? {
          ...state.character,
          experience: state.character.experience + amount
        } : null
      }));
    },

    setFromSave: (saveData) => {
      const stats = tropeStats[saveData.trope as CharacterTrope];
      set({
        character: {
          name: saveData.name,
          trope: saveData.trope,
          stats,
          appearance: saveData.appearance,
          position: saveData.position,
          health: stats.health, // Reset health to max on load
          inventory: saveData.inventory || [],
          experience: saveData.experience || 0
        },
        level: saveData.level || 1,
        sessionStartTime: Date.now()
      });
    },
    
    reset: () => {
      set({ character: null, level: 1, sessionStartTime: Date.now() });
    }
  }))
);

export { tropeStats };
