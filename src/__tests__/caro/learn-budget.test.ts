import {
  learnBudgetMs,
  LEARN_TIME_BUDGET_MS,
  MOBILE_LEARN_TIME_BUDGET_MS,
} from 'src/services/caro-machine/learn-budget';
import { describe, expect, it } from 'vitest';

describe('learnBudgetMs', () => {
  it('gives a phone a shorter analysis', () => {
    expect(learnBudgetMs('desktop')).toBe(LEARN_TIME_BUDGET_MS);
    expect(learnBudgetMs('android')).toBe(MOBILE_LEARN_TIME_BUDGET_MS);
    expect(learnBudgetMs('ios')).toBe(MOBILE_LEARN_TIME_BUDGET_MS);
  });
});
