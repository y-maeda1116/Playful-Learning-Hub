/**
 * すいりパズル（ヒントから すじみちを立てて考えるゲーム）
 * Logic Puzzle for ages 5-8
 *
 * レベル 1「じゅんばん」  : 2 つのヒントから、3 つの順番を考える
 * レベル 2「だれの もの」 : 「〜じゃない」を手がかりに、組み合わせを決める
 * レベル 3「ほんとうは だれ」: 1 ぴきだけが本当のことを言っているときの、犯人を当てる
 * レベル 4「いくつぶん」  : おきかえて、いくつになるかを考える
 *
 * 問題はその場で作り、答えが必ず 1 つに決まるものだけを出す。
 * はじめのレベルは、コンテナの data-start-level で決める。
 */
const LOGIC_LEVELS = ['じゅんばん', 'だれの もの', 'ほんとうは だれ', 'いくつぶん'];

/** 中身は [絵, 名前] */
const LOGIC_ANIMALS = [['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐰', 'うさぎ'], ['🐻', 'くま'], ['🐵', 'さる'], ['🐸', 'かえる']];
const LOGIC_BOXES = [['🟥', 'あかい はこ'], ['🟦', 'あおい はこ'], ['🟨', 'きいろい はこ'], ['🟩', 'みどりの はこ']];
const LOGIC_ITEMS = [['🎩', 'ぼうし'], ['☂️', 'かさ'], ['🎒', 'リュック'], ['🎈', 'ふうせん'], ['🪀', 'ヨーヨー']];
const LOGIC_FRUITS = [['🍉', 'すいか'], ['🍎', 'りんご'], ['🍊', 'みかん'], ['🍓', 'いちご'], ['🍌', 'バナナ']];

/** じゅんばんの問題の言い方。front が前（重い）ほう、back が後ろ（軽い）ほう */
const LOGIC_ORDER_THEMES = [
    {
        things: LOGIC_ANIMALS,
        forward: (front, back) => `${front}は ${back}より さきに ゴールしたよ。`,
        backward: (front, back) => `${back}は ${front}より あとに ゴールしたよ。`,
        questions: ['かけっこで 1ばんは だれ？', 'かけっこで 2ばんは だれ？', 'かけっこで 3ばんは だれ？'],
    },
    {
        things: LOGIC_BOXES,
        forward: (front, back) => `${front}は ${back}より おもいよ。`,
        backward: (front, back) => `${back}は ${front}より かるいよ。`,
        questions: ['いちばん おもいのは どれ？', '2ばんめに おもいのは どれ？', 'いちばん かるいのは どれ？'],
    },
];

const LOGIC_ORDERS_OF_3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

/**
 * 1 問を作る。
 * @returns {{clues: string[], question: string, choices: Array, answer: Array, why: string}}
 *   choices・answer の中身は [表示, 読み]
 */
