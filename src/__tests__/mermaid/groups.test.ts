import { duplicateElement } from 'src/services/mermaid/flowchart.duplicate';
import {
  addGroup,
  groupsOf,
  hasOldRegions,
  isGroup,
  joinGroup,
  migrateRegions,
  withGroups,
  toggleMember,
} from 'src/services/mermaid/flowchart.groups';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import {
  ANCHOR,
  clustersOf,
  groupLayout,
  ROW_FRAME,
  withAnchors,
} from 'src/services/mermaid/groups-layout';
import { levelsOf } from 'src/services/mermaid/groups-svg';
import { borderOf, isTransparent } from 'src/services/mermaid/flowchart.style';
import { pagesOf } from 'src/views/MermaidView/pagesOf';
import { describe, expect, it } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

const IAM = `flowchart TD
    p1["Policy1"]
    p3["Policy3"]
    g1(["Group1"])
    g3(["Group3"])
    u1["IAM user1"]
    u2["IAM user2"]
    u3["IAM user3"]
    p1 --> g1
    p3 --> g3
    g1 -.-|thành viên| u1
    g1 -.-|thành viên| u2
    g3 -.-|thành viên| u2
    g3 -.-|thành viên| u3
    classDef group fill:transparent,stroke-dasharray:6 4
    class g1,g3 group
`;

describe('groups written in plain Mermaid', () => {
  const chart = parse(IAM);

  it('are nodes of class group, with members linked by dotted lines', () => {
    expect(isGroup(chart, 'g1')).toBe(true);
    expect(isGroup(chart, 'u1')).toBe(false);
    expect(groupsOf(chart)).toEqual([
      { id: 'g1', label: 'Group1', members: ['u1', 'u2'] },
      { id: 'g3', label: 'Group3', members: ['u2', 'u3'] },
    ]);
  });

  it('also count `:::group` and ignore solid links', () => {
    const other = parse('flowchart TD\n    g(["G"]):::group\n    g -.- a\n    g --> b\n');
    expect(groupsOf(other)).toEqual([{ id: 'g', label: 'G', members: ['a'] }]);
  });

  it('take members in and out', () => {
    const out = toggleMember(chart, 'g1', 'u2', 'thành viên');
    expect(groupsOf(out)[0].members).toEqual(['u1']);
    const back = toggleMember(out, 'g1', 'u2', 'thành viên');
    expect(groupsOf(back)[0].members).toEqual(['u1', 'u2']);
    expect(joinGroup(chart, 'g1', 'u1', 'thành viên')).toBeNull();
    expect(joinGroup(chart, 'g1', 'g3', 'thành viên')).toBeNull();
    expect(groupsOf(joinGroup(chart, 'g1', 'u3', 'thành viên')!)[0].members).toEqual([
      'u1',
      'u2',
      'u3',
    ]);
  });

  it('keep link styles on their links when a member leaves', () => {
    const styled = parse(`${IAM}    linkStyle 5 stroke:red\n`);
    const out = toggleMember(styled, 'g1', 'u1', 'thành viên');
    expect(out.directives).toContain('linkStyle 4 stroke:red');
  });

  it('take their look from `classDef`, unless their own style says otherwise', () => {
    expect(isTransparent(chart, 'g1')).toBe(true);
    expect(borderOf(chart, 'g1')).toBe('dashed');
    expect(borderOf(chart, 'u1')).toBe('solid');
    const own = parse(`${IAM}    style g3 stroke-dasharray:2 3\n`);
    expect(borderOf(own, 'g3')).toBe('dotted');
  });

  it('take in the copy of a member', () => {
    const copy = duplicateElement(chart, 'u2')!;
    const groups = groupsOf(copy.chart);
    expect(groups.every((group) => group.members.includes(copy.id))).toBe(true);
  });
});

