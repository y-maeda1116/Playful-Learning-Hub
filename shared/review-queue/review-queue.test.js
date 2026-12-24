const { ReviewQueue, REVIEW_STORAGE_KEY } = require('./review-queue.js');

describe('ReviewQueue', () => {
    const pool = ['a', 'b', 'c', 'd'];
    const same = x => x;

    beforeEach(() => localStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    test('まちがえた問題が 3 問に 1 回出る', () => {
        const queue = new ReviewQueue('g');
        queue.record('b', false);
        const sizes = Array.from({ length: 6 }, () => queue.narrow(pool, same));
        expect(sizes).toEqual([pool, pool, ['b'], pool, pool, ['b']]);
    });

    test('2 回正解すると克服になり、もう特別には出ない', () => {
        const queue = new ReviewQueue('g');
        queue.record('b', false);
        expect(queue.record('b', true)).toBe(false);
        expect(queue.record('b', true)).toBe(true);
        expect(queue.record('b', true)).toBe(false);
        for (let i = 0; i < 6; i++) expect(queue.narrow(pool, same)).toEqual(pool);
    });

    test('途中でまちがえると、数え直しになる', () => {
        const queue = new ReviewQueue('g');
        queue.record('b', false);
        queue.record('b', true);
        queue.record('b', false);
        expect(queue.record('b', true)).toBe(false);
    });

    test('ページを開き直しても覚えていて、ほかのゲームとは混ざらない', () => {
        new ReviewQueue('g').record('b', false);
        new ReviewQueue('other').record('c', false);
        expect([...new ReviewQueue('g').items.keys()]).toEqual(['b']);
        expect([...new ReviewQueue('other').items.keys()]).toEqual(['c']);
    });

    test.each(['{broken', '[]', 'null', '{"g":5}', '{"g":{"b":"x","c":-1,"d":99}}'])(
        '壊れた保存データ %s は捨てる', (raw) => {
            localStorage.setItem(REVIEW_STORAGE_KEY, raw);
            expect(new ReviewQueue('g').items.size).toBe(0);
        });

    test('保存できない環境でも、遊んでいる間は覚えている', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
        const queue = new ReviewQueue('g');
        expect(() => queue.record('b', false)).not.toThrow();
        expect(queue.items.has('b')).toBe(true);
    });
});
