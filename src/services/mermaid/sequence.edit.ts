import {
  TSeqBlockKind,
  TSeqKind,
  TSeqParticipant,
  TSeqStatement,
  TSequence,
} from 'src/types/mermaid.type';

// Edits of a sequence diagram. Each returns a new sequence and leaves the given one alone.

type TMessage = Extract<TSeqStatement, { type: 'message' }>;

/** The section keyword a block takes, if it has sections at all. */
export const SECTION_OF: Partial<Record<TSeqBlockKind, 'else' | 'and' | 'option'>> = {
  alt: 'else',
  par: 'and',
  critical: 'option',
};

function freeId(sequence: TSequence, base: string) {
  const ids = new Set(sequence.participants.map((participant) => participant.id));
  for (let n = 1; ; n++) if (!ids.has(`${base}${n}`)) return `${base}${n}`;
}

export function addParticipant(sequence: TSequence, kind: TSeqKind, label: string, at?: number) {
  const id = freeId(sequence, kind == 'actor' ? 'A' : 'P');
  const participants = [...sequence.participants];
  participants.splice(at ?? participants.length, 0, { id, label, kind });
  return { sequence: { ...sequence, participants }, id };
}

export function updateParticipant(
  sequence: TSequence,
  id: string,
  patch: Partial<Omit<TSeqParticipant, 'id'>>
): TSequence {
  return {
    ...sequence,
    participants: sequence.participants.map((participant) =>
      participant.id == id ? { ...participant, ...patch } : participant
    ),
  };
}

/** Moves a column to `to`, counted among the columns without it. */
export function moveParticipant(sequence: TSequence, id: string, to: number): TSequence {
  const moved = sequence.participants.find((participant) => participant.id == id);
  if (!moved) return sequence;
  const participants = sequence.participants.filter((participant) => participant !== moved);
  participants.splice(Math.max(0, Math.min(to, participants.length)), 0, moved);
  return { ...sequence, participants };
}

/** Removes a column with the steps and notes that touch it. */
export function removeParticipant(sequence: TSequence, id: string): TSequence {
  return {
    ...sequence,
    participants: sequence.participants.filter((participant) => participant.id != id),
    statements: sequence.statements.filter(
      (statement) =>
        !(statement.type == 'message' && (statement.from == id || statement.to == id)) &&
        !(statement.type == 'note' && statement.ids.includes(id)) &&
        !(statement.type == 'raw' && statement.text.split(/\s+/)[1] == id)
    ),
  };
}

function insert(sequence: TSequence, at: number, ...items: TSeqStatement[]): TSequence {
  const statements = [...sequence.statements];
  statements.splice(at, 0, ...items);
  return { ...sequence, statements };
}

/** Adds a step before statement `at`; at the end when `at` is missing. */
export function addMessage(
  sequence: TSequence,
  from: string,
  to: string,
  text: string,
  at = sequence.statements.length
) {
  const message: TMessage = { type: 'message', from, to, arrow: '->>', text };
  return { sequence: insert(sequence, at, message), index: at };
}

export function updateStatement(sequence: TSequence, index: number, patch: object): TSequence {
  return {
    ...sequence,
    statements: sequence.statements.map((statement, i) =>
      i == index ? { ...statement, ...patch } : statement
    ),
  };
}

/** Swaps the ends of a step. */
export function reverseMessage(sequence: TSequence, index: number): TSequence {
  const statement = sequence.statements[index];
  if (statement?.type != 'message') return sequence;
  return updateStatement(sequence, index, { from: statement.to, to: statement.from });
}

/** The reply to a step: from its target back to its source, right after it. */
export function addReply(sequence: TSequence, index: number, text: string) {
  const statement = sequence.statements[index];
  if (statement?.type != 'message') return null;
  const reply: TMessage = {
    type: 'message',
    from: statement.to,
    to: statement.from,
    arrow: '-->>',
    text,
  };
  return { sequence: insert(sequence, index + 1, reply), index: index + 1 };
}

/** Index of the `end` that closes the block starting at `index`. */
export function endOf(sequence: TSequence, index: number) {
  let depth = 0;
  for (let i = index; i < sequence.statements.length; i++) {
    const { type } = sequence.statements[i];
    if (type == 'block') depth++;
    else if (type == 'end' && --depth == 0) return i;
  }
  return sequence.statements.length - 1;
}

/** Index of the block that a section or an `end` at `index` belongs to. */
export function blockOf(sequence: TSequence, index: number) {
  let depth = 0;
  for (let i = index - 1; i >= 0; i--) {
    const { type } = sequence.statements[i];
    if (type == 'end') depth++;
    else if (type == 'block' && depth-- == 0) return i;
  }
  return -1;
}

