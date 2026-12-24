/**
 * なかまさがしゲーム（3〜4歳）
 *
 * レベル 1「なかま」      : 「くだもの はどれかな？」
 * レベル 2「なかまはずれ」: 3 つは同じ仲間。1 つだけ違うものを見つける
 * レベル 3「なぞなぞ」    : 「そらを とぶのは どれかな？」性質で考える
 */
const CLASSIFICATION_CATEGORIES = {
    fruit: {
        label: 'くだもの',
        items: [['🍎', 'りんご'], ['🍌', 'バナナ'], ['🍇', 'ぶどう'], ['🍓', 'いちご'], ['🍊', 'みかん'], ['🍑', 'もも'], ['🍒', 'さくらんぼ']],
    },
    vegetable: {
        label: 'やさい',
        items: [['🥕', 'にんじん'], ['🥦', 'ブロッコリー'], ['🍆', 'なす'], ['🥒', 'きゅうり'], ['🧅', 'たまねぎ'], ['🥔', 'じゃがいも']],
    },
    vehicle: {
        label: 'のりもの',
        items: [['🚗', 'くるま'], ['✈️', 'ひこうき'], ['🚌', 'バス'], ['🚲', 'じてんしゃ'], ['🚢', 'ふね'], ['🚒', 'しょうぼうしゃ'], ['🚁', 'ヘリコプター']],
    },
    animal: {
        label: 'どうぶつ',
        items: [['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐰', 'うさぎ'], ['🐻', 'くま'], ['🐘', 'ぞう'], ['🦁', 'ライオン'], ['🐼', 'パンダ']],
    },
    clothes: {
        label: 'みにつけるもの',
        items: [['👕', 'シャツ'], ['👖', 'ズボン'], ['🧦', 'くつした'], ['👟', 'くつ'], ['🧤', 'てぶくろ'], ['👗', 'ワンピース']],
    },
    instrument: {
        label: 'がっき',
        items: [['🎹', 'ピアノ'], ['🥁', 'たいこ'], ['🎸', 'ギター'], ['🎺', 'トランペット'], ['🎻', 'バイオリン']],
    },
    stationery: {
        label: 'かいたり つくったりする どうぐ',
        items: [['✏️', 'えんぴつ'], ['✂️', 'はさみ'], ['🖍️', 'クレヨン'], ['📏', 'じょうぎ'], ['🖌️', 'ふで']],
    },
};

const CLASSIFICATION_RIDDLES = [
    { question: 'そらを とぶのは どれかな？', yes: [['✈️', 'ひこうき'], ['🚁', 'ヘリコプター'], ['🦋', 'ちょうちょ'], ['🐝', 'はち']], no: [['🚗', 'くるま'], ['🐘', 'ぞう'], ['🚢', 'ふね'], ['🐟', 'さかな'], ['🐢', 'かめ']] },
    { question: 'うみの なかに いるのは どれかな？', yes: [['🐙', 'たこ'], ['🐬', 'いるか'], ['🦈', 'さめ'], ['🐳', 'くじら']], no: [['🦁', 'ライオン'], ['🐰', 'うさぎ'], ['🐔', 'にわとり'], ['🐵', 'さる'], ['🐘', 'ぞう']] },
    { question: 'さわると つめたいのは どれかな？', yes: [['🍦', 'ソフトクリーム'], ['🧊', 'こおり'], ['⛄', 'ゆきだるま']], no: [['🔥', 'ひ'], ['🍵', 'あつい おちゃ'], ['🍜', 'ラーメン'], ['☀️', 'おひさま']] },
    { question: 'あめの ひに つかうのは どれかな？', yes: [['☔', 'かさ']], no: [['🕶️', 'サングラス'], ['🎸', 'ギター'], ['🍎', 'りんご'], ['🧸', 'ぬいぐるみ']] },
    { question: 'あしが 4ほん あるのは どれかな？', yes: [['🐕', 'いぬ'], ['🐎', 'うま'], ['🐄', 'うし'], ['🐘', 'ぞう']], no: [['🐓', 'にわとり'], ['🐟', 'さかな'], ['🐍', 'へび'], ['🐙', 'たこ']] },
    { question: 'たまごから うまれるのは どれかな？', yes: [['🐔', 'にわとり'], ['🐢', 'かめ'], ['🐧', 'ペンギン'], ['🐸', 'かえる']], no: [['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐘', 'ぞう'], ['🐼', 'パンダ']] },
    { question: 'じかんが わかるのは どれかな？', yes: [['⏰', 'めざましどけい'], ['⌚', 'うでどけい']], no: [['🧦', 'くつした'], ['🥕', 'にんじん'], ['🚲', 'じてんしゃ'], ['🪑', 'いす']] },
    { question: 'おとが なるのは どれかな？', yes: [['🥁', 'たいこ'], ['🔔', 'すず'], ['🎺', 'トランペット'], ['🎹', 'ピアノ']], no: [['🍌', 'バナナ'], ['🧦', 'くつした'], ['📏', 'じょうぎ'], ['🌷', 'チューリップ']] },
];

const CLASSIFICATION_LEVELS = ['なかま', 'なかまはずれ', 'なぞなぞ'];

