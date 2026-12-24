const { initPatternGame, createPatternRound } = require('./pattern-game.js');

describe('createPatternRound', () => {
    test.each([1, 2, 3])('レベル %i: 答えはきまりどおりで、選択肢に 1 つだけある', (level) => {
        for (let n = 0; n < 500; n++) {
            const { sequence, hole, answer, choices } = createPatternRound(level);
            expect(sequence[hole]).toEqual(answer);
            const shown = choices.map(c => c[0]);
            expect(new Set(shown).size).toBe(shown.length);
            expect(shown.filter(c => c === answer[0])).toHaveLength(1);
            expect(shown.length).toBeGreaterThanOrEqual(3);

            const signs = sequence.map(s => s[0]);
            if (signs.every(s => /^\d+$/.test(s))) {
                const steps = signs.slice(1).map((s, i) => Number(s) - Number(signs[i]));
                expect(new Set(steps).size).toBe(1);
                expect(signs.every(s => Number(s) > 0)).toBe(true);
            } else {
                // 答えを隠しても、長さ 2 か 3 のくりかえしとして 1 通りに決まる
                const fits = shown.filter(c => {
                    const filled = signs.map((s, i) => (i === hole ? c : s));
                    return [2, 3].some(p => filled.every((s, i) => i < p || s === filled[i - p]));
                });
                expect(fits, signs.join('')).toEqual([answer[0]]);
            }
        }
    });

    test('レベル 1・2 は最後が、レベル 3 は途中も問題になる', () => {
        for (const level of [1, 2]) {
            const { sequence, hole } = createPatternRound(level);
            expect(hole).toBe(sequence.length - 1);
        }
        const middle = Array.from({ length: 100 }, () => createPatternRound(3))
            .filter(r => r.hole < r.sequence.length - 1);
        expect(middle.length).toBeGreaterThan(0);
    });
});

describe('initPatternGame', () => {
    let container;
    const answers = [];
    const cells = () => [...container.querySelectorAll('.pattern-cell')].map(c => c.textContent);
    const choices = () => [...container.querySelectorAll('.pattern-choice')];
    /** レベル 1 は 2 つおきに同じ絵 */
    const correct = () => {
        const c = cells();
        return choices().find(b => b.textContent === c[c.length - 3]);
    };

    beforeEach(() => {
        vi.useFakeTimers();
        answers.length = 0;
        window.gameProgress = { createSession: () => ({ answer: a => answers.push(a) }) };
        document.body.innerHTML = '<div id="pattern-game"></div>';
        container = document.getElementById('pattern-game');
    });

    afterEach(() => {
        vi.useRealTimers();
        delete window.gameProgress;
        document.body.innerHTML = '';
    });

    test('コンテナがなくてもエラーにならない', () => {
        document.body.innerHTML = '';
        expect(() => initPatternGame()).not.toThrow();
    });

    test('正解すると ？ が埋まり、次の問題に進む', () => {
        initPatternGame();
        correct().click();
        expect(cells()).not.toContain('？');
        expect(container.querySelector('.pattern-result').textContent).toContain('せいかい');
        vi.advanceTimersByTime(3000);
        expect(cells()).toContain('？');
        expect(answers).toEqual([true]);
    });

    test('まちがえてももう一度選べて、記録は最初の回答だけ', () => {
        initPatternGame();
        const right = correct();
        choices().find(b => b !== right).click();
        right.click();
        right.click();
        expect(container.querySelector('.pattern-result').textContent).toContain('せいかい');
        expect(answers).toEqual([false]);
    });

    test('data-start-level のレベルから始まる', () => {
        container.dataset.startLevel = '2';
        initPatternGame();
        expect(container.querySelector('.level-btn[aria-pressed="true"]').dataset.level).toBe('2');
    });
});
