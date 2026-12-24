/**
 * 図形パズルゲーム（5〜6歳）
 * Shape Puzzle Game for ages 5-6
 *
 * かげの形を見て、どのかたちを組み合わせるとできるかを選ぶ。
 * 答えると、かげの中に組み合わせ方が見える。
 */
const SHAPE_PIECES = new Map(Object.entries({
    triangle: { w: 60, h: 60, d: 'M0 0V60H60z' },
    square: { w: 60, h: 60, d: 'M0 0H60V60H0z' },
    half: { w: 60, h: 30, d: 'M0 30A30 30 0 0 1 60 30z' },
    cone: { w: 60, h: 80, d: 'M0 0H60L30 80z' },
    roof: { w: 60, h: 45, d: 'M30 0L60 45H0z' },
    tall: { w: 60, h: 90, d: 'M0 0H60V90H0z' },
    trunk: { w: 20, h: 30, d: 'M0 0H20V30H0z' },
    long: { w: 120, h: 40, d: 'M0 0H120V40H0z' },
    wheel: { w: 30, h: 30, d: 'M15 0A15 15 0 0 1 15 30A15 15 0 0 1 15 0z' },
}));

/** parts は [ピース, かげの中での置き方（SVG の transform）] */
const SHAPE_PUZZLES = [
    { name: 'ましかく', w: 60, h: 60, parts: [['triangle', ''], ['triangle', 'rotate(180 30 30)']] },
    { name: 'おおきい さんかく', w: 120, h: 60, parts: [['triangle', 'translate(60 0) scale(-1 1)'], ['triangle', 'translate(60 0)']] },
    { name: 'まる', w: 60, h: 60, parts: [['half', ''], ['half', 'rotate(180 30 30)']] },
    { name: 'ながしかく', w: 120, h: 60, parts: [['square', ''], ['square', 'translate(60 0)']] },
    { name: 'いえ', w: 60, h: 105, parts: [['roof', ''], ['square', 'translate(0 45)']] },
    { name: 'アイス', w: 60, h: 110, parts: [['half', ''], ['cone', 'translate(0 30)']] },
    { name: 'ロケット', w: 60, h: 135, parts: [['roof', ''], ['tall', 'translate(0 45)']], hard: true },
    { name: 'ヨット', w: 60, h: 90, parts: [['triangle', ''], ['half', 'translate(0 60) rotate(180 30 15)']], hard: true },
    { name: 'き', w: 60, h: 120, parts: [['roof', ''], ['roof', 'translate(0 45)'], ['trunk', 'translate(20 90)']], hard: true },
    { name: 'くるま', w: 120, h: 70, parts: [['long', ''], ['wheel', 'translate(15 40)'], ['wheel', 'translate(75 40)']], hard: true },
];

const SHAPE_COLORS = ['#ef5350', '#42a5f5', '#ffca28'];

/** ピースの組み合わせが同じかを比べるための名前 */
const shapePartsKey = puzzle => puzzle.parts.map(([piece]) => piece).sort().join('+');

