/**
 * 文字習得スタンプのプロパティベーステスト（fast-check）
 *
 * 別途の検証で確かめた性質を、実装そのものに当てて守る。
 *  - 同じ文字に「文字習得」スタンプを 2 回付けない
 *  - 付くべき文字（今日答えた習得文字）には付く
 */

const fc = require('fast-check');
const { HiraganaLearningGame } = require('./hiragana-learning.js');

const NOON = new Date(2026, 5, 15, 12, 0, 0);
const ALL = ['あ', 'い', 'う', 'え', 'お', 'か', 'き'];

describe('HiraganaLearningGame PBT: 文字習得スタンプ', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        const charData = require('../../shared/character-data/character-data.js');
        global.getCharacterSetForAge = charData.getCharacterSetForAge;
        global.basicHiraganaData = charData.basicHiraganaData;
        global.fullHiraganaData = charData.fullHiraganaData;
        global.katakanaData = charData.katakanaData;
        // Date だけ固定する（Math.random・タイマーは差し替えない）
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(NOON);
    });

    afterEach(() => {
        vi.useRealTimers();
        container.remove();
    });

    const charState = fc.record({
        mastered: fc.boolean(),
        // 80 ちょうど・79.99 を混ぜる
        level: fc.oneof(fc.constantFrom(80, 79.99, 100, 0), fc.integer({ min: 0, max: 100 })),
        // 今日の 0:00 / 23:59、昨日の 23:59 は日付の境界
        when: fc.constantFrom('now', 'todayStart', 'todayEnd', 'yesterdayEnd', 'old'),
        stampedBefore: fc.boolean(),
    });

    const whenToIso = {
        now: () => NOON,
        todayStart: () => new Date(2026, 5, 15, 0, 0, 0),
        todayEnd: () => new Date(2026, 5, 15, 23, 59, 59),
        yesterdayEnd: () => new Date(2026, 5, 14, 23, 59, 59),
        old: () => new Date(2026, 0, 1, 12, 0, 0),
    };

    test('何回セッションを終えても同じ文字に 1 回まで。付くべき文字には必ず付く', () => {
        const game = new HiraganaLearningGame('3-4', container, {
            progressTracker: { loadProgress: () => null, saveProgressData: () => {} },
        });
        fc.assert(
            fc.property(
                fc.array(charState, { minLength: ALL.length, maxLength: ALL.length }),
                fc.integer({ min: 1, max: 4 }),
                (states, repeats) => {
                    const progress = { masteredCharacters: [], characterStats: {}, stamps: [] };
                    const expectedNew = [];
                    states.forEach((s, i) => {
                        const id = ALL[i];
                        if (s.mastered) progress.masteredCharacters.push(id);
                        progress.characterStats[id] = {
                            type: 'hiragana',
                            masteryLevel: s.level,
                            lastAttemptDate: whenToIso[s.when]().toISOString(),
                        };
                        if (s.stampedBefore) progress.stamps.push({ id: 'character-mastered', context: { character: id, mode: 'hiragana' } });
                        if (s.mastered && s.level >= 80 && s.when !== 'yesterdayEnd' && s.when !== 'old' && !s.stampedBefore) expectedNew.push(id);
                    });
                    const before = progress.stamps.length;

                    const badgeSystem = {
                        awardStamp: (id, context) => { progress.stamps.push({ id, context }); },
                    };
                    // ゲームの生成は重いので 1 回だけにし、進捗とスタンプ付与だけ差し替える
                    game.progressTracker = { loadProgress: () => progress, saveProgressData: () => {} };
                    game.badgeSystem = badgeSystem;

                    for (let i = 0; i < repeats; i++) game.checkNewCharacterMastery();

                    const stampedChars = progress.stamps
                        .filter(s => s.id === 'character-mastered')
                        .map(s => s.context.character);
                    // 2 回付かない
                    expect(new Set(stampedChars).size).toBe(stampedChars.length);
                    // 新しく付いたのは、付くべき文字だけ（取りこぼさない）
                    const added = progress.stamps.slice(before).map(s => s.context.character);
                    expect([...added].sort()).toEqual([...expectedNew].sort());
                },
            ),
            { numRuns: 200 },
        );
    });
});