describe('a new group', () => {
  it('is a group node linked to the chosen shapes, in plain Mermaid', () => {
    const chart = parse('flowchart TD\n    u1["IAM user1"]\n    u2["IAM user2"]\n');
    const added = addGroup(chart, ['u1', 'u2', 'missing'], 'Dev', 'thành viên')!;
    const code = serializeFlowchart(added.chart);
    expect(code).toContain(`${added.id}(["Dev"]):::group`);
    expect(code).toContain(`${added.id} -.-|"thành viên"| u1`);
    expect(code).toContain('stroke-dasharray:6 4');
    expect(code).toContain('fill:transparent');
    expect(groupsOf(parse(code))).toEqual([{ id: added.id, label: 'Dev', members: ['u1', 'u2'] }]);
  });

  it('needs at least one shape', () => {
    expect(addGroup(parse('flowchart TD\n    a\n'), ['b'], 'X', 'm')).toBeNull();
  });
});

describe('regions of older versions', () => {
  // The page this editor saved before groups existed.
  const OLD = `%% region n1,n2 from:n6 transparent dashed | Group1
%% region n3,n4 from:n5 transparent dashed | Group2
%% region n2,n3 from:n7 transparent dashed | Group3
flowchart TD
    n5["Policy2"]
    n6["Policy1"]
    n7["Policy3"]
    n8["Policy4"]
    subgraph zones[" "]
        direction TB
        n1["IAM user1"]
        n2["IAM user2"]
        n3["IAM user3"]
        n4["IAM user4"]
    end
    n5 --> n4
    n6 --> n2
    n7 --> n3
    n8 --> n1
    style zones fill:transparent,stroke:transparent
`;

  it('become groups, with links to the region going to the group', () => {
    expect(hasOldRegions(OLD)).toBe(true);
    const code = serializeFlowchart(migrateRegions(parse(OLD), 'thành viên'));
    expect(hasOldRegions(code)).toBe(false);
    expect(code).not.toContain('zones');
    const chart = parse(code);
    const groups = groupsOf(chart);
    expect(groups.map(({ label, members }) => [label, members])).toEqual([
      ['Group1', ['n1', 'n2']],
      ['Group2', ['n3', 'n4']],
      ['Group3', ['n2', 'n3']],
    ]);
    const target = (source: string) =>
      chart.edges.filter((edge) => edge.source == source).map((edge) => edge.target);
    const [g1, g2, g3] = groups.map((group) => group.id);
    expect(target('n6')).toEqual([g1]);
    expect(target('n5')).toEqual([g2]);
    expect(target('n7')).toEqual([g3]);
    expect(target('n8')).toEqual(['n1']);
    const style = chart.directives.find((line) => line.startsWith(`style ${g1} `))!;
    for (const rule of ['fill:transparent', 'stroke:#2563eb', 'stroke-dasharray:6 4']) {
      expect(style).toContain(rule);
    }
  });

  it('leave code without regions alone', () => {
    expect(hasOldRegions(IAM)).toBe(false);
    expect(withGroups(IAM, 'thành viên')).toBe(IAM);
  });

  it('are turned into groups when a page is saved, opened or not', () => {
    const page = pagesOf([{ id: '2', name: 'Cũ', code: OLD }], {
      firstName: 'Trang 1',
      blank: 'flowchart TD\n',
      member: 'thành viên',
    })[0];
    expect(hasOldRegions(page.code)).toBe(false);
    expect(groupsOf(parse(page.code))).toHaveLength(3);
  });
});

describe('levels of group areas', () => {
  const box = (left: number, right: number, top = 0, bottom = 10) => ({ left, right, top, bottom });

  it('differ only where areas overlap', () => {
    expect(levelsOf([box(0, 10), box(5, 15), box(12, 20)])).toEqual([0, 1, 0]);
    expect(levelsOf([box(0, 10), box(0, 10, 20, 30)])).toEqual([0, 0]);
  });
});

