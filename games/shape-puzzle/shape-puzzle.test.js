/**
 * 図形パズルゲームのテスト
 * Tests for ShapePuzzle
 */

const { initShapePuzzle, SHAPE_PUZZLES, SHAPE_PIECES } = require('./shape-puzzle.js');

describe('initShapePuzzle', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'shape-puzzle-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('コンテナが存在する場合、ゲームUIが作成される', () => {
        initShapePuzzle();

        expect(container.querySelector('.shape-header')).not.toBeNull();
        expect(container.querySelector('.shape-target-area')).not.toBeNull();
        expect(container.querySelector('.shape-choices-area')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initShapePuzzle()).not.toThrow();
    });

    test('ターゲット図形名が表示される', () => {
        initShapePuzzle();

        const target = container.querySelector('.shape-target-name');
        expect(target).not.toBeNull();
        expect(target.textContent.length).toBeGreaterThan(0);
    });

    test('選択肢が3つ表示される', () => {
        initShapePuzzle();

        const buttons = container.querySelectorAll('.shape-choice-btn');
        expect(buttons.length).toBe(3);
    });

    test('すべてのパズルのピースが定義されている', () => {
        SHAPE_PUZZLES.forEach(p => p.parts.forEach(([piece]) => expect(SHAPE_PIECES.has(piece)).toBe(true)));
    });

    test('正解は 1 つだけ。まちがえても選び直せて、正解するとスコアが増える', () => {
        for (let i = 0; i < 50; i++) {
            initShapePuzzle();
            const name = container.querySelector('.shape-target-name').textContent;
            const key = SHAPE_PUZZLES.find(p => p.name === name).parts.map(([piece]) => piece).sort().join('+');
            const buttons = [...container.querySelectorAll('.shape-choice-btn')];
            expect(buttons.filter(b => b.dataset.parts === key)).toHaveLength(1);

            buttons.find(b => b.dataset.parts !== key).click();
            expect(container.querySelector('.shape-score').textContent).toBe('スコア: 0');
            const correct = buttons.find(b => b.dataset.parts === key);
            correct.click();
            correct.click();
            expect(container.querySelector('.shape-feedback').textContent).toContain('せいかい');
            expect(container.querySelector('.shape-score').textContent).toBe('スコア: 1');
        }
    });
});
