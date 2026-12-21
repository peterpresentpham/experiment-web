import { describe, expect, it } from 'vitest';
import {
  findNodeNotes,
  giveNoteId,
  nodeName,
  noteItemsOf,
  setNodeNote,
  shareNote,
  unshareNote,
} from 'src/services/mermaid/node-notes';

describe('node notes', () => {
  it('names a shape by the first line of its label, before an explanation', () => {
    expect(nodeName('IAM user1')).toBe('IAM user1');
    expect(nodeName('Policy8 - trust policy (principal IAM user1)')).toBe('Policy8');
    expect(nodeName('`Policy5 (principal IAM user1)<br/>*resource-based*`')).toBe('Policy5');
    expect(nodeName('`**Role1**`')).toBe('Role1');
  });

  it('finds the note of a shape of one page by name, and the text that mentions it', () => {
    const docs = [
      'Intro about IAM user10 only.',
      '',
      '- IAM user1 has the rights of **Policy1**.',
      '- IAM user3 is blocked by Policy3.1.',
      '',
      '```',
      'IAM user1 inside code',
      '```',
      '',
      '### Notes',
      '',
      '- **IAM user1**: can use',
      '  Resource1',
    ].join('\n');
    expect(findNodeNotes(docs, { name: 'IAM user1' })).toEqual({
      note: 'can use Resource1',
      sharedWith: [],
      mentions: ['IAM user1 has the rights of Policy1.'],
    });
    // "Policy3" is not "Policy3.1", "Policy1" is not "Policy10".
    expect(findNodeNotes(docs, { name: 'Policy3' }).mentions).toEqual([]);
    expect(findNodeNotes(docs, { name: 'Policy1' }).mentions).toHaveLength(1);
  });

  it('tells shapes apart by id: a shared one never takes the note of a name', () => {
    const docs = '- **Policy1** (`shared_policy1`): shared\n- **Policy1**: of this page only\n';
    expect(noteItemsOf(docs).map((item) => item.entries)).toEqual([
      [{ name: 'Policy1', id: 'shared_policy1' }],
      [{ name: 'Policy1' }],
    ]);
    expect(findNodeNotes(docs, { name: 'Renamed', id: 'shared_policy1' }).note).toBe('shared');
    expect(findNodeNotes(docs, { name: 'Policy1' }).note).toBe('of this page only');
    expect(findNodeNotes(docs, { name: 'Policy1', id: 'other_id' }).note).toBe('');
  });

  it('adds a notes section, then items to it, and edits or removes them', () => {
    let docs = setNodeNote('Some text.', { name: 'A' }, 'first', 'Chú thích', ['Notes']);
    expect(docs).toBe('Some text.\n\n### Chú thích\n\n- **A**: first\n');
    docs = setNodeNote(docs, { name: 'B', id: 'shared_b' }, 'second', 'Chú thích');
    expect(docs).toBe(
      'Some text.\n\n### Chú thích\n\n- **A**: first\n- **B** (`shared_b`): second\n'
    );
    // The name is written as the shape now reads.
    docs = setNodeNote(docs, { name: 'B2', id: 'shared_b' }, 'changed', 'Chú thích');
    expect(docs).toContain('- **B2** (`shared_b`): changed');
    docs = setNodeNote(docs, { name: 'A' }, '  ', 'Chú thích');
    expect(docs).toBe('Some text.\n\n### Chú thích\n\n- **B2** (`shared_b`): changed\n');
  });

  it('adds to a notes section written in the other language, before the next heading', () => {
    const docs = '### Notes\n\n- **A**: a\n\n## Next\n';
    expect(setNodeNote(docs, { name: 'B' }, 'b', 'Chú thích', ['Notes'])).toBe(
      '### Notes\n\n- **A**: a\n- **B**: b\n\n## Next\n'
    );
  });

  it('shares one note between shapes, edits it for all and takes a shape out', () => {
    const one = { name: 'Policy1', id: 'shared_policy1' };
    const two = { name: 'Policy2', id: 'shared_policy2' };
    let docs = '### Notes\n\n- **Policy1** (`shared_policy1`): identity-based policy\n';
    docs = shareNote(docs, one, two);
    expect(docs).toBe(
      '### Notes\n\n- **Policy1** (`shared_policy1`), **Policy2** (`shared_policy2`): identity-based policy\n'
    );
    expect(findNodeNotes(docs, two)).toEqual({
      note: 'identity-based policy',
      sharedWith: ['Policy1'],
      mentions: [],
    });
    docs = setNodeNote(docs, two, 'attached to users', 'Notes');
    expect(findNodeNotes(docs, one).note).toBe('attached to users');
    docs = unshareNote(docs, one);
    expect(docs).toBe('### Notes\n\n- **Policy2** (`shared_policy2`): attached to users\n');
    expect(setNodeNote(docs, two, '', 'Notes')).toBe('### Notes\n\n');
  });

  it('gives the note of a shape its id once the shape is shared', () => {
    const docs = '- **IAM user1**, **Policy1** (`shared_policy1`): note\n';
    expect(giveNoteId(docs, 'IAM user1', 'shared_iam_user1')).toBe(
      '- **IAM user1** (`shared_iam_user1`), **Policy1** (`shared_policy1`): note\n'
    );
  });
});
