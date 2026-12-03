// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LocaleProvider } from 'src/i18n/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

// The piece store persists to localStorage, which this Node does not provide to jsdom.
const memory = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => memory.set(key, value),
  removeItem: (key: string) => memory.delete(key),
});
const { CARO_PIECE_STYLES } = await import('src/configs/caroPieces.config');
const { useCaroPiecesStore } = await import('src/states/caro-pieces.state');
const { default: PieceStyleConfig } =
  await import('src/components/AppDialog/CaroConfigDialog/PieceStyleConfig');
const { default: CaroPiece } = await import('src/components/games/CaroPiece');

afterEach(() => {
  cleanup();
  useCaroPiecesStore.setState({ pieceStyle: 'classic' });
});

describe('caro pieces', () => {
  it('gives the two players different pieces in every style', () => {
    for (const [style, [first, second]] of Object.entries(CARO_PIECE_STYLES)) {
      if (style == 'stones') continue; // the same disc, told apart by the player colours
      expect(first, style).not.toEqual(second);
    }
  });

  it('draws the letters, discs and icons in the player colours', () => {
    const { container } = render(
      <>
        <CaroPiece pieceStyle="classic" turn={0} />
        <CaroPiece pieceStyle="stones" turn={1} />
        <CaroPiece pieceStyle="pets" turn={1} />
      </>
    );
    const [letter, disc, icon] = Array.from(container.children);
    expect(letter.textContent).toBe('x');
    expect(letter.getAttribute('class')).toContain('text-player-1');
    expect(disc.getAttribute('class')).toContain('bg-player-2');
    expect(icon.tagName.toLowerCase()).toBe('svg');
    expect(icon.getAttribute('class')).toContain('text-player-2');
  });

  it('switches the style at once and keeps it on this device', () => {
    render(
      <LocaleProvider locale="vi">
        <PieceStyleConfig />
      </LocaleProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Mèo và chó' }));
    expect(useCaroPiecesStore.getState().pieceStyle).toBe('pets');
    expect(screen.getByRole('button', { name: 'Mèo và chó' }).getAttribute('aria-pressed')).toBe(
      'true'
    );
    expect(JSON.parse(memory.get('experiment.caro-pieces')!).state).toEqual({ pieceStyle: 'pets' });
  });

  it('falls back to the classic pieces for a style it does not know', async () => {
    memory.set(
      'experiment.caro-pieces',
      JSON.stringify({ state: { pieceStyle: 'gone' }, version: 1 })
    );
    await useCaroPiecesStore.persist.rehydrate();
    expect(useCaroPiecesStore.getState().pieceStyle).toBe('classic');
  });
});
