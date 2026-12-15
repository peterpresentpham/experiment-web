import {
  TFlowchart,
  TFlowDirection,
  TFlowEdge,
  TFlowNode,
  TFlowParseResult,
  TFlowShape,
  TFlowSubgraph,
} from 'src/types/mermaid.type';
import { lineOfLink, SHAPE_BRACKETS, TAIL_BY_CHAR, TIP_BY_CHAR } from './flowchart.syntax';

// Editing on the diagram rewrites the code from the parsed model, so anything this parser does not fully
// understand must be rejected rather than skipped: skipping would delete it from the user's code.

const NODE_ID = /^[\p{L}\p{N}_]+(?:[.-](?=[\p{L}\p{N}_])[\p{L}\p{N}_]+)*/u;
const LINK = /^([<ox])?(-{2,}[->ox]|={2,}[=>ox]|-\.+-[>ox]?|~{3,})/;
/** Links that carry their label inside, such as `-- yes -->`. */
const TEXT_LINKS = [
  /^([<ox])?--(?![->])(.+?)(-{2,}[->ox])/,
  /^([<ox])?==(?![=>])(.+?)(={2,}[=>ox])/,
  /^([<ox])?-\.(?!-)(.+?)(\.+-[>ox]?)/,
];
const DIRECTIVE = /^(style|classDef|class|linkStyle|click|accTitle|accDescr)\b(?!.*\{\s*$)/;
const RESERVED_WORDS = new Set(['end', 'subgraph', 'graph', 'flowchart']);

class Unsupported extends Error {}

function decodeLabel(raw: string) {
  return raw.replace(/<br\s*\/?>/gi, '\n').replace(/#quot;/g, '"');
}

/** Splits `a; b` into statements, ignoring separators inside quotes, brackets and labels. */
function splitStatements(line: string) {
  const parts: string[] = [];
  let depth = 0;
  let quoted = false;
  let piped = false;
  let current = '';
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (char == '"') quoted = !quoted;
    else if (!quoted) {
      if (char == '|') piped = !piped;
      else if ('[({'.includes(char)) depth++;
      else if ('])}'.includes(char)) depth--;
      // `#quot;` and other entity codes end with a semicolon that is part of the label.
      else if (char == ';' && depth <= 0 && !piped && !/#\w+$/.test(current)) {
        parts.push(current);
        current = '';
        continue;
      }
    }
    current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

type TShapeMatch = { label: string; shape: TFlowShape; rest: string };

function readShape(text: string): TShapeMatch | null {
  const openers = SHAPE_BRACKETS.filter(([open]) => text.startsWith(open));
  if (openers.length == 0) return null;
  const open = openers[0][0];
  const candidates = openers.filter((bracket) => bracket[0] == open);
  const body = text.slice(open.length);
  const quoted = /^\s*"([^"]*)"\s*/.exec(body);
  let best: { end: number; close: string; shape: TFlowShape } | null = null;
  for (const [, close, shape] of candidates) {
    const from = quoted ? quoted[0].length : 0;
    const end = body.indexOf(close, from);
    if (end < 0 || (quoted && end != from)) continue;
    if (!best || end < best.end) best = { end, close, shape };
  }
  if (!best) throw new Unsupported();
  const label = quoted ? quoted[1] : body.slice(0, best.end).trim();
  if (!quoted && /["[\](){}|]/.test(label)) throw new Unsupported();
  return {
    label: decodeLabel(label),
    shape: best.shape,
    rest: body.slice(best.end + best.close.length),
  };
}

type TLinkMatch = Pick<TFlowEdge, 'line' | 'head' | 'tail' | 'label' | 'length'> & {
  rest: string;
};

function describeLink(tailChar: string | undefined, body: string) {
  const line = lineOfLink(body);
  const head = TIP_BY_CHAR[body[body.length - 1]] ?? 'none';
  let length: number;
  if (line == 'invisible') length = body.length - 2;
  else if (line == 'dotted') length = body.split('.').length - 1;
  else length = body.length - 2;
  return { line, head, tail: tailChar ? TAIL_BY_CHAR[tailChar] : ('none' as const), length };
}

function readLink(text: string): TLinkMatch | null {
  const plain = LINK.exec(text);
  if (plain) {
    let rest = text.slice(plain[0].length).trimStart();
    let label = '';
    const piped = /^\|\s*(?:"([^"]*)"|([^|"]*))\s*\|/.exec(rest);
    if (piped) {
      label = decodeLabel(piped[1] ?? piped[2].trim());
      rest = rest.slice(piped[0].length);
    }
    return { ...describeLink(plain[1], plain[2]), label, rest };
  }
  for (const pattern of TEXT_LINKS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const [whole, tail, inner, end] = match;
    // A dotted link split around its label lost its opening `-`.
    const body = end.startsWith('.') ? `-${end}` : end;
    const label = decodeLabel(inner.trim().replace(/^"(.*)"$/, '$1'));
    return { ...describeLink(tail, body), label, rest: text.slice(whole.length) };
  }
  return null;
}

