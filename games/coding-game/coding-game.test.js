/**
 * プログラミングあそび（プログラミング基礎ゲーム）のテスト
 * Tests for CodingGame
 */

const { initCodingGame, CODING_STAGES } = require('./coding-game.js');

describe('initCodingGame', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'coding-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
        vi.useRealTimers();
    });

    function playerCellIndex() {
        const cells = container.querySelectorAll('.coding-cell');
        const playerCell = container.querySelector('.coding-cell.player');
        return Array.from(cells).indexOf(playerCell);
    }

    test('コンテナが存在する場合、UIが作成される', () => {
        initCodingGame();

        expect(container.querySelector('.coding-grid')).not.toBeNull();
        expect(container.querySelector('#coding-palette')).not.toBeNull();
        expect(container.querySelector('#coding-program')).not.toBeNull();
        expect(container.querySelector('#coding-run-btn')).not.toBeNull();
    });

    test('コンテナが存在しない場合はエラーにならない', () => {
        expect(() => initCodingGame()).not.toThrow();
    });

    test('パレットに3つのブロックボタンが表示される', () => {
        initCodingGame();

        expect(container.querySelectorAll('.coding-block-btn').length).toBe(3);
    });

    test('初期はステージ1・キャラとゴールが表示される', () => {
        initCodingGame();

        expect(container.querySelector('#coding-stage').textContent).toContain('ステージ 1');
        expect(container.querySelector('.coding-cell.player').textContent).toBe('🐱');
        expect(container.querySelector('.coding-cell.goal').textContent).toBe('🎯');
    });

    test('ブロックを追加するとプログラムに並ぶ', () => {
        initCodingGame();

        container.querySelector('[data-type="forward"]').click();
        container.querySelector('[data-type="right"]').click();

        const chips = container.querySelectorAll('.coding-chip');
        expect(chips.length).toBe(2);
        expect(chips[0].textContent).toContain('まえへ');
        expect(chips[1].textContent).toContain('みぎ');
    });

    test('「まえへ」を実行するとキャラが1マス進む', () => {
        vi.useFakeTimers();
        initCodingGame();

        // ステージ1: start {x:0,y:4,dir:1(right)} → forward → x=1,y=4 → index=4*5+1=21
        container.querySelector('[data-type="forward"]').click();
        container.querySelector('#coding-run-btn').click();
        vi.advanceTimersByTime(600);

        expect(playerCellIndex()).toBe(21);
    });

    test('ステージ1をクリアするとステージ2へ進む', () => {
        vi.useFakeTimers();
        initCodingGame();

        // ステージ1: start {0,4,dir:right}, goal {4,4}. 右へ4回進む
        for (let i = 0; i < 4; i++) {
            container.querySelector('[data-type="forward"]').click();
        }
        container.querySelector('#coding-run-btn').click();
        vi.advanceTimersByTime(2500); // 4ステップ + 余裕

        expect(container.querySelector('#coding-message').textContent).toContain('クリア');
        // 1.5秒後に次ステージ
        vi.advanceTimersByTime(2000);
        expect(container.querySelector('#coding-stage').textContent).toContain('ステージ 2');
    });

    test('ゴールに届かないと失敗メッセージ', () => {
        vi.useFakeTimers();
        initCodingGame();

        container.querySelector('[data-type="right"]').click(); // 向きだけ変える
        container.querySelector('#coding-run-btn').click();
        vi.advanceTimersByTime(1100);

        expect(container.querySelector('#coding-message').textContent).toContain('つかなかった');
    });

    // どのステージもクリアできることを、実際に動かして確かめる（F: まえへ, R: みぎ, L: ひだり）
    const SOLUTIONS = [
        ['FFFF', 1], ['FFFF', 1], ['FFFFRFFFF', 1], ['FLFFRFFFRFF', 1], ['FRFFLFFFLFF', 1],
        ['RFFFFLFFFFLFFFF', 1], ['F', 4], ['FRFL', 4], ['FFFRF', 3], ['FFRFFL', 2],
    ];
    const TYPES = { F: 'forward', R: 'right', L: 'left' };

    function play(stage, blocks, repeat) {
        container.querySelectorAll('.coding-stage-btn')[stage].click();
        for (const b of blocks) container.querySelector(`[data-type="${TYPES[b]}"]`).click();
        if (repeat > 1) container.querySelector(`[data-repeat="${repeat}"]`).click();
        container.querySelector('#coding-run-btn').click();
        const message = container.querySelector('#coding-message');
        while (message.textContent.startsWith('じっこうちゅう')) vi.advanceTimersByTime(500);
        return message.textContent;
    }

    test('全ステージに解があり、解けたステージに ⭐ がつく', () => {
        vi.useFakeTimers();
        initCodingGame();
        expect(SOLUTIONS).toHaveLength(CODING_STAGES.length);
        SOLUTIONS.forEach(([blocks, repeat], i) => {
            expect(play(i, blocks, repeat), `ステージ ${i + 1}`).toContain('クリア');
            expect(container.querySelectorAll('.coding-stage-btn')[i].textContent).toBe(`⭐${i + 1}`);
        });
    });

    test('岩にぶつかると止まり、何番目のブロックかを教える。直して実行するとスタートからやり直す', () => {
        vi.useFakeTimers();
        initCodingGame();
        expect(play(3, 'FF', 1)).toContain('2ばんめの ブロックで ぶつかった');
        expect(playerCellIndex()).toBe(4 * 5 + 1);

        container.querySelector('#coding-undo-btn').click();
        expect(container.querySelectorAll('.coding-chip')).toHaveLength(1);
        container.querySelector('#coding-run-btn').click();
        expect(playerCellIndex()).toBe(4 * 5);
    });

    test('ブロック数の上限があるステージでは、それ以上ならべられない', () => {
        initCodingGame();
        container.querySelectorAll('.coding-stage-btn')[6].click();
        container.querySelector('[data-type="forward"]').click();
        container.querySelector('[data-type="forward"]').click();
        expect(container.querySelectorAll('.coding-chip')).toHaveLength(1);
        expect(container.querySelector('#coding-loop').hidden).toBe(false);
        container.querySelectorAll('.coding-stage-btn')[0].click();
        expect(container.querySelector('#coding-loop').hidden).toBe(true);
    });

    test('キャラの向きが分かる', () => {
        vi.useFakeTimers();
        initCodingGame();
        expect(container.querySelector('.player').dataset.dir).toBe('1');
        play(0, 'R', 1);
        expect(container.querySelector('.player').dataset.dir).toBe('2');
    });

    test('プログラム解除でブロックが消える', () => {
        initCodingGame();
        container.querySelector('[data-type="forward"]').click();
        expect(container.querySelectorAll('.coding-chip').length).toBe(1);

        container.querySelector('.coding-clear-btn').click();
        expect(container.querySelectorAll('.coding-chip').length).toBe(0);
    });
});
