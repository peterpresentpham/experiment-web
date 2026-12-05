// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { LocaleProvider, useMessages } from 'src/i18n/client';
import { TLocale } from 'src/i18n/config';
import { lazyMessages, TLazyMessages } from 'src/i18n/lazy';
import { snakeMessages } from 'src/i18n/messages/snake';
import { snakeMessages as clientSnakeMessages } from 'src/i18n/messages/snake/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);

type TText = { hello: string };

function Greeting({ messages }: { messages: TLazyMessages<TText> }) {
  return <p>{useMessages(messages).hello}</p>;
}

const tree = (messages: TLazyMessages<TText>, locale: TLocale) => (
  <LocaleProvider locale={locale}>
    <Suspense fallback={<p>loading</p>}>
      <Greeting messages={messages} />
    </Suspense>
  </LocaleProvider>
);

describe('lazy messages', () => {
  it('requests each locale once', async () => {
    const en = vi.fn(async () => ({ hello: 'Hello' }));
    const messages = lazyMessages<TText>({ en, vi: async () => ({ hello: 'Xin chào' }) });
    expect(messages.load('en')).toBe(messages.load('en'));
    await messages.load('en');
    expect(en).toHaveBeenCalledTimes(1);
  });

  it('suspends until the locale arrives', async () => {
    let arrive: (text: TText) => void = () => {};
    const messages = lazyMessages<TText>({
      en: async () => ({ hello: 'Hello' }),
      vi: () => new Promise<TText>((resolve) => (arrive = resolve)),
    });
    await act(async () => void render(tree(messages, 'vi')));
    expect(screen.getByText('loading')).toBeTruthy();
    await act(async () => arrive({ hello: 'Xin chào' }));
    expect(screen.getByText('Xin chào')).toBeTruthy();
  });

  it('renders arrived messages without suspending', async () => {
    const messages = lazyMessages<TText>({
      en: async () => ({ hello: 'Hello' }),
      vi: async () => ({ hello: 'Xin chào' }),
    });
    await messages.load('en');
    render(tree(messages, 'en'));
    expect(screen.getByText('Hello')).toBeTruthy();
  });

  it('serves the client the same text as the server', async () => {
    expect(await clientSnakeMessages.load('en')).toBe(snakeMessages.en);
    expect(await clientSnakeMessages.load('vi')).toBe(snakeMessages.vi);
  });
});