function createLogicRound(level, random = Math.random) {
    const int = n => Math.floor(random() * n);
    const shuffle = array => {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = int(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };
    const pick3 = array => shuffle(array).slice(0, 3);

    if (level === 1) return createOrderRound();
    if (level === 2) return createOwnerRound();
    if (level === 3) return createTruthRound();
    return createExchangeRound();

    function createOrderRound() {
        const theme = LOGIC_ORDER_THEMES[int(LOGIC_ORDER_THEMES.length)];
        const order = pick3(theme.things);
        const clue = (front, back) => (int(2) === 0 ? theme.forward : theme.backward)(front[1], back[1]);
        const rank = int(3);
        return {
            clues: shuffle([clue(order[0], order[1]), clue(order[1], order[2])]),
            question: theme.questions[rank],
            choices: shuffle(order),
            answer: order[rank],
            why: `じゅんばんは ${order.map(t => t[0]).join(' → ')} だよ。`,
        };
    }

    function createOwnerRound() {
        const animals = pick3(LOGIC_ANIMALS);
        const items = pick3(LOGIC_ITEMS);
        const owned = LOGIC_ORDERS_OF_3[int(6)]; // animals[i] のもちものは items[owned[i]]
        // 「〜じゃない」のヒントから 1 つに決まるまで足し、なくても決まるヒントは外す
        const allClues = [];
        animals.forEach((_, a) => items.forEach((__, i) => {
            if (owned[a] !== i) allClues.push([a, i]);
        }));
        const solutions = clues => LOGIC_ORDERS_OF_3.filter(o => clues.every(([a, i]) => o[a] !== i));
        let clues = shuffle(allClues);
        for (const clue of clues.slice()) {
            const rest = clues.filter(c => c !== clue);
            if (solutions(rest).length === 1) clues = rest;
        }
        const target = int(3);
        return {
            clues: clues.map(([a, i]) => `${animals[a][1]}の ものは、${items[i][1]}じゃないよ。`),
            question: `${animals[target][1]}の ものは どれ？（みんな ちがう ものを もっているよ）`,
            choices: shuffle(items),
            answer: items[owned[target]],
            why: animals.map((animal, a) => `${animal[0]}は ${items[owned[a]][0]}`).join('、') + ' だね。',
        };
    }

    function createTruthRound() {
        const animals = pick3(LOGIC_ANIMALS);
        // 言ったこと: [だれのことか, 「〜だよ」なら true・「〜じゃないよ」なら false]
        const options = speaker => [0, 1, 2].flatMap(about => (about === speaker
            ? [[about, false]] : [[about, true], [about, false]]));
        const isTrue = ([about, says], culprit) => (about === culprit) === says;
        const truthful = (statements, culprit) => [0, 1, 2].filter(s => isTrue(statements[s], culprit));
        const puzzles = [];
        for (const a of options(0)) {
            for (const b of options(1)) {
                for (const c of options(2)) {
                    const statements = [a, b, c];
                    const culprits = [0, 1, 2].filter(p => truthful(statements, p).length === 1);
                    if (culprits.length === 1) puzzles.push({ statements, culprit: culprits[0] });
                }
            }
        }
        const { statements, culprit } = puzzles[int(puzzles.length)];
        const words = ([about, says], speaker) => {
            if (about === speaker) return 'わたしじゃないよ';
            return `${animals[about][1]}${says ? 'が たべたよ' : 'じゃないよ'}`;
        };
        const honest = truthful(statements, culprit)[0];
        return {
            clues: statements.map((s, i) => `${animals[i][0]} ${animals[i][1]}「${words(s, i)}」`),
            question: 'ほんとうの ことを いっているのは 1ぴきだけ。ケーキを たべたのは だれ？',
            choices: shuffle(animals),
            answer: animals[culprit],
            why: `${animals[culprit][1]}が たべたと すると、ほんとうの ことを いったのは ${animals[honest][1]}だけに なるね。`,
        };
    }

    function createExchangeRound() {
        const [big, middle, small] = pick3(LOGIC_FRUITS);
        const toChoice = n => [`${n}こ`, `${n}こ`];
        if (int(2) === 0) {
            const a = 2 + int(3);
            const b = 2 + int(3);
            const answer = a * b;
            const wrongs = [...new Set([a + b, answer + 1, answer - 1, answer + b])].filter(n => n !== answer);
            return {
                clues: [
                    `${big[0]} 1こと ${middle[0]} ${a}こは おなじ おもさ。`,
                    `${middle[0]} 1こと ${small[0]} ${b}こは おなじ おもさ。`,
                ],
                question: `${big[0]} 1こは、${small[0]} なんこぶんの おもさ？`,
                choices: shuffle([answer, ...shuffle(wrongs).slice(0, 2)]).map(toChoice),
                answer: toChoice(answer),
                why: `${middle[0]}を ${small[0]} ${b}こに おきかえると、${Array(a).fill(b).join(' + ')} = ${answer}`,
            };
        }
        const x = 2 + int(6);
        // 2 つの絵の数がおなじだと、まぎらわしいので避ける
        const y = shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter(n => n !== x))[0];
        const answer = y;
        const wrongs = [x, x + y, y + 1, y + 2, y - 1].filter(n => n > 0 && n !== answer);
        const toNumber = n => [String(n), String(n)];
        return {
            clues: [`${big[0]} + ${big[0]} = ${x + x}`, `${big[0]} + ${middle[0]} = ${x + y}`],
            question: `おなじ えは おなじ かず。${middle[0]}は いくつ？`,
            choices: shuffle([answer, ...shuffle([...new Set(wrongs)]).slice(0, 2)]).map(toNumber),
            answer: toNumber(answer),
            why: `${big[0]}は ${x}。だから ${middle[0]}は ${x + y} - ${x} = ${y}`,
        };
    }
}

