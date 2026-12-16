/**
 * ProgressTracker のプロパティベーステスト（fast-check）
 *
 * 別途の検証で確かめた性質を、実装そのものに当てて守る。
 *  1. 連続学習日数（暦日で数える。1 回でも学習すれば 1 以上）
 *  2. 習得文字と苦手文字が同時に両方にならない
 *  3. バッジを 2 回付けない・取りこぼさない・消さない
 */

const fc = require('fast-check');
const { ProgressTracker } = require('./progress-tracker.js');

// localStorage モック（progress-tracker.test.js と同じ理由で上書き）
const storageStore = {};
// jsdom 31 以降は localStorage が getter のみなので defineProperty で差し替える
const localStorageMock = {
    getItem: (key) => storageStore[key] ?? null,
    setItem: (key, value) => { storageStore[key] = String(value); },
    removeItem: (key) => { delete storageStore[key]; },
    clear: () => { Object.keys(storageStore).forEach(k => delete storageStore[k]); },
    get length() { return Object.keys(storageStore).length; },
    key: (i) => Object.keys(storageStore)[i] ?? null,
};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: localStorageMock });

let seq = 0;
const newTracker = () => new ProgressTracker({ storageKey: `pbt-progress-${seq++}`, userId: 'pbt' });

// ---------------------------------------------------------------------------
// 1. 連続学習日数
// ---------------------------------------------------------------------------

// 暦日 d 日目（2026-01-01 が 0 日目）の h 時 m 分（ローカル時刻）
const at = (day, h, m) => new Date(2026, 0, 1 + day, h, m, 0, 0);

// 境界の時刻を多めに混ぜる: 0:00、23:59、正午
const timeOfDay = fc.oneof(
    { weight: 3, arbitrary: fc.constantFrom([0, 0], [23, 59], [12, 0], [0, 1], [23, 0]) },
    { weight: 2, arbitrary: fc.tuple(fc.integer({ min: 0, max: 23 }), fc.integer({ min: 0, max: 59 })) },
);

// 学習日の増分: 0（同じ日）、1（翌日）、2 以上（あく）を混ぜる。月末・年またぎも通る
const gap = fc.oneof(
    { weight: 4, arbitrary: fc.constant(1) },
    { weight: 3, arbitrary: fc.constant(0) },
    { weight: 2, arbitrary: fc.constant(2) },
    { weight: 1, arbitrary: fc.integer({ min: 2, max: 60 }) },
);

// 前回学習日からの増分と時刻の列
const sessionPlan = fc.record({
    startDay: fc.integer({ min: 0, max: 400 }),
    steps: fc.array(fc.record({ gap, time: timeOfDay }), { minLength: 1, maxLength: 40 }),
});

const planToDates = ({ startDay, steps }) => {
    let day = startDay;
    return steps.map(({ gap: g, time: [h, m] }, i) => {
        if (i > 0) day += g;
        return { day, date: at(day, h, m) };
    });
};

// 暦日どうしの差だけで数える素朴なモデル
const streakModel = (days) => {
    let last = null;
    let count = 0;
    for (const d of days) {
        if (last === null) count = 1;
        else if (d - last === 1) count = Math.max(count, 1) + 1;
        else if (d - last <= 0) count = Math.max(count, 1);
        else count = 1;
        last = d;
    }
    return count;
};

