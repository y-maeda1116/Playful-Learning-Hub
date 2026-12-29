const fs = require('fs');
const path = require('path');
const Kit = require('./kit.js');
const Figures = require('./figures-little.js');
const { KANJI_BY_GRADE, kanjiGrade } = require('./kanji-grades.js');
const { initSchool, STORAGE_KEY } = require('./school.js');

const courses = [
    require('./courses/math-1.js'), require('./courses/japanese-1.js'), require('./courses/life-1.js'),
    require('./courses/math-2.js'), require('./courses/japanese-2.js'), require('./courses/life-2.js'),
    require('./courses/math-3.js'), require('./courses/science-3.js'), require('./courses/japanese-3.js'),
    require('./courses/social-3.js'), require('./courses/english-3.js'),
    require('./courses/math-4.js'), require('./courses/science-4.js'), require('./courses/japanese-4.js'),
    require('./courses/social-4.js'), require('./courses/english-4.js'),
    require('./courses/math-5.js'), require('./courses/science-5.js'), require('./courses/japanese-5.js'), require('./courses/social-5.js'), require('./courses/english-5.js'),
    require('./courses/math-6.js'), require('./courses/science-6.js'), require('./courses/japanese-6.js'), require('./courses/social-6.js'), require('./courses/english-6.js'),
    require('./courses/math-7.js'), require('./courses/math-8.js'), require('./courses/math-9.js'), require('./courses/science-7.js'), require('./courses/japanese-7.js'), require('./courses/social-7.js'), require('./courses/english-7.js'), require('./courses/science-8.js'), require('./courses/social-8.js'), require('./courses/japanese-8.js'), require('./courses/english-8.js'), require('./courses/science-9.js'), require('./courses/social-9.js'), require('./courses/japanese-9.js'), require('./courses/english-9.js'),
    require('./courses/math-10.js'), require('./courses/chemistry-10.js'), require('./courses/biology-10.js'), require('./courses/info-10.js'), require('./courses/japanese-10.js'), require('./courses/geography-10.js'), require('./courses/history-10.js'), require('./courses/english-10.js'),
];
const units = courses.flatMap(course => course.units.map(unit => ({ name: `${course.id}/${unit.id}`, course, unit })));
const HAN = /\p{Script=Han}/u;

/** 問題を作る関数からは、いろいろな数の問題を集める */
const samples = (source, count = 60) => Array.from({ length: typeof source === 'function' ? count : 1 }, () => Kit.makeQuestion(source));
const lessonQuestions = unit => unit.lesson.filter(slide => slide.ask).map(slide => slide.ask);
const questionTexts = q => [q.text, q.passage, q.why, q.answer, ...(q.wrongs || []), ...(q.items || []), ...(q.fields || []).flatMap(f => [f.before, f.after])]
    .filter(value => typeof value === 'string' && value !== '');

/** スライダーの値を、はし・まん中・はじめの組で試す */
const labValues = lab => [s => s.min, s => s.max, s => s.value, s => s.min + Math.floor((s.max - s.min) / (s.step || 1) / 2) * (s.step || 1)].map(f => lab.sliders.map(f));

function checkQuestion(q, name) {
    expect(q.text, name).toBeTruthy();
    expect(q.why, `${name}: ${q.text}`).toBeTruthy();
    if (q.type === 'choice') {
        expect(q.wrongs.length, q.text).toBeGreaterThan(0);
        expect(new Set([q.answer, ...q.wrongs]).size, `選択肢が重ならない: ${q.text} ${q.answer} ${q.wrongs}`).toBe(q.wrongs.length + 1);
    } else if (q.type === 'order') {
        expect(q.items.length, q.text).toBeGreaterThan(2);
        expect(new Set(q.items).size, `${q.text} ${q.items}`).toBe(q.items.length);
    } else {
        // 画面のキーで打てる数（小数は第三位まで。マイナスのキーは中学から）
        const typeable = Number(name.split('/')[0].split('-')[1]) >= 7 ? /^-?\d+\.?\d{0,3}$/ : /^\d+\.?\d{0,3}$/;
        q.fields.forEach(field => {
            expect(String(field.answer), `${name}: ${q.text}`).toMatch(typeable);
        });
    }
    if (q.fig) expect(q.fig(Figures), q.text).toBeInstanceOf(Element);
    expect(questionTexts(q).join(' '), name).not.toMatch(/undefined|NaN(?![A-Z₀-₉])|null|Infinity/);
}

