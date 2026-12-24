const { initMemoryGame, createMemoryDeck } = require('./memory-game.js');

describe('createMemoryDeck', () => {
    test.each([[1, 6], [2, 12], [3, 12], [4, 12]])('レベル %i: %i 枚で、どのカードにも相手が 1 枚だけある', (level, count) => {
        for (let n = 0; n < 50; n++) {
            const deck = createMemoryDeck(level);
            expect(deck).toHaveLength(count);
            deck.forEach(card => expect(deck.filter(c => c.pair === card.pair)).toHaveLength(2));
            // 違う組に同じ絵がまざらない
            const faces = new Map(deck.map(c => [c.face, c.pair]));
            deck.forEach(card => expect(faces.get(card.face)).toBe(card.pair));
        }
    });

    test('レベル 4 は、ひらがなのことばと絵の組になる', () => {
        const deck = createMemoryDeck(4);
        const words = deck.filter(c => c.isWord);
        expect(words).toHaveLength(6);
        words.forEach(c => expect(c.face).toMatch(/^[ぁ-ん]+$/));
    });
});

describe('initMemoryGame', () => {
    let container;
    const cards = () => [...container.querySelectorAll('.memory-card')];
    const message = () => container.querySelector('.memory-message').textContent;

    beforeEach(() => {
        vi.useFakeTimers();
        document.body.innerHTML = '<div id="memory-game"></div>';
        container = document.getElementById('memory-game');
        initMemoryGame();
    });

    afterEach(() => vi.useRealTimers());

    test('そろうまで続けると、全部そろったことを伝える', () => {
        for (let round = 0; round < 50 && !message().includes('ぜんぶ'); round++) {
            const [first, ...rest] = cards().filter(c => !c.classList.contains('matched'));
            first.click();
            for (const other of rest) {
                other.click();
                if (first.classList.contains('matched')) break;
                vi.advanceTimersByTime(1200);
                expect(first.textContent).toBe('？');
                first.click();
            }
        }
        expect(message()).toContain('ぜんぶ そろった');
        expect(cards().every(c => c.classList.contains('matched'))).toBe(true);
    });

    test('違う 2 枚は少しすると裏に戻る。待たずに次をめくっても続けられる', () => {
        // 最初の 2 枚が違う組になるまで配り直す
        let a, b;
        do {
            container.querySelector('.memory-restart').click();
            [a, b] = cards();
            a.click();
            b.click();
        } while (a.classList.contains('matched'));
        expect(message()).toContain('ちがったね');
        const c = cards().find(card => !card.classList.contains('open'));
        c.click();
        expect(a.textContent).toBe('？');
        expect(b.textContent).toBe('？');
        expect(c.textContent).not.toBe('？');
        vi.advanceTimersByTime(5000);
        expect(c.textContent).not.toBe('？');
    });

    test('同じカードを 2 回押しても、そろったことにならない', () => {
        const [card] = cards();
        card.click();
        card.click();
        expect(card.classList.contains('matched')).toBe(false);
        expect(card.textContent).not.toBe('？');
    });
});
