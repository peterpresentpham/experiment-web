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
  /** Markdown written about the diagram; missing when there is none. */
  docs?: string;
  /** Depth under the pages before it, as in an outline; missing for a page of its own. */
  level?: TPageLevel;
};

/** 0 for a page of its own, 1 for a page under it, 2 for a page under that one. */
export type TPageLevel = 0 | 1 | 2;

export type TSeqKind = 'participant' | 'actor';

export type TSeqParticipant = {
  id: string;
  /** Text shown in the column head; the id when it has none of its own. */
  label: string;
  kind: TSeqKind;
};

export type TSeqArrow =
  '->>' | '-->>' | '->' | '-->' | '-x' | '--x' | '-)' | '--)' | '<<->>' | '<<-->>';

export type TSeqBlockKind = 'loop' | 'alt' | 'opt' | 'par' | 'critical' | 'break' | 'rect';

export type TSeqStatement =
  | {
      type: 'message';
      from: string;
      to: string;
      arrow: TSeqArrow;
      /** `+` starts an activation on the target, `-` ends one on the source. */
      activation?: '+' | '-';
      text: string;
    }
  | { type: 'note'; placement: 'over' | 'left of' | 'right of'; ids: string[]; text: string }
  | { type: 'block'; kind: TSeqBlockKind; text: string }
  /** `else` of `alt`, `and` of `par`, `option` of `critical`. */
  | { type: 'section'; keyword: 'else' | 'and' | 'option'; text: string }
  | { type: 'end' }
  /** `activate`, `deactivate` and other lines the editor keeps as they are. */
  | { type: 'raw'; text: string };

export type TSequence = {
  /** Front matter, `%%{init}%%` and comments above the diagram, kept verbatim. */
  preamble: string[];
  /** `title` and `accTitle` lines, kept verbatim. */
  head: string[];
  autonumber: boolean;
  participants: TSeqParticipant[];
  statements: TSeqStatement[];
};

export type TSeqParseResult =
  | { ok: true; sequence: TSequence }
  | { ok: false; reason: 'notSequence' }
  | { ok: false; reason: 'unsupported'; line: number; text: string };