function createBuilder() {
  const nodes = new Map<string, TFlowNode>();
  const edges: TFlowEdge[] = [];
  const subgraphs: TFlowSubgraph[] = [];
  const open: TFlowSubgraph[] = [];

  /** Reads one node reference and returns its id and the unread text. */
  function readNode(text: string) {
    const match = NODE_ID.exec(text);
    if (!match || RESERVED_WORDS.has(match[0])) throw new Unsupported();
    const id = match[0];
    let rest = text.slice(id.length);
    const node = nodes.get(id) ?? { id, label: id, shape: 'rect' as const };
    nodes.set(id, node);
    const shape = readShape(rest);
    if (shape) {
      node.label = shape.label;
      node.shape = shape.shape;
      rest = shape.rest;
    }
    const className = /^:::([\w-]+)/.exec(rest);
    if (className) {
      node.className = className[1];
      rest = rest.slice(className[0].length);
    }
    const current = open[open.length - 1];
    if (current && !node.subgraph) node.subgraph = current.id;
    return { id, rest: rest.trimStart() };
  }

  /** `a & b & c` */
  function readGroup(text: string) {
    const ids: string[] = [];
    let node = readNode(text);
    ids.push(node.id);
    while (node.rest.startsWith('&')) {
      node = readNode(node.rest.slice(1).trimStart());
      ids.push(node.id);
    }
    return { ids, rest: node.rest };
  }

  function readChain(statement: string) {
    let group = readGroup(statement);
    while (group.rest) {
      const link = readLink(group.rest);
      if (!link) throw new Unsupported();
      const next = readGroup(link.rest.trimStart());
      const { line, head, tail, label, length } = link;
      for (const source of group.ids) {
        for (const target of next.ids) {
          edges.push({ source, target, line, head, tail, label, length });
        }
      }
      group = next;
    }
  }

  function openSubgraph(spec: string) {
    const titled = /^([\p{L}\p{N}_-]+)\s*\[\s*(?:"([^"]*)"|([^\]"]*))\s*\]$/u.exec(spec);
    const bare = /^[\p{L}\p{N}_-]+$/u.test(spec) ? spec : null;
    const generated = `sg${subgraphs.length + 1}`;
    const id = titled ? titled[1] : (bare ?? generated);
    const title = titled
      ? decodeLabel(titled[2] ?? titled[3].trim())
      : decodeLabel(spec.replace(/^"(.*)"$/, '$1'));
    if (!spec || subgraphs.some((item) => item.id == id)) throw new Unsupported();
    const subgraph: TFlowSubgraph = { id, title, parent: open[open.length - 1]?.id };
    subgraphs.push(subgraph);
    open.push(subgraph);
  }

  return { nodes, edges, subgraphs, open, readChain, openSubgraph };
}

export function parseFlowchart(code: string): TFlowParseResult {
  const lines = code.split(/\r?\n/);
  const builder = createBuilder();
  const preamble: string[] = [];
  const directives: string[] = [];
  let header: { keyword: TFlowchart['keyword']; direction: TFlowDirection } | null = null;
  let inFrontMatter = false;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();
    if (inFrontMatter || (line == '---' && !header)) {
      preamble.push(lines[index]);
      if (line == '---') inFrontMatter = !inFrontMatter;
      continue;
    }
    if (!line) continue;
    if (line.startsWith('%%')) {
      // A directive spread over several lines would be torn apart when the code is rewritten.
      if (line.startsWith('%%{') && !line.endsWith('}%%')) {
        return { ok: false, reason: 'unsupported', line: index + 1, text: line };
      }
      preamble.push(line);
      continue;
    }

    try {
      for (const statement of splitStatements(line)) {
        if (!header) {
          const match = /^(flowchart|graph)(?:\s+(TB|TD|BT|LR|RL))?$/.exec(statement);
          if (!match) {
            if (/^(flowchart|graph)\b/.test(statement)) throw new Unsupported();
            return { ok: false, reason: 'notFlowchart' };
          }
          const direction = match[2] == 'TD' ? 'TB' : ((match[2] as TFlowDirection) ?? 'TB');
          header = { keyword: match[1] as TFlowchart['keyword'], direction };
        } else if (/^subgraph\b/.test(statement)) {
          builder.openSubgraph(statement.slice('subgraph'.length).trim());
        } else if (statement == 'end') {
          if (!builder.open.pop()) throw new Unsupported();
        } else if (/^direction\s+(TB|TD|BT|LR|RL)$/.test(statement)) {
          const current = builder.open[builder.open.length - 1];
          if (!current) throw new Unsupported();
          current.direction = statement.split(/\s+/)[1];
        } else if (DIRECTIVE.test(statement)) {
          directives.push(statement);
        } else {
          builder.readChain(statement);
        }
      }
    } catch (error) {
      if (!(error instanceof Unsupported)) throw error;
      return { ok: false, reason: 'unsupported', line: index + 1, text: line };
    }
  }

  if (!header) return { ok: false, reason: 'notFlowchart' };
  // A link may point at a subgraph, which reads like a node until its `subgraph` line is known.
  // A node that carries its own shape or class under that id is a real clash.
  let clash: string | undefined;
  for (const { id } of builder.subgraphs) {
    const node = builder.nodes.get(id);
    if (!node) continue;
    if (node.shape == 'rect' && node.label == id && !node.className) builder.nodes.delete(id);
    else clash = id;
  }
  if (builder.open.length > 0 || clash) {
    const index = clash ? lines.findIndex((line) => line.includes(clash)) : lines.length - 1;
    return { ok: false, reason: 'unsupported', line: index + 1, text: lines[index].trim() };
  }

  return {
    ok: true,
    chart: {
      ...header,
      preamble,
      nodes: [...builder.nodes.values()],
      edges: builder.edges,
      subgraphs: builder.subgraphs,
      directives,
    },
  };
}
