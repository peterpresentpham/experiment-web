import { useEffect, useState } from 'react';
import { renderMermaid } from 'src/services/mermaid/render';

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
        const svg = await renderMermaid(code, isDark, { groupAreas });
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

  return { ...rendered, error: failure?.code === code ? failure.message : null };
}
