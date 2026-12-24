/**
 * どうぶつのなきごえクイズ（1〜2歳）
 *
 * 文字が読めなくても遊べるように、鳴き声と答えを読み上げる。
 * 選択肢は 2 つから始め、1 回で正解し続けると 3 つ、4 つに増える。
 */
const QUIZ_ANIMALS = [
    { name: 'いぬ', emoji: '🐶', cry: 'ワンワン' },
    { name: 'ねこ', emoji: '🐱', cry: 'ニャーニャー' },
    { name: 'ぞう', emoji: '🐘', cry: 'パオーン' },
    { name: 'ライオン', emoji: '🦁', cry: 'ガオー' },
    { name: 'うし', emoji: '🐮', cry: 'モーモー' },
    { name: 'ぶた', emoji: '🐷', cry: 'ブーブー' },
    { name: 'ひつじ', emoji: '🐑', cry: 'メーメー' },
    { name: 'うま', emoji: '🐴', cry: 'ヒヒーン' },
    { name: 'さる', emoji: '🐵', cry: 'ウキウキ' },
    { name: 'ねずみ', emoji: '🐭', cry: 'チューチュー' },
    { name: 'にわとり', emoji: '🐔', cry: 'コケコッコー' },
    { name: 'ひよこ', emoji: '🐥', cry: 'ピヨピヨ' },
    { name: 'あひる', emoji: '🦆', cry: 'ガーガー' },
    { name: 'ふくろう', emoji: '🦉', cry: 'ホーホー' },
    { name: 'かえる', emoji: '🐸', cry: 'ケロケロ' },
    { name: 'はち', emoji: '🐝', cry: 'ブンブン' },
];

const QUIZ_MIN_CHOICES = 2;
const QUIZ_MAX_CHOICES = 4;
/** この回数つづけて 1 回で正解すると、選択肢が 1 つ増える */
const QUIZ_STREAK_TO_LEVEL_UP = 3;

function initQuizGame() {
    const quizContainer = document.getElementById('animal-sounds-quiz');
    if (!quizContainer) {
        return;
    }

    const soundButton = document.getElementById('play-sound-button');
    const cryText = document.getElementById('cry-text');
    const animalChoices = document.getElementById('animal-choices');
    const resultMessage = document.getElementById('result-message');

    let correctAnimal = null;
    let choiceCount = QUIZ_MIN_CHOICES;
    let streak = 0;
    let missed = false;
    let answered = false;

    const review = typeof window.createReviewQueue === 'function'
        ? window.createReviewQueue('quiz') : null;
    const progress = window.gameProgress
        ? window.gameProgress.createSession('quiz', { flushEvery: 5 }) : null;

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

    function startQuiz() {
        if (!animalChoices) return;
        resultMessage.textContent = '';
        animalChoices.innerHTML = '';
        missed = false;
        answered = false;

        // 同じ動物が続けて出ないようにする
        const notLast = QUIZ_ANIMALS.filter(animal => animal !== correctAnimal);
        const candidates = review ? review.narrow(notLast, animal => animal.name) : notLast;
        correctAnimal = candidates[Math.floor(Math.random() * candidates.length)];
        cryText.textContent = `「${correctAnimal.cry}」`;

        const others = shuffle(QUIZ_ANIMALS.filter(animal => animal !== correctAnimal));
        const choices = shuffle([correctAnimal, ...others.slice(0, choiceCount - 1)]);
        choices.forEach(animal => {
            const choiceElement = document.createElement('button');
            choiceElement.type = 'button';
            choiceElement.classList.add('animal-choice');
            choiceElement.textContent = animal.emoji;
            choiceElement.dataset.name = animal.name;
            choiceElement.setAttribute('aria-label', animal.name);
            choiceElement.addEventListener('click', () => checkAnswer(animal));
            animalChoices.appendChild(choiceElement);
        });
    }

    function playCry() {
        speak(`${correctAnimal.cry}。だれの こえかな？`);
    }

    function checkAnswer(animal) {
        if (answered) return;

        if (animal !== correctAnimal) {
            if (!missed) recordFirstAnswer(correctAnimal.name, false);
            missed = true;
            streak = 0;
            resultMessage.textContent = `${animal.name}は「${animal.cry}」だよ。もういっかい！`;
            speak(`${animal.name}は、${animal.cry}、だよ。もういっかい！`);
            return;
        }

        answered = true;
        resultMessage.textContent = `せいかい！ ${animal.name}だね 🎉`;
        speak(`せいかい！${animal.name}だね。${animal.cry}！`);

        if (!missed) {
            recordFirstAnswer(correctAnimal.name, true);
            streak++;
            if (streak >= QUIZ_STREAK_TO_LEVEL_UP && choiceCount < QUIZ_MAX_CHOICES) {
                choiceCount++;
                streak = 0;
            }
        }
        setTimeout(() => {
            startQuiz();
            // ほかのゲームに切り替えたあとは読み上げない
            const section = quizContainer.closest('.game-section');
            if (!section || section.classList.contains('active')) playCry();
        }, 3500);
    }

    if (soundButton) {
        soundButton.addEventListener('click', playCry);
    }

    startQuiz();
}

// Browser environment
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initQuizGame);
}

// Node.js for testing
if (typeof module !== 'undefined') {
    module.exports = { initQuizGame, QUIZ_ANIMALS };
}
