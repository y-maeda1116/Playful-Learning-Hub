/**
 * 九九バトルゲームのテスト
 * Tests for MultiplicationBattle
 */

const { initMultiplicationBattle } = require('./multiplication-battle.js');
const { GameProgress } = require('../../shared/game-progress/game-progress.js');

describe('initMultiplicationBattle', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'multiplication-battle-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('コンテナが存在する場合、ゲームUIが作成される', () => {
        initMultiplicationBattle();

        expect(container.querySelector('#kuku-battle-screen')).not.toBeNull();
        expect(container.querySelector('#kuku-monster-area')).not.toBeNull();
        expect(container.querySelector('#kuku-player-area')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initMultiplicationBattle()).not.toThrow();
    });

    test('モンスターが表示される', () => {
        initMultiplicationBattle();

        const emoji = document.getElementById('kuku-monster-emoji');
        expect(emoji).not.toBeNull();
        expect(emoji.textContent.length).toBeGreaterThan(0);
    });

    test('問題文が表示される', () => {
        initMultiplicationBattle();

        const problem = document.getElementById('kuku-problem-text');
        expect(problem).not.toBeNull();
        expect(problem.textContent).toContain('×');
        expect(problem.textContent).toContain('=');
    });

    test('ステージが表示される', () => {
        initMultiplicationBattle();

        const stage = document.getElementById('kuku-stage');
        expect(stage.textContent).toContain('ステージ:');
    });

    test('正解するとモンスターにダメージ', () => {
        initMultiplicationBattle();

        const problemText = document.getElementById('kuku-problem-text').textContent;
        const match = problemText.match(/(\d+)\s*×\s*(\d+)/);
        const answer = parseInt(match[1], 10) * parseInt(match[2], 10);

        const input = document.getElementById('kuku-answer-input');
        input.value = answer;
        document.getElementById('kuku-submit-btn').click();

        const message = document.getElementById('kuku-battle-message');
        expect(message.textContent).toContain('せいかい');
    });

    test('不正解だとダメージなし', () => {
        initMultiplicationBattle();

        const input = document.getElementById('kuku-answer-input');
        input.value = -1;
        document.getElementById('kuku-submit-btn').click();

        const message = document.getElementById('kuku-battle-message');
        expect(message.textContent).toContain('ざんねん');
    });
});

describe('initMultiplicationBattle: 学習きろく', () => {
    let container;
    let progress;

    const solveCurrentProblem = () => {
        const [a, b] = document.getElementById('kuku-problem-text').textContent.match(/(\d+) × (\d+)/).slice(1);
        return Number(a) * Number(b);
    };

    const submit = (value) => {
        document.getElementById('kuku-answer-input').value = String(value);
        document.getElementById('kuku-submit-btn').click();
    };

    const monsterHp = () => Number(document.getElementById('kuku-hp-text').textContent.match(/HP: (\d+)/)[1]);

    beforeEach(() => {
        vi.useFakeTimers();
        localStorage.clear();
        progress = new GameProgress();
        globalThis.gameProgress = progress;
        container = document.createElement('div');
        container.id = 'multiplication-battle-game';
        document.body.appendChild(container);
        initMultiplicationBattle();
    });

    afterEach(() => {
        // 前のテストのセッションが pagehide で別テストの記録に混ざらないよう、先に吐き出す
        window.dispatchEvent(new Event('pagehide'));
        vi.clearAllTimers();
        vi.useRealTimers();
        delete globalThis.gameProgress;
        document.body.removeChild(container);
    });

    test('モンスターをやっつけると、その戦いの正答数・回答数が 1 セッションとして保存される', () => {
        const hp = monsterHp();
        submit(solveCurrentProblem() + 1); // まちがい 1 回
        for (let i = 0; i < hp; i++) {
            submit(solveCurrentProblem());
            vi.advanceTimersByTime(1500); // 次の問題が出るまで待つ
        }

        expect(progress.getStats('multiplication-battle')).toMatchObject({ plays: 1, correct: hp, total: hp + 1 });
    });

    test('せいかい後、次の問題が出る前の連続送信は 1 回しか記録されない', () => {
        submit(solveCurrentProblem());
        submit(solveCurrentProblem());
        submit(solveCurrentProblem());
        vi.advanceTimersByTime(1500);
        window.dispatchEvent(new Event('pagehide'));
        expect(progress.getStats('multiplication-battle')).toMatchObject({ plays: 1, total: 1 });
    });

    test('モンスターをやっつけた後、次のモンスターが出る前の送信は記録されない', () => {
        const hp = monsterHp();
        for (let i = 0; i < hp; i++) {
            submit(solveCurrentProblem());
            if (i < hp - 1) vi.advanceTimersByTime(1500);
        }
        submit(solveCurrentProblem()); // 倒した直後（出現待ち）の送信
        expect(progress.getStats('multiplication-battle')).toMatchObject({ plays: 1, correct: hp, total: hp });
    });

    test('倒す前は保存されない', () => {
        submit(solveCurrentProblem());
        expect(monsterHp()).toBeGreaterThan(0);
        expect(progress.getStats('multiplication-battle')).toBeNull();
    });

    test('gameProgress が読み込まれていないページでもゲームは動く', () => {
        delete globalThis.gameProgress;
        container.textContent = '';
        initMultiplicationBattle();
        expect(() => submit(solveCurrentProblem())).not.toThrow();
    });
});
