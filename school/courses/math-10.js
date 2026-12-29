/** 高校 数学I・数学A（高等学校学習指導要領の「数学I」「数学A」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, number, numbers, order, round, gcd, signed, paren, poly, others } = Kit;

    const nonZero = (R, max) => R.int(1, max) * R.pick([1, -1]);
    const quad = (a, b, c) => poly([[a, 'x²'], [b, 'x'], [c, '']]);
    const linear = (a, b) => poly([[a, 'x'], [b, '']]);
    const calc = (expression, verb, answer, wrongs, why) => choice(`${expression} を${verb}すると？`, answer, others(answer, wrongs), why);
    const pick = (text, answer, wrongs, why, fig) => choice(text, answer, others(answer, wrongs), why, fig);
    /** 約分した分数。負の数はマイナスを前に出す */
    const rat = (top, bottom) => {
        const g = gcd(Math.abs(top), Math.abs(bottom)) * Math.sign(bottom); const [p, q] = [top / g, bottom / g];
        return q === 1 ? signed(p) : `${p < 0 ? '−' : ''}[${Math.abs(p)}/${q}]`;
    };
    const ratio = (text, [top, bottom], wrongs, why, fig) => pick(text, rat(top, bottom), [...wrongs, [top + 1, bottom + 1], [top + 1, bottom + 2], [bottom - top + 2, bottom + 3]].map(([p, q]) => rat(p, q)), why, fig);
    const factorial = n => (n < 2 ? 1 : n * factorial(n - 1));
    const permute = (n, r) => factorial(n) / factorial(n - r);
    const combine = (n, r) => permute(n, r) / factorial(r);
    const sub = n => [...String(n)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
    const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
    /** 60°・120° をはさむ 2 辺と、その向かいの辺 */
    const SIXTY = [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]];
    const WIDE = [[3, 5, 7], [7, 8, 13], [5, 16, 19]];

    // ---- 図 ----
    const parabola = (F, a, p, q, extra = {}) => F.plane({ size: 6, yMax: 9, yStep: 3, fns: [x => a * (x - p) ** 2 + q], marks: [[p, q, '']], ...extra });
    /** 直角三角形。θ は左下の角。長さの文字は [底辺, 高さ, 斜辺] */
    const rightTriangle = (F, a, b, [base, height, slant], angle = 'θ') => {
        const k = Math.min(200 / a, 130 / b); const [w, h] = [a * k, b * k]; const [x, y] = [(320 - w) / 2, 160];
        return F.geo(320, 190, '直角三角形', { shapes: [[[x, y], [x + w, y], [x + w, y - h]]], rights: [[[x + w, y], [x, y], [x + w, y - h]]], angles: [[[x, y], [x + w, y], [x + w, y - h], angle, 26]], labels: [[x + w / 2, y + 20, base], [x + w + 14 + String(height).length * 4.5, y - h / 2 + 5, height], [x + w / 2 - 18, y - h / 2 - 10, slant]] });
    };
    /** △ABC。A から見て b=AC、c=AB、角 A。文字は [a, b, c, 角A] */
    const triangle = (F, b, c, degrees, [an, bn, cn, name]) => {
        const t = (degrees * Math.PI) / 180; const [left, right] = [Math.min(0, b * Math.cos(t)), Math.max(c, b * Math.cos(t))];
        const k = Math.min(230 / (right - left), 130 / (b * Math.sin(t))); const at = (x, y) => [160 + (x - (left + right) / 2) * k, 160 - y * k];
        const [A, B, C] = [at(0, 0), at(c, 0), at(b * Math.cos(t), b * Math.sin(t))]; const mid = (P, Q, dx, dy, s) => [(P[0] + Q[0]) / 2 + dx, (P[1] + Q[1]) / 2 + dy, s];
        return F.geo(320, 196, '三角形ABC', { shapes: [[A, B, C]], angles: [[A, B, C, name, 18]], labels: [[A[0] - 12, A[1] + 8, 'A'], [B[0] + 12, B[1] + 8, 'B'], [C[0], C[1] - 8, 'C'], mid(A, B, 0, 20, cn), mid(A, C, -16, 0, bn), mid(B, C, 18, 0, an)] });
    };
    const venn = (F, [a, both, b, out], [nameA, nameB] = ['A', 'B']) => F.svg(320, 200, '集合の図', F.rect(10, 10, 300, 180, { fill: '#f7fafc' }), F.circle(125, 104, 66, { fill: '#7db7e8', 'fill-opacity': 0.45 }), F.circle(195, 104, 66, { fill: '#f7c948', 'fill-opacity': 0.45 }),
        F.text(78, 40, nameA, { 'font-weight': 'bold' }), F.text(242, 40, nameB, { 'font-weight': 'bold' }), F.text(92, 110, a), F.text(160, 110, both), F.text(228, 110, b), F.text(290, 180, out));
    const NOISE = [0.3, -0.9, 1.1, -0.2, 0.8, -1.3, 0.5, -0.6, 1.4, -1.0, 0.1, 0.9, -0.4, -1.1, 0.6, 0.2, -0.7, 1.2, -0.1, -0.8];
    const scatter = (F, r) => F.svg(300, 240, '散布図', F.arrow(30, 210, 285, 210, '#26465f', 2), F.arrow(30, 210, 30, 15, '#26465f', 2),
        NOISE.map((noise, i) => { const x = (i - 9.5) / 5.8; return F.circle(157 + x * 62, 112 - (r * x + Math.sqrt(1 - r * r) * noise) * 42, 5, { fill: '#d9534f', stroke: 'none' }); }));
    const POINT = (degrees, r = 1) => [round(r * Math.cos((degrees * Math.PI) / 180)), round(r * Math.sin((degrees * Math.PI) / 180))];
    const halfCircle = (F, degrees) => {
        const [x, y] = POINT(degrees); const P = [160 + x * 120, 150 - y * 120];
        return F.svg(320, 190, '半径1の半円', F.path('M40 150 A120 120 0 0 1 280 150', { fill: '#f3f9fe' }), F.arrow(20, 150, 306, 150, '#26465f', 2), F.arrow(160, 170, 160, 14, '#26465f', 2),
            F.line(160, 150, ...P, { stroke: '#3f7ab0', 'stroke-width': 3 }), F.line(P[0], 150, ...P, { stroke: '#d9534f', 'stroke-dasharray': '4 3' }), F.circle(...P, 5, { fill: '#d9534f' }), F.text(P[0] + (x < 0 ? -14 : 14), P[1] - 6, 'P'), F.text(280, 168, 1), F.text(40, 168, '−1'));
    };
    const RATIO = {
        0: ['0', '1', '0'], 30: ['[1/2]', '[√3/2]', '[1/√3]'], 45: ['[1/√2]', '[1/√2]', '1'], 60: ['[√3/2]', '[1/2]', '√3'], 90: ['1', '0', 'なし'],
        120: ['[√3/2]', '−[1/2]', '−√3'], 135: ['[1/√2]', '−[1/√2]', '−1'], 150: ['[1/2]', '−[√3/2]', '−[1/√3]'], 180: ['0', '−1', '0'],
    };
    const NAMES = ['sin', 'cos', 'tan'];
    const askRatio = (R, degrees, i) => pick(`${NAMES[i]}${degrees}° の値は？`, RATIO[degrees][i], R.shuffle(['[1/2]', '[√3/2]', '−[1/2]', '−[√3/2]', '√3', '[1/√3]', '−1', '1']), degrees > 90 ? `180°−${degrees}°=${180 - degrees}°。鋭角の値に直して、符号を考えよう。${NAMES[i]} は鈍角では${i ? '負' : '正'}だよ。` : '1つの角が30°や45°の直角三角形をかいて、辺の比から考えよう。');
    /** 円に2本の直線が交わる図 */
    const chords = (F, [pa, pb, pc, pd]) => {
        const on = d => { const [x, y] = POINT(d, 80); return [160 + x, 100 - y]; };
        const [A, B, C, D] = [on(160), on(-30), on(75), on(230)];
        const cross = (a, b, c, d) => { const k = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / ((a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])); return [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]; };
        const P = cross(A, B, C, D); const half = (Q, s, dx, dy) => [(P[0] + Q[0]) / 2 + dx, (P[1] + Q[1]) / 2 + dy, s];
        return F.geo(320, 200, '円の中で交わる2つの弦', { circles: [[[160, 100], 80]], lines: [[A, B], [C, D]], dots: [P], labels: [[A[0] - 12, A[1], 'A'], [B[0] + 12, B[1] + 8, 'B'], [C[0] + 8, C[1] - 8, 'C'], [D[0] - 8, D[1] + 14, 'D'], [P[0] + 14, P[1] - 6, 'P'], half(A, pa, 0, -7), half(B, pb, 0, -7), half(C, pc, 14, 4), half(D, pd, -14, 4)] });
    };

    const CONDITIONS = [
        ['x=2', 'x²=4', 1, 'x²=4 の解は x=±2。x=−2 が反例になるので、逆は成り立たない。'], ['x²=4', 'x=2', 2, 'x=2 ならば x²=4 だけが成り立つよ。'], ['x>3', 'x>1', 1, 'x=2 は x>1 だけど、x>3 ではないね。'],
        ['三角形ABCが正三角形', '三角形ABCが二等辺三角形', 1, '正三角形は、二等辺三角形のなかま。逆は成り立たない。'], ['xy=0', 'x=0', 2, 'x=1、y=0 でも xy=0 になるね。'], ['x²=y²', 'x=y', 2, 'x=1、y=−1 が反例。'],
        ['x²=0', 'x=0', 0, 'どちらからも、もう一方が言えるよ。'], ['xが4の倍数', 'xが6の倍数', 3, '4は6の倍数でなく、6は4の倍数でない。どちらも成り立たない。'], ['四角形ABCDがひし形', '四角形ABCDが正方形', 2, '正方形は、ひし形のなかまだよ。'],
        ['x<1', 'x²<1', 2, 'x=−3 は x<1 だけど、x²=9 だね。'], ['xy>0', 'x>0 かつ y>0', 2, 'x も y も負のときも、xy>0 になるよ。'], ['xが12の倍数', 'xが3の倍数', 1, '3は、3の倍数だけど12の倍数ではないね。'],
    ];
    const KINDS = ['必要十分条件である', '十分条件であるが、必要条件でない', '必要条件であるが、十分条件でない', '必要条件でも十分条件でもない'];

    const course = {
        id: 'math-10',
        boss: '👑 数式の守護神',
        units: [
            {
                id: 'shiki', emoji: '🧩', title: '【数I】展開と因数分解', goal: 'たすき掛けと置きかえを使いこなそう', foe: '🧩 タスキガケン',
                lesson: [
                    { text: '中学の公式を、もう一歩進めよう。\n**(a+b+c)²=a²+b²+c²+2ab+2bc+2ca**\na+b をひとまとまりとみて (a+b)+c と考えると、この公式が出てくるよ。', ask: calc('(x+y+1)²', '展開', 'x²+y²+1+2xy+2x+2y', ['x²+y²+1', 'x²+y²+1+xy+x+y', 'x²+y²+2xy+1'], '2つずつの積の2倍を、3組とも足すよ。') },
                    { text: 'x² に係数がある式の因数分解は **たすき掛け**。\n(x+b)(2x+d) を展開して、**2x²+7x+3** になる組をさがそう。', lab: { sliders: [{ label: 'b', min: 1, max: 3, value: 1 }, { label: 'd', min: 1, max: 3, value: 1 }], draw: (F, b, d) => ({ fig: F.steps([['1', b, `→ ${2 * b}`], ['2', d, `→ ${d}`], ['', '和', 2 * b + d]]), text: `(x+${b})(2x+${d})=${quad(2, 2 * b + d, b * d)}\n${b === 3 && d === 1 ? '見つけた！ **2x²+7x+3=(x+3)(2x+1)**' : 'x の係数が7、最後の数が3になるのは？'}` }) } },
                    { text: '同じ形が見えたら、1つの文字に **置きかえる**。\n(x+y)²−3(x+y)+2\nx+y=A とおくと A²−3A+2=(A−1)(A−2)\n元にもどして **(x+y−1)(x+y−2)**', ask: calc('(x+y)²−9', '因数分解', '(x+y+3)(x+y−3)', ['(x+y−3)²', '(x+y+9)(x+y−1)', '(x+y+3)²'], 'A²−3²=(A+3)(A−3) だね。') },
                    { text: '文字が2つ以上あるときは、**次数の低い文字について整理** する。\nx²+xy+2x+y+1\n=(x+1)y+(x²+2x+1)\n=(x+1)y+(x+1)²\n=**(x+1)(x+y+1)**' },
                ],
                questions: [
                    ...[0, 1, 2].map(() => R => { const [a, c] = [R.int(2, 3), 1]; const [b, d] = [nonZero(R, 5), nonZero(R, 5)]; if (gcd(a, Math.abs(b)) > 1) return calc('3x²+10x+8', '因数分解', '(3x+4)(x+2)', ['(3x+2)(x+4)', '(3x+8)(x+1)', '(3x+1)(x+8)'], '3×2+4×1=10 だね。'); return calc(quad(a * c, a * d + b, b * d), '因数分解', `(${linear(a, b)})(${linear(1, d)})`, [`(${linear(a, d)})(${linear(1, b)})`, `(${linear(a, -b)})(${linear(1, -d)})`, `(${linear(a, b)})(${linear(1, -d)})`, `(${linear(a, b + 1)})(${linear(1, d)})`], `たすき掛けで、${a}×${paren(d)}+${paren(b)}=${signed(a * d + b)} になる組だよ。`); }),
                    R => { const [a, b, c, d] = [R.int(2, 4), nonZero(R, 4), R.int(2, 4), nonZero(R, 4)]; return calc(`(${linear(a, b)})(${linear(c, d)})`, '展開', quad(a * c, a * d + b * c, b * d), [quad(a * c, a * d - b * c, b * d), quad(a * c, a * d + b * c, -b * d), quad(a * c, b * d, a * d + b * c), quad(a * c, 0, b * d)], `x の係数は ${a}×${paren(d)}+${paren(b)}×${c}=${signed(a * d + b * c)}`); },
                    R => { const n = R.int(2, 5); return calc(`(x+y+${n})²`, '展開', `x²+y²+${n * n}+2xy+${2 * n}x+${2 * n}y`, [`x²+y²+${n * n}`, `x²+y²+${n * n}+xy+${n}x+${n}y`, `x²+y²+${n * n}+2xy`], '2つずつの積の2倍を忘れずに。'); },
                    R => { const n = R.int(2, 7); return calc(`(x+y+${n})(x+y−${n})`, '展開', `x²+2xy+y²−${n * n}`, [`x²+y²−${n * n}`, `x²−2xy+y²−${n * n}`, `x²+2xy+y²+${n * n}`], `x+y=A とおくと、A²−${n * n} だね。`); },
                    R => { const [a, b] = [R.int(1, 4), R.int(5, 8)]; return calc(`(x+y)²+${a + b}(x+y)+${a * b}`, '因数分解', `(x+y+${a})(x+y+${b})`, [`(x+y−${a})(x+y−${b})`, `(x+y+${a + b})(x+y+${a * b})`, `(x+${a})(y+${b})`], 'x+y=A とおいて考えよう。'); },
                    order('x²−y²+2y−1 を因数分解する順番は？', ['x²−y²+2y−1', 'x²−(y²−2y+1)', 'x²−(y−1)²', '(x+y−1)(x−y+1)'], 'うしろの3つを −1 でくくると、2乗の差の形になるよ。'),
                ],
            },
            {
                id: 'jissu', emoji: '🔢', title: '【数I】実数と根号の計算', goal: '分母の根号をなくそう', foe: '🔢 ムリスウル',
                lesson: [
                    { text: '数の仲間を整理しよう。\n**自然数 ⊂ 整数 ⊂ 有理数 ⊂ 実数**\n有理数でない実数が **無理数**。√2 や π がそうだったね。', test: { yes: '有理数', no: '無理数', items: [['🔁', '0.333…（3がずっと続く）', true, '循環小数は、必ず分数にできる。これは [1/3]'], ['🌱', '√5', false, 'くり返しなく、どこまでも続く'], ['➗', '−[7/4]', true, '分数で表せているね'], ['✅', '√36', true, '6だから、整数で有理数']] } },
                    { text: '循環小数を分数にするには、ずらして引く。\nx=0.272727… とすると\n100x=27.272727…\n引いて 99x=27。よって x=[27/99]=**[3/11]**', ask: ratio('0.151515… を分数で表すと？', [5, 33], [[15, 100], [3, 20], [1, 6]], '100x−x=15 だから、x=[15/99]=[5/33]') },
                    { text: '**絶対値** |a| は、数直線上での 0 からの距離。\n|5|=5、|−3|=3\n「a≧0 なら a、a<0 なら −a」と場合分けして外すよ。', lab: { sliders: [{ label: 'x', min: -5, max: 5, value: -3 }], draw: (F, x) => ({ fig: F.signedLine({ from: -5, to: 5, marks: [[x, 'x']] }), text: `|${signed(x)}|=**${Math.abs(x)}**\u3000|${signed(x)}−2|=${Math.abs(x - 2)}（2 からの距離）` }) } },
                    { text: '分母に √ の和や差があるときは、**(√a+√b)(√a−√b)=a−b** を使って有理化する。\n[1/(√3+√2)] の分母と分子に √3−√2 をかけると\n[(√3−√2)/(3−2)]=**√3−√2**', ask: calc('[4/(√5−1)]', '計算', '√5+1', ['√5−1', '4√5+4', '[(√5+1)/4]'], '√5+1 をかけると、分母は 5−1=4。約分できるよ。') },
                ],
                questions: [
                    R => { const [a, b] = R.pick([[5, 2], [7, 3], [6, 2], [7, 5], [11, 7], [5, 3], [7, 2], [10, 3]]); const d = a - b; return calc(`[1/(√${a}+√${b})]`, '計算', `[(√${a}−√${b})/${d}]`, [`[(√${a}+√${b})/${d}]`, `√${a}−√${b}`, `[(√${a}−√${b})/${a + b}]`], `分母と分子に √${a}−√${b} をかけると、分母は ${a}−${b}=${d}`); },
                    R => { const a = R.pick([2, 3, 5, 6, 7, 10]); return calc(`[${a}/√${a}]`, '計算', `√${a}`, [a, `${a}√${a}`, `[√${a}/${a}]`], `分母と分子に √${a} をかけて約分しよう。`); },
                    R => { const [a, b] = R.pick([[5, 2], [7, 3], [6, 5], [7, 2], [3, 2], [10, 7]]); return calc(`(√${a}+√${b})²`, '計算', `${a + b}+2√${a * b}`, [`${a + b}`, `${a + b}+√${a * b}`, `${a - b}+2√${a * b}`], `(√${a})²+2√${a}√${b}+(√${b})² だよ。`); },
                    R => { const [a, b] = R.pick([[5, 2], [7, 3], [11, 6], [13, 6], [10, 3], [15, 7]]); return number(`(√${a}+√${b})(√${a}−√${b}) の値は？`, a - b, '', `(√${a})²−(√${b})²=${a}−${b}`); },
                    R => { const n = R.pick([1, 2, 4, 5, 7, 8]); return ratio(`${`0.${String(n).repeat(3)}`}… を分数で表すと？`, [n, 9], [[n, 10], [n, 100], [n, 99]], `10x−x=${n} だから、9x=${n}`); },
                    R => { const [a, b] = [R.int(-6, 4), R.int(2, 8)]; return number(`|${signed(a)}−${b}| の値は？`, Math.abs(a - b), '', `中身は ${signed(a - b)}。0 からの距離だから ${Math.abs(a - b)}`); },
                    R => { const n = R.pick([3, 5, 6, 7, 8, 10, 11, 14, 17, 19]); const low = Math.floor(Math.sqrt(n)); return choice(`√${n} の整数部分を a、小数部分を b とする。b は？`, `√${n}−${low}`, [`√${n}+${low}`, `${low}`, `√${n}−${low + 1}`], `${low}<√${n}<${low + 1} だから a=${low}。残りが b=√${n}−${low} だよ。`); },
                    R => { const [a, b] = R.pick([[3, 2], [5, 2], [5, 3], [7, 3]]); const s = `√${a + b}`; return pick(`x=√${a}+√${b}、y=√${a}−√${b} のとき、xy の値は？`, a - b, [a + b, s, 2 * a, `2√${a}`], `xy=(√${a})²−(√${b})²。和 x+y=2√${a} とともに、よく使うよ。`); },
                ],
            },
            {
                id: 'futoshiki', emoji: '⚖️', title: '【数I】1次不等式', goal: '負の数でわると、向きが変わる', foe: '⚖️ フトウシキバ',
                lesson: [
                    { text: '不等式も、方程式のように移項して解ける。\nただし、**両辺に負の数をかけたり、負の数でわったりすると、不等号の向きが変わる**。', lab: { sliders: [{ label: 'かける数', min: -3, max: 3, value: 2 }], draw: (F, k) => ({ fig: F.signedLine({ from: -9, to: 9, marks: [[k, 'A'], [3 * k, 'B']] }), text: `1<3 の両辺に ${signed(k)} をかけると、A=${signed(k)}、B=${signed(3 * k)}。\n${k === 0 ? '0をかけると、等しくなってしまう。' : k > 0 ? 'A<B のまま。向きは同じ。' : '**A>B** になった。向きが変わる！'}` }) } },
                    { text: '**−2x+3<9** を解こう。\n移項して −2x<6\n両辺を −2 でわって **x>−3**\n最後の1手で、向きが変わったね。', ask: pick('−3x>12 を解くと？', 'x<−4', ['x>−4', 'x<4', 'x>4'], '−3 でわるから、向きが変わるよ。') },
                    { text: '**連立不等式** は、両方を満たす範囲。数直線にかいて、重なりを見つけよう。\nx>−2 と x≦3 なら **−2<x≦3**\n整数は −1、0、1、2、3 の5個だね。\n図の○は「入らない」、●は「入る」という印だよ。', fig: F => F.svg(340, 110, '−2より大きく3以下の範囲', F.rect(100, 45, 130, 30, { fill: '#f7c948', 'fill-opacity': 0.5, stroke: 'none' }), F.arrow(10, 75, 330, 75, '#26465f', 2),
                        F.line(100, 75, 100, 45), F.line(230, 75, 230, 30), F.arrow(100, 45, 300, 45, '#3f7ab0', 2), F.arrow(230, 30, 40, 30, '#d9534f', 2), F.circle(100, 75, 6, { fill: '#fff' }), F.circle(230, 75, 6, { fill: '#26465f' }), F.text(100, 100, '−2'), F.text(230, 100, 3)) },
                    { text: '絶対値は 0 からの距離だから\n**|x|<a ⇔ −a<x<a**\n**|x|>a ⇔ x<−a、a<x**（a は正の数）', ask: pick('|x−1|<3 を解くと？', '−2<x<4', ['x<−2、4<x', '−3<x<3', '−4<x<2'], '−3<x−1<3 の各辺に1をたすよ。1からの距離が3より小さい、とも読めるね。') },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const s = nonZero(R, 6); const a = nonZero(R, 6); const c = a + nonZero(R, 5); const b = R.int(-9, 9); const less = a - c > 0; return pick(`${linear(a, b)}<${linear(c, (a - c) * s + b)} を解くと？`, `x${less ? '<' : '>'}${signed(s)}`, [`x${less ? '>' : '<'}${signed(s)}`, `x${less ? '<' : '>'}${signed(-s)}`, `x${less ? '>' : '<'}${signed(-s)}`], `整理すると ${linear(a - c, 0)}<${signed((a - c) * s)}。${less ? '正の数でわるから、向きはそのまま。' : '負の数でわるから、向きが変わる。'}`); }),
                    R => { const [a, s] = [R.int(2, 6), nonZero(R, 7)]; return pick(`−${a}x≦${signed(-a * s)} を解くと？`, `x≧${signed(s)}`, [`x≦${signed(s)}`, `x≧${signed(-s)}`, `x≦${signed(-s)}`], `−${a} でわると、向きが変わるよ。`); },
                    R => { const [low, size] = [R.int(-5, 2), R.int(2, 7)]; return number(`x>${signed(low)} と x≦${signed(low + size)} を両方満たす整数は、何個？`, size, '個', `${signed(low + 1)} から ${signed(low + size)} まで。${signed(low)} は入らないよ。`); },
                    R => { const a = R.int(2, 9); return R.int(0, 1) ? pick(`|x|<${a} を解くと？`, `−${a}<x<${a}`, [`x<−${a}、${a}<x`, `x<${a}`, `0<x<${a}`], `0 からの距離が ${a} より小さい範囲だよ。`) : pick(`|x|>${a} を解くと？`, `x<−${a}、${a}<x`, [`−${a}<x<${a}`, `x>${a}`, `x>−${a}`], `0 からの距離が ${a} より大きい範囲。両側にあるよ。`); },
                    R => { const [p, q] = [R.int(1, 6), R.int(1, 6)]; return numbers(`|x−${p}|=${q} を解こう。小さいほうから答えてね。`, [['x=', p - q, ''], ['、x=', p + q, '']], `x−${p}=±${q}。${p} からの距離が ${q} の点は2つ。`); },
                    R => { const [price, box, max] = [R.pick([120, 150, 180]), R.pick([100, 200]), R.pick([1500, 2000, 2500])]; const n = Math.floor((max - box) / price); return number(`1個${price}円のケーキを、${box}円の箱に入れて買う。${max}円以下にするには、最大で何個買える？`, n, '個', `${price}x+${box}≦${max} を満たす、いちばん大きい整数だよ。${n}個で${price * n + box}円、${n + 1}個だと${price * (n + 1) + box}円。`); },
                    R => { const k = R.int(2, 5); return choice(`a<b のとき、いつも正しいのは？`, `−${k}a>−${k}b`, [`−${k}a<−${k}b`, `${k}a>${k}b`, `a−${k}>b−${k}`], '負の数をかけたときだけ、向きが変わるよ。'); },
                ],
            },
            {
                id: 'shugo', emoji: '🫧', title: '【数I】集合', goal: '「かつ」と「または」を図で見よう', foe: '🫧 ベンズバブル',
                lesson: [
                    { text: '範囲がはっきりした、ものの集まりを **集合** という。入っている1つ1つが **要素**。\nA={1, 2, 3, 6} は「6の正の約数」の集合。\n2 は A の要素で **2∈A** と書くよ。', test: { yes: '集合', no: '集合といえない', items: [['🔢', '10以下の素数の集まり', true, '2、3、5、7 と、はっきり決まる'], ['🏔️', '高い山の集まり', false, '「高い」の基準が、はっきりしない'], ['📏', '高さ3000m以上の山の集まり', true, '基準があるから決まる']] } },
                    { text: '**A∩B**（共通部分）… A にも B にも入る\n**A∪B**（和集合）… A か B の少なくとも一方に入る\n**Ā**（補集合）… 全体の中で、A に入らないもの', fig: F => venn(F, ['Aだけ', 'A∩B', 'Bだけ', '外側']) },
                    { text: '要素の個数は\n**n(A∪B)=n(A)+n(B)−n(A∩B)**\n重なりを2回数えてしまうから、1回分引くんだ。', lab: { sliders: [{ label: '犬を飼う人', min: 10, max: 20, value: 14 }, { label: '猫を飼う人', min: 10, max: 18, value: 12 }, { label: '両方飼う人', min: 0, max: 10, value: 4 }], draw: (F, a, b, c) => ({ fig: venn(F, [a - c, c, b - c, 40 - a - b + c], ['犬', '猫']), text: `40人のうち、少なくとも一方を飼う人は ${a}+${b}−${c}=**${a + b - c}人**` }) } },
                    { text: '**ド・モルガンの法則**\n「A または B」の否定は「A でなく、**かつ** B でない」\n「A かつ B」の否定は「A でない、**または** B でない」\n「かつ」と「または」が入れかわるよ。', ask: choice('「犬か猫を飼っている」の否定は？', '犬も猫も飼っていない', ['犬か猫を飼っていない', '犬と猫の両方を飼っている', '犬だけを飼っている'], '図の「外側」に当たるね。') },
                ],
                questions: [
                    ...['∩', '∪'].map(sign => R => { const [a, b] = R.pick([[2, 3], [3, 4], [2, 5], [3, 5]]); const max = 12; const list = f => `{${Array.from({ length: max }, (_, i) => i + 1).filter(f).join(', ')}}`; const both = list(n => n % a === 0 && n % b === 0); const either = list(n => n % a === 0 || n % b === 0); const answer = sign === '∩' ? both : either; return pick(`${max}以下の自然数で、A を${a}の倍数、B を${b}の倍数の集合とする。A${sign}B は？`, answer, [both, either, list(n => n % a === 0), list(n => n % b === 0)], sign === '∩' ? '両方に入っている数だよ。' : '少なくとも一方に入っている数だよ。'); }),
                    R => { const [a, b, c] = [R.int(12, 22), R.int(10, 20), R.int(3, 9)]; return number(`n(A)=${a}、n(B)=${b}、n(A∩B)=${c} のとき、n(A∪B) は？`, a + b - c, '', `${a}+${b}−${c}。重なりを1回引くよ。`, F => venn(F, [a - c, c, b - c, ''])); },
                    R => { const [a, b] = R.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5]]); const n = k => Math.floor(100 / k); return number(`1から100までの整数で、${a}の倍数または${b}の倍数は何個？`, n(a) + n(b) - n(a * b), '個', `${n(a)}+${n(b)}−${n(a * b)}。${a * b}の倍数を、2回数えているからね。`); },
                    R => { const [a, all] = [R.int(12, 28), 40]; return number(`${all}人のうち、集合 A に入る人が ${a} 人。A に入らない人は何人？`, all - a, '人', `全体から引くよ。${all}−${a}`); },
                    R => { const [a, b, c] = [R.int(14, 20), R.int(12, 18), R.int(4, 8)]; return number(`40人のクラスで、数学が好きな人 ${a} 人、英語が好きな人 ${b} 人、両方好きな人 ${c} 人。どちらも好きでない人は？`, 40 - a - b + c, '人', `少なくとも一方が好きな人は ${a}+${b}−${c}=${a + b - c} 人。全体から引こう。`); },
                    R => { const [text, answer, wrongs] = R.pick([['「x>0 かつ y>0」の否定は？', 'x≦0 または y≦0', ['x≦0 かつ y≦0', 'x<0 または y<0', 'x<0 かつ y<0']], ['「x=1 または y=1」の否定は？', 'x≠1 かつ y≠1', ['x≠1 または y≠1', 'x=1 かつ y=1', 'x=0 かつ y=0']], ['「x も y も偶数」の否定は？（x、y は整数）', 'x、y の少なくとも一方は奇数', ['x も y も奇数', 'x は奇数で y は偶数', 'x+y は奇数']]]); return choice(text, answer, wrongs, '否定すると「かつ」と「または」が入れかわるよ。'); },
                    choice('空集合（要素を1つも持たない集合）はどれ？', '2乗すると −1 になる実数の集合', ['2乗すると0になる実数の集合', '1より小さい自然数と、1の集合', '偶数の素数の集合'], '実数を2乗すると、必ず0以上になるね。偶数の素数は2があるよ。'),
                ],
            },
            {
                id: 'meidai', emoji: '🕵️', title: '【数I】命題と証明', goal: '必要条件と十分条件を見分けよう', foe: '🕵️ ハンレイ探偵',
                lesson: [
                    { text: '正しいか正しくないかが、はっきり決まる文や式を **命題** という。\n「p ならば q」が正しくないと示すには、**反例** を1つ挙げれば十分だよ。', ask: choice('「x²=9 ならば x=3」の反例は？', 'x=−3', ['x=3', 'x=9', 'x=0'], '(−3)²=9 で、仮定は満たすのに、結論は満たさないね。') },
                    { text: '「p ならば q」が真のとき\n・p は q であるための **十分条件**\n・q は p であるための **必要条件**\n「東京にいる → 日本にいる」。東京にいれば日本にいると言うのに十分。日本にいることは、東京にいるために必要だね。', fig: F => F.svg(300, 170, '日本の中に東京がある図', F.el('ellipse', { cx: 150, cy: 85, rx: 135, ry: 72, fill: '#dcebf7', stroke: '#26465f' }), F.el('ellipse', { cx: 150, cy: 105, rx: 62, ry: 30, fill: '#f7c948', stroke: '#26465f' }), F.text(150, 42, 'q：日本にいる'), F.text(150, 110, 'p：東京にいる')) },
                    { text: '「p ならば q」に対して\n**逆** … q ならば p\n**裏** … p でないならば q でない\n**対偶** … q でないならば p でない\n元の命題と **対偶は、真偽がいつも一致** する。逆や裏は、一致するとは限らないよ。', ask: choice('「雨ならば試合は中止」の対偶は？', '試合が中止でないならば、雨でない', ['試合が中止ならば、雨である', '雨でないならば、試合は中止でない', '雨ならば試合は中止でない'], '入れかえて、両方否定する。雨のほかの理由でも中止になるから、逆は正しいとは限らないね。') },
                    { text: '**背理法** … 「成り立たない」と仮定して、矛盾を見つける証明。\n「√2 は無理数」は、「√2 が分数で表せる」と仮定すると矛盾することから示せるよ。' },
                ],
                questions: [
                    ...[0, 1, 2, 3].map(() => R => { const [p, q, kind, why] = R.pick(CONDITIONS); return choice(`「${p}」は「${q}」であるための何条件？（文字は実数か、倍数の話では整数）`, KINDS[kind], KINDS.filter((_, i) => i !== kind), why); }),
                    R => { const [name, answer] = R.pick([['逆', 'n² が偶数ならば、n は偶数'], ['裏', 'n が奇数ならば、n² は奇数'], ['対偶', 'n² が奇数ならば、n は奇数']]); return pick(`整数 n について「n が偶数ならば、n² は偶数」の${name}は？`, answer, ['n² が偶数ならば、n は偶数', 'n が奇数ならば、n² は奇数', 'n² が奇数ならば、n は奇数'], '逆は入れかえ、裏は両方否定、対偶は入れかえて両方否定。'); },
                    R => { const [text, answer, wrongs] = R.pick([['「x<5 ならば x<3」の反例は？', 'x=4', ['x=2', 'x=6', 'x=0']], ['「素数は奇数である」の反例は？', '2', ['3', '9', '4']], ['「a>b ならば a²>b²」の反例は？', 'a=1、b=−2', ['a=2、b=1', 'a=1、b=2', 'a=3、b=0']], ['「3の倍数ならば6の倍数」の反例は？', '9', ['12', '8', '6']]]); return choice(text, answer, wrongs, '仮定は満たすのに、結論を満たさないものが反例だよ。'); },
                    order('「√2 は無理数である」を背理法で示す順番は？', ['√2 が有理数だと仮定し、√2=[m/n]（これ以上約分できない分数）とおく', '2乗して整理すると m²=2n² なので、m は偶数', 'm=2k とおくと n²=2k² なので、n も偶数', 'm と n がどちらも偶数で、約分できないことに矛盾する'], '仮定がまちがいだったから、√2 は無理数だといえるね。'),
                    choice('ある命題が真のとき、必ず真になるのは？', '対偶', ['逆', '裏', '否定'], '直接示しにくい命題は、対偶を証明するという方法もあるよ。'),
                ],
            },
            {
                id: 'niji-graph', emoji: '🎢', title: '【数I】2次関数のグラフ', goal: '平方完成で頂点を見つけよう', foe: '🎢 ホウブツライダー',
                lesson: [
                    { text: 'y=ax² のグラフを、右に p、上に q だけ動かすと\n**y=a(x−p)²+q**\n頂点は **(p, q)**、軸は直線 **x=p** になるよ。', lab: { sliders: [{ label: 'p', min: -3, max: 3, value: 2 }, { label: 'q', min: -4, max: 4, value: 1 }], draw: (F, p, q) => ({ fig: parabola(F, 1, p, q, { fns: [x => (x - p) ** 2 + q, x => x * x] }), text: `y=${p ? `(${linear(1, -p)})²` : 'x²'}${q ? `${q > 0 ? '+' : '−'}${Math.abs(q)}` : ''}\u3000頂点 **(${signed(p)}, ${signed(q)})**` }) } },
                    { text: 'y=ax²+bx+c の形は、**平方完成** で頂点が分かる。\ny=x²−6x+5\n=(x²−6x+9)−9+5\n=**(x−3)²−4**\nx の係数の **半分の2乗** を足して引くんだ。', ask: numbers('y=x²+4x+1 の頂点は？', [['(', -2, ''], [', ', -3, ')']], '(x+2)²−4+1=(x+2)²−3 だね。') },
                    { text: 'x² に係数があるときは、先に x² と x の項をくくる。\ny=2x²−8x+3\n=2(x²−4x)+3\n=2((x−2)²−4)+3\n=**2(x−2)²−5**\nくくった数をかけ忘れないように！', ask: numbers('y=−x²+2x+3 の頂点は？', [['(', 1, ''], [', ', 4, ')']], '−(x²−2x)+3=−((x−1)²−1)+3=−(x−1)²+4') },
                    { text: '**a>0 なら下に凸、a<0 なら上に凸**。\na の絶対値が大きいほど、グラフの開き方はせまくなる。', fig: F => F.plane({ size: 6, yMax: 9, yStep: 3, fns: [x => x * x, x => 3 * x * x, x => -0.5 * x * x] }) },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [p, q] = [nonZero(R, 5), R.int(-9, 9)]; return numbers(`y=${quad(1, -2 * p, p * p + q)} の頂点は？`, [['(', p, ''], [', ', q, ')']], `平方完成すると y=(${linear(1, -p)})²${q ? (q > 0 ? `+${q}` : `−${-q}`) : ''}`); }),
                    R => { const [a, p, q] = [R.pick([2, 3, -1, -2]), nonZero(R, 3), R.int(-6, 6)]; return numbers(`y=${quad(a, -2 * a * p, a * p * p + q)} の頂点は？`, [['(', p, ''], [', ', q, ')']], `${signed(a)} でくくって平方完成しよう。y=${a === -1 ? '−' : signed(a)}(${linear(1, -p)})²${q ? (q > 0 ? `+${q}` : `−${-q}`) : ''}`); },
                    R => { const [p, q, a] = [nonZero(R, 5), nonZero(R, 6), R.int(2, 4)]; const f = (s, t) => `y=${a}(${linear(1, s)})²${t > 0 ? '+' : '−'}${Math.abs(t)}`; return pick(`y=${a}x² を、x軸方向に ${signed(p)}、y軸方向に ${signed(q)} だけ平行移動すると？`, f(-p, q), [f(p, q), f(-p, -q), f(p, -q)], `頂点が (${signed(p)}, ${signed(q)}) に動くよ。かっこの中は符号が逆になるね。`); },
                    R => { const [a, p] = [R.pick([1, 2, -1]), nonZero(R, 5)]; return number(`y=${quad(a, -2 * a * p, R.int(1, 9))} の軸は、直線 x= いくつ？`, p, '', '軸は、頂点を通るたての直線。平方完成しよう。'); },
                    R => { const [a, p, q] = [R.pick([1, -1]), nonZero(R, 3), nonZero(R, 3)]; const f = (k, s, t) => `y=${k < 0 ? '−' : ''}(${linear(1, s)})²${t > 0 ? '+' : '−'}${Math.abs(t)}`; return pick('このグラフの式は？', f(a, -p, q), [f(-a, -p, q), f(a, p, q), f(a, -p, -q)], `頂点は (${signed(p)}, ${signed(q)}) で、${a > 0 ? '下' : '上'}に凸だね。`, F => parabola(F, a, p, q)); },
                    R => { const [p, q, d] = [nonZero(R, 3), R.int(-5, 5), R.int(1, 2)]; const a = R.pick([1, 2, 3]); return number(`頂点が (${signed(p)}, ${signed(q)}) で、点 (${signed(p + d)}, ${signed(q + a * d * d)}) を通る放物線を y=a(${linear(1, -p)})²${q ? (q > 0 ? `+${q}` : `−${-q}`) : ''} とする。a は？`, a, '', `代入すると ${signed(q + a * d * d)}=a×${d}²${q ? (q > 0 ? `+${q}` : `−${-q}`) : ''}`); },
                    order('y=2x²+12x+7 を平方完成する順番は？', ['2(x²+6x)+7', '2((x+3)²−9)+7', '2(x+3)²−18+7', '2(x+3)²−11'], '−9 にも、くくった2をかけるのを忘れずに。'),
                ],
            },
            {
                id: 'niji-saidai', emoji: '⛰️', title: '【数I】最大・最小', goal: 'いちばん大きい値はどこ？', foe: '⛰️ サイダイサイショウ岳',
                lesson: [
                    { text: '2次関数 y=a(x−p)²+q は\n**a>0 … x=p で最小値 q**（最大値はない）\n**a<0 … x=p で最大値 q**（最小値はない）', ask: number('y=(x−4)²+7 の最小値は？', 7, '', '(x−4)² は 0 以上。x=4 のとき、いちばん小さくなるね。') },
                    { text: '**定義域** があるときは、**頂点** と **両はし** の値をくらべる。\ny=(x−1)²−2 で、0≦x≦t の範囲を見てみよう。', lab: { sliders: [{ label: 't', min: 0.5, max: 4, step: 0.5, value: 0.5 }], draw: (F, t) => { const f = x => (x - 1) ** 2 - 2; const high = Math.max(f(0), f(t)); const low = t >= 1 ? -2 : f(t); return { fig: F.plane({ size: 5, yMax: 8, yStep: 2, fns: [x => (x >= -0.01 && x <= t + 0.01 ? f(x) : NaN)], marks: [[0, f(0), ''], [t, f(t), '']] }), text: `最大値 ${signed(high)}\u3000最小値 ${signed(low)}\n${t < 1 ? 'まだ頂点に届かない。' : t < 2 ? '頂点が入ったので、最小値は −2。' : t === 2 ? '左はしと右はしが、同じ高さ。' : '軸から遠い右はしが、最大になった。'}` }; } } },
                    { text: '下に凸のグラフでは\n・最小 … 頂点が範囲に入っていれば頂点\n・最大 … **軸から遠いほうのはし**\nグラフをかくのが、いちばん確実だよ。' },
                    { text: '長さ20mのロープで、長方形の囲いを作る。面積を最大にするには？\nたて x、横 10−x だから S=x(10−x)=−(x−5)²+25', lab: { sliders: [{ label: 'たて', min: 1, max: 9, value: 2, unit: 'm' }], draw: (F, x) => ({ fig: F.svg(300, 200, '長方形の囲い', F.rect(150 - (10 - x) * 13, 100 - x * 9, (10 - x) * 26, x * 18, { fill: '#d6efdc' }), F.text(150, 105, `${x * (10 - x)}m²`)), text: `${x}×${10 - x}=**${x * (10 - x)}m²**${x === 5 ? '\u3000最大！ 正方形のときだね。' : ''}` }) } },
                ],
                questions: [
                    R => { const [a, p, q] = [R.pick([1, 2, 3]), nonZero(R, 5), R.int(-8, 8)]; const s = R.pick([1, -1]); return number(`y=${quad(s * a, -2 * s * a * p, s * a * p * p + q)} の${s > 0 ? '最小' : '最大'}値は？`, q, '', `平方完成すると、頂点は (${signed(p)}, ${signed(q)})`); },
                    ...[0, 1].map(() => R => { const [p, q] = [R.int(-2, 3), R.int(-5, 5)]; const low = p - R.int(1, 3); const high = p + R.int(1, 4); const top = Math.max((low - p) ** 2, (high - p) ** 2) + q; return numbers(`y=${quad(1, -2 * p, p * p + q)}（${signed(low)}≦x≦${signed(high)}）の最大値と最小値は？`, [['最大値', top, ''], ['、最小値', q, '']], `頂点 (${signed(p)}, ${signed(q)}) は範囲の中。最大は、軸 x=${signed(p)} から遠いほうのはしだよ。`); }),
                    R => { const [p, q] = [R.int(-3, 1), R.int(-5, 5)]; const low = p + R.int(1, 2); const high = low + R.int(1, 3); return numbers(`y=${quad(1, -2 * p, p * p + q)}（${signed(low)}≦x≦${signed(high)}）の最大値と最小値は？`, [['最大値', (high - p) ** 2 + q, ''], ['、最小値', (low - p) ** 2 + q, '']], `頂点の x 座標 ${signed(p)} は、範囲に入らない。この範囲では増え続けるから、両はしの値だよ。`); },
                    R => { const n = R.pick([12, 16, 20, 24, 28, 32, 36, 40]); return number(`長さ${n}cmの針金を折り曲げて長方形を作る。面積の最大値は？`, (n / 4) ** 2, 'cm²', `たてを x とすると x(${n / 2}−x)。x=${n / 4} の正方形のとき最大だよ。`); },
                    R => { const n = R.pick([6, 8, 10, 12, 14, 20]); return number(`和が ${n} になる2つの数がある。積の最大値は？`, (n / 2) ** 2, '', `x(${n}−x)=−(x−${n / 2})²+${(n / 2) ** 2}`); },
                    R => { const [price, sold] = R.pick([[100, 60], [100, 40], [150, 90], [200, 140], [120, 80]]); return number(`1個${price}円だと1日に${sold}個売れる品物。1円値下げするごとに、売れる数が1個増える。売り上げが最大になるのは、何円値下げしたとき？`, (price - sold) / 2, '円', `x円値下げすると、売り上げは (${price}−x)(${sold}+x)。平方完成すると、軸は x=${(price - sold) / 2} だよ。`); },
                    R => { const [p, q] = [R.int(1, 4), R.int(-6, 6)]; return pick(`y=−(x−${p})²${q < 0 ? '−' : '+'}${Math.abs(q)} について、正しいのは？`, `最大値は ${signed(q)}、最小値はない`, [`最小値は ${signed(q)}、最大値はない`, `最大値は ${signed(p)}、最小値はない`, '最大値も最小値もない'], '上に凸だから、頂点がいちばん高い。下には、どこまでものびるよ。'); },
                ],
            },
            {
                id: 'hanbetsu', emoji: '🎯', title: '【数I】グラフと2次方程式', goal: '判別式で、交わる点の数が分かる', foe: '🎯 ハンベツシキ',
                lesson: [
                    { text: 'y=ax²+bx+c のグラフと x 軸の共有点は、y=0 とおいた方程式 **ax²+bx+c=0** の実数解になる。\nグラフを上下に動かしてみよう。', lab: { sliders: [{ label: 'c', min: -3, max: 7, value: 0 }], draw: (F, c) => ({ fig: F.plane({ size: 6, yMax: 9, yStep: 3, fns: [x => x * x - 4 * x + c] }), text: `y=${quad(1, -4, c)}\u3000D=${signed(16 - 4 * c)}\nx軸との共有点は **${c < 4 ? 2 : c === 4 ? 1 : 0}個**` }) } },
                    { text: '解の公式の根号の中身 **D=b²−4ac** を **判別式** という。\n**D>0** … 共有点2個\n**D=0** … 1個（接する）\n**D<0** … なし', ask: choice('y=x²+2x+5 と x 軸の共有点は何個？', '0個', ['1個', '2個'], 'D=4−20=−16<0。頂点が (−1, 4) で下に凸、とも確かめられるね。') },
                    { text: 'x 軸と **接する** とき、D=0。\ny=x²−6x+k が接するのは\n36−4k=0 より **k=9**\nこのとき y=(x−3)² で、接点は (3, 0) だよ。' },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [b, c] = [R.int(-6, 6), R.int(-4, 9)]; const d = b * b - 4 * c; return choice(`y=${quad(1, b, c)} と x 軸の共有点は何個？`, `${d > 0 ? 2 : d === 0 ? 1 : 0}個`, [0, 1, 2].filter(n => n !== (d > 0 ? 2 : d === 0 ? 1 : 0)).map(n => `${n}個`), `D=${signed(b)}²−4×${paren(c)}=${signed(d)}`.replace(/D=−(\d+)²/, 'D=(−$1)²')); }),
                    R => { const [a, b, c] = [R.int(1, 3), nonZero(R, 5), nonZero(R, 4)]; return number(`${quad(a, b, c)}=0 の判別式 D の値は？`, b * b - 4 * a * c, '', `D=b²−4ac=${b * b}−4×${a}×${paren(c)}`); },
                    R => { const p = nonZero(R, 7); return number(`y=${quad(1, 2 * p, 0)}+k が x 軸に接するとき、k の値は？`, p * p, '', `D=${4 * p * p}−4k=0 だよ。y=(${linear(1, p)})² になるね。`); },
                    R => { const [p, q] = [R.int(-6, 1), R.int(2, 7)]; return numbers(`y=${quad(1, -(p + q), p * q)} と x 軸の共有点の x 座標は？ 小さいほうから答えてね。`, [['x=', p, ''], ['、x=', q, '']], `(${linear(1, -p)})(${linear(1, -q)})=0 を解くよ。`); },
                    R => { const [p, q] = [R.int(-4, 0), R.int(1, 5)]; return number(`y=${quad(1, -(p + q), p * q)} が x 軸から切り取る線分の長さは？`, q - p, '', `共有点は x=${signed(p)} と x=${q}。その差だね。`); },
                    R => { const n = R.int(1, 6); return choice(`y=x²−${2 * n}x+k が x 軸と異なる2点で交わる k の範囲は？`, `k<${n * n}`, [`k>${n * n}`, `k<${2 * n * n + 1}`, `k≦${n * n}`], `D=${4 * n * n}−4k>0 を解こう。`); },
                    R => { const [p, q] = [R.int(-4, 0), R.int(1, 4)]; const [m, n] = [p + q, -p * q]; return numbers(`放物線 y=x² と直線 y=${linear(m, n)} の交点の x 座標は？ 小さいほうから答えてね。`, [['x=', p, ''], ['、x=', q, '']], `x²=${linear(m, n)} を解くと、(${linear(1, -p)})(${linear(1, -q)})=0`); },
                ],
            },
            {
                id: 'nifutou', emoji: '🌉', title: '【数I】2次不等式', goal: 'グラフを見れば、範囲が分かる', foe: '🌉 ハンイブリッジ',
                lesson: [
                    { text: '**x²−2x−3<0** は、y=x²−2x−3 のグラフが **x 軸より下** にある x の範囲。\n(x+1)(x−3)=0 より、x 軸とは −1 と 3 で交わる。\nだから **−1<x<3**', lab: { sliders: [{ label: 'x', min: -3, max: 5, value: 0 }], draw: (F, x) => { const y = x * x - 2 * x - 3; return { fig: F.plane({ size: 6, yMax: 12, yStep: 3, fns: [t => t * t - 2 * t - 3], marks: [[x, y, '']] }), text: `x=${signed(x)} のとき ${signed(y)}。${y < 0 ? '**0 より小さい** ⭕' : y === 0 ? 'ちょうど 0。境目だね。' : '0 より大きい。'}` }; } } },
                    { text: 'α<β、a>0 のとき\n**a(x−α)(x−β)<0 ⇔ α<x<β**\n**a(x−α)(x−β)>0 ⇔ x<α、β<x**\n「小さい」は間、「大きい」は外側。', ask: pick('x²−5x+6>0 を解くと？', 'x<2、3<x', ['2<x<3', 'x<−3、−2<x', 'x>3'], '(x−2)(x−3)>0。x 軸より上にあるのは、外側だよ。') },
                    { text: 'x² の係数が負のときは、両辺に −1 をかけて正に直す。**向きが変わる** ことに注意。\n−x²+4>0 → x²−4<0 → **−2<x<2**' },
                    { text: 'x 軸と交わらないときも、グラフで考える。\nx²+2x+3=(x+1)²+2 は、いつも正。\nx²+2x+3>0 … **すべての実数**\nx²+2x+3<0 … **解なし**', fig: F => F.plane({ size: 5, yMax: 10, yStep: 2, fns: [x => x * x + 2 * x + 3] }) },
                ],
                questions: [
                    ...[0, 1, 2].map(i => R => { const [p, q] = [R.int(-6, 1), R.int(2, 6)]; const less = i === 0 || (i === 2 && R.int(0, 1)); const eq = i === 2 ? '≦' : '<'; const gt = i === 2 ? '≧' : '>'; const inside = (a, b) => `${signed(a)}${eq}x${eq}${signed(b)}`; const outside = (a, b) => `x${eq}${signed(a)}、${signed(b)}${eq}x`; return pick(`${quad(1, -(p + q), p * q)}${less ? eq : gt}0 を解くと？`, less ? inside(p, q) : outside(p, q), [less ? outside(p, q) : inside(p, q), less ? inside(-q, -p) : outside(-q, -p), less ? `x${eq}${signed(p)}` : `x${gt}${signed(q)}`, less ? outside(-q, -p) : inside(-q, -p)], `(${linear(1, -p)})(${linear(1, -q)}) の形にして、グラフを考えよう。`); }),
                    R => { const a = R.int(2, 8); return pick(`−x²+${a * a}>0 を解くと？`, `−${a}<x<${a}`, [`x<−${a}、${a}<x`, `x<${a}`, `x>${a}`], `−1 をかけると x²−${a * a}<0。向きが変わるよ。`); },
                    R => { const [p, size] = [R.int(-5, 1), R.int(2, 7)]; return number(`${quad(1, -(2 * p + size), p * (p + size))}<0 を満たす整数 x は何個？`, size - 1, '個', `解は ${signed(p)}<x<${signed(p + size)}。両はしは入らないよ。`); },
                    R => { const [p, q] = [nonZero(R, 4), R.int(1, 5)]; const more = R.int(0, 1); return choice(`${quad(1, -2 * p, p * p + q)}${more ? '>' : '<'}0 を解くと？`, more ? 'すべての実数' : '解なし', [more ? '解なし' : 'すべての実数', `x=${signed(p)}`, `x≠${signed(p)}`], `(${linear(1, -p)})²+${q} は、いつも正だね。`); },
                    R => { const p = R.int(1, 6); return choice(`x²−${2 * p}x+${p * p}>0 を解くと？`, `${p} 以外のすべての実数`, ['すべての実数', '解なし', `x>${p}`], `(x−${p})²>0。x=${p} のときだけ 0 になってしまうよ。`); },
                    R => { const n = R.int(1, 6); return choice(`x²+${2 * n}x+k>0 が、すべての実数 x で成り立つ k の範囲は？`, `k>${n * n}`, [`k<${n * n}`, `k≧${n * n}`, `k>${2 * n * n + 1}`], `x 軸と共有点をもたなければいい。D=${4 * n * n}−4k<0 だよ。`); },
                ],
            },
            {
                id: 'sankakuhi', emoji: '📐', title: '【数I】三角比', goal: 'sin、cos、tan って何だろう', foe: '📐 サインコサイン',
                lesson: [
                    { text: '直角三角形は、角 θ が決まれば、大きさが違っても **辺の比が同じ**（相似だから）。\nこの比に名前を付けたのが三角比。\n**sinθ=[高さ/斜辺]　cosθ=[底辺/斜辺]　tanθ=[高さ/底辺]**', fig: F => rightTriangle(F, 4, 3, ['底辺', '高さ', '斜辺']) },
                    { text: '3辺が 3、4、5 の直角三角形で確かめよう。', ask: ratio('図で sinθ は？', [3, 5], [[4, 5], [3, 4], [4, 3]], 'sin は「高さ÷斜辺」だよ。', F => rightTriangle(F, 4, 3, ['4', '3', '5'])) },
                    { text: '30°、45°、60° の値は、三角定規の辺の比 **1：2：√3** と **1：1：√2** から分かる。', fig: F => F.table([['θ', '30°', '45°', '60°'], ...NAMES.map((n, i) => [n, ...[30, 45, 60].map(d => RATIO[d][i])])]) },
                    { text: '三角比を使うと、登らなくても **木の高さ** が分かる。\n木から20m離れて、見上げる角が θ のとき、高さは 20×tanθ（目の高さは別に足す）。', lab: { sliders: [{ label: '見上げる角', min: 10, max: 60, step: 5, value: 30, unit: '°' }], draw: (F, d) => { const h = 20 * Math.tan((d * Math.PI) / 180); return { fig: rightTriangle(F, 20, h, ['20m', `約${h.toFixed(1)}m`, ''], `${d}°`), text: `20×tan${d}°≒20×${Math.tan((d * Math.PI) / 180).toFixed(3)}≒**${h.toFixed(1)}m**` }; } } },
                ],
                questions: [
                    ...[0, 1, 2].map(i => R => { const [a, b, c] = R.pick(TRIPLES); const flip = R.int(0, 1); const [base, high] = flip ? [a, b] : [b, a]; const answer = [[high, c], [base, c], [high, base]][i]; return ratio(`図で ${NAMES[i]}θ は？`, answer, [[high, c], [base, c], [high, base], [base, high]], `${NAMES[i]}θ=${['高さ÷斜辺', '底辺÷斜辺', '高さ÷底辺'][i]} だよ。`, F => rightTriangle(F, base, high, [base, high, c])); }),
                    ...[0, 1].map(() => R => askRatio(R, R.pick([30, 45, 60]), R.int(0, 2))),
                    R => { const [d, t] = R.pick([[35, 0.7], [31, 0.6], [39, 0.81], [27, 0.51], [42, 0.9]]); const m = R.pick([10, 20, 30, 50]); return number(`木から${m}m離れた地面から、木のてっぺんを見上げる角は${d}°。tan${d}°=${t} とすると、木の高さは？`, m * t, 'm', `高さ÷${m}=tan${d}° だから、${m}×${t}`); },
                    R => { const [s, d] = [R.pick([100, 200, 300, 500]), R.pick([[10, 0.17], [15, 0.26], [8, 0.14], [20, 0.34]])]; return number(`傾きが${d[0]}°の坂道を${s}m進むと、何m高くなる？ sin${d[0]}°=${d[1]} とする。`, s * d[1], 'm', `坂道が斜辺だね。${s}×sin${d[0]}°`); },
                    R => { const d = R.pick([20, 25, 35, 40, 55, 70]); return pick(`sin${d}° と等しいのは？`, `cos${90 - d}°`, [`cos${d}°`, `sin${90 - d}°`, `tan${90 - d}°`], '直角三角形の、もう1つの鋭角から見ると、高さと底辺が入れかわるよ。'); },
                ],
            },
            {
                id: 'donkaku', emoji: '🌈', title: '【数I】三角比の拡張', goal: '90°をこえても使えるようにしよう', foe: '🌈 タンジェントアーチ',
                lesson: [
                    { text: '半径1の半円で、角 θ の点 P(x, y) をとる。\n**cosθ=x、sinθ=y、tanθ=[y/x]** と決めると、90° をこえても使えるよ。', lab: { sliders: [{ label: 'θ', min: 0, max: 180, step: 15, value: 30, unit: '°' }], draw: (F, d) => { const [x, y] = POINT(d); const s = v => signed(Math.round(v * 100) / 100); return { fig: halfCircle(F, d), text: `cos${d}°≒**${s(x)}**\u3000sin${d}°≒**${s(y)}**\n${d > 90 ? 'P が左側。cos は負になる！' : d === 90 ? 'x=0 なので、tan90° は決められない。' : 'どちらも 0 以上だね。'}` }; } } },
                    { text: '左右対称だから\n**sin(180°−θ)=sinθ**\n**cos(180°−θ)=−cosθ**\n**tan(180°−θ)=−tanθ**', ask: pick('cos120° の値は？', '−[1/2]', ['[1/2]', '−[√3/2]', '[√3/2]'], 'cos120°=−cos60° だよ。') },
                    { text: '1つ分かれば、残りも分かる。\n**sin²θ+cos²θ=1**（三平方の定理！）\n**tanθ=[sinθ/cosθ]**\n**1+tan²θ=[1/cos²θ]**\nsin²θ は (sinθ)² のことだよ。' },
                    { text: 'θ が鈍角で sinθ=[3/5] のとき\ncos²θ=1−[9/25]=[16/25]\n鈍角では cosθ<0 だから **cosθ=−[4/5]**\ntanθ=[3/5]÷(−[4/5])=**−[3/4]**' },
                ],
                questions: [
                    ...[0, 1, 2].map(() => R => askRatio(R, R.pick([120, 135, 150]), R.int(0, 2))),
                    ...[1, 2].map(i => R => { const [a, b, c] = R.pick(TRIPLES); const [s, k] = R.int(0, 1) ? [a, b] : [b, a]; const wide = R.int(0, 1); const m = wide ? -1 : 1; return ratio(`${wide ? '90°<θ<180°' : '0°<θ<90°'} で sinθ=[${s}/${c}] のとき、${NAMES[i]}θ は？`, i === 1 ? [m * k, c] : [m * s, k], [i === 1 ? [-m * k, c] : [-m * s, k], [m * k, s], [m * (c - s), c]], `cos²θ=1−sin²θ=[${k * k}/${c * c}]。${wide ? '鈍角だから cosθ は負' : '鋭角だから cosθ は正'}だよ。`); }),
                    R => { const d = R.pick([100, 110, 125, 140, 155, 165]); const i = R.int(0, 2); return pick(`${NAMES[i]}${d}° と等しいのは？`, `${i ? '−' : ''}${NAMES[i]}${180 - d}°`, [`${i ? '' : '−'}${NAMES[i]}${180 - d}°`, `${i ? '−' : ''}${NAMES[i]}${d - 90}°`, `−${NAMES[(i + 1) % 2]}${180 - d}°`], '半円の図で、左右対称の点を考えよう。'); },
                    R => { const [text, answer] = R.pick([['sinθ=[1/2]（0°≦θ≦180°）', [30, 150]], ['sinθ=[1/√2]（0°≦θ≦180°）', [45, 135]], ['sinθ=[√3/2]（0°≦θ≦180°）', [60, 120]]]); return numbers(`${text} を満たす θ は？ 小さいほうから答えてね。`, [['', answer[0], '°'], ['、', answer[1], '°']], 'sin は y 座標。同じ高さの点は、左右に2つあるよ。'); },
                    R => { const [text, answer] = R.pick([['cosθ=−[1/2]', 120], ['cosθ=[√3/2]', 30], ['cosθ=−[1/√2]', 135], ['tanθ=−1', 135], ['tanθ=√3', 60], ['cosθ=0', 90]]); return number(`0°≦θ≦180° で、${text} を満たす θ は？`, answer, '°', '半径1の半円に、点Pをとって考えよう。'); },
                ],
            },
            {
                id: 'seigen', emoji: '🔺', title: '【数I】正弦定理と余弦定理', goal: 'どんな三角形でも、辺と角が分かる', foe: '🔺 トライアングラー',
                lesson: [
                    { text: '△ABC で、角 A、B、C の向かいの辺を a、b、c、外接円の半径を R とする。\n**正弦定理**　[a/sinA]=[b/sinB]=[c/sinC]=2R\n「向かい合う角と辺」の組が分かるときに使うよ。', fig: F => triangle(F, 6, 8, 65, ['a', 'b', 'c', 'A']) },
                    { text: '外接円の半径が5、A=30° なら\na=2R sinA=10×[1/2]=**5**', ask: number('外接円の半径が8、A=30° のとき、a は？', 8, '', 'a=2×8×sin30°=16×[1/2]') },
                    { text: '**余弦定理**\u3000**a²=b²+c²−2bc cosA**\nA=90° なら cosA=0 で、三平方の定理になる。余弦定理は、その拡張なんだ。', lab: { sliders: [{ label: '角A', min: 30, max: 150, step: 15, value: 90, unit: '°' }], draw: (F, d) => { const a2 = 9 + 16 - 24 * Math.cos((d * Math.PI) / 180); return { fig: triangle(F, 3, 4, d, ['a', '3', '4', `${d}°`]), text: `a²=3²+4²−2×3×4×cos${d}°≒${a2.toFixed(1)}\na≒**${Math.sqrt(a2).toFixed(2)}**\u3000${d < 90 ? '鋭角だと5より短い。' : d === 90 ? 'ちょうど5！' : '鈍角だと5より長い。'}` }; } } },
                    { text: '3辺が分かれば、角も分かる。\n**cosA=[(b²+c²−a²)/2bc]**\na=7、b=3、c=5 なら [(9+25−49)/30]=−[1/2]\nだから **A=120°**' },
                ],
                questions: [
                    ...[0, 1].map(i => R => { const [b, c, a] = R.pick(i ? WIDE : SIXTY); const d = i ? 120 : 60; return number(`b=${b}、c=${c}、A=${d}° のとき、a は？`, a, '', `a²=${b * b}+${c * c}−2×${b}×${c}×${i ? '(−[1/2])' : '[1/2]'}=${a * a}`, F => triangle(F, b, c, d, ['a', b, c, `${d}°`])); }),
                    R => { const wide = R.int(0, 1); const [b, c, a] = R.pick(wide ? WIDE : SIXTY); return number(`a=${a}、b=${b}、c=${c} のとき、角 A は？`, wide ? 120 : 60, '°', `cosA=[(${b * b}+${c * c}−${a * a})/${2 * b * c}]=${wide ? '−' : ''}[1/2]`); },
                    R => { const r = R.int(3, 12); const [d, s] = R.pick([[45, `${r}√2`], [60, `${r}√3`], [120, `${r}√3`], [135, `${r}√2`]]); return pick(`外接円の半径が${r}、A=${d}° のとき、a は？`, s, [`${r}√2`, `${r}√3`, 2 * r, r], `a=2R sinA=${2 * r}×${RATIO[d][0]}`); },
                    R => { const a = R.int(3, 12); return number(`a=${a}、A=30° のとき、外接円の半径 R は？`, a, '', `2R=${a}÷sin30°=${a}÷[1/2]=${2 * a}`); },
                    R => { const a = R.int(2, 9); return pick(`a=${a}、A=30°、B=45° のとき、b は？`, `${a}√2`, [`${a}√3`, 2 * a, `[${a}/√2]`], `[b/sin45°]=[${a}/sin30°]=${2 * a}。b=${2 * a}×[1/√2]`); },
                    R => { const [sides, answer, why] = R.pick([[[4, 5, 6], '鋭角三角形', '16+25=41>36'], [[5, 7, 8], '鋭角三角形', '25+49=74>64'], [[5, 12, 13], '直角三角形', '25+144=169'], [[8, 15, 17], '直角三角形', '64+225=289'], [[4, 6, 8], '鈍角三角形', '16+36=52<64'], [[3, 7, 9], '鈍角三角形', '9+49=58<81']]); return choice(`3辺が ${sides.join('、')} の三角形は？`, answer, ['鋭角三角形', '直角三角形', '鈍角三角形'].filter(x => x !== answer), `いちばん長い辺の2乗と、ほかの2辺の2乗の和をくらべる。${why}`); },
                    choice('2辺とその間の角が分かっている。残りの辺を求めるには？', '余弦定理', ['正弦定理', '中点連結定理', '円周角の定理'], '正弦定理は、向かい合う辺と角の組が分かるときに使うよ。'),
                ],
            },
            {
                id: 'keiryo', emoji: '🗻', title: '【数I】図形の計量', goal: '三角形の面積と、空間への応用', foe: '🗻 メンセキマウンテン',
                lesson: [
                    { text: '△ABC で、底辺を c とすると、高さは b sinA。だから\n**S=[1/2]bc sinA**\n2辺とその間の角から、面積が分かるよ。', lab: { sliders: [{ label: '角A', min: 15, max: 165, step: 15, value: 30, unit: '°' }], draw: (F, d) => ({ fig: triangle(F, 6, 8, d, ['', '6', '8', `${d}°`]), text: `S=[1/2]×6×8×sin${d}°≒**${(24 * Math.sin((d * Math.PI) / 180)).toFixed(1)}**${d === 90 ? '\u3000直角のとき最大だね。' : ''}` }) } },
                    { text: '3辺だけ分かるときは\n①余弦定理で cosA\n②sin²A=1−cos²A で sinA\n③面積の公式\nの順に進めばいい。' },
                    { text: '**内接円の半径 r**\n△ABC を内心で3つに分けると、どれも高さが r。\n**S=[1/2]r(a+b+c)**', fig: F => F.geo(320, 190, '三角形と内接円', { shapes: [[[50, 160], [270, 160], [130, 24]]], circles: [[[142, 112], 48]], dots: [[142, 112]], lines: [[[142, 112], [50, 160]], [[142, 112], [270, 160]], [[142, 112], [130, 24]]], dashes: [[[142, 112], [142, 160]]], labels: [[152, 142, 'r']] }), ask: number('3辺が 3、4、5 の直角三角形の、内接円の半径は？', 1, '', 'S=6、周の長さは12。6=[1/2]×r×12 だよ。') },
                    { text: '空間図形も、三角形を見つけて解く。\n相似な立体では、相似比が m：n のとき\n表面積の比は **m²：n²**、体積の比は **m³：n³**' },
                ],
                questions: [
                    R => { const [b, c] = [R.int(2, 10), R.int(2, 10)]; const d = R.pick([30, 150]); return number(`b=${b}、c=${c}、A=${d}° の △ABC の面積は？`, (b * c) / 4, '', `[1/2]×${b}×${c}×[1/2]。sin${d}°=[1/2] だよ。`); },
                    R => { const [b, c] = [2 * R.int(1, 5), 2 * R.int(1, 5)]; const d = R.pick([60, 120]); const k = (b * c) / 4; const w = n => `${n === 1 ? '' : n}√3`; return pick(`b=${b}、c=${c}、A=${d}° の △ABC の面積は？`, w(k), [w(2 * k), 2 * k, `${k === 1 ? '' : k}√2`, 3 * k], `[1/2]×${b}×${c}×[√3/2]`); },
                    R => { const a = 2 * R.int(1, 6); const k = (a * a) / 4; const w = n => `${n === 1 ? '' : n}√3`; return pick(`1辺が${a}の正三角形の面積は？`, w(k), [w(2 * k), w(a), 2 * k, w(3 * k)], `[1/2]×${a}×${a}×sin60°`); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15]]); return number(`3辺が ${a}、${b}、${c} の直角三角形の、内接円の半径は？`, (a + b - c) / 2, '', `S=${(a * b) / 2}、周の長さは ${a + b + c}。S=[1/2]r(a+b+c) から求めよう。`); },
                    R => { const [m, n] = R.pick([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5]]); const v = R.int(0, 1); const p = v ? 3 : 2; return pick(`相似比が ${m}：${n} の2つの立体の、${v ? '体積' : '表面積'}の比は？`, `${m ** p}：${n ** p}`, [`${m ** (5 - p)}：${n ** (5 - p)}`, `${m}：${n}`, `${3 * m}：${3 * n}`], v ? '長さが k 倍なら、体積は k³ 倍だよ。' : '長さが k 倍なら、面積は k² 倍だよ。'); },
                    R => { const m = 10 * R.int(3, 9); return pick(`真上に立つ塔 PH がある。地面の点 A から見上げる角は30°、AH=${m}m のとき、塔の高さは？`, rat(m, 3).replace(/^(\d+)$/, '$1√3').replace(/\[(\d+)\//, '[$1√3/'), [`${m}√3`, `${m / 2}`, `${m / 2}√3`], `PH=${m}×tan30°=[${m}/√3]=[${m}√3/3]`); },
                    order('3辺 a、b、c から三角形の面積を求める順番は？', ['余弦定理で cosA を求める', 'sin²A=1−cos²A から sinA を求める', 'S=[1/2]bc sinA に代入する'], 'A は三角形の角なので、sinA は必ず正だよ。'),
                ],
            },
            {
                id: 'bunsan', emoji: '📊', title: '【数I】分散と標準偏差', goal: '散らばりを1つの数で表そう', foe: '📊 チラバリン',
                lesson: [
                    { text: '平均が同じでも、散らばり方は違う。\n各データから平均を引いた値を **偏差** という。偏差の合計は、いつも0になってしまう。\nそこで **偏差の2乗の平均** をとる。これが **分散 s²**。', fig: F => F.table([['データ', 4, 6, 8, 10, 12], ['偏差', '−4', '−2', 0, 2, 4], ['2乗', 16, 4, 0, 4, 16]]) },
                    { text: '上の例の分散は (16+4+0+4+16)÷5=**8**\n分散の正の平方根が **標準偏差 s**。もとのデータと単位がそろうので、くらべやすい。ここでは √8≒2.8 だね。', ask: number('偏差が −2、−2、2、2 のデータの分散は？', 4, '', '(4+4+4+4)÷4 だよ。標準偏差は2。') },
                    { text: '**分散=（2乗の平均）−（平均の2乗）**\n平均が小数のときは、こちらが楽だよ。', lab: { sliders: [{ label: '散らばり', min: 0, max: 4, value: 1 }], draw: (F, d) => { const list = [-2, -1, 0, 1, 2].map(k => 10 + k * d); return { fig: F.table([['データ', ...list]]), text: `平均はいつも10。分散 **${2 * d * d}**、標準偏差 約**${Math.sqrt(2 * d * d).toFixed(1)}**\n散らばりが2倍になると、標準偏差も2倍、分散は4倍だね。` }; } } },
                    { text: 'ほかから極端に離れた値を **外れ値** という。よく使う目安は\n**第1四分位数−1.5×四分位範囲** 以下\n**第3四分位数+1.5×四分位範囲** 以上\nまちがいとは限らないので、理由を調べることが大切。' },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [dev, v] = R.pick([[[-2, -1, 0, 1, 2], 2], [[-4, -2, 0, 2, 4], 8], [[-3, -1, 0, 1, 3], 4], [[-3, -3, 0, 3, 3], 7.2], [[-2, -2, 0, 2, 2], 3.2], [[-6, -3, 0, 3, 6], 18]]); const m = R.int(7, 20); return number(`${R.shuffle(dev).map(d => m + d).join('、')} の分散は？（平均は${m}）`, v, '', `偏差の2乗の合計は ${dev.reduce((s, d) => s + d * d, 0)}。5でわろう。`); }),
                    R => { const [dev, s] = R.pick([[[-2, -2, 2, 2], 2], [[-3, -3, 3, 3], 3], [[-7, -1, 1, 7], 5], [[-4, -4, 4, 4], 4]]); const m = R.int(8, 20); return number(`${R.shuffle(dev).map(d => m + d).join('、')} の標準偏差は？`, s, '', `平均は${m}、分散は${s * s}。その正の平方根だよ。`); },
                    R => { const [m, s] = [R.int(3, 9), R.int(1, 5)]; return number(`データの2乗の平均が${m * m + s}、平均が${m} のとき、分散は？`, s, '', `(2乗の平均)−(平均の2乗)=${m * m + s}−${m * m}`); },
                    R => { const [a, s] = [R.int(3, 10), R.int(2, 6)]; return choice(`標準偏差が${s}のテストで、全員に${a}点ずつ足した。標準偏差は？`, `${s}のまま`, [`${s + a}になる`, `${s * a}になる`, '0になる'], '全体がずれるだけで、散らばり方は変わらないね。平均は上がるよ。'); },
                    R => { const [k, v] = [R.int(2, 4), R.int(2, 6)]; return number(`分散が${v}のデータを、すべて${k}倍した。分散は？`, k * k * v, '', `偏差が${k}倍になるから、2乗の平均は ${k * k} 倍だよ。`); },
                    R => { const [q1, iqr] = [R.int(20, 40), 2 * R.int(3, 8)]; const high = R.int(0, 1); return number(`第1四分位数が${q1}、第3四分位数が${q1 + iqr}。「1.5倍」の目安で、${high ? 'この値以上' : 'この値以下'}が外れ値とされる境目は？`, high ? q1 + iqr + 1.5 * iqr : q1 - 1.5 * iqr, '', `四分位範囲は${iqr}。1.5倍は${1.5 * iqr} だよ。`); },
                    choice('A組とB組の平均点は同じ。標準偏差はA組が5点、B組が15点。正しいのは？', 'B組のほうが、点数の散らばりが大きい', ['B組のほうが、点数が高い', 'A組のほうが、人数が少ない', 'A組は全員が同じ点数'], '標準偏差は、平均からの離れ具合を表すよ。'),
                ],
            },
            {
                id: 'soukan', emoji: '🔍', title: '【数I】相関と仮説検定', goal: 'データから、どこまで言える？', foe: '🔍 ソウカンサツ官',
                lesson: [
                    { text: '2つの量の関係は **散布図** で見る。\n関係の強さを −1 から 1 の数で表したのが **相関係数 r**。', lab: { sliders: [{ label: 'r', min: -1, max: 1, step: 0.2, value: 0.8 }], draw: (F, value) => { const r = Math.round(value * 10) / 10; return { fig: scatter(F, r), text: `r がおよそ **${signed(r)}** の例\n${r >= 0.6 ? '右上がりに集まる。強い正の相関。' : r <= -0.6 ? '右下がりに集まる。強い負の相関。' : r === 0 ? '相関がない。' : '弱い相関。はっきりしないね。'}` }; } } },
                    { text: '偏差の積の平均を **共分散** という。\n**r=[共分散/(xの標準偏差×yの標準偏差)]**\n単位に左右されない数になるよ。', ask: number('共分散が6、x の標準偏差が3、y の標準偏差が4 のとき、相関係数は？', 0.5, '', '6÷(3×4)=0.5') },
                    { text: '**相関があっても、因果関係があるとは限らない。**\nアイスの売り上げと水の事故は、どちらも夏に増える。気温という別の原因があるだけで、アイスが事故を起こすわけではないね。', test: { yes: '因果関係と考えられる', no: '相関だけでは言えない', items: [['🌡️', '気温が上がると、冷房の電気使用量が増える', true, '暑さが、冷房を使う理由になる'], ['👟', '足の大きい小学生ほど、漢字をよく知っている', false, '学年（年齢）という別の原因がある'], ['🍦', 'アイスが売れる日ほど、水の事故が多い', false, '暑さという別の原因がある']] } },
                    { text: '**仮説検定の考え方**\nコインを20回投げて15回表。「このコインは表が出やすい」と言える？\n①「表と裏は同じ確率」と仮定する\n②その仮定で、15回以上表が出る確率を調べる → 約2%\n③基準の5%より小さいので、仮定が疑わしい。「出やすい」と判断する', fig: F => F.steps([['14回以上', '約5.8%', '判断できない'], ['15回以上', '約2.1%', '出やすいと判断'], ['16回以上', '約0.6%', '出やすいと判断']]) },
                ],
                questions: [
                    R => { const [x, y, r] = [R.int(2, 5), R.int(2, 6), R.pick([0.5, 0.8, -0.5, 0.6, -0.8, 0.25])]; return number(`共分散が${signed(round(x * y * r))}、標準偏差が x は${x}、y は${y} のとき、相関係数は？`, r, '', `${signed(round(x * y * r))}÷(${x}×${y})`); },
                    R => { const r = R.pick([0.95, -0.95, 0]); return choice('この散布図の相関係数に、いちばん近いのは？', signed(r), [0.95, -0.95, 0, -0.5].filter(v => v !== r).slice(0, 2).map(signed), '右上がりなら正、右下がりなら負。一直線に近いほど、1 か −1 に近いよ。', F => scatter(F, r)); },
                    R => { const [text, answer] = R.pick([['相関係数が −0.9 のとき、2つの量の関係は？', '強い負の相関がある'], ['相関係数が 0.92 のとき、2つの量の関係は？', '強い正の相関がある'], ['相関係数が 0.03 のとき、2つの量の関係は？', 'ほとんど相関がない']]); return pick(text, answer, ['強い正の相関がある', 'ほとんど相関がない', '強い負の相関がある'], '絶対値が1に近いほど強い。符号は、右上がりか右下がりかを表すよ。'); },
                    choice('相関係数として、ありえない値は？', '1.3', ['−1', '0', '0.75'], '相関係数は、必ず −1 以上 1 以下だよ。'),
                    choice('朝食を食べる生徒ほど、成績がよいという相関が見つかった。正しい考え方は？', 'ほかの原因も考えられるので、朝食が原因とは言い切れない', ['朝食を食べれば、必ず成績が上がる', '成績が上がると、朝食を食べたくなる', '相関があるので、因果関係が証明された'], '生活リズムなど、両方に関係する別の原因があるかもしれないね。'),
                    R => { const [n, p] = R.pick([[14, 5.8], [15, 2.1], [16, 0.6]]); return choice(`コインを20回投げて${n}回表が出た。公正なコインで${n}回以上表が出る確率は約${p}%。基準を5%とすると？`, p < 5 ? '表が出やすいと判断できる' : '表が出やすいとは判断できない', [p < 5 ? '表が出やすいとは判断できない' : '表が出やすいと判断できる', '必ず裏が出やすいコインである'], p < 5 ? '基準より小さい。公正だとするとめずらしいことが起きた、と考えるよ。' : '基準より大きい。公正なコインでも、起こりうる範囲だね。「公正だと証明された」わけではないよ。'); },
                    order('仮説検定の考え方の順番は？', ['確かめたいことと反対の仮説を立てる', 'その仮説のもとで、起こった出来事以上に極端なことが起こる確率を調べる', '確率を、決めておいた基準とくらべる', '基準より小さければ、立てた仮説は正しくないと判断する'], '背理法に似ているけれど、「確率」で判断するところが違うよ。'),
                ],
            },
            {
                id: 'junretsu', emoji: '🚃', title: '【数A】順列', goal: '並べ方は、何通り？', foe: '🚃 ナラベトレイン',
                lesson: [
                    { text: '数えもれを防ぐ、2つの原則。\n**和の法則** … 同時に起こらないなら、足す\n**積の法則** … 続けて選ぶなら、かける\n上着3着とズボン4本の組み合わせは 3×4=12通り。', ask: number('A町からB町へは3本、B町からC町へは5本の道がある。A町からB町を通ってC町へ行く道順は？', 15, '通り', '続けて選ぶから、3×5 だよ。') },
                    { text: '異なる n 個から r 個取って並べる **順列** の総数は\n**ₙPᵣ=n(n−1)(n−2)…**（r 個かける）\n全部並べるときは **n!**（n の階乗）=n×(n−1)×…×1', lab: { sliders: [{ label: '人数', min: 3, max: 8, value: 5 }, { label: '並ぶ席', min: 1, max: 3, value: 2 }], draw: (F, n, r) => ({ fig: F.steps([Array.from({ length: r }, (_, i) => `${i + 1}番目：${n - i}通り`)]), text: `${sub(n)}P${sub(r)}=${Array.from({ length: r }, (_, i) => n - i).join('×')}=**${permute(n, r)}通り**` }) } },
                    { text: '**円順列** … 円形に並ぶと、回して重なるものは同じ。1人を固定して考えるから\n**(n−1)!** 通り\n4人なら 3!=6通りだね。' },
                    { text: '**重複順列** … 同じものを何度も使ってよいとき\n**nʳ** 通り（n を r 回かける）\n3種類の文字で4けたの暗号を作ると 3×3×3×3=81通り。' },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [n, r] = [R.int(4, 9), R.int(2, 3)]; return number(`${sub(n)}P${sub(r)} の値は？`, permute(n, r), '', `${n} から1つずつ減らして ${r} 個かける。${Array.from({ length: r }, (_, i) => n - i).join('×')}`); }),
                    R => { const n = R.int(3, 6); return number(`${n}人が1列に並ぶ並び方は、何通り？`, factorial(n), '通り', `${n}!=${Array.from({ length: n }, (_, i) => n - i).join('×')}`); },
                    R => { const n = R.int(5, 10); return number(`${n}人から、委員長と副委員長を1人ずつ選ぶ方法は？`, n * (n - 1), '通り', `役が違うから順列。${n}×${n - 1}`); },
                    R => { const n = R.int(4, 6); return number(`${n}人が円形のテーブルに座る座り方は、何通り？（回して同じになるものは1通り）`, factorial(n - 1), '通り', `(${n}−1)!=${n - 1}! だよ。`); },
                    R => { const [n, r] = R.pick([[2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3]]); return number(`${n}種類の記号を、くり返し使ってよいとして${r}個並べる方法は？`, n ** r, '通り', `どの場所も ${n} 通り。${Array(r).fill(n).join('×')}`); },
                    R => { const n = R.int(4, 6); return number(`A、B をふくむ${n}人が1列に並ぶ。A と B が隣り合う並び方は？`, 2 * factorial(n - 1), '通り', `A と B をひとまとめにして ${n - 1}! 通り。中の並びが2通りあるよ。`); },
                    R => { const [digits, answer, why] = R.pick([['1、2、3、4、5', 60, '5×4×3'], ['0、1、2、3、4', 48, '百の位に0は使えないので 4×4×3'], ['1、2、3、4', 24, '4×3×2'], ['0、1、2、3', 18, '百の位に0は使えないので 3×3×2']]); return number(`${digits} の数字を1回ずつ使って、3けたの整数を作る。何個できる？`, answer, '個', why); },
                ],
            },
            {
                id: 'kumiawase', emoji: '🍱', title: '【数A】組合せ', goal: '順番を気にしない選び方', foe: '🍱 エラベントウ',
                lesson: [
                    { text: '順番を考えずに選ぶのが **組合せ**。\n3人から2人選んで並べると6通り。でも「A と B」「B と A」は同じ組だから、2でわって3通り。\n**ₙCᵣ=[ₙPᵣ/r!]**', lab: { sliders: [{ label: '全体', min: 3, max: 8, value: 5 }, { label: '選ぶ数', min: 1, max: 3, value: 2 }], draw: (F, n, r) => ({ fig: F.steps([['並べ方', permute(n, r)], ['同じ組の重なり', `${r}!=${factorial(r)}`], ['選び方', combine(n, r)]]), text: `${sub(n)}C${sub(r)}=[${permute(n, r)}/${factorial(r)}]=**${combine(n, r)}通り**` }) } },
                    { text: '10人から8人を選ぶのは、残る2人を選ぶのと同じ。\n**ₙCᵣ=ₙCₙ₋ᵣ**\n₁₀C₈=₁₀C₂=45。計算が楽になるね。', ask: number('₇C₅ の値は？', 21, '', '₇C₂=[(7×6)/2] だよ。') },
                    { text: '**同じものをふくむ順列**\nA が3個、B が2個の並べ方は、5か所から A の場所を選ぶ ₅C₃=10通り。\n公式なら [5!/(3!×2!)]=10 だね。' },
                    { text: '**最短の道順** も同じ考え方。\n右に3回、上に2回進む順番を決めればいいから ₅C₂=10通り。', fig: F => F.svg(260, 190, '碁盤の目の道', [0, 1, 2, 3].map(i => F.line(40 + i * 60, 30, 40 + i * 60, 150)), [0, 1, 2].map(i => F.line(40, 30 + i * 60, 220, 30 + i * 60)), F.path('M40 150 L100 150 L100 90 L220 90 L220 30', { stroke: '#d9534f', 'stroke-width': 5 }), F.text(28, 168, 'P'), F.text(234, 28, 'Q')) },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const n = R.int(4, 10); const r = R.pick([2, 3, n - 2]); return number(`${sub(n)}C${sub(r)} の値は？`, combine(n, r), '', r > n / 2 ? `${sub(n)}C${sub(n - r)} と同じだよ。` : `${sub(n)}P${sub(r)}÷${r}!=${permute(n, r)}÷${factorial(r)}`); }),
                    R => { const [n, r] = [R.int(5, 9), R.int(2, 3)]; return number(`${n}人から、代表を${r}人選ぶ方法は？`, combine(n, r), '通り', `順番は関係ないから組合せ。${sub(n)}C${sub(r)}`); },
                    R => { const [a, b] = [R.int(3, 6), R.int(3, 5)]; return number(`男子${a}人、女子${b}人から、男子2人と女子1人を選ぶ方法は？`, combine(a, 2) * b, '通り', `${sub(a)}C₂×${sub(b)}C₁=${combine(a, 2)}×${b}`); },
                    R => { const n = R.int(5, 9); return number(`正${['五', '六', '七', '八', '九'][n - 5]}角形の頂点を3つ結んでできる三角形は、全部で何個？`, combine(n, 3), '個', `${n}個の点から3個選ぶよ。${sub(n)}C₃`); },
                    R => { const [a, b] = [R.int(2, 5), R.int(2, 4)]; return number(`碁盤の目の道で、右に${a}区画、上に${b}区画の所へ行く。最短の道順は？`, combine(a + b, b), '通り', `${a + b}回のうち、上に進む${b}回を選ぶ。${sub(a + b)}C${sub(b)}`); },
                    R => { const [word, answer, why] = R.pick([['AAABB', 10, '5!÷(3!×2!)'], ['AABBC', 30, '5!÷(2!×2!)'], ['AAABC', 20, '5!÷3!'], ['BANANA', 60, '6!÷(3!×2!)。A が3個、N が2個だね。']]); return number(`${[...word].join('、')} の${word.length}文字を1列に並べる方法は？`, answer, '通り', why); },
                    R => { const [text, answer] = R.pick([['10人から、リレーの第1走者から第4走者までを決める', '順列'], ['10人から、そうじ当番を4人選ぶ', '組合せ'], ['5冊の本を、本だなに並べる', '順列'], ['8種類のケーキから、3種類を買う', '組合せ']]); return choice(`「${text}」。使う考え方は？`, answer, [answer === '順列' ? '組合せ' : '順列'], '順番や役に違いがあるなら順列、選ぶだけなら組合せ。'); },
                ],
            },
            {
                id: 'kakuritsu', emoji: '🎲', title: '【数A】確率', goal: '余事象と反復試行を使おう', foe: '🎲 サイコロ大王',
                lesson: [
                    { text: 'どの結果も同じ程度に起こるとき\n**P(A)=[Aの起こる場合の数/全部の場合の数]**\n順列や組合せを使えば、大きな数でも数えられるね。', ask: ratio('赤玉3個、白玉2個の袋から同時に2個取り出す。2個とも赤の確率は？', [3, 10], [[3, 5], [9, 25], [1, 10]], '₃C₂÷₅C₂=3÷10 だよ。') },
                    { text: '「少なくとも1つ」は **余事象** で。\n**P(A でない)=1−P(A)**\nコインを3枚投げて、少なくとも1枚は表 → 1−（全部裏）=1−[1/8]=**[7/8]**', lab: { sliders: [{ label: 'さいころの数', min: 1, max: 8, value: 1 }], draw: (F, n) => { const p = 1 - (5 / 6) ** n; return { fig: F.bars([['6が出る', Math.round(p * 100)], ['出ない', 100 - Math.round(p * 100)]], { max: 100, step: 20 }), text: `${n}個投げて、少なくとも1個は6が出る確率は 約**${Math.round(p * 100)}%**${n === 4 ? '\u30004個で半分をこえた！' : ''}` }; } } },
                    { text: '**和事象**　P(A∪B)=P(A)+P(B)−P(A∩B)\nA と B が同時に起こらない（**排反**）なら、ただ足せばいい。\n**独立な試行** なら、確率をかける。' },
                    { text: '**反復試行** … 確率 p のことが、n 回中ちょうど r 回起こる確率は\n**ₙCᵣ×pʳ×(1−p)ⁿ⁻ʳ**\nさいころを3回投げて1の目がちょうど1回出る確率は\n3×[1/6]×[25/36]=**[25/72]**\nどの回に出るかの3通りを忘れずに。' },
                ],
                questions: [
                    R => { const [a, b] = [R.int(3, 5), R.int(2, 4)]; return ratio(`赤玉${a}個、白玉${b}個の袋から同時に2個取り出す。2個とも赤の確率は？`, [combine(a, 2), combine(a + b, 2)], [[a, a + b], [a * b, combine(a + b, 2)], [a * a, (a + b) ** 2]], `${sub(a)}C₂÷${sub(a + b)}C₂=${combine(a, 2)}÷${combine(a + b, 2)}`); },
                    R => { const n = R.int(2, 5); return ratio(`コインを${n}枚投げて、少なくとも1枚は表が出る確率は？`, [2 ** n - 1, 2 ** n], [[1, 2 ** n], [n, 2 ** n], [1, 2]], `1−（全部裏の確率）=1−[1/${2 ** n}]`); },
                    R => { const [n, r] = R.pick([[3, 1], [3, 2], [4, 1], [4, 2], [4, 3], [5, 2], [5, 3]]); return ratio(`コインを${n}回投げて、表がちょうど${r}回出る確率は？`, [combine(n, r), 2 ** n], [[1, 2 ** n], [r, n], [r, 2 ** n]], `${sub(n)}C${sub(r)}×[1/${2 ** n}]=[${combine(n, r)}/${2 ** n}]`); },
                    R => { const n = R.int(2, 3); return ratio(`さいころを${n}回投げて、少なくとも1回は6が出る確率は？`, [6 ** n - 5 ** n, 6 ** n], [[n, 6], [5 ** n, 6 ** n], [1, 6 ** n]], `1−（1回も出ない確率）=1−[${5 ** n}/${6 ** n}]`); },
                    R => { const [a, b, c] = R.pick([[2, 3, 100], [3, 5, 90], [2, 5, 50], [3, 4, 60]]); const n = k => Math.floor(c / k); return ratio(`1から${c}までの番号札から1枚引く。${a}の倍数または${b}の倍数である確率は？`, [n(a) + n(b) - n(a * b), c], [[n(a) + n(b), c], [n(a * b), c], [n(a), c]], `${n(a)}+${n(b)}−${n(a * b)}=${n(a) + n(b) - n(a * b)} 枚あるよ。`); },
                    R => { const r = R.int(1, 2); const top = combine(3, r) * 2 ** (3 - r); return ratio(`3回に1回の割合で当たるくじを、毎回もどしながら3回引く。ちょうど${r}回当たる確率は？`, [top, 27], [[1, 27], [2 ** (3 - r), 27], [r, 3]], `₃C${sub(r)}×当たり${r}回×はずれ${3 - r}回。${combine(3, r)}×${2 ** (3 - r)}÷27`); },
                    R => { const [p, q] = [R.pick([[1, 2], [2, 3], [3, 4]]), R.pick([[1, 3], [2, 5], [3, 5]])]; return ratio(`A さんの合格する確率は [${p.join('/')}]、B さんは [${q.join('/')}]。独立だとすると、2人とも合格する確率は？`, [p[0] * q[0], p[1] * q[1]], [[p[0] * q[1] + q[0] * p[1], 2 * p[1] * q[1]], [p[0] + q[0], p[1] + q[1]], [(p[1] - p[0]) * (q[1] - q[0]), p[1] * q[1]]], '独立な試行の確率は、かけ算で求めるよ。'); },
                ],
            },
            {
                id: 'joken', emoji: '🎁', title: '【数A】条件付き確率と期待値', goal: '情報が増えると、確率が変わる', foe: '🎁 キタイチボックス',
                lesson: [
                    { text: 'A が起こったと分かったときに、B が起こる確率を **条件付き確率 P_{A}(B)** という。\n**P_{A}(B)=[P(A∩B)/P(A)]**\n「全体」が A だけに変わる、と考えよう。', fig: F => F.table([['', '部活あり', '部活なし', '計'], ['1年', 30, 10, 40], ['2年', 20, 20, 40], ['計', 50, 30, 80]]), ask: ratio('この表で、選んだ人が1年生だと分かったとき、部活ありの確率は？', [3, 4], [[3, 8], [3, 5], [5, 8]], '1年生40人だけを全体と考えて、30÷40 だよ。') },
                    { text: '**乗法定理**　P(A∩B)=P(A)×P_{A}(B)\n10本中3本が当たりのくじを、もどさずに2人が引く。2人とも当たる確率は\n[3/10]×[2/9]=**[1/15]**\n1本目が当たりなら、残り9本に当たりは2本だね。' },
                    { text: '病気の人は1000人に1人。検査は、病気の人の99%、病気でない人の1%で「陽性」になる。\n陽性だったとき、本当に病気の確率は？\n10万人で考えると、病気で陽性は99人、病気でないのに陽性は999人。\n99÷(99+999)≒**9%**。思ったより低いね。' },
                    { text: '**期待値** は、（値×確率）をすべて足したもの。1回あたりの平均の見込みだよ。', lab: { sliders: [{ label: '当たりの本数', min: 1, max: 10, value: 2 }, { label: '賞金（百円）', min: 1, max: 10, value: 5 }], draw: (F, n, yen) => ({ fig: F.table([['賞金', `${yen * 100}円`, '0円'], ['確率', `[${n}/20]`, `[${20 - n}/20]`]]), text: `${yen * 100}×[${n}/20]=**${yen * 5 * n}円**\n1回100円のくじなら${yen * 5 * n > 100 ? '、引いたほうが得だね。' : yen * 5 * n === 100 ? '、損も得もない。' : '、平均すると損をする。'}` }) } },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [a, b, c, d] = [R.int(2, 8) * 5, R.int(2, 8) * 5, R.int(2, 8) * 5, R.int(2, 8) * 5]; return ratio('選んだ人が男子だと分かったとき、その人が賛成である確率は？', [a, a + b], [[a, a + b + c + d], [a, a + c], [a + c, a + b + c + d]], `男子${a + b}人だけを全体と考えるよ。`, F => F.table([['', '賛成', '反対'], ['男子', a, b], ['女子', c, d]])); }),
                    R => { const [n, k] = [R.pick([8, 9, 10]), R.int(2, 4)]; return ratio(`${n}本中${k}本が当たりのくじを、もどさずに2本引く。2本とも当たる確率は？`, [k * (k - 1), n * (n - 1)], [[k * k, n * n], [k, n], [2 * k, n * (n - 1)]], `[${k}/${n}]×[${k - 1}/${n - 1}] だよ。`); },
                    R => { const [n, k] = [R.pick([8, 9, 10]), R.int(2, 4)]; return ratio(`${n}本中${k}本が当たりのくじを、A、B の順にもどさず1本ずつ引く。B が当たる確率は？`, [k, n], [[k - 1, n - 1], [k, n - 1], [k * (k - 1), n * (n - 1)]], `[${k}/${n}]×[${k - 1}/${n - 1}]+[${n - k}/${n}]×[${k}/${n - 1}]=[${k}/${n}]。引く順番は関係ないんだ。`); },
                    R => { const [x, n] = [R.pick([100, 200, 500, 1000]), R.pick([2, 4, 5, 10, 20])]; return number(`確率 [1/${n}] で${x}円もらえ、それ以外は0円のくじ。期待値は？`, x / n, '円', `${x}×[1/${n}]+0 だよ。`); },
                    R => { const k = R.int(1, 4); return number(`さいころを1回投げて、出た目の${k === 1 ? '数' : `${k}倍`}だけ点をもらう。期待値は？`, 3.5 * k, '点', `目の期待値は (1+2+3+4+5+6)÷6=3.5 だね。`); },
                    R => { const n = R.int(2, 6); return number(`コインを${n}枚投げる。1枚表が出るごとに100円もらえる。期待値は？`, 50 * n, '円', `1枚あたり 100×[1/2]=50円。${n}枚分だよ。`); },
                    ratio('さいころを1回投げて、偶数の目だと分かった。それが4以上である確率は？', [2, 3], [[1, 3], [1, 2], [1, 6]], '偶数は 2、4、6。そのうち4以上は2つだね。'),
                ],
            },
            {
                id: 'sankaku', emoji: '🔻', title: '【数A】三角形の性質', goal: '重心、内心、外心をさがそう', foe: '🔻 ゴシントライ',
                lesson: [
                    { text: '**角の二等分線と比**\n△ABC で、∠A の二等分線と BC の交点を D とすると\n**BD：DC=AB：AC**', fig: F => F.geo(320, 196, '角の二等分線', { shapes: [[[110, 24], [40, 164], [280, 164]]], lines: [[[110, 24], [118, 164]]], angles: [[[110, 24], [40, 164], [118, 164], '', 26], [[110, 24], [118, 164], [280, 164], '', 32]], labels: [[110, 16, 'A'], [28, 170, 'B'], [292, 170, 'C'], [120, 184, 'D']] }), ask: number('AB=6、AC=4、BC=5 のとき、BD は？', 3, '', 'BD：DC=6：4=3：2。5を 3：2 に分けるよ。') },
                    { text: '三角形には、特別な点がある。\n**重心** … 3本の中線の交点。中線を **2：1** に分ける\n**外心** … 3辺の垂直二等分線の交点。外接円の中心\n**内心** … 3つの角の二等分線の交点。内接円の中心\n**垂心** … 頂点から向かいの辺に下ろした垂線の交点' },
                    { text: '角の大きさも決まっている。\n外心 O … **∠BOC=2∠A**（円周角と中心角。A が鋭角のとき）\n内心 I … **∠BIC=90°+[1/2]∠A**', lab: { sliders: [{ label: '∠A', min: 30, max: 80, step: 10, value: 60, unit: '°' }], draw: (F, a) => ({ fig: F.steps([['∠BOC', `${2 * a}°`], ['∠BIC', `${90 + a / 2}°`]]), text: `∠B+∠C=${180 - a}°。その半分ずつを引くと、∠BIC=180°−${(180 - a) / 2}°=**${90 + a / 2}°**` }) } },
                    { text: '**チェバの定理**\n△ABC の辺 BC、CA、AB 上に D、E、F があり、AD、BE、CF が1点で交わるとき\n**[AF/FB]×[BD/DC]×[CE/EA]=1**\n頂点→分ける点→頂点…と、ぐるりと1周するのがこつ。\n1本の直線が3つの辺（または延長）と交わるときは **メネラウスの定理** で、同じ形の式になるよ。', fig: F => F.geo(320, 200, 'チェバの定理', { shapes: [[[150, 20], [40, 174], [280, 174]]], lines: [[[150, 20], [140, 174]], [[40, 174], [206, 86.3]], [[280, 174], [99, 91.4]]], labels: [[150, 14, 'A'], [28, 180, 'B'], [292, 180, 'C'], [140, 192, 'D'], [220, 84, 'E'], [86, 90, 'F']] }) },
                ],
                questions: [
                    R => { const [m, n] = R.pick([[3, 2], [2, 1], [4, 3], [5, 3], [3, 1]]); const [k, t] = [R.int(1, 3), R.int(2, 3)]; const [ab, ac] = [m * t, n * t]; const bc = (m + n) * k; if (bc >= ab + ac || bc <= ab - ac) return number('AB=8、AC=6、BC=7。∠A の二等分線と BC の交点を D とすると、BD は？', 4, '', '7を 8：6=4：3 に分けるよ。'); return number(`AB=${ab}、AC=${ac}、BC=${bc}。∠A の二等分線と BC の交点を D とすると、BD は？`, m * k, '', `BD：DC=${m}：${n}。${bc} を分けるよ。`); },
                    R => { const g = R.int(2, 9); const long = R.int(0, 1); return number(`△ABC の重心を G、中線を AM とする。${long ? `AG=${2 * g} のとき、GM は？` : `AM=${3 * g} のとき、AG は？`}`, long ? g : 2 * g, '', 'AG：GM=2：1 だよ。'); },
                    R => { const a = 2 * R.int(15, 40); return number(`△ABC の内心を I とする。∠A=${a}° のとき、∠BIC は？`, 90 + a / 2, '°', `90°+${a}°÷2 だよ。`); },
                    R => { const a = R.int(30, 80); return number(`鋭角三角形 ABC の外心を O とする。∠A=${a}° のとき、∠BOC は？`, 2 * a, '°', '外接円で、中心角は円周角の2倍だね。'); },
                    R => { const [text, answer] = R.pick([['3本の中線の交点', '重心'], ['3辺の垂直二等分線の交点', '外心'], ['3つの内角の二等分線の交点', '内心'], ['3つの頂点から同じ距離にある点', '外心'], ['3つの辺から同じ距離にある、三角形の内部の点', '内心'], ['頂点から向かいの辺に下ろした3本の垂線の交点', '垂心']]); return pick(`三角形で、${text}は？`, answer, R.shuffle(['重心', '外心', '内心', '垂心']), `それは${answer}だよ。`); },
                    R => { const [a, b, c, d] = R.pick([[1, 2, 3, 1], [2, 1, 1, 3], [2, 3, 1, 1], [1, 1, 2, 3], [3, 2, 1, 2]]); return ratio(`チェバの定理で、AF：FB=${a}：${b}、BD：DC=${c}：${d} のとき、[CE/EA] は？`, [b * d, a * c], [[a * c, b * d], [a * d, b * c], [b * c, a * d]], `[${a}/${b}]×[${c}/${d}]×[CE/EA]=1 だよ。`); },
                    R => { const [a, b, c, ok] = R.pick([[3, 4, 8, false], [5, 6, 10, true], [2, 5, 7, false], [4, 7, 9, true], [6, 6, 11, true], [3, 3, 7, false]]); return choice(`3辺が ${a}、${b}、${c} の三角形は作れる？`, ok ? '作れる' : '作れない', [ok ? '作れない' : '作れる'], `2辺の和が、残りの辺より大きいことが条件。${a}+${b}=${a + b} と ${c} をくらべよう。`); },
                ],
            },
            {
                id: 'en', emoji: '⭕', title: '【数A】円の性質', goal: '方べきの定理を使おう', foe: '⭕ エンジェルリング',
                lesson: [
                    { text: '円に内接する四角形では\n**向かい合う角の和は180°**\n1つの外角は、それと隣り合う内角の向かいの角に等しい。', ask: number('円に内接する四角形 ABCD で、∠A=75°。∠C は？', 105, '°', '180°−75° だよ。') },
                    { text: '**接線と弦の作る角（接弦定理）**\n円の接線と、接点を通る弦の作る角は、その角の内部にある弧に対する **円周角に等しい**。', fig: F => { const at = d => { const [x, y] = POINT(d, 72); return [160 + x, 92 - y]; }; const [T, A, B] = [at(270), at(20), at(130)]; return F.geo(320, 196, '接線と弦の作る角', { circles: [[[160, 92], 72]], shapes: [[T, A, B]], lines: [[[40, 164], [290, 164]]], angles: [[T, [290, 164], A, 'x', 24], [B, T, A, 'x', 20]], labels: [[160, 184, 'T'], [A[0] + 14, A[1], 'A'], [B[0] - 10, B[1] - 6, 'B']] }); } },
                    { text: '**方べきの定理**\n点 P を通る2直線が円と A、B と C、D で交わるとき\n**PA×PB=PC×PD**\nP が円の外にあり、一方が接線（接点 T）なら **PA×PB=PT²**', fig: F => chords(F, ['3', '4', '2', '6']) },
                    { text: '**2つの円の位置**\n半径 5 と 2 の円の中心の距離 d を変えると…', lab: { sliders: [{ label: 'd', min: 1, max: 9, value: 9 }], draw: (F, d) => { const [text, n] = d > 7 ? ['離れている', 4] : d === 7 ? ['外接する', 3] : d > 3 ? ['2点で交わる', 2] : d === 3 ? ['内接する', 1] : ['一方が内部にある', 0]; return { fig: F.geo(320, 190, '2つの円', { circles: [[[110, 95], 75], [[110 + d * 15, 95], 30]], dots: [[110, 95], [110 + d * 15, 95]] }), text: `d=${d}：**${text}**\n共通接線は ${n} 本` }; } } },
                ],
                questions: [
                    R => { const [a, b, c, d] = R.pick([[3, 4, 2, 6], [2, 9, 3, 6], [4, 6, 3, 8], [5, 6, 3, 10], [2, 10, 4, 5], [3, 12, 4, 9]]); return number('図の x の長さは？', d, '', `PA×PB=PC×PD。${a}×${b}=${c}×x だよ。`, F => chords(F, [a, b, c, 'x'])); },
                    R => { const [a, b, t] = R.pick([[2, 8, 4], [3, 12, 6], [4, 9, 6], [1, 9, 3], [4, 16, 8], [5, 20, 10], [1, 16, 4]]); return number(`円の外の点 P から、接線 PT と、円と A、B で交わる直線をひく。PA=${a}、PB=${b} のとき、PT は？`, t, '', `PT²=${a}×${b}=${a * b}`); },
                    R => { const [a, ab, c, d] = R.pick([[3, 5, 4, 6], [2, 7, 3, 6], [4, 2, 3, 8], [3, 9, 4, 9], [5, 1, 3, 10]]); return number(`円の外の点 P から2直線をひき、円との交点を順に A、B と C、D とする。PA=${a}、AB=${ab}、PC=${c} のとき、PD は？`, d, '', `PB=${a}+${ab}=${a + ab}。PA×PB=${a}×${a + ab}=${c}×PD だよ。AB をそのまま使わないように。`); },
                    R => { const a = R.int(50, 130); return number(`円に内接する四角形 ABCD で、∠B=${a}°。∠D は？`, 180 - a, '°', '向かい合う角の和は180°。'); },
                    R => { const a = R.int(35, 75); return number(`直線 ST は点 T で円に接している。接線と弦 TA の作る角が${a}°のとき、その内部の弧 TA に対する円周角 ∠TBA は？`, a, '°', '接弦定理で、そのまま等しいよ。'); },
                    R => { const [r, s] = [R.int(5, 9), R.int(2, 4)]; const [d, answer] = R.pick([[r + s + 2, '離れている'], [r + s, '外接する'], [r + s - 1, '2点で交わる'], [r - s, '内接する']]); return pick(`半径${r}と${s}の2つの円の、中心の距離が${d}。位置関係は？`, answer, ['離れている', '外接する', '2点で交わる', '内接する'], `半径の和は${r + s}、差は${r - s}。${d} とくらべよう。`); },
                    R => { const [pa, more] = [R.int(3, 12), R.int(3, 12)]; return number(`円の外の点 P から2本の接線をひき、接点を A、B とする。PA=${pa}、AB=${Math.min(more, 2 * pa - 1)} のとき、PB は？`, pa, '', '円の外の1点からひいた2本の接線の長さは等しいよ。'); },
                ],
            },
            {
                id: 'seisu', emoji: '🔐', title: '【数A】整数と人間の活動', goal: '互除法と2進法のしくみ', foe: '🔐 ビットロッカー',
                lesson: [
                    { text: '**ユークリッドの互除法** … 最大公約数の求め方。\n大きい数を小さい数でわった余りで、くり返しわっていく。\n221÷91=2 あまり 39\n91÷39=2 あまり 13\n39÷13=3 あまり 0\n最大公約数は **13**。約2300年前の本にも、のっている方法だよ。', ask: number('互除法で、84 と 60 の最大公約数は？', 12, '', '84÷60 の余りは24、60÷24 の余りは12、24÷12 はわりきれる。') },
                    { text: '221×91 のタイルで考えると、**すき間なくしきつめられる、最大の正方形** の1辺が最大公約数。\n長方形から正方形を切り取っていくのが、互除法なんだ。', lab: { sliders: [{ label: 'たて', min: 4, max: 12, value: 8 }, { label: '横', min: 12, max: 20, value: 12 }], draw: (F, a, b) => { const rects = []; let [x, y, w, h] = [0, 0, b, a]; const k = 14; while (w > 0 && h > 0) { const s = Math.min(w, h); rects.push(F.rect(10 + x * k, 10 + y * k, s * k, s * k, { fill: ['#dcebf7', '#fdeccb', '#d6efdc', '#f9d5d3'][rects.length % 4] })); if (w >= h) { x += s; w -= s; } else { y += s; h -= s; } } return { fig: F.svg(300, 190, '長方形を正方形に切り分けた図', rects), text: `最後に残る正方形の1辺は **${gcd(a, b)}**。${a} と ${b} の最大公約数だね。` }; } } },
                    { text: 'コンピュータは **2進法** で数を表す。0 と 1 だけを使い、位が1つ上がるごとに2倍になる。\n1011₍₂₎=8+0+2+1=**11**', fig: F => F.table([['位', 8, 4, 2, 1], ['1011₍₂₎', 1, 0, 1, 1]]), ask: number('110₍₂₎ を10進法で表すと？', 6, '', '4+2+0 だよ。') },
                    { text: '10進法の13を2進法に直すには、2でわった余りを下から並べる。\n13÷2=6 あまり **1**\n6÷2=3 あまり **0**\n3÷2=1 あまり **1**\n1÷2=0 あまり **1**\n下から読んで **1101₍₂₎**' },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const g = R.pick([6, 7, 8, 11, 12, 13, 14, 17, 19]); const [p, q] = R.pick([[5, 3], [7, 4], [8, 5], [7, 5], [9, 7], [11, 4]]); return number(`${g * p} と ${g * q} の最大公約数は？`, g, '', `互除法を使おう。${g * p}÷${g * q} の余りは ${(g * p) % (g * q)} だよ。`); }),
                    R => { const n = R.int(5, 31); return number(`${n.toString(2)}₍₂₎ を10進法で表すと？`, n, '', `右から 1、2、4、8、16 の位。${[...n.toString(2)].map((d, i, a) => (d === '1' ? 2 ** (a.length - 1 - i) : 0)).filter(Boolean).join('+')}`); },
                    R => { const n = R.int(5, 25); return number(`10進法の ${n} を2進法で表すと？（0 と 1 を続けて入力してね）`, Number(n.toString(2)), '₍₂₎', `2でわった余りを、下から並べるよ。`); },
                    R => { const [p, q, a, b] = R.pick([[2, 3, 3, 2], [2, 5, 3, 1], [2, 3, 2, 2], [2, 7, 2, 1], [3, 5, 2, 2], [2, 3, 4, 1]]); const n = p ** a * q ** b; const up = k => ['', '', '²', '³', '⁴'][k]; return number(`${n}=${p}${up(a)}×${q}${up(b)} の正の約数は、何個ある？`, (a + 1) * (b + 1), '個', `指数に1ずつ足してかける。(${a}+1)×(${b}+1)`); },
                    R => { const [a, b, x, y] = R.pick([[3, 5, 2, -1], [5, 7, 3, -2], [4, 7, 2, -1], [7, 9, 4, -3], [5, 8, -3, 2], [3, 8, 3, -1]]); return pick(`${a}x+${b}y=1 を満たす整数 x、y の組は？`, `x=${signed(x)}、y=${signed(y)}`, [`x=${signed(-x)}、y=${signed(-y)}`, `x=${signed(y)}、y=${signed(x)}`, `x=${signed(x + 1)}、y=${signed(y)}`], `${a}×${paren(x)}+${b}×${paren(y)}=1 だね。ほかにも無数にあるよ。`); },
                    R => { const [d, r] = [R.int(5, 9), R.int(2, 4)]; const [p, q] = [d * R.int(2, 9) + r, d * R.int(2, 9) + 1]; return number(`${p} を${d}でわった余りは${r}、${q} を${d}でわった余りは1。積 ${p}×${q} を${d}でわった余りは？`, r, '', `余りどうしの積 ${r}×1 で考えればいいよ。`); },
                    order('ユークリッドの互除法で 119 と 51 の最大公約数を求める順番は？', ['119÷51=2 あまり 17', '51÷17=3 あまり 0', '最大公約数は17'], '余りが0になったときの、わる数が答えだよ。'),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
