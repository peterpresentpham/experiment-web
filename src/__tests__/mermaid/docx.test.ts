import { describe, expect, it } from 'vitest';
import { Packer } from 'docx';
import { inflateRawSync } from 'node:zlib';
import { fitted, toDocx } from 'src/services/mermaid/docx';

/** A 1x1 PNG. */
const PIXEL = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='
  ),
  (char) => char.charCodeAt(0)
);

/** Reads `word/document.xml` out of the file, found through the zip's central directory. */
function documentXml(zip: Buffer) {
  const NAME = 'word/document.xml';
  for (let at = zip.length - 46; at >= 0; at--) {
    if (zip.readUInt32LE(at) != 0x02014b50) continue;
    const nameLength = zip.readUInt16LE(at + 28);
    if (zip.toString('utf8', at + 46, at + 46 + nameLength) != NAME) continue;
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const local = zip.readUInt32LE(at + 42);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const data = zip.subarray(start, start + size);
    return (method == 8 ? inflateRawSync(data) : data).toString('utf8');
  }
  throw new Error(`${NAME} not found`);
}

const xmlOf = async (pages: Parameters<typeof toDocx>[0]) =>
  documentXml(await Packer.toBuffer(toDocx(pages)));

describe('docx export', () => {
  it('shrinks large diagrams to the page, keeping their shape', () => {
    expect(fitted({ width: 300, height: 200 })).toEqual({ width: 300, height: 200 });
    expect(fitted({ width: 1200, height: 400 })).toEqual({ width: 600, height: 200 });
    expect(fitted({ width: 400, height: 1720 })).toEqual({ width: 200, height: 860 });
  });

  it('writes each page with its name, its picture and its docs', async () => {
    const xml = await xmlOf([
      { name: 'IAM', code: 'flowchart TD\n', image: { data: PIXEL, width: 1200, height: 600 } },
      {
        name: 'Second',
        code: 'flowchart TD\n',
        image: { data: PIXEL, width: 10, height: 10 },
        docs: '# Notes\n\nA **bold** and *slanted* [link](https://example.com).\n\n1. one\n2. two\n\n- [x] done\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```\nx = 1\ny = 2\n```',
      },
    ]);
    expect(xml).toContain('IAM');
    expect(xml.match(/<w:drawing>/g)).toHaveLength(2);
    // 600 by 300 pixels, in EMU.
    expect(xml).toContain('cx="5715000" cy="2857500"');
    expect(xml).toContain('w:pageBreakBefore');
    expect(xml).toMatch(/w:val="Heading2"[\s\S]*Notes/);
    expect(xml).toMatch(/<w:b\/>[\s\S]*bold/);
    expect(xml).toMatch(/<w:i\/>[\s\S]*slanted/);
    expect(xml).toContain('w:hyperlink');
    expect(xml).toContain('<w:numPr>');
    expect(xml).toContain('☑ ');
    expect(xml).toContain('<w:tbl>');
    expect(xml).toMatch(/x = 1[\s\S]*<w:br\/>[\s\S]*y = 2/);
  });

  it('writes the code of a diagram that could not be drawn', async () => {
    const xml = await xmlOf([{ name: 'Broken', code: 'flowchart TD\n  a -->' }]);
    expect(xml).not.toContain('<w:drawing>');
    expect(xml).toContain('a --&gt;');
  });
});
