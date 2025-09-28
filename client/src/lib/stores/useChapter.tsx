import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type ChapterTheme = "slasher_camp" | "haunted_house" | "alien_invasion" | "zombie_outbreak";

export interface Chapter {
  id: ChapterTheme;
  title: string;
  description: string;
  movieInspiration: string;
  environment: {
    lighting: "campfire" | "house_lights" | "ufo_beams" | "emergency_lights";
    atmosphere: string;
    primaryColor: string;
    secondaryColor: string;
  };
  enemies: string[];
  objectives: string[];
  unlocked: boolean;
}

interface ChapterState {
  chapters: Chapter[];
  currentChapter: Chapter | null;
  completedChapters: ChapterTheme[];
  chapterProgress: Record<string, any>;
  
  // Actions
  selectChapter: (chapterId: ChapterTheme) => void;
  completeChapter: (chapterId: ChapterTheme) => void;
  setCompletedChapters: (completed: ChapterTheme[]) => void;
  setFromSave: (saveData: any) => void;
  reset: () => void;
}

const chapterData: Chapter[] = [
  {
    id: "slasher_camp",
    title: "Camp Crystal Lake",
    description: "A weekend getaway turns into a nightmare when campers start disappearing one by one.",
    movieInspiration: "Friday the 13th",
    environment: {
      lighting: "campfire",
      atmosphere: "Dark woods with flickering campfire light",
      primaryColor: "#FF4500", // Orange campfire
      secondaryColor: "#8B4513"  // Dark brown
    },
    enemies: ["masked_killer", "wild_animal", "possessed_camper"],
    objectives: [
      "Survive until dawn",
      "Find the missing campers",
      "Escape the camp"
    ],
    unlocked: true
  },
  {
    id: "haunted_house",
    title: "The Amityville House",
    description: "A family moves into their dream home, only to discover it's a living nightmare.",
    movieInspiration: "Poltergeist / Amityville Horror",
    environment: {
      lighting: "house_lights",
      atmosphere: "Victorian mansion with flickering lights and shadows",
      primaryColor: "#800080", // Purple
      secondaryColor: "#4B0082"  // Indigo
    },
    enemies: ["poltergeist", "shadow_creature", "possessed_doll"],
    objectives: [
      "Investigate supernatural activity",
      "Protect family members",
      "Banish the evil spirits"
    ],
    unlocked: false
  },
  {
    id: "alien_invasion",
    title: "They Live Among Us",
    description: "Strange signals from space herald the arrival of beings with sinister intentions.",
    movieInspiration: "They Live / Invasion of the Body Snatchers",
    environment: {
      lighting: "ufo_beams",
      atmosphere: "Small town with eerie green lights and fog",
      primaryColor: "#00FF00", // Bright green
      secondaryColor: "#32CD32"  // Lime green
    },
    enemies: ["alien_infiltrator", "pod_person", "ufo_drone"],
    objectives: [
      "Expose the alien conspiracy",
      "Avoid being replaced",
      "Escape the invasion"
    ],
    unlocked: false
  },
  {
    id: "zombie_outbreak",
    title: "Dawn of the Dead",
    description: "A mysterious virus spreads, turning the living into flesh-hungry undead.",
    movieInspiration: "Dawn of the Dead / Return of the Living Dead",
    environment: {
      lighting: "emergency_lights",
      atmosphere: "Abandoned mall with red emergency lighting",
      primaryColor: "#DC143C", // Crimson red
      secondaryColor: "#8B0000"  // Dark red
    },
    enemies: ["zombie_walker", "zombie_runner", "zombie_hulk"],
    objectives: [
      "Find other survivors",
      "Secure a safe zone",
      "Find the cure"
    ],
    unlocked: false
  }
];

export const useChapter = create<ChapterState>()(
  subscribeWithSelector((set, get) => ({
    chapters: chapterData,
    currentChapter: null,
    completedChapters: [],
    chapterProgress: {},
    
    selectChapter: (chapterId) => {
      const chapter = chapterData.find(c => c.id === chapterId);
      if (chapter && chapter.unlocked) {
        set({ currentChapter: chapter });
      }
    },
    
    completeChapter: (chapterId) => {
      set((state) => {
        const newCompleted = [...state.completedChapters, chapterId];
        const updatedChapters = state.chapters.map(chapter => {
          // Unlock next chapter
          const currentIndex = chapterData.findIndex(c => c.id === chapterId);
          const nextChapter = chapterData[currentIndex + 1];
          
          if (nextChapter && chapter.id === nextChapter.id) {
            return { ...chapter, unlocked: true };
          }
          return chapter;
        });
        
        return {
          completedChapters: newCompleted,
          chapters: updatedChapters
        };
      });
    },

    setCompletedChapters: (completed) => {
      set({ completedChapters: completed });
    },

    setFromSave: (saveData) => {
      const currentChapter = chapterData.find(c => c.id === saveData.currentChapter);
      set({
        currentChapter,
        chapterProgress: saveData.chapterProgress || {},
        completedChapters: saveData.completedChapters || []
      });
    },
    
    reset: () => {
      set({
        chapters: chapterData.map((chapter, index) => ({
          ...chapter,
          unlocked: index === 0 // Only first chapter unlocked
        })),
        currentChapter: null,
        completedChapters: [],
        chapterProgress: {}
      });
    }
  }))
);
