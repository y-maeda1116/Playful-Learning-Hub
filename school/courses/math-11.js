/** 高校 数学II・数学B・数学C のベクトル（高等学校学習指導要領の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { number, numbers, order, round, gcd, signed, paren, poly, pick, algebra, quiz, terms } = Kit;
    const { nonZero, quad, linear, rat, ratio, combine } = algebra;

    const sup = n => `^{${n}}`;
    /** x の n 乗。1 乗は x、0 乗は何も書かない */
    const power = (n, letter = 'x') => (n === 0 ? '' : n === 1 ? letter : `${letter}${{ 2: '²', 3: '³' }[n] || sup(n)}`);
    /** 係数を、次数の高い順に渡す。例: polynomial([1, 0, -3]) は x²−3 */
    const polynomial = list => poly(list.map((n, i) => [n, power(list.length - 1 - i)]));
    const sub = n => [...String(n)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
    const choose = (n, r) => `${sub(n)}C${sub(r)}`;
    /** 因数 x−k。k=0 なら x とだけ書く */
    const factor = k => (k === 0 ? 'x' : `(${linear(1, -k)})`);
    const complex = (a, b) => poly([[a, ''], [b, 'i']]);
    const point = (...values) => `(${values.map(signed).join(', ')})`;
    /** 根号の中を、できるだけ小さくした形 */
    const root = n => { let out = 1; let inside = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) { out = k; inside = n / (k * k); break; } return inside === 1 ? String(out) : `${out === 1 ? '' : out}√${inside}`; };
    /** 度を、π を使った弧度に直す */
    const radian = degrees => { const g = gcd(Math.abs(degrees), 180); const [p, q] = [Math.abs(degrees) / g, 180 / g]; const top = p === 1 ? 'π' : `${p}π`; return degrees === 0 ? '0' : `${degrees < 0 ? '−' : ''}${q === 1 ? top : `[${top}/${q}]`}`; };

    // ---- 図 ----
    /** 三角関数のグラフ。0 から 2π まで */
    const wave = (F, fns, max = 2, dot = null) => {
        const X = d => 40 + (d / 360) * 270; const Y = v => 100 - (v / max) * 75; const colors = ['#3f7ab0', '#d9534f'];
        const curve = f => Array.from({ length: 181 }, (_, i) => i * 2).map((d, i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(f((d * Math.PI) / 180)).toFixed(1)}`).join(' ');
        return F.svg(340, 200, '三角関数のグラフ', F.line(40, 14, 40, 186), F.line(30, 100, 326, 100), [90, 180, 270, 360].map((d, i) => [F.line(X(d), 96, X(d), 104), F.text(X(d), 120, ['π/2', 'π', '3π/2', '2π'][i], { 'font-size': 12 })]), [max, -max].map(v => F.text(22, Y(v) + 4, signed(v), { 'font-size': 12 })), fns.map((f, i) => F.path(curve(f), { stroke: colors[i], 'stroke-width': 3 })), dot !== null && F.circle(X(dot), Y(fns[0]((dot * Math.PI) / 180)), 6, { fill: '#d9534f', stroke: 'none' }));
    };
    /** 正規分布の曲線。from から to（標準偏差いくつ分か）に色をぬる */
    const bell = (F, from, to, names = ['−3σ', '−2σ', '−σ', 'm', '+σ', '+2σ', '+3σ']) => {
        const X = z => 170 + z * 46; const Y = z => 140 - 110 * Math.exp((-z * z) / 2); const steps = (a, b) => Array.from({ length: 41 }, (_, i) => a + ((b - a) * i) / 40);
        return F.svg(340, 180, '正規分布', F.poly([[X(from), 140], ...steps(from, to).map(z => [X(z), Y(z)]), [X(to), 140]], { fill: '#f7c948', stroke: 'none' }), F.path(steps(-3.4, 3.4).map((z, i) => `${i ? 'L' : 'M'}${X(z)} ${Y(z)}`).join(' '), { stroke: '#3f7ab0', 'stroke-width': 3 }), F.line(10, 140, 330, 140), names.map((name, i) => F.text(X(i - 3), 160, name, { 'font-size': 12 })));
    };
    /** 図の中の文字。ベクトルの矢印は、文字の上に線でかく */
    const vectorName = (F, x, y, name, fill) => {
        const letters = [...name].reduce((out, c) => { if (c === '\u20D7') out[out.length - 1].arrow = true; else out.push({ c }); return out; }, []);
        return letters.map(({ c, arrow }, i) => { const at = x + (i - (letters.length - 1) / 2) * 10; return [F.text(at, y, c, { 'font-size': 15, fill, 'font-weight': 700 }), arrow && F.path(`M${at - 5} ${y - 14} h10 m-3 -3 l3 3 l-3 3`, { stroke: fill, 'stroke-width': 1.5 })]; });
    };
    /** ベクトルの矢印。list は [始点, 終点, 文字, 色] */
    const vectors = (F, list, size = 6) => {
        const [X, Y] = [v => 160 + (v / size) * 130, v => 150 - (v / size) * 130]; const grid = Array.from({ length: size * 2 + 1 }, (_, i) => i - size);
        return F.svg(320, 300, 'ベクトルの図', grid.map(v => [F.line(X(v), 20, X(v), 280, { 'stroke-width': v ? 0.4 : 1.5 }), F.line(30, Y(v), 290, Y(v), { 'stroke-width': v ? 0.4 : 1.5 })]), list.map(([[a, b], [c, d], name, color]) => { const long = Math.hypot(c - a, d - b) || 1; return [F.arrow(X(a), Y(b), X(c), Y(d), color, 4), vectorName(F, X((a + c) / 2) + ((d - b) / long) * (14 + name.length * 3), Y((b + d) / 2) + ((c - a) / long) * 20 + 5, name, color)]; }));
    };

    const EXACT = { 0: [0, 1], 30: ['[1/2]', '[√3/2]'], 45: ['[1/√2]', '[1/√2]'], 60: ['[√3/2]', '[1/2]'], 90: [1, 0] };
    /** sin・cos の正確な値を、文字にする */
    const exact = (name, degrees) => {
        const turn = ((degrees % 360) + 360) % 360; const base = turn <= 90 ? turn : turn <= 180 ? 180 - turn : turn <= 270 ? turn - 180 : 360 - turn;
        const value = String(EXACT[base][name === 'sin' ? 0 : 1]); const minus = name === 'sin' ? turn > 180 : turn > 90 && turn < 270;
        return minus && value !== '0' ? `−${value}` : value;
    };
    const TRIG_VALUES = ['[1/2]', '−[1/2]', '[√3/2]', '−[√3/2]', '[1/√2]', '−[1/√2]'];

    const course = {
        id: 'math-11',
        boss: '🐲 インテグラルドラゴン',
        units: [
            {
                id: 'tenkai', emoji: '🔺', title: '【数II】二項定理と分数式', goal: 'パスカルの三角形の、ふしぎ', foe: '🔺 パスカルピラミッド',
                lesson: [
                    { text: '**3次の公式**\n(a+b)³=a³+3a²b+3ab²+b³\n(a−b)³=a³−3a²b+3ab²−b³\na³+b³=(a+b)(a²−ab+b²)\na³−b³=(a−b)(a²+ab+b²)', ask: pick('x³+8 を因数分解すると？', '(x+2)(x²−2x+4)', ['(x+2)³', '(x+2)(x²+2x+4)', '(x−2)(x²+2x+4)'], '8=2³ だから、a³+b³ の公式で b=2 だよ。') },
                    { text: '**パスカルの三角形** … (a+b)ⁿ の係数がならぶ。\nとなり合う2つをたすと、下の数になるよ。', lab: { sliders: [{ label: 'n', min: 1, max: 7, value: 3 }], draw: (F, n) => ({ fig: F.svg(340, 200, 'パスカルの三角形', Array.from({ length: n + 1 }, (_, i) => Array.from({ length: i + 1 }, (_x, k) => F.text(170 + (k - i / 2) * 40, 20 + i * 24, combine(i, k), { 'font-size': 16, 'font-weight': i === n ? 700 : 400, fill: i === n ? '#d9534f' : '#26465f' })))), text: `(a+b)${sup(n)} の係数は、赤い段。全部たすと 2${sup(n)}=**${2 ** n}**` }) } },
                    { text: '**二項定理**\n(a+b)ⁿ の一般項は **ₙCᵣ aⁿ⁻ʳ bʳ**\nn 個のかっこから、b を選ぶ r 個を決める方法が ₙCᵣ 通りあるからだね。\n(x+2)⁵ の x³ の項 … ₅C₂x³·2²=10×4x³=**40x³**', ask: number('(x+1)⁴ の x² の係数は？', 6, '', '₄C₂=6 だよ。') },
                    { text: '**分数式** … 数の分数と同じように計算する。\n約分 … 因数分解してから\nたし算・ひき算 … 通分してから\n[1/x]−[1/x+1]=[1/x(x+1)]' },
                ],
                questions: [
                    R => { const [n, a, r] = [R.int(4, 6), R.pick([1, 2, 3, -1, -2]), R.int(1, 3)]; return number(`(${linear(1, a)})${sup(n)} の ${power(n - r)} の係数は？`, combine(n, r) * a ** r, '', `一般項は ${choose(n, r)}·${power(n - r)}·${paren(a)}${sup(r)}。${combine(n, r)}×${paren(a ** r)} だよ。`); },
                    R => { const a = nonZero(R, 5); return pick(`(${linear(1, a)})³ を展開すると？`, polynomial([1, 3 * a, 3 * a * a, a ** 3]), [polynomial([1, 0, 0, a ** 3]), polynomial([1, a, a * a, a ** 3]), polynomial([1, 3 * a, 3 * a, a ** 3]), polynomial([1, -3 * a, 3 * a * a, -(a ** 3)])], '1、3、3、1 の係数を思い出そう。'); },
                    R => { const [a, s] = [R.int(2, 5), R.pick([1, -1])]; const sign = s > 0 ? '+' : '−'; const back = s > 0 ? '−' : '+'; return pick(`x³${sign}${a ** 3} を因数分解すると？`, `(x${sign}${a})(x²${back}${a}x+${a * a})`, [`(x${sign}${a})(x²${sign}${a}x+${a * a})`, `(x${sign}${a})³`, `(x${back}${a})(x²${sign}${a}x+${a * a})`], `${a ** 3}=${a}³。まん中の符号は、逆になるよ。`); },
                    R => { const n = R.int(5, 10); return number(`₍ₙ₎C₀+₍ₙ₎C₁+…+₍ₙ₎Cₙ の値は、n=${n} のときいくつ？`.replaceAll('₍ₙ₎', 'ₙ'), 2 ** n, '', `(1+1)${sup(n)} を展開した形だから 2${sup(n)} だよ。`); },
                    R => { const [a, b] = [R.int(1, 5), R.int(1, 5)]; return pick(`[x²${signed(a + b).replace(/^(\d)/, '+$1')}x+${a * b}/x+${a}] を約分すると？`, `x+${b}`, [`x+${a}`, `x−${b}`, `x+${a + b}`, `x²+${b}`], `分子は (x+${a})(x+${b}) と因数分解できるね。`); },
                    R => { const a = R.int(1, 6); return pick(`[1/x]−[1/x+${a}] を計算すると？`, `[${a}/x(x+${a})]`, [`[1/x(x+${a})]`, `[−1/${a}]`, `[${a}/2x+${a}]`], `通分すると、分子は (x+${a})−x=${a} だよ。`); },
                    R => { const [a, b, c, d] = [R.int(1, 4), R.int(-4, 4), nonZero(R, 4), R.int(-6, 6)]; return numbers(`${quad(a, a * c + b, b * c + d)} を ${linear(1, c)} でわった商は${a === 1 ? '' : a}x+□。□と余りは？`, [['□', b, ''], ['、余り', d, '']], `(${linear(1, c)})(${linear(a, b)})${d < 0 ? '−' : '+'}${Math.abs(d)} になるよ。`); },
                ],
            },
            {
                id: 'fukuso', emoji: '👻', title: '【数II】複素数', goal: '2乗すると −1 になる数', foe: '👻 キョスウゴースト',
                lesson: [
                    { text: '**虚数単位 i** … **i²=−1** となる数。\n**複素数** … a+bi（a、b は実数）。a が **実部**、b が **虚部**\nこれで、どんな2次方程式も解けるようになった！\n√−5 は √5i と書くよ。', ask: number('i⁴ は？', 1, '', 'i⁴=(i²)²=(−1)²=1 だね。') },
                    { text: '**計算** … i を文字のように計算して、**i² を −1 に** 置きかえる。\n(2+3i)(1−i)=2−2i+3i−3i²\n=2+i+3=**5+i**\n**共役な複素数** … a+bi と a−bi。かけると a²+b²（実数）' },
                    { text: '**わり算** は、分母の共役な複素数を、分母と分子にかける。\n[1/1+i]=[1−i/(1+i)(1−i)]=[1−i/2]\n分母の有理化と同じ考え方だね。', ask: number('(3+2i)(3−2i) は？', 13, '', '3²+2²=13 だよ。') },
                    { text: 'i を何回かけると、もとにもどる？ i を1回かけることは、**90° の回転** と考えられるよ。', lab: { sliders: [{ label: 'かける回数', min: 0, max: 8, value: 0, unit: '回' }], draw: (F, n) => { const t = (n * Math.PI) / 2; const [x, y] = [Math.round(Math.cos(t)), Math.round(Math.sin(t))]; return { fig: F.geo(300, 220, '複素数平面', { lines: [[[30, 110], [270, 110]], [[150, 10], [150, 210]]], circles: [[[150, 110], 70]], dots: [[150 + x * 70, 110 - y * 70]], labels: [[236, 128, '1'], [164, 34, 'i'], [62, 128, '−1'], [170, 200, '−i']] }), text: `i${sup(n)}=**${['1', 'i', '−1', '−i'][n % 4]}**` }; } } },
                ],
                questions: [
                    R => { const [a, b, c, d] = [R.int(-4, 5), nonZero(R, 5), R.int(-4, 5), nonZero(R, 5)]; const real = a * c - b * d; const imaginary = a * d + b * c; return numbers(`(${complex(a, b)})(${complex(c, d)})=□+△i。□と△は？`, [['□', real, ''], ['、△', imaginary, '']], `i²=−1 だから、実部は ${paren(a)}×${paren(c)}−${paren(b)}×${paren(d)}、虚部は ${paren(a)}×${paren(d)}+${paren(b)}×${paren(c)}`); },
                    R => { const [a, b, c, d] = [R.int(1, 9), R.int(1, 9), R.int(1, 9), R.int(1, 9)]; return numbers(`(${a}+${b}i)−(${c}−${d}i)=□+△i。□と△は？`, [['□', a - c, ''], ['、△', b + d, '']], '実部どうし、虚部どうしを計算するよ。'); },
                    R => { const n = R.int(5, 30); return pick(`i${sup(n)} は？`, ['1', 'i', '−1', '−i'][n % 4], ['1', 'i', '−1', '−i'], `4回かけるともとにもどる。${n}÷4 の余りは ${n % 4} だよ。`); },
                    R => { const [a, b] = [R.int(1, 6), R.int(1, 6)]; return number(`(${complex(a, b)})(${complex(a, -b)}) は？`, a * a + b * b, '', `共役な複素数の積は、${a}²+${b}² だよ。`); },
                    R => { const [a, b] = R.pick([[2, 3], [2, 8], [3, 12], [2, 18], [5, 20], [3, 27]]); return pick(`√−${a}×√−${b} は？`.replaceAll('√−', '√{−').replace(/√\{−(\d+)/g, '√{−$1}'), Math.sqrt(a * b) % 1 === 0 ? `−${Math.sqrt(a * b)}` : `−${root(a * b)}`, [root(a * b), `${root(a * b)}i`, `−${root(a * b)}i`], `先に i を使って表すよ。√${a}i×√${b}i=√${a * b}i²。√{(−${a})×(−${b})} とまとめてはいけない！`); },
                    R => { const [a, b] = R.pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1]]); const n = a * a + b * b; const k = R.int(1, 3); return numbers(`[${n * k}/${complex(a, b)}]=□−△i。□と△は？`, [['□', k * a, ''], ['、△', k * b, '']], `分母と分子に ${complex(a, -b)} をかけると、分母は ${n} だよ。`); },
                    R => { const [x, y] = [R.int(-5, 5), nonZero(R, 5)]; return numbers(`x、y が実数で、x+2yi=${complex(x, 2 * y)} のとき、x と y は？`, [['x=', x, ''], ['、y=', y, '']], '複素数が等しいのは、実部どうし、虚部どうしが等しいときだよ。'); },
                ],
            },
            {
                id: 'nijihoteishiki', emoji: '🎭', title: '【数II】解と係数の関係', goal: '解かなくても、分かること', foe: '🎭 カイノカメン',
                lesson: [
                    { text: '**2次方程式の解の公式** は、虚数の解も出せる。\nx²+2x+5=0\nx=[−2±√{4−20}/2]=[−2±4i/2]=**−1±2i**', ask: pick('x²+9=0 の解は？', 'x=±3i', ['x=±3', 'x=−9', '解はない'], 'x²=−9 だから、x=±√{−9}=±3i だよ。') },
                    { text: '**判別式 D=b²−4ac**\nD>0 … 異なる2つの実数解\nD=0 … 重解\n**D<0 … 異なる2つの虚数解**（共役な複素数）\n実数の係数なら、虚数解はいつもペアだよ。' },
                    { text: '**解と係数の関係**\nax²+bx+c=0 の解を α、β とすると\n**α+β=−[b/a]**　**αβ=[c/a]**\n解を求めなくても、和と積が分かる！', ask: numbers('x²−5x+3=0 の2つの解の、和と積は？', [['和', 5, ''], ['、積', 3, '']], '和は −(−5)=5、積は 3 だね。') },
                    { text: '**対称式** は、和と積で表せる。\nα²+β²=(α+β)²−2αβ\n(α−β)²=(α+β)²−4αβ\nα³+β³=(α+β)³−3αβ(α+β)\n**2数を解にもつ方程式** … x²−(和)x+(積)=0' },
                ],
                questions: [
                    R => { const [p, q] = [nonZero(R, 5), R.int(1, 5)]; return pick(`${quad(1, -2 * p, p * p + q * q)}=0 の解は？`, `x=${signed(p)}±${q === 1 ? '' : q}i`, [`x=${signed(-p)}±${q === 1 ? '' : q}i`, `x=${signed(p)}±${q}`, `x=${signed(2 * p)}±${2 * q}i`], `平方完成すると (${linear(1, -p)})²=−${q * q} だよ。`); },
                    R => { const [a, b, c] = [R.int(1, 3), R.int(-6, 6), R.int(-3, 6)]; const d = b * b - 4 * a * c; return pick(`${quad(a, b, c)}=0 の解の種類は？`, d > 0 ? '異なる2つの実数解' : d === 0 ? '重解' : '異なる2つの虚数解', ['異なる2つの実数解', '重解', '異なる2つの虚数解'], `D=${paren(b)}²−4×${a}×${paren(c)}=${signed(d)} だよ。`); },
                    R => { const [a, s, p] = [R.int(1, 4), R.int(-6, 6), nonZero(R, 6)]; return numbers(`${quad(a, -a * s, a * p)}=0 の2つの解の、和と積は？`, [['和', s, ''], ['、積', p, '']], `和は −b÷a、積は c÷a だよ。`); },
                    R => { const [s, p] = [R.int(-6, 6), nonZero(R, 5)]; return number(`${quad(1, -s, p)}=0 の2つの解を α、β とするとき、α²+β² は？`, s * s - 2 * p, '', `(α+β)²−2αβ=${paren(s)}²−2×${paren(p)}`); },
                    R => { const [s, p] = [nonZero(R, 4), nonZero(R, 3)]; return number(`${quad(1, -s, p)}=0 の2つの解を α、β とするとき、α³+β³ は？`, s ** 3 - 3 * p * s, '', `(α+β)³−3αβ(α+β)=${paren(s)}³−3×${paren(p)}×${paren(s)}`); },
                    R => { const [p, q] = [nonZero(R, 4), R.int(1, 4)]; return pick(`${complex(p, q)} と ${complex(p, -q)} を解にもつ2次方程式は？`, `${quad(1, -2 * p, p * p + q * q)}=0`, [`${quad(1, 2 * p, p * p + q * q)}=0`, `${quad(1, -2 * p, p * p - q * q)}=0`, `${quad(1, -p, q)}=0`], `和は ${signed(2 * p)}、積は ${p * p}+${q * q}=${p * p + q * q} だよ。`); },
                    R => { const k = R.int(1, 5); return number(`x²−${2 * k}x+m=0 が、異なる2つの虚数解をもつ。m はいくつより大きい？`, k * k, '', `D<0 だから ${4 * k * k}−4m<0。m>${k * k} だよ。`); },
                ],
            },
            {
                id: 'koji', emoji: '🪜', title: '【数II】剰余の定理と高次方程式', goal: '3次方程式を解く', foe: '🪜 コウジノトウ',
                lesson: [
                    { text: '**剰余の定理**\n整式 P(x) を x−a でわった余りは **P(a)**\nわり算しなくても、代入するだけ！\nP(x)=(x−a)Q(x)+R に x=a を入れると、P(a)=R だね。', ask: number('P(x)=x²+3x+1 を x−2 でわった余りは？', 11, '', 'P(2)=4+6+1=11 だよ。') },
                    { text: '**因数定理**\n**P(a)=0 ⇔ P(x) は x−a を因数にもつ**\nx³−7x+6 で x=1 を入れると 1−7+6=0\n→ (x−1) でわり切れる！\n候補は、定数項の約数を試してみよう。' },
                    { text: '**高次方程式の解き方**\n① 代入して 0 になる数 a をさがす\n② (x−a) でわって因数分解\n③ 残りの2次方程式を解く\nx³−7x+6=(x−1)(x²+x−6)=(x−1)(x−2)(x+3)\n→ x=1、2、−3', fig: F => F.plane({ size: 5, yMax: 15, yStep: 5, fns: [x => x ** 3 - 7 * x + 6], marks: [[1, 0, ''], [2, 0, ''], [-3, 0, '']] }) },
                    { text: '**1の3乗根** … x³=1 の解\n(x−1)(x²+x+1)=0\n虚数解の1つを **ω（オメガ）** と書く。\n**ω³=1**　**ω²+ω+1=0**\nこの2つで、ω の計算がとても楽になるよ。', ask: number('ω⁶ は？', 1, '', 'ω⁶=(ω³)²=1²=1 だね。') },
                ],
                questions: [
                    R => { const [a, b, c, k] = [R.int(-4, 4), R.int(-5, 5), R.int(-6, 6), R.pick([1, 2, -1, -2, 3])]; return number(`${polynomial([1, a, b, c])} を ${linear(1, -k)} でわった余りは？`, k ** 3 + a * k * k + b * k + c, '', `x=${signed(k)} を代入するよ。`); },
                    R => { const [p, q, r] = R.shuffle([1, 2, 3, -1, -2, -3]).slice(0, 3); const list = [1, -(p + q + r), p * q + q * r + r * p, -p * q * r]; return pick(`${polynomial(list)}=0 の解は？`, `x=${[p, q, r].sort((a, b) => a - b).map(signed).join('、')}`, [[-p, -q, -r], [p, q, -r], [p, -q, r], [-p, q, r]].map(l => `x=${l.slice().sort((a, b) => a - b).map(signed).join('、')}`), `x=${signed(p)} を代入すると 0。${linear(1, -p)} でわって、残りを因数分解しよう。`); },
                    R => { const [k, a, c] = [R.pick([1, 2, -1]), R.int(-3, 3), R.int(-4, 4)]; const b = -(k ** 3 + a * k * k + c) / k; return number(`${polynomial([1, a, 0, c])}+mx が ${linear(1, -k)} でわり切れるとき、m は？`, b, '', `P(${signed(k)})=0 から、m を求めるよ。`); },
                    R => { const [a, b] = [R.int(1, 6), R.int(1, 6)]; return numbers(`P(x) を x−1 でわると余り ${a + b}、x+1 でわると余り ${b - a}。P(x) を (x−1)(x+1) でわった余り mx+n は？`, [['m=', a, ''], ['、n=', b, '']], `P(1)=m+n=${a + b}、P(−1)=−m+n=${signed(b - a)} を連立しよう。`); },
                    R => { const n = R.int(4, 20); return pick(`x³=1 の虚数解の1つを ω とする。ω${sup(n)} は？`, ['1', 'ω', 'ω²'][n % 3], ['1', 'ω', 'ω²', '−1'], `ω³=1 だから、${n}÷3 の余り ${n % 3} だけ見ればいいね。`); },
                    pick('x³=1 の虚数解の1つを ω とする。ω²+ω は？', '−1', ['1', '0', 'ω'], 'ω²+ω+1=0 だからね。'),
                    R => { const a = R.int(1, 4); return pick(`実数係数の3次方程式が、x=${a} と x=1+2i を解にもつ。もう1つの解は？`, 'x=1−2i', ['x=−1+2i', `x=−${a}`, 'x=2+i'], '実数係数の方程式の虚数解は、共役なペアになるよ。'); },
                ],
            },
            {
                id: 'shomei', emoji: '🤺', title: '【数II】等式・不等式の証明', goal: '相加平均と相乗平均', foe: '🤺 ショウメイナイト',
                lesson: [
                    { text: '**恒等式** … x にどんな数を入れても成り立つ等式。\nax²+bx+c=0 が恒等式 ⇔ a=b=c=0\n両辺の **係数をくらべる** か、**数を代入** して求めるよ。', ask: numbers('a(x+1)+b=3x+5 が恒等式のとき、a と b は？', [['a=', 3, ''], ['、b=', 2, '']], 'x の係数から a=3。定数項 a+b=5 から b=2 だね。') },
                    { text: '**等式 A=B の証明**\n① 一方を変形して、他方にする\n② 両方を変形して、同じ式にする\n③ A−B=0 を示す\n**不等式 A≧B の証明** … **A−B≧0** を示す。\nよく使うのは「**実数の2乗は 0 以上**」。' },
                    { text: '**相加平均と相乗平均**\na>0、b>0 のとき **[a+b/2]≧√{ab}**\n等号は **a=b** のとき。\n（√a−√b)²≧0 から証明できるよ。', lab: { sliders: [{ label: 'a', min: 1, max: 9, value: 2 }], draw: (F, a) => { const b = 10 - a; const h = Math.sqrt(a * b) * 14; return { fig: F.geo(320, 170, '相加平均と相乗平均', { circles: [[[160, 90], 70]], lines: [[[90, 90], [230, 90]], [[90 + a * 14, 90], [90 + a * 14, 90 - h]], [[160, 90], [90 + a * 14, 90 - h]]], labels: [[90 + a * 7, 108, 'a'], [230 - b * 7, 108, 'b']] }), text: `a=${a}、b=${b}\n相加平均（半径） **5**、相乗平均（たての線） **${Math.sqrt(a * b).toFixed(2)}**${a === 5 ? '\n等しくなった！' : ''}` }; } } },
                    { text: '**最小値を求める**\nx>0 のとき x+[9/x] の最小値は？\nx+[9/x]≧2√{x×[9/x]}=2×3=**6**\n等号は x=[9/x]、つまり x=3 のとき。\n等号が成り立つか、必ず確かめよう。'.replace('√{x×[9/x]}', '√9'), ask: number('x>0 のとき、x+[4/x] の最小値は？', 4, '', '2√4=4。等号は x=2 のときだよ。') },
                ],
                questions: [
                    R => { const k = R.int(2, 9); return numbers(`x>0 のとき、x+[${k * k}/x] の最小値と、そのときの x は？`, [['最小値', 2 * k, ''], ['、x=', k, '']], `積が ${k * k} で一定。2√${k * k}=${2 * k} だよ。`); },
                    R => { const [a, k] = R.pick([[2, 2], [4, 3], [9, 2], [3, 2], [2, 3]].map(([p, q]) => [p, q])); const c = a * k * k; return number(`x>0 のとき、${a}x+[${c}/x] の最小値は？`, 2 * a * k, '', `${a}x と ${c}÷x の積は ${a * c}=${a * k}²。2×${a * k} だよ。`); },
                    R => { const [a, b, c] = [R.int(1, 5), nonZero(R, 4), R.int(-6, 6)]; return numbers(`a(${linear(1, -b)})+b=${linear(a, c)} が x についての恒等式のとき、a と b は？`, [['a=', a, ''], ['、b=', c + a * b, '']], `x の係数から a=${a}。定数項は ${signed(-b)}a+b=${signed(c)} だね。`); },
                    R => { const [p, q] = [R.int(1, 4), R.int(1, 4)]; return numbers(`[${linear(p + q, p * 2 + q)}/(x+1)(x+2)]=[a/x+1]+[b/x+2] が恒等式のとき、a と b は？`, [['a=', p, ''], ['、b=', q, '']], `分母をはらうと a(x+2)+b(x+1)。x=−1 と x=−2 を代入すると早いよ。`); },
                    order('不等式 a²+b²≧2ab を証明する順に並べると？', ['左辺−右辺=a²+b²−2ab とおく', '=(a−b)² と変形する', '実数の2乗だから、(a−b)²≧0', 'よって a²+b²≧2ab（等号は a=b のとき）'], '「差をとって、0以上を示す」が基本だよ。'),
                    pick('a>0、b>0 のとき、いつも成り立つのは？', 'a+b≧2√{ab}', ['a+b≦2√{ab}', 'a+b=2√{ab}', 'a+b≧2ab'], '相加平均≧相乗平均を、2倍した形だよ。'),
                    pick('「x<0 のとき x+[1/x]≧2」は正しい？', '正しくない。x が正でないと、使えない', ['正しい', 'x=1 のときだけ正しい', 'x が整数なら正しい'], 'x=−1 なら −2 だね。相加・相乗平均は、正の数にだけ使えるよ。'),
                ],
            },
            {
                id: 'chokusen', emoji: '📏', title: '【数II】点と直線', goal: '図形を、式で調べる', foe: '📏 ザヒョウスナイパー',
                lesson: [
                    { text: '**2点間の距離** … √{(x₂−x₁)²+(y₂−y₁)²}（三平方の定理）\n**内分点** … AB を m:n に内分する点は\n([nx₁+mx₂/m+n], [ny₁+my₂/m+n])\n**外分** は、n を −n に変えるだけ。\n**重心** … 3点の座標の平均', ask: numbers('A(1, 2)、B(7, 5) を 2:1 に内分する点は？', [['x=', 5, ''], ['、y=', 4, '']], 'x=[1+14/3]=5、y=[2+10/3]=4 だよ。') },
                    { text: '**直線の方程式**\n点 (x₁, y₁) を通り、傾き m\n→ **y−y₁=m(x−x₁)**\n2直線の **平行** … 傾きが等しい m₁=m₂\n2直線の **垂直** … 傾きの積が −1\u3000**m₁m₂=−1**', lab: { sliders: [{ label: '傾き', min: -3, max: 3, value: 2 }], draw: (F, m) => ({ fig: F.plane({ size: 6, fns: m === 0 ? [() => 0] : [x => m * x, x => -x / m], segments: m === 0 ? [[[0, -6], [0, 6]]] : [] }), text: m === 0 ? '傾き 0 に垂直な直線は、y 軸に平行（x=k の形）' : `傾き ${signed(m)} に垂直な直線の傾きは **${rat(-1, m)}**` }) } },
                    { text: '**点と直線の距離**\n点 (x₁, y₁) と直線 ax+by+c=0 の距離は\n**[|ax₁+by₁+c|/√{a²+b²}]**\n原点と 3x+4y−10=0 … [|−10|/√{9+16}]=[10/5]=2', ask: number('点 (1, 1) と直線 3x+4y+3=0 の距離は？', 2, '', '[|3+4+3|/5]=[10/5]=2 だよ。') },
                    { text: '**直線について対称な点** を求めるには、2つの条件を使う。\n① 2点を結ぶ直線が、対称の軸に **垂直**\n② 2点の **中点** が、軸の上にある\n「図形の性質 → 式」に翻訳するのが、この単元の考え方だよ。' },
                ],
                questions: [
                    R => { const [[a, b, c], x, y] = [R.pick([[3, 4, 5], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), R.int(-5, 5), R.int(-5, 5)]; return number(`2点 ${point(x, y)}、${point(x + a, y - b)} の距離は？`, c, '', `√{${a}²+${b}²}=√${c * c} だよ。`); },
                    R => { const [m, n] = R.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3]]); const [x, y, u, v] = [R.int(-5, 5), R.int(-5, 5), nonZero(R, 2), nonZero(R, 2)]; const k = m + n; return numbers(`A${point(x, y)}、B${point(x + k * u, y + k * v)} を ${m}:${n} に内分する点は？`, [['x=', x + m * u, ''], ['、y=', y + m * v, '']], `x=(${n}×${paren(x)}+${m}×${paren(x + k * u)})÷${k} だよ。`); },
                    R => { const [x, y, a, b, c, d] = [R.int(-3, 4), R.int(-3, 4), R.int(-4, 4), R.int(1, 5), R.int(1, 5), R.int(-4, 4)]; return numbers(`A${point(x + a, y + b)}、B${point(x + c, y + d)}、C${point(x - a - c, y - b - d)} の重心は？`, [['x=', x, ''], ['、y=', y, '']], '3点の座標をたして、3でわるよ。'); },
                    R => { const [m, x, y] = [nonZero(R, 4), nonZero(R, 4), R.int(-5, 5)]; return pick(`点 ${point(x, y)} を通り、傾き ${signed(m)} の直線は？`, `y=${linear(m, y - m * x)}`, [`y=${linear(m, y + m * x)}`, `y=${linear(m, y)}`, `y=${linear(-m, y + m * x + 1)}`], `y−${paren(y)}=${signed(m)}(x−${paren(x)}) を整理するよ。`); },
                    R => { const [a, b] = R.pick([[2, 1], [3, 1], [1, 2], [3, 2], [2, 3], [4, 3]]); return pick(`直線 y=${rat(a, b) === '1' ? '' : rat(a, b)}x+1 に垂直な直線の傾きは？`, rat(-b, a), [rat(b, a), rat(a, b), rat(-a, b)], '傾きの積が −1 になるように、逆数にして符号を変えるよ。'); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]]); const [x, y, d] = [R.int(-3, 3), R.int(-3, 3), R.int(1, 4)]; const k = d * c - a * x - b * y; return number(`点 ${point(x, y)} と直線 ${poly([[a, 'x'], [b, 'y'], [k, '']])}=0 の距離は？`, d, '', `分子は ${d * c}、分母は √{${a}²+${b}²}=${c} だよ。`); },
                    pick('点 (3, 1) と、直線 y=x について対称な点は？', '(1, 3)', ['(−3, 1)', '(3, −1)', '(−1, −3)'], 'y=x について対称な点は、x 座標と y 座標が入れかわるよ。'),
                ],
            },
            {
                id: 'en', emoji: '⭕', title: '【数II】円の方程式', goal: '円を、1つの式で表す', foe: '⭕ エンバンサークル',
                lesson: [
                    { text: '**円の方程式**\n中心 (a, b)、半径 r の円は\n**(x−a)²+(y−b)²=r²**\n「中心からの距離が r」を、式にしただけだよ。', lab: { sliders: [{ label: '中心のx', min: -2, max: 2, value: 1 }, { label: '中心のy', min: -2, max: 2, value: 1 }, { label: '半径', min: 1, max: 4, value: 3 }], draw: (F, a, b, r) => ({ fig: F.plane({ size: 6, fns: [x => b + Math.sqrt(r * r - (x - a) ** 2), x => b - Math.sqrt(r * r - (x - a) ** 2)], marks: [[a, b, '']] }), text: `${a ? `(${linear(1, -a)})²` : 'x²'}+${b ? `(${linear(1, -b).replace('x', 'y')})²` : 'y²'}=${r * r}` }) } },
                    { text: '**展開された形** は、平方完成で中心と半径を調べる。\nx²+y²−4x+6y+4=0\n(x−2)²+(y+3)²=9\n→ 中心 (2, −3)、半径 3', ask: number('x²+y²+2x−8=0 の円の半径は？', 3, '', '(x+1)²+y²=9 だね。') },
                    { text: '**円と直線の位置関係**\n中心から直線までの距離 d と、半径 r をくらべる。\n**d<r** … 2点で交わる\n**d=r** … 接する\n**d>r** … 共有点がない\n（連立して、判別式を使ってもいいよ）', lab: { sliders: [{ label: '直線の高さ', min: 0, max: 5, value: 1 }], draw: (F, d) => ({ fig: F.plane({ size: 6, fns: [x => Math.sqrt(9 - x * x), x => -Math.sqrt(9 - x * x), () => d] }), text: `半径 3、距離 ${d} → **${d < 3 ? '2点で交わる' : d === 3 ? '接する' : '共有点がない'}**` }) } },
                    { text: '**円の接線**\n円 x²+y²=r² の上の点 (x₁, y₁) での接線は\n**x₁x+y₁y=r²**\nx²+y²=25 の点 (3, 4) … 3x+4y=25\n接線は、接点を通る半径に垂直だよ。' },
                ],
                questions: [
                    R => { const [a, b, r] = [nonZero(R, 5), nonZero(R, 5), R.int(2, 6)]; const part = (n, letter) => `(${linear(1, -n).replace('x', letter)})²`; return numbers(`円 ${part(a, 'x')}+${part(b, 'y')}=${r * r} の中心と半径は？`, [['中心(', a, ', '], ['', b, ')'], ['、半径', r, '']], 'かっこの中が 0 になる値が、中心の座標だよ。'); },
                    R => { const [a, b, r] = [nonZero(R, 4), nonZero(R, 4), R.int(1, 5)]; return numbers(`円 ${poly([[1, 'x²'], [1, 'y²'], [-2 * a, 'x'], [-2 * b, 'y'], [a * a + b * b - r * r, '']])}=0 の中心と半径は？`, [['中心(', a, ', '], ['', b, ')'], ['、半径', r, '']], 'x と y を、それぞれ平方完成しよう。'); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13]]); const [d, r] = [R.int(1, 5), R.int(1, 5)]; return pick(`円 x²+y²=${r * r} と直線 ${a}x+${b}y=${c * d} の位置関係は？`, d < r ? '2点で交わる' : d === r ? '接する' : '共有点がない', ['2点で交わる', '接する', '共有点がない'], `中心からの距離は [${c * d}/${c}]=${d}。半径 ${r} とくらべるよ。`); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]]); const [s, t] = [R.pick([1, -1]), R.pick([1, -1])]; return pick(`円 x²+y²=${c * c} の上の点 ${point(s * a, t * b)} での接線は？`, `${poly([[s * a, 'x'], [t * b, 'y']])}=${c * c}`, [`${poly([[s * b, 'x'], [t * a, 'y']])}=${c * c}`, `${poly([[s * a, 'x'], [t * b, 'y']])}=${c}`, `${poly([[s * a, 'x'], [-t * b, 'y']])}=${c * c}`], 'x₁x+y₁y=r² にあてはめるよ。'); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]]); return number(`半径 ${c} の円の中心から、直線までの距離が ${a}。直線が円によって切り取られる線分の長さは？`, 2 * b, '', `半分の長さは √{${c}²−${a}²}=${b}。2倍するよ。`); },
                    R => { const [x, y, h] = [R.int(-4, 4), R.int(-4, 4), R.pick([3, 4])]; const w = 7 - h; return numbers(`2点 ${point(x - h, y - w)}、${point(x + h, y + w)} を直径の両はしとする円の、中心と半径は？`, [['中心(', x, ', '], ['', y, ')'], ['、半径', 5, '']], `中心は、2点の中点。半径は √{${h}²+${w}²}=5 だよ。`); },
                    pick('x²+y²+2x+4y+k=0 が円を表すための、k の条件は？', 'k<5', ['k>5', 'k<0', 'k=5'], '(x+1)²+(y+2)²=5−k。右辺が正でないと、円にならないね。'),
                ],
            },
            {
                id: 'ryoiki', emoji: '🗺️', title: '【数II】軌跡と領域', goal: '条件に合う場所をぬりつぶす', foe: '🗺️ テリトリータイガー',
                lesson: [
                    { text: '**軌跡** … ある条件を満たしながら動く点が、えがく図形。\n求め方\n① 動く点を **(x, y)** とおく\n② 条件を、x と y の式にする\n③ どんな図形か読み取る\n2点 A、B から等しい距離 → 線分 AB の **垂直二等分線**' },
                    { text: '**領域** … 不等式を満たす点の集まり。\ny>x+1 … 直線の **上側**\ny<x+1 … 直線の **下側**\nx²+y²<9 … 円の **内部**\nx²+y²>9 … 円の **外部**\n≧ や ≦ なら、境界線をふくむよ。', ask: pick('点 (0, 0) は、y>2x−1 の領域に入る？', '入る', ['入らない', '境界線の上'], '0>−1 で成り立つね。迷ったら、点を代入して確かめよう。') },
                    { text: '**線形計画法** … 領域の中で、x+y などの最大・最小を求める。\nx≧0、y≧0、x+2y≦8、2x+y≦10 で **x+y** が最大になるのは？\nx+y=k とおいて、直線を動かしてみよう。', lab: { sliders: [{ label: 'k', min: 0, max: 9, value: 2 }], draw: (F, k) => ({ fig: F.plane({ size: 8, step: 2, area: [[0, 0], [5, 0], [4, 2], [0, 4]], fns: [x => k - x], marks: [[4, 2, '(4,2)']] }), text: k < 6 ? '領域を通っている。もっと大きくできそう。' : k === 6 ? '**ちょうど角 (4, 2) を通る。最大値は 6！**' : '領域からはなれてしまった。' }) } },
                    { text: '**使い方の例**\n製品Aと製品Bを、限られた材料と時間で作るとき、利益がいちばん大きくなる組み合わせは？\n条件を不等式にして、領域をかくと、答えは **角の点** で見つかる。\n工場の計画や、荷物の配送でも使われる考え方だよ。' },
                ],
                questions: [
                    R => { const [m, n, x, y] = [nonZero(R, 3), R.int(-3, 3), R.int(-3, 3), R.int(-6, 6)]; const v = m * x + n; return pick(`点 ${point(x, y)} は、直線 y=${linear(m, n)} のどこにある？`, y > v ? '上側' : y < v ? '下側' : '直線の上（通る）', ['上側', '下側', '直線の上（通る）'], `x=${signed(x)} のとき、直線の y は ${signed(v)}。点の y は ${signed(y)} だね。`); },
                    R => { const [x, y, r] = [R.int(-4, 4), R.int(-4, 4), R.int(2, 5)]; const d = x * x + y * y; return pick(`点 ${point(x, y)} は、円 x²+y²=${r * r} のどこにある？`, d < r * r ? '内部' : d > r * r ? '外部' : '円周の上', ['内部', '外部', '円周の上'], `${paren(x)}²+${paren(y)}²=${d} と ${r * r} をくらべるよ。`); },
                    pick('色の付いた領域（境界線をふくむ）を表すのは？', 'y≧0 かつ y≦−x+4 かつ x≧0', ['y≦0 かつ y≦−x+4', 'y≧−x+4 かつ x≧0', 'y≧0 かつ y≧−x+4'], '第1象限の中で、直線の下側だね。', F => F.plane({ size: 6, area: [[0, 0], [4, 0], [0, 4]], fns: [x => 4 - x] })),
                    R => { const [a, b] = R.pick([[2, 1], [1, 1], [3, 1], [1, 2], [1, 3], [3, 2]]); const values = [[0, 0], [5, 0], [4, 2], [0, 4]].map(([x, y]) => a * x + b * y); return number(`x≧0、y≧0、x+2y≦8、2x+y≦10 のとき、${poly([[a, 'x'], [b, 'y']])} の最大値は？`, Math.max(...values), '', `領域の角は (0,0)、(5,0)、(4,2)、(0,4)。それぞれの値は ${values.join('、')} だよ。`, F => F.plane({ size: 8, step: 2, area: [[0, 0], [5, 0], [4, 2], [0, 4]], fns: [x => (8 - x) / 2, x => 10 - 2 * x] })); },
                    quiz([['2点A、Bから等しい距離にある点', '線分ABの垂直二等分線'], ['定点Oから、一定の距離にある点', 'Oを中心とする円'], ['角の2辺から等しい距離にある、角の内部の点', '角の二等分線']], c => `「${c}」の軌跡は？`),
                    R => { const [x, y] = [R.int(1, 4) * 2, R.int(1, 3) * 2]; const same = gcd(x, y); return pick(`2点 (0, 0)、(${x}, ${y}) から等しい距離にある点の軌跡は？`, `${poly([[x / same, 'x'], [y / same, 'y']])}=${(x * x + y * y) / 2 / same}`, [`${poly([[y / same, 'x'], [-x / same, 'y']])}=0`, `${poly([[x / same, 'x'], [y / same, 'y']])}=0`, `x²+y²=${x * x + y * y}`], `x²+y²=(x−${x})²+(y−${y})² を整理すると、x² と y² が消えて直線になるよ。`); },
                    pick('A(−3, 0)、B(3, 0) からの距離の比が 2:1 である点 P の軌跡は？', '円', ['直線', '放物線', '1点だけ'], '計算すると (x−5)²+y²=16。「アポロニウスの円」とよばれるよ。'),
                ],
            },
            {
                id: 'kodo', emoji: '🎡', title: '【数II】弧度法と三角関数のグラフ', goal: '角度を、長さで測る', foe: '🎡 カンランシャヌシ',
                lesson: [
                    { text: '**弧度法** … 角の大きさを「半径1の円の、弧の長さ」で表す。\n**180°=π（ラジアン）**\n60°=[π/3]、90°=[π/2]、360°=2π\n半径 r、中心角 θ のおうぎ形\n弧の長さ **l=rθ**　面積 **S=[1/2]r²θ**', ask: pick('45° を弧度法で表すと？', '[π/4]', ['[π/2]', '[π/6]', '[π/3]'], '180° の4分の1だね。') },
                    { text: '**単位円** … 半径1の円。\n角 θ の点の座標が **(cosθ, sinθ)**\n**tanθ=[sinθ/cosθ]**\n負の角や、360°をこえる角も考えられるよ。', lab: { sliders: [{ label: 'θ', min: 0, max: 360, step: 30, value: 30, unit: '度' }], draw: (F, d) => { const t = (d * Math.PI) / 180; const [x, y] = [150 + 80 * Math.cos(t), 110 - 80 * Math.sin(t)]; return { fig: F.geo(300, 220, '単位円', { circles: [[[150, 110], 80]], lines: [[[40, 110], [260, 110]], [[150, 10], [150, 210]], [[150, 110], [x, y]]], dashes: [[[x, y], [x, 110]]], dots: [[x, y]] }), text: `θ=${radian(d)}\ncosθ=**${exact('cos', d)}**、sinθ=**${exact('sin', d)}**` }; } } },
                    { text: '**グラフ**（周期は 2π）\n観覧車の高さのように、くり返す。', lab: { sliders: [{ label: 'θ', min: 0, max: 360, step: 15, value: 0, unit: '度' }], draw: (F, d) => ({ fig: wave(F, [Math.sin, Math.cos], 1, d), text: '青が y=sinθ、赤が y=cosθ。\n左右にずらすと、ぴったり重なる形だね。' }) } },
                    { text: '**グラフの変化**\ny=**A**sin(**B**θ)\n**A** … 上下のはば（振幅）が A 倍\n**B** … 周期が **[1/B]** 倍（[2π/B]）\ny=sin(θ−p) … 右へ p 動かす', lab: { sliders: [{ label: 'A', min: 1, max: 3, value: 1 }, { label: 'B', min: 1, max: 4, value: 1 }], draw: (F, a, b) => ({ fig: wave(F, [t => a * Math.sin(b * t)], 3), text: `y=${a === 1 ? '' : a}sin${b === 1 ? '' : b}θ\n最大値 ${a}、周期 **${radian(360 / b)}**` }) } },
                ],
                questions: [
                    R => { const d = R.pick([30, 45, 60, 90, 120, 135, 150, 210, 240, 270, 300]); return pick(`${d}° を弧度法で表すと？`, radian(d), [radian(d + 30), radian(180 - d === d ? 60 : Math.abs(180 - d) || 45), radian(d + 60), radian(d * 2)], `[${d}/180]×π だよ。`); },
                    R => { const d = R.pick([30, 45, 60, 120, 135, 150, 210, 225, 270, 330]); return number(`${radian(d)} は何度？`, d, '度', 'π を 180° に置きかえるよ。'); },
                    ...[0, 1].map(() => R => { const [name, d] = [R.pick(['sin', 'cos']), R.pick([120, 135, 150, 210, 225, 240, 300, 315, 330])]; const answer = exact(name, d); return pick(`${name}${radian(d)} の値は？`, answer, R.shuffle(TRIG_VALUES), `単位円で ${d}° の点の${name === 'sin' ? 'y' : 'x'}座標だよ。`); }),
                    R => { const [r, d] = [R.pick([2, 3, 4, 6, 12]), R.pick([60, 90, 120, 30])]; const top = r * d; return pick(`半径 ${r}、中心角 ${radian(d)} のおうぎ形の、弧の長さは？`, radian(top), [radian(top * 2), radian((r * r * d) / 2), radian(top / 2)], `l=rθ=${r}×${radian(d)} だよ。`); },
                    R => { const b = R.pick([2, 3, 4]); const a = R.int(2, 5); return pick(`y=${a}sin${b}θ の周期は？`, radian(360 / b), [radian(360 * b), radian(360), radian(180 / b), `${a}π`], `周期は 2π÷${b}。${a} は、上下のはばだよ。`); },
                    R => { const [a, b, c] = [R.int(2, 5), R.int(1, 3), R.int(-4, 4)]; return numbers(`y=${a}cos${b === 1 ? '' : b}θ${c < 0 ? '−' : '+'}${Math.abs(c)} の最大値と最小値は？`, [['最大値', a + c, ''], ['、最小値', c - a, '']], `cos は −1 から 1。${a}倍して ${signed(c)} をたすよ。`); },
                    R => { const [name, k, list] = R.pick([['sin', '[1/2]', [30, 150]], ['cos', '[1/2]', [60, 300]], ['sin', '−[1/2]', [210, 330]], ['cos', '−[1/2]', [120, 240]], ['sin', '[√3/2]', [60, 120]], ['cos', '[1/√2]', [45, 315]]]); return pick(`0≦θ<2π のとき、${name}θ=${k} の解は？`, `θ=${list.map(radian).join('、')}`, [`θ=${radian(list[0])}`, `θ=${[30, 150, 60, 300].filter(d => !list.includes(d)).slice(0, 2).map(radian).join('、')}`, `θ=${[210, 330, 120, 240].filter(d => !list.includes(d)).slice(0, 2).map(radian).join('、')}`], '単位円で、2か所あるよ。'); },
                ],
            },
            {
                id: 'kaho', emoji: '➕', title: '【数II】加法定理', goal: '75°の sin を求めよう', foe: '➕ サイタコスモス',
                lesson: [
                    { text: '**加法定理**\nsin(α+β)=sinα cosβ+cosα sinβ\ncos(α+β)=cosα cosβ−sinα sinβ\nsin(α−β)=sinα cosβ−cosα sinβ\ncos(α−β)=cosα cosβ+sinα sinβ\nsin(α+β) は「**咲いたコスモス、コスモス咲いた**」で覚えられるよ。' },
                    { text: '**使ってみよう**\nsin75°=sin(45°+30°)\n=sin45°cos30°+cos45°sin30°\n=[√2/2]×[√3/2]+[√2/2]×[1/2]=**[√6+√2/4]**', ask: pick('cos75° は、何と何の和で考える？', '45°+30°', ['50°+25°', '70°+5°', '60°+20°'], '値の分かる角度どうしの和にするんだ。60°+15° では、15° の値が分からないね。') },
                    { text: '**tan の加法定理**\ntan(α+β)=[tanα+tanβ/1−tanα tanβ]\n2直線のなす角を、傾きから求められるよ。' },
                    { text: '**2倍角の公式**（β=α とおくだけ）\nsin2α=**2sinα cosα**\ncos2α=cos²α−sin²α\n=**2cos²α−1**=**1−2sin²α**\n**半角** … sin²[α/2]=[1−cosα/2]、cos²[α/2]=[1+cosα/2]', ask: pick('sin2α を表すのは？', '2sinα cosα', ['2sinα', 'sin²α', 'sinα+cosα'], '2sinα とは違うよ。α=30° で確かめてみよう。') },
                ],
                questions: [
                    quiz([['sin75°', '[√6+√2/4]'], ['cos75°', '[√6−√2/4]'], ['sin15°', '[√6−√2/4]'], ['cos15°', '[√6+√2/4]'], ['sin105°', '[√6+√2/4]'], ['cos105°', '[√2−√6/4]']].map(([q, a]) => [q, a, '45° と、30° や 60° の和や差で考えるよ。']), c => `${c} の値は？`),
                    quiz([['sin(α+β)', 'sinα cosβ+cosα sinβ'], ['sin(α−β)', 'sinα cosβ−cosα sinβ'], ['cos(α+β)', 'cosα cosβ−sinα sinβ'], ['cos(α−β)', 'cosα cosβ+sinα sinβ']], c => `${c} と等しいのは？`),
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]); return ratio(`α が第1象限の角で sinα=[${a}/${c}] のとき、sin2α は？`, [2 * a * b, c * c], [[2 * a, c], [a * b, c * c], [2 * a * a, c * c]], `cosα=[${b}/${c}]。2sinα cosα だよ。`); },
                    R => { const [a, c] = R.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]); const useSin = R.pick([true, false]); return ratio(`${useSin ? 'sin' : 'cos'}α=[${a}/${c}] のとき、cos2α は？`, useSin ? [c * c - 2 * a * a, c * c] : [2 * a * a - c * c, c * c], [useSin ? [2 * a * a - c * c, c * c] : [c * c - 2 * a * a, c * c], [2 * a, c], [a * a, c * c]], useSin ? '1−2sin²α を使うよ。' : '2cos²α−1 を使うよ。'); },
                    R => { const [a, b, c, p, q, r] = R.pick([[3, 4, 5, 5, 12, 13], [4, 3, 5, 5, 12, 13], [3, 4, 5, 12, 5, 13], [3, 4, 5, 8, 15, 17]]); return ratio(`α、β が第1象限の角で、sinα=[${a}/${c}]、sinβ=[${p}/${r}] のとき、sin(α+β) は？`, [a * q + b * p, c * r], [[a * q - b * p, c * r], [a * r + p * c, c * r], [b * q - a * p, c * r]], `cosα=[${b}/${c}]、cosβ=[${q}/${r}] だよ。`); },
                    R => { const [a, b] = R.pick([[2, 3], [1, 2], [1, 3], [2, 4], [3, 4]]); return ratio(`tanα=${a}、tanβ=${b} のとき、tan(α+β) は？`, [a + b, 1 - a * b], [[a + b, 1 + a * b], [a + b, 1], [a * b, a + b]], `[${a}+${b}/1−${a}×${b}] だよ。`); },
                    pick('0≦θ<2π で sin2θ=sinθ を解くとき、最初にすることは？', '2sinθcosθ−sinθ=0 として、sinθ でくくる', ['両辺を sinθ でわって、cosθ=[1/2] だけを答える', '2θ=θ とする', '両辺を2乗する'], 'sinθ=0 の場合もあるから、わってはいけないよ。'),
                ],
            },
            {
                id: 'gosei', emoji: '🎼', title: '【数II】三角関数の合成', goal: '2つの波が、1つの波に', foe: '🎼 ハモルンウェーブ',
                lesson: [
                    { text: '**合成**\na sinθ+b cosθ=**√{a²+b²} sin(θ+α)**\nα は、点 (a, b) が x 軸の正の向きとなす角。\n同じ周期の波をたすと、やっぱり1つの波になるんだ。' },
                    { text: '確かめよう。y=sinθ+b cosθ のグラフ', lab: { sliders: [{ label: 'b', min: 0, max: 3, step: 0.5, value: 1 }], draw: (F, b) => ({ fig: wave(F, [t => Math.sin(t) + b * Math.cos(t), Math.sin], 4), text: `最大値は √{1+${round(b * b)}}=約 **${Math.sqrt(1 + b * b).toFixed(2)}**\n（赤は y=sinθ）` }) } },
                    { text: '**例** sinθ+√3cosθ\n√{1²+(√3)²}=2、点 (1, √3) の角は [π/3]\n→ **2sin(θ+[π/3])**\n加法定理で展開すると、もとにもどるよ。'.replace('√{1²+(√3)²}', '√{1+3}'), ask: number('3sinθ+4cosθ の最大値は？', 5, '', '√{9+16}=5 だよ。') },
                    { text: '**使い道** … 最大・最小や、方程式を解くとき。\nsinθ+cosθ=1（0≦θ<2π）\n√2sin(θ+[π/4])=1\nsin(θ+[π/4])=[1/√2]\nθ+[π/4]=[π/4]、[3π/4]\n→ θ=0、[π/2]' },
                ],
                questions: [
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [15, 8, 17]]); return numbers(`y=${a}sinθ+${b}cosθ の最大値と最小値は？`, [['最大値', c, ''], ['、最小値', -c, '']], `√{${a}²+${b}²}=${c}。sin は −1 から 1 だよ。`); },
                    quiz([['sinθ+√3cosθ', '2sin(θ+[π/3])'], ['√3sinθ+cosθ', '2sin(θ+[π/6])'], ['sinθ+cosθ', '√2sin(θ+[π/4])'], ['sinθ−cosθ', '√2sin(θ−[π/4])'], ['√3sinθ−cosθ', '2sin(θ−[π/6])']], c => `${c} を合成すると？`),
                    quiz([['2sin(θ+[π/6])', '√3sinθ+cosθ'], ['2sin(θ+[π/3])', 'sinθ+√3cosθ'], ['√2sin(θ+[π/4])', 'sinθ+cosθ']], c => `${c} を展開すると？`),
                    R => { const [a, b, c, k] = [3, 4, 5, R.int(1, 6)]; return number(`y=${a}sinθ+${b}cosθ+${k} の最大値は？`, c + k, '', `合成すると、振幅は ${c}。それに ${k} をたすよ。`); },
                    pick('y=sinθ+cosθ の周期は？', '2π', ['π', '4π', '√2π'], '合成しても、θ の係数は 1 のままだね。'),
                    order('sinθ+√3cosθ=1（0≦θ<2π）を解く順に並べると？', ['左辺を合成して 2sin(θ+[π/3])=1', 'sin(θ+[π/3])=[1/2]', 'θ+[π/3]=[5π/6]、[13π/6]', 'θ=[π/2]、[11π/6]'], 'θ+[π/3] の範囲は [π/3] 以上 [7π/3] 未満。範囲に気をつけよう。'),
                    pick('音が同じ高さの2つの波を重ねると？', '同じ高さの、1つの波になる', ['高さが2倍になる', '必ず音が消える', '2つの音に分かれて聞こえる'], '周期が同じ波の和は、合成で1つの波になる。大きさは、ずれ方で変わるよ。'),
                ],
            },
            {
                id: 'shisu', emoji: '🚀', title: '【数II】指数関数', goal: '倍々で増える、おそろしさ', foe: '🚀 バイバイロケット',
                lesson: [
                    { text: '**指数の拡張**（a>0）\na⁰=1　a⁻ⁿ=[1/aⁿ]\na^{1/n}=ⁿ√a（n 乗すると a になる数）\na^{m/n}=ⁿ√aᵐ\n8^{2/3}=(³√8)²=2²=**4**', ask: pick('2⁻³ は？', '[1/8]', ['−8', '−6', '[1/6]'], '2³=8 の逆数だよ。負の数にはならない！') },
                    { text: '**指数法則** は、そのまま使える。\naᵐ×aⁿ=aᵐ⁺ⁿ　aᵐ÷aⁿ=aᵐ⁻ⁿ\n(aᵐ)ⁿ=aᵐⁿ　(ab)ⁿ=aⁿbⁿ\n√2×⁴√2=2^{1/2}×2^{1/4}=2^{3/4}', ask: pick('4^{1/2}×8^{1/3} は？', '4', ['32', '2', '12'], '√4×³√8=2×2 だね。') },
                    { text: '**指数関数 y=aˣ** のグラフ\n・必ず点 **(0, 1)** を通る\n・y は、いつも正\n・**a>1 なら増加**、**0<a<1 なら減少**', lab: { sliders: [{ label: 'a', min: 0.25, max: 3, step: 0.25, value: 2 }], draw: (F, a) => ({ fig: F.plane({ size: 5, yMax: 10, yStep: 2, fns: [x => a ** x], marks: [[0, 1, '']] }), text: `y=${a}ˣ … ${a > 1 ? '**増加**' : a < 1 ? '**減少**' : 'a=1 だと、ずっと 1 の直線。指数関数とはよばないよ。'}` }) } },
                    { text: '0.1mmの紙を折っていくと…', lab: { sliders: [{ label: '折る回数', min: 0, max: 42, value: 0, unit: '回' }], draw: (F, n) => { const m = 0.0001 * 2 ** n; const size = m < 1 ? `${round(m * 1000)}mm` : m < 1000 ? `${Math.round(m)}m` : `約${Math.round(m / 1000).toLocaleString('en')}km`; return { fig: F.table([['折った回数', '厚さ'], [`${n}回`, size]]), text: n >= 42 ? '月までの距離（約38万km）をこえた！' : n >= 26 ? '富士山より高い！' : n >= 10 ? '10回で約10cm。2¹⁰=1024倍だよ。' : '2ⁿ 倍になっていく。' }; } } },
                ],
                questions: [
                    R => { const [a, n] = [R.int(2, 5), R.int(1, 3)]; return pick(`${a}${sup(`−${n}`)} は？`, `[1/${a ** n}]`, [`−${a ** n}`, `−[1/${a ** n}]`, `${a ** n}`], `${a}${sup(n)} の逆数だよ。`); },
                    R => { const [b, n, m] = R.pick([[2, 3, 2], [2, 4, 3], [3, 3, 2], [2, 5, 2], [2, 5, 3], [5, 3, 2], [3, 2, 3], [2, 2, 3], [10, 2, 3]]); return number(`${b ** n}${sup(`${m}/${n}`)} は？`, b ** m, '', `${b ** n}=${b}${sup(n)} だから、${b}${sup(m)} になるよ。`); },
                    R => { const [a, m, n] = [R.pick([2, 3, 5]), R.int(4, 9), R.int(-3, -1)]; const all = m + n; return pick(`${a}${sup(m)}×${a}${sup(signed(n))} は？`, `${a}${sup(all)}`, [`${a}${sup(signed(m * n))}`, `${a * a}${sup(all)}`, `${a}${sup(m - n)}`], `指数は、たし算。${m}+(${signed(n)})=${all}`); },
                    R => { const [a, n] = R.pick([[2, 3], [2, 5], [3, 2], [3, 4], [2, 6], [5, 2], [2, 4]]); const k = R.int(-2, 3); return number(`${a}${sup(linear(1, -k))}=${a ** n} を解くと、x は？`, n + k, '', `${a ** n}=${a}${sup(n)} だから、${linear(1, -k)}=${n} だよ。`); },
                    R => { const n = R.int(2, 5); return number(`4ˣ−${2 ** n + 1}·2ˣ+${2 ** n}=0 の解のうち、大きいほうの x は？`, n, '', `2ˣ=t とおくと t²−${2 ** n + 1}t+${2 ** n}=0。t=1、${2 ** n} だから x=0、${n}`); },
                    pick('3つの数 2^{1/2}、2⁻¹、2⁰ を、小さい順に並べると？', '2⁻¹<2⁰<2^{1/2}', ['2⁰<2⁻¹<2^{1/2}', '2^{1/2}<2⁰<2⁻¹', '2⁻¹<2^{1/2}<2⁰'], '底が1より大きいから、指数の大小と同じ順だよ。'),
                    pick('(0.5)ˣ<(0.5)³ の解は？', 'x>3', ['x<3', 'x>−3', 'x<0.5'], '底が1より小さいと、不等号の向きが逆になるよ。'),
                    R => { const n = R.int(3, 8); return number(`1時間ごとに2倍に増える細菌がいる。${n}時間後には、はじめの何倍？`, 2 ** n, '倍', `2${sup(n)} だよ。`); },
                ],
            },
            {
                id: 'taisu', emoji: '🔭', title: '【数II】対数関数', goal: '「何乗？」に答える記号', foe: '🔭 ログハウスマン',
                lesson: [
                    { text: '**対数** … 「a を何乗したら M になる？」の答え。\n**aᵖ=M ⇔ p=logₐM**\n2³=8 だから **log₂8=3**\na を **底**、M を **真数** という。真数は必ず正だよ。', ask: number('log₃9 は？', 2, '', '3を2乗すると9だね。') },
                    { text: '**対数の性質**\nlogₐMN=logₐM+logₐN\nlogₐ[M/N]=logₐM−logₐN\nlogₐMᵏ=k logₐM\n**かけ算がたし算に変わる！** 昔の天文学者は、これで計算をとても楽にしたんだ。', ask: number('log₆2+log₆3 は？', 1, '', 'log₆(2×3)=log₆6=1 だよ。') },
                    { text: '**底の変換公式**\nlogₐb=[log꜀b/log꜀a]\nlog₄8=[log₂8/log₂4]=[3/2]\n底をそろえると、計算できるようになるよ。' },
                    { text: '**対数関数 y=logₐx** のグラフ\n・必ず点 **(1, 0)** を通る\n・y=aˣ と、直線 **y=x について対称**\n・a>1 なら増加、0<a<1 なら減少', fig: F => F.plane({ size: 6, fns: [x => 2 ** x, x => (x > 0 ? Math.log2(x) : NaN)], segments: [[[-6, -6], [6, 6]]], marks: [[0, 1, ''], [1, 0, '']] }) },
                ],
                questions: [
                    R => { const [a, n] = R.pick([[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 2], [10, 3]]); const minus = R.pick([false, false, true]); return number(`log_{${a}}${minus ? `[1/${a ** n}]` : a ** n} は？`, minus ? -n : n, '', `${a}${sup(minus ? `−${n}` : n)}=${minus ? `[1/${a ** n}]` : a ** n} だからね。`); },
                    R => { const [a, p, q, n] = R.pick([[6, 4, 9, 2], [6, 12, 3, 2], [10, 4, 25, 2], [10, 20, 5, 2], [12, 3, 4, 1], [15, 3, 5, 1], [10, 8, 125, 3]]); return number(`log_{${a}}${p}+log_{${a}}${q} は？`, n, '', `真数をかけると ${p * q}=${a}${sup(n)} だよ。`); },
                    R => { const [a, p, q, n] = R.pick([[2, 24, 3, 3], [2, 20, 5, 2], [3, 54, 2, 3], [3, 45, 5, 2], [5, 50, 2, 2], [2, 48, 3, 4], [10, 700, 7, 2]]); return number(`log_{${a}}${p}−log_{${a}}${q} は？`, n, '', `真数をわると ${p / q}=${a}${sup(n)} だよ。`); },
                    R => { const [b, p, q] = R.pick([[2, 2, 3], [2, 3, 2], [2, 3, 4], [3, 2, 3], [2, 2, 5], [2, 4, 3], [5, 2, 3]]); return ratio(`log_{${b ** p}}${b ** q} は？`, [q, p], [[p, q], [q - p + 3, 1], [p * q, 1]], `底を ${b} にそろえると [${q}/${p}] だよ。`); },
                    R => { const [a, n, k] = [R.pick([2, 3]), R.int(1, 3), R.int(-3, 4)]; return number(`log_{${a}}(${linear(1, -k)})=${n} を解くと、x は？`, a ** n + k, '', `${linear(1, -k)}=${a}${sup(n)}=${a ** n} だよ。真数が正になることも確かめよう。`); },
                    pick('log₂x+log₂(x−2)=3 の解は？', 'x=4', ['x=4、−2', 'x=5', 'x=−2'], 'x(x−2)=8 から x=4、−2。真数条件 x>2 だから、x=4 だけだよ。'),
                    pick('log₀.₅ 3 と log₀.₅ 5 の大小は？', 'log₀.₅ 3 のほうが大きい', ['log₀.₅ 5 のほうが大きい', '等しい', 'くらべられない'], '底が1より小さいと、真数が大きいほど小さくなるよ。'),
                    pick('logₐ1（a>0、a≠1）の値は？', '0', ['1', 'a', '決まらない'], 'a⁰=1 だからね。'),
                ],
            },
            {
                id: 'joyo', emoji: '🌋', title: '【数II】常用対数', goal: '2¹⁰⁰ は、何けた？', foe: '🌋 マグニチュード竜',
                lesson: [
                    { text: '**常用対数** … 底が 10 の対数 log₁₀M\n10ⁿ は、0 が n 個で **n+1 けた**。\nだから **n≦log₁₀M<n+1 なら、M は n+1 けたの整数** だよ。\nlog₁₀2=0.3010、log₁₀3=0.4771 をよく使う。' },
                    { text: '**2¹⁰⁰ は何けた？**\nlog₁₀2¹⁰⁰=100×log₁₀2\n=100×0.3010=30.10\n10³⁰<2¹⁰⁰<10³¹\n→ **31けた**！\n大きすぎる数も、けた数なら分かるね。', lab: { sliders: [{ label: '指数', min: 10, max: 200, step: 10, value: 10 }], draw: (F, n) => ({ fig: F.table([['', '値'], [`log₁₀2${sup(n)}`, (n * 0.301).toFixed(2)], ['けた数', `${Math.floor(n * Math.log10(2)) + 1}けた`]]), text: `2${sup(n)} は **${Math.floor(n * Math.log10(2)) + 1}けた** の数` }) } },
                    { text: '**身の回りの対数** … 人の感覚やけたの大きいものに合う。\n**pH** … 1 減ると、水素イオンの濃さが10倍\n**マグニチュード** … 2 増えると、エネルギーが1000倍\n**デシベル** … 20 増えると、音の圧力が10倍\n**星の等級** … 5等級の差で、明るさが100倍', ask: number('pH 7 の水と、pH 4 の液。水素イオンの濃さは何倍？', 1000, '倍', '3 減ったから、10³ 倍だね。') },
                    { text: '**増え方の計算**\n年 3% の割合で増えると、何年で2倍？\n1.03ⁿ≧2 → n log₁₀1.03≧log₁₀2\nn≧0.3010÷0.0128=23.5…\n→ **24年後**\n「72÷パーセント」で、およその年数が分かる（72の法則）。72÷3=24！' },
                ],
                questions: [
                    R => { const n = R.pick([20, 30, 40, 50, 60, 70, 80]); return number(`2${sup(n)} は何けたの整数？（log₁₀2=0.3010）`, Math.floor(n * 0.301) + 1, 'けた', `${n}×0.3010=${round(n * 0.301)}。整数部分に 1 をたすよ。`); },
                    R => { const n = R.pick([10, 20, 30, 40, 50]); return number(`3${sup(n)} は何けたの整数？（log₁₀3=0.4771）`, Math.floor(n * 0.4771) + 1, 'けた', `${n}×0.4771=${round(n * 0.4771)}。整数部分に 1 をたすよ。`); },
                    quiz([['log₁₀6', '0.7781', 'log₁₀2+log₁₀3 だよ。'], ['log₁₀5', '0.6990', 'log₁₀10−log₁₀2=1−0.3010 だよ。'], ['log₁₀4', '0.6020', '2log₁₀2 だよ。'], ['log₁₀9', '0.9542', '2log₁₀3 だよ。'], ['log₁₀8', '0.9030', '3log₁₀2 だよ。']], c => `log₁₀2=0.3010、log₁₀3=0.4771 のとき、${c} は？`),
                    R => { const n = R.int(1, 3); return number(`マグニチュードが ${2 * n} 大きい地震のエネルギーは、何倍？`, 1000 ** n, '倍', '2 増えるごとに 1000 倍だよ。'); },
                    R => { const n = R.int(1, 4); return number(`${n * 5}等級の差がある2つの星。明るさは何倍ちがう？`, 100 ** n, '倍', '5等級の差で、ちょうど100倍だよ。'); },
                    R => { const p = R.pick([1, 2, 3, 4, 6, 8, 9]); return number(`年 ${p}% の割合で増える貯金が、およそ2倍になるのは何年後？（72の法則で）`, 72 / p, '年', `72÷${p} だよ。`); },
                    pick('(1/2)¹⁰⁰ を小数で表すと、小数第何位に初めて0でない数字が現れる？（log₁₀2=0.3010）'.replace('1/2', '0.5'), '小数第31位', ['小数第30位', '小数第100位', '小数第50位'], 'log₁₀0.5¹⁰⁰=−30.10。10⁻³¹<0.5¹⁰⁰<10⁻³⁰ だからだよ。'),
                    pick('はば広い大きさの数を1つのグラフに表すとき、対数目盛を使う利点は？', '小さい数も大きい数も、同じ図の中で見分けられる', ['すべての数が同じ大きさになる', '負の数も表せる', '計算が必要なくなる'], '目盛りが1つ進むごとに、10倍になるよ。'),
                ],
            },
            {
                id: 'bibun', emoji: '🔬', title: '【数II】微分係数と導関数', goal: '一瞬の変化を、つかまえる', foe: '🔬 シュンカンカメラ',
                lesson: [
                    { text: '**平均変化率** … 2点を結ぶ直線の傾き\n[f(b)−f(a)/b−a]\n2点をどんどん近づけると、**接線** の傾きに近づく。これが **微分係数 f′(a)**。', lab: { sliders: [{ label: '2点の間', min: 0.5, max: 3, step: 0.5, value: 3 }], draw: (F, h) => ({ fig: F.plane({ size: 5, yMax: 16, yStep: 4, fns: [x => x * x, x => (2 + h) * (x - 1) + 1], marks: [[1, 1, ''], [1 + h, (1 + h) ** 2, '']] }), text: `y=x² で、x が 1 から ${1 + h} まで\n平均変化率は **${2 + h}**\n間を 0 に近づけると **2** に近づく。` }) } },
                    { text: '**導関数 f′(x)** … それぞれの x での、接線の傾きを表す関数。求めることを **微分する** という。\n**(xⁿ)′=nxⁿ⁻¹**　**(定数)′=0**\n(x³−4x²+5x−7)′=3x²−8x+5', ask: pick('x² を微分すると？', '2x', ['x', '2x²', '2'], '指数の 2 が前に下りて、指数は 1 減るよ。') },
                    { text: '**接線の方程式**\ny=f(x) の点 (a, f(a)) での接線は\n**y−f(a)=f′(a)(x−a)**\ny=x² の点 (3, 9) … 傾き 6\ny−9=6(x−3) → y=6x−9' },
                    { text: '**微分の意味**\n位置を時間で微分 → **速度**\n速度を時間で微分 → **加速度**\n車のスピードメーターは、一瞬の変化を見せているんだ。\n薬の効き方や、感染の広がり、経済の予測でも、微分が活躍しているよ。', ask: number('t秒後の位置が t² m の車。3秒後の速さは毎秒何m？', 6, 'm', '微分すると 2t。t=3 だよ。') },
                ],
                questions: [
                    ...[0, 1].map(() => R => { const [a, b, c, d] = [nonZero(R, 4), nonZero(R, 6), R.int(-6, 6), R.int(-9, 9)]; return pick(`y=${polynomial([a, b, c, d])} を微分すると？`, `y′=${quad(3 * a, 2 * b, c)}`, [`y′=${quad(3 * a, 2 * b, c + d || 1)}`, `y′=${quad(a, b, c)}`, `y′=${polynomial([3 * a, 2 * b, c, 0])}`, `y′=${quad(3 * a, b, c)}`], '項ごとに、指数を前に出して1減らす。定数は 0 になるよ。'); }),
                    R => { const [a, b, c, k] = [nonZero(R, 3), R.int(-5, 5), R.int(-5, 5), R.int(-3, 3)]; return number(`f(x)=${quad(a, b, c)} のとき、f′(${signed(k)}) は？`, 2 * a * k + b, '', `f′(x)=${linear(2 * a, b)} に x=${signed(k)} を代入するよ。`); },
                    R => { const [a, b] = [R.int(-2, 2), R.int(1, 3)]; return number(`f(x)=x² で、x が ${signed(a)} から ${signed(a + b)} まで変わるときの平均変化率は？`, 2 * a + b, '', `(${(a + b) ** 2}−${a * a})÷${b} だよ。`); },
                    R => { const k = nonZero(R, 5); return pick(`y=x² の、点 ${point(k, k * k)} での接線は？`, `y=${linear(2 * k, -k * k)}`, [`y=${linear(2 * k, k * k)}`, `y=${linear(k, 0)}`, `y=${linear(2, k * k - 2 * k)}`, `y=${linear(-2 * k, -k * k)}`], `傾きは 2×${paren(k)}=${signed(2 * k)} だよ。`); },
                    R => { const [k, c] = [R.pick([1, 2, -1, -2]), R.int(-5, 5)]; return number(`y=${polynomial([1, 0, c, 0])} の、x=${signed(k)} での接線の傾きは？`, 3 * k * k + c, '', `y′=${quad(3, 0, c)} だよ。`); },
                    R => { const t = R.int(1, 5); return number(`ボールが落ちた距離が、t秒後に 5t² m だとする。${t}秒後の速さは毎秒何m？`, 10 * t, 'm', '5t² を微分すると 10t だよ。'); },
                    pick('f′(a) が表すのは？', 'x=a での、接線の傾き', ['x=a での、y の値', 'グラフの面積', '平均の速さ'], '「その瞬間の、変化の割合」だよ。'),
                ],
            },
            {
                id: 'zogen', emoji: '🎢', title: '【数II】関数の増減と極値', goal: '山と谷を、見つける', foe: '🎢 キョクチコースター',
                lesson: [
                    { text: '**f′(x)>0 … 増加**\n**f′(x)<0 … 減少**\n**f′(x)=0** で、+ から − に変わる所が **極大**、− から + に変わる所が **極小**。\n接線の傾きが、道の上り下りを教えてくれるんだ。', lab: { sliders: [{ label: 'x', min: -2, max: 2, step: 0.5, value: -2 }], draw: (F, a) => { const [y, m] = [a ** 3 - 3 * a, 3 * a * a - 3]; return { fig: F.plane({ size: 3, yMax: 6, yStep: 2, fns: [x => x ** 3 - 3 * x, x => (Math.abs(x - a) < 0.8 ? m * (x - a) + y : NaN)], marks: [[a, y, '']] }), text: `y=x³−3x の x=${signed(a)} で、傾きは **${signed(m)}**\n${m > 0 ? '増加中' : m < 0 ? '減少中' : a < 0 ? '極大（山のてっぺん）' : '極小（谷の底）'}` }; } } },
                    { text: '**増減表**（y=x³−3x、y′=3(x+1)(x−1)）', fig: F => F.table([['x', '…', '−1', '…', '1', '…'], ['y′', '+', '0', '−', '0', '+'], ['y', '↗', '2', '↘', '−2', '↗']]), ask: number('y=x³−3x の極大値は？', 2, '', 'x=−1 のとき −1+3=2 だよ。') },
                    { text: '**注意！** f′(a)=0 でも、極値とは限らない。\ny=x³ は x=0 で傾き 0 だけれど、前も後も増加。山でも谷でもないね。\n符号が **変わるかどうか** を、増減表で確かめよう。', fig: F => F.plane({ size: 3, yMax: 9, yStep: 3, fns: [x => x ** 3], marks: [[0, 0, '']] }) },
                    { text: '**使い道**\n1辺12cmの正方形の紙の四すみを切り取り、箱を作る。体積が最大になるのは？\nV=x(12−2x)²', lab: { sliders: [{ label: '切り取る長さ', min: 1, max: 5, step: 0.5, value: 1, unit: 'cm' }], draw: (F, x) => ({ fig: F.svg(240, 240, '箱の展開図', F.rect(20, 20, 200, 200, { fill: '#f7e7c6' }), [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => F.rect(20 + i * (200 - (x * 200) / 12), 20 + j * (200 - (x * 200) / 12), (x * 200) / 12, (x * 200) / 12, { fill: '#fff', 'stroke-dasharray': '4 3' }))), text: `体積 **${round(x * (12 - 2 * x) ** 2)}cm³**${x === 2 ? '\u3000最大！' : ''}` }) } },
                ],
                questions: [
                    R => { const [p, q, c] = [R.int(-3, 0), R.int(1, 3), R.int(-5, 5)]; const k = (p + q) % 2 === 0 ? 1 : 2; const f = x => k * (x ** 3) - (3 * k * (p + q) / 2) * x * x + 3 * k * p * q * x + c; return numbers(`y=${polynomial([k, -(3 * k * (p + q)) / 2, 3 * k * p * q, c])} が極大・極小になる x は？`, [['極大 x=', p, ''], ['、極小 x=', q, '']], `y′=${3 * k}${factor(p)}${factor(q)}。極大値は ${signed(f(p))}、極小値は ${signed(f(q))} だよ。`); },
                    R => { const [a, c] = [R.int(1, 3), R.int(-5, 5)]; return numbers(`y=${polynomial([1, 0, -3 * a * a, c])} の極大値と極小値は？`, [['極大値', 2 * a ** 3 + c, ''], ['、極小値', c - 2 * a ** 3, '']], `y′=3(x+${a})(x−${a}) だから、x=−${a} と x=${a} を調べるよ。`); },
                    R => { const [a, b, x] = [R.int(1, 3), nonZero(R, 6), R.int(-3, 3)]; const m = 3 * a * x * x - 3 * b; return pick(`y=${polynomial([a, 0, -3 * b, 1])} は、x=${signed(x)} でどうなっている？`, m > 0 ? '増加している' : m < 0 ? '減少している' : '接線の傾きが0', ['増加している', '減少している', '接線の傾きが0'], `y′=${quad(3 * a, 0, -3 * b)}=${signed(m)} だよ。`); },
                    R => { const n = R.pick([6, 12, 18, 24, 30]); return number(`1辺${n}cmの正方形の紙の四すみから、同じ正方形を切り取って箱を作る。体積が最大になるのは、1辺何cm切り取ったとき？`, n / 6, 'cm', `V=x(${n}−2x)²。V′=(${n}−2x)(${n}−6x) だから、x=${n / 6} だよ。`); },
                    pick('y=x³ は、x=0 で極値をとる？', 'とらない', ['極大値をとる', '極小値をとる', '極大値と極小値をとる'], 'y′=3x² は、x=0 の前後で符号が変わらないよ。'),
                    R => { const k = R.pick([-3, -1, 0, 1, 2, 3, -2, 4]); const count = Math.abs(k) < 2 ? 3 : Math.abs(k) === 2 ? 2 : 1; return number(`方程式 x³−3x=${signed(k)} の、異なる実数解の個数は？`, count, '個', 'y=x³−3x（極大値2、極小値−2）と、横の直線 y=k の共有点を数えるよ。', F => F.plane({ size: 3, yMax: 6, yStep: 2, fns: [x => x ** 3 - 3 * x, () => k] })); },
                    order('3次関数のグラフをかく手順は？', ['微分する', 'y′=0 となる x を求める', '増減表を作る', '極値と切片をもとに、なめらかにかく'], '増減表が、グラフの設計図になるんだ。'),
                ],
            },
            {
                id: 'sekibun', emoji: '🧮', title: '【数II】積分', goal: '微分の、逆もどり', foe: '🧮 インテグラルタートル',
                lesson: [
                    { text: '**不定積分** … 微分すると f(x) になる関数を求めること。\n∫xⁿdx=**[1/n+1]xⁿ⁺¹+C**\nC は **積分定数**。微分すると消えてしまうので、必ず書いておくよ。\n∫(6x²−2x+3)dx=2x³−x²+3x+C', ask: pick('∫2x dx は？', 'x²+C', ['2x²+C', '2+C', 'x²'], 'x² を微分すると 2x だね。C も忘れずに。') },
                    { text: '**定積分** … F′(x)=f(x) のとき\n∫ₐᵇf(x)dx=**F(b)−F(a)**\n∫₁³2x dx=3²−1²=8\nこちらは C が打ち消し合うので、書かなくていいよ。', ask: number('∫₀²3x²dx は？', 8, '', 'x³ に代入して、2³−0³=8 だよ。') },
                    { text: '**定積分の性質**\n∫ₐᵃf(x)dx=0\n∫ᵇₐ は ∫ₐᵇ の −1 倍\n∫ₐᵇ+∫ᵇᶜ=∫ₐᶜ（つなげられる）\n**−a から a まで** なら\n奇数次（x、x³）は 0、偶数次は 0 から a の2倍' },
                    { text: '**微分と積分の関係**\n[d/dx]∫ₐˣf(t)dt=**f(x)**\n積分したものを微分すると、もとにもどる！\n速さのグラフの下の面積が、進んだ距離になるのも、この関係だよ。\nニュートンとライプニッツが、それぞれ見つけたんだ。' },
                ],
                questions: [
                    R => { const [a, b, c] = [nonZero(R, 4), nonZero(R, 5), nonZero(R, 9)]; return pick(`∫(${quad(3 * a, 2 * b, c)})dx は？（C は積分定数）`, `${polynomial([a, b, c, 0])}+C`, [`${polynomial([3 * a, 2 * b, c, 0])}+C`, `${linear(6 * a, 2 * b)}+C`, `${polynomial([a, b, 0, c])}+C`], '微分して、もとの式にもどるか確かめよう。'); },
                    R => { const [a, b, p, q] = [R.int(1, 3), R.int(-4, 4), R.int(-1, 1), R.int(2, 3)]; return number(`∫ の下端が ${signed(p)}、上端が ${q} のとき、${linear(2 * a, b)} の定積分は？`, a * (q * q - p * p) + b * (q - p), '', `${polynomial([a, b, 0])} に、${q} と ${signed(p)} を代入して引くよ。`); },
                    R => { const [a, b, q] = [R.int(1, 2), R.int(-3, 3), R.int(1, 3)]; return number(`${quad(3 * a, 2 * b, 0)} を、0 から ${q} まで定積分すると？`, a * q ** 3 + b * q * q, '', `${polynomial([a, b, 0, 0])} に x=${q} を代入するよ。`); },
                    R => { const [a, b, c, q] = [R.int(1, 3), nonZero(R, 9), R.int(1, 4), R.int(1, 3)]; return number(`${polynomial([b, 3 * a, -b, c])} を、−${q} から ${q} まで定積分すると？`, 2 * (a * q ** 3 + c * q), '', `奇数次の項は 0。${quad(3 * a, 0, c)} を 0 から ${q} まで積分して、2倍するよ。`); },
                    R => { const [a, b, x, y] = [R.int(1, 3), R.int(-5, 5), R.pick([1, 2]), R.int(-5, 5)]; const c = y - a * x * x - b * x; return numbers(`F′(x)=${linear(2 * a, b)}、F(${x})=${signed(y)} のとき、F(x)=${polynomial([a, b, 0])}+C。C は？`, [['C=', c, '']], `x=${x} を代入すると ${signed(a * x * x + b * x)}+C=${signed(y)} だよ。`); },
                    R => { const [a, b, c] = [R.int(1, 5), nonZero(R, 5), nonZero(R, 5)]; return pick(`f(x)=∫（1 から x まで）(${quad(a, b, c).replaceAll('x', 't')})dt のとき、f′(x) は？`, quad(a, b, c), [linear(2 * a, b), polynomial([a, b, c, 0]), quad(a, b, 0)], '積分して微分すると、もとの式にもどるよ。'); },
                    pick('不定積分に「+C」を付けるのはなぜ？', '微分すると消える定数が、いくつか分からないから', ['C が大きいほうがよいから', '計算をまちがえないため', '面積を表すから'], 'x²+1 も x²−5 も、微分すると同じ 2x だね。'),
                ],
            },
            {
                id: 'menseki', emoji: '🏞️', title: '【数II】面積', goal: '曲がった形の広さを、ぴったり求める', foe: '🏞️ ホウブツセンノヌシ',
                lesson: [
                    { text: '**x 軸との間の面積**\nf(x)≧0 のとき S=∫ₐᵇf(x)dx\n細い長方形をたくさん集めて、限りなく細くすると、ぴったりの面積になる。', lab: { sliders: [{ label: '長方形の数', min: 2, max: 32, step: 2, value: 4 }], draw: (F, n) => { const w = 3 / n; const sum = Array.from({ length: n }, (_, i) => w * (i * w) ** 2).reduce((a, b) => a + b, 0); return { fig: F.svg(300, 220, '区分求積', F.line(30, 200, 285, 200), F.line(30, 10, 30, 200), Array.from({ length: n }, (_, i) => F.rect(30 + i * w * 80, 200 - (i * w) ** 2 * 20, w * 80, (i * w) ** 2 * 20, { fill: '#9ecbf0', 'stroke-width': 1 })), F.path(Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${30 + i * 8} ${200 - (i / 10) ** 2 * 20}`).join(' '), { stroke: '#d9534f', 'stroke-width': 3 })), text: `y=x² の 0 から 3 まで\n長方形の合計 **${sum.toFixed(2)}**\n本当の面積は **9**` }; } } },
                    { text: '**x 軸より下** にあるときは、マイナスを付ける。\nS=−∫ₐᵇf(x)dx\n**2つの曲線の間** … **上−下** を積分する。\nS=∫ₐᵇ{f(x)−g(x)}dx', ask: pick('y=x² と y=x の間の面積を求める式は？（0≦x≦1）', '∫₀¹(x−x²)dx', ['∫₀¹(x²−x)dx', '∫₀¹(x²+x)dx', '∫₀¹x³dx'], '0 と 1 の間では、直線 y=x のほうが上にあるね。') },
                    { text: '**放物線と x 軸**（または直線）で囲まれた面積\n交点の x 座標を α、β とすると\n**S=[|a|/6](β−α)³**\n「**6分の1公式**」とよばれるよ。', lab: { sliders: [{ label: '交点の間', min: 2, max: 6, value: 4 }], draw: (F, d) => { const f = x => (x + d / 2) * (x - d / 2) * -1; const xs = Array.from({ length: 41 }, (_, i) => -d / 2 + (d * i) / 40); return { fig: F.plane({ size: 5, yMax: 10, yStep: 2, area: xs.map(x => [x, f(x)]), fns: [f] }), text: `[1/6]×${d}³=**${rat(d ** 3, 6)}**` }; } } },
                    { text: '**例** y=x²−2x と x 軸\nx(x−2)=0 → 交点は 0、2\n下にあるので S=−∫₀²(x²−2x)dx=[4/3]\n6分の1公式なら [1/6]×2³=[8/6]=[4/3]。同じだね！' },
                ],
                questions: [
                    R => { const [p, d] = [R.int(-3, 2), R.pick([1, 2, 3, 4, 6])]; const q = p + d; return ratio(`放物線 y=${quad(1, -(p + q), p * q)} と x 軸で囲まれた面積は？`, [d ** 3, 6], [[d ** 3, 3], [d * d, 6], [d ** 3, 2], [d, 6]], `交点は x=${signed(p)}、${signed(q)}。[1/6]×${d}³ だよ。`, F => F.plane({ size: 6, yMax: 9, yStep: 3, fns: [x => (x - p) * (x - q)] })); },
                    R => { const q = R.int(1, 4); return ratio(`y=x² と x 軸、直線 x=${q} で囲まれた面積は？`, [q ** 3, 3], [[q ** 3, 1], [q ** 3, 2], [q * q, 3], [q ** 3, 6]], `∫₀ から ${q} まで x² を積分。[x³/3] に代入するよ。`); },
                    R => { const m = R.int(1, 6); return ratio(`y=x² と直線 y=${m === 1 ? '' : m}x で囲まれた面積は？`, [m ** 3, 6], [[m ** 3, 3], [m ** 3, 2], [m * m, 6], [m, 6]], `交点は x=0、${m}。6分の1公式で [${m ** 3}/6] だよ。`); },
                    R => { const [a, b] = R.pick([[1, 2], [1, 3], [2, 4], [1, 4]]); const h = R.int(1, 5); return number(`y=2x+${h} と x 軸、直線 x=${a}、x=${b} で囲まれた面積は？`, b * b - a * a + h * (b - a), '', `x²+${h}x に代入して引くよ。台形の面積でも確かめられるね。`); },
                    pick('0≦x≦2 で、y=x²−2x のグラフは x 軸の下にある。面積を求める式は？', '−∫₀²(x²−2x)dx', ['∫₀²(x²−2x)dx', '∫₀²(x²+2x)dx', '−∫₀²(2x−2)dx'], '面積は正の数。下にあるときは、符号を変えるよ。'),
                    R => { const k = R.pick([1, 2, 3]); return ratio(`2つの放物線 y=x² と y=−x²+${2 * k * k} で囲まれた面積は？`, [8 * k ** 3, 3], [[4 * k ** 3, 3], [8 * k ** 3, 6], [2 * k ** 3, 3]], `交点は x=±${k}。差は ${2 * k * k}−2x² だから、[2/6]×${2 * k}³ だよ。`); },
                    pick('速さと時間のグラフで、グラフの下の面積が表すのは？', '進んだ距離', ['加速度', '平均の速さ', 'かかった時間'], '「速さ×時間」を細かく集めているんだね。'),
                ],
            },
            {
                id: 'suretsu', emoji: '🐇', title: '【数B】等差数列と等比数列', goal: '100番目を、一気に求める', foe: '🐇 スウレツラビット',
                lesson: [
                    { text: '**等差数列** … 同じ数（**公差 d**）ずつ増える。\n**一般項 aₙ=a+(n−1)d**\n3、7、11、15、… なら aₙ=3+(n−1)×4=4n−1', ask: number('3、7、11、15、… の第10項は？', 39, '', '4×10−1=39 だね。') },
                    { text: '**等差数列の和**\n**Sₙ=[n/2](a+l)**（l は最後の項）\n1 から 100 までの和は [100/2]×101=**5050**。\n数学者ガウスが、子どものころに気付いたといわれる方法だよ。', lab: { sliders: [{ label: 'n', min: 2, max: 10, value: 5 }], draw: (F, n) => ({ fig: F.svg(300, 220, '階段を2つ合わせた長方形', Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_x, k) => F.rect(30 + i * 22, 200 - (k + 1) * 16, 22, 16, { fill: k <= i ? '#8fc1ea' : '#f7c948', 'stroke-width': 1 })))), text: `1+2+…+${n}\n=${n}×${n + 1}÷2=**${(n * (n + 1)) / 2}**` }) } },
                    { text: '**等比数列** … 同じ数（**公比 r**）をかけていく。\n**一般項 aₙ=arⁿ⁻¹**\n2、6、18、54、… なら aₙ=2×3ⁿ⁻¹\n**和 Sₙ=[a(rⁿ−1)/r−1]**（r≠1）', ask: number('1+2+4+8+16 は？', 31, '', '[1×(2⁵−1)/2−1]=31 だよ。') },
                    { text: '**等比数列の和のしくみ**\nS=1+2+4+8\n2S=　2+4+8+16\nひき算すると、まん中が消えて S=16−1=15！\n毎月同じ額を積み立てて、利子が付くときの合計も、これで計算できるよ。'.replace('2S=　2', '2S=2') },
                ],
                questions: [
                    R => { const [a, d, n] = [R.int(-5, 9), nonZero(R, 6), R.int(8, 30)]; return number(`初項 ${signed(a)}、公差 ${signed(d)} の等差数列の、第${n}項は？`, a + (n - 1) * d, '', `${signed(a)}+(${n}−1)×${paren(d)} だよ。`); },
                    R => { const [a, d] = [R.int(1, 9), R.int(2, 7)]; return pick(`${[0, 1, 2, 3].map(i => a + i * d).join('、')}、… の一般項は？`, `aₙ=${poly([[d, 'n'], [a - d, '']])}`, [`aₙ=${poly([[d, 'n'], [a, '']])}`, `aₙ=${poly([[a, 'n'], [d, '']])}`, `aₙ=${poly([[d, 'n'], [a + d, '']])}`], `${a}+(n−1)×${d} を整理するよ。n=1 で確かめよう。`); },
                    R => { const [a, d, n] = [R.int(1, 9), R.int(1, 5), R.pick([10, 12, 20])]; const last = a + (n - 1) * d; return number(`初項 ${a}、末項 ${last}、項数 ${n} の等差数列の和は？`, (n * (a + last)) / 2, '', `${n}×(${a}+${last})÷2 だよ。`); },
                    R => { const [a, r, n] = [R.int(1, 4), R.pick([2, 3, -2]), R.int(4, 6)]; return number(`初項 ${a}、公比 ${signed(r)} の等比数列の、第${n}項は？`, a * r ** (n - 1), '', `${a}×${paren(r)}${sup(n - 1)} だよ。`); },
                    R => { const [a, r, n] = [R.int(1, 4), R.pick([2, 3]), R.int(4, 6)]; return number(`初項 ${a}、公比 ${r} の等比数列の、初項から第${n}項までの和は？`, (a * (r ** n - 1)) / (r - 1), '', `${a}×(${r}${sup(n)}−1)÷(${r}−1) だよ。`); },
                    R => { const [x, d] = [R.int(3, 12), R.int(1, 6)]; return number(`3つの数 ${x - d}、x、${x + d} がこの順に等差数列になる。x は？`, x, '', `2x=${x - d}+${x + d} だよ。`); },
                    R => { const [a, r] = [R.int(1, 5), R.int(2, 5)]; return number(`3つの正の数 ${a}、x、${a * r * r} がこの順に等比数列になる。x は？`, a * r, '', `x²=${a}×${a * r * r} だよ。`); },
                    quiz([['2、5、8、11、…', '等差数列'], ['3、6、12、24、…', '等比数列'], ['1、4、9、16、…', 'どちらでもない'], ['10、7、4、1、…', '等差数列'], ['1、−1、1、−1、…', '等比数列']], c => `${c}\nこれは？`),
                ],
            },
            {
                id: 'sigma', emoji: '🧵', title: '【数B】いろいろな数列の和', goal: 'Σ は、「全部たす」の合図', foe: '🧵 シグマクロウラー',
                lesson: [
                    { text: '**Σ（シグマ）** … k=1 から n まで、順に入れて全部たす記号。\nΣk²（k=1 から 3）=1²+2²+3²=14\nギリシャ文字で、Sum（和）の S にあたるよ。', ask: number('Σ2k（k=1 から 4）は？', 20, '', '2+4+6+8 だね。') },
                    { text: '**公式**（k=1 から n まで）\nΣc=nc\nΣk=[1/2]n(n+1)\nΣk²=[1/6]n(n+1)(2n+1)\nΣk³=([1/2]n(n+1))²\nたし算と定数倍は、分けて計算できるよ。', lab: { sliders: [{ label: 'n', min: 1, max: 6, value: 3 }], draw: (F, n) => { const s = (n * (n + 1)) / 2; return { fig: F.table([['Σk', 'Σk²', 'Σk³'], [s, (n * (n + 1) * (2 * n + 1)) / 6, s * s]]), text: `Σk³=(Σk)²\n${s}²=**${s * s}**。ふしぎな関係だね。` }; } } },
                    { text: '**階差数列** … となりとの差を並べた数列。\n1、2、4、7、11、…\n差は 1、2、3、4、… なので\n**aₙ=a₁+Σbₖ**（k=1 から n−1 まで、n≧2）\naₙ=1+[1/2](n−1)n' },
                    { text: '**部分分数で消す**\n[1/k(k+1)]=[1/k]−[1/k+1]\n[1/1×2]+[1/2×3]+[1/3×4]\n=(1−[1/2])+([1/2]−[1/3])+([1/3]−[1/4])\n=1−[1/4]=**[3/4]**\nドミノのように消えていくね！' },
                ],
                questions: [
                    R => { const n = R.int(5, 20); return number(`Σk（k=1 から ${n} まで）は？`, (n * (n + 1)) / 2, '', `[1/2]×${n}×${n + 1} だよ。`); },
                    R => { const n = R.int(4, 10); return number(`Σk²（k=1 から ${n} まで）は？`, (n * (n + 1) * (2 * n + 1)) / 6, '', `[1/6]×${n}×${n + 1}×${2 * n + 1} だよ。`); },
                    R => { const n = R.int(3, 6); return number(`1³+2³+…+${n}³ は？`, ((n * (n + 1)) / 2) ** 2, '', `(1+2+…+${n})²=${(n * (n + 1)) / 2}² だよ。`); },
                    R => { const [a, b, n] = [R.int(2, 5), R.int(-4, 6), R.pick([5, 8, 10])]; return number(`Σ(${poly([[a, 'k'], [b, '']])})（k=1 から ${n} まで）は？`, (a * n * (n + 1)) / 2 + b * n, '', `${a}×Σk と、${signed(b)}×${n} に分けるよ。`); },
                    R => { const n = R.int(3, 19); return ratio(`[1/1×2]+[1/2×3]+…+[1/${n}×${n + 1}] は？`, [n, n + 1], [[1, n + 1], [n - 1, n], [n + 1, n], [1, n * (n + 1)]], `途中が消えて 1−[1/${n + 1}] だけが残るよ。`); },
                    R => { const [a, n] = [R.int(1, 5), R.int(6, 12)]; return number(`${[0, 1, 3, 6, 10].map(v => a + v).join('、')}、… の第${n}項は？`, a + ((n - 1) * n) / 2, '', `差は 1、2、3、… だから、${a}+(1 から ${n - 1} までの和) だよ。`); },
                    pick('Sₙ（初項から第n項までの和）から、一般項 aₙ（n≧2）を求める式は？', 'aₙ=Sₙ−Sₙ₋₁', ['aₙ=Sₙ+Sₙ₋₁', 'aₙ=Sₙ÷n', 'aₙ=Sₙ₊₁−Sₙ'], 'n 番目までの和から、その1つ前までの和を引くんだね。a₁=S₁ は別に確かめるよ。'),
                    R => { const n = R.int(4, 12); return number(`1+3+5+…+${2 * n - 1}（奇数の和）は？`, n * n, '', `奇数を ${n} 個たすと、${n}² になるよ。`); },
                ],
            },
            {
                id: 'zenka', emoji: '🗼', title: '【数B】漸化式と数学的帰納法', goal: '次の1つが分かれば、全部分かる', foe: '🗼 ハノイタワー',
                lesson: [
                    { text: '**漸化式** … 前の項から、次の項を決める式。\naₙ₊₁=aₙ+3 … 公差 3 の等差数列\naₙ₊₁=2aₙ … 公比 2 の等比数列\n**フィボナッチ数列** … aₙ₊₂=aₙ₊₁+aₙ\n1、1、2、3、5、8、13、… ヒマワリの種の並びにも現れるよ。', ask: number('a₁=2、aₙ₊₁=3aₙ−1 のとき、a₃ は？', 14, '', 'a₂=5、a₃=15−1=14 だよ。') },
                    { text: '**aₙ₊₁=paₙ+q の解き方**\nα=pα+q となる α を求め、両辺から引く。\naₙ₊₁=2aₙ+1 なら α=−1\n**aₙ₊₁+1=2(aₙ+1)**\n→ aₙ+1 は公比 2 の等比数列！\na₁=1 なら aₙ+1=2ⁿ、**aₙ=2ⁿ−1**' },
                    { text: '**ハノイの塔** … n 枚の円ばんを、小さいほうが上になるように、別の棒へ移す。\nn+1 枚なら「上の n 枚をどける → いちばん下を移す → n 枚をのせる」\naₙ₊₁=2aₙ+1', lab: { sliders: [{ label: '円ばん', min: 1, max: 10, value: 3, unit: '枚' }], draw: (F, n) => ({ fig: F.svg(300, 180, 'ハノイの塔', [60, 150, 240].map(x => F.line(x, 40, x, 160, { 'stroke-width': 4 })), F.line(10, 160, 290, 160, { 'stroke-width': 4 }), Array.from({ length: n }, (_, i) => F.rect(60 - (42 - i * 3.6), 148 - i * 11, 2 * (42 - i * 3.6), 11, { fill: ['#8fc1ea', '#f7c948', '#f2b0a8'][i % 3], 'stroke-width': 1 }))), text: `最低 2${sup(n)}−1=**${2 ** n - 1}回**` }) } },
                    { text: '**数学的帰納法** … すべての自然数 n で成り立つことを示す方法。\n① **n=1** のとき成り立つ\n② **n=k** で成り立つと仮定すると、**n=k+1** でも成り立つ\nドミノ倒しと同じ。最初の1枚が倒れ、どの1枚も次を倒すなら、全部倒れるね！', ask: pick('ドミノにたとえると、「②」にあたるのは？', 'どのドミノも、倒れれば次を倒す', ['最初のドミノを倒す', '全部のドミノを並べる', '最後のドミノを倒す'], '①が最初の1枚だよ。両方そろって、証明になるんだ。') },
                ],
                questions: [
                    R => { const [a, p, q] = [R.int(1, 4), R.pick([2, 3, -2]), nonZero(R, 5)]; const [b, c] = [p * a + q, p * (p * a + q) + q]; return number(`a₁=${a}、aₙ₊₁=${poly([[p, 'aₙ'], [q, '']])} のとき、a₄ は？`, p * c + q, '', `a₂=${signed(b)}、a₃=${signed(c)} と、順に求めるよ。`); },
                    R => { const [a, d] = [R.int(1, 9), nonZero(R, 6)]; return pick(`a₁=${a}、aₙ₊₁=${poly([[1, 'aₙ'], [d, '']])} の一般項は？`, `aₙ=${poly([[d, 'n'], [a - d, '']])}`, [`aₙ=${a}×${paren(d)}ⁿ⁻¹`, `aₙ=${poly([[d, 'n'], [a, '']])}`, `aₙ=${poly([[a, 'n'], [d, '']])}`], `公差 ${signed(d)} の等差数列だよ。`); },
                    R => { const [a, r] = [R.int(2, 6), R.int(2, 5)]; return pick(`a₁=${a}、aₙ₊₁=${r}aₙ の一般項は？`, `aₙ=${a}·${r}ⁿ⁻¹`, [`aₙ=${a}·${r}ⁿ`, `aₙ=${r}·${a}ⁿ⁻¹`, `aₙ=${poly([[r, 'n'], [a - r, '']])}`].filter(w => w !== `aₙ=${a}·${r}ⁿ⁻¹`), `公比 ${r} の等比数列だよ。`); },
                    R => { const [p, alpha] = [R.int(2, 4), nonZero(R, 5)]; return number(`aₙ₊₁=${poly([[p, 'aₙ'], [alpha * (1 - p), '']])} を aₙ₊₁−α=${p}(aₙ−α) の形にする。α は？`, alpha, '', `α=${poly([[p, 'α'], [alpha * (1 - p), '']])} を解くよ。`); },
                    R => { const n = R.int(3, 8); return number(`${n}枚のハノイの塔を移すのに、最低何回動かす？`, 2 ** n - 1, '回', `2${sup(n)}−1 だよ。`); },
                    R => { const list = [1, 1]; const n = R.int(7, 12); while (list.length < n) list.push(list[list.length - 1] + list[list.length - 2]); return number(`フィボナッチ数列 1、1、2、3、5、… の第${n}項は？`, list[n - 1], '', `前の2つをたす。${list.slice(-3, -1).join('+')} だよ。`); },
                    order('「1+3+5+…+(2n−1)=n²」を数学的帰納法で証明する順は？', ['n=1 のとき、左辺=1、右辺=1 で成り立つ', 'n=k のとき、1+3+…+(2k−1)=k² が成り立つと仮定する', '両辺に 2k+1 をたすと、右辺は k²+2k+1=(k+1)²', 'n=k+1 でも成り立つので、すべての自然数 n で成り立つ'], '仮定を使って、次の1つを示すのがポイントだよ。'),
                    pick('平面に直線を1本ずつ増やす。どの2本も交わり、どの3本も1点で交わらない。n+1 本目を引くと、平面の部分はいくつ増える？', 'n+1 個', ['n 個', '2n 個', '1 個'], 'n 本と交わるので、新しい直線は n+1 個に分かれる。その数だけ、部分が増えるよ。'),
                ],
            },
            {
                id: 'bunpu', emoji: '🎰', title: '【数B】確率分布と二項分布', goal: 'コインを100回投げたら、表は何回？', foe: '🎰 ギャンブルジャグラー',
                lesson: [
                    { text: '**確率変数 X** … 値が、偶然によって決まる数。\n**期待値（平均） E(X)** … (値×確率) の合計\n**分散 V(X)** … E(X²)−{E(X)}²\n**標準偏差 σ(X)** … √{V(X)}', fig: F => F.table([['X', '0', '1', '2'], ['確率', '[1/4]', '[1/2]', '[1/4]']].map(row => row.map(cell => cell.replace(/\[(\d)\/(\d)\]/, '$1/$2')))), ask: number('コイン2枚を投げたときの、表の枚数の期待値は？', 1, '枚', '0×[1/4]+1×[1/2]+2×[1/4]=1 だよ。') },
                    { text: '**aX+b にすると**\nE(aX+b)=aE(X)+b\nV(aX+b)=**a²**V(X)（b は関係ない）\nσ(aX+b)=|a|σ(X)\n**和** … E(X+Y)=E(X)+E(Y)（いつでも）\nV(X+Y)=V(X)+V(Y)（**独立** のとき）' },
                    { text: '**二項分布 B(n, p)** … 確率 p のことが、n 回中、何回起こるか。\nP(X=r)=ₙCᵣpʳ(1−p)ⁿ⁻ʳ\n**E(X)=np**\u3000**V(X)=np(1−p)**', lab: { sliders: [{ label: 'n', min: 4, max: 20, step: 4, value: 4 }, { label: 'p', min: 0.1, max: 0.9, step: 0.1, value: 0.5 }], draw: (F, n, p) => { const list = Array.from({ length: n + 1 }, (_, r) => combine(n, r) * p ** r * (1 - p) ** (n - r)); const max = Math.max(...list); const w = 280 / (n + 1); return { fig: F.svg(320, 190, '二項分布', list.map((v, r) => [F.rect(20 + r * w, 160 - (v / max) * 140, w - 1, (v / max) * 140, { fill: '#8fc1ea', 'stroke-width': 1 }), (n < 10 || r % 4 === 0) && F.text(20 + r * w + w / 2, 178, r, { 'font-size': 12 })])), text: `平均 np=**${round(n * p)}**、分散 np(1−p)=**${round(n * p * (1 - p))}**` }; } } },
                    { text: 'n を大きくすると、二項分布の形は、左右対称の **つりがね形** に近づく。\nこれが次に学ぶ **正規分布**。\n身長や、測定の誤差など、小さな偶然がたくさん重なったものに、よく現れる形だよ。' },
                ],
                questions: [
                    R => { const [n, a, b] = R.pick([[100, 1, 2], [400, 1, 2], [36, 1, 2], [180, 1, 6], [72, 1, 3], [100, 1, 5], [150, 2, 5], [90, 1, 3]]); return numbers(`X が二項分布 B(${n}, [${a}/${b}]) に従うとき、平均と分散は？`, [['平均', (n * a) / b, ''], ['、分散', (n * a * (b - a)) / (b * b), '']], `平均は np、分散は np(1−p) だよ。`); },
                    R => { const n = R.pick([4, 16, 36, 64, 100, 144, 400]); return number(`コインを${n}回投げる。表の出る回数の標準偏差は？`, Math.sqrt(n) / 2, '', `分散は ${n}×[1/2]×[1/2]=${n / 4}。その平方根だよ。`); },
                    R => { const [e, v, a, b] = [R.int(2, 9), R.int(1, 6), R.int(2, 5), R.int(-5, 9)]; return numbers(`E(X)=${e}、V(X)=${v} のとき、Y=${poly([[a, 'X'], [b, '']])} の平均と分散は？`, [['平均', a * e + b, ''], ['、分散', a * a * v, '']], `分散は ${a}² 倍。たした ${signed(b)} は、散らばりを変えないよ。`); },
                    R => { const [e, s] = [R.int(1, 9), R.int(1, 9)]; return number(`E(X)=${e}、E(X²)=${e * e + s} のとき、V(X) は？`, s, '', `E(X²)−{E(X)}²=${e * e + s}−${e * e} だよ。`); },
                    R => { const n = R.int(2, 6); return ratio(`さいころを${n}個投げたときの、出た目の和の期待値は？`, [7 * n, 2], [[7 * n, 1], [6 * n, 2], [n, 2], [3 * n, 1]], `1個の期待値は [7/2]。${n}個分だよ。`); },
                    R => { const [n, r] = R.pick([[4, 2], [5, 2], [5, 1], [6, 3], [4, 1], [6, 2]]); return ratio(`コインを${n}回投げて、ちょうど${r}回表が出る確率は？`, [combine(n, r), 2 ** n], [[1, 2 ** n], [r, n], [combine(n, r), 2 ** (n - 1)]], `${choose(n, r)}=${combine(n, r)} を、2${sup(n)} でわるよ。`); },
                    pick('点数をすべて10点上げると、標準偏差はどうなる？', '変わらない', ['10増える', '10倍になる', '√10倍になる'], '全員が同じだけ動くので、散らばりは変わらないね。'),
                ],
            },
            {
                id: 'seiki', emoji: '🔔', title: '【数B】正規分布と推定', goal: '一部から、全体を知る', foe: '🔔 ベルカーブ',
                lesson: [
                    { text: '**正規分布 N(m, σ²)** … 平均 m を中心にした、左右対称のつりがね形。\n平均から ±σ の中に 約 **68%**\n±2σ の中に 約 **95%**\n±3σ の中に 約 **99.7%**', lab: { sliders: [{ label: '±何σ', min: 1, max: 3, value: 1 }], draw: (F, z) => ({ fig: bell(F, -z, z), text: `±${z}σ の中に、約 **${[68.3, 95.4, 99.7][z - 1]}%** が入る` }) } },
                    { text: '**標準化** … どんな正規分布も、平均0、標準偏差1に直せる。\n**Z=[X−m/σ]**\n平均60点、標準偏差10点のテストで80点 → Z=2（上位 約2.3%）\n**偏差値** は 50+10Z。Z=2 なら、偏差値70だね。', ask: number('平均50点、標準偏差8点のテストで66点。Z は？', 2, '', '(66−50)÷8=2 だよ。') },
                    { text: '**標本平均** … 大きさ n の標本の平均 X̄\n期待値は **m**（母平均と同じ）\n標準偏差は **[σ/√n]**\nn を **4倍** にすると、ばらつきは **半分** になる。\nたくさん調べるほど、正確になるんだね。', lab: { sliders: [{ label: 'n', min: 1, max: 100, value: 4 }], draw: (F, n) => ({ fig: F.bars([['もとの散らばり', 10], ['標本平均', round(Math.round(100 / Math.sqrt(n)) / 10)]], { max: 12, step: 4 }), text: `σ=10 のとき、標本平均の標準偏差は 約 **${(10 / Math.sqrt(n)).toFixed(1)}**` }) } },
                    { text: '**母平均の推定**（信頼度95%の信頼区間）\n**X̄−1.96[σ/√n] 以上 X̄+1.96[σ/√n] 以下**\n「95%」とは、同じ調査をくり返し、毎回区間を作ると、**およそ95%の区間が、本当の平均をふくむ** という意味だよ。\n**仮説検定** … 「偶然にしては、起こりにくすぎる」かどうかで判断する。' },
                ],
                questions: [
                    R => { const [m, s, z] = [R.int(4, 7) * 10, R.pick([5, 8, 10, 12]), R.pick([-2, -1, 1, 2, 3])]; return number(`平均${m}点、標準偏差${s}点のテストで${m + z * s}点だった。標準化した値 Z は？`, z, '', `(${m + z * s}−${m})÷${s} だよ。`); },
                    R => { const [m, s, z] = [R.int(4, 7) * 10, R.pick([5, 8, 10, 12]), R.pick([-2, -1, 1, 2, 1.5])]; return number(`平均${m}点、標準偏差${s}点のテストで${m + z * s}点。偏差値は？`, 50 + 10 * z, '', `50+10×(${signed(z)}) だよ。`); },
                    R => { const [s, n] = [R.pick([10, 12, 20, 6]), R.pick([4, 25, 100, 16])]; return number(`母標準偏差 ${s} の集団から、大きさ ${n} の標本をとる。標本平均の標準偏差は？`, s / Math.sqrt(n), '', `${s}÷√${n} だよ。`); },
                    R => { const [m, s] = R.pick([[170, 6], [165, 5], [50, 10], [300, 4]]); return numbers(`N(${m}, ${s}²) に従うとき、約95%のデータは、いくつからいくつの間に入る？（±2σで）`, [['', m - 2 * s, 'から'], ['', m + 2 * s, 'まで']], `${m}±2×${s} だよ。`, F => bell(F, -2, 2)); },
                    R => { const [s, r, x] = [R.pick([10, 20, 50]), R.pick([5, 10]), R.int(5, 9) * 10]; const half = round((1.96 * s) / r); return numbers(`標準偏差 ${s} の母集団から、${r * r}個を調べたら平均 ${x}。母平均の95%信頼区間は？`, [['', round(x - half), '以上'], ['', round(x + half), '以下']], `1.96×${s}÷√${r * r}=${half} を、引いた値と、たした値だよ。`); },
                    R => { const k = R.int(2, 5); return number(`信頼区間のはばを [1/${k}] にするには、標本の大きさを何倍にする？`, k * k, '倍', `はばは √n に反比例するから、${k}² 倍だよ。`); },
                    pick('「信頼度95%」の正しい意味は？', '調査をくり返して区間を作ると、約95%の区間が母平均をふくむ', ['データの95%が、その区間に入る', '調査の95%は、まちがっている', '母平均が、95%の速さで変わる'], '動くのは区間のほう。母平均は、1つに決まった値だよ。'),
                    pick('コインを100回投げて、表が65回出た。「公正なコイン」と仮定すると、平均50、標準偏差5。どう判断する？（有意水準5%）', '起こりにくいことが起きたので、公正でないと考えられる', ['よくあることなので、公正だと証明された', '100回では、何も言えない', '表は必ず50回出るはずだ'], 'Z=3。±1.96 の外だから、仮説を棄却するよ。'),
                ],
            },
            {
                id: 'vector', emoji: '🏹', title: '【数C】平面上のベクトル', goal: '向きと大きさをもつ量', foe: '🏹 ベクトルアーチャー',
                lesson: [
                    { text: '**ベクトル** … **向き** と **大きさ** をもつ量。\n風（東へ毎秒5m）、力、移動など。a⃗ と書く。\n位置がちがっても、向きと大きさが同じなら、同じベクトル。\n**たし算** … 矢印をつなげる（赤が a⃗+b⃗）\n**−a⃗** … 向きが逆', fig: F => vectors(F, [[[0, 0], [3, 1], 'a⃗', '#3f7ab0'], [[3, 1], [4, 4], 'b⃗', '#2e8b57'], [[0, 0], [4, 4], '', '#d9534f']]) },
                    { text: '**成分** … 右へ x、上へ y 進むとき a⃗=(x, y)\n**大きさ** |a⃗|=√{x²+y²}\n**和** … 成分どうしをたす\n**実数倍** … k(x, y)=(kx, ky)', ask: number('a⃗=(3, 4) の大きさは？', 5, '', '√{9+16}=5 だよ。') },
                    { text: '**2点とベクトル**\nAB⃗=OB⃗−OA⃗（**終点−始点**）\nA(1, 2)、B(4, 6) なら AB⃗=(3, 4)\n**平行** … b⃗=ka⃗ となる k がある\n**内分点** … AB を m:n に内分する点 P は\nOP⃗=[nOA⃗+mOB⃗/m+n]' },
                    { text: '2つのベクトルで、平面上のどこへでも行ける。\np⃗=**s**a⃗+**t**b⃗（a⃗=(2, 1)、b⃗=(−1, 2)）', lab: { sliders: [{ label: 's', min: -2, max: 2, value: 1 }, { label: 't', min: -2, max: 2, value: 1 }], draw: (F, s, t) => ({ fig: vectors(F, [[[0, 0], [2 * s, s], s ? 'sa⃗' : '', '#3f7ab0'], [[2 * s, s], [2 * s - t, s + 2 * t], t ? 'tb⃗' : '', '#2e8b57'], [[0, 0], [2 * s - t, s + 2 * t], '', '#d9534f']].filter(([a, b]) => a.join() !== b.join())), text: `p⃗=**${point(2 * s - t, s + 2 * t)}**` }) } },
                ],
                questions: [
                    R => { const [a, b, c, d, k, l] = [R.int(-5, 5), R.int(-5, 5), R.int(-5, 5), R.int(-5, 5), R.int(2, 3), nonZero(R, 3)]; return numbers(`a⃗=${point(a, b)}、b⃗=${point(c, d)} のとき、${poly([[k, 'a⃗'], [l, 'b⃗']])} は？`, [['(', k * a + l * c, ', '], ['', k * b + l * d, ')']], '成分ごとに計算するよ。'); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]); const [s, t] = [R.pick([1, -1]), R.pick([1, -1])]; return number(`a⃗=${point(s * a, t * b)} の大きさは？`, c, '', `√{${a}²+${b}²} だよ。`); },
                    R => { const [a, b, c, d] = [R.int(-6, 6), R.int(-6, 6), R.int(-6, 6), R.int(-6, 6)]; return numbers(`A${point(a, b)}、B${point(c, d)} のとき、AB⃗ の成分は？`, [['(', c - a, ', '], ['', d - b, ')']], '終点 B から、始点 A を引くよ。'); },
                    R => { const [a, b, k] = [nonZero(R, 4), nonZero(R, 4), nonZero(R, 4)]; return number(`a⃗=${point(a, b)} と b⃗=(${signed(a * k)}, x) が平行のとき、x は？`, b * k, '', `b⃗ は a⃗ の ${signed(k)} 倍だね。`); },
                    R => { const [m, n] = R.pick([[1, 2], [2, 1], [3, 1], [1, 3], [2, 3], [3, 2]]); const show = (p, q) => `[${p === 1 ? '' : p}a⃗+${q === 1 ? '' : q}b⃗/${m + n}]`; return pick(`OA⃗=a⃗、OB⃗=b⃗ とする。AB を ${m}:${n} に内分する点 P について、OP⃗ は？`, show(n, m), [show(m, n), `[a⃗+b⃗/${m + n}]`, `[${n === 1 ? '' : n}a⃗−${m === 1 ? '' : m}b⃗/${m + n}]`], `比は、逆側にかけるよ。A から近いほど、a⃗ の割合が大きいね。`); },
                    pick('△ABC の重心を G とすると、GA⃗+GB⃗+GC⃗ は？', '0⃗', ['AB⃗', '3GA⃗', 'AG⃗'], '3つの頂点から同じ力で引かれても動かない、つり合いの点なんだ。'),
                    quiz([['AB⃗+BC⃗', 'AC⃗'], ['AB⃗−AC⃗', 'CB⃗'], ['AB⃗+BA⃗', '0⃗'], ['OB⃗−OA⃗', 'AB⃗']], c => `${c} は？`),
                    pick('ベクトルで表すのに向いているのは？', '北東へ毎秒3mの風', ['気温25℃', '体重40kg', '人口1億人'], '向きと大きさの両方をもつものだね。'),
                ],
            },
            {
                id: 'naiseki', emoji: '⚡', title: '【数C】ベクトルの内積', goal: '「どれくらい同じ向きか」を数にする', foe: '⚡ ナイセキボルト',
                lesson: [
                    { text: '**内積** a⃗·b⃗=**|a⃗||b⃗|cosθ**（θ は、始点をそろえたときの角）\n成分なら a⃗=(x₁, y₁)、b⃗=(x₂, y₂)\n**a⃗·b⃗=x₁x₂+y₁y₂**\n内積は、ベクトルではなく **数** になるよ。', ask: number('(2, 3)·(4, 1) は？', 11, '', '2×4+3×1=11 だよ。') },
                    { text: '角度と、内積の符号の関係', lab: { sliders: [{ label: '角度', min: 0, max: 180, step: 30, value: 60, unit: '度' }], draw: (F, d) => { const t = (d * Math.PI) / 180; return { fig: vectors(F, [[[0, 0], [4, 0], 'a⃗', '#3f7ab0'], [[0, 0], [4 * Math.cos(t), 4 * Math.sin(t)], 'b⃗', '#d9534f']]), text: `内積は **${d < 90 ? '正' : d === 90 ? '0' : '負'}**\n${d < 90 ? '向きが近い' : d === 90 ? '**垂直のとき、内積は 0！**' : '向きが逆に近い'}` }; } } },
                    { text: '**なす角を求める**\ncosθ=[a⃗·b⃗/|a⃗||b⃗|]\n**垂直の条件** … **a⃗·b⃗=0**（どちらも 0⃗ でないとき）\n「垂直かどうか」が、かけ算とたし算だけで分かる。ゲームの光の当たり方の計算にも使われているよ。' },
                    { text: '**性質**\na⃗·a⃗=|a⃗|²\n|a⃗+b⃗|²=|a⃗|²+2a⃗·b⃗+|b⃗|²\n大きさは **2乗して** 考えるのがコツ。\n**三角形の面積** … a⃗=(x₁, y₁)、b⃗=(x₂, y₂) なら [1/2]|x₁y₂−x₂y₁|', ask: number('|a⃗|=2、|b⃗|=3、a⃗·b⃗=6 のとき、|a⃗+b⃗| は？', 5, '', '4+12+9=25。その平方根だよ。') },
                ],
                questions: [
                    R => { const [a, b, c, d] = [R.int(-6, 6), R.int(-6, 6), R.int(-6, 6), R.int(-6, 6)]; return number(`a⃗=${point(a, b)}、b⃗=${point(c, d)} の内積は？`, a * c + b * d, '', `${paren(a)}×${paren(c)}+${paren(b)}×${paren(d)} だよ。`); },
                    R => { const [a, b, d] = [R.int(2, 6), R.int(1, 4) * 2, R.pick([60, 90, 120, 0, 180])]; const c = { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1 }[d]; return number(`|a⃗|=${a}、|b⃗|=${b}、なす角 ${d}° のとき、内積は？`, a * b * c, '', `${a}×${b}×cos${d}° だよ。`); },
                    R => { const [a, b, k] = [nonZero(R, 4), nonZero(R, 4), nonZero(R, 3)]; return number(`a⃗=${point(a, b)} と b⃗=(${signed(b * k)}, x) が垂直のとき、x は？`, -a * k, '', `${paren(a)}×${paren(b * k)}+${paren(b)}x=0 を解くよ。`); },
                    R => { const [p, q, d] = R.pick([[[1, 0], [1, 1], 45], [[1, 2], [3, 1], 45], [[2, 1], [-1, 2], 90], [[1, 3], [2, 1], 45], [[1, 2], [-1, 3], 45], [[1, 1], [-1, 0], 135], [[2, 1], [-3, 1], 135]]); return number(`a⃗=${point(...p)}、b⃗=${point(...q)} のなす角は何度？`, d, '度', `内積は ${signed(p[0] * q[0] + p[1] * q[1])}、大きさは √${p[0] ** 2 + p[1] ** 2} と √${q[0] ** 2 + q[1] ** 2}。cosθ=${exact('cos', d)}`); },
                    R => { const [a, b, s] = R.pick([[2, 3, 6], [3, 4, 0], [1, 2, 2], [3, 5, 15], [2, 5, -2], [4, 5, 4], [5, 2, 10], [3, 5, -9]].map(([p, q, r]) => [p, q, r]).filter(([p, q, r]) => Math.sqrt(p * p + q * q + 2 * r) % 1 === 0)); return number(`|a⃗|=${a}、|b⃗|=${b}、a⃗·b⃗=${signed(s)} のとき、|a⃗+b⃗| は？`, Math.sqrt(a * a + b * b + 2 * s), '', `2乗すると ${a * a}+2×${paren(s)}+${b * b}=${a * a + b * b + 2 * s} だよ。`); },
                    R => { const [a, b, c, d] = [R.int(1, 6), R.int(-3, 3), R.int(-3, 3), R.int(1, 6)]; const area = Math.abs(a * d - b * c); return area === 0 ? number('O(0, 0)、A(4, 0)、B(1, 3) の △OAB の面積は？', 6, '', '[1/2]×|4×3−1×0| だよ。') : ratio(`O(0, 0)、A${point(a, b)}、B${point(c, d)} の △OAB の面積は？`, [area, 2], [[area, 1], [Math.abs(a * c + b * d) + 1, 2], [area + 2, 2]], `[1/2]×|${paren(a)}×${paren(d)}−${paren(c)}×${paren(b)}| だよ。`); },
                    pick('a⃗·b⃗<0 のとき、なす角は？', '90°より大きい', ['90°より小さい', '90°', '0°'], 'cosθ が負になるのは、90°をこえるときだね。'),
                ],
            },
            {
                id: 'kukan', emoji: '🧊', title: '【数C】空間のベクトル', goal: '3つの数で、立体の中を動く', foe: '🧊 クウカンキューブ',
                lesson: [
                    { text: '**空間座標** … x 軸、y 軸、z 軸の3つで、点を (x, y, z) と表す。\nドローンの位置も「東へ、北へ、高さ」の3つの数で決まるね。\n平面のベクトルに、成分が1つ増えただけだよ。', fig: F => F.geo(300, 220, '空間座標', { lines: [[[130, 140], [280, 140]], [[130, 140], [130, 10]], [[130, 140], [40, 210]]], dashes: [[[130, 140], [190, 180]], [[190, 180], [190, 100]], [[80, 180], [190, 180]], [[240, 140], [190, 180]]], dots: [[190, 100]], labels: [[290, 144, 'y'], [142, 16, 'z'], [30, 212, 'x'], [212, 94, 'P'], [118, 134, 'O']] }) },
                    { text: '**計算は、平面と同じ**\n|a⃗|=√{x²+y²+z²}\na⃗·b⃗=x₁x₂+y₁y₂+z₁z₂\n垂直 ⇔ a⃗·b⃗=0\nAB⃗=(終点−始点)', ask: number('a⃗=(1, 2, 2) の大きさは？', 3, '', '√{1+4+4}=3 だよ。') },
                    { text: '**球の方程式**\n中心 (a, b, c)、半径 r の球は\n(x−a)²+(y−b)²+(z−c)²=r²\n円の方程式に、z が加わっただけだね。' },
                    { text: '**4点が同じ平面にある条件**\nAP⃗=sAB⃗+tAC⃗ となる s、t がある。\n空間のどんなベクトルも、同じ平面にない **3つ** のベクトルで表せる。\n平面は2つ、空間は3つ。これが「次元」の意味だよ。', ask: number('空間のベクトルを表すのに必要な、もとになるベクトルは何個？', 3, '個', '3つの方向があれば、どこへでも行けるんだ。') },
                ],
                questions: [
                    R => { const [a, b, c, d] = R.pick([[1, 2, 2, 3], [2, 3, 6, 7], [2, 1, 2, 3], [4, 4, 7, 9], [1, 4, 8, 9], [2, 6, 9, 11], [6, 2, 3, 7]]); const s = R.pick([1, -1]); return number(`a⃗=${point(a, s * b, c)} の大きさは？`, d, '', `√{${a * a}+${b * b}+${c * c}}=√${d * d} だよ。`); },
                    R => { const v = [0, 1, 2, 3, 4, 5].map(() => R.int(-4, 4)); return number(`a⃗=${point(...v.slice(0, 3))}、b⃗=${point(...v.slice(3))} の内積は？`, v[0] * v[3] + v[1] * v[4] + v[2] * v[5], '', '成分どうしをかけて、3つたすよ。'); },
                    R => { const [a, b, c, p, q] = [R.int(1, 3), nonZero(R, 4), nonZero(R, 4), nonZero(R, 3), nonZero(R, 3)]; return number(`a⃗=${point(a, a * b, a * c)} と b⃗=(x, ${signed(p)}, ${signed(q)}) が垂直のとき、x は？`, -(b * p + c * q), '', '内積が 0 になる x を求めるよ。'); },
                    R => { const [x, y, z] = [R.int(-3, 3), R.int(-3, 3), R.int(-3, 3)]; const [a, b, c, d] = R.pick([[1, 2, 2, 3], [2, 3, 6, 7], [2, 1, 2, 3]]); return number(`2点 A${point(x, y, z)}、B${point(x + a, y + b, z - c)} の距離は？`, d, '', `AB⃗=${point(a, b, -c)} の大きさだよ。`); },
                    R => { const [a, b, c, r] = [nonZero(R, 5), nonZero(R, 5), nonZero(R, 5), R.int(2, 6)]; const part = (n, l) => `(${linear(1, -n).replace('x', l)})²`; return pick(`球 ${part(a, 'x')}+${part(b, 'y')}+${part(c, 'z')}=${r * r} の中心と半径は？`, `中心 ${point(a, b, c)}、半径 ${r}`, [`中心 ${point(-a, -b, -c)}、半径 ${r}`, `中心 ${point(a, b, c)}、半径 ${r * r}`, `中心 ${point(-a, -b, -c)}、半径 ${r * r}`], '符号に気をつけよう。半径は、右辺の平方根だよ。'); },
                    R => { const [a, b, c] = [R.int(1, 9), R.int(1, 9), R.int(1, 9)]; return pick(`点 ${point(a, b, c)} と、xy 平面について対称な点は？`, point(a, b, -c), [point(-a, -b, c), point(-a, b, c), point(-a, -b, -c)], '高さにあたる z だけ、符号が変わるよ。'); },
                    R => { const [a, b, c] = [R.int(1, 6), R.int(1, 6), R.int(1, 6)]; return numbers(`3点 (${3 * a}, 0, 0)、(0, ${3 * b}, 0)、(0, 0, ${3 * c}) の重心は？`, [['(', a, ', '], ['', b, ', '], ['', c, ')']], '3つの点の座標をたして、3でわるよ。平面のときと同じだね。'); },
                    ...terms([['内積', '2つのベクトルから1つの数を作る計算'], ['成分', 'ベクトルを、座標の数の組で表したもの'], ['位置ベクトル', '原点を始点として、点の位置を表すベクトル'], ['単位ベクトル', '大きさが1のベクトル']]).slice(0, 2),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
