/**
 * 学習系ゲームの共通記録のテスト
 * Tests for GameProgress
 */

const fs = require('fs');
const path = require('path');
const { GameProgress, GAME_PROGRESS_STORAGE_KEY } = require('./game-progress.js');
const { ProgressIntegration } = require('../progress-integration/progress-integration.js');

const KEY = GAME_PROGRESS_STORAGE_KEY;

describe('GameProgress', () => {
    let progress;

    beforeEach(() => {
        localStorage.clear();
        progress = new GameProgress({ now: () => new Date('2026-12-03T10:00:00.000Z') });
    });

    afterEach(() => {
        document.body.innerHTML = '';
        delete globalThis.gameProgress;
    });

    describe('recordSession', () => {
        test('正答数・回答数・プレイ回数が localStorage に保存される', () => {
            const stats = progress.recordSession('math-battle', { correct: 3, total: 4 });

            expect(stats).toEqual({ plays: 1, correct: 3, total: 4, lastPlayed: '2026-12-03T10:00:00.000Z' });
            const saved = JSON.parse(localStorage.getItem(KEY));
            expect(saved.version).toBe(1);
            expect(saved.games['math-battle'].plays).toBe(1);
        });

        test('同じゲームを続けて記録すると累積される（別インスタンスでも読み込める）', () => {
            progress.recordSession('clock-game', { correct: 2, total: 5 });
            progress.recordSession('clock-game', { correct: 5, total: 5 });

            const reloaded = new GameProgress();
            expect(reloaded.getStats('clock-game')).toMatchObject({ plays: 2, correct: 7, total: 10 });
            expect(reloaded.getStats('kanji-puzzle')).toBeNull();
        });

        test.each([
            ['gameId が空', '', { correct: 1, total: 1 }],
            ['gameId が文字列でない', 42, { correct: 1, total: 1 }],
            ['gameId に使えない文字', 'a b', { correct: 1, total: 1 }],
            ['result が無い', 'math-battle', undefined],
            ['correct が回答数より多い', 'math-battle', { correct: 3, total: 2 }],
            ['total が 0', 'math-battle', { correct: 0, total: 0 }],
            ['負数', 'math-battle', { correct: -1, total: 2 }],
            ['小数', 'math-battle', { correct: 1.5, total: 2 }],
            ['文字列', 'math-battle', { correct: '1', total: '2' }],
        ])('不正な入力は保存しない: %s', (_name, gameId, result) => {
            expect(progress.recordSession(gameId, result)).toBeNull();
            expect(localStorage.getItem(KEY)).toBeNull();
        });

        test('正答 0 でも回答があれば記録される', () => {
            expect(progress.recordSession('math-battle', { correct: 0, total: 3 })).toMatchObject({ plays: 1, correct: 0, total: 3 });
        });

        test('subscribe したリスナーが呼ばれ、解除できる', () => {
            const listener = vi.fn();
            const unsubscribe = progress.subscribe(listener);
            progress.recordSession('math-battle', { correct: 1, total: 1 });
            expect(listener).toHaveBeenCalledTimes(1);
            expect(listener.mock.calls[0][0]).toBe('math-battle');

            unsubscribe();
            progress.recordSession('math-battle', { correct: 1, total: 1 });
            expect(listener).toHaveBeenCalledTimes(1);
        });
    });

    describe('保存データが壊れている・保存できない場合', () => {
        test.each([
            ['不正な JSON', '{bad'],
            ['null', 'null'],
            ['配列', '[]'],
            ['version 違い', JSON.stringify({ version: 99, games: {} })],
            ['games が配列', JSON.stringify({ version: 1, games: [] })],
        ])('%s は空の記録として扱い、続けて記録できる', (_name, raw) => {
            localStorage.setItem(KEY, raw);
            expect(progress.getAllStats()).toEqual({});
            expect(progress.recordSession('math-battle', { correct: 1, total: 1 })).toMatchObject({ plays: 1 });
        });

        test('形の正しい項目だけを残す（__proto__ などでオブジェクトを汚染しない）', () => {
            localStorage.setItem(KEY, `{
                "version": 1,
                "games": {
                    "math-battle": { "plays": 2, "correct": 5, "total": 6, "lastPlayed": "2026-12-01T00:00:00.000Z" },
                    "clock-game": { "plays": 1, "correct": 9, "total": 3 },
                    "kanji-puzzle": { "plays": "x", "correct": 1, "total": 1 },
                    "bad id": { "plays": 1, "correct": 1, "total": 1 },
                    "__proto__": { "plays": 1, "correct": 1, "total": 1 }
                }
            }`);
            const stats = progress.getAllStats();
            expect(Object.keys(stats).sort()).toEqual(['__proto__', 'math-battle']);
            expect(stats['math-battle'].plays).toBe(2);
            expect(Object.getPrototypeOf(stats)).toBeNull();
            expect(({}).plays).toBeUndefined();
        });

        test('localStorage が使えない（例外）場合はメモリ上で記録する', () => {
            const broken = {
                getItem() { throw new Error('denied'); },
                setItem() { throw new Error('denied'); },
            };
            const p = new GameProgress({ storage: broken });
            expect(() => p.recordSession('math-battle', { correct: 1, total: 2 })).not.toThrow();
            expect(p.getStats('math-battle')).toMatchObject({ plays: 1, correct: 1, total: 2 });
        });
    });

    test('読み込みはできるが書き込みに失敗する場合、メモリ上の結果が最新として読まれ、累積される', () => {
        const data = new Map();
        const readOnly = {
            getItem: (k) => (data.has(k) ? data.get(k) : null),
            setItem() { throw new Error('QuotaExceededError'); },
        };
        const p = new GameProgress({ storage: readOnly });
        p.recordSession('math-battle', { correct: 1, total: 2 });
        expect(p.getStats('math-battle')).toMatchObject({ plays: 1, correct: 1, total: 2 });
        p.recordSession('math-battle', { correct: 2, total: 3 });
        expect(p.getStats('math-battle')).toMatchObject({ plays: 2, correct: 3, total: 5 });
    });

    test('書き込みが復旧したら保存先に書き戻し、メモリ上のデータは使わなくなる', () => {
        const data = new Map();
        let failWrites = true;
        const flaky = {
            getItem: (k) => (data.has(k) ? data.get(k) : null),
            setItem: (k, v) => {
                if (failWrites) throw new Error('QuotaExceededError');
                data.set(k, v);
            },
        };
        const p = new GameProgress({ storage: flaky });
        p.recordSession('math-battle', { correct: 1, total: 1 });
        failWrites = false;
        p.recordSession('math-battle', { correct: 1, total: 1 });
        expect(JSON.parse(data.get(p.storageKey)).games['math-battle'].plays).toBe(2);
        expect(p.getStats('math-battle')).toMatchObject({ plays: 2 });
    });

    describe('createSession', () => {
        const sessions = [];
        afterEach(() => {
            sessions.splice(0).forEach((s) => s.dispose());
        });

        test('flush で貯めた回答を 1 セッションとして記録し、0 件なら何もしない', () => {
            const session = progress.createSession('math-battle');
            sessions.push(session);
            expect(session.flush()).toBeNull();

            session.answer(true);
            session.answer(false);
            session.answer(true);
            expect(session.pending()).toEqual({ correct: 2, total: 3 });
            expect(progress.getStats('math-battle')).toBeNull();

            session.flush();
            expect(progress.getStats('math-battle')).toMatchObject({ plays: 1, correct: 2, total: 3 });
            expect(session.pending()).toEqual({ correct: 0, total: 0 });
        });

        test('flushEvery 件たまると自動で記録される', () => {
            const session = progress.createSession('clock-game', { flushEvery: 3 });
            sessions.push(session);
            session.answer(true);
            session.answer(true);
            expect(progress.getStats('clock-game')).toBeNull();
            session.answer(false);
            expect(progress.getStats('clock-game')).toMatchObject({ plays: 1, correct: 2, total: 3 });
            session.answer(true);
            expect(progress.getStats('clock-game').plays).toBe(1);
        });

        test('ページを離れる（pagehide）ときに途中の回答も記録される', () => {
            const session = progress.createSession('kanji-puzzle', { flushEvery: 5 });
            sessions.push(session);
            session.answer(true);
            window.dispatchEvent(new Event('pagehide'));
            expect(progress.getStats('kanji-puzzle')).toMatchObject({ plays: 1, correct: 1, total: 1 });
        });

        test('dispose すると、ページ離脱時の自動 flush が行われない', () => {
            const session = progress.createSession('kanji-puzzle', { flushEvery: 5 });
            session.answer(true);
            session.dispose();
            window.dispatchEvent(new Event('pagehide'));
            expect(progress.getStats('kanji-puzzle')).toBeNull();
        });
    });

    describe('学習きろくの表示', () => {
        const makeContainer = (ids) => {
            const el = document.createElement('div');
            if (ids) el.dataset.gameIds = ids;
            el.setAttribute('data-game-progress-summary', '');
            document.body.appendChild(el);
            return el;
        };

        test('記録が無いときは案内文を表示する', () => {
            const el = makeContainer();
            progress.renderSummary(el, { gameIds: ['math-battle'] });
            expect(el.querySelector('.game-progress-empty')).not.toBeNull();
            expect(el.querySelector('.game-progress-item')).toBeNull();
        });

        test('対象ゲームごとに回数・正答数・正答率を表示し、未プレイは「まだ」と出す', () => {
            progress.recordSession('math-battle', { correct: 3, total: 4 });
            const el = makeContainer();
            progress.renderSummary(el, { gameIds: ['math-battle', 'multiplication-battle'] });

            const items = el.querySelectorAll('.game-progress-item');
            expect(items).toHaveLength(2);
            expect(items[0].textContent).toContain('算数バトル');
            expect(items[0].textContent).toContain('1かい');
            expect(items[0].textContent).toContain('3/4');
            expect(items[0].textContent).toContain('75%');
            expect(items[1].textContent).toContain('九九バトル');
            expect(items[1].textContent).toContain('まだ あそんでいません');
        });

        test('対象外のゲームの記録は表示しない', () => {
            progress.recordSession('clock-game', { correct: 1, total: 1 });
            const el = makeContainer();
            progress.renderSummary(el, { gameIds: ['math-battle'] });
            expect(el.querySelector('.game-progress-empty')).not.toBeNull();
        });

        test('HTML を含むラベルや ID でもタグとして解釈されない', () => {
            progress.recordSession('x-1', { correct: 1, total: 1 });
            const el = makeContainer();
            progress.renderSummary(el, { gameIds: ['x-1'], labels: { 'x-1': '<img src=x onerror=alert(1)>' } });
            expect(el.querySelector('img')).toBeNull();
            expect(el.textContent).toContain('<img src=x onerror=alert(1)>');
        });

        test('autoMount は data-game-ids を読み、記録のたびに再描画する', () => {
            const el = makeContainer('math-battle, clock-game');
            expect(progress.autoMount(document)).toBe(1);
            expect(el.querySelectorAll('.game-progress-item')).toHaveLength(0);

            progress.recordSession('math-battle', { correct: 2, total: 2 });
            const items = el.querySelectorAll('.game-progress-item');
            expect(items).toHaveLength(2);
            expect(items[0].textContent).toContain('2/2');
        });
    });

    describe('ProgressIntegration.recordSession', () => {
        test('gameProgress があれば記録を委譲する', () => {
            globalThis.gameProgress = progress;
            const integration = new ProgressIntegration();
            const stats = integration.recordSession('math-battle', { correct: 1, total: 2 });
            expect(stats).toMatchObject({ plays: 1, correct: 1, total: 2 });
            expect(progress.getStats('math-battle').plays).toBe(1);
        });

        test('gameProgress が無いときは null を返し、例外にならない', () => {
            const integration = new ProgressIntegration();
            expect(integration.recordSession('math-battle', { correct: 1, total: 1 })).toBeNull();
        });
    });
});

