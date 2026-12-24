import { useEffect, useRef } from 'react';

const BATCH_SIZE = 10;

export default function useAssetsPreLoader(assets: Array<string>) {
  const imageCache = useRef<Set<HTMLImageElement>>(new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let isStopped = false;
    const preloadImage = (src: string) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
          imageCache.current.add(img);
          resolve(src);
        };
        img.onerror = () => resolve(src);
      });
    };

    async function preloadAll() {
      for (let i = 0; i < assets.length && !isStopped; i += BATCH_SIZE) {
        const batch = assets.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(preloadImage));
      }
    }

    // After the page itself has loaded and there is time to spare: what is on the screen, which
    // loads by itself, goes first.
    let idle = 0;
    const start = () => {
      if (isStopped) return;
      // Safari has no idle callbacks.
      if ('requestIdleCallback' in window)
        idle = window.requestIdleCallback(() => void preloadAll());
      else void preloadAll();
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      isStopped = true;
      window.removeEventListener('load', start);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [assets]);
}
