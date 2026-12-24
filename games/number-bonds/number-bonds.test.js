const { initNumberBonds, createNumberBondRound } = require('./number-bonds.js');

describe('createNumberBondRound', () => {
    test.each([1, 2, 3, 4])('レベル %i: 式と丸の数が答えに合い、選択肢は 10 までで重複しない', (level) => {
        for (let n = 0; n < 300; n++) {
            const { formula, cells, answer, choices } = createNumberBondRound(level);
            const [a, b] = formula.match(/\d+/g).map(Number);
            const expected = [b - a, b - a, a + b, a - b][level - 1];
            expect(answer).toBe(expected);
            const count = type => cells.filter(c => c === type).length;
            const shown = [count('off'), count('off'), count('on') + count('other'), count('on')][level - 1];
            expect(shown).toBe(answer);
            expect(choices).toHaveLength(4);
            expect(new Set(choices).size).toBe(4);
            expect(choices).toContain(answer);
            expect(choices.every(c => c >= 1 && c <= 10)).toBe(true);
        }
    });
});

describe('initNumberBonds', () => {
    let container;
    const answers = [];
    const text = selector => container.querySelector(selector).textContent;
    const choices = () => [...container.querySelectorAll('.bond-choice')];
    const answer = () => container.querySelectorAll('.bond-cell.off').length;

    beforeEach(() => {
        vi.useFakeTimers();
        answers.length = 0;
        window.gameProgress = { createSession: () => ({ answer: a => answers.push(a) }) };
        document.body.innerHTML = '<div id="number-bonds"></div>';
        container = document.getElementById('number-bonds');
        initNumberBonds();
    });

    afterEach(() => {
        vi.useRealTimers();
        delete window.gameProgress;
    });

    test('まちがえても選び直せて、記録は最初の回答だけ。正解すると次の問題へ進む', () => {
        const correct = answer();
        const question = text('.bond-question');
        choices().find(b => Number(b.textContent) !== correct).click();
        expect(text('.bond-result')).toContain('かぞえてみよう');
        choices().find(b => Number(b.textContent) === correct).click();
        expect(text('.bond-result')).toContain('せいかい');
        choices().forEach(b => b.click());
        expect(answers).toEqual([false]);
        expect(text('.bond-formula')).not.toContain('？');
        vi.advanceTimersByTime(3500);
        expect(text('.bond-question')).not.toBe(question);
        expect(text('.bond-result')).toBe('');
    });

    test('レベルを変えると、たし算・ひき算になる', () => {
        container.querySelector('[data-level="3"]').click();
        expect(text('.bond-formula')).toContain('+');
        container.querySelector('[data-level="4"]').click();
        expect(text('.bond-formula')).toContain('-');
    });
});