describe('ProgressTracker PBT: 連続学習日数', () => {
    afterEach(() => { vi.useRealTimers(); });

    // endSession を実際に呼ぶ（最終プレイ日の更新順序まで含めて確かめる）。
    // Date だけ差し替える。Math.random は差し替えない。
    const runSessions = (dates) => {
        const tracker = newTracker();
        const results = [];
        vi.useFakeTimers({ toFake: ['Date'] });
        try {
            for (const date of dates) {
                vi.setSystemTime(date);
                tracker.startSession('3-4', 'hiragana');
                tracker.endSession();
                results.push(tracker.loadProgress().consecutiveDays);
            }
        } finally {
            vi.useRealTimers();
            tracker.destroy();
        }
        return results;
    };

    test('実装は、暦日の差で数える素朴なモデルと一致する（差分テスト）', () => {
        fc.assert(
            fc.property(sessionPlan, (plan) => {
                const sessions = planToDates(plan);
                const actual = runSessions(sessions.map(s => s.date));
                sessions.forEach((_, i) => {
                    expect(actual[i]).toBe(streakModel(sessions.slice(0, i + 1).map(s => s.day)));
                });
            }),
            { numRuns: 150 },
        );
    });

    test('1 回でも学習した後は 1 以上（0 のまま動かない不具合の再発防止）', () => {
        fc.assert(
            fc.property(sessionPlan, (plan) => {
                const actual = runSessions(planToDates(plan).map(s => s.date));
                expect(Math.min(...actual)).toBeGreaterThanOrEqual(1);
            }),
            { numRuns: 100 },
        );
    });

    test('毎日 1 回ずつ k 日続けると連続日数は k（7 日で week-streak、30 日で month-streak）', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 400 }),
                fc.oneof(fc.constantFrom(1, 6, 7, 8, 29, 30, 31), fc.integer({ min: 1, max: 40 })),
                timeOfDay,
                (startDay, k, [h, m]) => {
                    const dates = Array.from({ length: k }, (_, i) => at(startDay + i, h, m));
                    const actual = runSessions(dates);
                    expect(actual[k - 1]).toBe(k);

                    const tracker = newTracker();
                    vi.useFakeTimers({ toFake: ['Date'] });
                    for (const date of dates) {
                        vi.setSystemTime(date);
                        tracker.startSession('3-4', 'hiragana');
                        tracker.endSession();
                    }
                    vi.useRealTimers();
                    const badges = tracker.loadProgress().badges;
                    expect(badges.includes('week-streak')).toBe(k >= 7);
                    expect(badges.includes('month-streak')).toBe(k >= 30);
                    tracker.destroy();
                },
            ),
            { numRuns: 60 },
        );
    });

    test('夜に遊んだ翌朝は増え、朝に遊んだ翌々日の早朝は途切れる（24 時間ではなく暦日）', () => {
        fc.assert(
            fc.property(fc.integer({ min: 0, max: 400 }), (day) => {
                // 23:59 → 翌 0:00（1 分後でも翌日）
                expect(runSessions([at(day, 23, 59), at(day + 1, 0, 0)])).toEqual([1, 2]);
                // 0:00 → 翌々日 0:01（約 48 時間だが 2 日あく）
                expect(runSessions([at(day, 0, 0), at(day + 2, 0, 1)])).toEqual([1, 1]);
                // 0:00 → 同じ日の 23:59（同じ日）
                expect(runSessions([at(day, 0, 0), at(day, 23, 59)])).toEqual([1, 1]);
            }),
            { numRuns: 40 },
        );
    });

    test('以前の不具合で 0 のまま保存されたデータは、次の学習で 1 以上になる', () => {
        fc.assert(
            fc.property(fc.integer({ min: 0, max: 400 }), gap, (day, g) => {
                const tracker = newTracker();
                const progress = tracker.loadProgress();
                progress.consecutiveDays = 0;
                progress.lastPlayed = at(day, 12, 0).toISOString();
                tracker.updateConsecutiveDays(progress, at(day + g, 12, 0));
                tracker.destroy();
                expect(progress.consecutiveDays).toBe(g === 1 ? 2 : 1);
            }),
            { numRuns: 60 },
        );
    });
});

// ---------------------------------------------------------------------------
// 2. 習得と苦手
// ---------------------------------------------------------------------------

