// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { findInDrawing, markFound, searchKey } from 'src/services/mermaid/search';

const SVG = `<svg>
  <g class="cluster" id="frame"><g class="cluster-label"><foreignObject>Another account</foreignObject></g></g>
  <g class="edgeLabel" id="link"><g class="label"><foreignObject>Can use</foreignObject></g></g>
  <g class="node" id="u1"><g class="label"><foreignObject>IAM user1</foreignObject></g></g>
  <g class="node" id="p5"><g class="label"><foreignObject>Policy5 (IAM<br/>user1)</foreignObject></g></g>
  <g class="node" id="vn"><g class="label"><foreignObject>Chính sách Đọc</foreignObject></g></g>
  <text data-group="g1" id="title">Group1</text>
</svg>`;

function drawing() {
  const host = document.createElement('div');
  host.innerHTML = SVG;
  return host.querySelector('svg')!;
}
const idsOf = (query: string) =>
  findInDrawing(drawing(), query).map((item) => item.closest('[id]')!.id);

describe('search in the drawing', () => {
  it('ignores case, spaces and accents', () => {
    expect(idsOf('iam user 1')).toEqual(['u1', 'p5']);
    expect(idsOf('chinh sach doc')).toEqual(['vn']);
    expect(idsOf('Chính')).toEqual(['vn']);
    expect(searchKey('Đ ọ\nc')).toBe('doc');
  });

  it('finds frames, groups and the text on links too', () => {
    expect(idsOf('another')).toEqual(['frame']);
    expect(idsOf('group1')).toEqual(['title']);
    expect(idsOf('can use')).toEqual(['link']);
  });

  it('finds nothing for an empty query', () => {
    expect(idsOf('  ')).toEqual([]);
  });

  it('fades the rest only while something is found', () => {
    const svg = drawing();
    markFound(svg, findInDrawing(svg, 'can use'));
    expect(svg.hasAttribute('data-searching')).toBe(true);
    expect([...svg.querySelectorAll('[data-found]')].map(({ id }) => id)).toEqual(['link']);
    markFound(svg, findInDrawing(svg, 'nothing like it'));
    expect(svg.hasAttribute('data-searching')).toBe(false);
    expect(svg.querySelector('[data-found]')).toBeNull();
  });
});
