export type TFlowDirection = 'TB' | 'BT' | 'LR' | 'RL';

export type TFlowShape =
  | 'rect'
  | 'round'
  | 'stadium'
  | 'subroutine'
  | 'cylinder'
  | 'circle'
  | 'doublecircle'
  | 'asymmetric'
  | 'diamond'
  | 'hexagon'
  | 'leanRight'
  | 'leanLeft'
  | 'trapezoid'
  | 'trapezoidAlt';

export type TFlowLine = 'solid' | 'dotted' | 'thick' | 'invisible';
export type TFlowTip = 'none' | 'arrow' | 'circle' | 'cross';

export type TFlowNode = {
  id: string;
  label: string;
  shape: TFlowShape;
  /** Class given with the `:::name` suffix. */
  className?: string;
  /** Id of the innermost subgraph holding the node. */
  subgraph?: string;
};

export type TFlowEdge = {
  source: string;
  target: string;
  line: TFlowLine;
  /** Tip at the target end. */
  head: TFlowTip;
  /** Tip at the source end. */
  tail: TFlowTip;
  label: string;
  /** Extra rank span written with longer links, 1 for the shortest form. */
  length: number;
};

export type TFlowSubgraph = {
  id: string;
  title: string;
  parent?: string;
  direction?: string;
};

export type TFlowchart = {
  keyword: 'flowchart' | 'graph';
  direction: TFlowDirection;
  /** Front matter, `%%{init}%%` and comments, kept verbatim above the diagram. */
  preamble: string[];
  nodes: TFlowNode[];
  edges: TFlowEdge[];
  subgraphs: TFlowSubgraph[];
  /** `style`, `classDef`, `class`, `linkStyle` and `click` statements, kept verbatim. */
  directives: string[];
};

export type TFlowParseResult =
  | { ok: true; chart: TFlowchart }
  | { ok: false; reason: 'notFlowchart' }
  | { ok: false; reason: 'unsupported'; line: number; text: string };

/** One page of the editor. `null` stands for a default that follows the interface language. */
export type TMermaidTab = {
  id: string;
  name: string | null;
  /** `null` is a page nobody has touched: a blank flowchart. */
  code: string | null;
};
