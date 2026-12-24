import { useEffect, useState } from 'react';
import { isBlankFlowchart, renderMermaid } from 'src/services/mermaid/render';

const RENDER_DELAY_MS = 200;

type TRendered = {
  svg: string;
  /** The code that `svg` draws. */
  code: string;
};

/** The last good drawing stays while the code is being typed or is temporarily wrong. */
export default function useMermaidSvg(code: string, isDark: boolean, groupAreas = true) {
  const [rendered, setRendered] = useState<TRendered>({ svg: '', code: '' });
  const [failure, setFailure] = useState<{ code: string; message: string } | null>(null);

  useEffect(() => {
    let isStale = false;
    async function render() {
      try {
        // Mermaid and its layout engine are most of what this page downloads: a new page does
        // without them until there is something to draw.
        const svg = isBlankFlowchart(code) ? '' : await renderMermaid(code, isDark, { groupAreas });
        if (isStale) return;
        setRendered({ svg, code });
        setFailure(null);
      } catch (reason) {
        if (isStale) return;
        setFailure({ code, message: reason instanceof Error ? reason.message : String(reason) });
      }
    }
    const timer = setTimeout(() => void render(), RENDER_DELAY_MS);
    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [code, isDark, groupAreas]);

  // The first click or key on a blank page is likely to add a shape: the download starts then, so
  // the shape does not have to wait for all of it.
  useEffect(() => {
    if (!isBlankFlowchart(code)) return;
    const warmUp = () => void renderMermaid(code, isDark).catch(() => {});
    window.addEventListener('pointerdown', warmUp, { once: true });
    window.addEventListener('keydown', warmUp, { once: true });
    return () => {
      window.removeEventListener('pointerdown', warmUp);
      window.removeEventListener('keydown', warmUp);
    };
  }, [code, isDark]);

  return { ...rendered, error: failure?.code === code ? failure.message : null };
}
