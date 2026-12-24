/**
 * いくつと いくつ（たし算・ひき算につながる、数の分け方のゲーム）
 * Number Bonds for ages 5-6
 *
 * レベル 1「5を つくろう」  : あといくつで 5 になるか
 * レベル 2「10を つくろう」 : あといくつで 10 になるか（くり上がりの土台）
 * レベル 3「あわせて」      : 10 までの たし算
 * レベル 4「のこりは」      : 10 までの ひき算
 */
const NUMBER_BOND_LEVELS = ['5を つくろう', '10を つくろう', 'あわせて いくつ', 'のこりは いくつ'];

/**
 * 1 問を作る。
 * @returns {{question: string, cells: Array<'on'|'other'|'off'|'gone'>, answer: number, choices: number[], formula: string, why: string}}
 *   cells は、画面にならべる丸。on: ある, other: もう一方の色, off: まだない, gone: なくなった
 */
function createNumberBondRound(level, random = Math.random) {
    const int = (min, max) => min + Math.floor(random() * (max - min + 1));
    const fill = (type, count) => Array(count).fill(type);
    let round;
    if (level <= 2) {
        const total = level === 1 ? 5 : 10;
        const have = int(1, total - 1);
        const answer = total - have;
        round = {
            question: `いま ${have}こ。あと いくつで ${total}に なる？`,
            cells: [...fill('on', have), ...fill('off', answer)],
            answer,
            formula: `${have} と ？ で ${total}`,
            why: `${have}と ${answer}で ${total}だね。`,
        };
    } else if (level === 3) {
        const total = int(2, 10);
        const a = int(1, total - 1);
        round = {
            question: `${a}こと ${total - a}こ。あわせて いくつ？`,
            cells: [...fill('on', a), ...fill('other', total - a)],
            answer: total,
            formula: `${a} + ${total - a} = ？`,
            why: `${a} たす ${total - a} は ${total}だね。`,
        };
    } else {
        const total = int(2, 10);
        const away = int(1, total - 1);
        round = {
            question: `${total}こ あって、${away}こ なくなったよ。のこりは いくつ？`,
            cells: [...fill('on', total - away), ...fill('gone', away)],
            answer: total - away,
            formula: `${total} - ${away} = ？`,
            why: `${total} ひく ${away} は ${total - away}だね。`,
        };
    }

    // まちがいの選択肢は、答えの近くの数から選ぶ
    const near = [-3, -2, -1, 1, 2, 3].map(d => round.answer + d).filter(n => n >= 1 && n <= 10);
    while (near.length > 3) near.splice(int(0, near.length - 1), 1);
    round.choices = [round.answer, ...near].sort((a, b) => a - b);
    return round;
}

function initNumberBonds() {
    const gameContainer = document.getElementById('number-bonds');
    if (!gameContainer) return;

    let level = 1;
    let round = null;
    let answered = false;
    let missed = false;
    let nextTimer = null;

    const progress = window.gameProgress
        ? window.gameProgress.createSession('number-bonds', { flushEvery: 5 }) : null;

    const find = selector => gameContainer.querySelector(selector);

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    /** ほかのゲームに切り替えたあとは読み上げない */
    function isShown() {
        const section = gameContainer.closest('.game-section');
        return !section || section.classList.contains('active');
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2>いくつと いくつ</h2>
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <p class="bond-question"></p>
            <button type="button" class="speak-btn bond-speak">🔊 もんだいを きく</button>
            <div class="bond-cells" aria-hidden="true"></div>
            <p class="bond-formula"></p>
            <div class="bond-choices"></div>
            <p class="bond-result" aria-live="polite"></p>
        `;
        const selector = find('.level-selector');
        NUMBER_BOND_LEVELS.forEach((label, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.level = String(index + 1);
            button.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            button.addEventListener('click', () => {
                level = index + 1;
                startRound();
                speak(round.question);
            });
            selector.appendChild(button);
        });
        find('.bond-speak').addEventListener('click', () => speak(round.question));
    }

    function startRound() {
        clearTimeout(nextTimer);
        answered = false;
        missed = false;
        const last = round && round.question;
        do {
            round = createNumberBondRound(level);
        } while (round.question === last);

        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        find('.bond-question').textContent = round.question;
        find('.bond-formula').textContent = round.formula;
        find('.bond-result').textContent = '';

        const cells = find('.bond-cells');
        cells.textContent = '';
        round.cells.forEach(type => {
            const cell = document.createElement('span');
            cell.className = `bond-cell ${type}`;
            cells.appendChild(cell);
        });

        const choices = find('.bond-choices');
        choices.textContent = '';
        round.choices.forEach(number => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'bond-choice';
            button.textContent = String(number);
            button.addEventListener('click', () => checkAnswer(number, button));
            choices.appendChild(button);
        });
    }

    function checkAnswer(number, button) {
        if (answered) return;
        const isCorrect = number === round.answer;
        if (!missed && progress) progress.answer(isCorrect);

        if (!isCorrect) {
            missed = true;
            button.disabled = true;
            find('.bond-result').textContent = 'まるを ひとつずつ かぞえてみよう！';
            speak('まるを ひとつずつ かぞえてみよう！');
            return;
        }

        answered = true;
        find('.bond-formula').textContent = round.formula.replace('？', String(round.answer));
        gameContainer.querySelectorAll('.bond-cell.off').forEach(cell => cell.classList.replace('off', 'other'));
        find('.bond-result').textContent = `せいかい！ ${round.why} 🎉`;
        speak(`せいかい！${round.why}`);
        nextTimer = setTimeout(() => {
            startRound();
            if (isShown()) speak(round.question);
        }, 3500);
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initNumberBonds);
}

if (typeof module !== 'undefined') {
    module.exports = { initNumberBonds, createNumberBondRound };
}
