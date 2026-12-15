export type TTokenKind =
  'keyword' | 'comment' | 'string' | 'link' | 'label' | 'punctuation' | 'plain';

export type TToken = { kind: TTokenKind; text: string };

/** Colouring only: a light tokenizer that works for every diagram type, not a parser. */
const PATTERNS: ReadonlyArray<[TTokenKind, RegExp]> = [
  ['comment', /^%%.*/],
  ['string', /^"[^"]*"?/],
  ['label', /^\|[^|]*\|/],
  [
    'keyword',
    /^(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|subgraph|end|direction|classDef|class|style|linkStyle|click|participant|actor|title|dateFormat|section|loop|alt|else|opt|par|note|TD|TB|BT|LR|RL)(?![\w-])/,
  ],
  [
    'link',
    /^(?:[<ox]?-{2,}[->ox]?|[<ox]?={2,}[=>ox]?|-\.+-[>ox]?|~{3,}|-{1,2}>{1,2}[+-]?|<\|--|--\|>|\*--|--\*|o\{|\|\{|\}o|\}\||\|\||:::)/,
  ],
  ['punctuation', /^[[\](){}<>:;&]+/],
  // Whole words first, so that a keyword inside a longer word is not coloured.
  ['plain', /^[\p{L}\p{N}_]+/u],
  ['plain', /^[\s\S]/u],
];

export function highlightLine(line: string): TToken[] {
  const tokens: TToken[] = [];
  let rest = line;
  while (rest) {
    const [kind, pattern] = PATTERNS.find(([, expression]) => expression.test(rest))!;
    const text = pattern.exec(rest)![0];
    const last = tokens[tokens.length - 1];
    if (kind == 'plain' && last?.kind == 'plain') last.text += text;
    else tokens.push({ kind, text });
    rest = rest.slice(text.length);
  }
  return tokens;
}
