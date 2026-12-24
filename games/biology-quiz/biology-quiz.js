/**
 * せいぶつクイズ（生物クイズ）
 * Biology Quiz for ages 5-6
 *
 * レベル 1「なまえ」: 動物・植物の絵文字を見て、名前を当てる
 * レベル 2「くらし」: 食べ物や住む場所など、生き物の暮らしを考える
 * レベル 3「ふしぎ」: 体のしくみなど、生き物のふしぎを知る
 * レベル 2・3 は答えのあとに理由を見せ、「つぎへ」を押すまで待つ。
 * 正解時は鳴き声(オノマトペ)表示とアニメーション、合成音でフィードバック。
 * 音声アセットは不要（AudioManager の合成音フォールバック）。
 */

/** 1 問目の候補。cry は鳴き声（ないものは null） */
const BIOLOGY_CREATURES = [
    { name: 'いぬ', emoji: '🐶', cry: 'ワンワン！' },
    { name: 'ねこ', emoji: '🐱', cry: 'ニャー！' },
    { name: 'ぞう', emoji: '🐘', cry: 'パオーン！' },
    { name: 'うさぎ', emoji: '🐰', cry: null },
    { name: 'ひまわり', emoji: '🌻', cry: null },
    { name: 'さくら', emoji: '🌸', cry: null },
    { name: 'ライオン', emoji: '🦁', cry: 'ガオー！' },
    { name: 'きりん', emoji: '🦒', cry: null },
    { name: 'パンダ', emoji: '🐼', cry: null },
    { name: 'コアラ', emoji: '🐨', cry: null },
    { name: 'しまうま', emoji: '🦓', cry: null },
    { name: 'ゴリラ', emoji: '🦍', cry: 'ウホウホ！' },
    { name: 'らくだ', emoji: '🐫', cry: null },
    { name: 'カンガルー', emoji: '🦘', cry: null },
    { name: 'はりねずみ', emoji: '🦔', cry: null },
    { name: 'ペンギン', emoji: '🐧', cry: null },
    { name: 'ふくろう', emoji: '🦉', cry: 'ホーホー！' },
    { name: 'フラミンゴ', emoji: '🦩', cry: null },
    { name: 'くじゃく', emoji: '🦚', cry: null },
    { name: 'わに', emoji: '🐊', cry: null },
    { name: 'かめ', emoji: '🐢', cry: null },
    { name: 'かえる', emoji: '🐸', cry: 'ケロケロ！' },
    { name: 'へび', emoji: '🐍', cry: null },
    { name: 'たこ', emoji: '🐙', cry: null },
    { name: 'いるか', emoji: '🐬', cry: null },
    { name: 'さめ', emoji: '🦈', cry: null },
    { name: 'かに', emoji: '🦀', cry: null },
    { name: 'ちょう', emoji: '🦋', cry: null },
    { name: 'はち', emoji: '🐝', cry: 'ブンブン！' },
    { name: 'てんとうむし', emoji: '🐞', cry: null },
    { name: 'かたつむり', emoji: '🐌', cry: null },
    { name: 'チューリップ', emoji: '🌷', cry: null },
    { name: 'きのこ', emoji: '🍄', cry: null },
    { name: 'サボテン', emoji: '🌵', cry: null },
];

