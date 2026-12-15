const PNG_SCALE = 2;

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function svgSize(svg: string) {
  const viewBox = /viewBox="([^"]+)"/
    .exec(svg)?.[1]
    .split(/[\s,]+/)
    .map(Number);
  return viewBox ? { width: viewBox[2], height: viewBox[3] } : null;
}

/** Mermaid sizes its SVG in percent, which an image cannot draw: give it real dimensions. */
export function withFixedSize(svg: string) {
  const size = svgSize(svg);
  if (!size) return svg;
  const root = new DOMParser().parseFromString(svg, 'text/html').querySelector('svg')!;
  root.setAttribute('width', `${size.width}`);
  root.setAttribute('height', `${size.height}`);
  root.style.maxWidth = 'none';
  return new XMLSerializer().serializeToString(root);
}

export async function svgToPng(svg: string, background: string): Promise<Blob> {
  const size = svgSize(svg);
  if (!size) throw new Error('SVG has no viewBox');
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withFixedSize(svg))}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(size.width * PNG_SCALE);
  canvas.height = Math.ceil(size.height * PNG_SCALE);
  const context = canvas.getContext('2d')!;
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Empty canvas'))));
  });
}
