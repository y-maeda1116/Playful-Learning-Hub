/**
 * しんけいすいじゃく（絵合わせ）
 * Memory Game for ages 3-6
 *
 * レベル 1「おなじ え」       : 同じ絵を 3 組
 * レベル 2「もっと おなじ え」 : 同じ絵を 6 組
 * レベル 3「なかよし ペア」   : あめと かさ のように、つながりを考えて合わせる
 * レベル 4「ことばと え」     : ひらがなのことばを読んで、絵と合わせる
 * はじめのレベルは、コンテナの data-start-level で決める。
 */
const MEMORY_LEVELS = [
    { label: 'おなじ え', pairs: 3 },
    { label: 'もっと おなじ え', pairs: 6 },
    { label: 'なかよし ペア', pairs: 6 },
    { label: 'ことばと え', pairs: 6 },
];

/** 中身は [絵, 名前] */
const MEMORY_PICTURES = [
    ['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐘', 'ぞう'], ['🐢', 'かめ'], ['🦀', 'かに'], ['🐧', 'ぺんぎん'],
    ['🍎', 'りんご'], ['🍓', 'いちご'], ['🍉', 'すいか'], ['🚗', 'くるま'], ['🚢', 'ふね'], ['🌻', 'ひまわり'],
    ['⭐', 'ほし'], ['🍙', 'おにぎり'],
];

/** 中身は [絵, 名前, 相手の絵, 相手の名前, そろったときのことば] */
const MEMORY_FRIENDS = [
    ['🌧️', 'あめ', '☂️', 'かさ', 'あめの ひは かさを さすね。'],
    ['🦷', 'は', '🪥', 'はブラシ', 'はブラシで はを みがくね。'],
    ['🔒', 'かぎあな', '🔑', 'かぎ', 'かぎで あけるね。'],
    ['✏️', 'えんぴつ', '📓', 'ノート', 'ノートに えんぴつで かくね。'],
    ['🐔', 'にわとり', '🥚', 'たまご', 'にわとりは たまごを うむよ。'],
    ['🐛', 'いもむし', '🦋', 'ちょう', 'いもむしは おおきくなると ちょうに なるよ。'],
    ['🐝', 'みつばち', '🍯', 'はちみつ', 'みつばちが はちみつを つくるよ。'],
    ['🐄', 'うし', '🥛', 'ぎゅうにゅう', 'ぎゅうにゅうは うしの おちちだよ。'],
    ['🌱', 'め', '🌳', 'き', 'ちいさな めが、おおきな きに なるよ。'],
    ['🚒', 'しょうぼうしゃ', '🔥', 'ひ', 'しょうぼうしゃが ひを けすよ。'],
];

/**
 * カードを配る。同じ pair の 2 枚がそろう。
 * @returns {Array<{pair: number, face: string, name: string, message: string, isWord: boolean}>}
 */
function createMemoryDeck(level, random = Math.random) {
    const shuffle = array => {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const count = MEMORY_LEVELS[level - 1].pairs;
    const cards = level === 3
        ? shuffle(MEMORY_FRIENDS).slice(0, count).flatMap(([a, nameA, b, nameB, message], pair) => [
            { pair, face: a, name: nameA, message, isWord: false },
            { pair, face: b, name: nameB, message, isWord: false },
        ])
        : shuffle(MEMORY_PICTURES).slice(0, count).flatMap(([emoji, name], pair) => [
            { pair, face: emoji, name, message: `${name}が そろったね。`, isWord: false },
            { pair, face: level === 4 ? name : emoji, name, message: `${name}が そろったね。`, isWord: level === 4 },
        ]);
    return shuffle(cards);
}

function initMemoryGame() {
    const gameContainer = document.getElementById('memory-game');
    if (!gameContainer) return;

    const FLIP_BACK_MS = 1200;
    let level = Number(gameContainer.dataset.startLevel) || 1;
    let deck = [];
    let opened = [];
    let turns = 0;
    let found = 0;
    let flipTimer = null;

    const find = selector => gameContainer.querySelector(selector);

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2>しんけいすいじゃく</h2>
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <p class="memory-message" aria-live="polite"></p>
            <div class="memory-board"></div>
            <button type="button" class="speak-btn memory-restart">🔄 もういちど</button>
        `;
        const selector = find('.level-selector');
        MEMORY_LEVELS.forEach(({ label }, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.level = String(index + 1);
            button.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            button.addEventListener('click', () => {
                level = index + 1;
                startGame();
            });
            selector.appendChild(button);
        });
        find('.memory-restart').addEventListener('click', startGame);
    }

    function startGame() {
        clearTimeout(flipTimer);
        deck = createMemoryDeck(level);
        opened = [];
        turns = 0;
        found = 0;
        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        find('.memory-message').textContent = level === 3
            ? 'なかよしの 2まいを みつけよう！' : 'おなじ ものを 2まい みつけよう！';

        const board = find('.memory-board');
        board.textContent = '';
        deck.forEach((card, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'memory-card';
            button.addEventListener('click', () => openCard(card, button));
            board.appendChild(button);
            card.button = button;
            card.position = index + 1;
            hide(card);
        });
    }

    function hide(card) {
        card.button.classList.remove('open', 'word');
        card.button.textContent = '？';
        card.button.setAttribute('aria-label', `${card.position}ばんめの カード`);
    }

    function openCard(card, button) {
        if (button.classList.contains('open')) return;
        if (opened.length === 2) {
            // まちがえた 2 枚が開いたままでも、次のカードをめくれるようにする
            clearTimeout(flipTimer);
            closeOpened();
        }
        button.classList.add('open');
        button.classList.toggle('word', card.isWord);
        button.textContent = card.face;
        button.setAttribute('aria-label', card.name);
        opened.push(card);

        if (opened.length === 1) {
            // ことばのカードは、自分で読めるように読み上げない
            if (!card.isWord) speak(card.name);
            return;
        }

        turns++;
        const [first, second] = opened;
        if (first.pair !== second.pair) {
            find('.memory-message').textContent = 'ちがったね。どこに あったか おぼえておこう！';
            flipTimer = setTimeout(closeOpened, FLIP_BACK_MS);
            return;
        }

        opened = [];
        found++;
        [first, second].forEach(c => c.button.classList.add('matched'));
        const isEnd = found === deck.length / 2;
        find('.memory-message').textContent = isEnd
            ? `ぜんぶ そろった！ ${turns}かいで できたよ 🎉` : `そろった！ ${second.message}`;
        speak(isEnd ? 'ぜんぶ そろった！すごいね。' : `そろった！${second.message}`);
    }

    function closeOpened() {
        opened.forEach(hide);
        opened = [];
    }

    buildUI();
    startGame();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initMemoryGame);
}

if (typeof module !== 'undefined') {
    module.exports = { initMemoryGame, createMemoryDeck };
}