describe('年齢ページへの組み込み', () => {
    const root = path.resolve(__dirname, '../..');
    const pages = {
        'ages-1-2.html': ['quiz', 'color-shape-game'],
        'ages-3-4.html': ['classification-game', 'pattern-game', 'hiragana-learning'],
        'ages-5-6.html': ['hiragana-learning', 'clock-game', 'biology-quiz', 'pattern-game', 'logic-puzzle', 'science-quiz', 'number-bonds'],
        'ages-7-8.html': ['math-battle', 'multiplication-battle', 'kanji-puzzle', 'logic-puzzle', 'science-quiz'],
        'ages-9-10.html': ['multiplication-battle', 'kanji-puzzle'],
        'ages-11-12.html': ['kanji-puzzle'],
    };

    test.each(Object.entries(pages))('%s に学習きろくの表示領域と共通スクリプトがある', (file, gameIds) => {
        const html = fs.readFileSync(path.join(root, file), 'utf8');
        document.body.innerHTML = html;

        const el = document.querySelector('[data-game-progress-summary]');
        expect(el).not.toBeNull();
        expect(el.dataset.gameIds.split(',')).toEqual(gameIds);

        // 共通スクリプトは、記録を呼び出すゲームより先に読み込まれる
        const scriptIndex = html.indexOf('shared/game-progress/game-progress.js');
        expect(scriptIndex).toBeGreaterThan(-1);
        gameIds.forEach((id) => {
            expect(html.indexOf(`games/${id}/${id}.js`)).toBeGreaterThan(scriptIndex);
        });
    });
});
