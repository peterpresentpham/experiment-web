import {
  Blocks,
  BookOpen,
  Cpu,
  Gamepad2,
  Grid3x3,
  LucideIcon,
  Puzzle,
  Workflow,
  Worm,
} from 'lucide-react';

export type TNavId =
  'caro' | 'pikachu' | 'sudoku' | 'snake' | 'blocks' | 'blog' | 'process' | 'mermaid';

// Titles, descriptions and tags live in `commonMessages.nav`, keyed by `id`.
export type TNavItem = {
  id: TNavId;
  group: 'game' | 'tool' | 'reading';
  href: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: Array<TNavItem> = [
  { id: 'caro', group: 'game', href: '/caro', icon: Gamepad2 },
  { id: 'pikachu', group: 'game', href: '/pikachu', icon: Puzzle },
  { id: 'sudoku', group: 'game', href: '/sudoku', icon: Grid3x3 },
  { id: 'snake', group: 'game', href: '/snake', icon: Worm },
  { id: 'blocks', group: 'game', href: '/blocks', icon: Blocks },
  { id: 'process', group: 'tool', href: '/process', icon: Cpu },
  { id: 'mermaid', group: 'tool', href: '/mermaid', icon: Workflow },
  { id: 'blog', group: 'reading', href: '/blog', icon: BookOpen },
];

export const REPO_URL = 'https://github.com/phamhongphuc1999/experiment-web';
export const PORTFOLIO_URL = 'https://peter-present.xyz/';
