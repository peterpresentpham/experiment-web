import { DEFAULT_CARO_PIECE_STYLE, isCaroPieceStyle } from 'src/configs/caroPieces.config';
import type { TCaroPieceStyle } from 'src/types/caro.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TCaroPiecesState = {
  pieceStyle: TCaroPieceStyle;
  fn: { setPieceStyle: (style: TCaroPieceStyle) => void };
};

/**
 * The piece style of this device. Kept apart from the game's metadata, which an online game
 * shares with the opponent: each player sees the pieces they picked.
 */
export const useCaroPiecesStore = create<TCaroPiecesState>()(
  persist(
    (set) => ({
      pieceStyle: DEFAULT_CARO_PIECE_STYLE,
      fn: { setPieceStyle: (pieceStyle) => set({ pieceStyle }) },
    }),
    {
      name: 'experiment.caro-pieces',
      version: 1,
      partialize: ({ pieceStyle }) => ({ pieceStyle }),
      // A style removed in a later version falls back to the default instead of drawing nothing.
      merge: (persisted, current) => {
        const style = (persisted as Partial<TCaroPiecesState> | undefined)?.pieceStyle;
        return { ...current, pieceStyle: isCaroPieceStyle(style) ? style : current.pieceStyle };
      },
    }
  )
);
