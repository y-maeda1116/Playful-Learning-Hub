/**
 * がっこうコースの部品
 * Building blocks shared by every course: question constructors, random helpers and rich text
 *
 * 文章の書き方
 * - {海|うみ}  … ふりがなを自分で決める
 * - {海|-}     … ふりがなを付けない（読みを答える問題で使う）
 * - [3/5]      … 分数を縦に並べて見せる
 * - √12        … 数字の上まで線をのばした根号で見せる
 * - **ことば** … 太字
 * - √{x+1}   … 式の上まで線をのばした根号で見せる
 * - x^{n+1}  … 右上に小さく書く
 * - a_{n+1}  … 右下に小さく書く
 * - a⃗        … 文字の上に矢印を付ける（矢印は U+20D7）
 * - それ以外の漢字は FURIGANA（school/furigana.js）の読みを、習っていない字にだけ付ける
 *   高校では、{…|…} で決めたふりがなだけを見せる（「ぜんぶにふりがな」をえらぶと、すべてに付ける）
 */
(function () {
    const isNode = typeof module !== 'undefined';
    const FURIGANA = isNode ? require('./furigana.js').FURIGANA : window.FURIGANA;
    const kanjiGrade = isNode ? require('./kanji-grades.js').kanjiGrade : window.kanjiGrade;

    // ---- 学年と教科 ----
    const GRADES = ['', '小1', '小2', '小3', '小4', '小5', '小6', '中1', '中2', '中3', '高1', '高2', '高3'];
    /** 高校は、学年ではなく科目で分かれている。一般的な履修順で学年に割り当て、科目名を見せる */
    /** 高校の科目名。のっていない学年は、教科名をそのまま使う */
    const HIGH_NAMES = {
        japanese: { 10: '現代の国語・言語文化', 11: '論理国語・文学国語・古典', 12: '論理国語・文学国語・古典' },
        math: { 10: '数学I・A', 11: '数学II・B・ベクトル', 12: '数学III・C' },
        english: { 10: '英語コミュニケーションI', 11: '英語コミュニケーションII', 12: '英語コミュニケーションIII' },
    };
    /** 「基礎」の付く科目を学んだあと、高3で「物理」「化学」「生物」を学ぶ */
    const basic = name => grade => (grade === 12 ? name : `${name}基礎`);
    /** first から last までの学年 */
    const span = (first, last) => GRADES.map((_, grade) => grade).filter(grade => grade >= first && grade <= last);
    /** 教科。どの学年でも、この順番にならべる。grades は、コースがある学年 */
    const SUBJECTS = [
        { id: 'japanese', emoji: '📖', grades: span(1, 11), label: grade => HIGH_NAMES.japanese[grade] || '国語' },
        { id: 'math', emoji: '🔢', grades: span(1, 12), label: grade => HIGH_NAMES.math[grade] || (grade >= 7 ? '数学' : '算数') },
        { id: 'science', emoji: '🔬', grades: span(3, 9), label: () => '理科' },
        { id: 'physics', emoji: '🚗', grades: [11, 12], label: basic('物理') },
        { id: 'chemistry', emoji: '⚗️', grades: [10, 12], label: basic('化学') },
        { id: 'biology', emoji: '🧬', grades: [10, 12], label: basic('生物') },
        { id: 'earth', emoji: '🌏', grades: [11], label: () => '地学基礎' },
        { id: 'social', emoji: '🗾', grades: span(3, 9), label: () => '社会' },
        { id: 'geography', emoji: '🗺️', grades: [10, 12], label: grade => (grade === 12 ? '地理探究' : '地理総合') },
        { id: 'history', emoji: '🏺', grades: [10], label: () => '歴史総合' },
        { id: 'japan', emoji: '🏯', grades: [12], label: () => '日本史探究' },
        { id: 'world', emoji: '🏛️', grades: [12], label: () => '世界史探究' },
        { id: 'civics', emoji: '⚖️', grades: [11], label: () => '公共' },
        { id: 'politics', emoji: '📈', grades: [12], label: () => '政治・経済' },
        { id: 'english', emoji: '🔤', grades: span(3, 11), label: grade => HIGH_NAMES.english[grade] || '英語' },
        { id: 'info', emoji: '💻', grades: [10], label: () => '情報I' },
        { id: 'life', emoji: '🌻', grades: [1, 2], label: () => '生活' },
    ];
    /** 公開しているコース。ファイルは school/courses/<id>.js */
    const COURSES = GRADES.flatMap((name, grade) => SUBJECTS
        .filter(({ grades }) => grades.includes(grade))
        .map(subject => `${subject.id}-${grade}`));

    // ---- 乱数 ----
    const R = {
        int: (min, max) => min + Math.floor(Math.random() * (max - min + 1)),
        pick: list => list[Math.floor(Math.random() * list.length)],
        shuffle: list => {
            const result = list.slice();
            for (let i = result.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [result[i], result[j]] = [result[j], result[i]];
            }
            return result;
        },
        /** 答えに近い、答えとちがう数を 3 つ作る */
        near: (answer, step = 1) => R.shuffle([-3, -2, -1, 1, 2, 3].map(k => round(answer + k * step)).filter(v => v > 0)).slice(0, 3),
    };
    /** 小数の計算の誤差（0.1 + 0.2 など）を消す */
    const round = value => Math.round(value * 1e6) / 1e6;

    // ---- 問題 ----
    /** 選ぶ問題。wrongs は 1〜3 個 */
    const choice = (text, answer, wrongs, why, fig) =>
        ({ type: 'choice', text, answer: String(answer), wrongs: wrongs.map(String), why, fig });
    /** 数を入力する問題。unit は答えのうしろに付けることば */
    const number = (text, answer, unit, why, fig) =>
        ({ type: 'number', text, fields: [{ before: '', answer: round(answer), after: unit || '' }], why, fig });
    /** 数をいくつか入力する問題。fields は [前のことば, 答え, うしろのことば] の並び */
    const numbers = (text, fields, why, fig) =>
        ({ type: 'number', text, fields: fields.map(([before, answer, after]) => ({ before, answer: round(answer), after })), why, fig });
    /** 正しい順番に並べる問題。items は正しい順 */
    const order = (text, items, why, fig) => ({ type: 'order', text, items: items.map(String), why, fig });

    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    /** 約分した分数。整数になるときは整数で書く */
    const frac = (top, bottom) => {
        const g = gcd(top, bottom);
        return bottom === g ? String(top / g) : `[${top / g}/${bottom / g}]`;
    };
    /** 分数を選ぶ問題。まちがいの候補は [分子, 分母] の並び。足りない分は近い分数でおぎなう */
    const fraction = (text, [top, bottom], mistakes, why, fig) => {
        const answer = frac(top, bottom);
        const near = [[top + 1, bottom], [top, bottom + 1], [top + 2, bottom], [top + 1, bottom + 2]];
        const wrongs = [...mistakes, ...near].filter(([a, b]) => a > 0 && b > 0).map(([a, b]) => frac(a, b));
        return choice(text, answer, [...new Set(wrongs)].filter(w => w !== answer).slice(0, 3), why, fig);
    };

    // ---- 正負の数と文字式 ----
    /** 負の数を「−3」の形で書く */
    const signed = value => (value < 0 ? `−${-value}` : String(value));
    /** 式の中に入れる数。負の数だけ、かっこを付ける */
    const paren = value => (value < 0 ? `(${signed(value)})` : String(value));
    /** 文字式。terms は [係数, 文字] の並び。例: [[3, 'x'], [-1, 'y'], [5, '']] は 3x−y+5 */
    const poly = terms => terms.filter(([n]) => n !== 0).map(([n, letter], i) => {
        const size = Math.abs(n) === 1 && letter ? '' : Math.abs(n);
        return `${n < 0 ? '−' : i ? '+' : ''}${size}${letter}`;
    }).join('') || '0';
    /** ほかの答えと重ならない、まちがいの候補を 3 つまで選ぶ */
    const others = (answer, candidates) => [...new Set(candidates.map(String))].filter(c => c !== String(answer)).slice(0, 3);
    /** まちがいの候補が答えと重なってもよい、選ぶ問題 */
    const pick = (text, answer, wrongs, why, fig) => choice(text, answer, others(answer, wrongs), why, fig);

    /** 高校の数学で使う道具 */
    const algebra = (() => {
        const nonZero = (random, max) => random.int(1, max) * random.pick([1, -1]);
        const quad = (a, b, c) => poly([[a, 'x²'], [b, 'x'], [c, '']]);
        const linear = (a, b) => poly([[a, 'x'], [b, '']]);
        /** 約分した分数。負の数はマイナスを前に出す */
        const rat = (top, bottom) => {
            const g = gcd(Math.abs(top), Math.abs(bottom)) * Math.sign(bottom); const [p, q] = [top / g, bottom / g];
            return q === 1 ? signed(p) : `${p < 0 ? '−' : ''}[${Math.abs(p)}/${q}]`;
        };
        /** 答えが分数の、選ぶ問題。足りないまちがいは近い分数でおぎなう */
        const ratio = (text, [top, bottom], wrongs, why, fig) => pick(text, rat(top, bottom), [...wrongs, [top + 1, bottom + 1], [top + 1, bottom + 2], [bottom - top + 2, bottom + 3]].map(([p, q]) => rat(p, q)), why, fig);
        const factorial = n => (n < 2 ? 1 : n * factorial(n - 1));
        const permute = (n, r) => factorial(n) / factorial(n - r);
        const combine = (n, r) => permute(n, r) / factorial(r);
        return { nonZero, quad, linear, rat, ratio, factorial, permute, combine };
    })();

    /**
     * 用語の表から、「説明 → 用語」と「用語 → 説明」の両方の問題を作る。まちがいの候補は、同じ表のほかの行から選ぶ
     * list は [用語, 説明, ひとこと] の並び（4 行以上。ひとことは省略できる）
     */
    const terms = list => {
        const ask = (from, to, question) => R => {
            const row = R.pick(list);
            const wrongs = R.shuffle([...new Set(list.filter(other => other[from] !== row[from]).map(other => other[to]))].filter(value => value !== row[to])).slice(0, 3);
            return choice(question(row[from]), row[to], wrongs, row[2] || `**${row[0]}** … ${row[1]}`);
        };
        const toTerm = ask(1, 0, clue => `${clue}\nこれは何？`);
        return [toTerm, toTerm, toTerm, ask(0, 1, term => `**${term}** の説明として正しいのは？`)];
    };
    /** [問い, 答え, ひとこと] の表から 1 つ出す。まちがいの候補は、同じ表のほかの答えから選ぶ */
    const quiz = (list, question = clue => clue) => R => {
        const [clue, answer, why] = R.pick(list);
        return choice(question(clue), answer, R.shuffle([...new Set(list.map(row => row[1]))].filter(other => other !== answer)).slice(0, 3), why || `${clue} … **${answer}**`);
    };
    /** 年の書き方。紀元前はマイナスの数で渡す */
    const era = year => (year < 0 ? `前${-year}年` : `${year}年`);
    /** できごとを 4 つ選んで、古い順に並べる。list は [年, できごと] の並び */
    const timeline = list => R => {
        const picked = [...new Map(R.shuffle(list).map(event => [event[0], event])).values()].slice(0, 4).sort((a, b) => a[0] - b[0]);
        return order('古い順に並べると？', picked.map(event => event[1]), picked.map(([year, event]) => `${era(year)} ${event}`).join('\n'));
    };
    /** 年表を、スライダーで 1 つずつたどる図。notes は、できごとごとの説明 */
    const walk = (events, notes) => ({
        sliders: [{ label: 'できごと', min: 0, max: events.length - 1, value: 0, show: i => era(events[i][0]) }],
        draw: (F, now) => ({
            fig: F.svg(360, 20 + events.length * 28, '年表', F.line(64, 8, 64, 12 + events.length * 28, '#7d93a5', 3), events.map(([year, name], i) => [
                F.circle(64, 24 + i * 28, i === now ? 9 : 5, { fill: i === now ? '#d9534f' : '#3f7ab0', stroke: 'none' }),
                F.text(28, 29 + i * 28, era(year).replace('年', ''), { 'font-size': 13 }),
                F.text(82, 29 + i * 28, name, { 'font-size': 14, 'text-anchor': 'start', 'font-weight': i === now ? 700 : 400 }),
            ])),
            text: notes[now],
        }),
    });

    /** 読む文章（passage）を、問題の上に付ける */
    const withPassage = (passage, questions) => questions.map(q => ({ ...q, passage }));
    /** 英語の音を付ける。listen なら、文字を見せずに聞きとる問題になる */
    const say = (english, q) => ({ ...q, say: english });
    const listen = (english, q) => ({ ...q, say: english, listen: true });
    /** 英語の問題を、表から作る（高校で使う） */
    const english = {
        /** items は [空所 _ のある英文, 答え, まちがい, 日本語, ひとこと] */
        fillIn: items => r => {
            const [text, answer, wrongs, ja, why] = r.pick(items);
            const whole = text.replace('_', answer === '×' ? '' : answer).replace(/ {2,}/g, ' ');
            return say(whole, choice(`「${ja}」\n**${text.replace('_', '（\u3000\u3000）')}**`, answer, wrongs, `${why}\n${whole}`));
        },
        /** items は [| で区切った英文, 日本語, ひとこと]。単語を並べかえる */
        arrange: items => r => {
            const [text, ja, why] = r.pick(items);
            return say(text.replace(/\|/g, ' '), order(`「${ja}」\n英語の順に並べよう。`, text.split('|'), why));
        },
        /** items は [英文, 日本語]。聞いて意味を選ぶ */
        hear: items => r => {
            const [text, ja] = r.pick(items);
            return listen(text, choice('英語を聞いて、合う意味を選ぼう。', ja, r.shuffle(items.filter(item => item[1] !== ja)).slice(0, 3).map(item => item[1]), `**${text}** … ${ja}`));
        },
        /** items は [英文, 正しい意味, まちがい, ひとこと]。意味を読みとる */
        meaning: items => r => {
            const [text, answer, wrongs, why] = r.pick(items);
            return say(text, choice(`**${text}**\n意味は？`, answer, wrongs, why));
        },
    };

    /**
     * 漢字のユニットを作る
     * words は「漢字:[ことば]の前後の文:よみ」を空白で区切ったもの。例 悪:[悪い]天気:わるい
     * 文の中に空白を入れたいときは _ と書く。例 山:[山]に_のぼる:やま
     */
    function kanjiUnit({ words, lesson, ...unit }) {
        const list = words.trim().split(/\s+/).map(entry => {
            const [kanji, phrase, reading] = entry.replace(/_/g, ' ').split(':');
            const [before, word, after] = phrase.split(/[[\]]/);
            return { kanji, before, word, after, reading };
        });
        const kana = w => (/[ぁ-ん]$/.test(w.word) ? w.word.slice(-1) : '');
        const askReading = w => {
            const others = R.shuffle(list.filter(o => o.reading !== w.reading));
            // 送りがなが同じことばを先に使うと、送りがなだけでは答えが決まらない
            const near = [...others.filter(o => kana(o) === kana(w)), ...others.filter(o => kana(o) !== kana(w))];
            return choice(`${w.before}**{${w.word}|-}**${w.after}\n太い字の 読み方は？`, w.reading, [...new Set(near.map(o => o.reading))].slice(0, 3), `「{${w.word}|-}」は「${w.reading}」と読むよ。`);
        };
        const askWriting = w => {
            const others = R.shuffle(list.filter(o => o.kanji !== w.kanji && !w.word.includes(o.kanji))).slice(0, 3);
            return choice(`${w.before}**${w.reading}**${w.after}\n太い字を 漢字で書くと？`, `{${w.word}|-}`, others.map(o => `{${w.word.replace(w.kanji, o.kanji)}|-}`), `「${w.reading}」は「{${w.word}|-}」と書くよ。`);
        };
        const groups = Array.from({ length: 8 }, (_, i) => list.filter((_w, k) => k % 8 === i));
        const half = Math.ceil(list.length / 2);
        const words2 = part => part.map(w => `{${w.word}|${w.reading}}`).join(' ・ ');
        return {
            ...unit, words: list,
            lesson: [...lesson, { text: `**このユニットの漢字（1）**\n${words2(list.slice(0, half))}` }, { text: `**このユニットの漢字（2）**\n${words2(list.slice(half))}` }],
            questions: groups.map(group => r => (r.int(0, 1) ? askReading : askWriting)(r.pick(group))),
        };
    }

    /**
     * 英語のことばの表から、絵を見て答える・聞いて答える・意味を答える問題を作る
     * words は [英語, 日本語, 絵文字] の並び。絵文字は表の中で重ならないようにする
     */
    const wordQuestions = words => {
        const wrong = (r, word, index) => r.shuffle(words.filter(w => w !== word)).slice(0, 3).map(w => w[index]);
        return [
            r => { const w = r.pick(words); return say(w[0], choice(`${w[2]} ${w[1]}\n英語で 何と言う？`, w[0], wrong(r, w, 0), `${w[2]} ${w[1]} = **${w[0]}**`)); },
            r => { const w = r.pick(words); return listen(w[0], choice('英語を きいて、合う絵を えらぼう。', w[2], wrong(r, w, 2), `${w[2]} **${w[0]}** = ${w[1]}`)); },
            r => { const w = r.pick(words); return listen(w[0], choice('きこえた英語は どれ？', w[0], wrong(r, w, 0), `${w[2]} **${w[0]}** = ${w[1]}`)); },
            r => { const w = r.pick(words); return choice(`**${w[0]}** の意味は？`, w[1], wrong(r, w, 1), `${w[2]} ${w[0]} = ${w[1]}`); },
        ];
    };

    /** ユニットの問題の素（問題そのもの、または問題を作る関数）から、問題を 1 つ作る */
    const makeQuestion = source => (typeof source === 'function' ? source(R) : source);

    /** ユニットの問題を、同じものが続かないように次々に出す */
    function createDealer(sources) {
        let deck = [];
        return () => {
            if (deck.length === 0) deck = R.shuffle(sources);
            return makeQuestion(deck.pop());
        };
    }

    // ---- 文章 ----
    const HAN = /[\p{Script=Han}々]/u;
    const LONGEST = Math.max(...Array.from(FURIGANA.keys(), word => word.length));
    const state = { grade: 7, all: false };
    /** ふりがなの付け方を決める。grade: 今の学年、all: 習った字にも付けるか */
    const setReader = options => Object.assign(state, options);
    const HIGH_SCHOOL = 10;
    const needsRuby = ({ text: word, given }) => (given || state.all || state.grade < HIGH_SCHOOL) && [...word].some(c => HAN.test(c) && (given || state.all || kanjiGrade(c) >= Math.min(state.grade, 7)));

    const DAYS = ['', 'いちにち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか'];
    /** 数につけることばの読み。前の数の最後の数字で変わるものは関数にする */
    const COUNTERS = new Map([
        ['分', d => ('01346'.includes(d) ? 'ぷん' : 'ふん')],
        ['本', d => ('0168'.includes(d) ? 'ぽん' : d === '3' ? 'ぼん' : 'ほん')],
        ['匹', d => ('0168'.includes(d) ? 'ぴき' : d === '3' ? 'びき' : 'ひき')],
        ['人', () => 'にん'], ['日', () => 'にち'], ['月', () => 'がつ'], ['年', () => 'ねん'], ['時', () => 'じ'], ['世', () => 'せい'], ['回', () => 'かい'], ['乗', () => 'じょう'],
    ]);
    /** 前のことばで読みが変わる漢字。ここで決まらなければ undefined を返す */
    const CONTEXTS = new Map([
        ['方', before => (/([りちきみしびぎえけせれめ]|使い)$/.test(before) ? 'かた' : 'ほう')],
        ['間', before => (/[分秒週年日時]$/.test(before) ? 'かん' : 'あいだ')],
        ['中', (before, next) => (/^[123]/.test(next) || /回$/.test(before) ? 'ちゅう' : /[日年]$/.test(before) ? 'じゅう' : 'なか')],
        ['数', (before, next) => (/(わる|ける|れる|けた)$/.test(before) || /^[IABC]/.test(next) ? 'すう' : /^え/.test(next) ? 'かぞ' : 'かず')],
        ['月', before => (/か$/.test(before) ? 'げつ' : 'つき')],
        ['体', before => (/えき$/.test(before) ? 'たい' : 'からだ')],
        ['形', before => (/(ひし|おうぎ)$/.test(before) ? 'がた' : 'かたち')],
        ['箱', before => (/げた$/.test(before) ? 'ばこ' : 'はこ')],
        ['骨', before => (/(がい|ろっ)$/.test(before) ? 'こつ' : 'ほね')],
        ['石', before => (/((ふっ|沸)とう|チョウ|カクセン|キ|カンラン)$/.test(before) ? 'せき' : 'いし')],
        ['鏡', before => (/けんび$/.test(before) ? 'きょう' : 'かがみ')],
        ['虫', before => (/(こん|よう|せい)$/.test(before) ? 'ちゅう' : 'むし')],
        ['位', before => (/\d$/.test(before) ? 'い' : 'くらい')],
        ['後', before => (/([分秒時日週年月間応国]|その)$/.test(before) ? 'ご' : 'あと')],
        ['何', (before, next) => (/^[a-zA-Zペ]/.test(next) ? 'なん' : null)],
        ['金', before => (/お$/.test(before) ? 'かね' : null)],
        ['国', before => (/[\d数何両]か$/.test(before) ? 'こく' : null)],
        ['罪', before => (/えん$/.test(before) ? 'ざい' : null)],
        ['波', before => (/[PS]$/.test(before) ? 'は' : null)],
        ['前', (before, next) => (/\d/.test(next) && !/[\p{L}\d]$/u.test(before) ? 'ぜん' : null)],
        ['額', before => (/[たる]$/.test(before) ? 'がく' : null)],
        ['人', before => (/[百千万億]$/.test(before) ? 'にん' : 'ひと')], ['日', () => 'ひ'], ['年', () => 'とし'], ['時', () => 'とき'], ['回', before => (/[a-zₐ-ₜ] ?$/.test(before) ? 'かい' : 'まわ')], ['本', () => 'ほん'],
    ]);
    /** かたかなの名前に続くときの読み（ドイツ人、キリスト教、ナイル川など） */
    const AFTER_KATAKANA = new Map([['人', 'じん'], ['教', 'きょう'], ['川', 'がわ'], ['島', 'とう'], ['海', 'かい'], ['神', 'しん'], ['家', 'け'], ['社', 'しゃ']]);
    /** 前のことばを見て読みを決める */
    function readingByContext(word, before, next) {
        if (/\d$/.test(before) && COUNTERS.has(word) && !(word === '分' && next === 'の')) return COUNTERS.get(word)(before.slice(-1));
        if (/[ァ-ヶー]$/.test(before) && AFTER_KATAKANA.has(word)) return AFTER_KATAKANA.get(word);
        return CONTEXTS.has(word) ? CONTEXTS.get(word)(before, next) : null;
    }

    /** 文章を { text, ruby? } の並びに分ける。読みの分からない漢字には unknown を付ける */
    function splitReadings(text) {
        const parts = [];
        let plain = '';
        const flush = () => { if (plain) parts.push({ text: plain }); plain = ''; };
        for (let i = 0; i < text.length;) {
            const rest = text.slice(i);
            const before = text.slice(0, i);
            // 「1人」「3日」は、数字もいっしょに読む
            const special = /[\d.]$/.test(before) ? null : rest.match(/^([12])人|^(10|[1-9])日/);
            if (special) {
                flush();
                parts.push({ text: special[0], ruby: special[1] ? ['', 'ひとり', 'ふたり'][special[1]] : DAYS[special[2]] });
                i += special[0].length;
                continue;
            }
            if (!HAN.test(text[i])) { plain += text[i++]; continue; }
            let entry = null;
            for (let len = Math.min(LONGEST, rest.length); len > 0 && !entry; len--) entry = FURIGANA.get(rest.slice(0, len)) || null;
            const word = entry ? entry.word : text[i];
            const ruby = readingByContext(word, before, text[i + word.length]) || (entry && entry.reading);
            flush();
            parts.push(ruby ? { text: word, ruby } : { text: word, unknown: true });
            i += word.length;
        }
        flush();
        return parts;
    }

    /** 記号つきの文章を、意味のあるかたまりに分ける */
    function parse(text) {
        const tokens = [];
        const pattern = /\{([^|{}]+)\|([^{}]+)\}|\[([^[\]/]+)\/([^[\]/]+)\]|(\*\*)|(\n)|√(?:(\d+)|\{([^{}]+)\})|([_^])\{([^{}]+)\}|([A-Z]{2}|[A-Za-z0])\u20D7/g;
        let bold = false;
        let last = 0;
        const plain = s => { if (s) splitReadings(s).forEach(p => tokens.push({ ...p, bold })); };
        for (const m of text.matchAll(pattern)) {
            plain(text.slice(last, m.index));
            if (m[1]) tokens.push(m[2] === '-' ? { text: m[1], secret: true, bold } : { text: m[1], ruby: m[2], given: state.grade >= HIGH_SCHOOL, bold });
            else if (m[3]) tokens.push({ top: m[3], bottom: m[4], bold });
            else if (m[5]) bold = !bold;
            else if (m[7] || m[8]) tokens.push({ text: `√${m[7] || m[8]}`, root: true, bold });
            else if (m[9]) tokens.push({ text: m[10], script: m[9] === '^' ? 'sup' : 'sub', bold });
            else if (m[11]) tokens.push({ text: m[11], vector: true, bold });
            else tokens.push({ br: true });
            last = m.index + m[0].length;
        }
        plain(text.slice(last));
        return tokens;
    }

    /** 文章を element に書き込む（HTML としては解釈しない） */
    function fill(element, text) {
        element.textContent = '';
        parse(String(text)).forEach(token => {
            let node;
            if (token.br) {
                node = document.createElement('br');
            } else if (token.top) {
                node = document.createElement('span');
                node.className = 'frac-stack';
                node.setAttribute('role', 'img');
                node.setAttribute('aria-label', `${token.bottom}分の${token.top}`);
                [token.top, token.bottom].forEach(value => {
                    node.appendChild(fill(document.createElement('span'), value));
                });
            } else if (token.root) {
                node = document.createElement('span');
                node.className = 'root';
                const body = document.createElement('span');
                body.className = 'root-body';
                body.textContent = token.text.slice(1);
                node.append('√', body);
            } else if (token.vector) {
                node = document.createElement('span');
                node.className = 'vector';
                node.textContent = token.text;
            } else if (token.script) {
                node = document.createElement(token.script);
                node.textContent = token.text;
            } else if (token.ruby && needsRuby(token)) {
                node = document.createElement('ruby');
                node.append(token.text);
                const rt = document.createElement('rt');
                rt.textContent = token.ruby;
                node.appendChild(rt);
            } else {
                node = document.createTextNode(token.text);
            }
            if (token.bold) {
                const strong = document.createElement('strong');
                strong.appendChild(node);
                node = strong;
            }
            element.appendChild(node);
        });
        return element;
    }

    /** 記号とふりがなを取り除いた文章 */
    const plainText = text => parse(String(text)).map(t => (t.br ? ' ' : t.top ? `${t.top}/${t.bottom}` : t.text)).join('');
    /** 読み上げ用の文章。絵文字は、名前を読むと答えが分かってしまうことがあるので読まない */
    const speechText = text => parse(String(text).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ''))
        .map(t => (t.br ? '。' : t.top ? `${t.bottom}ぶんの${t.top}` : t.secret ? 'この漢字' : t.script === 'sup' ? `の${t.text}じょう` : t.vector ? `ベクトル${t.text}` : t.ruby || t.text)).join('')
        .replace(/(^|[(=、。×÷+])−(?=[\da-z√(])/g, '$1マイナス')
        .replace(/×/g, 'かける').replace(/÷/g, 'わる')
        .replace(/²/g, 'の2じょう').replace(/³/g, 'の3じょう').replace(/√/g, 'ルート')
        .replace(/[−-](?=\s*[\d□])|−(?=[a-z(ル])/g, 'ひく')
        .replace(/＋|\+/g, 'たす').replace(/=/g, 'は').replace(/□/g, 'しかく').replace(/→/g, '、');

    // ---- コースの登録 ----
    const registered = new Map();
    const register = course => registered.set(course.id, course);
    const getCourse = id => registered.get(id);

    const SchoolKit = {
        GRADES, SUBJECTS, COURSES, R, round, choice, number, numbers, order, gcd, frac, fraction, signed, paren, poly, others, pick, algebra, terms, quiz, timeline, walk, withPassage, say, listen, english, kanjiUnit, wordQuestions, makeQuestion, createDealer,
        setReader, splitReadings, parse, fill, plainText, speechText, register, getCourse,
    };
    if (typeof window !== 'undefined') window.SchoolKit = SchoolKit;
    if (isNode) module.exports = SchoolKit;
})();
