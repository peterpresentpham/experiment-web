import {
  Cat,
  Circle,
  Dog,
  Droplet,
  Flame,
  Heart,
  LucideIcon,
  Moon,
  Star,
  Sun,
  X,
} from 'lucide-react';
import type { TCaroPieceStyle } from 'src/types/caro.type';

/**
 * A piece is a letter, a filled disc or an icon; every kind takes the player's colour, so the
 * win lines, status dots and highlights still match the pieces.
 */
export type TCaroPiece =
  | { kind: 'letter'; letter: string }
  | { kind: 'disc' }
  | { kind: 'icon'; icon: LucideIcon; filled?: boolean };

/** The pieces of player 1 (who moves first) and player 2 in each style, in menu order. */
export const CARO_PIECE_STYLES: Record<TCaroPieceStyle, [TCaroPiece, TCaroPiece]> = {
  classic: [
    { kind: 'letter', letter: 'x' },
    { kind: 'letter', letter: 'o' },
  ],
  lines: [
    { kind: 'icon', icon: X },
    { kind: 'icon', icon: Circle },
  ],
  stones: [{ kind: 'disc' }, { kind: 'disc' }],
  sky: [
    { kind: 'icon', icon: Sun },
    { kind: 'icon', icon: Moon, filled: true },
  ],
  elements: [
    { kind: 'icon', icon: Flame, filled: true },
    { kind: 'icon', icon: Droplet, filled: true },
  ],
  pets: [
    { kind: 'icon', icon: Cat },
    { kind: 'icon', icon: Dog },
  ],
  hearts: [
    { kind: 'icon', icon: Heart, filled: true },
    { kind: 'icon', icon: Star, filled: true },
  ],
};

export const DEFAULT_CARO_PIECE_STYLE: TCaroPieceStyle = 'classic';

export function isCaroPieceStyle(value: unknown): value is TCaroPieceStyle {
  return typeof value == 'string' && value in CARO_PIECE_STYLES;
}
