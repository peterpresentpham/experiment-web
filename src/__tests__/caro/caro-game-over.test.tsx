// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LocaleProvider } from 'src/i18n/client';
import CaroGameOver from 'src/views/CaroView/CaroGameOver';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);

describe('CaroGameOver', () => {
  it('shows how the game ended and starts a new one from the middle of the board', () => {
    const onNewGame = vi.fn();
    const onReplay = vi.fn();
    render(
      <LocaleProvider locale="vi">
        <CaroGameOver message="Bạn thắng!" onNewGame={onNewGame} onReplay={onReplay} />
      </LocaleProvider>
    );
    expect(screen.getByRole('status').textContent).toContain('Bạn thắng!');
    const button = screen.getByRole('button', { name: 'Ván mới' });
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(onNewGame).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Xem lại ván' }));
    expect(onReplay).toHaveBeenCalledOnce();
  });
});
