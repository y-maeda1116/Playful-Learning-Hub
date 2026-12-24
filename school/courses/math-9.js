/** 中学3年 数学（中学校学習指導要領の第3学年「数学」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, number, numbers, order, round, fraction, signed, paren, poly, others } = Kit;

    const nonZero = (R, max) => R.int(1, max) * R.pick([1, -1]);
    const square = (b, c, a = 1) => poly([[a, 'x²'], [b, 'x'], [c, '']]);
    const bracket = n => `(x${n < 0 ? '−' : '+'}${Math.abs(n)})`;
    const simplify = (expression, answer, wrongs, why) => choice(`${expression} を計算すると？`, answer, others(answer, wrongs), why);
    const expand = (expression, answer, wrongs, why) => choice(`${expression} を展開すると？`, answer, others(answer, wrongs), why);
    const factor = (expression, answer, wrongs, why) => choice(`${expression} を因数分解すると？`, answer, others(answer, wrongs), why);
    /** k√n の形。n が 1 なら、ふつうの数で書く */
    const root = (k, n) => (n === 1 ? signed(k) : `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}√${n}`);
    /** √n を k√m の形にした [k, m] */
    const outside = n => { let k = 1; for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i; return [k, n / (k * k)]; };
    const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];

    // ---- 図 ----
    const CENTER = [160, 112]; const RADIUS = 88;
    const onCircle = (degrees, r = RADIUS) => [round(CENTER[0] + r * Math.cos((degrees * Math.PI) / 180)), round(CENTER[1] - r * Math.sin((degrees * Math.PI) / 180))];
    const named = (degrees, name) => { const [x, y] = onCircle(degrees, RADIUS + 14); return [x, y + 5, name]; };
    /** 弧 AB に対する円周角と中心角。central は中心角、at は P の位置 */
    const inscribed = (F, central, at, { center = '', angle = '' }) => {
        const [a, b, p] = [270 - central / 2, 270 + central / 2, at];
        const [A, B, P] = [a, b, p].map(d => onCircle(d));
        return F.geo(320, 226, '円周角と中心角', { circles: [[CENTER, RADIUS]], lines: [[P, A], [P, B], ...(center === null ? [] : [[CENTER, A], [CENTER, B]])], dots: [CENTER], angles: [[P, A, B, angle], ...(center === null ? [] : [[CENTER, A, B, center, 16]])], labels: [named(a, 'A'), named(b, 'B'), named(p, 'P'), [CENTER[0] + 12, CENTER[1] - 8, 'O']] });
    };
    /** 直角三角形。底辺 a、高さ b。長さの文字は [底辺, 高さ, 斜辺] */
    const rightTriangle = (F, a, b, [base, height, slant]) => {
        const k = Math.min(200 / a, 130 / b); const [w, h] = [a * k, b * k]; const [x, y] = [(320 - w) / 2, 160];
        return F.geo(320, 190, '直角三角形', { shapes: [[[x, y], [x + w, y], [x + w, y - h]]], rights: [[[x + w, y], [x, y], [x + w, y - h]]], labels: [[x + w / 2, y + 20, base], [x + w + 24, y - h / 2 + 5, height], [x + w / 2 - 18, y - h / 2 - 8, slant]] });
    };
    /** 相似な2つの三角形。長さは [AB, BC] と [DE, EF] */
    const twoTriangles = (F, one, two, ratio = 1.5) => {
        const at = (x, k) => [[x + 26 * k, 160 - 76 * k], [x, 160], [x + 86 * k, 160]];
        const [p, q] = [at(26, 1), at(156, ratio)];
        const side = ([A, B, C], [ab, bc]) => [[(A[0] + B[0]) / 2 - 14, (A[1] + B[1]) / 2 + 2, ab], [(B[0] + C[0]) / 2, 180, bc]];
        const names = ([A, B, C], [a, b, c]) => [[A[0], A[1] - 7, a], [B[0] - 10, 172, b], [C[0] + 10, 172, c]];
        return F.geo(320, 190, '相似な2つの三角形', { shapes: [p, q], labels: [...side(p, one), ...side(q, two), ...names(p, 'ABC'), ...names(q, 'DEF')] });
    };
    /** △ABC と、BC に平行な DE。labels は [AD, DB, DE, BC] */
    const parallelCut = (F, t, [ad, db, de, bc]) => {
        const [A, B, C] = [[150, 20], [50, 170], [270, 170]];
        const on = (P, Q) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
        const [D, E] = [on(A, B), on(A, C)]; const middle = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
        const [m, n] = [middle(A, D), middle(D, B)];
        return F.geo(320, 200, '三角形と平行線', { shapes: [[A, B, C]], lines: [[D, E]], labels: [[A[0], 14, 'A'], [B[0] - 12, 178, 'B'], [C[0] + 12, 178, 'C'], [D[0] - 14, D[1] + 4, 'D'], [E[0] + 14, E[1] + 4, 'E'], [m[0] - 16, m[1] + 2, ad], [n[0] - 16, n[1] + 2, db], [(D[0] + E[0]) / 2, D[1] - 6, de], [(B[0] + C[0]) / 2, 190, bc]] });
    };
    const tiles = (F, a, b) => F.svg(280, 230, '式の展開を面積で表した図', F.rect(40, 30, 120, 120, { fill: '#dcebf7' }), F.rect(160, 30, b * 16, 120, { fill: '#fdeccb' }), F.rect(40, 150, 120, a * 16, { fill: '#d6efdc' }), F.rect(160, 150, b * 16, a * 16, { fill: '#f9d5d3' }),
        F.text(100, 95, 'x²'), F.text(160 + b * 8, 95, `${b}x`), F.text(100, 155 + a * 8, `${a}x`), F.text(160 + b * 8, 155 + a * 8, a * b), F.text(100, 22, 'x'), F.text(160 + b * 8, 22, b), F.text(26, 95, 'x'), F.text(26, 155 + a * 8, a));

    const course = {
        id: 'math-9',
        boss: '👑 数学の大魔王',
        units: [
            {
                id: 'tenkai', emoji: '🪟', title: '式の展開', goal: 'かっこを開いて、広げよう', foe: '🪟 テンカイマド',
                lesson: [
                    { text: 'かっこの積の形の式を、単項式の和の形に広げることを **展開** という。\n**(a+b)(c+d)=ac+ad+bc+bd**\n(x+2)(x+3) は、たて x+2、横 x+3 の長方形の面積と考えられるよ。', lab: { sliders: [{ label: 'たてにたす数', min: 1, max: 4, value: 2 }, { label: '横にたす数', min: 1, max: 6, value: 3 }], draw: (F, a, b) => ({ fig: tiles(F, a, b), text: `(x+${a})(x+${b})=x²+${b}x+${a}x+${a * b}=**${square(a + b, a * b)}**` }) } },
                    { text: '上の図から、乗法公式が見えてくる。\n**(x+a)(x+b)=x²+(a+b)x+ab**\nxの係数は **和**、最後の数は **積** だね。', ask: expand('(x+5)(x−2)', 'x²+3x−10', ['x²+3x+10', 'x²−3x−10', 'x²+7x−10'], '和は 5−2=3、積は 5×(−2)=−10 だよ。') },
                    { text: '**(x+a)²=x²+2ax+a²**\n**(x−a)²=x²−2ax+a²**\n(x+3)² を x²+9 としないように注意！ まん中の「2倍の積」を忘れずに。', ask: expand('(x−4)²', 'x²−8x+16', ['x²−16', 'x²+16', 'x²−4x+16'], '−2×4=−8、4²=16 だよ。') },
                    { text: '**(x+a)(x−a)=x²−a²**\n和と差の積は、2乗の差。暗算にも使えるよ。\n102×98=(100+2)(100−2)=10000−4=**9996**', ask: number('公式を使って計算しよう。51×49 は？', 2499, '', '(50+1)(50−1)=2500−1 だね。') },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [a, b] = [nonZero(R, 9), nonZero(R, 9)]; const c = a === -b ? b + (b > 0 ? 1 : -1) : b; if (a === c) return expand(`${bracket(a)}²`, square(2 * a, a * a), [square(0, a * a), square(a, a * a), square(2 * a, -a * a)], `まん中は 2×${paren(a)}=${signed(2 * a)} だよ。`); return expand(`${bracket(a)}${bracket(c)}`, square(a + c, a * c), [square(a + c, -a * c), square(a - c, a * c), square(a * c, a + c), square(-(a + c), a * c)], `和は ${signed(a + c)}、積は ${signed(a * c)}`); }),
                    R => { const a = nonZero(R, 9); return expand(`${bracket(a)}²`, square(2 * a, a * a), [square(0, a * a), square(a, a * a), square(-2 * a, a * a)], `まん中は 2×${paren(a)}=${signed(2 * a)}、最後は ${a * a}`); },
                    R => { const a = R.int(2, 12); return expand(`(x+${a})(x−${a})`, `x²−${a * a}`, [`x²+${a * a}`, `x²−${2 * a}`, square(-2 * a, -a * a)], `和と差の積だから、x²−${a}²`); },
                    R => { const [a, b, c] = [R.int(2, 6), nonZero(R, 5), nonZero(R, 5)]; return expand(`${a}x(${poly([[b, 'x'], [c, '']])})`, poly([[a * b, 'x²'], [a * c, 'x']]), [poly([[a * b, 'x²'], [c, 'x']]), poly([[a * b, 'x'], [a * c, '']]), poly([[a * b, 'x²'], [-a * c, 'x']]), poly([[a * b, 'x²'], [a * c + 1, 'x']])], '分配法則で、両方の項にかけるよ。'); },
                    R => { const [a, b] = [R.int(2, 5), R.int(1, 6)]; return expand(`(${a}x+${b})²`, square(2 * a * b, b * b, a * a), [square(a * b, b * b, a * a), square(0, b * b, a * a), square(2 * a * b, b * b, a)], `${a}x をひとまとまりとみて、(${a}x)²+2×${b}×${a}x+${b}²`); },
                    R => { const [a, b] = [R.int(1, 5), R.int(1, 5)]; const c = a === b ? b + 1 : b; return simplify(`(x+${a})²−(x+${c})(x−${c})`, poly([[2 * a, 'x'], [a * a + c * c, '']]), [poly([[2 * a, 'x'], [a * a - c * c, '']]), poly([[2, 'x²'], [2 * a, 'x'], [a * a - c * c, '']]), poly([[a, 'x'], [a * a + c * c, '']])], `ひくほうはかっこを付けて −(x²−${c * c})。符号に気をつけよう。`); },
                    R => { const [n, d] = [R.pick([30, 40, 50, 60, 100]), R.int(1, 3)]; return number(`(a+b)(a−b)=a²−b² を使って、${n + d}×${n - d} は？`, n * n - d * d, '', `(${n}+${d})(${n}−${d})=${n * n}−${d * d}`); },
                ],
            },
            {
                id: 'insu', emoji: '🧩', title: '因数分解', goal: '展開を、逆もどり', foe: '🧩 インスウパズル',
                lesson: [
                    { text: '整数や式が積の形で表されるとき、1つ1つを **因数** という。\n多項式をいくつかの因数の積の形にすることが **因数分解**。展開の逆だね。\nx²+5x+6　⇄　(x+2)(x+3)' },
                    { text: '**①まず、共通因数をくくり出す**\n2x²+6x=2x(x+3)\n**②次に、公式を考える**', ask: factor('3x²−12x', '3x(x−4)', ['3(x²−4x)', 'x(3x−12)', '3x(x−12)'], '3(x²−4x) は、まだ x でくくれるよ。できるところまで分けよう。') },
                    { text: 'x²+7x+12 なら、**たして7、かけて12** になる2つの数をさがす。\nかけて12の組から先に考えるのがこつ。', lab: { sliders: [{ label: '1つ目の数', min: 1, max: 6, value: 1 }], draw: (F, a) => { const b = a === 5 ? null : 12 / a; return b === null ? { fig: F.steps([['5', '12は5でわりきれない']]), text: '別の数をためそう。' } : { fig: F.steps([['積', `${a}×${b}=12 ⭕`], ['和', `${a}+${b}=${a + b} ${a + b === 7 ? '⭕' : '❌'}`]]), text: a + b === 7 ? '見つけた！ x²+7x+12=**(x+3)(x+4)**' : '和が7になる組は、どれかな。' }; } } },
                    { text: 'ほかの公式も、展開を逆に見ればいい。\n**x²+2ax+a²=(x+a)²**\n**x²−a²=(x+a)(x−a)**', ask: factor('x²−49', '(x+7)(x−7)', ['(x−7)²', '(x+7)²', '(x+49)(x−1)'], '49=7²。2乗の差の形だね。') },
                ],
                questions: [
                    ...[0, 1, 2].map(() => R => { const a = nonZero(R, 8); let b = nonZero(R, 8); if (b === a || b === -a) b = a > 0 ? a + 1 : a - 1; return factor(square(a + b, a * b), `${bracket(a)}${bracket(b)}`, [`${bracket(-a)}${bracket(-b)}`, `${bracket(a)}${bracket(-b)}`, `${bracket(-a)}${bracket(b)}`], `たして ${signed(a + b)}、かけて ${signed(a * b)} になるのは、${signed(a)} と ${signed(b)}`); }),
                    R => { const a = nonZero(R, 9); return factor(square(2 * a, a * a), `${bracket(a)}²`, [`${bracket(-a)}²`, `${bracket(a)}${bracket(-a)}`, `${bracket(2 * a)}²`], `${a * a}=${Math.abs(a)}²、まん中は2倍の積だね。`); },
                    R => { const a = R.int(2, 10); return factor(`x²−${a * a}`, `(x+${a})(x−${a})`, [`(x−${a})²`, `(x+${a})²`, `(x+${a * a})(x−1)`], '2乗の差は、和と差の積になるよ。'); },
                    R => { const [k, a] = [R.int(2, 5), R.int(2, 6)]; return factor(`${k}x²−${k * a * a}`, `${k}(x+${a})(x−${a})`, [`${k}(x−${a})²`, `(${k}x+${a})(x−${a})`, `${k}(x+${a})²`], `先に ${k} でくくって ${k}(x²−${a * a})`); },
                    R => { const [a, b] = [R.int(2, 6), R.int(2, 7)]; return factor(`${a}x²+${a * b}x`, `${a}x(x+${b})`, [`${a}x(x+${a * b})`, `${a}(x+${b})`, `x(${a}x+${b})`], `共通因数は ${a}x だよ。`); },
                    R => { const n = R.int(21, 60); return number(`因数分解を使うと楽だよ。${n + 1}²−${n}² は？`, 2 * n + 1, '', `(${n + 1}+${n})(${n + 1}−${n})=${2 * n + 1}×1`); },
                    order('「となり合う奇数の積に1をたすと、4の倍数になる」を説明する順番は？', ['nを整数とすると、2つの奇数は 2n−1、2n+1 と表せる', '(2n−1)(2n+1)+1=4n²−1+1', '=4n²', 'n² は整数だから、4n² は4の倍数である'], '3×5+1=16、5×7+1=36。いつも偶数の2乗になるね。'),
                ],
            },
            {
                id: 'heihokon', emoji: '🌱', title: '平方根', goal: '2乗すると2になる数って？', foe: '🌱 ルートプラント',
                lesson: [
                    { text: '2乗するとaになる数を、aの **平方根** という。\n9の平方根は 3 と −3。2つまとめて **±3** と書く。\nでは、2の平方根は？', lab: { sliders: [{ label: 'x', min: 1.4, max: 1.42, step: 0.001, value: 1.4 }], draw: (F, x) => { const v = Math.round(x * 1000) / 1000; const s = round(v * v); return { fig: F.steps([['x', `= ${v}`], ['x²', `= ${s}`]]), text: s < 2 ? `2より少し小さい。${v >= 1.414 ? 'もう、すぐそこ！' : 'もっと大きく。'}` : '2をこえた。2の平方根は、この手前にあるはず。' }; } } },
                    { text: '2の平方根の正のほうを **√2**（ルート2）と書く。負のほうは −√2。\n√2=1.41421356… と、どこまでも続く数だよ。\n**√9=3** のように、根号を使わずに表せることもある。', ask: choice('√16 はいくつ？', '4', ['±4', '8', '−4'], '√16 は「16の平方根のうち、正のほう」。16の平方根なら ±4 だよ。') },
                    { text: '大小は、2乗してくらべる。\n3=√9 だから、**√7<3**。\n正方形で考えると、面積7の正方形の1辺は、面積9の正方形の1辺より短いね。', ask: choice('4 と √15 では、どちらが大きい？', '4', ['√15', '同じ'], '4=√16 だから、√15 より大きいよ。') },
                    { text: '分数で表せる数を **有理数**、表せない数を **無理数** という。', test: { yes: '有理数', no: '無理数', items: [['🔢', '0.25', true, '[1/4] と表せるね'], ['🌱', '√3', false, '分数では表せない。1.732… と、くり返しなく続く'], ['⭕', '円周率π', false, '3.14159… と、くり返しなく続く'], ['✅', '√25', true, '5だから、有理数だよ']] } },
                ],
                questions: [
                    R => { const n = R.int(2, 12); return choice(`${n * n} の平方根は？`, `±${n}`, [n, `±${n * n}`, `√${n}`], `${n}² も (−${n})² も ${n * n}。2つあるよ。`); },
                    R => { const n = R.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]); return choice(`${n} の平方根は？`, `±√${n}`, [`√${n}`, `±${n}`, `√${n * n}`], '正と負の2つあることに注意しよう。'); },
                    R => { const n = R.int(2, 12); return number(`−√${n * n} を、根号を使わずに表すと？`, -n, '', `√${n * n}=${n} に、マイナスが付いているよ。`); },
                    R => { const n = R.int(2, 15); return number(`(√${n})² は？`, n, '', `2乗すると ${n} になる数が √${n} だったね。`); },
                    R => { const a = R.int(2, 9); const b = a * a + R.pick([-1, 1, -2, 2]); return choice('大きいのはどちら？', b > a * a ? `√${b}` : String(a), [b > a * a ? String(a) : `√${b}`], `${a}=√${a * a} だよ。`); },
                    R => { const n = R.pick([5, 7, 11, 14, 19, 23, 30, 39, 45, 52]); const low = Math.floor(Math.sqrt(n)); return choice(`√${n} は、どの整数の間にある？`, `${low}と${low + 1}の間`, [`${low - 1}と${low}の間`, `${low + 1}と${low + 2}の間`, `${n - 1}と${n + 1}の間`], `${low}²=${low * low}、${low + 1}²=${(low + 1) ** 2} だからね。`); },
                    choice('無理数はどれ？', '√5', ['√4', '0.3', '[2/7]'], '√4=2。0.3=[3/10]。[2/7] は分数そのものだね。'),
                    R => { const n = R.int(2, 9); return number(`面積が${n * n}cm²の正方形の1辺は？`, n, 'cm', `√${n * n}=${n}。負の数は、長さには使えないよ。`); },
                ],
            },
            {
                id: 'konkeisan', emoji: '🧪', title: '根号をふくむ計算', goal: '√を自由にあやつろう', foe: '🧪 ルートケミスト',
                lesson: [
                    { text: 'a、b が正の数のとき\n**√a×√b=√(a×b)**　**√a÷√b=√(a÷b)**\n√2×√3=√6 だよ。', ask: simplify('√2×√18', '6', ['√20', '36', '2√3'], '√36=6 だね。') },
                    { text: '**2乗の因数は、√の外に出せる**\n√12=√(4×3)=√4×√3=**2√3**\n√の中は、できるだけ小さい自然数にしておこう。', lab: { sliders: [{ label: '√の中', min: 8, max: 50, value: 12 }], draw: (F, n) => { const [k, m] = outside(n); return { fig: F.steps([[`√${n}`, k > 1 ? `= √(${k * k}×${m})` : 'もう簡単にできない'], ['', k > 1 ? `= **${root(k, m)}**` : '']]), text: k > 1 ? `${n} の中に ${k}² がかくれていたね。` : `${n} は、2乗の因数をもっていないよ。` }; } } },
                    { text: 'たし算・ひき算は、**√の中が同じものだけ** まとめる。文字式の同類項と同じだよ。\n3√2+5√2=**8√2**\n√2+√3 は、√5 には **ならない**！', ask: simplify('√27−√3', '2√3', ['√24', '3', '4√3'], '√27=3√3 だから、3√3−√3 だね。') },
                    { text: '分母に√があるときは、分母と分子に同じ数をかけて、分母を整数にする。これを **分母の有理化** という。\n[6/√3] = [6×√3/√3×√3] = [6√3/3] = **2√3**', ask: choice('[10/√5] の分母を有理化すると？', '2√5', ['√5', '10√5', '√2'], '[10√5/5]=2√5 だよ。') },
                ],
                questions: [
                    R => { const [k, m] = [R.int(2, 6), R.pick([2, 3, 5, 6, 7])]; return choice(`√${k * k * m} を a√b の形にすると？`, root(k, m), others(root(k, m), [root(m, k === 4 ? 5 : k), root(k * k, m), root(k + 1, m), root(k, m + 1)]), `${k * k * m}=${k}²×${m}`); },
                    R => { const [a, b, m] = [R.int(2, 8), R.int(1, 7), R.pick([2, 3, 5, 6, 7])]; return simplify(`${root(a, m)}+${root(b, m)}`, root(a + b, m), [root(a + b, 2 * m), root(a * b === a + b ? a * b + 1 : a * b, m), root(a + b + 1, m)], `√${m} をひとまとまりとみて、${a}+${b}=${a + b}`); },
                    R => { const [a, b, m] = [R.int(3, 6), R.int(1, 2), R.pick([2, 3, 5])]; return simplify(`√${a * a * m}−√${b * b * m}`, root(a - b, m), [`√${(a * a - b * b) * m}`, root(a + b, m), String((a - b) * m)], `${root(a, m)}−${root(b, m)} だよ。`); },
                    R => { const [a, b, m, n] = [R.int(2, 5), R.int(2, 5), 2, R.pick([3, 5, 7])]; return simplify(`${root(a, m)}×${root(b, n)}`, root(a * b, m * n), [root(a + b, m * n), root(a * b, m + n), root(a * b + 1, m * n)], '外の数どうし、√の中どうしをかけるよ。'); },
                    R => { const m = R.pick([2, 3, 5, 7]); const k = R.int(2, 5); return choice(`[${k * m}/√${m}] の分母を有理化すると？`, root(k, m), [root(k * m, m), String(k), root(k + 1, m)], `分母と分子に √${m} をかけて [${root(k * m, m)}/${m}]`); },
                    R => { const [m, a] = [R.pick([2, 3, 5, 6, 7]), R.int(1, 4)]; return simplify(`(√${m}+${a})(√${m}−${a})`, signed(m - a * a), [String(m + a * a), `${m}−${root(2 * a, m)}`, signed(m - a * a - 1)], `乗法公式で (√${m})²−${a}²=${m}−${a * a}`); },
                    R => { const [a, b] = R.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]); return simplify(`(√${a}+√${b})²`, `${a + b}+2√${a * b}`, [String(a + b), `${a + b}+√${a * b}`, `${a * b}+2√${a + b}`], `2×√${a}×√${b} を忘れずに。`); },
                    R => { const [v, name] = R.pick([[1.414, 200], [14.14, 20000], [0.1414, 0.02]]); return number(`√2=1.414 とするとき、√${name} の値は？`, v * 10, '', name === 200 ? '√200=10√2 だよ。' : name === 20000 ? '√20000=100√2 だよ。' : '√0.02 は √2 の [1/10]。小数点の動きに注目しよう。'); },
                ],
            },
            {
                id: 'nijihotei', emoji: '✖️', title: '二次方程式の解き方', goal: '答えが2つある方程式', foe: '✖️ ダブルアンサー',
                lesson: [
                    { text: '(xの二次式)=0 の形になる方程式を **二次方程式** という。\nx²−5x+6=0 に、いろいろな数を代入してみよう。', lab: { sliders: [{ label: 'x', min: 0, max: 5, value: 0 }], draw: (F, x) => { const v = x * x - 5 * x + 6; return { fig: F.steps([['x²−5x+6', `= ${x}²−5×${x}+6 = **${v}**`]]), text: v === 0 ? `0になった！ **x=${x}** は解の1つ。解はもう1つあるよ。` : '0にならないから、解ではないね。' }; } } },
                    { text: '**因数分解で解く**\nAB=0 なら、**A=0 または B=0**。\nx²−5x+6=0\n(x−2)(x−3)=0\nだから **x=2、x=3**', ask: numbers('x²+x−6=0\nを解くと？', [['x=', -3, ''], ['x=', 2, '']], '(x+3)(x−2)=0 だよ。（どちらを先に入れてもいいよ）') },
                    { text: '**平方根の考えで解く**\nx²=7 なら **x=±√7**\n(x−1)²=5 なら x−1=±√5 だから **x=1±√5**', ask: choice('(x+2)²=3 の解は？', 'x=−2±√3', ['x=2±√3', 'x=±√5', 'x=−2±3'], 'x+2=±√3。2を移項しよう。') },
                    { text: '**解の公式** は、どんな二次方程式にも使える切り札。\nax²+bx+c=0 の解は\n**x=[−b±√(b²−4ac)/2a]**\nx²+3x+1=0 なら x=[−3±√5/2]', ask: choice('x²−5x+3=0 の解は？', 'x=[5±√13/2]', ['x=[−5±√13/2]', 'x=[5±√37/2]', 'x=5±√13'], 'b=−5 だから −b=5。b²−4ac=25−12=13') },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const p = nonZero(R, 8); let q = nonZero(R, 8); if (p === q) q = p > 0 ? p + 1 : p - 1; const [low, high] = [Math.min(p, q), Math.max(p, q)]; return numbers(`${square(-(p + q), p * q)}=0\nを解くと？`, [['x=', low, ''], ['x=', high, '']], `${bracket(-low)}${bracket(-high)}=0 と因数分解できるよ。`); }),
                    R => { const a = nonZero(R, 9); return numbers(`${square(-a, 0)}=0\nを解くと？`, [['x=', Math.min(0, a), ''], ['x=', Math.max(0, a), '']], `x${bracket(-a)}=0。x=0 を忘れずに。`); },
                    R => { const a = nonZero(R, 9); return numbers(`${square(-2 * a, a * a)}=0\nを解くと？`, [['x=', a, '']], `${bracket(-a)}²=0。解が1つだけのときもあるよ。`); },
                    R => { const n = R.pick([2, 3, 5, 6, 7, 10, 11]); const k = R.int(2, 5); return choice(`${k}x²=${k * n} の解は？`, `x=±√${n}`, [`x=√${n}`, `x=±${n}`, `x=±√${k * n}`], `両辺を${k}でわって x²=${n}`); },
                    R => { const [a, n] = [nonZero(R, 6), R.pick([2, 3, 5, 6, 7])]; return choice(`${bracket(-a)}²=${n} の解は？`, `x=${signed(a)}±√${n}`, [`x=${signed(-a)}±√${n}`, `x=±√${n}`, `x=${signed(a)}±${n}`], `x${a > 0 ? '−' : '+'}${Math.abs(a)}=±√${n} だよ。`); },
                    R => { const [a, b, c, d] = R.pick([[1, 3, 1, 5], [1, 5, 2, 17], [1, -3, -1, 13], [1, 1, -1, 5], [1, -7, 5, 29], [1, 5, 3, 13], [1, -1, -3, 13]]); return choice(`${square(b, c, a)}=0 の解は？`, `x=[${signed(-b)}±√${d}/2]`, [`x=[${signed(b)}±√${d}/2]`, `x=[${signed(-b)}±√${d + 4}/2]`, `x=${signed(-b)}±√${d}`], `解の公式で b²−4ac=${b * b}${-4 * a * c < 0 ? '−' : '+'}${Math.abs(4 * a * c)}=${d}`); },
                    R => { const [p, q] = [R.int(1, 5), R.int(1, 5)]; return choice(`解が ${p} と −${q} になる二次方程式は？`, `(x−${p})(x+${q})=0`, others(`(x−${p})(x+${q})=0`, [`(x+${p})(x−${q})=0`, `(x−${p})(x−${q})=0`, `(x+${p})(x+${q})=0`].filter(w => p !== q || !w.startsWith(`(x+${p})(x−`))), 'かっこの中が0になるxをさがそう。'); },
                ],
            },
            {
                id: 'nijiriyo', emoji: '🏡', title: '二次方程式の利用', goal: '解の確かめまでが勝負', foe: '🏡 ハナダンゴーレム',
                lesson: [
                    { text: '「たてが横より3m短い、面積40m²の長方形の花だん」\n横をxmとすると、たては (x−3)m。\n**x(x−3)=40**', lab: { sliders: [{ label: '横', min: 4, max: 10, value: 5, unit: 'm' }], draw: (F, x) => ({ fig: F.svg(260, 190, '長方形の花だん', F.rect(50, 20, x * 18, (x - 3) * 18, { fill: '#d6efdc' }), F.text(50 + x * 9, 40 + (x - 3) * 18, `${x}m`), F.text(26, 24 + (x - 3) * 9, `${x - 3}m`)), text: `面積は ${x}×${x - 3}=**${x * (x - 3)}m²**${x === 8 ? '　ぴったり！' : ''}` }) } },
                    { text: '式で解くと\nx²−3x−40=0\n(x−8)(x+5)=0\nx=8、x=−5\n横の長さは3mより長いから、x=−5 は **問題に合わない**。答えは **8m**。', ask: choice('二次方程式の文章題で、特に大切なのは？', '解が問題に合うか確かめること', ['いつも大きいほうの解を選ぶこと', 'いつも2つとも答えること', '負の解だけを残すこと'], '長さや人数は正の数。でも、整数の問題なら、負の解も答えになることがあるよ。') },
                    { text: '**続いた2つの正の整数の積が56**\n小さいほうをxとすると x(x+1)=56\nx²+x−56=0、(x+8)(x−7)=0\n正の整数だから x=7。答えは **7と8**。', ask: numbers('続いた2つの正の整数の積が30。2つの整数は？', [['小さいほう', 5, ''], ['大きいほう', 6, '']], 'x²+x−30=0、(x+6)(x−5)=0 だよ。') },
                    { text: '**道をつくる問題** は、道をはしに寄せて考える。\nたて10m、横12mの土地に、同じはば xm の道をたてと横に1本ずつ。残りが80m²なら\n**(10−x)(12−x)=80**', fig: F => F.svg(300, 190, '土地に道をつくった図', F.rect(30, 20, 216, 150, { fill: '#d6efdc' }), F.rect(216, 20, 30, 150, { fill: '#ddd' }), F.rect(30, 20, 216, 30, { fill: '#ddd' }), F.text(120, 116, '80m²'), F.text(231, 14, 'x'), F.text(262, 40, 'x')), ask: number('x²−22x+40=0 から x=2、x=20。道のはばは？', 2, 'm', '土地の横は12m。20mの道はつくれないね。') },
                ],
                questions: [
                    R => { const x = R.int(3, 12); const d = R.int(1, 5); return number(`横がたてより${d}cm長い長方形の面積が${x * (x + d)}cm²。たては何cm？`, x, 'cm', `x(x+${d})=${x * (x + d)} の正の解だよ。`); },
                    R => { const x = R.int(4, 12); return numbers(`続いた2つの正の整数の積が${x * (x + 1)}。2つの整数は？`, [['小さいほう', x, ''], ['大きいほう', x + 1, '']], `x²+x−${x * (x + 1)}=0`); },
                    R => { const x = R.int(4, 9); return number(`ある正の数の2乗は、もとの数の3倍より${x * x - 3 * x}大きい。もとの数は？`, x, '', `x²=3x+${x * x - 3 * x} だよ。`); },
                    R => { const [x, w] = [R.int(1, 3), R.int(8, 12)]; const l = w + 4; return number(`たて${w}m、横${l}mの土地に、同じはばの道を、たてと横に1本ずつつくる。残りの面積が${(w - x) * (l - x)}m²のとき、道のはばは？`, x, 'm', `(${w}−x)(${l}−x)=${(w - x) * (l - x)}。土地のはばより小さい解を選ぶよ。`); },
                    R => { const x = R.int(8, 14); return number(`正方形の紙の{四|よ}すみから、1辺2cmの正方形を切りとって箱を作ると、容積が${2 * (x - 4) ** 2}cm³。もとの紙の1辺は？`, x, 'cm', `2(x−4)²=${2 * (x - 4) ** 2}。底面の1辺は x−4 だよ。`); },
                    R => { const n = R.int(5, 9); return number(`n角形の対角線の数は [n(n−3)/2] 本。対角線が${(n * (n - 3)) / 2}本あるのは何角形？`, n, '角形', `n²−3n−${n * (n - 3)}=0 を解くよ。`); },
                    choice('横をxcmとおいて解いたら x=6、x=−2 になった。横の長さは？', '6cm', ['−2cm', '6cmと−2cm', '4cm'], '長さは正の数だね。'),
                ],
            },
            {
                id: 'nijikansu', emoji: '🎢', title: '関数 y=ax²', goal: '放物線の世界へ', foe: '🎢 パラボラドラゴン',
                lesson: [
                    { text: '坂を転がるボールは、時間が2倍、3倍になると、進む道のりは **4倍、9倍** になる。\nこのように **y=ax²** と表せるとき、yは **xの2乗に比例** するという。', fig: F => F.table([['x', '0', '1', '2', '3', '4'], ['y=2x²', '0', '2', '8', '18', '32']]) },
                    { text: 'グラフは、原点を通り、y軸について対称ななめらかな曲線（**放物線**）。aを変えると、どうなるかな？', lab: { sliders: [{ label: 'a', min: -3, max: 3, step: 0.5, value: 1, show: v => signed(v) }], draw: (F, a) => ({ fig: F.plane({ fns: [x => a * x * x] }), text: a === 0 ? 'a=0 では、放物線にならないね。' : `**y=${poly([[a, 'x²']])}** ${a > 0 ? '上に開いた形' : '下に開いた形'}。aの絶対値が大きいほど、開き方は **小さく** なるよ。` }) } },
                    { text: 'y=ax² に、分かっている1組のx、yを代入すれば、aが求められる。\nx=3 のとき y=18 なら　18=a×3²、a=2。**y=2x²**', ask: number('yはxの2乗に比例し、x=2 のとき y=−12。aの値は？', -3, '', '−12=a×4 だよ。') },
                    { text: '乗り物の **制動距離**（ブレーキがきき始めてから止まるまでの距離）は、速さの2乗にほぼ比例する。\n速さが2倍なら、止まるまでの距離は約4倍。スピードの出しすぎがこわい理由だね。', lab: { sliders: [{ label: '時速', min: 20, max: 100, step: 20, value: 40, unit: 'km' }], draw: (F, v) => ({ fig: F.strips([[v * v * 0.006, `${round(v * v * 0.006)}m`], [60, '60m']]), text: `制動距離を y=0.006x² とすると **${round(v * v * 0.006)}m**（道路やタイヤの状態で変わる、めやすの式だよ）` }) } },
                ],
                questions: [
                    R => { const [a, x] = [nonZero(R, 4), nonZero(R, 5)]; return number(`y=${poly([[a, 'x²']])} で、x=${signed(x)} のときのyの値は？`, a * x * x, '', `先に2乗するよ。${paren(a)}×${x * x}`); },
                    R => { const [a, x] = [nonZero(R, 5), R.int(2, 5)]; return number(`yはxの2乗に比例し、x=${x} のとき y=${signed(a * x * x)}。aの値は？`, a, '', `${signed(a * x * x)}=a×${x * x}`); },
                    R => { const n = R.int(2, 6); return number(`y=ax² で、xの値が${n}倍になると、yの値は何倍になる？`, n * n, '倍', `${n}²=${n * n} だよ。`); },
                    R => { const a = R.pick([0.5, 1, 2, -0.5, -1, -2]); const name = v => (Number.isInteger(v) ? `y=${poly([[v, 'x²']])}` : `y=${v < 0 ? '−' : ''}[1/2]x²`); return choice('このグラフの式は？', name(a), R.shuffle([0.5, 1, 2, -0.5, -1, -2].filter(v => v !== a)).slice(0, 3).map(name), `x=2 のとき y=${signed(4 * a)} になっているね。`, F => F.plane({ fns: [x => a * x * x], marks: [[2 / Math.max(1, Math.abs(a)), a * (2 / Math.max(1, Math.abs(a))) ** 2, '']] })); },
                    choice('y=3x² のグラフについて、正しいのは？', 'y軸について対称である', ['x軸について対称である', '下に開いている', '原点を通らない'], 'y=−3x² のグラフとは、x軸について対称になるよ。'),
                    choice('開き方がいちばん大きい（広い）のは？', 'y=[1/3]x²', ['y=x²', 'y=−2x²', 'y=4x²'], 'aの絶対値が小さいほど、開き方は大きいよ。'),
                    R => { const t = R.int(2, 5); return number(`ボールを落とすと、x秒間に落ちる距離は約 5x² m。${t}秒間では約何m？`, 5 * t * t, 'm', `5×${t}²=${5 * t * t}（正確には、約4.9x² だよ）`); },
                ],
            },
            {
                id: 'henka', emoji: '📈', title: '変域と変化の割合', goal: '曲線の動きを読みとろう', foe: '📈 カーブスネーク',
                lesson: [
                    { text: 'y=ax² の **変域** は、グラフをかいて考える。\ny=x² で、xが −1 から 2 まで動くとき、yは **0から4まで**。\n−1のとき1、2のとき4だけれど、**途中で0を通る** から、いちばん小さい値は0だよ。', lab: { sliders: [{ label: 'xのはじめ', min: -2, max: 1, value: -1, show: v => signed(v) }], draw: (F, p) => ({ fig: F.plane({ fns: [x => (x >= p && x <= 2 ? x * x : NaN)], marks: [[p, p * p, ''], [2, 4, '']] }), text: `${signed(p)}≦x≦2 のとき **${p > 0 ? p * p : 0}≦y≦4**` }) } },
                    { text: '**変化の割合=[yの増加量/xの増加量]**\ny=x² で、xが1から3まで増えるとき\n[9−1/3−1]=[8/2]=**4**\n一次関数とちがって、変化の割合は **一定ではない** よ。', ask: number('y=x² で、xが2から5まで増えるときの変化の割合は？', 7, '', '[25−4/5−2]=[21/3]=7') },
                    { text: '**平均の速さ** は、変化の割合と同じ。\n坂を転がるボールが、x秒間に 2x² m 進むとき、1秒後から3秒後までの平均の速さは\n[18−2/3−1]=**秒速8m**', ask: number('同じボールの、2秒後から4秒後までの平均の速さは？', 12, 'm/秒', '[32−8/4−2]=[24/2]=12。だんだん速くなっているね。') },
                    { text: 'グラフが階段のようになる関数もある。\n荷物の料金は、重さがある範囲をこえると、一気に上がるね。\nxの値を決めると、yの値が **ただ1つに決まる** から、これも関数だよ。', fig: F => F.svg(330, 200, '荷物の重さと料金のグラフ', F.line(40, 170, 310, 170), F.line(40, 170, 40, 16), [[0, 60], [1, 100], [2, 140]].map(([i, h]) => [F.line(40 + i * 80, 170 - h, 120 + i * 80, 170 - h, { stroke: '#d9534f', 'stroke-width': 4 }), F.circle(120 + i * 80, 170 - h, 5, { fill: '#d9534f' }), F.circle(40 + i * 80, 170 - h, 5, { fill: '#fff' })]), [1, 2, 3].map(v => F.text(40 + v * 80, 190, `${v}kg`, { 'font-size': 13 })), F.text(24, 14, '円', { 'font-size': 13 })), ask: choice('グラフの ○ と ● の意味は？', '○はその点をふくまず、●はふくむ', ['○はふくみ、●はふくまない', 'どちらもふくむ', 'かざり'], '「1kgまで」なら、1kgちょうどは安いほうの料金になるね。') },
                ],
                questions: [
                    R => { const [a, p, q] = [R.int(1, 3), R.int(1, 4), R.int(1, 4)]; return numbers(`y=${poly([[a, 'x²']])} で、−${p}≦x≦${q} のときのyの変域は？`, [['いちばん小さい値', 0, ''], ['いちばん大きい値', a * Math.max(p, q) ** 2, '']], `x=0 を通るから、いちばん小さい値は0。0から遠いほうの ${p > q ? `−${p}` : q} で、いちばん大きくなるよ。`); },
                    R => { const [a, p, d] = [R.int(1, 3), R.int(1, 3), R.int(1, 3)]; const q = p + d; return numbers(`y=${poly([[-a, 'x²']])} で、${p}≦x≦${q} のときのyの変域は？`, [['いちばん小さい値', -a * q * q, ''], ['いちばん大きい値', -a * p * p, '']], '下に開いたグラフだから、xが大きいほど、yは小さくなるよ。'); },
                    ...[0, 1].map(() => R => { const [a, p, d] = [nonZero(R, 3), R.int(0, 4), R.int(1, 4)]; const q = p + d; return number(`y=${poly([[a, 'x²']])} で、xが${p}から${q}まで増えるときの変化の割合は？`, a * (p + q), '', `yの増加量は ${signed(a * (q * q - p * p))}、xの増加量は ${d}`); }),
                    R => { const [p, d] = [R.int(1, 3), R.int(1, 3)]; const q = p + d; return number(`x秒間に 3x² m 進むボール。${p}秒後から${q}秒後までの平均の速さは？`, 3 * (p + q), 'm/秒', `${3 * q * q - 3 * p * p}m を ${d}秒で進んだよ。`); },
                    choice('y=2x² の変化の割合について、正しいのは？', 'xの区間によって変わる', ['いつも2', 'いつも4', 'いつも0'], '一定なのは一次関数だけだったね。'),
                    choice('y=x² で、−3≦x≦1 のときのyの変域は？', '0≦y≦9', ['1≦y≦9', '−9≦y≦1', '0≦y≦1'], 'x=0 のとき y=0、x=−3 のとき y=9 だよ。'),
                    R => { const k = R.int(1, 3); return numbers(`y=x² と y=${poly([[k - (k + 1), 'x'], [k * (k + 1), '']])} のグラフの交点のx座標は2つ。いくつといくつ？`, [['x=', -(k + 1), ''], ['x=', k, '']], `x²=−x+${k * (k + 1)} を解くよ。(x+${k + 1})(x−${k})=0`); },
                ],
            },
            {
                id: 'soji', emoji: '🔍', title: '相似な図形', goal: '形は同じ、大きさはちがう', foe: '🔍 カクダイキョウ',
                lesson: [
                    { text: '形を変えずに拡大・縮小した図形は、もとの図形と **相似** であるという。記号は **∽**。\n対応する **辺の比は等しく**、対応する **角も等しい**。\n対応する辺の比を **相似比** というよ。', lab: { sliders: [{ label: '相似比 1:', min: 0.6, max: 1.6, step: 0.2, value: 1.4 }], draw: (F, k) => { const v = Math.round(k * 10) / 10; return { fig: twoTriangles(F, ['5', '10'], [round(5 * v), round(10 * v)], v), text: `AB:DE=5:${round(5 * v)}、BC:EF=10:${round(10 * v)}。どちらも **1:${v}**` }; } } },
                    { text: '相似比を使うと、長さが求められる。\n△ABC∽△DEF で、AB=4、DE=6、BC=8 なら\n4:6=8:EF\n4×EF=48、**EF=12**', fig: F => twoTriangles(F, ['4', '8'], ['6', 'x']), ask: number('相似比が 2:5 で、小さいほうの辺が6cm。対応する大きいほうの辺は？', 15, 'cm', '2:5=6:x。2x=30 だよ。') },
                    { text: '**三角形の相似条件**\n① **3組の辺の比** がすべて等しい\n② **2組の辺の比とその間の角** がそれぞれ等しい\n③ **2組の角** がそれぞれ等しい\nよく使うのは③。2組の角が等しければ、残りも等しくなるね。', ask: choice('60°と50°の角をもつ三角形と、50°と70°の角をもつ三角形は？', '相似である', ['相似ではない', 'いつも合同である', '決められない'], '残りの角はそれぞれ70°と60°。2組の角が等しいね。') },
                    { text: '**木の高さをはかろう**\n同じ時刻なら、太陽の光がつくる三角形は、みな相似。\n1mの棒のかげが 0.8m、木のかげが 4m のとき\n1:0.8=x:4　だから　x=**5m**', ask: number('身長1.5mの人のかげが1m、校舎のかげが8m。校舎の高さは？', 12, 'm', '1.5:1=x:8 だよ。') },
                ],
                questions: [
                    R => { const [k, a, b] = [R.int(2, 4), R.int(2, 6), R.int(3, 9)]; return number(`△ABC∽△DEF。AB=${a}、DE=${a * k}、BC=${b} のとき、EF は？`, b * k, '', `相似比は 1:${k} だね。`, F => twoTriangles(F, [a, b], [a * k, 'x'])); },
                    R => { const [m, n] = R.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); const k = R.int(2, 5); return number(`相似比が${m}:${n}の2つの図形。大きいほうの辺が${n * k}cmのとき、対応する小さいほうの辺は？`, m * k, 'cm', `${m}:${n}=x:${n * k}`); },
                    R => { const [a, k] = [R.int(4, 8) * 5, R.int(2, 9) * 5]; return number(`相似な図形では、対応する角は等しい。△ABC∽△DEF、角A=${a}°、角B=${k + 40}° のとき、角Fは？`, 140 - a - k, '°', `角F=角C=180−${a}−${k + 40}`); },
                    R => { const [h, s, k] = R.pick([[1, 0.5, 6], [1.5, 1, 6], [1, 2, 5], [1.6, 2, 5], [2, 1, 7]]); return number(`高さ${h}mの棒のかげが${s}m、同じ時刻に、木のかげが${round(s * k)}m。木の高さは？`, h * k, 'm', `かげは${k}倍だから、高さも${k}倍だよ。`); },
                    choice('いつでも相似といえる図形の組は？', '2つの正方形', ['2つの長方形', '2つの二等辺三角形', '2つのひし形'], '正方形や円は、いつも同じ形。長方形は、たてと横の比がちがうことがあるね。'),
                    choice('「2組の角がそれぞれ等しい」で相似が言えるのは、なぜ？', '残りの角も等しくなり、形が決まるから', ['大きさも決まるから', '辺の長さが等しいから', '面積が等しいから'], '三角形の内角の和は180°だからね。'),
                    R => { const s = R.pick([[1000, 5, 50], [5000, 4, 200], [25000, 2, 500], [2000, 6, 120]]); return number(`${s[0]}分の1の縮図で${s[1]}cmの長さは、実際には何m？`, s[2], 'm', `${s[1]}×${s[0]}=${s[1] * s[0]}cm だよ。`); },
                ],
            },
            {
                id: 'heikosenhi', emoji: '🪜', title: '平行線と比', goal: '平行なら、比がそろう', foe: '🪜 ハシゴマスター',
                lesson: [
                    { text: '△ABCの辺AB、AC上に点D、Eをとる。**DE∥BC** なら、△ADE∽△ABC だから\n**AD:AB=AE:AC=DE:BC**\n**AD:DB=AE:EC**', lab: { sliders: [{ label: 'AD', min: 2, max: 8, value: 4 }], draw: (F, a) => ({ fig: parallelCut(F, a / 10, [a, 10 - a, round(a * 1.2), '12']), text: `AD:AB=${a}:10。DE=12×[${a}/10]=**${round(a * 1.2)}**` }) } },
                    { text: '「AD:DB」と「AD:AB」をまちがえやすい。\n**DE:BC を考えるときは AD:AB** を使うよ。', fig: F => parallelCut(F, 0.4, ['4', '6', 'x', '15']), ask: number('上の図で、DE∥BC のとき、xは？', 6, '', 'AD:AB=4:10。x=15×[4/10] だよ。') },
                    { text: '**中点連結定理**\n△ABCの辺AB、ACの中点をM、Nとすると\n**MN∥BC、MN=[1/2]BC**', fig: F => F.geo(320, 190, '中点連結定理', { shapes: [[[150, 20], [50, 166], [270, 166]]], lines: [[[100, 93], [210, 93]]], ticks: [[[150, 20], [100, 93]], [[100, 93], [50, 166]], [[150, 20], [210, 93], 2], [[210, 93], [270, 166], 2]], labels: [[150, 14, 'A'], [40, 176, 'B'], [282, 176, 'C'], [84, 92, 'M'], [226, 92, 'N']] }), ask: number('BC=14cm のとき、MN は？', 7, 'cm', '半分だね。') },
                    { text: '3本以上の平行線に2直線が交わるとき、**切りとられる線分の比は等しい**。\nノートの線を使うと、紙テープを3等分することもできるよ。', fig: F => F.geo(320, 180, '平行線と線分の比', { lines: [[[20, 30], [300, 30]], [[20, 80], [300, 80]], [[20, 155], [300, 155]], [[110, 16], [50, 170]], [[190, 16], [260, 170]]], labels: [[72, 60, '4'], [48, 124, '6'], [220, 60, '6'], [250, 120, 'x']] }), ask: number('上の図で、3本の横線が平行なとき、xは？', 9, '', '4:6=6:x。4x=36 だよ。') },
                ],
                questions: [
                    R => { const [a, b, k] = [R.int(2, 5), R.int(1, 4), R.int(2, 4)]; return number('DE∥BC のとき、DE の長さは？', a * k, '', `AD:AB=${a}:${a + b} だから、${(a + b) * k}×[${a}/${a + b}]`, F => parallelCut(F, a / (a + b), [a, b, 'x', (a + b) * k])); },
                    R => { const [a, b, k] = [R.int(2, 5), R.int(1, 4), R.int(2, 4)]; return number('DE∥BC のとき、BC の長さは？', (a + b) * k, '', `AD:AB=${a}:${a + b}=${a * k}:x`, F => parallelCut(F, a / (a + b), [a, b, a * k, 'x'])); },
                    R => { const [a, b, k] = [R.int(2, 6), R.int(2, 6), R.int(2, 4)]; return number(`△ABCで DE∥BC。AD=${a}、DB=${b}、AE=${a * k} のとき、EC は？`, b * k, '', `AD:DB=AE:EC だから ${a}:${b}=${a * k}:x`); },
                    R => { const n = R.int(3, 12); return number(`△ABCで、AB、ACの中点をM、Nとする。MN=${n}cm のとき、BC は？`, 2 * n, 'cm', 'MN は BC の半分だよ。'); },
                    R => { const [a, b, c] = [R.int(4, 9), R.int(4, 9), R.int(4, 9)]; return number(`3辺が${2 * a}cm、${2 * b}cm、${2 * c}cmの三角形。各辺の中点を結んでできる三角形の周りの長さは？`, a + b + c, 'cm', '中点連結定理で、どの辺も半分になるよ。'); },
                    choice('四角形の4つの辺の中点を順に結ぶと、いつもできる図形は？', '平行四辺形', ['正方形', '長方形', '台形だけ'], '対角線をひくと、中点連結定理で、向かい合う辺が平行で等しいことが分かるよ。'),
                    R => { const [a, b, k] = [R.int(2, 5), R.int(2, 6), R.int(2, 3)]; return number(`3本の平行線が、1本の直線から ${a}cm と ${b}cm の線分を切りとる。もう1本の直線から切りとる線分は、順に ${a * k}cm と何cm？`, b * k, 'cm', `${a}:${b}=${a * k}:x だよ。`); },
                ],
            },
            {
                id: 'mensekihi', emoji: '🍕', title: '面積の比と体積の比', goal: '2倍に拡大すると、面積は？', foe: '🍕 ピザギガント',
                lesson: [
                    { text: '1辺を2倍、3倍にした正方形の面積は、何倍になるかな？', lab: { sliders: [{ label: '1辺', min: 1, max: 5, value: 2, unit: '倍' }], draw: (F, k) => ({ fig: F.svg(230, 220, '正方形を拡大した図', Array.from({ length: k * k }, (_, i) => F.rect(20 + (i % k) * 38, 14 + Math.floor(i / k) * 38, 38, 38, { fill: i ? '#eaf3fb' : '#f7c948' }))), text: `小さい正方形が ${k}×${k}=**${k * k}個分**` }) } },
                    { text: '相似な平面図形では、相似比が m:n のとき\n周りの長さの比は **m:n**、面積の比は **m²:n²**', ask: numbers('相似比が 2:3 のとき、面積の比は？', [['', 4, ''], [':', 9, '']], '2²:3² だよ。') },
                    { text: '相似な立体では、相似比が m:n のとき\n表面積の比は **m²:n²**、体積の比は **m³:n³**', lab: { sliders: [{ label: '1辺', min: 1, max: 4, value: 2, unit: '倍' }], draw: (F, k) => ({ fig: F.table([['', 'もとの立方体', `${k}倍に拡大`], ['1つの面の面積', '1', `${k * k}`], ['体積', '1', `${k ** 3}`]]), text: `1辺が${k}倍なら、面積は${k * k}倍、体積は**${k ** 3}倍**` }) } },
                    { text: '直径20cmのピザと、30cmのピザ。直径は1.5倍だけれど、面積は 1.5²=**2.25倍**。\n30cmのピザが2倍の値段なら、30cmのほうがお得だね。', ask: choice('半径が2倍の球の風船。体積は何倍？', '8倍', ['2倍', '4倍', '6倍'], '2³=8 だよ。') },
                ],
                questions: [
                    R => { const [m, n] = R.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]); return numbers(`相似比が${m}:${n}のとき、面積の比は？（いちばん簡単な整数の比で）`, [['', m * m, ''], [':', n * n, '']], `${m}²:${n}²`); },
                    R => { const [m, n] = R.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]]); return numbers(`相似な立体の相似比が${m}:${n}のとき、体積の比は？（いちばん簡単な整数の比で）`, [['', m ** 3, ''], [':', n ** 3, '']], `${m}³:${n}³`); },
                    R => { const [m, n, k] = [R.int(1, 3), R.int(4, 5), R.int(2, 5)]; return number(`相似比が${m}:${n}の2つの三角形。小さいほうの面積が${m * m * k}cm²のとき、大きいほうの面積は？`, n * n * k, 'cm²', `面積の比は ${m * m}:${n * n}`); },
                    R => { const [m, n, k] = [R.int(1, 2), 3, R.int(2, 5)]; return number(`相似比が${m}:${n}の2つの円錐。小さいほうの体積が${m ** 3 * k}cm³のとき、大きいほうの体積は？`, n ** 3 * k, 'cm³', `体積の比は ${m ** 3}:${n ** 3}`); },
                    R => { const [a, b] = R.pick([[4, 9], [1, 4], [9, 16], [9, 25], [16, 25]]); return numbers(`2つの相似な図形の面積の比が${a}:${b}。相似比は？`, [['', Math.sqrt(a), ''], [':', Math.sqrt(b), '']], '2乗すると面積の比になる数を考えよう。'); },
                    R => { const k = R.int(2, 4); return number(`△ABCで、AD:DB=1:${k - 1}、DE∥BC（Dは辺AB上、Eは辺AC上）。△ABCの面積は、△ADEの何倍？`, k * k, '倍', `相似比は AD:AB=1:${k}`); },
                    number('円錐の形のコップに、高さの半分まで水を入れた。いっぱいにするには、今の水の何倍の水をたす？', 7, '倍', '水の部分とコップの相似比は 1:2、体積の比は 1:8。あと 8−1=7 だよ。', F => F.geo(260, 180, '円錐のコップと水', { shapes: [[[40, 20], [220, 20], [130, 164]]], lines: [[[85, 92], [175, 92]]], labels: [[130, 82, '水面']] })),
                ],
            },
            {
                id: 'enshukaku', emoji: '⭕', title: '円周角の定理', goal: '円の上なら、どこから見ても同じ', foe: '⭕ エンマダイオウ',
                lesson: [
                    { text: '円周上の点Pから、弧ABの両はしを見た角APBを、弧ABに対する **円周角** という。\nPを動かしてみよう。', lab: { sliders: [{ label: '点P', min: 20, max: 160, step: 10, value: 90, unit: '°' }], draw: (F, at) => ({ fig: inscribed(F, 100, at, { center: '100°', angle: '50°' }), text: 'Pをどこに動かしても、円周角は **50°** のまま。中心角の半分だね。' }) } },
                    { text: '**円周角の定理**\n1つの弧に対する円周角の大きさは **一定** で、その弧に対する **中心角の半分** である。', fig: F => inscribed(F, 124, 80, { center: '124°', angle: 'x' }), ask: number('上の図で、xは何度？', 62, '°', '124÷2 だよ。') },
                    { text: '**半円の弧に対する円周角は 90°**\n中心角が180°だから、その半分だね。\n丸い物の中心は、三角定規の直角を使って見つけられるよ。', fig: F => { const [A, B, P] = [onCircle(180), onCircle(0), onCircle(60)]; return F.geo(320, 226, '半円の弧に対する円周角', { circles: [[CENTER, RADIUS]], lines: [[A, B], [A, P], [B, P]], rights: [[P, A, B]], dots: [CENTER], labels: [named(180, 'A'), named(0, 'B'), named(60, 'P'), [160, 132, 'O']] }); }, ask: number('ABが直径で、角PAB=35° のとき、角PBAは何度？', 55, '°', '角APB=90° だから、180−90−35 だよ。') },
                    { text: '**円周角の定理の逆**\n2点P、Qが直線ABの同じ側にあって、**角APB=角AQB** なら、4点A、B、P、Qは **1つの円周上** にある。', ask: choice('この定理が使えるのは、どんなとき？', '4点が同じ円の上にあることを示したいとき', ['円の面積を求めたいとき', '円周率を調べたいとき', '円の色を決めたいとき'], '円がかかれていなくても、かくれた円を見つけられるんだ。') },
                ],
                questions: [
                    R => { const c = R.int(30, 80) * 2; return number('xは何度？', c / 2, '°', `中心角の半分だから ${c}÷2`, F => inscribed(F, c, R.pick([80, 90, 100]), { center: `${c}°`, angle: 'x' })); },
                    R => { const a = R.int(25, 80); return number('xは何度？', 2 * a, '°', `中心角は、円周角の2倍だよ。${a}×2`, F => inscribed(F, 2 * a, 90, { center: 'x', angle: `${a}°` })); },
                    R => { const a = R.int(20, 70); return number(`円Oの周上に点A、B、P、Qがある。P、Qは直線ABについて同じ側にあり、角APB=${a}° のとき、角AQBは？`, a, '°', '同じ弧に対する円周角は等しいよ。'); },
                    R => { const a = R.int(15, 75); return number(`ABを直径とする円の周上に点Pがある。角PAB=${a}° のとき、角PBAは？`, 90 - a, '°', `角APB=90° だから 90−${a}`); },
                    R => { const [a, k] = [R.int(10, 25), R.int(2, 3)]; return number(`1つの円で、弧ABに対する円周角が${a}°。弧ABの${k}倍の長さの弧に対する円周角は？`, a * k, '°', '円周角の大きさは、弧の長さに比例するよ。'); },
                    choice('半円の弧に対する円周角は？', '90°', ['180°', '60°', '45°'], '中心角180°の半分だよ。'),
                    choice('円の外の点Aから円Oに接線をひきたい。使うとよいのは？', 'AOを直径とする円', ['Aを中心とする円', '円Oと同じ大きさの円', '正三角形'], 'AOを直径とする円と円Oの交点をPとすると、角APO=90°。だから、APは接線になるよ。'),
                ],
            },
            {
                id: 'sanheiho', emoji: '📐', title: '三平方の定理', goal: '2500年をこえる大発見', foe: '📐 ピタゴラスフィンクス',
                lesson: [
                    { text: '直角三角形の、直角をはさむ2辺を a、b、斜辺を c とすると\n**a²+b²=c²**\nこれが **三平方の定理**（ピタゴラスの定理）だよ。', fig: F => F.svg(300, 260, '直角三角形の各辺を1辺とする正方形', F.poly([[120, 150], [120, 90], [200, 150]], { fill: '#f7c948' }), F.rect(60, 90, 60, 60, { fill: '#dcebf7' }), F.rect(120, 150, 80, 80, { fill: '#d6efdc' }), F.poly([[120, 90], [200, 150], [260, 70], [180, 10]], { fill: '#f9d5d3' }), F.text(90, 126, '9'), F.text(160, 196, '16'), F.text(190, 86, '25'), F.text(134, 126, '3', { 'font-size': 13 }), F.text(154, 144, '4', { 'font-size': 13 })), ask: number('直角をはさむ2辺が3cmと4cm。斜辺は？', 5, 'cm', 'c²=9+16=25。cは正の数だから5。正方形の面積も 9+16=25 だね。') },
                    { text: '辺の長さを変えて、斜辺をくらべよう。', lab: { sliders: [{ label: '底辺', min: 1, max: 12, value: 5 }, { label: '高さ', min: 1, max: 12, value: 12 }], draw: (F, a, b) => { const n = a * a + b * b; const [k, m] = outside(n); return { fig: rightTriangle(F, a, b, [a, b, root(k, m)]), text: `c²=${a}²+${b}²=${n}、c=√${n}${k > 1 ? `=**${root(k, m)}**` : ''}` }; } } },
                    { text: '斜辺と1辺が分かっているときは、**ひき算** になる。\n斜辺13、1辺5なら　b²=13²−5²=169−25=144、b=**12**', ask: number('斜辺が10cm、1辺が6cmの直角三角形。残りの辺は？', 8, 'cm', '100−36=64 だよ。') },
                    { text: '**三平方の定理の逆**\n3辺a、b、cの間に **a²+b²=c²** が成り立てば、cを斜辺とする **直角三角形** である。\nロープに等しい間かくで印を付け、3:4:5 の三角形を作ると、直角ができるよ。', test: { yes: '直角三角形になる', no: 'ならない', items: [['📐', '5、12、13', true, '25+144=169'], ['📏', '4、5、6', false, '16+25=41。36とはちがう'], ['🧵', '8、15、17', true, '64+225=289'], ['🔺', '2、3、4', false, '4+9=13。16とはちがう']] } },
                ],
                questions: [
                    R => { const [a, b, c] = R.pick(TRIPLES); return number('斜辺の長さは？', c, '', `${a * a}+${b * b}=${c * c}`, F => rightTriangle(F, b, a, [b, a, 'x'])); },
                    R => { const [a, b, c] = R.pick(TRIPLES); return number('xの長さは？', b, '', `${c * c}−${a * a}=${b * b}`, F => rightTriangle(F, b, a, ['x', a, c])); },
                    R => { let a; let b; do { [a, b] = [R.int(1, 6), R.int(1, 6)]; } while (Math.sqrt(a * a + b * b) % 1 === 0); const n = a * a + b * b; const [k, m] = outside(n); return choice(`直角をはさむ2辺が${a}cmと${b}cmの直角三角形。斜辺は？`, `${root(k, m)}cm`, others(`${root(k, m)}cm`, [`${a + b}cm`, `${n}cm`, `√${a + b}cm`, `${root(k + 1, m)}cm`]), `c²=${a * a}+${b * b}=${n}`); },
                    R => { const [a, c] = R.pick([[1, 3], [2, 4], [3, 5], [2, 5], [4, 6], [3, 6], [1, 4]].filter(([p, q]) => Math.sqrt(q * q - p * p) % 1 !== 0)); const n = c * c - a * a; const [k, m] = outside(n); return choice(`斜辺が${c}cm、1辺が${a}cmの直角三角形。残りの辺は？`, `${root(k, m)}cm`, others(`${root(k, m)}cm`, [`${c - a}cm`, `√${c * c + a * a}cm`, `${root(k + 1, m)}cm`, `${n}cm`]), `${c * c}−${a * a}=${n}`); },
                    R => { const [a, b, c] = R.pick(TRIPLES); return choice('直角三角形になる3辺の組は？', `${a}、${b}、${c}`, [`${a}、${b}、${c + 1}`, `${a + 1}、${b}、${c}`, `${a}、${b + 1}、${c + 2}`].filter(w => { const [x, y, z] = w.split('、').map(Number); return x * x + y * y !== z * z; }), `${a * a}+${b * b}=${c * c} が成り立つね。`); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]); return number(`たて${a}cm、横${b}cmの長方形の対角線の長さは？`, c, 'cm', `対角線は、直角三角形の斜辺だよ。${a * a}+${b * b}=${c * c}`); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return number(`長さ${c}mのはしごを、かべから${a}mはなして立てかけた。とどく高さは？`, b, 'm', `${c}²−${a}²=${b * b}`, F => rightTriangle(F, a, b, [`${a}m`, 'x', `${c}m`])); },
                ],
            },
            {
                id: 'sanheihoriyo', emoji: '🏔️', title: '三平方の定理の利用', goal: 'はかれない長さを、計算で', foe: '🏔️ タカサノキョジン',
                lesson: [
                    { text: '三角定規の形は、辺の比が決まっている。\n**45°、45°、90°** … **1:1:√2**\n**30°、60°、90°** … **1:2:√3**\n（いちばん長いのは、どちらも斜辺だよ）', fig: F => F.geo(330, 200, '三角定規の辺の比', { shapes: [[[24, 160], [144, 160], [144, 40]], [[200, 160], [290, 160], [290, 4]]], rights: [[[144, 160], [24, 160], [144, 40]], [[290, 160], [200, 160], [290, 4]]], angles: [[[24, 160], [144, 160], [144, 40], '45°'], [[200, 160], [290, 160], [290, 4], '60°']], labels: [[84, 180, '1'], [156, 104, '1'], [70, 94, '√2'], [245, 180, '1'], [306, 86, '√3'], [230, 78, '2']] }), ask: choice('1辺が6cmの正方形の対角線は？', '6√2cm', ['12cm', '6√3cm', '3√2cm'], '45°の直角三角形が2つ。1:√2 だね。') },
                    { text: '**正三角形の高さ**\n1辺が2の正三角形を半分にすると、30°、60°、90°の三角形。高さは√3。\n面積は 2×√3÷2=**√3**', ask: choice('1辺が4cmの正三角形の高さは？', '2√3cm', ['4√3cm', '2cm', '√3cm'], '半分の底辺は2cm。1:√3 だから、2√3cm だよ。') },
                    { text: '**2点間の距離**\nA(1, 1)、B(5, 4) なら、横の差は4、たての差は3。\nAB=√(4²+3²)=**5**', lab: { sliders: [{ label: 'Bのx座標', min: 1, max: 6, value: 5 }, { label: 'Bのy座標', min: 1, max: 5, value: 4 }], draw: (F, x, y) => { const [p, q] = [x - 1, y - 1]; const n = p * p + q * q; const [k, m] = n ? outside(n) : [0, 1]; return { fig: F.plane({ segments: [[[1, 1], [x, 1]], [[x, 1], [x, y]], [[1, 1], [x, y]]], marks: [[1, 1, 'A'], [x, y, 'B']] }), text: `横の差${p}、たての差${q}。AB=√${n}${n && k > 1 ? `=**${root(k, m)}**` : ''}` }; } } },
                    { text: '**立体の中の長さ** も、直角三角形を見つければ求められる。\n円錐の高さは、母線を斜辺とする直角三角形で考えよう。\n母線5、底面の半径3なら、高さは √(25−9)=**4**', fig: F => F.solid('cone', ['h', '3', '5']), ask: choice('たて3cm、横4cm、高さ5cmの直方体の対角線は？', '5√2cm', ['12cm', '√12cm', '10cm'], '√(9+16+25)=√50=5√2 だよ。') },
                ],
                questions: [
                    R => { const a = R.int(2, 9); return choice(`直角をはさむ2辺がどちらも${a}cmの直角二等辺三角形。斜辺は？`, `${a}√2cm`, [`${a}√3cm`, `${2 * a}cm`, `${a + 1}√2cm`], '1:1:√2 だよ。'); },
                    R => { const a = R.int(2, 9); return number(`30°、60°、90°の直角三角形で、いちばん短い辺が${a}cm。斜辺は？`, 2 * a, 'cm', '1:2:√3 で、斜辺は2にあたるよ。'); },
                    R => { const a = R.int(2, 6) * 2; return choice(`1辺が${a}cmの正三角形の面積は？`, `${root((a * a) / 4, 3)}cm²`, [`${root((a * a) / 2, 3)}cm²`, `${root(a / 2 === (a * a) / 4 ? a * 3 : a / 2, 3)}cm²`, `${(a * a) / 2 + 1}cm²`], `高さは ${root(a / 2, 3)}cm。底辺×高さ÷2 だよ。`); },
                    R => { const [p, q, d] = R.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); const [x, y] = [R.int(-4, 3), R.int(-4, 3)]; return number(`A(${signed(x)}, ${signed(y)})、B(${signed(x + p)}, ${signed(y + q)}) の間の距離は？`, d, '', `横の差${p}、たての差${q}。${p * p}+${q * q}=${d * d}`); },
                    R => { const [r, h, l] = R.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]); return number(`底面の半径が${r}cm、母線が${l}cmの円錐の高さは？`, h, 'cm', `${l}²−${r}²=${h * h}`, F => F.solid('cone', ['x', r, l])); },
                    R => { const [a, b, c, d] = R.pick([[1, 2, 2, 3], [2, 3, 6, 7], [2, 4, 4, 6], [1, 4, 8, 9], [2, 6, 9, 11]]); return number(`たて${a}cm、横${b}cm、高さ${c}cmの直方体の対角線は？`, d, 'cm', `${a * a}+${b * b}+${c * c}=${d * d}`); },
                    R => { const [d, h, r] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return number(`半径${r}cmの円Oで、中心から${d}cmのところにある弦ABの長さは？`, 2 * h, 'cm', `弦の半分は √(${r * r}−${d * d})=${h}。それを2倍するよ。`, F => { const s = 88 / r; return F.geo(320, 226, '円と弦', { circles: [[CENTER, 88]], shapes: [[CENTER, [160 - h * s, 112 + d * s], [160 + h * s, 112 + d * s]]], dashes: [[CENTER, [160, 112 + d * s]]], rights: [[[160, 112 + d * s], CENTER, [160 + h * s, 112 + d * s]]], labels: [[160 - h * s - 12, 118 + d * s, 'A'], [160 + h * s + 12, 118 + d * s, 'B'], [160, 104, 'O'], [146, 116 + (d * s) / 2, d], [172 + (h * s) / 2, 104 + (d * s) / 2, r]] }); }); },
                ],
            },
            {
                id: 'hyohon', emoji: '🐟', title: '標本調査', goal: '一部から全体を見ぬく', foe: '🐟 ヒョウホンウオ',
                lesson: [
                    { text: '集団のすべてを調べるのが **全数調査**、一部を調べて全体を推定するのが **標本調査**。\n全部を調べると、こまることもあるね。', test: { yes: '標本調査がよい', no: '全数調査がよい', items: [['🥫', '缶づめの品質の検査', true, '全部開けたら、売るものがなくなる'], ['🏥', '学校の健康診断', false, '一人一人の健康を知るためのもの'], ['📺', 'テレビ番組の視聴率', true, '全部の家を調べるのは大変'], ['🗳️', '国勢調査', false, '国に住むすべての人が対象だよ']] } },
                    { text: '調べる対象全体が **母集団**、取り出した一部が **標本**、その個数が **標本の大きさ**。\n標本は、かたよりなく **無作為に** 選ぶことが大切。', ask: choice('中学校の全校生徒のすいみん時間を調べる。よい標本の選び方は？', '全校の名簿から、くじで50人を選ぶ', ['朝いちばんに来た50人', '運動部の50人', '仲のよい50人'], '朝早く来る人は、早寝早起きかもしれない。かたよった標本では、全体のことは分からないね。') },
                    { text: '標本の割合は、母集団の割合とほぼ同じと考えられる。\n**袋の中の白玉は何個？** 全部で600個。無作為に30個取り出したら、白玉は12個。\n600×[12/30]=**約240個**', ask: number('池のコイを無作為に40ぴきとると、赤いコイが8ひき。池に500ぴきいるなら、赤いコイは約何びき？', 100, 'ひき', '500×[8/40] だよ。') },
                    { text: '**魚の数を数えるわざ**\n①池の魚を60ぴきとり、印を付けて池にもどす\n②しばらくして、また50ぴきとると、印の付いた魚が6ぴき\n池の魚を約xひきとすると\nx:60=50:6　だから　**約500ぴき**', ask: choice('印を付けてもどしたあと、しばらく待つのは、なぜ？', '印を付けた魚が、池全体に混ざるように', ['魚がふえるように', '印が消えるように', '魚がねむるように'], 'すぐにとると、印の付いた魚ばかりとれて、かたよってしまうよ。') },
                ],
                questions: [
                    R => { const [n, p, q] = R.pick([[30, 12, 600], [50, 10, 800], [40, 6, 1000], [20, 7, 400], [25, 4, 500]]); return number(`${q}個の玉が入った袋から、無作為に${n}個取り出したら、赤玉が${p}個。袋の中の赤玉は約何個？`, (q * p) / n, '個', `${q}×[${p}/${n}]`); },
                    R => { const [m, n, k] = R.pick([[60, 50, 6], [40, 60, 8], [80, 50, 5], [100, 60, 12], [50, 80, 4]]); return number(`池の魚${m}ひきに印を付けてもどした。後日${n}ひきとると、${k}ひきに印があった。池の魚は約何びき？`, (m * n) / k, 'ひき', `x:${m}=${n}:${k}`); },
                    R => { const [q, n, d] = R.pick([[10000, 200, 3], [5000, 100, 2], [8000, 400, 5], [20000, 500, 4]]); return number(`工場で作った${q}個の製品から、無作為に${n}個を調べたら、不良品が${d}個。全体では約何個？`, (q * d) / n, '個', `${q}×[${d}/${n}]`); },
                    choice('全数調査がふさわしいのは？', '学校の歯科検診', ['電球の寿命の検査', '川の水質の検査', '花火の品質の検査'], '電球や花火は、調べると使えなくなるね。'),
                    choice('「無作為に選ぶ」とは？', 'どれも同じ確率で選ばれるように、かたよりなく選ぶ', ['好きなものを選ぶ', '目立つものを選ぶ', '同じものだけを選ぶ'], '乱数さいやくじ、コンピュータの乱数を使うよ。'),
                    choice('標本の大きさを大きくすると、標本の平均値はどうなる？', '母集団の平均値に近い値になりやすい', ['必ず母集団の平均値と同じになる', 'いつも大きくなる', '関係がない'], '大きいほど、ばらつきは小さくなるよ。でも、ぴったり同じとは限らないね。'),
                    choice('あるサイトを見た人だけに「インターネットは好き？」と聞いた。問題点は？', '標本がかたよっている', ['人数が必ず少なすぎる', '質問が長すぎる', '問題はない'], 'インターネットを使わない人の声が、入っていないね。'),
                    fraction('袋から無作為に50個取り出したら、白玉が15個。袋の中の白玉の割合は、およそ？', [3, 10], [[1, 5], [1, 2], [3, 20]], '[15/50]=[3/10] だよ。'),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
