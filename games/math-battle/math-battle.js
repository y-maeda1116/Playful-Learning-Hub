/**
 * モンスター算数バトル
 * Math Battle for ages 7-8
 *
 * レベル 1「20まで」    : 20 までの たしざん・ひきざん
 * レベル 2「100まで」   : 2 けたの たしざん・ひきざん
 * レベル 3「□は いくつ」: 8 + □ = 15 のように、もとの数を考える
 * レベル 4「おはなし」  : 文章を読んで、式を自分で考える
 */
const MATH_LEVELS = ['20まで', '100まで', '□は いくつ', 'おはなし'];

/**
 * おはなし問題。make は、問題文・答え・式の説明を返す。
 * int(min, max) は min 以上 max 以下の整数
 */
const MATH_STORIES = [
    int => {
        const [a, b] = [int(5, 30), int(3, 20)];
        return { text: `あめが ${a}こ あります。${b}こ もらいました。ぜんぶで なんこ？`, answer: a + b, why: `${a} + ${b} = ${a + b}` };
    },
    int => {
        const [a, b] = [int(15, 40), int(3, 14)];
        return { text: `どんぐりを ${a}こ ひろいました。${b}こ あげました。のこりは なんこ？`, answer: a - b, why: `${a} - ${b} = ${a - b}` };
    },
    int => {
        const [a, d] = [int(5, 20), int(2, 9)];
        return { text: `あかい ビーだまが ${a + d}こ、あおい ビーだまが ${a}こ。あかい ほうが なんこ おおい？`, answer: d, why: `${a + d} - ${a} = ${d}` };
    },
    int => {
        const [a, b] = [int(4, 15), int(3, 12)];
        return { text: `シールを ${b}まい あげたら、${a}まい のこりました。はじめに なんまい あった？`, answer: a + b, why: `のこりに、あげた ぶんを もどすよ。${a} + ${b} = ${a + b}` };
    },
    int => {
        const [a, b] = [int(3, 9), int(3, 9)];
        return { text: `ゆいさんは まえから ${a}ばんめ、うしろから ${b}ばんめです。みんなで なんにん？`, answer: a + b - 1, why: `ゆいさんを 2かい かぞえているから、1を ひくよ。${a} + ${b} - 1 = ${a + b - 1}` };
    },
    int => {
        const [a, b, c] = [int(10, 25), int(3, 9), int(3, 9)];
        return { text: `バスに ${a}にん のっています。${b}にん おりて、${c}にん のりました。いま なんにん？`, answer: a - b + c, why: `${a} - ${b} + ${c} = ${a - b + c}` };
    },
    int => {
        const [a, b] = [int(2, 5), int(2, 6)];
        return { text: `いちごが ${a}こずつ、${b}さらに のっています。ぜんぶで なんこ？`, answer: a * b, why: `${a}こを ${b}かい たすよ。${Array(b).fill(a).join(' + ')} = ${a * b}` };
    },
    int => {
        const [people, each] = [int(3, 5), int(2, 6)];
        return { text: `クッキー ${people * each}まいを、${people}にんで おなじ かずずつ わけます。ひとり なんまい？`, answer: each, why: `${each}まいずつ ${people}にんで、ちょうど ${people * each}まいに なるよ。` };
    },
    int => {
        const price = int(2, 9) * 10;
        return { text: `${price}えんの パンを かって、100えんだまを だしました。おつりは なんえん？`, answer: 100 - price, why: `100 - ${price} = ${100 - price}` };
    },
    int => {
        const [start, hours] = [int(1, 6), int(2, 5)];
        return { text: `${start}じから ${hours}じかん あそびました。いま なんじ？`, answer: start + hours, why: `${start} + ${hours} = ${start + hours}` };
    },
];

/** level（1〜4）の問題を 1 つ作る。why は、正解のあとに見せる説明（なければ null） */
function createMathProblem(level, random = Math.random) {
    const int = (min, max) => min + Math.floor(random() * (max - min + 1));
    if (level === 4) {
        return MATH_STORIES[int(0, MATH_STORIES.length - 1)](int);
    }

    const plus = random() < 0.5;
    // 小さいほう 2 つの数と、その合計
    const total = level === 2 ? int(21, 100) : int(2, 20);
    const part = level === 2 ? int(2, total - 2) : int(1, total - 1);
    const rest = total - part;

    if (level === 3) {
        // どの数をかくすかを変えて、たし算とひき算のつながりに気づけるようにする
        const [text, answer] = [
            [`${part} + □ = ${total}`, rest],
            [`□ + ${part} = ${total}`, rest],
            [`${total} - □ = ${rest}`, part],
            [`□ - ${part} = ${rest}`, total],
        ][int(0, 3)];
        return { text, answer, why: text.replace('□', String(answer)) };
    }
    return plus
        ? { text: `${part} + ${rest} = ?`, answer: total, why: null }
        : { text: `${total} - ${part} = ?`, answer: rest, why: null };
}