/**
 * Moves a step or a note one line up or down. Crossing the start or the end of a block takes it
 * into or out of that block, as on paper.
 */
export function moveStatement(sequence: TSequence, index: number, direction: 1 | -1) {
  const other = index + direction;
  if (other < 0 || other >= sequence.statements.length) return null;
  const statements = [...sequence.statements];
  [statements[index], statements[other]] = [statements[other], statements[index]];
  return { sequence: { ...sequence, statements }, index: other };
}

/** Moves statement `index` to stand before statement `before` (counted before the move). */
export function moveStatementTo(sequence: TSequence, index: number, before: number) {
  const statements = [...sequence.statements];
  const [moved] = statements.splice(index, 1);
  const at = before > index ? before - 1 : before;
  statements.splice(at, 0, moved);
  return { sequence: { ...sequence, statements }, index: at };
}

/**
 * Removes a statement. A block goes without its steps: they stay where they were. A section
 * joins the one above it.
 */
export function removeStatement(sequence: TSequence, index: number): TSequence {
  const statement = sequence.statements[index];
  if (!statement) return sequence;
  if (statement.type == 'block') {
    const end = endOf(sequence, index);
    let depth = 0;
    return {
      ...sequence,
      statements: sequence.statements.filter((item, i) => {
        if (i < index || i > end) return true;
        if (i == index || i == end) return false;
        if (item.type == 'block') depth++;
        if (item.type == 'end') depth--;
        // Sections of this block, not of blocks inside it.
        return !(item.type == 'section' && depth == 0);
      }),
    };
  }
  return { ...sequence, statements: sequence.statements.filter((_, i) => i != index) };
}

/** Puts statements `from` to `to` (both included) in a new block. */
export function wrapInBlock(
  sequence: TSequence,
  from: number,
  to: number,
  kind: TSeqBlockKind,
  text: string
) {
  const statements = [...sequence.statements];
  statements.splice(to + 1, 0, { type: 'end' });
  statements.splice(from, 0, { type: 'block', kind, text });
  return { sequence: { ...sequence, statements }, index: from };
}

/** Adds a section at the bottom of the block at `index`, if its kind has sections. */
export function addSection(sequence: TSequence, index: number, text: string) {
  const block = sequence.statements[index];
  const keyword = block?.type == 'block' ? SECTION_OF[block.kind] : undefined;
  if (!keyword) return null;
  const end = endOf(sequence, index);
  return { sequence: insert(sequence, end, { type: 'section', keyword, text }), index: end };
}

/** Changes the kind of a block, and the keyword of its sections to match. */
export function setBlockKind(sequence: TSequence, index: number, kind: TSeqBlockKind) {
  const keyword = SECTION_OF[kind];
  const end = endOf(sequence, index);
  let depth = 0;
  let next = updateStatement(sequence, index, { kind });
  for (let i = index + 1; i < end; i++) {
    const item = next.statements[i];
    if (item.type == 'block') depth++;
    if (item.type == 'end') depth--;
    if (item.type == 'section' && depth == 0) {
      // A kind without sections keeps its sections, written as `else`: Mermaid ignores them less.
      next = updateStatement(next, i, { keyword: keyword ?? 'else' });
    }
  }
  return next;
}

/** Adds a note over the ends of a step, or over a column, right after statement `index`. */
export function addNote(sequence: TSequence, index: number, ids: string[], text: string) {
  const note: TSeqStatement = { type: 'note', placement: 'over', ids: [...new Set(ids)], text };
  return { sequence: insert(sequence, index + 1, note), index: index + 1 };
}

/** Indexes of the statements of one type, in order: the n-th one is the n-th drawn. */
export function indexesOf(sequence: TSequence, type: TSeqStatement['type']) {
  return sequence.statements.flatMap((statement, index) => (statement.type == type ? [index] : []));
}

/** Indexes of the blocks, in the order Mermaid draws them: by where they end. */
export function blocksInDrawOrder(sequence: TSequence) {
  return indexesOf(sequence, 'block')
    .map((index) => ({ index, end: endOf(sequence, index) }))
    .sort((a, b) => a.end - b.end)
    .map(({ index }) => index);
}

/**
 * Text as written in the code to text as typed: lines are `<br/>` and `;`, which ends a statement
 * in a sequence diagram, is the entity `#59;`.
 */
export const typedText = (code: string) => code.replace(/<br\s*\/?>/gi, '\n').replace(/#59;/g, ';');
export const codeText = (typed: string) =>
  typed.trim().replace(/\r?\n/g, '<br/>').replace(/;/g, '#59;');