/** レベル 2・3 の問題。answer が正解、wrongs がまちがいの選択肢 */
const BIOLOGY_QUESTIONS = {
    2: [
        { emoji: '🐼', question: 'パンダが よく たべるのは？', answer: 'たけ', wrongs: ['さかな', 'チーズ', 'はちみつ'], why: 'ささや たけを、なんじかんも かけて たべるよ。' },
        { emoji: '🐟', question: 'さかなは どこで いきを する？', answer: 'えら', wrongs: ['しっぽ', 'うろこ', 'ひれ'], why: 'みずに とけている さんそを、えらで とりこむよ。' },
        { emoji: '🐧', question: 'ペンギンが とくいなのは？', answer: 'およぐこと', wrongs: ['そらを とぶこと', 'きに のぼること', 'はやく はしること'], why: 'つばさを ひれのように つかって、すいすい およぐよ。' },
        { emoji: '🦉', question: 'おおくの ふくろうが えものを さがすのは いつ？', answer: 'よる', wrongs: ['あさごはんの とき', 'おひるの まんなか', 'おやつの じかん'], why: 'よるの くらい なかでも、おとを よく きいて えものを みつけるよ。' },
        { emoji: '🐝', question: 'みつばちが はなから あつめるのは？', answer: 'みつと かふん', wrongs: ['はっぱ', 'つち', 'こいし'], why: 'みつは すに もちかえって、はちみつに するよ。' },
        { emoji: '🐸', question: 'かえるの こどもは？', answer: 'おたまじゃくし', wrongs: ['ひよこ', 'いもむし', 'めだか'], why: 'おたまじゃくしに あしが はえて、かえるに なるよ。' },
        { emoji: '🦋', question: 'ちょうの こどもは？', answer: 'いもむし', wrongs: ['おたまじゃくし', 'ひよこ', 'めだか'], why: 'たまご、いもむし、さなぎの じゅんに そだって、ちょうに なるよ。' },
        { emoji: '🐫', question: 'らくだの こぶの なかに あるのは？', answer: 'しぼう', wrongs: ['みず', 'すな', 'くうき'], why: 'たべものが すくない ときの、えいように なるよ。' },
        { emoji: '🐨', question: 'コアラが おもに たべるのは？', answer: 'ユーカリの はっぱ', wrongs: ['バナナ', 'さかな', 'どんぐり'], why: 'ユーカリの はっぱを たべて、ながい じかん ねむるよ。' },
        { emoji: '🌱', question: 'たねが めを だすのに いるのは？', answer: 'みず', wrongs: ['さとう', 'しお', 'せっけん'], why: 'みずと くうきと、ちょうど いい あたたかさが いるよ。' },
        { emoji: '🐢', question: 'うみがめが たまごを うむのは どこ？', answer: 'すなはま', wrongs: ['うみの なか', 'きの うえ', 'かわの そこ'], why: 'すなに あなを ほって、たまごを うむよ。' },
        { emoji: '🐿️', question: 'りすは あきに ひろった きのみを どうする？', answer: 'かくして とっておく', wrongs: ['いろを ぬる', 'みんな すてる', 'かわに ながす'], why: 'たべものが すくない ふゆに そなえるんだよ。' },
    ],
    3: [
        { emoji: '🐙', question: 'たこの しんぞうは いくつ？', answer: '3つ', wrongs: ['1つ', '2つ', '10こ'], why: '3つの しんぞうで、からだと えらに ちを おくるよ。' },
        { emoji: '🐋', question: 'くじらは なんの なかま？', answer: 'ほにゅうるい', wrongs: ['さかな', 'とり', 'むし'], why: 'にんげんと おなじで、あかちゃんは おちちを のんで そだつよ。' },
        { emoji: '🕷️', question: 'くもの あしは なんぼん？', answer: '8ほん', wrongs: ['4ほん', '6ぽん', '10ぽん'], why: 'こんちゅうの あしは 6ぽん。くもは こんちゅうじゃ ないんだよ。' },
        { emoji: '🐜', question: 'ありの あしは なんぼん？', answer: '6ぽん', wrongs: ['4ほん', '8ほん', '10ぽん'], why: 'こんちゅうの あしは、みんな 6ぽんだよ。' },
        { emoji: '🦇', question: 'おおくの こうもりが くらくても とべるのは なぜ？', answer: 'おとの はねかえりを きくから', wrongs: ['ライトを もっているから', 'ほしを かぞえるから', 'めを つぶるのが すきだから'], why: 'じぶんで だした おとの はねかえりで、ものの ばしょが わかるよ。' },
        { emoji: '🏃', question: 'りくで いちばん はやく はしる どうぶつは？', answer: 'チーター', wrongs: ['ぞう', 'かめ', 'パンダ'], why: 'みじかい きょりなら、くるまくらい はやく はしれるよ。' },
        { emoji: '🌊', question: 'せかいで いちばん おおきい どうぶつは？', answer: 'シロナガスクジラ', wrongs: ['アフリカぞう', 'きりん', 'ひぐま'], why: 'ながさは 25メートルくらい。プールの はしから はしまで あるよ。' },
        { emoji: '🦎', question: 'とかげが しっぽを きるのは なぜ？', answer: 'てきから にげるため', wrongs: ['あそぶため', 'おなかが すいたから', 'ねむたいから'], why: 'てきが うごく しっぽを みている あいだに にげるよ。' },
        { emoji: '🌳', question: 'きの ねんりんを かぞえると わかるのは？', answer: 'きの とし', wrongs: ['きの なまえ', 'あしたの てんき', 'はっぱの かず'], why: 'きは ふとくなりながら、1ねんに ひとつずつ わを ふやすよ。' },
        { emoji: '🦈', question: 'さめの はは ぬけると どうなる？', answer: 'なんども はえてくる', wrongs: ['もう はえない', 'いしに なる', 'はなに なる'], why: 'うしろに ならんだ はが、つぎつぎ まえに でてくるよ。' },
        { emoji: '🦩', question: 'フラミンゴが ピンクいろなのは なぜ？', answer: 'たべものの いろの もと', wrongs: ['おひさまの ひかり', 'えのぐ', 'はずかしいから'], why: 'たべものに はいっている いろの もとで、はねが ピンクに なるよ。' },
        { emoji: '🥔', question: 'じゃがいもは どの ぶぶんを たべている？', answer: 'くき', wrongs: ['はな', 'はっぱ', 'たね'], why: 'つちの なかの くきに、えいようが たまって ふくらんだんだよ。' },
    ],
};

