/**
 * DifficultyAdjustmentSystem の追加プロパティ（fast-check）
 *
 * 別途の検証で確かめた性質:
 *  - 1 回で動くのは 1 段まで（80% 以上で上がり、50% 未満で下がり、その間は据え置き）
 *  - 正答率が高いほど、次の難易度は低くならない（単調）
 *  - 0〜100 以外は受け付けない
 */

import * as fc from 'fast-check';
import { DifficultyAdjustmentSystem } from '../../src/core/DifficultyAdjustmentSystem';

const LEVELS = ['easy', 'medium', 'hard'] as const;

// モデル: 0 = easy, 1 = medium, 2 = hard
const step = (d: number, acc: number): number =>
  acc >= 80 ? Math.min(d + 1, 2) : acc < 50 ? Math.max(d - 1, 0) : d;

// 境界（80・50 ちょうど、その前後、両端）を多めに混ぜる
const accuracy = fc.oneof(
  { weight: 3, arbitrary: fc.constantFrom(0, 49, 49.999, 50, 50.001, 79, 79.999, 80, 80.001, 100) },
  { weight: 2, arbitrary: fc.integer({ min: 0, max: 100 }) },
  { weight: 1, arbitrary: fc.double({ min: 0, max: 100, noNaN: true }) },
);

// いまの難易度に至る履歴（easy から始まる）
const history = fc.array(accuracy, { maxLength: 6 });

const levelOf = (system: DifficultyAdjustmentSystem, userId: string, prefix: number[]): number => {
  let level = 0;
  for (const a of prefix) level = LEVELS.indexOf(system.adjustDifficulty(userId, a));
  return level;
};

describe('DifficultyAdjustmentSystem - 追加プロパティ', () => {
  it('履歴をたどっても、実装はモデルと一致し、1 回で動くのは 1 段まで', () => {
    fc.assert(
      fc.property(history, (accs) => {
        const system = new DifficultyAdjustmentSystem();
        let model = 0;
        for (const a of accs) {
          const next = LEVELS.indexOf(system.adjustDifficulty('u', a));
          model = step(model, a);
          expect(next).toBe(model);
        }
      }),
      { numRuns: 300 },
    );
  });

  it('正答率が高いほど、次の難易度は低くならない（単調）', () => {
    fc.assert(
      fc.property(history, accuracy, accuracy, (prefix, x, y) => {
        const [a, b] = x <= y ? [x, y] : [y, x];
        const s1 = new DifficultyAdjustmentSystem();
        const s2 = new DifficultyAdjustmentSystem();
        levelOf(s1, 'u', prefix);
        levelOf(s2, 'u', prefix);
        const low = LEVELS.indexOf(s1.adjustDifficulty('u', a));
        const high = LEVELS.indexOf(s2.adjustDifficulty('u', b));
        expect(low).toBeLessThanOrEqual(high);
      }),
      { numRuns: 300 },
    );
  });

  it('0〜100 の外は例外になり、難易度は変わらない', () => {
    const outside = fc.oneof(
      fc.constantFrom(-0.001, -1, 100.001, 101),
      fc.double({ min: -1e6, max: -1e-9, noNaN: true }),
      fc.double({ min: 100.0001, max: 1e6, noNaN: true }),
    );
    fc.assert(
      fc.property(history, outside, (prefix, bad) => {
        const system = new DifficultyAdjustmentSystem();
        const level = levelOf(system, 'u', prefix);
        expect(() => system.adjustDifficulty('u', bad)).toThrow();
        // 例外のあとも、次の調整は変わらず元の難易度から始まる
        expect(LEVELS.indexOf(system.adjustDifficulty('u', 65))).toBe(level);
      }),
      { numRuns: 150 },
    );
  });
});
