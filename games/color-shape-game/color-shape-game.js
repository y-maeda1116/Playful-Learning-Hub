/**
 * いろ・かたちあそび（1〜2歳）
 * Color and Shape Game for ages 1-2
 *
 * 「あかは どれかな？」と読み上げ、いろ・かたち・おおきさを選ぶ。
 * 選択肢は 2 つから始め、1 回で正解し続けると 3 つになる。
 */
/** near は幼児が見まちがえやすい色。いっしょに出さない */
const COLOR_SHAPE_COLORS = [
    { name: 'あか', value: '#e53935', near: ['ピンク', 'オレンジ'] },
    { name: 'あお', value: '#1e6fe0', near: ['むらさき'] },
    { name: 'きいろ', value: '#fdd835', near: ['オレンジ'] },
    { name: 'みどり', value: '#2e9e44', near: [] },
    { name: 'ピンク', value: '#f48fb1', near: ['あか', 'むらさき'] },
    { name: 'オレンジ', value: '#fb8c00', near: ['あか', 'きいろ'] },
    { name: 'むらさき', value: '#8e24aa', near: ['あお', 'ピンク'] },
    { name: 'くろ', value: '#212121', near: [] },
];

const COLOR_SHAPE_SHAPES = [
    { name: 'まる', path: 'M50 6a44 44 0 1 0 0 88a44 44 0 1 0 0-88z' },
    { name: 'さんかく', path: 'M50 8L95 90H5z' },
    { name: 'しかく', path: 'M10 10H90V90H10z' },
    { name: 'ほし', path: 'M50 4L61.8 37.8L97.6 38.5L69 60.2L79.4 94.5L50 74L20.6 94.5L31 60.2L2.4 38.5L38.2 37.8z' },
    { name: 'ハート', path: 'M50 90C10 60 4 42 4 30A23 23 0 0 1 50 24A23 23 0 0 1 96 30C96 42 90 60 50 90z' },
];

const COLOR_SHAPE_STREAK_TO_LEVEL_UP = 3;

function initColorShapeGame() {
    const gameContainer = document.getElementById('color-shape-game');
    if (!gameContainer) return;

    let round = null;
    let choiceCount = 2;
    let streak = 0;
    let missed = false;
    let answered = false;

    const review = typeof window.createReviewQueue === 'function'
        ? window.createReviewQueue('color-shape-game') : null;
    const progress = window.gameProgress
        ? window.gameProgress.createSession('color-shape-game', { flushEvery: 5 }) : null;

    function recordFirstAnswer(isCorrect) {
        if (progress) progress.answer(isCorrect);
        if (review) review.record(round.answer, isCorrect);
    }

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    const pick = array => array[Math.floor(Math.random() * array.length)];

    function shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    /** 聞かれていない性質（いろの問題ならかたち）は全部そろえて、迷わないようにする */
    function makeRound() {
        const targets = [
            ...COLOR_SHAPE_COLORS.map(color => ({ kind: 'color', name: color.name, color })),
            ...COLOR_SHAPE_SHAPES.map(shape => ({ kind: 'shape', name: shape.name, shape })),
            { kind: 'size', name: 'おおきいの' },
            { kind: 'size', name: 'ちいさいの' },
        ].filter(target => !round || target.name !== round.answer);
        const target = pick(review ? review.narrow(targets, t => t.name) : targets);

        const color = pick(COLOR_SHAPE_COLORS);
        const shape = pick(COLOR_SHAPE_SHAPES);
        let choices;
        if (target.kind === 'color') {
            // まちがいの色どうしも見分けやすい組にする
            const picked = [target.color];
            shuffle(COLOR_SHAPE_COLORS).forEach(c => {
                if (picked.length < choiceCount && picked.every(p => p !== c && !p.near.includes(c.name))) picked.push(c);
            });
            choices = picked.map(c => ({ name: c.name, color: c, shape, size: 100 }));
        } else if (target.kind === 'shape') {
            const others = shuffle(COLOR_SHAPE_SHAPES.filter(s => s !== target.shape)).slice(0, choiceCount - 1);
            choices = [target.shape, ...others].map(s => ({ name: s.name, color, shape: s, size: 100 }));
        } else {
            choices = [
                { name: 'おおきいの', color, shape, size: 120 },
                { name: 'ちいさいの', color, shape, size: 50 },
            ];
        }
        return { answer: target.name, question: `${target.name}は どれかな？`, choices: shuffle(choices) };
    }

    function drawShape({ color, shape, size }) {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', shape.path);
        path.setAttribute('fill', color.value);
        svg.appendChild(path);
        return svg;
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2 class="color-shape-question"></h2>
            <button type="button" class="speak-btn">🔊 きく</button>
            <div class="color-shape-choices"></div>
            <p class="color-shape-result" aria-live="polite"></p>
        `;
        gameContainer.querySelector('.speak-btn').addEventListener('click', () => speak(round.question));
    }

    function startRound() {
        missed = false;
        answered = false;
        round = makeRound();
        gameContainer.querySelector('.color-shape-question').textContent = round.question;
        gameContainer.querySelector('.color-shape-result').textContent = '';
        const choices = gameContainer.querySelector('.color-shape-choices');
        choices.textContent = '';
        round.choices.forEach(choice => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'color-shape-choice';
            button.dataset.name = choice.name;
            button.setAttribute('aria-label', choice.name);
            button.appendChild(drawShape(choice));
            button.addEventListener('click', () => checkAnswer(choice));
            choices.appendChild(button);
        });
    }

    function checkAnswer(choice) {
        if (answered) return;
        const result = gameContainer.querySelector('.color-shape-result');

        if (choice.name !== round.answer) {
            if (!missed) recordFirstAnswer(false);
            missed = true;
            streak = 0;
            result.textContent = `それは ${choice.name}。${round.question}`;
            speak(result.textContent);
            return;
        }

        answered = true;
        result.textContent = `せいかい！ ${choice.name} だね 🎉`;
        speak(`せいかい！${choice.name}、だね。`);
        if (!missed) {
            recordFirstAnswer(true);
            streak++;
            if (streak >= COLOR_SHAPE_STREAK_TO_LEVEL_UP) choiceCount = 3;
        }
        setTimeout(() => {
            startRound();
            // ほかのゲームに切り替えたあとは読み上げない
            const section = gameContainer.closest('.game-section');
            if (!section || section.classList.contains('active')) speak(round.question);
        }, 3000);
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initColorShapeGame);
}

if (typeof module !== 'undefined') {
    module.exports = { initColorShapeGame, COLOR_SHAPE_COLORS };
}
