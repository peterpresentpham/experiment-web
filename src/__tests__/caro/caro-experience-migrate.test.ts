// @vitest-environment jsdom
// The persist middleware only attaches its API when browser storage exists.
import { useCaroExperienceStore } from 'src/states/caro-experience.state';
import { describe, expect, it } from 'vitest';

const migrate = useCaroExperienceStore.persist.getOptions().migrate!;

describe('caro experience migration', () => {
  // As version 4 saved it, with what the removed hell network stored.
  const saved = {
    entries: [['key', { avoid: [1], best: 2 }]],
    lastGame: 'game',
    hellGames: [{ moves: [112] }],
    hellTrainedGames: 3,
    epoch: 1,
  };

  it('starts every older save over', async () => {
    for (const version of [1, 2])
      expect(await migrate(saved, version)).toEqual({ entries: [], lastGame: '' });
  });

  it('keeps the lessons and drops what the network stored', async () => {
    expect(await migrate(saved, 4)).toEqual({ entries: saved.entries, lastGame: 'game' });
  });
});
