import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { CharacterTrope } from "./useCharacter";

export type SanityEvent = 
  | "witness_death" 
  | "find_body" 
  | "monster_encounter" 
  | "jump_scare" 
  | "isolation" 
  | "darkness" 
  | "supernatural_event";

interface SanityState {
  current: number;
  max: number;
  
  // Actions
  initialize: (trope: CharacterTrope) => void;
  loseSanity: (event: SanityEvent, trope: CharacterTrope) => void;
  restoreSanity: (amount: number) => void;
  setSanity: (amount: number) => void;
  reset: () => void;
}

// Sanity loss amounts per event type and trope
const sanityLoss: Record<SanityEvent, Record<CharacterTrope, number>> = {
  witness_death: {
    jock: 15,
    virgin: 25,
    party_girl: 20,
    nerd: 10,
    final_girl: 12
  },
  find_body: {
    jock: 20,
    virgin: 30,
    party_girl: 25,
    nerd: 15,
    final_girl: 18
  },
  monster_encounter: {
    jock: 25,
    virgin: 35,
    party_girl: 30,
    nerd: 20,
    final_girl: 22
  },
  jump_scare: {
    jock: 10,
    virgin: 20,
    party_girl: 15,
    nerd: 8,
    final_girl: 10
  },
  isolation: {
    jock: 5,
    virgin: 15,
    party_girl: 20,
    nerd: 5,
    final_girl: 8
  },
  darkness: {
    jock: 8,
    virgin: 18,
    party_girl: 12,
    nerd: 6,
    final_girl: 10
  },
  supernatural_event: {
    jock: 30,
    virgin: 40,
    party_girl: 35,
    nerd: 15,
    final_girl: 25
  }
};

// Trope-specific reactions to sanity loss
const tropeReactions: Record<CharacterTrope, string[]> = {
  jock: [
    "This can't be real!",
    "I'm not scared of anything!",
    "Let's just fight our way out!",
    "This is so messed up..."
  ],
  virgin: [
    "Oh God, oh God, oh God!",
    "I can't handle this!",
    "Someone please help me!",
    "This is a nightmare!"
  ],
  party_girl: [
    "This is NOT part of the plan!",
    "I need a drink... badly",
    "Why is this happening to me?",
    "I just wanted to have fun!"
  ],
  nerd: [
    "There must be a logical explanation...",
    "According to my calculations...",
    "This defies all known science!",
    "I've read about this phenomenon..."
  ],
  final_girl: [
    "I need to stay calm and think",
    "I can survive this",
    "Focus, focus...",
    "Others are counting on me"
  ]
};

export const useSanity = create<SanityState>()(
  subscribeWithSelector((set, get) => ({
    current: 100,
    max: 100,
    
    initialize: (trope) => {
      // Different tropes start with different sanity levels
      const maxSanity = {
        jock: 100,
        virgin: 80,
        party_girl: 90,
        nerd: 110,
        final_girl: 120
      }[trope];
      
      set({ current: maxSanity, max: maxSanity });
    },
    
    loseSanity: (event, trope) => {
      const loss = sanityLoss[event][trope];
      const reactions = tropeReactions[trope];
      
      set((state) => {
        const newSanity = Math.max(0, state.current - loss);
        
        // Trigger trope-specific reaction
        if (reactions.length > 0) {
          const reaction = reactions[Math.floor(Math.random() * reactions.length)];
          console.log(`${trope} reaction: ${reaction}`);
          
          // You could emit this to a UI component to show dialogue
          window.dispatchEvent(new CustomEvent('character-reaction', {
            detail: { reaction, trope, event }
          }));
        }
        
        return { current: newSanity };
      });
    },
    
    restoreSanity: (amount) => {
      set((state) => ({
        current: Math.min(state.max, state.current + amount)
      }));
    },

    setSanity: (amount) => {
      const { max } = get();
      set({ current: Math.max(0, Math.min(max, amount)) });
    },
    
    reset: () => {
      set({ current: 100, max: 100 });
    }
  }))
);

export { tropeReactions };
