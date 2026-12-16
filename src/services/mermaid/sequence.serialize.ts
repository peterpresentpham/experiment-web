import { TSeqStatement, TSequence } from 'src/types/mermaid.type';

const INDENT = '    ';

function lineOf(statement: TSeqStatement) {
  switch (statement.type) {
    case 'message':
      return `${statement.from}${statement.arrow}${statement.activation ?? ''}${statement.to}: ${statement.text}`;
    case 'note':
      return `Note ${statement.placement} ${statement.ids.join(',')}: ${statement.text}`;
    case 'block':
      return `${statement.kind} ${statement.text}`.trimEnd();
    case 'section':
      return `${statement.keyword} ${statement.text}`.trimEnd();
    case 'end':
      return 'end';
    case 'raw':
      return statement.text;
  }
}

/** Code for a sequence: participants first, in column order, then the steps, indented by block. */
export function serializeSequence(sequence: TSequence) {
  const lines = [...sequence.preamble, 'sequenceDiagram'];
  for (const line of sequence.head) lines.push(INDENT + line);
  if (sequence.autonumber) lines.push(INDENT + 'autonumber');
  for (const { id, label, kind } of sequence.participants) {
    lines.push(`${INDENT}${kind} ${id}${label && label !== id ? ` as ${label}` : ''}`);
  }
  let depth = 1;
  for (const statement of sequence.statements) {
    if (statement.type == 'end' || statement.type == 'section') depth--;
    lines.push(INDENT.repeat(Math.max(depth, 1)) + lineOf(statement));
    if (statement.type == 'block' || statement.type == 'section') depth++;
  }
  return lines.join('\n') + '\n';
}