describe('the layout behind group areas', () => {
  // Written in an order that splits Group3 apart.
  const chart = parse(`flowchart TD
    p1["Policy1"]
    p3["Policy3"]
    g1(["Group1"]):::group
    g3(["Group3"]):::group
    u3["IAM user3"]
    u1["IAM user1"]
    u2["IAM user2"]
    p1 --> g1
    p3 --> g3
    g1 -.- u1
    g1 -.- u2
    g3 -.- u2
    g3 -.- u3
    linkStyle 1 stroke:red
`);
  const layout = groupLayout(chart)!;

  it('stands the members of each group together, in one unseen row', () => {
    const row = layout.chart.nodes
      .filter((node) => node.subgraph?.startsWith(ROW_FRAME))
      .map((node) => node.id);
    expect([...row].sort()).toEqual(['u1', 'u2', 'u3']);
    for (const group of layout.groups) {
      const at = group.members.map((id) => row.indexOf(id)).sort();
      expect(at[at.length - 1] - at[0]).toBe(at.length - 1);
    }
  });

  it('leaves the group nodes and their dotted links out, and links groups through a member', () => {
    expect(layout.chart.nodes.some((node) => node.id.startsWith('g'))).toBe(false);
    const [g1, g3] = layout.groups;
    const [toG1, toG3] = layout.chart.edges;
    expect(toG1.source).toBe('p1');
    expect(g1.members).toContain(toG1.target);
    expect(toG3.source).toBe('p3');
    expect(g3.members).toContain(toG3.target);
    expect(layout.chart.edges).toHaveLength(2);
    expect(layout.edges).toEqual([
      { index: 0, domId: 'L_p1_g1_0', target: 'g1', source: undefined },
      { index: 1, domId: 'L_p3_g3_0', target: 'g3', source: undefined },
    ]);
    expect(layout.renamed.get(`L_p3_${toG3.target}_0`)).toBe('L_p3_g3_0');
    expect(layout.chart.directives).toContain('linkStyle 1 stroke:red');
  });

  it('keeps groups asked for as nodes', () => {
    const asNode = groupLayout(chart, new Set(['g3']))!;
    expect(asNode.groups.map((group) => group.id)).toEqual(['g1']);
    expect(asNode.chart.nodes.some((node) => node.id == 'g3')).toBe(true);
  });

  it('gives groups without common members rows of their own, so that their areas stay apart', () => {
    const apart = parse(`flowchart TD
    front --> back
    lms
    applicant
    sys(["System"]):::group
    db(["Database"]):::group
    sys -.- front
    sys -.- back
    db -.- lms
    db -.- applicant
`);
    const rowOf = new Map(groupLayout(apart)!.chart.nodes.map((node) => [node.id, node.subgraph]));
    expect(rowOf.get('front')).toBe(rowOf.get('back'));
    expect(rowOf.get('lms')).toBe(rowOf.get('applicant'));
    expect(rowOf.get('front')).not.toBe(rowOf.get('lms'));
  });

  it('ties members of sharing groups together with unseen links, after the links of the code', () => {
    const row = layout.rows.map((blocks) => blocks.flat());
    expect(row).toHaveLength(1);
    expect(row[0]).toHaveLength(3);
    const { edges } = withAnchors(layout);
    expect(edges.slice(0, layout.chart.edges.length)).toEqual(layout.chart.edges);
    const added = edges.slice(layout.chart.edges.length);
    expect(added.map((edge) => edge.target)).toEqual(row[0]);
    expect(added.every((edge) => edge.line == 'invisible')).toBe(true);
    expect(added.every((edge) => edge.source.startsWith(ANCHOR))).toBe(true);
  });

  it('keeps groups together that share members only through another group', () => {
    const group = (id: string, members: string[]) => ({ id, label: id, members });
    const clusters = clustersOf([
      group('g1', ['a', 'b']),
      group('g2', ['c', 'd']),
      group('g3', ['b', 'c']),
      group('g4', ['e']),
    ]);
    expect(new Set(['a', 'b', 'c', 'd'].map((id) => clusters.get(id))).size).toBe(1);
    expect(clusters.get('e')).not.toBe(clusters.get('a'));
  });

  it('keeps every member in the frame it is in', () => {
    const framed = parse(`flowchart TD
    subgraph acc["Account A"]
        u1
        u2
    end
    u3
    g(["G"]):::group
    g -.- u1
    g -.- u2
    g -.- u3
`);
    const rows = groupLayout(framed)!.chart.subgraphs.filter((frame) =>
      frame.id.startsWith(ROW_FRAME)
    );
    expect(rows.map((frame) => frame.parent)).toEqual(['acc', undefined]);
  });
});