function initShapePuzzle() {
    const gameContainer = document.getElementById('shape-puzzle-game');
    if (!gameContainer) return;

    let currentPuzzle = null;
    let score = 0;
    let answered = false;

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    /** ほかのゲームに切り替えたあとは読み上げない */
    function isShown() {
        const section = gameContainer.closest('.game-section');
        return !section || section.classList.contains('active');
    }

    function shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function createSvg(width, height, scale) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', `-3 -3 ${width + 6} ${height + 6}`);
        svg.setAttribute('width', String((width + 6) * scale));
        svg.setAttribute('height', String((height + 6) * scale));
        svg.setAttribute('aria-hidden', 'true');
        return svg;
    }

    function addPiece(svg, piece, transform, fill, stroke) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', SHAPE_PIECES.get(piece).d);
        if (transform) path.setAttribute('transform', transform);
        path.setAttribute('fill', fill);
        path.setAttribute('stroke', stroke);
        path.setAttribute('stroke-width', '1.5');
        svg.appendChild(path);
    }

    /** かげ。solved のときは、組み合わせ方が分かるように色を分ける */
    function drawTarget(puzzle, solved) {
        const svg = createSvg(puzzle.w, puzzle.h, 1.5);
        puzzle.parts.forEach(([piece, transform], i) => {
            const shadow = '#546e7a';
            addPiece(svg, piece, transform, solved ? SHAPE_COLORS[i] : shadow, solved ? '#fff' : shadow);
        });
        return svg;
    }

    /** ピースを横に並べた絵 */
    function drawPieces(puzzle) {
        const gap = 14;
        const pieces = puzzle.parts.map(([piece]) => ({ piece, ...SHAPE_PIECES.get(piece) }));
        const width = pieces.reduce((sum, p) => sum + p.w, 0) + gap * (pieces.length - 1);
        const height = Math.max(...pieces.map(p => p.h));
        const svg = createSvg(width, height, 0.9);
        let x = 0;
        pieces.forEach((p, i) => {
            addPiece(svg, p.piece, `translate(${x} ${height - p.h})`, SHAPE_COLORS[i], '#fff');
            x += p.w + gap;
        });
        return svg;
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <div class="shape-header">
                <h2>ずけいパズル</h2>
                <span class="shape-score" id="shape-score-display">スコア: 0</span>
            </div>
            <div class="shape-target-area">
                <div class="shape-target-name"></div>
                <div class="shape-target-picture"></div>
            </div>
            <p class="shape-prompt">どの かたちを あわせると できるかな？</p>
            <button type="button" class="speak-btn">🔊 もんだいを きく</button>
            <div class="shape-choices-area"></div>
            <p class="shape-feedback" id="shape-feedback"></p>
        `;
        gameContainer.querySelector('.speak-btn').addEventListener('click', askQuestion);
    }

    function askQuestion() {
        speak(`${currentPuzzle.name}。どの かたちを あわせると できるかな？`);
    }

    function setupNewRound() {
        answered = false;
        const available = SHAPE_PUZZLES.filter(p => p !== currentPuzzle && (score >= 5 || !p.hard));
        currentPuzzle = available[Math.floor(Math.random() * available.length)];

        gameContainer.querySelector('.shape-feedback').textContent = '';
        gameContainer.querySelector('.shape-target-name').textContent = currentPuzzle.name;
        gameContainer.querySelector('.shape-target-picture').replaceChildren(drawTarget(currentPuzzle, false));

        // まちがいの選択肢は、組み合わせが違うものを 2 つ
        const choices = [currentPuzzle];
        shuffle(SHAPE_PUZZLES).forEach(puzzle => {
            if (choices.length < 3 && !choices.some(c => shapePartsKey(c) === shapePartsKey(puzzle))) {
                choices.push(puzzle);
            }
        });

        const choicesArea = gameContainer.querySelector('.shape-choices-area');
        choicesArea.textContent = '';
        shuffle(choices).forEach(puzzle => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'shape-choice-btn';
            btn.dataset.parts = shapePartsKey(puzzle);
            btn.setAttribute('aria-label', `${puzzle.parts.length}つの かたち`);
            btn.appendChild(drawPieces(puzzle));
            btn.addEventListener('click', () => checkAnswer(puzzle, btn));
            choicesArea.appendChild(btn);
        });
    }

    function checkAnswer(puzzle, button) {
        if (answered) return;
        const feedbackEl = gameContainer.querySelector('.shape-feedback');

        if (puzzle !== currentPuzzle) {
            button.classList.add('incorrect');
            button.disabled = true;
            feedbackEl.textContent = 'ちがうみたい。ほかの かたちを ためしてみよう！';
            feedbackEl.style.color = '#c62828';
            speak(feedbackEl.textContent);
            return;
        }

        answered = true;
        score++;
        button.classList.add('correct');
        gameContainer.querySelector('.shape-target-picture').replaceChildren(drawTarget(currentPuzzle, true));
        gameContainer.querySelector('.shape-score').textContent = `スコア: ${score}`;
        feedbackEl.textContent = `せいかい！ ${currentPuzzle.name}が できたね 🧩✨`;
        feedbackEl.style.color = '#2e7d32';
        speak(`せいかい！${currentPuzzle.name}が できたね。`);
        setTimeout(() => {
            setupNewRound();
            if (isShown()) askQuestion();
        }, 3500);
    }

    buildUI();
    setupNewRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initShapePuzzle);
}

if (typeof module !== 'undefined') {
    module.exports = { initShapePuzzle, SHAPE_PUZZLES, SHAPE_PIECES };
}
