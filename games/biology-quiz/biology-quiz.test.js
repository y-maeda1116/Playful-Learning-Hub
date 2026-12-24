/**
 * せいぶつクイズ（生物クイズ）のテスト
 * Tests for BiologyQuiz
 */

const { initBiologyQuiz, BIOLOGY_CREATURES, BIOLOGY_QUESTIONS } = require('./biology-quiz.js');

describe('initBiologyQuiz', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'biology-quiz';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
        vi.restoreAllMocks();
        delete window.AudioManager;
    });

    test('コンテナが存在する場合、ゲームUIが作成される', () => {
        initBiologyQuiz();

        expect(container.querySelector('.biology-header')).not.toBeNull();
        expect(container.querySelector('.biology-creature')).not.toBeNull();
        expect(container.querySelector('.biology-choices')).not.toBeNull();
        expect(container.querySelector('.biology-feedback')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initBiologyQuiz()).not.toThrow();
    });

    test('問題文と生き物が表示される', () => {
        initBiologyQuiz();

        const question = container.querySelector('#biology-question');
        const creature = container.querySelector('#biology-creature');
        expect(question.textContent).toContain('なーんだ');
        expect(creature.textContent.length).toBeGreaterThan(0);
    });

    test('選択肢が4つ表示される', () => {
        initBiologyQuiz();

        const choices = container.querySelectorAll('.biology-choice-btn');
        expect(choices.length).toBe(4);
    });

    test('正解を選ぶと「せいかい」・celebrate・スコア増加', () => {
        // 出題を creatures[0]=いぬ に固定
        const randomCalls = [0];
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);

        initBiologyQuiz();

        expect(container.querySelector('#biology-creature').textContent).toBe('🐶');

        const correctBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name === 'いぬ');
        correctBtn.click();

        const feedback = container.querySelector('#biology-feedback');
        expect(feedback.textContent).toContain('せいかい');
        expect(feedback.textContent).toContain('いぬ');
        expect(correctBtn.classList.contains('correct')).toBe(true);
        expect(container.querySelector('#biology-creature').classList.contains('celebrate')).toBe(true);
        expect(container.querySelector('#biology-score-display').textContent).toContain('1');
    });

    test('動物の正解時は鳴き声が表示される', () => {
        const randomCalls = [0]; // いぬ
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);

        initBiologyQuiz();

        const correctBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name === 'いぬ');
        correctBtn.click();

        expect(container.querySelector('#biology-feedback').textContent).toContain('ワンワン');
    });

    test('不正解を選ぶとリトライフィードバック・不正解クラス', () => {
        const randomCalls = [0]; // 出題: いぬ
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);

        initBiologyQuiz();

        const wrongBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name !== 'いぬ');
        wrongBtn.click();

        const feedback = container.querySelector('#biology-feedback');
        expect(feedback.textContent).toContain('ざんねん');
        expect(wrongBtn.classList.contains('incorrect')).toBe(true);
    });

    test('正解後に次の問題へ進む（フィードバックリセット）', () => {
        const randomCalls = [0];
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);
        vi.useFakeTimers();

        initBiologyQuiz();

        const correctBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name === 'いぬ');
        correctBtn.click();

        vi.advanceTimersByTime(2000);

        expect(container.querySelector('#biology-score-display').textContent).toContain('1');
        expect(container.querySelector('#biology-feedback').textContent).toBe('');
        expect(container.querySelector('#biology-creature').classList.contains('celebrate')).toBe(false);

        vi.useRealTimers();
    });

    test('AudioManager利用可能時、正解でcelebration音が鳴る', () => {
        const playFeedbackSound = vi.fn();
        window.AudioManager = function () {
            return { playFeedbackSound, audioContext: null };
        };
        const randomCalls = [0];
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);

        initBiologyQuiz();

        const correctBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name === 'いぬ');
        correctBtn.click();

        expect(playFeedbackSound).toHaveBeenCalledWith('celebration');
    });

    test('回答後はロックされ、連続クリックで二重採点されない', () => {
        const randomCalls = [0];
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);
        vi.useFakeTimers();

        initBiologyQuiz();

        const correctBtn = Array.from(container.querySelectorAll('.biology-choice-btn'))
            .find(btn => btn.dataset.name === 'いぬ');
        correctBtn.click();
        correctBtn.click();

        expect(container.querySelector('#biology-score-display').textContent).toContain('1');

        vi.useRealTimers();
    });

    test('AudioManager生成失敗時もゲームは動作する', () => {
        window.AudioManager = function () { throw new Error('init failed'); };
        const randomCalls = [0];
        let callIndex = 0;
        vi.spyOn(Math, 'random').mockImplementation(() => randomCalls[callIndex++] ?? 0.5);

        expect(() => initBiologyQuiz()).not.toThrow();
        expect(container.querySelector('.biology-creature')).not.toBeNull();
    });

    test('まちがえた生き物が 3 問に 1 回出て、2 回正解すると「こくふく」になる', () => {
        vi.useFakeTimers();
        localStorage.clear();
        require('../../shared/review-queue/review-queue.js');
        const { gameProgress } = require('../../shared/game-progress/game-progress.js');
        window.gameProgress = gameProgress;
        initBiologyQuiz();

        const emoji = () => container.querySelector('#biology-creature').textContent;
        const answer = (correct) => {
            const name = BIOLOGY_CREATURES.find(c => c.emoji === emoji()).name;
            Array.from(container.querySelectorAll('.biology-choice-btn'))
                .find(b => (b.dataset.name === name) === correct).click();
            const text = container.querySelector('#biology-feedback').textContent;
            vi.advanceTimersByTime(3000);
            return text;
        };
        const missed = emoji();
        answer(false);
        answer(true);
        // 3 問目に、まちがえた問題が出る
        expect(emoji()).toBe(missed);
        const texts = Array.from({ length: 9 }, () => answer(true));
        expect(texts[0]).not.toContain('こくふく');
        expect(texts.filter(t => t.includes('こくふく'))).toHaveLength(1);
        // 5 問ごとに学習きろくに残る
        expect(gameProgress.getStats('biology-quiz')).toMatchObject({ plays: 2, correct: 9, total: 10 });

        delete window.gameProgress;
        delete window.createReviewQueue;
        localStorage.clear();
        vi.useRealTimers();
    });

    test('名前・絵文字は重複せず、選択肢も重複しない', () => {
        for (const key of ['name', 'emoji']) {
            expect(new Set(BIOLOGY_CREATURES.map(c => c[key])).size).toBe(BIOLOGY_CREATURES.length);
        }
        for (const level of [2, 3]) {
            for (const q of BIOLOGY_QUESTIONS[level]) {
                expect(new Set([q.answer, ...q.wrongs]).size, q.question).toBe(4);
                expect(q.why, q.question).toBeTruthy();
            }
        }
    });

    test.each([2, 3])('レベル %i: 答えると理由が出て、「つぎへ」で進む', (level) => {
        vi.useFakeTimers();
        initBiologyQuiz();
        container.querySelector(`.level-btn[data-level="${level}"]`).click();

        const text = container.querySelector('#biology-question').textContent;
        const q = BIOLOGY_QUESTIONS[level].find(item => item.question === text);
        expect(q).toBeDefined();
        const next = container.querySelector('#biology-next-btn');
        expect(next.hidden).toBe(true);

        const buttons = Array.from(container.querySelectorAll('.biology-choice-btn'));
        buttons.find(b => b.dataset.name !== q.answer).click();
        expect(container.querySelector('#biology-feedback').textContent).toContain(q.why);
        expect(buttons.find(b => b.dataset.name === q.answer).classList.contains('correct')).toBe(true);

        // 読んでいる途中で勝手に進まない
        vi.advanceTimersByTime(60000);
        expect(container.querySelector('#biology-question').textContent).toBe(text);
        next.click();
        expect(container.querySelector('#biology-question').textContent).not.toBe(text);
        expect(next.hidden).toBe(true);
        vi.useRealTimers();
    });

    test('答えた直後にレベルを変えても、問題が途中で入れ替わらない', () => {
        vi.useFakeTimers();
        initBiologyQuiz();
        container.querySelector('.biology-choice-btn').click();
        container.querySelector('.level-btn[data-level="2"]').click();
        const text = container.querySelector('#biology-question').textContent;
        vi.advanceTimersByTime(10000);
        expect(container.querySelector('#biology-question').textContent).toBe(text);
        vi.useRealTimers();
    });
});
