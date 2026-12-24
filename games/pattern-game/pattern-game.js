/**
 * つぎは なにかな？（ならびかたのきまりを見つけるゲーム）
 * Pattern Game for ages 3-6
 *
 * レベル 1「くりかえし」  : 🍎🍌🍎🍌🍎？
 * レベル 2「もっと くりかえし」: 🍎🍎🍌 や 🍎🍌🍇 のくりかえし
 * レベル 3「あなうめ」    : 途中が抜けたならび。数のならび（2 4 ？ 8 10）も出る
 * はじめのレベルは、コンテナの data-start-level で決める。
 */
const PATTERN_LEVELS = ['くりかえし', 'もっと くりかえし', 'あなうめ'];

/** 1 つのお題に使う絵の組。見分けやすいものだけを集める */
const PATTERN_ICON_SETS = [
    [['🍎', 'りんご'], ['🍌', 'バナナ'], ['🍇', 'ぶどう'], ['🍊', 'みかん']],
    [['🐶', 'いぬ'], ['🐸', 'かえる'], ['🐰', 'うさぎ'], ['🐼', 'パンダ']],
    [['🚗', 'くるま'], ['🚌', 'バス'], ['✈️', 'ひこうき'], ['🚢', 'ふね']],
    [['🔴', 'あか'], ['🔵', 'あお'], ['🟡', 'きいろ'], ['🟢', 'みどり']],
    [['⭐', 'ほし'], ['🌙', 'つき'], ['☀️', 'おひさま'], ['☁️', 'くも']],
];

/** くりかえしの形。数字は絵の番号 */
const PATTERN_UNITS = {
    1: [[0, 1]],
    2: [[0, 0, 1], [0, 1, 1], [0, 1, 2]],
    3: [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]],
};

/**
 * 1 問を作る。
 * @returns {{sequence: Array, hole: number, answer: Array, choices: Array}}
 *   sequence・choices の中身は [表示, 読み]。sequence[hole] が答え
 */
function createPatternRound(level, random = Math.random) {
    const int = n => Math.floor(random() * n);
    const shuffle = array => {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = int(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    if (level === 3 && int(2) === 0) {
        // 数のならび: 1 か 2 ずつ増える、または 1 ずつ減る
        const step = [1, 2, -1][int(3)];
        const start = step > 0 ? 1 + int(6) : 5 + int(6);
        const numbers = Array.from({ length: 5 }, (_, i) => start + step * i);
        const hole = 1 + int(4);
        const answer = numbers[hole];
        const wrongs = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map(d => answer + d)
            .filter(n => n > 0 && !numbers.includes(n));
        // となりの数も選択肢に入れて、ならびを見ないと答えられないようにする
        const neighbor = numbers[hole - 1];
        const toItem = n => [String(n), String(n)];
        return {
            sequence: numbers.map(toItem),
            hole,
            answer: toItem(answer),
            choices: shuffle([answer, neighbor, ...shuffle(wrongs).slice(0, 1)]).map(toItem),
        };
    }

    const icons = shuffle(PATTERN_ICON_SETS[int(PATTERN_ICON_SETS.length)]);
    const units = PATTERN_UNITS[level];
    const unit = units[int(units.length)];
    // きまりが分かるように、答えの前後に 2 回分のくりかえしを見せる
    const length = unit.length * 2 + 1 + (level === 1 ? int(2) : int(unit.length));
    const sequence = Array.from({ length }, (_, i) => icons[unit[i % unit.length]]);
    // あなうめでは、1 回目のくりかえしは全部見せて、そのあとのどこかを抜く
    const hole = level === 3 ? unit.length + int(length - unit.length) : length - 1;
    const used = [...new Set(unit)].map(i => icons[i]);
    const extra = icons.find(icon => !used.includes(icon));
    return {
        sequence,
        hole,
        answer: sequence[hole],
        choices: shuffle([...used, extra]),
    };
}

function initPatternGame() {
    const gameContainer = document.getElementById('pattern-game');
    if (!gameContainer) return;

    let level = Number(gameContainer.dataset.startLevel) || 1;
    let round = null;
    let answered = false;
    let missed = false;
    let nextTimer = null;

    const progress = window.gameProgress
        ? window.gameProgress.createSession('pattern-game', { flushEvery: 5 }) : null;

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    function questionSpeech() {
        const names = round.sequence.map((item, i) => (i === round.hole ? 'なにかな' : item[1]));
        return `${names.join('、')}。はてなに はいるのは どれかな？`;
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2>つぎは なにかな？</h2>
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <p class="pattern-question">？に はいるのは どれかな？</p>
            <button type="button" class="speak-btn">🔊 もんだいを きく</button>
            <div class="pattern-sequence"></div>
            <div class="pattern-choices"></div>
            <p class="pattern-result" aria-live="polite"></p>
        `;
        const selector = gameContainer.querySelector('.level-selector');
        PATTERN_LEVELS.forEach((label, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.level = String(index + 1);
            button.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            button.addEventListener('click', () => {
                level = index + 1;
                startRound();
            });
            selector.appendChild(button);
        });
        gameContainer.querySelector('.speak-btn').addEventListener('click', () => speak(questionSpeech()));
    }

    function startRound() {
        clearTimeout(nextTimer);
        answered = false;
        missed = false;
        round = createPatternRound(level);

        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        gameContainer.querySelector('.pattern-result').textContent = '';

        const sequence = gameContainer.querySelector('.pattern-sequence');
        sequence.textContent = '';
        round.sequence.forEach((item, i) => {
            const cell = document.createElement('span');
            cell.className = i === round.hole ? 'pattern-cell pattern-hole' : 'pattern-cell';
            cell.textContent = i === round.hole ? '？' : item[0];
            sequence.appendChild(cell);
        });

        const choices = gameContainer.querySelector('.pattern-choices');
        choices.textContent = '';
        round.choices.forEach(item => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'pattern-choice';
            button.textContent = item[0];
            button.setAttribute('aria-label', item[1]);
            button.addEventListener('click', () => checkAnswer(item, button));
            choices.appendChild(button);
        });
    }

    function checkAnswer(item, button) {
        if (answered) return;
        const result = gameContainer.querySelector('.pattern-result');
        const isCorrect = item[0] === round.answer[0];
        if (!missed && progress) progress.answer(isCorrect);

        if (!isCorrect) {
            missed = true;
            button.disabled = true;
            result.textContent = 'はじめから じゅんばんに みてみよう！';
            speak(result.textContent);
            return;
        }

        answered = true;
        const hole = gameContainer.querySelector('.pattern-hole');
        hole.textContent = item[0];
        hole.classList.add('filled');
        result.textContent = 'せいかい！ きまりを みつけたね 🎉';
        speak('せいかい！きまりを みつけたね。');
        nextTimer = setTimeout(startRound, 3000);
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initPatternGame);
}

if (typeof module !== 'undefined') {
    module.exports = { initPatternGame, createPatternRound };
}