function initLogicPuzzle() {
    const gameContainer = document.getElementById('logic-puzzle');
    if (!gameContainer) return;

    let level = Number(gameContainer.dataset.startLevel) || 1;
    let round = null;
    let answered = false;
    let missed = false;

    const progress = window.gameProgress
        ? window.gameProgress.createSession('logic-puzzle', { flushEvery: 5 }) : null;
    // 読み上げでは、くだものの絵も名前で読む
    const emojiNames = [...LOGIC_ANIMALS, ...LOGIC_ITEMS, ...LOGIC_FRUITS, ...LOGIC_BOXES];

    const find = selector => gameContainer.querySelector(selector);

    function speak(text) {
        if (typeof window.speakJapanese !== 'function') return;
        // 「🐶 いぬ」のように絵と名前が並ぶところは、名前だけを読む
        const spoken = emojiNames.reduce((t, [emoji, name]) => t
            .replaceAll(`${emoji} ${name}`, name).replaceAll(emoji, name), text)
            .replaceAll('+', 'たす').replaceAll('=', 'は').replaceAll('→', '、').replaceAll(' - ', ' ひく ');
        window.speakJapanese(spoken);
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2>すいりパズル</h2>
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <ul class="logic-clues" aria-label="ヒント"></ul>
            <p class="logic-question"></p>
            <button type="button" class="speak-btn logic-speak">🔊 もんだいを きく</button>
            <div class="logic-choices"></div>
            <p class="logic-result" aria-live="polite"></p>
            <button type="button" class="speak-btn logic-next" hidden>つぎへ ▶</button>
        `;
        const selector = find('.level-selector');
        LOGIC_LEVELS.forEach((label, index) => {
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
        find('.logic-speak').addEventListener('click', () => speak([...round.clues, round.question].join(' ')));
        find('.logic-next').addEventListener('click', startRound);
    }

    function startRound() {
        answered = false;
        missed = false;
        round = createLogicRound(level);

        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.level === String(level)));
        });
        const clues = find('.logic-clues');
        clues.textContent = '';
        round.clues.forEach(text => {
            const item = document.createElement('li');
            item.textContent = text;
            clues.appendChild(item);
        });
        find('.logic-question').textContent = round.question;
        find('.logic-result').textContent = '';
        find('.logic-next').hidden = true;

        const choices = find('.logic-choices');
        choices.textContent = '';
        round.choices.forEach(item => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'logic-choice';
            button.setAttribute('aria-label', item[1]);
            button.textContent = item[0];
            if (item[0] !== item[1]) {
                const name = document.createElement('span');
                name.className = 'logic-choice-name';
                name.textContent = item[1];
                button.appendChild(name);
            }
            button.addEventListener('click', () => checkAnswer(item, button));
            choices.appendChild(button);
        });
    }

    function checkAnswer(item, button) {
        if (answered) return;
        const result = find('.logic-result');
        const isCorrect = item[0] === round.answer[0];
        if (!missed && progress) progress.answer(isCorrect);

        if (!isCorrect) {
            missed = true;
            button.disabled = true;
            result.textContent = 'おしい！ ヒントを ひとつずつ たしかめてみよう。';
            speak(result.textContent);
            return;
        }

        answered = true;
        button.classList.add('correct');
        result.textContent = `せいかい！ ${round.why} 🎉`;
        speak(`せいかい！${round.why}`);
        find('.logic-next').hidden = false;
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initLogicPuzzle);
}

if (typeof module !== 'undefined') {
    module.exports = { initLogicPuzzle, createLogicRound };
}
