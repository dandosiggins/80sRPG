import { create } from 'zustand';
import { useCharacter } from './useCharacter';
import { useChapter } from './useChapter';
import { useSanity } from './useSanity';

interface SaveGame {
  id: number;
  userId: number;
  saveSlot: number;
  characterName: string;
  characterTrope: string;
  characterAppearance: string;
  currentChapter: string;
  positionX: number;
  positionY: number;
  positionZ: number;
  sanityLevel: number;
  playerLevel: number;
  experience: number;
  inventory: string;
  chapterProgress: string;
  playtimeMinutes: number;
  createdAt: string;
  updatedAt: string;
}

interface SaveGameState {
  saves: SaveGame[];
  isLoading: boolean;
  error: string | null;
  currentUserId: number;
  
  // Actions
  saveGame: (saveSlot: number) => Promise<boolean>;
  loadGame: (saveSlot: number) => Promise<boolean>;
  getAllSaves: () => Promise<void>;
  deleteGame: (saveSlot: number) => Promise<boolean>;
  setCurrentUserId: (userId: number) => void;
}

export const useSaveGame = create<SaveGameState>((set, get) => ({
  saves: [],
  isLoading: false,
  error: null,
  currentUserId: 1, // Default user ID for demo
  
  setCurrentUserId: (userId: number) => set({ currentUserId: userId }),
  
  saveGame: async (saveSlot: number) => {
    set({ isLoading: true, error: null });
    
    try {
      // Get current game state from stores
      const character = useCharacter.getState();
      const chapter = useChapter.getState();
      const sanity = useSanity.getState();
      const { currentUserId } = get();
      
      const gameData = {
        saveSlot,
        characterName: character.character?.name || "Unknown",
        characterTrope: character.character?.trope || "jock",
        characterAppearance: JSON.stringify(character.character?.appearance || {}),
        currentChapter: chapter.currentChapter?.id || "slasher_camp",
        positionX: character.character?.position[0] || 0,
        positionY: character.character?.position[1] || 0,
        positionZ: character.character?.position[2] || 0,
        sanityLevel: sanity.current,
        playerLevel: character.level || 1,
        experience: character.character?.experience || 0,
        inventory: JSON.stringify(character.character?.inventory || []),
        chapterProgress: JSON.stringify({
          ...chapter.chapterProgress,
          completedChapters: chapter.completedChapters
        }),
        playtimeMinutes: Math.floor((Date.now() - character.sessionStartTime) / 60000),
      };
      
      const response = await fetch('/api/save-game', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameData),
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh the saves list
        await get().getAllSaves();
        set({ isLoading: false });
        return true;
      } else {
        set({ isLoading: false, error: result.error });
        return false;
      }
    } catch (error) {
      console.error('Save game error:', error);
      set({ isLoading: false, error: 'Failed to save game' });
      return false;
    }
  },
  
  loadGame: async (saveSlot: number) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`/api/load-game/${saveSlot}`);
      const result = await response.json();
      
      if (result.success) {
        const saveData = result.data;
        
        // Safely parse JSON fields with fallbacks
        let appearance = {};
        let inventory: string[] = [];
        let chapterProgressData: any = {};
        
        try {
          appearance = JSON.parse(saveData.characterAppearance);
        } catch (e) {
          console.warn('Failed to parse character appearance, using default');
        }
        
        try {
          inventory = JSON.parse(saveData.inventory);
        } catch (e) {
          console.warn('Failed to parse inventory, using empty array');
        }
        
        try {
          chapterProgressData = JSON.parse(saveData.chapterProgress);
        } catch (e) {
          console.warn('Failed to parse chapter progress, using default');
        }
        
        // Update all game stores with loaded data
        useCharacter.getState().setFromSave({
          name: saveData.characterName,
          trope: saveData.characterTrope,
          appearance,
          position: [saveData.positionX, saveData.positionY, saveData.positionZ],
          level: saveData.playerLevel,
          experience: saveData.experience,
          inventory,
        });
        
        useChapter.getState().setFromSave({
          currentChapter: saveData.currentChapter,
          chapterProgress: chapterProgressData,
          completedChapters: chapterProgressData.completedChapters || []
        });
        
        // Clamp sanity to valid range (0-100)
        const sanity = Math.max(0, Math.min(100, saveData.sanityLevel));
        useSanity.getState().setSanity(sanity);
        
        set({ isLoading: false });
        return true;
      } else {
        set({ isLoading: false, error: result.error });
        return false;
      }
    } catch (error) {
      console.error('Load game error:', error);
      set({ isLoading: false, error: 'Failed to load game' });
      return false;
    }
  },
  
  getAllSaves: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`/api/saves`);
      const result = await response.json();
      
      if (result.success) {
        set({ saves: result.data, isLoading: false });
      } else {
        set({ isLoading: false, error: result.error });
      }
    } catch (error) {
      console.error('Get saves error:', error);
      set({ isLoading: false, error: 'Failed to fetch saves' });
    }
  },
  
  deleteGame: async (saveSlot: number) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch(`/api/delete-game/${saveSlot}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh the saves list
        await get().getAllSaves();
        set({ isLoading: false });
        return true;
      } else {
        set({ isLoading: false, error: result.error });
        return false;
      }
    } catch (error) {
      console.error('Delete game error:', error);
      set({ isLoading: false, error: 'Failed to delete game' });
      return false;
    }
  },
}));