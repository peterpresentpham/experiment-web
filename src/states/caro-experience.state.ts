import {
  mergeExperience,
  rekeyExperience,
  TExperienceEntry,
} from 'src/services/caro-machine/experience';
import { TCaroHellEngines } from 'src/types/caro.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TEntries = Array<[string, TExperienceEntry]>;

interface TCaroExperienceStateType {
  /** The machine's book of lessons from lost games, kept in this browser only. */
  entries: TEntries;
  /** A finished game is being analysed in the background. */
  isLearning: boolean;
  /** Moves of the last analysed game, so a reload does not analyse it twice. */
  lastGame: string;
  /** Loading state of the hell level's engines; null until the level first warms them up. */
  hellEngines: TCaroHellEngines | null;
  /** The machine could not move even after its worker was restarted and the page reloaded. */
  isMachineBroken: boolean;
  fn: {
    /** Saves what was learned from `game` and marks that game as done. */
    finishLearning: (game: string, entries: TEntries) => void;
    setLearning: (isLearning: boolean) => void;
    setHellEngines: (engines: TCaroHellEngines) => void;
    setMachineBroken: (isMachineBroken: boolean) => void;
    clear: () => void;
  };
}

export const useCaroExperienceStore = create<TCaroExperienceStateType>()(
  persist(
    (set, get) => ({
      entries: [],
      isLearning: false,
      lastGame: '',
      hellEngines: null,
      isMachineBroken: false,
      fn: {
        finishLearning: (game, entries) => {
          if (entries.length == 0) return set({ lastGame: game });
          const book = mergeExperience(new Map(get().entries), entries);
          set({ entries: [...book], lastGame: game });
        },
        setLearning: (isLearning) => set({ isLearning }),
        setHellEngines: (hellEngines) => set({ hellEngines }),
        setMachineBroken: (isMachineBroken) => set({ isMachineBroken }),
        clear: () => set({ entries: [], lastGame: '' }),
      },
    }),
    {
      name: 'experiment.caro.experience',
      version: 5,
      // Version 3 starts every player over, as "clear memory" does: lessons from before the
      // blocked-ends rule fix are dropped. Version 4 keys lessons away from the edges by their
      // shape (experience-key.ts). Version 5 drops what the removed hell network had stored.
      migrate: (persisted, version) => {
        if (version < 3) return { entries: [], lastGame: '' };
        const { entries = [], lastGame = '' } = persisted as Partial<
          Pick<TCaroExperienceStateType, 'entries' | 'lastGame'>
        >;
        return { entries: version == 3 ? rekeyExperience(entries) : entries, lastGame };
      },
      partialize: (state) => ({ entries: state.entries, lastGame: state.lastGame }),
    }
  )
);
