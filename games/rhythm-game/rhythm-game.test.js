/**
 * リズムゲームのテスト
 * Tests for RhythmGame
 */

const { initRhythmGame } = require('./rhythm-game.js');

describe('initRhythmGame', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'rhythm-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('コンテナが存在する場合、ゲームUIが作成される', () => {
        initRhythmGame();

        expect(container.querySelector('.rhythm-header')).not.toBeNull();
        expect(container.querySelector('.rhythm-buttons-area')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initRhythmGame()).not.toThrow();
    });

    test('4つのカラーボタンが表示される', () => {
        initRhythmGame();

        const btns = container.querySelectorAll('.rhythm-button');
        expect(btns.length).toBe(4);
    });

    test('各ボタンにaria-labelが設定される', () => {
        initRhythmGame();

        const btns = container.querySelectorAll('.rhythm-button');
        const labels = Array.from(btns).map(b => b.getAttribute('aria-label'));
        expect(labels).toContain('あか');
        expect(labels).toContain('あお');
        expect(labels).toContain('みどり');
        expect(labels).toContain('きいろ');
    });

    test('メッセージが表示される', () => {
        initRhythmGame();

        const message = document.getElementById('rhythm-message');
        expect(message).not.toBeNull();
        expect(message.textContent.length).toBeGreaterThan(0);
    });

    test('スコア表示がある', () => {
        initRhythmGame();

        const score = document.getElementById('rhythm-score-display');
        expect(score).not.toBeNull();
        expect(score.textContent).toContain('スコア: 0');
    });

    describe('遊びかた', () => {
        const lit = () => [...container.querySelectorAll('.rhythm-button')].findIndex(b => b.classList.contains('lit'));
        const press = i => container.querySelectorAll('.rhythm-button')[i].click();
        const score = () => document.getElementById('rhythm-score-display').textContent;

        beforeEach(() => vi.useFakeTimers());
        afterEach(() => vi.useRealTimers());

        /** お手本を最後まで見て、光った順番を返す */
        const watch = (count) => {
            const order = [];
            for (let i = 0; i < count; i++) {
                vi.advanceTimersByTime(700);
                order.push(lit());
            }
            vi.advanceTimersByTime(700);
            return order;
        };

        test('「はじめる」を押すまで始まらず、お手本は 1 つから始まる', () => {
            initRhythmGame();
            vi.advanceTimersByTime(5000);
            expect(lit()).toBe(-1);
            document.getElementById('rhythm-start-btn').click();
            const [first] = watch(1);
            press(first);
            expect(score()).toBe('スコア: 1');
            vi.advanceTimersByTime(1000);
            expect(watch(2)[0]).toBe(first);
        });

        test('まちがえると、同じお手本をもう一度見られる', () => {
            initRhythmGame();
            document.getElementById('rhythm-start-btn').click();
            const [first] = watch(1);
            press((first + 1) % 4);
            // 待っている間に押しても数えない
            press(first);
            expect(score()).toBe('スコア: 0');
            vi.advanceTimersByTime(1500);
            expect(watch(1)).toEqual([first]);
        });
    });
});
