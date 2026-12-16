import {
  TSeqArrow,
  TSeqBlockKind,
  TSeqParseResult,
  TSeqParticipant,
  TSeqStatement,
  TSequence,
} from 'src/types/mermaid.type';

// Reads the sequence diagrams the editor can change. A line it does not understand makes the
// whole diagram code-only, so an edit never drops something the author wrote.

// Longest first: `-->>` must not be read as `-->` followed by `>`.
export const SEQ_ARROWS: TSeqArrow[] = [
  '<<-->>',
  '<<->>',
  '-->>',
  '->>',
  '--x',
  '-x',
  '--)',
  '-)',
  '-->',
  '->',
];
const ARROW = SEQ_ARROWS.map((arrow) => arrow.replace(/[()]/g, '\\$&')).join('|');
const MESSAGE = new RegExp(
  `^([^\\s:<>+-][^:<>]*?)\\s*(${ARROW})\\s*([+-]?)\\s*([^\\s:<>+-][^:<>]*?)\\s*:(.*)$`
);
const PARTICIPANT = /^(participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/;
const NOTE = /^note\s+(over|left of|right of)\s+([^:]+?)\s*:(.*)$/i;
const BLOCK = /^(loop|alt|opt|par|critical|break|rect)\b\s*(.*)$/;
const SECTION = /^(else|and|option)\b\s*(.*)$/;
const RAW = /^(activate|deactivate)\s+\S+$/;
const HEAD = /^(title|accTitle|accDescr)\b/;

export function parseSequence(code: string): TSeqParseResult {
  const lines = code.split('\n');
  const preamble: string[] = [];
  let index = 0;
  let isFrontMatter = false;
  for (; index < lines.length; index++) {
    const line = lines[index].trim();
    if (line == '---') isFrontMatter = !isFrontMatter;
    else if (!isFrontMatter && line && !line.startsWith('%%')) break;
    preamble.push(lines[index]);
  }
  if (lines[index]?.trim() != 'sequenceDiagram') return { ok: false, reason: 'notSequence' };

  const sequence: TSequence = {
    preamble,
    head: [],
    autonumber: false,
    participants: [],
    statements: [],
  };
  const known = new Map<string, TSeqParticipant>();
  const declare = (id: string) => {
    if (!known.has(id)) {
      const participant: TSeqParticipant = { id, label: id, kind: 'participant' };
      known.set(id, participant);
      sequence.participants.push(participant);
    }
  };
  let depth = 0;

  for (index++; index < lines.length; index++) {
    const line = lines[index].trim();
    if (!line || line.startsWith('%%')) continue;
    const unsupported = {
      ok: false as const,
      reason: 'unsupported' as const,
      line: index + 1,
      text: line,
    };
    let match: RegExpExecArray | null;
    if (line == 'autonumber') sequence.autonumber = true;
    else if (HEAD.test(line)) sequence.head.push(line);
    else if ((match = PARTICIPANT.exec(line))) {
      const [, kind, id, label] = match;
      // A participant declared after it was used would move: the editor cannot keep that.
      if (known.has(id)) return unsupported;
      const participant: TSeqParticipant = {
        id,
        label: label?.trim() || id,
        kind: kind as TSeqParticipant['kind'],
      };
      known.set(id, participant);
      sequence.participants.push(participant);
    } else if ((match = MESSAGE.exec(line))) {
      const [, from, arrow, activation, to, text] = match;
      declare(from);
      declare(to);
      const message: TSeqStatement = {
        type: 'message',
        from,
        to,
        arrow: arrow as TSeqArrow,
        text: text.trim(),
      };
      if (activation) message.activation = activation as '+' | '-';
      sequence.statements.push(message);
    } else if ((match = NOTE.exec(line))) {
      const ids = match[2].split(',').map((id) => id.trim());
      if (ids.length > 2 || ids.some((id) => !id)) return unsupported;
      ids.forEach(declare);
      sequence.statements.push({
        type: 'note',
        placement: match[1].toLowerCase() as 'over' | 'left of' | 'right of',
        ids,
        text: match[3].trim(),
      });
    } else if ((match = BLOCK.exec(line))) {
      depth++;
      sequence.statements.push({
        type: 'block',
        kind: match[1] as TSeqBlockKind,
        text: match[2].trim(),
      });
    } else if ((match = SECTION.exec(line)) && depth > 0) {
      sequence.statements.push({
        type: 'section',
        keyword: match[1] as 'else' | 'and' | 'option',
        text: match[2].trim(),
      });
    } else if (line == 'end' && depth > 0) {
      depth--;
      sequence.statements.push({ type: 'end' });
    } else if (RAW.test(line)) {
      sequence.statements.push({ type: 'raw', text: line });
    } else return unsupported;
  }
  if (depth != 0) return { ok: false, reason: 'unsupported', line: lines.length, text: 'end' };
  return { ok: true, sequence };
}