describe('学年別漢字配当表', () => {
    test('学年ごとの字数が、学習指導要領と同じ', () => {
        expect(KANJI_BY_GRADE.slice(1).map(chars => [...chars].length)).toEqual([80, 160, 200, 202, 193, 191]);
        expect(new Set(KANJI_BY_GRADE.join('')).size).toBe(1026);
        expect([kanjiGrade('一'), kanjiGrade('岡'), kanjiGrade('胃'), kanjiGrade('鬱')]).toEqual([1, 4, 6, 7]);
    });
});

describe('コースの内容', () => {
    test('コースのファイルは、ぜんぶ公開する一覧に入っている', () => {
        expect(courses.map(c => c.id).sort()).toEqual([...Kit.COURSES].sort());
        const files = fs.readdirSync(path.join(__dirname, 'courses')).map(name => name.replace('.js', ''));
        expect(files.sort()).toEqual([...Kit.COURSES].sort());
    });

    test('教科は、どの学年でも同じ順番にならぶ', () => {
        const subjectsOf = grade => Kit.COURSES.filter(id => id.endsWith(`-${grade}`)).map(id => id.split('-')[0]);
        [1, 2].forEach(grade => expect(subjectsOf(grade)).toEqual(['japanese', 'math', 'life']));
        [3, 4, 5, 6, 7, 8, 9].forEach(grade => expect(subjectsOf(grade)).toEqual(['japanese', 'math', 'science', 'social', 'english']));
        expect(subjectsOf(10)).toEqual(['japanese', 'math', 'chemistry', 'biology', 'geography', 'history', 'english', 'info']);
    });

    test.each(courses.map(c => [c.id, c]))('%s: ユニットの名前が重ならず、必要なものがそろっている', (id, course) => {
        expect(course.id).toBe(id);
        expect(new Set(course.units.map(u => u.id)).size).toBe(course.units.length);
        course.units.forEach(unit => {
            expect(unit.lesson.length, unit.id).toBeGreaterThanOrEqual(3);
            expect(unit.questions.length, unit.id).toBeGreaterThanOrEqual(6);
            expect(unit.foe, unit.id).toMatch(/^\S+ \S+/);
            expect(unit.title && unit.emoji && unit.goal, unit.id).toBeTruthy();
        });
    });

    test.each(units.map(u => [u.name, u]))('%s: どの問題も答えられる形になっている', (name, { unit }) => {
        lessonQuestions(unit).forEach(q => checkQuestion(q, name));
        unit.questions.forEach(source => samples(source).forEach(q => checkQuestion(q, name)));
    });

    test('「予想してから しらべよう」の行は、[絵文字, ことば, 当てはまるか, ひとこと] の形になっている', () => {
        const rows = units.flatMap(({ name, unit }) => unit.lesson.flatMap(slide => (slide.test ? slide.test.items : []).map(row => [name, row])));
        expect(rows.length).toBeGreaterThan(0);
        expect(rows.filter(([, [emoji, label, isYes]]) => HAN.test(emoji) || typeof label !== 'string' || typeof isYes !== 'boolean')).toEqual([]);
    });
    test.each(units.map(u => [u.name, u]))('%s: かいせつの図と実けんが動く', (name, { unit }) => {
        unit.lesson.forEach(slide => {
            if (slide.fig) expect(slide.fig(Figures)).toBeInstanceOf(Element);
            if (slide.lab) {
                labValues(slide.lab).forEach(values => {
                    const result = slide.lab.draw(Figures, ...values);
                    expect(result.fig).toBeInstanceOf(Element);
                    expect(result.fig.outerHTML + result.text).not.toMatch(/undefined|NaN(?![A-Z₀-₉])/);
                    expect(result.text).toBeTruthy();
                });
            }
            expect(slide.text || slide.ask).toBeTruthy();
        });
    });

    test.each(courses.map(c => [c.id, c]))('%s の漢字には、すべて読みがある', (_id, course) => {
        const unknown = new Set();
        const seen = new Set();
        const check = value => !seen.has(value) && seen.add(value) && Kit.parse(String(value)).filter(t => t.unknown).forEach(t => unknown.add(`${t.text}: ${value}`));
        const checkCells = figure => figure.querySelectorAll && figure.tagName === 'TABLE' && figure.querySelectorAll('td, th').forEach(c => HAN.test(c.textContent) && !c.querySelector('ruby') && check(c.textContent));
        const checkAll = q => {
            questionTexts(q).forEach(check);
            if (q.fig) checkCells(q.fig(Figures));
        };
        course.units.forEach(unit => {
            [unit.title, unit.goal, unit.foe].forEach(check);
            lessonQuestions(unit).forEach(checkAll);
            unit.questions.forEach(source => samples(source, 20).forEach(checkAll));
            unit.lesson.forEach(slide => {
                if (slide.text) check(slide.text);
                if (slide.passage) check(slide.passage);
                if (slide.fig) checkCells(slide.fig(Figures));
                if (slide.test) [slide.test.yes, slide.test.no, ...slide.test.items.flatMap(([, label, , note]) => [label, note || ''])].forEach(check);
                if (slide.lab) {
                    slide.lab.sliders.forEach(s => [s.label, s.unit || ''].forEach(check));
                    labValues(slide.lab).forEach(values => {
                        check(slide.lab.draw(Figures, ...values).text);
                        slide.lab.sliders.forEach((s, i) => s.show && check(s.show(values[i])));
                    });
                }
            });
        });
        expect([...unknown]).toEqual([]);
    });
});

