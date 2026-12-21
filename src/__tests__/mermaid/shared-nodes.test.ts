import { describe, expect, it } from 'vitest';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import {
  addComponent,
  componentsOf,
  isSharedId,
  otherPlaces,
  sharedElsewhere,
  renameNode,
  sharedIdFor,
} from 'src/services/mermaid/shared-nodes';
import { TFlowchart } from 'src/types/mermaid.type';

const first = [
  'flowchart TD',
  '  u1[IAM user1] --> shared_policy1[(Policy1 - identity)]',
  '  g1[Members]:::group',
  '  classDef user fill:#fef9c3,stroke:#ca8a04',
  '  class u1 user',
  '  style shared_policy1 fill:#dcfce7',
].join('\n');
// The same id on another page is another shape, unless it is a shared id.
const second = 'flowchart LR\n  u1[IAM user1] --> shared_policy1[Policy1 renamed]\n  APP[Gateway]';

function chartOf(code: string): TFlowchart {
  const parsed = parseFlowchart(code);
  if (!parsed.ok) throw new Error('not parsed');
  return parsed.chart;
}

describe('shared components', () => {
  const tabs = [
    { id: '1', code: first },
    { id: '2', code: second },
    { id: '3', code: null },
  ];
  const components = componentsOf(tabs);

  it('tells ids of one page from shared ids', () => {
    expect(['n1', 'APP', 'teencare_core', 'shared_'].map(isSharedId)).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(['shared_policy1', 'shared_iam_user1'].map(isSharedId)).toEqual([true, true]);
  });

  it('matches shapes by shared id only, groups left out', () => {
    expect(components.map((item) => [item.id, item.isShared, item.places.length])).toEqual([
      ['u1', false, 1],
      ['shared_policy1', true, 2],
      ['u1', false, 1],
      ['APP', false, 1],
    ]);
    expect(otherPlaces(components, 'shared_policy1', '2')).toEqual([
      { tabId: '1', nodeId: 'shared_policy1' },
    ]);
    expect(otherPlaces(components, 'u1', '2')).toEqual([]);
    expect(sharedElsewhere(components, '3').map((item) => item.id)).toEqual(['shared_policy1']);
    expect(sharedElsewhere(components, '1')).toEqual([]);
  });

  it('makes a readable shared id used by no page', () => {
    expect(sharedIdFor('IAM user1', tabs)).toBe('shared_iam_user1');
    expect(sharedIdFor('Policy1', tabs)).toBe('shared_policy1_2');
    expect(sharedIdFor('Đăng ký học', tabs)).toBe('shared_dang_ky_hoc');
    expect(sharedIdFor('***', tabs)).toBe('shared_node');
  });

  it('renames a node in its links and statements', () => {
    const code = serializeFlowchart(renameNode(chartOf(first), 'u1', 'iam_user1'));
    expect(code).toContain('iam_user1["IAM user1"]');
    expect(code).toContain('iam_user1 --> shared_policy1');
    expect(code).toContain('class iam_user1 user');
  });

  it('adds a shared component with its id and style, or points at it when already there', () => {
    const shared = components[1];
    const empty = chartOf('flowchart TD\n  a[Start]');
    const added = addComponent(empty, shared, 'a');
    expect(added).toMatchObject({ id: 'shared_policy1', isNew: true });
    const code = serializeFlowchart(added.chart);
    expect(code).toContain('shared_policy1[("Policy1 - identity")]');
    expect(code).toContain('style shared_policy1 fill:#dcfce7');
    expect(addComponent(chartOf(second), shared)).toMatchObject({
      id: 'shared_policy1',
      isNew: false,
    });
    // A shape of one page is copied with an id of this page and its class style written out.
    const copy = addComponent(chartOf(second), components[0]);
    expect(copy.id).not.toBe('u1');
    expect(serializeFlowchart(copy.chart)).toContain(
      `style ${copy.id} fill:#fef9c3,stroke:#ca8a04`
    );
  });
});
