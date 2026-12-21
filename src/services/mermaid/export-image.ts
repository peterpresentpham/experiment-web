import { svgSize, svgToPng } from './export';
import { renderMermaid } from './render';

/**
 * The diagram as a PNG on white, in the light theme that reads well wherever it is pasted. The
 * size is that of the drawing, in CSS pixels; the picture holds twice as many.
 */
export async function diagramPng(code: string, groupAreas: boolean) {
  const svg = await renderMermaid(code, false, { groupAreas });
  const size = svgSize(svg) ?? { width: 0, height: 0 };
  const blob = await svgToPng(svg, '#ffffff').catch(async () =>
    // The browser refused HTML labels in an image: SVG text, without font sizes.
    svgToPng(await renderMermaid(code, false, { groupAreas, htmlLabels: false }), '#ffffff')
  );
  return { blob, ...size };
}