// 正解・不正解の連続を混ぜる。8 連続正解 → 9 連続不正解のような境界を通すため、ランの列にする
const attemptRuns = fc.oneof(
    { weight: 2, arbitrary: fc.array(fc.tuple(fc.boolean(), fc.integer({ min: 1, max: 12 })), { maxLength: 8 })
        .map(runs => runs.flatMap(([v, n]) => Array(n).fill(v))) },
    { weight: 1, arbitrary: fc.array(fc.boolean(), { maxLength: 60 }) },
    { weight: 1, arbitrary: fc.constant([...Array(8).fill(true), ...Array(9).fill(false)]) },
    { weight: 1, arbitrary: fc.constant([...Array(10).fill(true), ...Array(20).fill(false), ...Array(30).fill(true)]) },
);

const CHARS = [
    { id: 'あ', type: 'hiragana', romaji: 'a' },
    { id: 'い', type: 'hiragana', romaji: 'i' },
    { id: 'ア', type: 'katakana', romaji: 'a' },
];

describe('ProgressTracker PBT: 習得と苦手', () => {
    test('どの時点でも、習得文字と苦手文字の両方に入る文字はない', () => {
        fc.assert(
            fc.property(
                fc.array(fc.tuple(fc.nat({ max: CHARS.length - 1 }), fc.boolean()), { maxLength: 80 }),
                attemptRuns,
                (mixed, single) => {
                    const tracker = newTracker();
                    tracker.startSession('3-4', 'mixed');
                    const attempts = [...mixed.map(([i, ok]) => [CHARS[i], ok]), ...single.map(ok => [CHARS[0], ok])];
                    for (const [ch, ok] of attempts) {
                        tracker.recordAttempt(ch, ok, 1000);
                        const p = tracker.loadProgress();
                        for (const id of p.masteredCharacters) {
                            expect(p.weakCharacters).not.toContain(id);
                        }
                        expect(new Set(p.masteredCharacters).size).toBe(p.masteredCharacters.length);
                        expect(new Set(p.weakCharacters).size).toBe(p.weakCharacters.length);
                    }
                    tracker.destroy();
                },
            ),
            { numRuns: 150 },
        );
    });

    test('習得レベル 80 以上なら習得（苦手ではない）。苦手の条件（正答率 50% 未満・5 回以上）なら苦手（習得ではない）', () => {
        fc.assert(
            fc.property(attemptRuns, (attempts) => {
                const tracker = newTracker();
                tracker.startSession('3-4', 'hiragana');
                for (const ok of attempts) {
                    tracker.recordAttempt(CHARS[0], ok, 500);
                    const p = tracker.loadProgress();
                    const s = p.characterStats['あ'];
                    const mastered = p.masteredCharacters.includes('あ');
                    const weak = p.weakCharacters.includes('あ');
                    if (s.masteryLevel >= 80) {
                        expect(mastered).toBe(true);
                        expect(weak).toBe(false);
                        // 習得レベル 80 以上なら正答率は 50% 以上（同じ回で両方の条件は成り立たない）
                        expect(s.accuracy).toBeGreaterThanOrEqual(50);
                    }
                    if (s.accuracy < 50 && s.totalAttempts >= 5) {
                        expect(weak).toBe(true);
                        expect(mastered).toBe(false);
                    }
                }
                tracker.destroy();
            }),
            { numRuns: 150 },
        );
    });

    test('習得したあとにまちがいが続くと苦手に移り、習得から外れる（8 連続正解 → 9 回まちがい）', () => {
        const tracker = newTracker();
        tracker.startSession('3-4', 'hiragana');
        for (let i = 0; i < 8; i++) tracker.recordAttempt(CHARS[0], true, 500);
        let p = tracker.loadProgress();
        expect(p.masteredCharacters).toContain('あ');
        for (let i = 0; i < 9; i++) tracker.recordAttempt(CHARS[0], false, 500);
        p = tracker.loadProgress();
        expect(p.characterStats['あ'].accuracy).toBeLessThan(50);
        expect(p.weakCharacters).toContain('あ');
        expect(p.masteredCharacters).not.toContain('あ');
        tracker.destroy();
    });
});

