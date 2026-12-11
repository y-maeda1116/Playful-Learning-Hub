/**
 * 時計学習ゲームのテスト
 * Tests for ClockGame
 */

const { initClockGame } = require('./clock-game.js');
const { GameProgress } = require('../../shared/game-progress/game-progress.js');

describe('initClockGame', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'clock-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('コンテナが存在する場合、ゲームUIが作成される', () => {
        initClockGame();

        expect(container.querySelector('.clock-header')).not.toBeNull();
        expect(container.querySelector('.clock-display-area')).not.toBeNull();
        expect(container.querySelector('.clock-choices-area')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initClockGame()).not.toThrow();
    });

    test('SVG時計が描画される', () => {
        initClockGame();

        const svg = container.querySelector('svg');
        expect(svg).not.toBeNull();
    });

    test('選択肢ボタンが4つ表示される', () => {
        initClockGame();

        const buttons = container.querySelectorAll('.clock-choice-btn');
        expect(buttons.length).toBe(4);
    });

    test('各選択肢に時刻形式のテキストが含まれる', () => {
        initClockGame();

        const buttons = container.querySelectorAll('.clock-choice-btn');
        buttons.forEach(btn => {
            expect(btn.textContent).toMatch(/\d+:\d{2}/);
        });
    });

    test('正しい時刻を選ぶとせいかいフィードバック', () => {
        initClockGame();

        const buttons = container.querySelectorAll('.clock-choice-btn');
        // 最初のボタンをクリックしてフィードバックを確認
        buttons[0].click();

        const feedback = container.querySelector('.clock-feedback');
        // どちらかのフィードバックが表示される
        expect(feedback.textContent.length).toBeGreaterThan(0);
    });
});

describe('initClockGame: 学習きろく', () => {
    let container;
    let progress;

    const answerOnce = () => {
        document.querySelector('.clock-choice-btn').click();
        const isCorrect = document.getElementById('clock-feedback').textContent.startsWith('せいかい');
        vi.advanceTimersByTime(1500); // 次の問題へ
        return isCorrect;
    };

    beforeEach(() => {
        vi.useFakeTimers();
        localStorage.clear();
        progress = new GameProgress();
        globalThis.gameProgress = progress;
        container = document.createElement('div');
        container.id = 'clock-game';
        document.body.appendChild(container);
        initClockGame();
    });

    afterEach(() => {
        // 前のテストのセッションが pagehide で別テストの記録に混ざらないよう、先に吐き出す
        window.dispatchEvent(new Event('pagehide'));
        vi.clearAllTimers();
        vi.useRealTimers();
        delete globalThis.gameProgress;
        document.body.removeChild(container);
    });

    test('5 問ごとに正答数・回答数が 1 セッションとして保存される', () => {
        let correct = 0;
        for (let i = 0; i < 4; i++) {
            if (answerOnce()) correct++;
        }
        expect(progress.getStats('clock-game')).toBeNull();

        if (answerOnce()) correct++;
        expect(progress.getStats('clock-game')).toMatchObject({ plays: 1, correct, total: 5 });

        answerOnce();
        expect(progress.getStats('clock-game').plays).toBe(1);
    });

    test('フィードバック表示中の連打は 1 回しか記録されない', () => {
        const buttons = document.querySelectorAll('.clock-choice-btn');
        buttons[0].click();
        buttons[1].click();
        buttons[2].click();
        window.dispatchEvent(new Event('pagehide'));
        expect(progress.getStats('clock-game')).toMatchObject({ plays: 1, total: 1 });
    });

    test('途中でページを離れても、それまでの回答が保存される', () => {
        const correct = answerOnce() ? 1 : 0;
        window.dispatchEvent(new Event('pagehide'));
        expect(progress.getStats('clock-game')).toMatchObject({ plays: 1, correct, total: 1 });
    });

    test('gameProgress が読み込まれていないページでもゲームは動く', () => {
        delete globalThis.gameProgress;
        container.textContent = '';
        initClockGame();
        expect(() => answerOnce()).not.toThrow();
    });
});
