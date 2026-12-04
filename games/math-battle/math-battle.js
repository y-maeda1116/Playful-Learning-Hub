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

    function startGame() {
        gameContainer.innerHTML = `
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
                        <input type="number" id="answer-input" />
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

        spawnNewMonster();
    }

    function spawnNewMonster() {
        monsterEmoji = monsters[Math.floor(Math.random() * monsters.length)];
        maxMonsterHP = Math.floor(Math.random() * 3) + 2; // HP: 2 to 4
        monsterHP = maxMonsterHP;
        document.getElementById('battle-message').textContent = `あ！ ${monsterEmoji} があらわれた！`;
        askNewQuestion();
    }

    function askNewQuestion() {
        transitioning = false;
        let num1 = Math.floor(Math.random() * 20) + 1;
        let num2 = Math.floor(Math.random() * 20) + 1;
        const operator = Math.random() > 0.5 ? '+' : '-';

        if (operator === '-' && num1 < num2) {
            [num1, num2] = [num2, num1];
        }

        const answer = operator === '+' ? num1 + num2 : num1 - num2;
        currentProblem = { text: `${num1} ${operator} ${num2} = ?`, answer: answer };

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
            battleMessageEl.textContent = 'せいかい！モンスターに１のダメージ！';
            monsterHP--;

            if (monsterHP <= 0) {
                progress.flush();
                battleMessageEl.textContent = `やったー！ ${monsterEmoji} をやっつけた！`;
                setTimeout(spawnNewMonster, 2000);
            } else {
                setTimeout(askNewQuestion, 1500);
            }
        } else {
            battleMessageEl.textContent = 'ざんねん、こうげきがはずれた！もういちど！';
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
    module.exports = { initMathBattleGame };
}
