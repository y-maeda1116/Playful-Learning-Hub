/**
 * ことばリレー（しりとり）ゲーム
 * Word Relay (Shiritori) Game for ages 5-8
 */

/**
 * しりとりに使うことば。「ん」で終わらないことばの最後の文字には、
 * 同じ難易度の中に、続けられることば（「ん」で終わらないもの）がかならずある
 */
const WORD_RELAY_EASY = [
    { word: 'いぬ', emoji: '🐶' },
    { word: 'ぬりえ', emoji: '🖍️' },
    { word: 'ぬいぐるみ', emoji: '🧸' },
    { word: 'えき', emoji: '🚉' },
    { word: 'きつね', emoji: '🦊' },
    { word: 'きのこ', emoji: '🍄' },
    { word: 'きりん', emoji: '🦒' },
    { word: 'ねこ', emoji: '🐱' },
    { word: 'ねずみ', emoji: '🐭' },
    { word: 'こあら', emoji: '🐨' },
    { word: 'こおり', emoji: '🧊' },
    { word: 'らっこ', emoji: '🦦' },
    { word: 'らいおん', emoji: '🦁' },
    { word: 'りす', emoji: '🐿️' },
    { word: 'りんご', emoji: '🍎' },
    { word: 'りぼん', emoji: '🎀' },
    { word: 'ごりら', emoji: '🦍' },
    { word: 'ごみばこ', emoji: '🗑️' },
    { word: 'すいか', emoji: '🍉' },
    { word: 'すし', emoji: '🍣' },
    { word: 'すずめ', emoji: '🐦' },
    { word: 'かさ', emoji: '☂️' },
    { word: 'かに', emoji: '🦀' },
    { word: 'かめ', emoji: '🐢' },
    { word: 'かい', emoji: '🐚' },
    { word: 'さかな', emoji: '🐟' },
    { word: 'さくら', emoji: '🌸' },
    { word: 'さい', emoji: '🦏' },
    { word: 'にわとり', emoji: '🐔' },
    { word: 'にく', emoji: '🥩' },
    { word: 'めがね', emoji: '👓' },
    { word: 'いちご', emoji: '🍓' },
    { word: 'いか', emoji: '🦑' },
    { word: 'いす', emoji: '🪑' },
    { word: 'いるか', emoji: '🐬' },
    { word: 'なす', emoji: '🍆' },
    { word: 'なし', emoji: '🍐' },
    { word: 'しか', emoji: '🦌' },
    { word: 'しまうま', emoji: '🦓' },
    { word: 'まいく', emoji: '🎤' },
    { word: 'まくら', emoji: '🛏️' },
    { word: 'くま', emoji: '🐻' },
    { word: 'くじら', emoji: '🐳' },
    { word: 'くつした', emoji: '🧦' },
    { word: 'くり', emoji: '🌰' },
    { word: 'くも', emoji: '☁️' },
    { word: 'たこ', emoji: '🐙' },
    { word: 'たいこ', emoji: '🥁' },
    { word: 'みかん', emoji: '🍊' },
    { word: 'みみ', emoji: '👂' },
    { word: 'みつばち', emoji: '🐝' },
    { word: 'ちきゅう', emoji: '🌏' },
    { word: 'うし', emoji: '🐮' },
    { word: 'うま', emoji: '🐴' },
    { word: 'うみ', emoji: '🌊' },
    { word: 'もり', emoji: '🌲' },
    { word: 'もも', emoji: '🍑' },
];

const WORD_RELAY_MEDIUM = [
    ...WORD_RELAY_EASY,
    { word: 'てぶくろ', emoji: '🧤' },
    { word: 'ろうそく', emoji: '🕯️' },
    { word: 'ろけっと', emoji: '🚀' },
    { word: 'つき', emoji: '🌙' },
    { word: 'はな', emoji: '🌷' },
    { word: 'はさみ', emoji: '✂️' },
    { word: 'ひこうき', emoji: '✈️' },
    { word: 'ふうせん', emoji: '🎈' },
    { word: 'ふね', emoji: '🚢' },
    { word: 'ほし', emoji: '⭐' },
    { word: 'とまと', emoji: '🍅' },
    { word: 'とけい', emoji: '⏰' },
    { word: 'あり', emoji: '🐜' },
    { word: 'おにぎり', emoji: '🍙' },
    { word: 'おばけ', emoji: '👻' },
    { word: 'けむし', emoji: '🐛' },
    { word: 'そり', emoji: '🛷' },
    { word: 'やま', emoji: '⛰️' },
    { word: 'ゆきだるま', emoji: '⛄' },
    { word: 'よっと', emoji: '⛵' },
    { word: 'わに', emoji: '🐊' },
    { word: 'くつ', emoji: '👟' },
    { word: 'さいころ', emoji: '🎲' },
    { word: 'たいよう', emoji: '☀️' },
    { word: 'かたつむり', emoji: '🐌' },
    { word: 'いと', emoji: '🧵' },
];

