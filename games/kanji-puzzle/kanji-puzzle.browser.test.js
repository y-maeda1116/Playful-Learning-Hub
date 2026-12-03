/**
 * kanji-puzzle.js のブラウザ読み込みテスト
 * require の存在しないブラウザ環境でもスクリプトが即死しないことを検証する (#40)
 */

const fs = require('fs');
const path = require('path');

const dataSrc = fs.readFileSync(
    path.resolve(__dirname, '../../shared/kanji-data/kanji-data.js'),
    'utf8'
);
const gameSrc = fs.readFileSync(
    path.resolve(__dirname, './kanji-puzzle.js'),
    'utf8'
);

// ブラウザ相当: require / module を持たない環境で
// kanji-data.js → kanji-puzzle.js の順に classic script として評価する
function loadInBrowserLikeEnvironment() {
    const fn = new Function(
        'require',
        'module',
        'exports',
        dataSrc + '\n;\n' + gameSrc + '\n;return { KanjiPuzzle };'
    );
    return fn(undefined, undefined, undefined);
}

describe('kanji-puzzle.js ブラウザ読み込み (#40)', () => {
    test('require がなくても ReferenceError で即死しない', () => {
        expect(() => loadInBrowserLikeEnvironment()).not.toThrow();
    });

    test('グローバルの KanjiPuzzle が生成でき、漢字データを参照できる', () => {
        const { KanjiPuzzle } = loadInBrowserLikeEnvironment();

        expect(typeof KanjiPuzzle).toBe('function');

        const container = document.createElement('div');
        document.body.appendChild(container);
        try {
            const puzzle = new KanjiPuzzle(container);
            expect(container.querySelector('.kanji-puzzle-header')).not.toBeNull();
            expect(puzzle.getAvailableKanji().length).toBeGreaterThan(0);
            puzzle.destroy();
        } finally {
            document.body.removeChild(container);
        }
    });
});