const BIOLOGY_LEVELS = ['なまえ', 'くらし', 'ふしぎ'];

function initBiologyQuiz() {
    const gameContainer = document.getElementById('biology-quiz');
    if (!gameContainer) return;

    let level = 1;
    let current = null;
    let nextTimer = null;
    let score = 0;
    let waitingForAnswer = false;

    // AudioManager（利用可能なら生成。合成音が鳴るためアセット不要）
    let audioManager = null;
    if (typeof window !== 'undefined' && typeof window.AudioManager === 'function') {
        try {
            audioManager = new window.AudioManager({ volume: 0.7 });
        } catch {
            audioManager = null;
        }
    }

    function resumeAudio() {
        if (audioManager && audioManager.audioContext &&
            audioManager.audioContext.state === 'suspended') {
            audioManager.audioContext.resume();
        }
    }

    const review = typeof window.createReviewQueue === 'function'
        ? window.createReviewQueue('biology-quiz') : null;
    const progress = window.gameProgress
        ? window.gameProgress.createSession('biology-quiz', { flushEvery: 5 }) : null;

    /** 最初の回答だけを、学習きろくと復習に残す。苦手を克服したら true */
    function recordFirstAnswer(key, isCorrect) {
        if (progress) progress.answer(isCorrect);
        return review ? review.record(key, isCorrect) : false;
    }

    function speak(text) {
        if (typeof window !== 'undefined' && typeof window.speakJapanese === 'function') {
            window.speakJapanese(text);
        }
    }

    function shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function buildUI() {
        gameContainer.textContent = '';

        const header = document.createElement('div');
        header.className = 'biology-header';

        const title = document.createElement('h2');
        title.textContent = 'せいぶつクイズ';

        const scoreEl = document.createElement('span');
        scoreEl.className = 'biology-score';
        scoreEl.id = 'biology-score-display';
        scoreEl.textContent = 'スコア: 0';

        header.appendChild(title);
        header.appendChild(scoreEl);
        gameContainer.appendChild(header);

        const levels = document.createElement('div');
        levels.className = 'level-selector';
        levels.setAttribute('role', 'group');
        levels.setAttribute('aria-label', 'むずかしさ');
        BIOLOGY_LEVELS.forEach((label, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'level-btn';
            btn.dataset.level = String(index + 1);
            btn.textContent = `${'⭐'.repeat(index + 1)} ${label}`;
            btn.addEventListener('click', () => {
                level = index + 1;
                startRound();
            });
            levels.appendChild(btn);
        });
        gameContainer.appendChild(levels);

        const questionEl = document.createElement('p');
        questionEl.className = 'biology-question';
        questionEl.id = 'biology-question';
        gameContainer.appendChild(questionEl);

        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'speak-btn';
        speakBtn.id = 'biology-speak-btn';
        speakBtn.textContent = '🔊 もんだいを きく';
        speakBtn.addEventListener('click', () => {
            const labels = Array.from(gameContainer.querySelectorAll('.biology-choice-btn'), b => b.textContent);
            speak(`${current.question} ${labels.join('、')}`);
        });
        gameContainer.appendChild(speakBtn);

        const creatureEl = document.createElement('div');
        creatureEl.className = 'biology-creature';
        creatureEl.id = 'biology-creature';
        gameContainer.appendChild(creatureEl);

        const choicesArea = document.createElement('div');
        choicesArea.className = 'biology-choices';
        choicesArea.id = 'biology-choices';
        gameContainer.appendChild(choicesArea);

        const feedbackEl = document.createElement('p');
        feedbackEl.className = 'biology-feedback';
        feedbackEl.id = 'biology-feedback';
        gameContainer.appendChild(feedbackEl);

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'speak-btn';
        nextBtn.id = 'biology-next-btn';
        nextBtn.textContent = 'つぎへ ▶';
        nextBtn.hidden = true;
        nextBtn.addEventListener('click', () => startRound());
        gameContainer.appendChild(nextBtn);
    }

    /** 直前と同じ問題を避けて選ぶ */
    function pickNext(pool, keyOf) {
        const notLast = pool.filter(item => !current || item.emoji !== current.emoji);
        const candidates = review ? review.narrow(notLast, keyOf) : notLast;
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function makeQuestion() {
        if (level > 1) {
            const question = pickNext(BIOLOGY_QUESTIONS[level], q => q.question);
            return { ...question, key: question.question };
        }

        const creature = pickNext(BIOLOGY_CREATURES, c => c.name);
        const others = BIOLOGY_CREATURES.filter(c => c.name !== creature.name);
        return {
            emoji: creature.emoji,
            question: 'これは なーんだ？',
            answer: creature.name,
            wrongs: shuffle(others).slice(0, 3).map(c => c.name),
            cry: creature.cry,
            key: creature.name,
        };
    }

    function startRound() {
        clearTimeout(nextTimer);
        waitingForAnswer = true;
        current = makeQuestion();

        gameContainer.querySelectorAll('.level-btn').forEach(btn => {
            btn.setAttribute('aria-pressed', String(btn.dataset.level === String(level)));
        });
        document.getElementById('biology-question').textContent = current.question;
        document.getElementById('biology-next-btn').hidden = true;

        const feedbackEl = document.getElementById('biology-feedback');
        feedbackEl.textContent = '';
        feedbackEl.className = 'biology-feedback';

        const creatureEl = document.getElementById('biology-creature');
        creatureEl.classList.remove('celebrate');
        creatureEl.textContent = current.emoji;

        const choicesArea = document.getElementById('biology-choices');
        choicesArea.textContent = '';

        // 選択肢: 正解 + ダミー3つ（シャッフル）
        shuffle([current.answer, ...current.wrongs]).forEach(label => {
            const btn = document.createElement('button');
            btn.className = 'biology-choice-btn';
            btn.textContent = label;
            btn.dataset.name = label;
            btn.addEventListener('click', () => checkAnswer(label, btn));
            choicesArea.appendChild(btn);
        });
    }

    function checkAnswer(selected, buttonElement) {
        if (!waitingForAnswer) return;
        waitingForAnswer = false;

        resumeAudio();

        const feedbackEl = document.getElementById('biology-feedback');
        const isCorrect = selected === current.answer;
        const overcame = recordFirstAnswer(current.key, isCorrect);
        const praise = overcame ? 'にがてを こくふくしたね！' : '';
        const detail = praise + (current.why || current.cry || '');

        if (isCorrect) {
            score++;
            buttonElement.classList.add('correct');
            document.getElementById('biology-creature').classList.add('celebrate');
            feedbackEl.textContent = `せいかい！「${current.answer}」だね。${detail} 🎉`;
            feedbackEl.className = 'biology-feedback correct';
        } else {
            buttonElement.classList.add('incorrect');
            gameContainer.querySelectorAll('.biology-choice-btn').forEach(btn => {
                if (btn.dataset.name === current.answer) btn.classList.add('correct');
            });
            feedbackEl.textContent = `ざんねん... こたえは「${current.answer}」だよ。${detail}`;
            feedbackEl.className = 'biology-feedback incorrect';
        }
        if (audioManager) {
            audioManager.playFeedbackSound(isCorrect ? 'celebration' : 'incorrect');
        }
        speak(`${isCorrect ? 'せいかい！' : 'こたえは、'}${current.answer}。${detail}`);

        document.getElementById('biology-score-display').textContent = `スコア: ${score}`;

        if (current.why) {
            // 理由を読む時間がいるので、自分で進んでもらう
            document.getElementById('biology-next-btn').hidden = false;
        } else {
            nextTimer = setTimeout(() => startRound(), isCorrect ? 1800 : 3000);
        }
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initBiologyQuiz);
}

if (typeof module !== 'undefined') {
    module.exports = { initBiologyQuiz, BIOLOGY_CREATURES, BIOLOGY_QUESTIONS };
}
