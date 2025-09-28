import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { CharacterTrope } from "./useCharacter";
import { ChapterTheme } from "./useChapter";

export interface Enemy {
  id: string;
  type: string;
  health: number;
  maxHealth: number;
  position: [number, number, number];
  damage: number;
  isAlive: boolean;
}

interface CombatState {
  enemies: Enemy[];
  isInCombat: boolean;
  
  // Actions
  spawnEnemy: (type: string, position: [number, number, number]) => void;
  damageEnemy: (id: string, damage: number, trope: CharacterTrope, chapter: ChapterTheme) => void;
  removeEnemy: (id: string) => void;
  clearEnemies: () => void;
  enterCombat: () => void;
  exitCombat: () => void;
}

// Trope-specific combat advantages
const combatAdvantages: Record<CharacterTrope, Record<string, number>> = {
  jock: {
    // Physical enemies take more damage from jock
    masked_killer: 1.3,
    zombie_walker: 1.4,
    zombie_hulk: 1.2,
    wild_animal: 1.5
  },
  virgin: {
    // Virgin is better against supernatural enemies (pure of heart)
    poltergeist: 1.4,
    shadow_creature: 1.3,
    possessed_doll: 1.6
  },
  party_girl: {
    // Party girl is good at avoiding/distracting enemies
    alien_infiltrator: 1.2,
    pod_person: 1.3,
    possessed_camper: 1.2
  },
  nerd: {
    // Nerd knows enemy weaknesses
    alien_infiltrator: 1.5,
    ufo_drone: 1.6,
    poltergeist: 1.3
  },
  final_girl: {
    // Final girl gets moderate bonus against all enemies
    masked_killer: 1.2,
    zombie_walker: 1.2,
    poltergeist: 1.2,
    alien_infiltrator: 1.2,
    shadow_creature: 1.2,
    possessed_doll: 1.2,
    ufo_drone: 1.2,
    zombie_runner: 1.2
  }
};

// Enemy stats per chapter
const enemyStats: Record<string, { health: number; damage: number }> = {
  // Camp enemies
  masked_killer: { health: 150, damage: 35 },
  wild_animal: { health: 80, damage: 20 },
  possessed_camper: { health: 100, damage: 25 },
  
  // House enemies
  poltergeist: { health: 120, damage: 30 },
  shadow_creature: { health: 90, damage: 22 },
  possessed_doll: { health: 60, damage: 15 },
  
  // Alien enemies
  alien_infiltrator: { health: 110, damage: 28 },
  pod_person: { health: 95, damage: 24 },
  ufo_drone: { health: 70, damage: 18 },
  
  // Zombie enemies
  zombie_walker: { health: 80, damage: 20 },
  zombie_runner: { health: 60, damage: 25 },
  zombie_hulk: { health: 200, damage: 40 }
};

export const useCombat = create<CombatState>()(
  subscribeWithSelector((set, get) => ({
    enemies: [],
    isInCombat: false,
    
    spawnEnemy: (type, position) => {
      const stats = enemyStats[type];
      if (!stats) return;
      
      const enemy: Enemy = {
        id: `${type}-${Date.now()}-${Math.random()}`,
        type,
        health: stats.health,
        maxHealth: stats.health,
        position,
        damage: stats.damage,
        isAlive: true
      };
      
      set((state) => ({
        enemies: [...state.enemies, enemy]
      }));
    },
    
    damageEnemy: (id, baseDamage, trope, chapter) => {
      set((state) => {
        const enemyIndex = state.enemies.findIndex(e => e.id === id);
        if (enemyIndex === -1) return {};
        
        const enemy = state.enemies[enemyIndex];
        const advantages = combatAdvantages[trope] || {};
        const multiplier = advantages[enemy.type] || 1.0;
        const finalDamage = Math.floor(baseDamage * multiplier);
        
        const newHealth = Math.max(0, enemy.health - finalDamage);
        const updatedEnemy = {
          ...enemy,
          health: newHealth,
          isAlive: newHealth > 0
        };
        
        const newEnemies = [...state.enemies];
        newEnemies[enemyIndex] = updatedEnemy;
        
        // Log combat info
        console.log(`${trope} dealt ${finalDamage} damage to ${enemy.type} (${multiplier}x multiplier)`);
        
        return { enemies: newEnemies };
      });
    },
    
    removeEnemy: (id) => {
      set((state) => ({
        enemies: state.enemies.filter(e => e.id !== id)
      }));
    },
    
    clearEnemies: () => {
      set({ enemies: [] });
    },
    
    enterCombat: () => {
      set({ isInCombat: true });
    },
    
    exitCombat: () => {
      set({ isInCombat: false });
    }
  }))
);