function initWordRelayGame() {
    const gameContainer = document.getElementById('word-relay-game');
    if (!gameContainer) return;

    let targetChar = null;
    let chain = [];
    let score = 0;
    let difficulty = 'easy';
    let gameActive = true;
    let isPlayerTurn = false;

    const wordDatabase = { easy: WORD_RELAY_EASY, medium: WORD_RELAY_MEDIUM };

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    /** ほかのゲームに切り替えたあとは読み上げない */
    function isShown() {
        const section = gameContainer.closest('.game-section');
        return !section || section.classList.contains('active');
    }

    /** 最近使ったことばを避ける。残らなければそのまま返す */
    function preferUnused(words) {
        const unused = words.filter(w => !chain.some(entry => entry.word === w.word));
        return unused.length > 0 ? unused : words;
    }

    function getLastChar(word) {
        return word.charAt(word.length - 1);
    }

    function getFirstChar(word) {
        return word.charAt(0);
    }

    function findWordsStartingWith(char, difficultyLevel) {
        const words = wordDatabase[difficultyLevel] || wordDatabase.easy;
        return words.filter(w => getFirstChar(w.word) === char && getLastChar(w.word) !== 'ん');
    }

    function buildUI() {
        gameContainer.textContent = '';

        const header = document.createElement('div');
        header.className = 'word-relay-header';

        const title = document.createElement('h2');
        title.textContent = 'ことばリレー';

        const scoreEl = document.createElement('span');
        scoreEl.className = 'word-relay-score';
        scoreEl.textContent = 'チェーン: 0';
        scoreEl.id = 'word-relay-score-display';

        header.appendChild(title);
        header.appendChild(scoreEl);
        gameContainer.appendChild(header);

        const chainArea = document.createElement('div');
        chainArea.className = 'word-relay-chain';
        chainArea.id = 'word-relay-chain';
        gameContainer.appendChild(chainArea);

        const targetArea = document.createElement('div');
        targetArea.className = 'word-relay-target';
        targetArea.id = 'word-relay-target';
        gameContainer.appendChild(targetArea);

        const choicesArea = document.createElement('div');
        choicesArea.className = 'word-relay-choices';
        choicesArea.id = 'word-relay-choices';
        gameContainer.appendChild(choicesArea);

        const feedbackEl = document.createElement('p');
        feedbackEl.className = 'word-relay-feedback';
        feedbackEl.id = 'word-relay-feedback';
        gameContainer.appendChild(feedbackEl);
    }

    function updateChainDisplay() {
        const chainArea = document.getElementById('word-relay-chain');
        chainArea.textContent = '';

        const displayChain = chain.slice(-6);
        displayChain.forEach((entry, i) => {
            const wordEl = document.createElement('span');
            wordEl.className = 'word-relay-word';
            wordEl.textContent = `${entry.emoji} ${entry.word}`;
            chainArea.appendChild(wordEl);

            if (i < displayChain.length - 1) {
                const arrow = document.createElement('span');
                arrow.className = 'word-relay-arrow';
                arrow.textContent = '→';
                chainArea.appendChild(arrow);
            }
        });
    }

    function computerTurn() {
        const feedbackEl = document.getElementById('word-relay-feedback');
        feedbackEl.textContent = '';

        let available;
        if (targetChar) {
            available = findWordsStartingWith(targetChar, difficulty);
        } else {
            const words = wordDatabase[difficulty] || wordDatabase.easy;
            available = words.filter(w => getLastChar(w.word) !== 'ん');
        }

        if (available.length === 0) {
            startNewGame();
            return;
        }

        const candidates = preferUnused(available);
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        chain.push({ word: chosen.word, emoji: chosen.emoji, player: 'computer' });
        targetChar = getLastChar(chosen.word);
        updateChainDisplay();

        const targetArea = document.getElementById('word-relay-target');
        targetArea.textContent = '';

        const nextCharDisplay = document.createElement('div');
        nextCharDisplay.className = 'word-relay-next-char';
        nextCharDisplay.textContent = `つぎは「${targetChar}」からはじまることば！`;
        targetArea.appendChild(nextCharDisplay);
        const announce = () => speak(`${chosen.word}。つぎは、「${targetChar}」から はじまる ことば！`);
        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'speak-btn';
        speakBtn.textContent = '🔊 きく';
        speakBtn.addEventListener('click', announce);
        targetArea.appendChild(speakBtn);
        // ページを開いた直後ではなく、遊びはじめてから読み上げる
        if (score > 0 && isShown()) announce();

        playerTurn();
    }

    function playerTurn() {
        isPlayerTurn = true;
        const words = wordDatabase[difficulty] || wordDatabase.easy;
        const shuffle = list => list.slice().sort(() => Math.random() - 0.5);
        const validWords = words.filter(w => getFirstChar(w.word) === targetChar);
        const safeWords = validWords.filter(w => getLastChar(w.word) !== 'ん');
        const others = words.filter(w => getFirstChar(w.word) !== targetChar);
        // 続くことばは 1 つだけにして、最初の文字をよく見て選ぶようにする。
        // 「ん」で終わることばがあれば、しりとりの決まりを考えるために混ぜる
        const trap = validWords.find(w => getLastChar(w.word) === 'ん');
        const base = [shuffle(preferUnused(safeWords))[0], ...(trap ? [trap] : [])];
        const choices = shuffle([...base, ...shuffle(others).slice(0, 4 - base.length)]);

        const choicesArea = document.getElementById('word-relay-choices');
        choicesArea.textContent = '';
        choices.forEach(entry => {
            const btn = document.createElement('button');
            btn.className = 'word-relay-choice-btn';
            btn.textContent = `${entry.emoji} ${entry.word}`;
            btn.addEventListener('click', () => handlePlayerChoice(entry, btn));
            choicesArea.appendChild(btn);
        });
    }

    function handlePlayerChoice(entry, buttonElement) {
        if (!gameActive || !isPlayerTurn) return;
        isPlayerTurn = false;

        const feedbackEl = document.getElementById('word-relay-feedback');
        const firstChar = getFirstChar(entry.word);
        const lastChar = getLastChar(entry.word);

        if (firstChar !== targetChar) {
            buttonElement.classList.add('incorrect');
            feedbackEl.textContent = `「${targetChar}」から はじまる ことばを えらんでね 💪`;
            feedbackEl.style.color = '#c62828';
            speak(`「${targetChar}」から はじまる ことばを えらんでね`);
            setTimeout(() => {
                if (gameActive) playerTurn();
            }, 1500);
            return;
        }

        chain.push({ word: entry.word, emoji: entry.emoji, player: 'player' });
        score++;
        updateChainDisplay();

        const scoreEl = document.getElementById('word-relay-score-display');
        scoreEl.textContent = `チェーン: ${score}`;

        if (lastChar === 'ん') {
            feedbackEl.textContent = '「ん」で おわる ことばは、しりとりが おわっちゃうよ！ 🔄';
            feedbackEl.style.color = '#1565c0';
            speak('んで おわると、しりとりが おわっちゃうよ！');
            chain = [];
            targetChar = null;
            setTimeout(() => {
                if (gameActive) computerTurn();
            }, 3500);
            return;
        }

        buttonElement.classList.add('correct');
        feedbackEl.textContent = 'つぎへ！ 🎉';
        feedbackEl.style.color = '#2e7d32';

        if (score > 0 && score % 8 === 0 && difficulty === 'easy') {
            difficulty = 'medium';
            feedbackEl.textContent = 'レベルアップ！ 🎊';
        }

        targetChar = lastChar;

        setTimeout(() => {
            if (gameActive) computerTurn();
        }, 1000);
    }

    function startNewGame() {
        chain = [];
        score = 0;
        targetChar = null;
        difficulty = 'easy';
        const scoreEl = document.getElementById('word-relay-score-display');
        scoreEl.textContent = 'チェーン: 0';
        computerTurn();
    }

    buildUI();
    startNewGame();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initWordRelayGame);
}

if (typeof module !== 'undefined') {
    module.exports = { initWordRelayGame, WORD_RELAY_EASY, WORD_RELAY_MEDIUM };
}
