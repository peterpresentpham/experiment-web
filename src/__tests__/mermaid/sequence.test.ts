import {
  addMessage,
  addNote,
  addParticipant,
  addReply,
  addSection,
  blocksInDrawOrder,
  codeText,
  moveParticipant,
  moveStatement,
  moveStatementTo,
  removeParticipant,
  removeStatement,
  setBlockKind,
  typedText,
  wrapInBlock,
} from 'src/services/mermaid/sequence.edit';
import { parseSequence } from 'src/services/mermaid/sequence.parse';
import { serializeSequence } from 'src/services/mermaid/sequence.serialize';
import { TSequence } from 'src/types/mermaid.type';
import { describe, expect, it } from 'vitest';

const CODE = `sequenceDiagram
    autonumber
    actor U as Người dùng
    participant API as API Gateway
    participant L
    U->>API: POST /orders
    API->>+L: Gọi hàm
    alt Thành công
        L-->>API: 201
    else Lỗi
        L--xAPI: 403
    end
    Note over API,L: Role cần quyền
    API-->>-U: Trả kết quả
`;

function parsed(code = CODE): TSequence {
  const result = parseSequence(code);
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.sequence;
}

const code = (sequence: TSequence) => serializeSequence(sequence);

describe('sequence diagram code', () => {
  it('reads columns, steps, notes and blocks', () => {
    const sequence = parsed();
    expect(sequence.autonumber).toBe(true);
    expect(sequence.participants).toEqual([
      { id: 'U', label: 'Người dùng', kind: 'actor' },
      { id: 'API', label: 'API Gateway', kind: 'participant' },
      { id: 'L', label: 'L', kind: 'participant' },
    ]);
    expect(sequence.statements.map((statement) => statement.type)).toEqual([
      'message',
      'message',
      'block',
      'message',
      'section',
      'message',
      'end',
      'note',
      'message',
    ]);
    expect(sequence.statements[1]).toMatchObject({
      from: 'API',
      to: 'L',
      arrow: '->>',
      activation: '+',
    });
    expect(sequence.statements[5]).toMatchObject({ arrow: '--x', from: 'L', to: 'API' });
  });

  it('writes the same code back', () => {
    expect(code(parsed())).toBe(CODE);
  });

  it('declares columns that are only used, in the order they appear', () => {
    const sequence = parsed('sequenceDiagram\n    A->>B: hi\n    B->>C: hey\n');
    expect(sequence.participants.map(({ id }) => id)).toEqual(['A', 'B', 'C']);
    expect(code(sequence)).toContain('participant C\n    A->>B: hi');
  });

  it('leaves to the code what it cannot keep', () => {
    expect(parseSequence('flowchart TD\n  a-->b\n')).toEqual({ ok: false, reason: 'notSequence' });
    expect(
      parseSequence('sequenceDiagram\n  box Aqua VPC\n  participant A\n  end\n')
    ).toMatchObject({
      ok: false,
      reason: 'unsupported',
      line: 2,
    });
    expect(parseSequence('sequenceDiagram\n  loop x\n  A->>B: hi\n')).toMatchObject({ ok: false });
  });

  it('turns typed text into code text and back', () => {
    expect(codeText(' a; b\nc ')).toBe('a#59; b<br/>c');
    expect(typedText('a#59; b<br/>c')).toBe('a; b\nc');
  });
});

describe('editing a sequence diagram', () => {
  it('adds and moves columns', () => {
    const added = addParticipant(parsed(), 'participant', 'DB', 1);
    expect(added.id).toBe('P1');
    expect(added.sequence.participants.map(({ id }) => id)).toEqual(['U', 'P1', 'API', 'L']);
    const moved = moveParticipant(added.sequence, 'U', 3);
    expect(moved.participants.map(({ id }) => id)).toEqual(['P1', 'API', 'L', 'U']);
  });

  it('removes a column with its steps and notes', () => {
    const sequence = removeParticipant(parsed(), 'L');
    expect(sequence.participants.map(({ id }) => id)).toEqual(['U', 'API']);
    expect(code(sequence)).not.toMatch(/(^|[\s>])L[-:]|[>]L:|over API,L/m);
    expect(sequence.statements.filter((statement) => statement.type == 'message')).toHaveLength(2);
  });

  it('adds steps, replies and notes where asked', () => {
    const added = addMessage(parsed(), 'U', 'L', 'Bước mới', 2);
    expect(added.sequence.statements[2]).toMatchObject({
      from: 'U',
      to: 'L',
      arrow: '->>',
      text: 'Bước mới',
    });
    const reply = addReply(added.sequence, 2, 'OK')!;
    expect(reply.sequence.statements[3]).toMatchObject({ from: 'L', to: 'U', arrow: '-->>' });
    const note = addNote(reply.sequence, 3, ['L', 'U'], 'Ghi chú');
    expect(code(note.sequence)).toContain('L-->>U: OK\n    Note over L,U: Ghi chú\n');
  });

  it('moves a step into and out of a block', () => {
    const into = moveStatement(parsed(), 1, 1)!;
    expect(into.sequence.statements[2]).toMatchObject({ type: 'message', text: 'Gọi hàm' });
    expect(code(into.sequence)).toContain('alt Thành công\n        API->>+L: Gọi hàm');
    const out = moveStatementTo(parsed(), 3, 0);
    expect(code(out.sequence)).toMatch(
      /autonumber[\s\S]*participant L\n {4}L-->>API: 201\n {4}U->>API/
    );
  });

  it('wraps a step in a block and adds a branch', () => {
    const wrapped = wrapInBlock(parsed(), 0, 0, 'alt', 'Có quyền');
    expect(code(wrapped.sequence)).toContain(
      'alt Có quyền\n        U->>API: POST /orders\n    end'
    );
    const branched = addSection(wrapped.sequence, 0, 'Không có quyền')!;
    expect(code(branched.sequence)).toContain(
      'U->>API: POST /orders\n    else Không có quyền\n    end'
    );
    expect(addSection(wrapInBlock(parsed(), 0, 0, 'loop', '').sequence, 0, 'x')).toBeNull();
  });

  it('removes a block but keeps its steps', () => {
    const sequence = removeStatement(parsed(), 2);
    expect(code(sequence)).toContain(
      'API->>+L: Gọi hàm\n    L-->>API: 201\n    L--xAPI: 403\n    Note'
    );
  });

  it('changes the kind of a block and the keyword of its branches', () => {
    expect(code(setBlockKind(parsed(), 2, 'par'))).toContain(
      'par Thành công\n        L-->>API: 201\n    and Lỗi'
    );
  });

  it('orders blocks the way Mermaid draws them: by where they end', () => {
    const nested = parsed(
      'sequenceDiagram\n  loop a\n  opt b\n  A->>B: x\n  end\n  end\n  alt c\n  A->>B: y\n  end\n'
    );
    expect(blocksInDrawOrder(nested)).toEqual([1, 0, 5]);
  });
});