function initMathBattleGame() {
    const gameContainer = document.getElementById('math-battle-game');
    if (!gameContainer) {
        return;
    }

    const monsters = ['👹', '👻', '👾', '👽', '💀', '👺'];

    // 学習きろく（shared/game-progress）。未読み込みのページでも動くようにダミーで代替する
    // 1 セッション = モンスター 1 体との戦い（やっつけたら記録する）
    const progress = (typeof gameProgress !== 'undefined')
        ? gameProgress.createSession('math-battle')
        : { answer() {}, flush() {} };

    let monsterEmoji = '';
    let monsterHP = 0;
    let maxMonsterHP = 0;
    let currentProblem = null;
    // せいかい後、次の問題／モンスターが出るまで回答を受け付けない（同じ問題を何度も記録しない）
    let transitioning = false;
    let level = 1;
    let misses = 0;
    let nextTimer = null;

    function startGame() {
        gameContainer.innerHTML = `
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <div id="battle-screen">
                <div id="monster-area">
                    <div id="monster-emoji"></div>
                    <div id="hp-bar-container">
                        <div id="hp-bar"></div>
                    </div>
                    <p id="hp-text"></p>
                </div>
                <div id="player-area">
                    <div id="problem-area">
                        <span id="problem-text"></span>
                        <button type="button" class="speak-btn" id="math-speak-btn">🔊 もんだいを きく</button>
                        <input type="number" id="answer-input" inputmode="numeric" aria-label="こたえ" />
                        <button id="submit-answer-btn">こうげき！</button>
                    </div>
                </div>
            </div>
            <p id="battle-message"></p>
        `;
        document.getElementById('submit-answer-btn').addEventListener('click', checkAnswer);
        document.getElementById('answer-input').addEventListener('keyup', (event) => {
            if (event.key === 'Enter') {
                checkAnswer();
            }
        });

        const selector = gameContainer.querySelector('.level-selector');
        MATH_LEVELS.forEach((label, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.level = String(index + 1);
            button.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            button.addEventListener('click', () => {
                level = index + 1;
                spawnNewMonster();
            });
            selector.appendChild(button);
        });
        document.getElementById('math-speak-btn').addEventListener('click', () => {
            if (typeof window.speakJapanese === 'function') window.speakJapanese(currentProblem.text);
        });

        spawnNewMonster();
    }

    function spawnNewMonster() {
        clearTimeout(nextTimer);
        monsterEmoji = monsters[Math.floor(Math.random() * monsters.length)];
        maxMonsterHP = Math.floor(Math.random() * 3) + 2; // HP: 2 to 4
        monsterHP = maxMonsterHP;
        document.getElementById('battle-message').textContent = `あ！ ${monsterEmoji} があらわれた！`;
        askNewQuestion();
    }

    function askNewQuestion() {
        transitioning = false;
        misses = 0;
        const last = currentProblem && currentProblem.text;
        do {
            currentProblem = createMathProblem(level);
        } while (currentProblem.text === last);

        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        document.getElementById('problem-area').classList.toggle('story', level === 4);
        // 文章はよみあげられるようにする（式だけの問題では使わない）
        document.getElementById('math-speak-btn').hidden = level !== 4;
        updateDisplay();
    }

    function updateDisplay() {
        document.getElementById('monster-emoji').textContent = monsterEmoji;
        document.getElementById('hp-text').textContent = `HP: ${monsterHP} / ${maxMonsterHP}`;
        const hpBar = document.getElementById('hp-bar');
        const hpPercentage = (monsterHP / maxMonsterHP) * 100;
        hpBar.style.width = `${hpPercentage}%`;

        document.getElementById('problem-text').textContent = currentProblem.text;
        const answerInput = document.getElementById('answer-input');
        answerInput.value = '';
        answerInput.focus();
    }

    function checkAnswer() {
        if (transitioning) return;
        const answerInput = document.getElementById('answer-input');
        const playerAnswer = parseInt(answerInput.value, 10);
        const battleMessageEl = document.getElementById('battle-message');

        if (isNaN(playerAnswer)) {
            battleMessageEl.textContent = 'すうじをいれてね！';
            return;
        }

        const isCorrect = playerAnswer === currentProblem.answer;
        progress.answer(isCorrect);

        if (isCorrect) {
            transitioning = true;
            // 説明があるときは、読む時間をとる
            const why = currentProblem.why ? ` ${currentProblem.why}` : '';
            const wait = currentProblem.why ? 3500 : 1500;
            battleMessageEl.textContent = `せいかい！モンスターに１のダメージ！${why}`;
            monsterHP--;

            if (monsterHP <= 0) {
                progress.flush();
                battleMessageEl.textContent = `やったー！ ${monsterEmoji} をやっつけた！${why}`;
                nextTimer = setTimeout(spawnNewMonster, Math.max(wait, 2000));
            } else {
                nextTimer = setTimeout(askNewQuestion, wait);
            }
        } else {
            misses++;
            battleMessageEl.textContent = misses < 3
                ? 'ざんねん、こうげきがはずれた！もういちど！'
                : `こたえは ${currentProblem.answer} だよ。いれて こうげきしよう！`;
        }
        updateDisplay();
    }

    startGame();
}

// Browser environment
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initMathBattleGame);
}

// Node.js for testing
if (typeof module !== 'undefined') {
    module.exports = { initMathBattleGame, createMathProblem, MATH_STORIES };
}