// ---------------------------------------------------------------------------
// 3. バッジ
// ---------------------------------------------------------------------------

const BADGE_IDS = ['first-session', 'first-hiragana', 'hiragana-master', 'week-streak', 'month-streak', 'hour-learner', 'dedicated-learner'];
const HOUR = 60 * 60 * 1000;

const progressArb = fc.record({
    owned: fc.subarray([...BADGE_IDS, 'other-badge'], { }),
    sessions: fc.oneof(fc.constantFrom(0, 1, 2), fc.integer({ min: 0, max: 5 })),
    hiragana: fc.oneof(fc.constantFrom(0, 1, 24, 25, 26), fc.integer({ min: 0, max: 40 })),
    katakana: fc.integer({ min: 0, max: 5 }),
    consecutiveDays: fc.oneof(fc.constantFrom(0, 1, 6, 7, 8, 29, 30, 31), fc.integer({ min: 0, max: 60 })),
    playTime: fc.oneof(
        fc.constantFrom(0, HOUR - 1, HOUR, HOUR + 1, 10 * HOUR - 1, 10 * HOUR, 10 * HOUR + 1),
        fc.integer({ min: 0, max: 12 * HOUR }),
    ),
});

const buildProgress = (c) => {
    const masteredCharacters = [];
    const characterStats = {};
    for (let i = 0; i < c.hiragana; i++) { masteredCharacters.push(`h${i}`); characterStats[`h${i}`] = { type: 'hiragana' }; }
    for (let i = 0; i < c.katakana; i++) { masteredCharacters.push(`k${i}`); characterStats[`k${i}`] = { type: 'katakana' }; }
    return {
        badges: [...c.owned],
        sessions: Array.from({ length: c.sessions }, () => ({})),
        masteredCharacters,
        characterStats,
        consecutiveDays: c.consecutiveDays,
        totalPlayTime: c.playTime,
    };
};

const eligibleBadges = (c) => [
    c.sessions === 1 && 'first-session',
    c.hiragana >= 1 && 'first-hiragana',
    c.hiragana >= 25 && 'hiragana-master',
    c.consecutiveDays >= 7 && 'week-streak',
    c.consecutiveDays >= 30 && 'month-streak',
    c.playTime / HOUR >= 1 && 'hour-learner',
    c.playTime / HOUR >= 10 && 'dedicated-learner',
].filter(Boolean);

describe('ProgressTracker PBT: バッジ', () => {
    const tracker = newTracker();
    afterAll(() => tracker.destroy());

    test('同じバッジを 2 回付けず、条件を満たしたバッジは必ず付き、すでに持つバッジは消えない', () => {
        fc.assert(
            fc.property(progressArb, (c) => {
                const progress = buildProgress(c);
                const before = [...progress.badges];
                const added = tracker.checkAndAwardBadges(progress);

                expect(new Set(progress.badges).size).toBe(progress.badges.length);
                for (const b of eligibleBadges(c)) expect(progress.badges).toContain(b);
                for (const b of before) expect(progress.badges).toContain(b);
                // 新しく付いたのは、条件を満たし、まだ持っていなかったバッジだけ
                expect([...added].sort()).toEqual(eligibleBadges(c).filter(b => !before.includes(b)).sort());
            }),
            { numRuns: 300 },
        );
    });

    test('2 回続けて判定しても、2 回目は何も付かない', () => {
        fc.assert(
            fc.property(progressArb, (c) => {
                const progress = buildProgress(c);
                tracker.checkAndAwardBadges(progress);
                const snapshot = [...progress.badges];
                expect(tracker.checkAndAwardBadges(progress)).toEqual([]);
                expect(progress.badges).toEqual(snapshot);
            }),
            { numRuns: 100 },
        );
    });
});