describe('算数の答えを、問題文から計算しなおす', () => {
    const math = units.filter(u => u.course.id.startsWith('math-'));
    /** 「12×3+4」のような式だけを計算する */
    const calculate = expression => {
        const code = expression.replace(/(\d+|\([^()]*\))([²³])/g, (_, base, power) => `(${base}**${power === '²' ? 2 : 3})`)
            .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        expect(code).toMatch(/^[\d\s.+\-*/()]+$/);
        return Kit.round(Function(`return (${code})`)());
    };
    const all = math.flatMap(({ unit, name }) => [...lessonQuestions(unit), ...unit.questions.flatMap(source => samples(source, 200))].map(q => ({ q, name })));
    /** □ のまわりの式を取り出す */
    const equation = text => text.split('\n').map(line => line.replace(/（.*?）/g, '').trim()).find(line => /^[\d.+−×÷()²³□\s=]+$/.test(line) && line.includes('=') && line.split('□').length === 2);

    test('「式 = □」と「□ をふくむ式」は、答えを入れると正しい', () => {
        const found = all.filter(({ q }) => q.type === 'number' && q.fields.length === 1 && equation(q.text));
        expect(found.length).toBeGreaterThan(3000);
        found.forEach(({ q, name }) => {
            const [left, right] = equation(q.text).replace('□', `(${q.fields[0].answer})`).split('=');
            expect(calculate(left), `${name}: ${q.text} → ${q.fields[0].answer}`).toBeCloseTo(calculate(right), 6);
        });
    });

    test('あまりのあるわり算は、わる数×商＋あまり がわられる数になり、あまりがわる数より小さい', () => {
        const found = all.filter(({ q }) => q.type === 'number' && /^\d+÷\d+$/.test(q.text));
        expect(found.length).toBeGreaterThan(500);
        found.forEach(({ q }) => {
            const [a, b] = q.text.split('÷').map(Number);
            const [quotient, rest] = q.fields.map(f => f.answer);
            expect(b * quotient + rest, q.text).toBe(a);
            expect(rest, q.text).toBeLessThan(b);
        });
    });

    test('分数の計算は、選んだ答えだけが正しい', () => {
        const value = text => {
            const [whole, fraction = ''] = text.split(/と?\[/);
            const [top, bottom] = fraction.replace(']', '').split('/').map(Number);
            return Number(whole) + (fraction ? top / bottom : 0);
        };
        const found = all.filter(({ q }) => q.type === 'choice' && /^[\d[\]/]+[+−×÷][\d[\]/]+ の答えは？$/.test(q.text));
        expect(found.length).toBeGreaterThan(500);
        found.forEach(({ q }) => {
            const [, a, sign, b] = q.text.match(/^([\d[\]/]+)([+−×÷])([\d[\]/]+) /);
            const expected = { '+': value(a) + value(b), '−': value(a) - value(b), '×': value(a) * value(b), '÷': value(a) / value(b) }[sign];
            expect(value(q.answer), q.text).toBeCloseTo(expected, 9);
            q.wrongs.forEach(wrong => expect(Math.abs(value(wrong) - expected), `${q.text} ${wrong}`).toBeGreaterThan(1e-9));
        });
    });

    test('ならべかえの数は、ほんとうに小さい順になっている', () => {
        const value = item => {
            const fraction = item.match(/^\[(\d+)\/(\d+)\]$/);
            return fraction ? fraction[1] / fraction[2] : Number(item);
        };
        const found = all.filter(({ q }) => q.type === 'order' && /^小さい じゅん/.test(q.text) && q.items.every(i => !Number.isNaN(value(i))));
        expect(found.length).toBeGreaterThan(300);
        found.forEach(({ q }) => q.items.slice(1).forEach((item, i) => expect(value(item), q.items.join(' ')).toBeGreaterThan(value(q.items[i]))));
    });
});

/**
 * 文字式の値を求める。×を省いたかけ算（2ab や 3(x+1)）は、÷ より先に計算する（6xy÷2x は 6xy÷(2x)）
 * 使えるもの: 数、1 文字の変数、+ − × ÷、² ³、√、かっこ、分数の [a/b]
 */
function evaluate(expression, values) {
    const source = expression.replace(/\s/g, '').replace(/\[([^/[\]]+)\/([^/[\]]+)\]/g, '(($1)÷($2))');
    let at = 0;
    const eat = c => source[at] === c && ++at > 0;
    const atom = () => {
        if (eat('(')) { const v = sum(); if (!eat(')')) throw new Error(`かっこが閉じていない: ${expression}`); return v; }
        if (eat('√')) return Math.sqrt(source[at] === '(' ? atom() : digits());
        if (/[a-z]/.test(source[at] || '')) {
            const v = values[source[at++]];
            if (v === undefined) throw new Error(`知らない文字: ${expression}`);
            return v;
        }
        return digits();
    };
    const digits = () => {
        const found = source.slice(at).match(/^\d[\d.]*/);
        if (!found) throw new Error(`読めない式: ${expression} の ${at} 文字目`);
        at += found[0].length;
        return Number(found[0]);
    };
    const power = () => { const v = atom(); if (eat('²')) return v ** 2; return eat('³') ? v ** 3 : v; };
    const joined = () => { let v = power(); while (/[\da-z(√]/.test(source[at] || '')) v *= power(); return v; };
    const signedTerm = () => { if (eat('−')) return -signedTerm(); eat('+'); return joined(); };
    const product = () => { let v = signedTerm(); for (;;) { if (eat('×')) v *= signedTerm(); else if (eat('÷')) v /= signedTerm(); else return v; } };
    function sum() { let v = product(); for (;;) { if (eat('+')) v += product(); else if (eat('−')) v -= product(); else return v; } }
    const result = sum();
    if (at !== source.length) throw new Error(`読めない式: ${expression} の ${at} 文字目`);
    return result;
}

describe('中学・高校の数学の答えを、代入してたしかめる', () => {
    const all = units.filter(u => /^math-([789]|10)$/.test(u.course.id))
        .flatMap(({ unit, name }) => [...lessonQuestions(unit), ...unit.questions.flatMap(source => samples(source, 120))].map(q => ({ q, name })));
    const VALUES = [{ x: 1.7, y: -2.3, a: 0.9, b: 3.1 }, { x: -4.2, y: 1.3, a: 2.6, b: -0.7 }, { x: 5.3, y: 2.9, a: -1.4, b: 1.9 }];
    const same = (left, right) => VALUES.every(v => Math.abs(evaluate(left, v) - evaluate(right, v)) < 1e-6 * Math.max(1, Math.abs(evaluate(left, v))));

    test('式の値を求める道具が正しい', () => {
        expect(evaluate('6xy÷2x', { x: 5, y: 7 })).toBe(21);
        expect(evaluate('−x²+(−x)²−[x+1/2]', { x: 3 })).toBe(-2);
        expect(evaluate('2√3×√3−(−1)', {})).toBeCloseTo(7, 9);
        expect(() => evaluate('2x+', { x: 1 })).toThrow();
    });

    test('「式 を計算・展開・因数分解すると？」は、答えだけがもとの式と等しい', () => {
        const found = all.map(({ q, name }) => ({ q, name, match: q.text.match(/^(.+) を(計算|展開|因数分解)すると？$/) })).filter(({ q, match }) => q.type === 'choice' && match);
        expect(found.length).toBeGreaterThan(700);
        found.forEach(({ q, name, match }) => {
            expect(same(match[1], q.answer), `${name}: ${q.text} → ${q.answer}`).toBe(true);
            // 因数分解では、値は同じでも分け方が足りないものを、まちがいの候補にすることがある
            if (match[2] !== '因数分解') q.wrongs.forEach(w => expect(same(match[1], w), `${name}: ${q.text} の候補 ${w} も正しい`).toBe(false));
        });
    });

    test('方程式の答えは、代入すると等しくなる', () => {
        const found = all.map(({ q, name }) => ({ q, name, match: q.text.match(/^([^ぁ-ん]+=[^ぁ-ん]+)\sを解くと？$/) })).filter(({ q, match }) => q.type === 'number' && match);
        expect(found.length).toBeGreaterThan(700);
        found.forEach(({ q, name, match }) => {
            const letters = q.fields.map(f => (f.before.match(/([a-z])=$/) || [])[1]);
            // 「x=」が 2 つあるときは解が 2 つ。文字がちがうときは連立方程式
            const sets = new Set(letters).size === letters.length ? [Object.fromEntries(q.fields.map((f, i) => [letters[i] || 'x', f.answer]))] : q.fields.map(f => ({ x: f.answer }));
            sets.forEach(values => match[1].split('\n').forEach(line => {
                const [left, ...rest] = line.split('=');
                rest.forEach(right => expect(evaluate(left, values), `${name}: ${line} に ${JSON.stringify(values)}`).toBeCloseTo(evaluate(right, values), 6));
            }));
        });
    });
});

describe('6年社会の人物', () => {
    // 学習指導要領（第6学年社会）が、取り上げる人物の例に挙げる 42 人
    const NAMES = '卑弥呼 聖徳太子 小野妹子 中大兄皇子 中臣鎌足 聖武天皇 行基 鑑真 藤原道長 紫式部 清少納言 平清盛 源頼朝 源義経 北条時宗 足利義満 足利義政 雪舟 ザビエル 織田信長 豊臣秀吉 徳川家康 徳川家光 近松門左衛門 歌川広重 本居宣長 杉田玄白 伊能忠敬 ペリー 勝海舟 西郷隆盛 大久保利通 木戸孝允 明治天皇 福沢諭吉 大隈重信 板垣退助 伊藤博文 陸奥宗光 東郷平八郎 小村寿太郎 野口英世'.split(' ');

    test('42 人すべてを、人物の表で紹介する', () => {
        const units = courses.find(c => c.id === 'social-6').units;
        const shown = units.flatMap(u => u.lesson).filter(s => s.fig).map(s => s.fig(Figures)).filter(f => f.tagName === 'TABLE')
            .flatMap(t => [...t.querySelectorAll('tr th:first-child')].map(cell => { cell.querySelectorAll('rt').forEach(rt => rt.remove()); return cell.textContent; }));
        expect(NAMES).toHaveLength(42);
        expect(NAMES.filter(n => !shown.includes(n))).toEqual([]);
    });
});

describe('国語の漢字', () => {
    test.each([1, 2, 3, 4, 5, 6])('%s 年で習う漢字を、ぜんぶ 1 回ずつ出す', grade => {
        const words = courses.find(c => c.id === `japanese-${grade}`).units.flatMap(u => u.words || []);
        expect(words.map(w => w.kanji).sort()).toEqual([...KANJI_BY_GRADE[grade]].sort());
        words.forEach(w => {
            expect(w.word, w.kanji).toContain(w.kanji);
            expect(w.reading, w.word).toMatch(/^[ぁ-ん]+$/);
        });
    });

    test('小1算数の「ほん・はい・ひき・ふん」は、数に合う読みで書く', () => {
        const wrong = /[13680](ほん|はい|ひき)|[13460]ふん/;
        courses.find(c => c.id === 'math-1').units.forEach(unit => {
            unit.lesson.forEach(slide => expect(slide.text || '').not.toMatch(wrong));
            [...lessonQuestions(unit), ...unit.questions].flatMap(source => samples(source, 60)).forEach(q => {
                const answers = (q.fields || []).map(f => `${f.answer}${f.after}`);
                expect([...questionTexts(q), ...answers].join('\n'), q.text).not.toMatch(wrong);
            });
        });
    });

    test('表現の問題で、名詞で終わる文なら、答えは 体言止めだけ', () => {
        const isNounStop = kind => /体言止め|物の名前で止める/.test(kind);
        const asked = ['japanese-6', 'japanese-7'].map(id => courses.find(c => c.id === id).units.flatMap(u => u.questions)
            .flatMap(source => samples(source, 60))
            .filter(q => [q.answer, ...(q.wrongs || [])].some(isNounStop) && /「.+」/.test(q.text)));
        asked.forEach(questions => {
            expect(questions.length).toBeGreaterThan(0);
            questions.forEach(q => {
                const sentence = q.text.match(/「(.+)」/)[1].replace(/。$/, '');
                if (/[一-龠ァ-ヶー]$/.test(sentence)) expect(isNounStop(q.answer), q.text).toBe(true);
            });
        });
    });

    test('読みを答える問題では、ふりがなで答えを見せない', () => {
        Kit.setReader({ grade: 1, all: true });
        units.filter(u => u.unit.words).forEach(({ unit }) => unit.questions.forEach(source => samples(source, 20).forEach(q => {
            const p = Kit.fill(document.createElement('p'), `${q.text}${q.answer}`);
            const word = q.why.match(/\{(.+?)\|-\}/)[1];
            expect([...p.querySelectorAll('ruby')].some(r => r.firstChild.textContent.includes(word)), q.text).toBe(false);
        })));
        Kit.setReader({ grade: 7, all: false });
    });
});

describe('時こくの問題', () => {
    test.each(units.map(u => [u.name, u]))('%s: 「1月10日の25時」のような、ない時こくを出さない', (name, { unit }) => {
        unit.questions.forEach(source => samples(source, 200).forEach(q => {
            const hours = [...q.text.matchAll(/日の(\d+)時(?!間)/g)].map(m => Number(m[1]));
            hours.forEach(hour => expect(hour, q.text).toBeLessThan(24));
        }));
    });
});

describe('社会の地図', () => {
    const { PREFECTURES } = require('./figures.js');
    it('47都道府県が 重ならずに ならび、地方ごとの数が合っている', () => {
        expect(new Set(PREFECTURES.map(p => p[0])).size).toBe(47);
        expect(new Set(PREFECTURES.map(p => `${p[2]},${p[3]}`)).size).toBe(47);
        const count = {};
        for (const [, region] of PREFECTURES) count[region] = (count[region] || 0) + 1;
        expect(count).toEqual({ 北海道: 1, 東北: 6, 関東: 7, 中部: 9, 近畿: 7, 中国: 5, 四国: 4, 九州: 8 });
    });
});

describe('英語の問題', () => {
    const sources = courses.filter(c => c.id.startsWith('english')).flatMap(c => c.units.flatMap(u => u.questions));
    it('ききとり問題は、問題文に 読み上げる英語を 出していない', () => {
        for (const source of sources) {
            for (let i = 0; i < 20; i++) {
                const q = Kit.makeQuestion(source);
                if (q.listen) expect(q.text).not.toContain(q.say);
            }
        }
    });
});

describe('ふりがな', () => {
    const readings = text => Kit.splitReadings(text).filter(p => p.ruby).map(p => p.ruby);

    test.each([
        ['3分', ['ぷん']], ['5分', ['ふん']], ['3分の1', ['ぶん']], ['半分', ['はんぶん']], ['6本と3本と2本', ['ぽん', 'ぼん', 'ほん']],
        ['1人と3人', ['ひとり', 'にん']], ['読み方と東の方', ['よ', 'かた', 'ひがし', 'ほう']], ['大きい', ['おお']], ['わる数と大きな数', ['すう', 'おお', 'かず']],
        ['10日と3日', ['とおか', 'みっか']], ['3の2乗、馬に乗る', ['じょう', 'うま', 'の']], ['たし算と計算', ['ざん', 'けいさん']], ['角をはかり、角を曲がる', ['かく', 'かどをま']],
        ['動詞の後とその後、5秒後', ['どうし', 'あと', 'ご', 'びょうご']], ['約束を尊重する', ['やくそく', 'そんちょう']], ['中1の夏と箱の中', ['ちゅう', 'なつ', 'はこ', 'なか']],
    ])('%s の読み', (text, expected) => {
        expect(readings(text)).toEqual(expected);
    });

    test('習っていない漢字だけに付ける。全部に付けることもできる', () => {
        const ruby = options => {
            Kit.setReader(options);
            return [...Kit.fill(document.createElement('p'), '花の根').querySelectorAll('rt')].map(rt => rt.textContent);
        };
        expect(ruby({ grade: 3, all: false })).toEqual(['ね']);
        expect(ruby({ grade: 4, all: false })).toEqual([]);
        expect(ruby({ grade: 4, all: true })).toEqual(['はな', 'ね']);
        Kit.setReader({ grade: 7, all: false });
    });

    test('分数・太字・改行・自分で決めたふりがなを表示し、HTML は文字のまま出す', () => {
        const p = Kit.fill(document.createElement('p'), '**[1/2]**\n{海月|くらげ}<b>');
        expect(p.querySelector('strong .frac-stack').getAttribute('aria-label')).toBe('2分の1');
        expect(p.querySelector('br')).not.toBeNull();
        expect(p.querySelector('b')).toBeNull();
        expect(p.textContent).toContain('<b>');
        expect(Kit.speechText('[1/2]×3 = □')).toBe('2ぶんの1かける3 は しかく');
        // 根号の横線は、数字の上だけに付ける
        expect(Kit.fill(document.createElement('p'), 'a_{n+1}=2^{n}').innerHTML).toBe('a<sub>n+1</sub>=2<sup>n</sup>');
        const root = Kit.fill(document.createElement('p'), '2√15+[√3/3]');
        expect([...root.querySelectorAll('.root-body')].map(b => b.textContent)).toEqual(['15', '3']);
        expect(Kit.speechText('−3x²−(−5)×√2')).toBe('マイナス3xの2じょうひく(マイナス5)かけるルート2');
    });
});

describe('initSchool', () => {
    let root;
    let school;
    const click = (selector) => root.querySelector(selector).click();
    const byText = (selector, text) => [...root.querySelectorAll(selector)].find(b => b.textContent.includes(text));
    const open = async (hash) => {
        window.location.hash = hash;
        await school.route();
    };
    /** 出ている問題（1 問だけのユニットにして確かめる） */
    const answer = value => root.querySelector(`.school-choice[data-value="${value}"]`).click();
    const single = { type: 'choice', text: '問い', answer: 'まる', wrongs: ['ばつ', 'さんかく'], why: 'りゆう' };
    const unit = { id: 'u', emoji: '🐱', title: 'ユニット', goal: 'めあて', foe: '🐱 ねこ', lesson: [{ text: 'はじめ' }, { ask: single }], questions: [single] };

    beforeEach(async () => {
        localStorage.clear();
        window.location.hash = '';
        courses.forEach(Kit.register);
        Kit.register({ id: 'math-3', boss: '👑 ボス', units: [unit, { ...unit, id: 'v', title: 'つぎ' }] });
        document.body.innerHTML = '<div id="school"></div>';
        root = document.getElementById('school');
        school = initSchool(root, { kit: Kit, figures: Figures });
        await school.ready;
    });
    afterEach(() => {
        school.destroy();
        window.location.hash = '';
    });

    test('学年を選ぶと、その学年の教科が出る', () => {
        root.querySelector('.level-btn[data-grade="4"]').click();
        expect([...root.querySelectorAll('.school-card')].map(a => a.getAttribute('href'))).toEqual(Kit.COURSES.filter(id => id.endsWith('-4')).map(id => `#${id}`));
    });

    test('知らない学年やユニットの URL でも、えらぶ画面になる', async () => {
        await open('#math-99');
        expect(root.querySelector('.school-card')).not.toBeNull();
        await open('#math-3/nothing');
        expect(root.querySelectorAll('.school-unit')).toHaveLength(3);
    });

    test('かいせつを最後まで読むと、れんしゅうになる', async () => {
        await open('#math-3/u');
        click('.school-next');
        expect(root.querySelector('.school-next').hidden).toBe(true);
        answer('まる');
        click('.school-next');
        expect(root.querySelector('.school-count').textContent).toContain('れんしゅう 1 / 5');
    });

    test('れんしゅうは、1 回まちがえても考えなおせて、2 回目で答えと理由が出る', async () => {
        await open('#math-3/u');
        byText('.school-step', 'れんしゅう').click();
        answer('ばつ');
        expect(root.querySelector('.school-feedback').textContent).toContain('もう1回');
        expect(root.querySelector('.school-next').hidden).toBe(true);
        answer('さんかく');
        expect(root.querySelector('.school-feedback').textContent).toContain('こたえは まる');
        expect(root.querySelector('.school-feedback').textContent).toContain('りゆう');
        expect(root.querySelector('.school-next').hidden).toBe(false);
    });

    test('バトルに勝つと星となかまが残り、つぎのユニットへ進める', async () => {
        await open('#math-3/u');
        byText('.school-step', 'バトル').click();
        // 体力 8。3 れんぞくごとに 2 へるので、6 問で勝つ
        for (let i = 0; i < 6; i++) {
            answer('まる');
            click('.school-next');
        }
        root.querySelectorAll('rt').forEach(rt => rt.remove());
        expect(root.querySelector('.win').textContent).toContain('ねこに 勝った！');
        expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).stars).toEqual({ 'math-3/u': 3 });
        expect(byText('.school-main-btn', 'つぎ')).toBeTruthy();
        await open('#math-3');
        expect(root.querySelector('.school-unit').classList.contains('cleared')).toBe(true);
        expect(root.querySelector('.school-friends').textContent).toContain('🐱');
    });

    test('3 回まちがえると負けて、見なおしが出る。星は付かない', async () => {
        await open('#math-3/u');
        byText('.school-step', 'バトル').click();
        for (let i = 0; i < 3; i++) {
            answer('ばつ');
            click('.school-next');
        }
        expect(root.querySelector('.school-missed').textContent).toContain('りゆう');
        expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).stars).toEqual({});
    });

    test('数を入力する問題は、画面のキーでもキーボードでも答えられる', async () => {
        const q = Kit.numbers('7÷2', [['', 3, ''], ['あまり', 1, '']], 'りゆう');
        Kit.register({ id: 'math-3', boss: '👑 ボス', units: [{ ...unit, questions: [q] }] });
        await open('#math-3/u');
        byText('.school-step', 'れんしゅう').click();
        const [first, second] = root.querySelectorAll('.school-input');
        byText('.school-key', '3').click();
        second.focus();
        second.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
        expect([first.value, second.value]).toEqual(['3', '1']);
        second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(root.querySelector('.school-feedback').textContent).toContain('せいかい');
    });

    test('小1 では、画面と答えを読み上げ、選ぶことばを 1 つずつ聞ける。絵文字は読まない', async () => {
        const spoken = [];
        window.speakJapanese = text => spoken.push(text);
        Kit.register({ id: 'math-1', boss: '👑 ボス', units: [{ ...unit, lesson: [{ text: '🍎 はじめ' }, { text: 'つぎ' }, { ask: single }] }] });
        await open('#math-1/u');
        expect(spoken).toEqual([' はじめ']);
        click('.school-next');
        click('.school-next');
        expect(spoken.at(-1)).toMatch(/^問い|とい/);
        const before = spoken.length;
        [...root.querySelectorAll('.school-choice-speak')].find(b => b.getAttribute('aria-label').includes('さんかく')).click();
        expect(spoken.slice(before)).toEqual(['さんかく']);
        answer('まる');
        expect(spoken.at(-1)).toBe('せいかい！。りゆう');
        // 止めたあとは読まない。ほかの学年でも読まない
        click('.auto-read-toggle');
        expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).autoRead).toBe(false);
        const stopped = spoken.length;
        click('.school-next');
        expect(spoken.length).toBe(stopped);
        await open('#math-3/u');
        expect(spoken.length).toBe(stopped);
        expect(root.querySelector('.auto-read-toggle')).toBeNull();
        delete window.speakJapanese;
    });

    test('中学のコースでは、マイナスのキーで負の数を入力できる', async () => {
        Kit.register({ id: 'math-7', boss: '👑 ボス', units: [{ ...unit, questions: [Kit.number('3−8 = □', -5, '', 'りゆう')] }] });
        await open('#math-7/u');
        byText('.school-step', 'れんしゅう').click();
        const input = root.querySelector('.school-input');
        byText('.school-key', '±').click();
        byText('.school-ok', 'こたえる').click();
        // 符号だけでは、まだ答えたことにならない
        expect(root.querySelector('.school-feedback').textContent).toBe('');
        byText('.school-key', '5').click();
        expect(input.value).toBe('−5');
        input.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true }));
        expect(input.value).toBe('5');
        input.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true }));
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(root.querySelector('.school-feedback').textContent).toContain('せいかい');
        await open('#math-3/u');
        byText('.school-step', 'れんしゅう').click();
        expect(byText('.school-key', '±')).toBeFalsy();
    });

    test('二次方程式の2つの解は、どちらの順に入れてもよい。ほかの問題では、順番も見る', async () => {
        const solve = async (fields, typed) => {
            Kit.register({ id: 'math-9', boss: '👑 ボス', units: [{ ...unit, questions: [Kit.numbers('x²−5x+6=0\nを解くと？', fields, 'りゆう')] }] });
            await open('#');
            await open('#math-9/u');
            byText('.school-step', 'れんしゅう').click();
            const inputs = [...root.querySelectorAll('.school-input')];
            typed.forEach((key, i) => { inputs[i].focus(); inputs[i].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });
            byText('.school-ok', 'こたえる').click();
            return root.querySelector('.school-feedback').textContent.includes('せいかい');
        };
        const roots = [['x=', 2, ''], ['x=', 3, '']];
        expect(await solve(roots, ['2', '3'])).toBe(true);
        expect(await solve(roots, ['3', '2'])).toBe(true);
        expect(await solve(roots, ['2', '2'])).toBe(false);
        expect(await solve([['x=', 2, ''], ['y=', 3, '']], ['3', '2'])).toBe(false);
    });

    test('ならべる問題は、まちがえると選びなおせる', async () => {
        Kit.register({ id: 'math-3', boss: '👑 ボス', units: [{ ...unit, questions: [Kit.order('ならべよう', ['1', '2', '3'], 'りゆう')] }] });
        await open('#math-3/u');
        byText('.school-step', 'れんしゅう').click();
        ['3', '2', '1'].forEach(answer);
        expect(root.querySelectorAll('.school-order-slots li')).toHaveLength(0);
        ['1', '2', '3'].forEach(answer);
        expect(root.querySelector('.school-feedback').textContent).toContain('せいかい');
    });

    test('保存データがこわれていても動く', async () => {
        school.destroy();
        localStorage.setItem(STORAGE_KEY, '{"stars":{"math-3/u":9},"grade":"x"');
        school = initSchool(root, { kit: Kit, figures: Figures });
        await school.ready;
        expect(root.querySelector('.school-card')).not.toBeNull();
    });
});