function initClassificationGame() {
    const gameContainer = document.getElementById('classification-game');
    if (!gameContainer) {
        return;
    }

    let level = 1;
    let round = null;
    let lastKey = null;
    let answered = false;
    let missed = false;
    let nextTimer = null;

    const review = typeof window.createReviewQueue === 'function'
        ? window.createReviewQueue('classification-game') : null;
    const progress = window.gameProgress
        ? window.gameProgress.createSession('classification-game', { flushEvery: 5 }) : null;

    /** 最初の回答だけを、学習きろくと復習に残す。苦手を克服したら true */
    function recordFirstAnswer(key, isCorrect) {
        if (progress) progress.answer(isCorrect);
        return review ? review.record(key, isCorrect) : false;
    }

    function speak(text) {
        if (typeof window.speakJapanese === 'function') {
            window.speakJapanese(text);
        }
    }

    function shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    const pick = array => array[Math.floor(Math.random() * array.length)];
    const toItem = ([emoji, name], isCorrect, hint) => ({ emoji, name, isCorrect, hint });

    /** 同じお題でも、レベルが違えば別の問題として覚える */
    const reviewKey = key => `${level}:${key}`;

    /** 直前と同じお題を避けて選ぶ */
    function pickKey(keys) {
        const notLast = keys.filter(key => key !== lastKey);
        lastKey = pick(review ? review.narrow(notLast, reviewKey) : notLast);
        return lastKey;
    }

    function pickCategory() {
        const entries = Object.entries(CLASSIFICATION_CATEGORIES);
        const key = pickKey(entries.map(([k]) => k));
        return {
            target: entries.find(([k]) => k === key)[1],
            others: entries.filter(([k]) => k !== key).map(([, category]) => category),
        };
    }

    const roundMakers = {
        1: () => {
            const { target, others } = pickCategory();
            return {
                question: `${target.label} はどれかな？`,
                items: [
                    toItem(pick(target.items), true, target.label),
                    ...shuffle(others).slice(0, 3).map(c => toItem(pick(c.items), false, c.label)),
                ],
            };
        },
        2: () => {
            const { target, others } = pickCategory();
            const odd = pick(others);
            return {
                question: 'なかまはずれ はどれかな？',
                items: [
                    toItem(pick(odd.items), true, odd.label),
                    ...shuffle(target.items).slice(0, 3).map(i => toItem(i, false, target.label)),
                ],
            };
        },
        3: () => {
            const question = pickKey(CLASSIFICATION_RIDDLES.map(r => r.question));
            const riddle = CLASSIFICATION_RIDDLES.find(r => r.question === question);
            return {
                question,
                items: [
                    toItem(pick(riddle.yes), true, ''),
                    ...shuffle(riddle.no).slice(0, 3).map(i => toItem(i, false, '')),
                ],
            };
        },
    };

    function buildUI() {
        gameContainer.innerHTML = `
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <h2 id="game-question"></h2>
            <button type="button" id="game-speak-btn" class="speak-btn">🔊 もんだいを きく</button>
            <div id="item-choices"></div>
            <p id="game-result"></p>
        `;
        const selector = gameContainer.querySelector('.level-selector');
        CLASSIFICATION_LEVELS.forEach((label, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.level = String(index + 1);
            button.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            button.addEventListener('click', () => {
                level = index + 1;
                setupNewRound();
                speak(round.question);
            });
            selector.appendChild(button);
        });
        document.getElementById('game-speak-btn').addEventListener('click', () => speak(round.question));
    }

    function setupNewRound() {
        clearTimeout(nextTimer);
        answered = false;
        missed = false;
        round = roundMakers[level]();

        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        document.getElementById('game-question').textContent = round.question;
        document.getElementById('game-result').textContent = '';

        const choicesContainer = document.getElementById('item-choices');
        choicesContainer.innerHTML = '';
        shuffle(round.items).forEach(item => {
            const choiceElement = document.createElement('button');
            choiceElement.type = 'button';
            choiceElement.classList.add('item-choice');
            choiceElement.textContent = item.emoji;
            choiceElement.dataset.correct = String(item.isCorrect);
            choiceElement.setAttribute('aria-label', item.name);
            choiceElement.addEventListener('click', () => checkAnswer(item));
            choicesContainer.appendChild(choiceElement);
        });
    }

    function checkAnswer(item) {
        if (answered) return;

        const resultElement = document.getElementById('game-result');
        const explanation = item.hint ? `${item.name}は ${item.hint} だよ。` : `${item.name}だね。`;

        if (!item.isCorrect) {
            if (!missed) recordFirstAnswer(reviewKey(lastKey), false);
            missed = true;
            resultElement.textContent = `${explanation}もういちど さがしてみよう！`;
            speak(resultElement.textContent);
            return;
        }

        answered = true;
        const overcame = !missed && recordFirstAnswer(reviewKey(lastKey), true);
        const praise = overcame ? 'にがてを こくふくしたね！' : '';
        resultElement.textContent = `せいかい！${explanation}${praise} 🎉`;
        speak(`せいかい！${explanation}${praise}`);
        nextTimer = setTimeout(() => {
            setupNewRound();
            // ほかのゲームに切り替えたあとは読み上げない
            const section = gameContainer.closest('.game-section');
            if (!section || section.classList.contains('active')) speak(round.question);
        }, 3500);
    }

    buildUI();
    setupNewRound();
}

// Browser environment
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initClassificationGame);
}

// Node.js for testing
if (typeof module !== 'undefined') {
    module.exports = { initClassificationGame, CLASSIFICATION_CATEGORIES, CLASSIFICATION_RIDDLES };
}
