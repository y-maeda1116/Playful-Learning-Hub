const { initColorShapeGame, COLOR_SHAPE_COLORS } = require('./color-shape-game.js');

describe('initColorShapeGame', () => {
    let container;
    const choices = () => [...container.querySelectorAll('.color-shape-choice')];
    const answer = () => container.querySelector('.color-shape-question').textContent.replace('は どれかな？', '');
    const result = () => container.querySelector('.color-shape-result').textContent;
    const click = correct => choices().find(b => (b.dataset.name === answer()) === correct).click();

    beforeEach(() => {
        vi.useFakeTimers();
        document.body.innerHTML = '<div id="color-shape-game"></div>';
        container = document.getElementById('color-shape-game');
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = '';
    });

    test('コンテナがなくてもエラーにならない', () => {
        document.body.innerHTML = '';
        expect(() => initColorShapeGame()).not.toThrow();
    });

    test('いつも正解が 1 つあり、見まちがえやすい色はいっしょに出ない', () => {
        initColorShapeGame();
        for (let i = 0; i < 200; i++) {
            const names = choices().map(b => b.dataset.name);
            expect(names.filter(n => n === answer())).toHaveLength(1);
            expect(new Set(names).size).toBe(names.length);
            const isSize = answer().endsWith('いの');
            expect(names).toHaveLength(isSize || i < 3 ? 2 : 3);
            COLOR_SHAPE_COLORS.filter(c => names.includes(c.name)).forEach(c => {
                c.near.forEach(n => expect(names).not.toContain(n));
            });
            click(true);
            vi.advanceTimersByTime(3000);
        }
    });

    test('まちがえると、選んだものの名前を教えてもう一度選べる', () => {
        initColorShapeGame();
        const wrong = choices().find(b => b.dataset.name !== answer());
        wrong.click();
        expect(result()).toContain(wrong.dataset.name);
        click(true);
        expect(result()).toContain('せいかい！');
    });

    test('同じ問題は続けて出ない', () => {
        initColorShapeGame();
        for (let i = 0; i < 30; i++) {
            const before = answer();
            click(true);
            vi.advanceTimersByTime(3000);
            expect(answer()).not.toBe(before);
        }
    });
});
