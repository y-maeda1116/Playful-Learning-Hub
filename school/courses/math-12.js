/** 高校 数学III・数学C（複素数平面、平面上の曲線、数学的な表現の工夫）（高等学校学習指導要領の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { number, numbers, order, gcd, signed, paren, poly, pick, algebra, quiz } = Kit;
    const { nonZero, quad, linear, rat, ratio } = algebra;

    const sup = n => `^{${n}}`;
    const complex = (a, b) => poly([[a, ''], [b, 'i']]);
    /** 度を、π を使った弧度に直す */
    const radian = degrees => { const g = gcd(Math.abs(degrees), 180); const [p, q] = [Math.abs(degrees) / g, 180 / g]; const top = p === 1 ? 'π' : `${p}π`; return degrees === 0 ? '0' : `${degrees < 0 ? '−' : ''}${q === 1 ? top : `[${top}/${q}]`}`; };
    /** e の kx 乗 */
    const exp = k => `e${sup(k === 1 ? 'x' : k === -1 ? '−x' : `${signed(k)}x`)}`;
    const times = (n, rest) => `${n === 1 ? '' : n === -1 ? '−' : signed(n)}${rest}`;
    const rad = degrees => (degrees * Math.PI) / 180;

    /** 複素数平面。points は [実部, 虚部, 名前, 色] の並び。O から矢印をかく */
    const gauss = (F, points, size = 5) => {
        const X = v => 160 + (v / size) * 130; const Y = v => 150 - (v / size) * 130;
        const grid = Array.from({ length: size * 2 + 1 }, (_, i) => i - size);
        return F.svg(320, 300, '複素数平面', grid.map(v => [F.line(X(v), 20, X(v), 280, { 'stroke-width': v ? 0.4 : 1.5 }), F.line(30, Y(v), 290, Y(v), { 'stroke-width': v ? 0.4 : 1.5 })]), F.text(296, 168, '実軸', { 'font-size': 12 }), F.text(184, 16, '虚軸', { 'font-size': 12 }),
            points.map(([a, b, name, color]) => { const long = Math.hypot(a, b) || 1; return [F.arrow(160, 150, X(a), Y(b), color, 3), F.text(X(a) + (a / long) * 16, Y(b) - (b / long) * 14 + 4, name, { 'font-size': 14, 'font-weight': 700, fill: color })]; }));
    };
    /** 媒介変数で表した曲線。f は t から [x, y] を求める関数 */
    const curve = (F, name, f, [from, to], { size = 5, at = null, dots = [], lines = [] } = {}) => {
        const X = v => 160 + (v / size) * 130; const Y = v => 150 - (v / size) * 130; const ts = Array.from({ length: 241 }, (_, i) => from + ((to - from) * i) / 240);
        let pen = false;
        const d = ts.map(t => { const [x, y] = f(t); const inside = Math.abs(x) <= size && Math.abs(y) <= size; const step = inside ? `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}` : ''; pen = inside; return step; }).join(' ');
        return F.svg(320, 300, name, F.line(20, 150, 300, 150), F.line(160, 14, 160, 286), F.text(306, 166, 'x', { 'font-size': 13 }), F.text(174, 20, 'y', { 'font-size': 13 }), lines.map(([[a, b], [c, e]]) => F.line(X(a), Y(b), X(c), Y(e), { stroke: '#3c9d5d', 'stroke-dasharray': '5 4' })), F.path(d, { stroke: '#3f7ab0', 'stroke-width': 3 }), dots.map(([x, y, label]) => [F.circle(X(x), Y(y), 4, { fill: '#26465f', stroke: 'none' }), F.text(X(x), Y(y) + 20, label, { 'font-size': 13 })]), at !== null && F.circle(X(f(at)[0]), Y(f(at)[1]), 7, { fill: '#d9534f', stroke: 'none' }));
    };

    const course = {
        id: 'math-12',
        boss: '♾️ インフィニティドラゴン',
        units: [
            {
                id: 'kansu', emoji: '🪞', title: '【数III】分数関数・無理関数・逆関数', goal: 'グラフを、うつして動かす', foe: '🪞 ギャクカンスウミラー',
                lesson: [
                    { text: '**分数関数 y=[k/x−p]+q**\ny=[k/x] を、x 方向に p、y 方向に q 動かした双曲線。\n**漸近線** は **x=p と y=q**。', lab: { sliders: [{ label: 'p', min: -3, max: 3, value: 1 }, { label: 'q', min: -3, max: 3, value: 2 }], draw: (F, p, q) => ({ fig: F.plane({ size: 6, fns: [x => 2 / (x - p) + q], segments: [[[p, -6], [p, 6]], [[-6, q], [6, q]]] }), text: `漸近線は **x=${signed(p)}** と **y=${signed(q)}**` }) } },
                    { text: '**変形のしかた**\ny=[2x+1/x−1]\n分子を分母でわると、商 2、余り 3\n→ y=**[3/x−1]+2**\n漸近線は x=1、y=2 と読みとれるね。', ask: pick('y=[x+3/x+1] の漸近線は？', 'x=−1、y=1', ['x=1、y=1', 'x=−1、y=3', 'x=−3、y=1'], 'y=[2/x+1]+1 と変形できるよ。') },
                    { text: '**無理関数 y=√{ax}** … 放物線を横にたおして、半分にした形。\n根号の中は 0 以上でないといけないね。\ny=√{x−2} は、y=√x を x 方向に 2 動かしたグラフ。\n定義域は x≧2 だよ。', fig: F => F.plane({ size: 6, fns: [x => Math.sqrt(x), x => Math.sqrt(x - 2)] }) },
                    { text: '**逆関数 f⁻¹(x)** … もとにもどす関数。\n① x について解く　② x と y を入れかえる\nグラフは、もとのグラフと **y=x について対称**。\n**合成関数 (g∘f)(x)=g(f(x))** … f を先に、g をあとに。', fig: F => F.plane({ size: 5, fns: [x => 2 ** x, x => Math.log2(x)], segments: [[[-5, -5], [5, 5]]] }), ask: pick('y=2x+4 の逆関数は？', 'y=[1/2]x−2', ['y=[1/2]x+2', 'y=−2x−4', 'y=2x−4'], 'x=[y−4/2] として、x と y を入れかえるよ。') },
                ],
                questions: [
                    R => { const [k, p, q] = [nonZero(R, 5), nonZero(R, 5), nonZero(R, 5)]; return pick(`y=[${signed(k)}/${linear(1, -p)}]${q > 0 ? '+' : '−'}${Math.abs(q)} の漸近線は？`, `x=${signed(p)}、y=${signed(q)}`, [`x=${signed(-p)}、y=${signed(q)}`, `x=${signed(q)}、y=${signed(p)}`, `x=${signed(p)}、y=${signed(-q)}`, `x=${signed(-p)}、y=${signed(-q)}`], '分母が 0 になる x と、うしろの定数を見よう。'); },
                    R => { const [a, p, k] = [R.int(2, 4), nonZero(R, 4), R.int(1, 5)]; return numbers(`y=[${linear(a, k - a * p)}/${linear(1, -p)}] を y=[□/${linear(1, -p)}]+△ と変形しよう。`, [['□', k, ''], ['、△', a, '']], `分子を分母でわると、商が ${a}、余りが ${k} だよ。`); },
                    R => { const [a, b] = [R.int(2, 5), nonZero(R, 6)]; return pick(`y=${linear(a, b)} の逆関数は？`, `y=[${linear(1, -b)}/${a}]`, [`y=[${linear(1, b)}/${a}]`, `y=${linear(a, -b)}`, `y=[1/${linear(a, b)}]`], `x について解くと x=[y${b > 0 ? '−' : '+'}${Math.abs(b)}/${a}] だよ。`); },
                    R => { const [a, b, c, x] = [R.int(2, 4), R.int(-3, 5), R.int(-3, 3), R.int(-3, 3)]; const inner = a * x + b; return number(`f(x)=${linear(a, b)}、g(x)=${quad(1, 0, c)} のとき、(g∘f)(${signed(x)}) は？`, inner * inner + c, '', `先に f(${signed(x)})=${signed(inner)}。それを g に入れるよ。`); },
                    R => { const p = nonZero(R, 6); return pick(`y=√{${linear(1, -p)}} の定義域は？`, `x≧${signed(p)}`, [`x≦${signed(p)}`, `x≧${signed(-p)}`, 'すべての実数'], '根号の中が 0 以上になる範囲だよ。'); },
                    R => { const n = R.int(2, 7); const p = R.int(1, 5); return number(`√{x+${p}}=${n} を満たす x は？`, n * n - p, '', `両辺を2乗すると x+${p}=${n * n}。もとの式に入れて確かめよう。`); },
                    pick('√{x}=x−2 を解くと？', 'x=4', ['x=1、4', 'x=1', 'x=2'], '2乗すると x²−5x+4=0 で x=1、4。でも x=1 では右辺が −1 になり、成り立たないよ。'),
                    pick('関数と逆関数のグラフの関係は？', '直線 y=x について対称', ['x 軸について対称', 'y 軸について対称', '原点について対称'], 'x と y を入れかえた点どうしだからだね。'),
                ],
            },
            {
                id: 'suretsu-kyokugen', emoji: '🐇', title: '【数III】数列の極限', goal: '限りなく近づく、とは？', foe: '🐇 アキレスラビット',
                lesson: [
                    { text: '**極限** … n を限りなく大きくしたとき、aₙ が一定の値 α に近づくなら\n**lim aₙ=α**（**収束** する）\n近づかないときは **発散**（正の無限大、負の無限大、振動）。', lab: { sliders: [{ label: 'n', min: 1, max: 20, value: 3 }], draw: (F, n) => ({ fig: F.svg(330, 180, '1/n のようす', F.line(30, 150, 320, 150), F.line(30, 10, 30, 160), Array.from({ length: 20 }, (_, i) => F.circle(30 + (i + 1) * 14, 150 - 130 / (i + 1), i + 1 === n ? 7 : 4, { fill: i + 1 === n ? '#d9534f' : '#3f7ab0', stroke: 'none' }))), text: `aₙ=[1/n]\u3000a${String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])}=**${Math.round(1000 / n) / 1000}**\n0 に近づいていくね。` }) } },
                    { text: '**[∞/∞] の形** … 分母の **最高次の項** で、分母と分子をわる。\nlim[3n²+n/n²+5]=lim(3+[1/n])÷(1+[5/n²])=**3**\n[1/n] や [1/n²] は 0 に近づくからだね。', ask: number('lim[4n+1/2n−3] は？', 2, '', '分母と分子を n でわると、4÷2 に近づくよ。') },
                    { text: '**∞−∞ の形** … 根号があれば、分子の有理化。\n√{n+1}−√n=[1/√{n+1}+√n] → **0**\nどちらも限りなく大きくなるのに、差は 0 に近づくんだ。おもしろいね。' },
                    { text: '**等比数列 rⁿ の極限**\nr>1 … ∞ に発散\nr=1 … 1 に収束\n**|r|<1 … 0 に収束**\nr≦−1 … 振動（発散）\n**はさみうちの原理** … aₙ≦cₙ≦bₙ で、aₙ と bₙ がともに α に近づくなら、cₙ も α に近づく。', ask: pick('lim(−[1/2])ⁿ は？', '0', ['−[1/2]', '振動する', '−∞'], '|−[1/2]|<1 だから、符号を変えながら 0 に近づくよ。') },
                ],
                questions: [
                    R => { const [a, b, c, d] = [R.int(1, 6), R.int(1, 9), R.int(1, 6), R.int(1, 9)]; return ratio(`lim[${linear(a, b).replace('x', 'n')}/${linear(c, d).replace('x', 'n')}] は？（n→∞）`, [a, c], [[b, d], [a + b, c + d], [c, a]], `分母と分子を n でわると [${a}/${c}] に近づくよ。`); },
                    R => { const [a, c] = [R.int(1, 6), R.int(1, 6)]; return R.pick([pick(`lim[${a}n+1/n²+${c}] は？（n→∞）`, '0', ['∞', String(a), rat(a, c)], '分母の次数のほうが高いから、0 に近づくよ。'), pick(`lim[n²+${a}/${c === 1 ? '' : c}n+1] は？（n→∞）`, '∞', ['0', rat(1, c), String(a)], '分子の次数のほうが高いから、限りなく大きくなるよ。')]); },
                    R => { const [top, bottom] = R.pick([[1, 2], [2, 3], [3, 2], [-1, 3], [-3, 2], [5, 4], [-2, 1]]); const small = Math.abs(top) < bottom; return pick(`数列 (${rat(top, bottom)})ⁿ は、n→∞ のときどうなる？`, small ? '0 に収束' : top > 0 ? '∞ に発散' : '振動する', ['0 に収束', '1 に収束', '∞ に発散', '振動する'], small ? '|r|<1 だよ。' : top > 0 ? 'r>1 だよ。' : 'r≦−1 だから、符号を変えながら大きくなるよ。'); },
                    R => { const a = R.int(1, 5) * 2; return number(`lim(√{n²+${a}n}−n) は？（n→∞）`, a / 2, '', `分子の有理化で [${a}n/√{n²+${a}n}+n]。n でわると ${a}÷2 だよ。`); },
                    R => { const [a, b] = R.shuffle([2, 3, 4, 5]).slice(0, 2).sort((x, y) => x - y); const k = R.int(2, 7); return number(`lim[${k}·${b}ⁿ+${a}ⁿ/${b}ⁿ−${a}ⁿ] は？（n→∞）`, k, '', `一番大きい ${b}ⁿ で、分母と分子をわるよ。`); },
                    R => { const [p, q] = R.pick([[1, 2], [1, 3], [2, 3], [1, 4]]); const c = R.int(1, 4) * (q - p); return number(`a₁=1、aₙ₊₁=[${p}/${q}]aₙ+${c} の極限値は？`, (c * q) / (q - p), '', `α=[${p}/${q}]α+${c} を解くよ。(aₙ−α) が、公比 [${p}/${q}] の等比数列になるんだ。`); },
                    pick('lim[sin n/n]（n→∞）を求めるのに使うのは？', 'はさみうちの原理', ['因数定理', '分子の有理化', '数学的帰納法'], '−[1/n]≦[sin n/n]≦[1/n] だから、0 にはさまれるよ。'),
                ],
            },
            {
                id: 'mugen-kyusu', emoji: '🐢', title: '【数III】無限級数', goal: '無限にたしても、有限になる', foe: '🐢 ゼノンタートル',
                lesson: [
                    { text: '紙を半分ぬり、残りの半分をぬり…と続けると？\n[1/2]+[1/4]+[1/8]+… は **1** に近づく。\n無限にたしても、限りなく大きくなるとは限らないんだ。', lab: { sliders: [{ label: '回数', min: 1, max: 8, value: 2 }], draw: (F, n) => { const parts = []; let [x, y, w, h] = [50, 10, 200, 200]; for (let i = 0; i < n; i++) { if (i % 2) { h /= 2; parts.push(F.rect(x, y, w, h, { fill: i % 4 === 1 ? '#f7c948' : '#f0932b' })); y += h; } else { w /= 2; parts.push(F.rect(x, y, w, h, { fill: i % 4 ? '#3c9d5d' : '#3f7ab0' })); x += w; } } return { fig: F.svg(300, 220, '半分ずつぬる', F.rect(50, 10, 200, 200, { fill: '#fff' }), parts), text: `ぬった部分 **[${2 ** n - 1}/${2 ** n}]**` }; } } },
                    { text: '**無限級数の和** … 部分和 Sₙ の極限。\n① Sₙ を求める　② n→∞ にする\n**aₙ が 0 に近づかないなら、発散** する。\n注意：aₙ→0 でも、収束するとは限らない。\n1+[1/2]+[1/3]+[1/4]+… は、発散するよ。' },
                    { text: '**無限等比級数** a+ar+ar²+…（a≠0）\n**|r|<1 のとき [a/1−r] に収束**\n|r|≧1 のとき 発散', ask: number('8+4+2+1+… の和は？', 16, '', 'a=8、r=[1/2]。8÷(1−[1/2])=16 だよ。') },
                    { text: '**循環小数も、無限等比級数**\n0.333…=0.3+0.03+0.003+…\n=[0.3/1−0.1]=[1/3]\n0.999… は [0.9/1−0.1]=**1**。ちょうど 1 だよ！', ask: pick('0.1212… を分数にすると？', '[4/33]', ['[12/100]', '[3/25]', '[1/8]'], '[0.12/1−0.01]=[12/99]=[4/33] だね。') },
                ],
                questions: [
                    R => { const [p, q] = R.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]); const a = (q - p) * R.int(1, 5); return number(`初項 ${a}、公比 [${p}/${q}] の無限等比級数の和は？`, (a * q) / (q - p), '', `${a}÷(1−[${p}/${q}]) だよ。`); },
                    R => { const [p, q] = R.pick([[1, 2], [1, 3], [2, 3], [1, 4]]); const a = (q + p) * R.int(1, 4); return number(`初項 ${a}、公比 −[${p}/${q}] の無限等比級数の和は？`, (a * q) / (q + p), '', `${a}÷(1+[${p}/${q}]) だよ。`); },
                    R => { const [name, ok] = R.pick([['1+[1/2]+[1/4]+…', true], ['1+2+4+…', false], ['1−1+1−1+…', false], ['1−[1/3]+[1/9]−…', true], ['1+[3/2]+[9/4]+…', false], ['9+3+1+…', true]]); return pick(`無限等比級数 ${name} は？`, ok ? '収束する' : '発散する', ['収束する', '発散する'], '公比 r が |r|<1 なら収束するよ。'); },
                    R => { const d = R.int(1, 8); return pick(`0.${d}${d}${d}… を分数にすると？`, rat(d, 9), [rat(d, 10), rat(d, 11), rat(d, 99), rat(d + 1, 9)], `[0.${d}/1−0.1]=[${d}/9] だよ。`); },
                    R => { const k = R.int(1, 5); return ratio(`[1/n(n+${k})]=c([1/n]−[1/n+${k}]) と分ける。c は？`, [1, k], [[k, 1], [1, k + 1], [k, k + 1]], `通分すると、分子は ${k} になる。だから [1/${k}] 倍するよ。`); },
                    number('[1/1·2]+[1/2·3]+[1/3·4]+… の和は？', 1, '', 'Sₙ=1−[1/n+1] だから、1 に近づくよ。'),
                    R => { const [h, p, q] = [R.pick([9, 10, 12]), 1, R.pick([2, 3])]; return number(`${h}m の高さから落としたボールが、毎回、前の高さの [${p}/${q}] まではね上がる。止まるまでに動く距離は何m？`, h + (2 * h * p) / (q - p), 'm', `${h}+2(${h}×[1/${q}]+${h}×[1/${q * q}]+…) だよ。上りと下りで2倍だね。`); },
                    pick('無限級数 Σaₙ が収束するとき、必ず言えるのは？', 'lim aₙ=0', ['lim aₙ=1', 'aₙ はすべて正', '公比が1より大きい'], '逆に「lim aₙ=0 なら収束」は、言えないよ。'),
                ],
            },
            {
                id: 'kansu-kyokugen', emoji: '🔭', title: '【数III】関数の極限と連続', goal: 'sin x ÷ x は、1に近づく', foe: '🔭 キンジノメガネ',
                lesson: [
                    { text: '**[0/0] の形** は、約分してから代入する。\nlim[x²−4/x−2]（x→2）\n=lim(x+2)=**4**\n因数分解、有理化をまず試そう。', ask: number('lim[x²−1/x−1]（x→1）は？', 2, '', '(x+1) に x=1 を入れるよ。') },
                    { text: '**右側極限と左側極限**\nx→a+0 … 右から近づく\nx→a−0 … 左から近づく\n[1/x] は x→+0 で **∞**、x→−0 で **−∞**\n両方が同じ値のときだけ、極限値があると言うよ。', fig: F => F.plane({ size: 5, fns: [x => 1 / x] }) },
                    { text: '**一番大切な極限**\n**lim[sin x/x]=1**（x→0、x は弧度）\n中心角 x のおうぎ形を、2つの三角形ではさんで示すよ。', lab: { sliders: [{ label: '角度', min: 5, max: 90, step: 5, value: 60, unit: '°' }], draw: (F, d) => { const x = rad(d); const p = [60 + 180 * Math.cos(x), 210 - 180 * Math.sin(x)]; return { fig: F.svg(320, 230, 'sin と弧の長さ', F.path(`M240 210 A180 180 0 0 0 ${p[0]} ${p[1]} L60 210 Z`, { fill: '#dcebf7' }), F.line(p[0], p[1], p[0], 210, { stroke: '#d9534f', 'stroke-width': 4 })), text: `sin x=${Math.sin(x).toFixed(4)}（赤い線）\nx=${x.toFixed(4)}（弧の長さ）\n比は **${(Math.sin(x) / x).toFixed(4)}**` }; } } },
                    { text: '**ネイピア数 e=2.718…**\n**lim(1+h)^{1/h}=e**（h→0）\nlim[eˣ−1/x]=1（x→0）\n**連続** … lim f(x)=f(a)（x→a）が成り立つこと。グラフがつながっている。\n**中間値の定理** … 連続なら、f(a) と f(b) の間の値を、必ずとる。', ask: pick('f(1)=−2、f(2)=3 で f(x) が連続。1と2の間に言えることは？', 'f(x)=0 の解が、少なくとも1つある', ['解は、必ず1つだけ', '解はない', '最大値は3'], '−2 と 3 の間の 0 を、必ず通るからだね。') },
                ],
                questions: [
                    R => { const [a, b] = [nonZero(R, 5), nonZero(R, 5)]; return number(`lim[${quad(1, b - a, -a * b)}/${linear(1, -a)}]（x→${signed(a)}）は？`, a + b, '', `分子は (${linear(1, -a)})(${linear(1, b)}) と因数分解できるよ。`); },
                    R => { const [a, b] = [R.int(1, 6), R.int(1, 6)]; return ratio(`lim[sin ${a === 1 ? '' : a}x/${b === 1 ? '' : b}x]（x→0）は？`, [a, b], [[b, a], [1, 1], [1, b]], `[sin ${a === 1 ? '' : a}x/${a === 1 ? '' : a}x] が 1 に近づく。残りは [${a}/${b}] だよ。`); },
                    R => { const a = R.int(1, 5); return pick(`lim[√{x+${a * a}}−${a}/x]（x→0）は？`, `[1/${2 * a}]`, [`[1/${a}]`, '0', String(2 * a), '1'], `分子を有理化すると [1/√{x+${a * a}}+${a}] になるよ。`); },
                    quiz([['lim[1/x]（x→+0）', '∞'], ['lim[1/x]（x→−0）', '−∞'], ['lim[1/x]（x→∞）', '0'], ['lim[sin x/x]（x→0）', '1']], c => `${c} は？`),
                    R => { const a = R.int(2, 6); return pick(`lim(1+[${a}/n])ⁿ（n→∞）は？`, `e${sup(a)}`, ['e', `${a}e`, '1'], `[${a}/n]=h とおくと、(1+h)^{1/h} の ${a}乗になるよ。`); },
                    number('lim[1−cos x/x²]（x→0）は？ 小数で答えよう。', 0.5, '', '分母と分子に (1+cos x) をかけると、(sin x÷x)²×[1/1+cos x] で [1/2] だよ。'),
                    R => { const k = R.int(2, 6); return number(`x≠${k} で f(x)=[x²−${k * k}/x−${k}]、f(${k})=c とする。f(x) が x=${k} で連続になる c は？`, 2 * k, '', `x→${k} のときの極限値と、同じにすればいいね。`); },
                    order('方程式 f(x)=0 が、1と2の間に解をもつことを示す順は？', ['f(x) が連続であることを確かめる', 'f(1) と f(2) を計算する', '符号がちがうことを確かめる', '中間値の定理から、解があると言う'], '「連続」を確かめるのを、忘れないようにね。'),
                ],
            },
            {
                id: 'bibun-koshiki', emoji: '⛓️', title: '【数III】積・商・合成関数の微分', goal: '微分の道具を、そろえる', foe: '⛓️ ゴウセイチェーン',
                lesson: [
                    { text: '**積の微分** … **(fg)′=f′g+fg′**\n**商の微分** … **(f÷g)′=[f′g−fg′/g²]**\n「前だけ微分、うしろだけ微分」とリズムで覚えよう。\n商は、分子がひき算。順番に注意だよ。', ask: pick('(x²+1)(x+3) を微分すると？', '3x²+6x+1', ['2x', '2x·1', '3x²+6x+3'], '2x(x+3)+(x²+1)·1 だね。') },
                    { text: '**合成関数の微分**（チェーンルール）\n**[dy/dx]=[dy/du]·[du/dx]**\n「**外を微分×中を微分**」\ny=(3x+1)⁵ → 5(3x+1)⁴×3=**15(3x+1)⁴**', ask: number('y=(2x+1)³ の、x=0 での微分係数は？', 6, '', 'y′=3(2x+1)²×2。x=0 で 6 だよ。') },
                    { text: '**xʳ の微分** … r が分数やマイナスでも同じ！\n**(xʳ)′=rx^{r−1}**\n√x=x^{1/2} → [1/2√x]\n[1/x]=x^{−1} → −[1/x²]' },
                    { text: '**逆関数の微分** … [dy/dx]=1÷[dx/dy]\n**陰関数の微分** … x²+y²=25 を、そのまま x で微分\n2x+2y[dy/dx]=0 → [dy/dx]=−[x/y]\n点(3, 4) での接線の傾きは −[3/4]。半径と垂直だね。', fig: F => curve(F, '円と接線', t => [5 * Math.cos(t), 5 * Math.sin(t)], [0, 2 * Math.PI], { size: 7, dots: [[3, 4, '']], lines: [[[0, 0], [3, 4]], [[-1, 7], [7, 1]]] }) },
                ],
                questions: [
                    R => { const [a, b, c] = [R.int(1, 4), nonZero(R, 5), nonZero(R, 5)]; return pick(`y=(x²${b > 0 ? '+' : '−'}${Math.abs(b)})(${linear(a, c)}) を微分すると？`, quad(3 * a, 2 * c, a * b), [poly([[2 * a, 'x']]), quad(3 * a, 2 * c, -a * b), quad(a, 2 * c, a * b), quad(3 * a, c, a * b)], `2x(${linear(a, c)})+(x²${b > 0 ? '+' : '−'}${Math.abs(b)})·${a} を整理するよ。`); },
                    R => { const [a, b, n] = [R.int(2, 5), nonZero(R, 5), R.int(3, 6)]; return pick(`y=(${linear(a, b)})${sup(n)} を微分すると？`, `${a * n}(${linear(a, b)})${sup(n - 1)}`, [`${n}(${linear(a, b)})${sup(n - 1)}`, `${a * n}(${linear(a, b)})${sup(n)}`, `${a}(${linear(a, b)})${sup(n - 1)}`], `外の微分 ${n}(…)${sup(n - 1)} に、中の微分 ${a} をかけるよ。`); },
                    R => { const a = R.int(1, 6); return pick(`y=[x/x+${a}] を微分すると？`, `[${a}/(x+${a})²]`, [`[−${a}/(x+${a})²]`, `[1/(x+${a})²]`, '1', `[2x+${a}/(x+${a})²]`], `分子は 1·(x+${a})−x·1=${a} だよ。`); },
                    quiz([['√x', '[1/2√x]'], ['[1/x]', '−[1/x²]'], ['x√x', '[3/2]√x'], ['[1/x²]', '−[2/x³]']], c => `y=${c} を微分すると？`),
                    R => { const [a, k] = [R.int(1, 4), R.int(1, 3)]; const root = k; const c = root * root; return ratio(`y=√{${2 * a}x+${c}} の、x=0 での微分係数は？`, [a, root], [[2 * a, root], [a, 2 * root], [1, 2 * root]], `y′=[${2 * a}/2√{${2 * a}x+${c}}]。x=0 を入れるよ。`); },
                    R => { const [x, y, r] = R.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); return ratio(`円 x²+y²=${r * r} 上の点(${x}, ${y}) での、接線の傾きは？`, [-x, y], [[x, y], [-y, x], [y, x]], `[dy/dx]=−[x/y] だよ。`); },
                    R => { const [f, df, g, dg] = [R.int(1, 5), R.int(-4, 4), R.int(1, 5), R.int(-4, 4)]; return number(`f(1)=${f}、f′(1)=${signed(df)}、g(1)=${g}、g′(1)=${signed(dg)} のとき、y=f(x)g(x) の x=1 での微分係数は？`, df * g + f * dg, '', `f′g+fg′=${paren(df)}×${g}+${f}×${paren(dg)} だよ。`); },
                ],
            },
            {
                id: 'bibun-iroiro', emoji: '🎢', title: '【数III】三角・指数・対数関数の微分', goal: '微分しても変わらない eˣ', foe: '🎢 イーエックスコースター',
                lesson: [
                    { text: '**三角関数の微分**\n**(sin x)′=cos x**\n**(cos x)′=−sin x**\n**(tan x)′=[1/cos²x]**\nsin → cos → −sin → −cos → sin。4回でもとにもどるよ。', ask: pick('y=sin 3x を微分すると？', '3cos 3x', ['cos 3x', '−3cos 3x', '3sin 3x'], '外を微分して cos 3x。中の微分 3 をかけるよ。') },
                    { text: '**eˣ は、微分しても eˣ！**\nグラフのどの点でも、**高さと傾きが同じ**。\n(e^{ax})′=ae^{ax}\n(aˣ)′=aˣlog a', lab: { sliders: [{ label: 'x', min: -3, max: 1.5, step: 0.5, value: 0 }], draw: (F, x) => { const y = Math.exp(x); return { fig: F.plane({ size: 5, fns: [t => Math.exp(t), t => y * (t - x) + y], marks: [[x, y, '']] }), text: `高さ **${y.toFixed(2)}**\u3000接線の傾き **${y.toFixed(2)}**` }; } } },
                    { text: '**対数関数の微分**（底が e の **自然対数**）\n**(log x)′=[1/x]**\n**(log|f(x)|)′=[f′(x)/f(x)]**\nlog(x²+1) → [2x/x²+1]', ask: pick('y=log 5x を微分すると？', '[1/x]', ['[5/x]', '[1/5x]', '5log x'], 'log 5x=log 5+log x。定数は消えるから [1/x] だよ。') },
                    { text: '**対数微分法** … 両辺の対数をとってから微分。\ny=xˣ（x>0）\nlog y=x log x\n[y′/y]=log x+1\ny′=xˣ(log x+1)\n**第2次導関数 y″** … もう1回微分したもの。' },
                ],
                questions: [
                    quiz([['sin x', 'cos x'], ['cos x', '−sin x'], ['tan x', '[1/cos²x]'], ['eˣ', 'eˣ'], ['log x', '[1/x]']], c => `y=${c} を微分すると？`),
                    R => { const a = R.int(2, 7); const [name, right, wrongs] = R.pick([['sin', `${a}cos ${a}x`, [`cos ${a}x`, `−${a}cos ${a}x`, `${a}sin ${a}x`]], ['cos', `−${a}sin ${a}x`, [`${a}sin ${a}x`, `−sin ${a}x`, `−${a}cos ${a}x`]]]); return pick(`y=${name} ${a}x を微分すると？`, right, wrongs, `中の微分 ${a} を、忘れずにかけるよ。`); },
                    R => { const k = R.pick([2, 3, 4, 5, -1, -2, -3]); return pick(`y=${exp(k)} を微分すると？`, times(k, exp(k)), [exp(k), times(-k, exp(k)), times(k, `x${exp(k)}`), times(k, 'eˣ')], '中の微分を、前にかけるよ。'); },
                    R => { const a = R.int(1, 9); return pick(`y=log(x²+${a}) を微分すると？`, `[2x/x²+${a}]`, [`[1/x²+${a}]`, '[1/2x]', `[x/x²+${a}]`], '[f′/f] の形だね。'); },
                    R => { const [name, right, wrongs, why] = R.pick([['xeˣ', '(x+1)eˣ', ['eˣ', 'xeˣ', '(x−1)eˣ'], '1·eˣ+x·eˣ だよ。'], ['x log x', 'log x+1', ['[1/x]', 'log x', '1'], '1·log x+x·[1/x] だよ。'], ['x sin x', 'sin x+x cos x', ['cos x', 'sin x−x cos x', 'x cos x'], '積の微分だよ。'], ['eˣcos x', 'eˣ(cos x−sin x)', ['−eˣsin x', 'eˣ(cos x+sin x)', 'eˣcos x'], '積の微分だよ。'], ['sin²x', '2sin x cos x', ['cos²x', '2sin x', '2cos x'], '外が2乗、中が sin x の合成関数だよ。']]); return pick(`y=${name} を微分すると？`, right, wrongs, why); },
                    R => { const n = R.int(1, 12); return pick(`y=sin x を ${n}回微分すると？`, ['sin x', 'cos x', '−sin x', '−cos x'][n % 4], ['sin x', 'cos x', '−sin x', '−cos x'], `4回でもとにもどる。${n}÷4 の余りは ${n % 4} だよ。`); },
                    R => { const k = R.int(2, 5); return number(`y=${exp(k)} の第2次導関数の、x=0 での値は？`, k * k, '', `y″=${k * k}${exp(k)}。e⁰=1 だよ。`); },
                    pick('eˣ のグラフの、点(0, 1) での接線の傾きは？', '1', ['e', '0', '[1/e]'], '高さと傾きが、いつも同じ関数だよ。'),
                ],
            },
            {
                id: 'zogen', emoji: '🏔️', title: '【数III】接線とグラフの凹凸', goal: '曲がり方まで、調べる', foe: '🏔️ ヘンキョクテング',
                lesson: [
                    { text: '**接線** … y−f(a)=f′(a)(x−a)\n**法線** … 接点を通り、接線に垂直な直線。傾きは −[1/f′(a)]\ny=log x の x=1 での接線は、傾き1で点(1, 0) を通る\n→ **y=x−1**', fig: F => F.plane({ size: 5, fns: [x => Math.log(x), x => x - 1], marks: [[1, 0, '']] }) },
                    { text: '**平均値の定理**\na と b の間に、**[f(b)−f(a)/b−a]=f′(c)** となる c がある。\n平均の速さが 60km/h なら、どこかで必ず、ちょうど 60km/h だった瞬間がある、ということだね。' },
                    { text: '**第2次導関数 y″ で、曲がり方が分かる**\ny″>0 … **下に凸**（お茶わんの形）\ny″<0 … **上に凸**（山の形）\n凹凸が入れかわる点が **変曲点**。', lab: { sliders: [{ label: 'x', min: -2, max: 2, step: 0.5, value: -1 }], draw: (F, x) => { const y = x ** 3 - 3 * x; const m = 3 * x * x - 3; return { fig: F.plane({ size: 4, yMax: 5, fns: [t => t ** 3 - 3 * t, t => m * (t - x) + y], marks: [[x, y, '']] }), text: `y=x³−3x、y″=6x=${signed(6 * x)}\n**${x > 0 ? '下に凸' : x < 0 ? '上に凸' : '変曲点！'}**` }; } } },
                    { text: '**グラフをかく順序**\n① 定義域と対称性\n② y′ で増減と極値\n③ y″ で凹凸と変曲点\n④ 漸近線（x→±∞、分母が 0 の所）\n⑤ 軸との交点', ask: pick('y=x⁴ は、x=0 で y″=0。変曲点？', 'ちがう。前後で凹凸が変わらない', ['変曲点', '極大になる点', '漸近線'], 'y″=12x² は、0 の前後どちらでも正だね。') },
                ],
                questions: [
                    R => { const a = R.int(1, 5); return pick(`y=log x の、x=${a === 1 ? 'e' : `e${sup(a)}`} での接線の傾きは？`, a === 1 ? '[1/e]' : `[1/e${sup(a)}]`, [a === 1 ? 'e' : `e${sup(a)}`, String(a), '1'], 'y′=[1/x] に代入するよ。'); },
                    R => { const k = R.int(1, 5); return pick(`y=${exp(k)} の、x=0 での接線は？`, `y=${linear(k, 1)}`, [`y=${linear(k, 0)}`, `y=${linear(1, k + 1)}`, `y=${linear(-k, 1)}`], `点(0, 1) を通り、傾き ${k} だよ。`); },
                    R => { const [a, b] = [R.int(-3, 3) * 3, R.int(-5, 5)]; return numbers(`y=${poly([[1, 'x³'], [a, 'x²'], [b, 'x']])} の変曲点の x 座標は？`, [['x=', -a / 3, '']], `y″=${linear(6, 2 * a)}=0 を解くよ。`, F => F.plane({ size: 6, yMax: 60, yStep: 20, fns: [x => x ** 3 + a * x * x + b * x] })); },
                    R => { const [name, x, y2] = R.pick([['x³', 2, 12], ['x³', -1, -6], ['eˣ', 0, 1], ['log x', 1, -1], ['x⁴', 1, 12], ['sin x', 1, -0.84]]); return pick(`y=${name} は、x=${signed(x)} の近くで、どんな形？`, y2 > 0 ? '下に凸' : '上に凸', ['下に凸', '上に凸', '変曲点'], `y″ の符号が${y2 > 0 ? '正' : '負'}だよ。`); },
                    pick('y=xeˣ の極小値は？', '−[1/e]', ['0', '−1', 'e'], 'y′=(x+1)eˣ=0 から x=−1。y=−e⁻¹ だよ。'),
                    pick('y=[x²+1/x] の漸近線は？', 'x=0 と y=x', ['x=0 と y=0', 'y=x だけ', 'x=1 と y=1'], 'y=x+[1/x] だから、x→±∞ で y=x に近づくよ。'),
                    R => { const [a, b] = [R.int(0, 3), R.int(4, 8)]; return number(`f(x)=x² で、x が ${a} から ${b} までの平均変化率と、f′(c) が等しい。c は？`, (a + b) / 2, '', `平均変化率は ${a + b}。2c=${a + b} だよ。`); },
                    quiz([['y′>0', '増加している'], ['y′<0', '減少している'], ['y″>0', '下に凸'], ['y″<0', '上に凸']], c => `ある範囲で、いつも ${c}。グラフは？`),
                ],
            },
            {
                id: 'bibun-oyo', emoji: '🥫', title: '【数III】微分の応用', goal: '最も材料が少ない、缶の形', foe: '🥫 サイテキカンヅメ',
                lesson: [
                    { text: '**最大・最小** … 極値と、区間のはしの値をくらべる。\n底の半径 x、高さ h の缶。体積が 1 のとき、表面積が最小になるのは **h=2x**、つまり **直径と高さが同じ** とき！', lab: { sliders: [{ label: '半径', min: 3, max: 10, value: 4 }], draw: (F, r) => { const x = r / 10; const h = 1 / (Math.PI * x * x); const s = 2 * Math.PI * x * x + 2 / x; const k = 70; return { fig: F.svg(320, 270, '缶の形', F.rect(160 - x * k, 250 - h * k, 2 * x * k, h * k, { fill: '#dcebf7' })), text: `半径 ${x.toFixed(1)}、高さ ${h.toFixed(2)}\n表面積 **${s.toFixed(2)}**` }; } } },
                    { text: '**不等式の証明** … 差を f(x) とおき、増減を調べる。\nx>0 のとき eˣ>1+x\nf(x)=eˣ−1−x、f′(x)=eˣ−1>0\nf は増加し、f(0)=0 だから f(x)>0。証明できた！' },
                    { text: '**方程式の実数解の個数**\nf(x)=k の解の個数は、y=f(x) と、横線 y=k の **交点の数**。', lab: { sliders: [{ label: 'k', min: -3, max: 3, value: 0 }], draw: (F, k) => ({ fig: F.plane({ size: 4, fns: [x => x ** 3 - 3 * x, () => k] }), text: `x³−3x=${signed(k)} の実数解は **${Math.abs(k) < 2 ? 3 : Math.abs(k) === 2 ? 2 : 1}個**` }) } },
                    { text: '**速度と加速度** … 位置を時間で微分すると速度、もう1回微分すると加速度。\nv=[dx/dt]　a=[dv/dt]\n**近似式** … h が 0 に近いとき f(a+h)≒f(a)+f′(a)h\n(1+x)ⁿ≒1+nx（x が 0 に近いとき）', ask: number('近似式を使うと、1.01⁵ は約いくつ？', 1.05, '', '1+5×0.01=1.05。本当の値は 1.0510…だよ。') },
                ],
                questions: [
                    R => { const [n, h] = [R.int(3, 9), R.pick([0.01, 0.002, 0.001])]; return number(`(1+x)ⁿ≒1+nx を使うと、${Kit.round(1 + h)}${sup(n)} は約いくつ？`, 1 + n * h, '', `1+${n}×${h} だよ。`); },
                    R => { const [a, b, t] = [R.int(1, 3), R.int(1, 6), R.int(1, 5)]; return numbers(`数直線上の点の位置が x=${poly([[a, 't³'], [-b, 't²']])} のとき、t=${t} での速度と加速度は？`, [['速度', 3 * a * t * t - 2 * b * t, ''], ['、加速度', 6 * a * t - 2 * b, '']], `v=${poly([[3 * a, 't²'], [-2 * b, 't']])}、a=${poly([[6 * a, 't'], [-2 * b, '']])} だよ。`); },
                    R => { const k = R.pick([-3, -2, -1, 0, 1, 2, 3]); return number(`方程式 x³−3x=${signed(k)} の、異なる実数解は何個？`, Math.abs(k) < 2 ? 3 : Math.abs(k) === 2 ? 2 : 1, '個', 'y=x³−3x の極大値は 2、極小値は −2 だよ。', F => F.plane({ size: 4, fns: [x => x ** 3 - 3 * x] })); },
                    R => { const a = R.int(1, 6); return pick(`x>0 で、y=x−${a === 1 ? '' : a}log x が最小になる x は？`, String(a), [String(a + 1), 'e', rat(1, a + 1), '1'], `y′=1−[${a}/x]=0 から x=${a} だよ。`); },
                    pick('0≦x≦π で、y=x+2cos x が極大になる x は？', '[π/6]', ['[5π/6]', '[π/3]', '[π/2]'], 'y′=1−2sin x=0 から sin x=[1/2]。x=[π/6] の前後で、正から負に変わるよ。'),
                    order('x>0 で log x<x を証明する順は？', ['f(x)=x−log x とおく', 'f′(x)=1−[1/x] を求める', '増減表から、x=1 で最小値 1 と分かる', 'f(x)≧1>0 だから、log x<x'], '差をとって、最小値が正であることを示すんだね。'),
                    R => { const r = R.int(2, 6); const k = R.int(1, 3); return number(`半径 r の円の面積は πr²。半径が毎秒 ${k}cm のびるとき、r=${r}cm の瞬間、面積は毎秒 何π cm² ふえる？`, 2 * r * k, 'π cm²', `[dS/dt]=2πr·[dr/dt]=2π×${r}×${k} だよ。`); },
                ],
            },
            {
                id: 'futei-sekibun', emoji: '🧩', title: '【数III】置換積分と部分積分', goal: '合成と積を、逆にたどる', foe: '🧩 チカンパズラー',
                lesson: [
                    { text: '**基本の公式**（C は積分定数）\n∫xʳdx=[1/r+1]x^{r+1}+C（r≠−1）\n**∫[1/x]dx=log|x|+C**\n∫eˣdx=eˣ+C\n∫sin x dx=**−cos x**+C\n∫cos x dx=sin x+C', ask: pick('∫cos x dx は？', 'sin x+C', ['−sin x+C', 'cos x+C', '−cos x+C'], '微分して cos x になるのは sin x だね。') },
                    { text: '**中が1次式のとき**\n∫f(ax+b)dx=**[1/a]**F(ax+b)+C\n∫e^{3x}dx=[1/3]e^{3x}+C\n∫(2x+1)⁴dx=[1/10](2x+1)⁵+C\n微分して確かめると、まちがえないよ。' },
                    { text: '**置換積分** … 合成関数の微分の逆。\n∫2x(x²+1)³dx\nt=x²+1 とおくと dt=2x dx\n=∫t³dt=[1/4]t⁴+C=[1/4](x²+1)⁴+C\n**∫[f′(x)/f(x)]dx=log|f(x)|+C**', ask: pick('∫[2x/x²+3]dx は？', 'log(x²+3)+C', ['[1/x²+3]+C', '2log x+C', '[x²/x²+3]+C'], '分子が、分母の微分になっているね。') },
                    { text: '**部分積分** … 積の微分の逆。\n**∫fg′dx=fg−∫f′g dx**\n∫xeˣdx=xeˣ−∫eˣdx=(x−1)eˣ+C\n∫log x dx=x log x−x+C（1×log x と見る！）\n微分すると簡単になるほうを f にしよう。' },
                ],
                questions: [
                    quiz([['eˣ', 'eˣ+C'], ['sin x', '−cos x+C'], ['cos x', 'sin x+C'], ['[1/x]', 'log|x|+C'], ['[1/cos²x]', 'tan x+C']], c => `${c} の不定積分は？`),
                    R => { const a = R.int(2, 6); const [f, F1, F2] = R.pick([[`e${sup(`${a}x`)}`, `[1/${a}]e${sup(`${a}x`)}+C`, `${a}e${sup(`${a}x`)}+C`], [`cos ${a}x`, `[1/${a}]sin ${a}x+C`, `${a}sin ${a}x+C`], [`sin ${a}x`, `−[1/${a}]cos ${a}x+C`, `${a}cos ${a}x+C`]]); return pick(`∫${f} dx は？`, F1, [F2, F1.startsWith('−') ? F1.slice(1) : `−${F1}`, `${f}+C`], `微分すると ${a} が前に出る。だから [1/${a}] をかけておくよ。`); },
                    R => { const [a, b, n] = [R.int(2, 4), nonZero(R, 5), R.int(3, 5)]; return pick(`∫(${linear(a, b)})${sup(n)}dx は？`, `[1/${a * (n + 1)}](${linear(a, b)})${sup(n + 1)}+C`, [`[1/${n + 1}](${linear(a, b)})${sup(n + 1)}+C`, `${a * n}(${linear(a, b)})${sup(n - 1)}+C`, `[${a}/${n + 1}](${linear(a, b)})${sup(n + 1)}+C`], `[1/${n + 1}] と、中の微分の逆数 [1/${a}] をかけるよ。`); },
                    R => { const [a, n] = [R.int(1, 9), R.int(2, 6)]; return pick(`∫2x(x²+${a})${sup(n)}dx は？`, `[1/${n + 1}](x²+${a})${sup(n + 1)}+C`, [`(x²+${a})${sup(n + 1)}+C`, `[1/${n}](x²+${a})${sup(n)}+C`, `[x²/${n + 1}](x²+${a})${sup(n + 1)}+C`], `t=x²+${a} とおくと、∫t${sup(n)}dt だよ。`); },
                    R => { const a = R.int(1, 9); return pick(...R.pick([[`∫[1/x+${a}]dx は？`, `log|x+${a}|+C`, [`−[1/(x+${a})²]+C`, `log|x|+${a}+C`, `[1/${a}]log|x|+C`], '分子が、分母の微分だよ。'], ['∫tan x dx は？', '−log|cos x|+C', ['log|cos x|+C', '[1/cos²x]+C', 'log|sin x|+C'], 'tan x=[sin x/cos x]。cos x の微分は −sin x だよ。'], [`∫[eˣ/eˣ+${a}]dx は？`, `log(eˣ+${a})+C`, [`eˣlog ${a === 1 ? 2 : a}+C`, `[1/eˣ+${a}]+C`, `x+${a}+C`], '分子が、分母の微分だよ。']])); },
                    R => pick(...R.pick([['∫xeˣdx は？', '(x−1)eˣ+C', ['(x+1)eˣ+C', '[1/2]x²eˣ+C', 'xeˣ+C'], 'f=x、g′=eˣ として、部分積分だよ。'], ['∫x cos x dx は？', 'x sin x+cos x+C', ['x sin x−cos x+C', '[1/2]x²sin x+C', '−x sin x+C'], 'x sin x−∫sin x dx だよ。'], ['∫log x dx は？', 'x log x−x+C', ['[1/x]+C', 'x log x+C', 'x log x+x+C'], '1×log x と見て、部分積分だよ。']])),
                    R => { const [p, q] = [R.int(1, 3), R.int(5, 8)]; const d = q - p; return pick(`∫[1/(x+${p})(x+${q})]dx をするとき、[1/(x+${p})(x+${q})] を分けると？`, `[1/${d}]([1/x+${p}]−[1/x+${q}])`, [`[1/x+${p}]+[1/x+${q}]`, `[1/${d}]([1/x+${q}]−[1/x+${p}])`, `${d}([1/x+${p}]+[1/x+${q}])`], '**部分分数分解** で、2つの log にするよ。'); },
                    pick('∫sin²x dx を求めるときに、使う式は？', 'sin²x=[1−cos 2x/2]', ['sin²x=1+cos²x', 'sin²x=2sin x cos x', 'sin²x=[1+cos 2x/2]'], '次数を下げてから積分するよ。'),
                ],
            },
            {
                id: 'tei-sekibun', emoji: '🧱', title: '【数III】定積分と区分求積法', goal: '長方形を、無限に細くする', foe: '🧱 クブンブロック',
                lesson: [
                    { text: '**定積分** … F(b)−F(a)\n∫₀^{π}sin x dx=−cos π+cos 0=1+1=**2**\nsin の山1つの面積が、ちょうど 2 になるなんて、きれいだね。', ask: number('∫₀¹2x dx は？', 1, '', '2x の積分は x²。1−0=1 だよ。') },
                    { text: '**定積分の置換積分** … 範囲も、t の範囲に変える！\n∫₀¹2x(x²+1)³dx\nt=x²+1 とおくと、x：0→1 のとき t：**1→2**\n=∫₁²t³dt=[15/4]\n**√{a²−x²}** があれば **x=a sin θ** とおくよ。' },
                    { text: '**偶関数・奇関数**\n偶関数（y 軸対称）… ∫₋ₐᵃf dx=2∫₀ᵃf dx\n奇関数（原点対称）… ∫₋ₐᵃf dx=**0**\nx³、sin x は奇関数。x²、cos x は偶関数だよ。', ask: number('∫₋₁¹(x³+x)dx は？', 0, '', '奇関数だから、左右で打ち消し合うね。') },
                    { text: '**区分求積法**\n**lim[1/n]Σf([k/n])=∫₀¹f(x)dx**\n幅 [1/n] の長方形を集めた面積が、定積分になる。', lab: { sliders: [{ label: '長方形の数', min: 2, max: 30, step: 2, value: 4 }], draw: (F, n) => { const sum = Array.from({ length: n }, (_, i) => ((i + 1) / n) ** 2 / n).reduce((a, b) => a + b, 0); return { fig: F.svg(300, 230, '区分求積', F.line(30, 210, 285, 210), F.line(30, 10, 30, 210), Array.from({ length: n }, (_, i) => F.rect(30 + (i / n) * 230, 210 - ((i + 1) / n) ** 2 * 190, 230 / n, ((i + 1) / n) ** 2 * 190, { fill: '#9ecbf0', 'stroke-width': 1 })), F.path(Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${30 + (i / 40) * 230} ${210 - (i / 40) ** 2 * 190}`).join(' '), { stroke: '#d9534f', 'stroke-width': 3 })), text: `y=x² の 0 から 1 まで\n長方形の合計 **${sum.toFixed(4)}** → [1/3]` }; } } },
                ],
                questions: [
                    R => { const [name, answer, why] = R.pick([['∫₀^{π}sin x dx', 2, '−cos π+cos 0=1+1 だよ。'], ['∫₀^{π/2}cos x dx', 1, 'sin [π/2]−sin 0=1 だよ。'], ['∫₁ᵉ[1/x]dx', 1, 'log e−log 1=1 だよ。'], ['∫₀^{π}cos x dx', 0, 'sin π−sin 0=0 だよ。'], ['∫₀^{π/2}sin x dx', 1, '−cos [π/2]+cos 0=1 だよ。']]); return number(`${name} は？`, answer, '', why); },
                    R => { const n = R.int(2, 6); return ratio(`lim[1/n]Σ([k/n])${sup(n)}（k=1 から n まで、n→∞）は？`, [1, n + 1], [[1, n], [1, n + 2], [n, n + 1]], `∫₀¹x${sup(n)}dx=[1/${n + 1}] だよ。`); },
                    R => { const [a, b] = [R.int(1, 3), R.int(1, 5)]; return number(`∫₋₁¹(${poly([[a, 'x³'], [3 * b, 'x²'], [2, 'x']])})dx は？`, 2 * b, '', `奇関数の部分は 0。2∫₀¹${3 * b}x²dx だけ計算すればいいね。`); },
                    R => { const [a, c] = [R.int(1, 3), R.int(1, 3)]; return numbers(`∫₀${sup(a)}2x(x²+${c})²dx で、t=x²+${c} とおくと、t の範囲は？`, [['', c, ' から '], ['', a * a + c, '']], `x=0 のとき t=${c}、x=${a} のとき t=${a * a + c} だよ。`); },
                    quiz([['x³', '奇関数'], ['cos x', '偶関数'], ['eˣ', 'どちらでもない']], c => `y=${c} は？`),
                    R => { const a = R.int(2, 8); return pick(`∫₀${sup(a)}√{${a * a}−x²}dx は？`, a === 2 ? 'π' : `${rat(a * a, 4).replace('/', 'π/').replace(/^(\d+)$/, '$1π')}`, [`${a * a}π`, rat(a * a * a, 3), `${2 * a}π`], `半径 ${a} の円の、4分の1の面積だよ。`); },
                    pick('∫₀¹xeˣdx は？', '1', ['e', 'e−1', '0'], '(x−1)eˣ に 1 と 0 を入れて、0−(−1)=1 だよ。'),
                    pick('∫₀^{x}f(t)dt を x で微分すると？', 'f(x)', ['f(t)', 'f′(x)', 'f(x)−f(0)'], '積分したものを微分すると、もとにもどるね。'),
                ],
            },
            {
                id: 'menseki-taiseki', emoji: '🏺', title: '【数III】面積・体積・曲線の長さ', goal: '球の体積の公式を、自分で導く', foe: '🏺 カイテンツボ',
                lesson: [
                    { text: '**2曲線の間の面積** … ∫（上−下）dx\ny=sin x と y=cos x は、[π/4] で交わるね。\n**楕円 [x²/a²]+[y²/b²]=1 の面積は πab**。円をのばした形だよ。', ask: number('楕円 [x²/9]+[y²/4]=1 の面積は、何π？', 6, 'π', 'π×3×2 だよ。') },
                    { text: '**体積** … 断面積 S(x) を積分する。\n**V=∫ₐᵇS(x)dx**\nうすい板を、たくさん重ねるイメージだね。\n**x 軸のまわりの回転体** … 断面は円\n**V=π∫ₐᵇy²dx**' },
                    { text: '**球の体積を導こう**\ny=√{r²−x²} を x 軸のまわりに回す。\nV=π∫₋ᵣʳ(r²−x²)dx=2π(r³−[r³/3])=**[4/3]πr³**\n中学で覚えた公式が、証明できた！', lab: { sliders: [{ label: '板の数', min: 2, max: 30, step: 2, value: 6 }], draw: (F, n) => { const slices = Array.from({ length: n }, (_, i) => { const x = -1 + (2 * i + 1) / n; return Math.sqrt(1 - x * x); }); const v = slices.reduce((a, y) => a + y * y * (2 / n), 0); return { fig: F.svg(300, 240, '球をうすい板に分ける', slices.map((y, i) => F.rect(50 + (i * 200) / n, 120 - y * 100, 200 / n, y * 200, { fill: '#9ecbf0', 'stroke-width': 1 })), F.circle(150, 120, 100, { fill: 'none', stroke: '#d9534f' })), text: `板の体積の合計 **${v.toFixed(3)}π** → [4/3]π` }; } } },
                    { text: '**曲線の長さ**\n**L=∫ₐᵇ√{1+(y′)²}dx**\n小さな直角三角形の斜辺を、集めるんだ。\n媒介変数なら L=∫√{(dx/dt)²+(dy/dt)²}dt\n速さを時間で積分すると、**道のり** になるのと同じだね。', ask: pick('直線 y=[4/3]x の、0≦x≦3 の長さは？', '5', ['4', '7', '3'], '1+[16/9]=[25/9] の平方根は [5/3]。[5/3]×3=5。三平方の定理と同じ答えだね。') },
                ],
                questions: [
                    R => { const [a, b] = R.shuffle([1, 2, 3, 4, 5, 6, 7]); return number(`楕円 [x²/${a * a}]+[y²/${b * b}]=1 の面積は、何π？`, a * b, 'π', `πab=π×${a}×${b} だよ。`); },
                    R => { const [m, h] = [R.int(1, 3), R.pick([3, 6])]; return number(`直線 y=${m === 1 ? '' : m}x（0≦x≦${h}）を x 軸のまわりに回した、円すいの体積は、何π？`, (m * m * h ** 3) / 3, 'π', `π∫₀${sup(h)}${m * m === 1 ? '' : m * m}x²dx だよ。底面の半径 ${m * h}、高さ ${h} の円すいだね。`); },
                    R => { const h = R.int(1, 5) * 2; return number(`y=√x（0≦x≦${h}）を x 軸のまわりに回した立体の体積は、何π？`, (h * h) / 2, 'π', `y²=x だから、π∫₀${sup(h)}x dx だよ。`); },
                    R => { const r = R.pick([3, 6]); return number(`半径 ${r} の球の体積は、何π？`, (4 * r ** 3) / 3, 'π', `[4/3]π×${r}³ だよ。`); },
                    number('0≦x≦π で、y=sin x と x 軸で囲まれた面積は？', 2, '', '∫₀^{π}sin x dx=2 だよ。'),
                    pick('y=eˣ、x 軸、y 軸、x=1 で囲まれた面積は？', 'e−1', ['e', '1', 'e+1'], 'e¹−e⁰ だよ。'),
                    quiz([['2曲線の間の面積', '∫(上−下)dx'], ['x 軸のまわりの回転体の体積', 'π∫y²dx'], ['曲線の長さ', '∫√{1+(y′)²}dx'], ['断面積 S(x) の立体の体積', '∫S(x)dx']], c => `「${c}」を求める式は？`),
                    R => { const [a, b, t] = R.pick([[3, 4, 2], [6, 8, 3], [5, 12, 2], [8, 6, 4]]); return number(`点の位置が x=${a}t、y=${b}t。t=0 から t=${t} までに動く道のりは？`, Math.hypot(a, b) * t, '', `速さは √{${a}²+${b}²}=${Math.hypot(a, b)}。それが ${t}秒分だよ。`); },
                ],
            },
            {
                id: 'fukuso-heimen', emoji: '🧭', title: '【数C】複素数平面', goal: 'かけ算が、回転になる', foe: '🧭 ガウスコンパス',
                lesson: [
                    { text: '**複素数平面** … a+bi を、点(a, b) で表す。\n横が **実軸**、たてが **虚軸**。\n**絶対値 |z|=√{a²+b²}** … 原点からの距離\n**共役な複素数** … 実軸について対称な点。z との積は |z|²', fig: F => gauss(F, [[3, 2, '3+2i', '#3f7ab0'], [3, -2, '3−2i', '#d9534f']]), ask: number('|3+4i| は？', 5, '', '√{3²+4²}=5 だよ。') },
                    { text: '**たし算は、平行移動**（ベクトルと同じ）\n**2点 α、β の距離は |β−α|**\n|z−(1+i)|=2 は、点 1+i を中心とする、半径2の **円** を表すよ。' },
                    { text: '**極形式** … 長さ r と角 θ で表す。\n**z=r(cos θ+i sin θ)**\nr=|z|、θ は **偏角 arg z**\n1+i=√2(cos [π/4]+i sin [π/4])', fig: F => gauss(F, [[3, 3, 'z', '#3f7ab0']]), ask: pick('i の偏角は？', '[π/2]', ['0', 'π', '[π/4]'], '虚軸の上向きだから、90° だね。') },
                    { text: '**積は、長さをかけて、角をたす**\n|αβ|=|α||β|、arg(αβ)=arg α+arg β\n**i をかける=原点のまわりに 90° 回す！**', lab: { sliders: [{ label: '回す角', min: 0, max: 360, step: 30, value: 90, unit: '°' }], draw: (F, d) => ({ fig: gauss(F, [[4, 1, 'z', '#3f7ab0'], [4 * Math.cos(rad(d)) - Math.sin(rad(d)), 4 * Math.sin(rad(d)) + Math.cos(rad(d)), 'wz', '#d9534f']]), text: `w=cos ${d}°+i sin ${d}°\nz に w をかけると、**${d}° 回転**` }) } },
                ],
                questions: [
                    R => { const [a, b, r] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5]]); const [s, t] = [R.pick([1, -1]), R.pick([1, -1])]; return number(`|${complex(s * a, t * b)}| は？`, r, '', `√{${a}²+${b}²} だよ。`); },
                    R => { const [a, b, c, d] = [R.int(-3, 3), R.int(-3, 3), ...R.pick([[3, 4], [4, 3], [6, 8], [5, 12]])]; const show = (p, q) => (p || q ? complex(p, q) : '0'); return number(`2点 ${show(a, b)} と ${show(a + c, b + d)} の距離は？`, Math.hypot(c, d), '', `差は ${complex(c, d)}。その絶対値だよ。`); },
                    R => { const [z, angle, wrongs] = R.pick([['1+i', '[π/4]', ['[π/2]', '[3π/4]', '[π/6]']], ['√3+i', '[π/6]', ['[π/3]', '[π/4]', '[5π/6]']], ['1+√3i', '[π/3]', ['[π/6]', '[2π/3]', '[π/4]']], ['−1+i', '[3π/4]', ['[π/4]', '[5π/4]', '[π/2]']], ['−2', 'π', ['0', '[π/2]', '2π']], ['3i', '[π/2]', ['0', 'π', '[3π/2]']]]); return pick(`${z} の偏角は？（0 以上 2π 未満）`, angle, wrongs, '複素数平面に点をかいて、角を見よう。'); },
                    R => { const [a, b] = [nonZero(R, 5), nonZero(R, 5)]; return pick(`点 ${complex(a, b)} を、原点のまわりに 90° 回した点は？`, complex(-b, a), [complex(b, a), complex(b, -a), complex(-a, -b), complex(a, -b)], `i をかけるよ。i(${complex(a, b)})=${complex(-b, a)}`, F => gauss(F, [[a, b, 'z', '#3f7ab0']], 6)); },
                    R => { const [r1, r2, a1, a2] = [R.int(2, 5), R.int(2, 5), R.pick([30, 45, 60]), R.pick([30, 60, 90])]; return numbers(`|α|=${r1}、arg α=${a1}°、|β|=${r2}、arg β=${a2}° のとき、αβ の絶対値と偏角は？`, [['絶対値', r1 * r2, ''], ['、偏角', a1 + a2, '°']], '長さはかけ算、角はたし算だよ。'); },
                    R => { const [r1, k, a1, a2] = [R.int(2, 5), R.int(2, 4), R.pick([90, 120, 150]), R.pick([30, 45, 60])]; return numbers(`|α|=${r1 * k}、arg α=${a1}°、|β|=${r1}、arg β=${a2}° のとき、α÷β の絶対値と偏角は？`, [['絶対値', k, ''], ['、偏角', a1 - a2, '°']], '長さはわり算、角はひき算だよ。'); },
                    R => { const [a, b, r] = [nonZero(R, 5), nonZero(R, 5), R.int(1, 6)]; return pick(`|z−(${complex(a, b)})|=${r} を満たす点 z は、どんな図形？`, `中心 ${complex(a, b)}、半径 ${r} の円`, [`中心 ${complex(-a, -b)}、半径 ${r} の円`, `中心 ${complex(a, b)}、半径 ${r * r + 1} の円`, '直線'], `点 ${complex(a, b)} からの距離が、いつも ${r} だね。`); },
                    pick('|z−1|=|z+1| を満たす点 z は、どんな図形？', '虚軸（2点 1、−1 の垂直二等分線）', ['実軸', '原点を中心とする円', '点 1 と −1 だけ'], '2点から等しい距離にある点の集まりだよ。'),
                ],
            },
            {
                id: 'de-moivre', emoji: '🌀', title: '【数C】ド・モアブルの定理', goal: '10乗も、角度のかけ算で', foe: '🌀 ドモアブルスパイラル',
                lesson: [
                    { text: '**ド・モアブルの定理**\n**(cos θ+i sin θ)ⁿ=cos nθ+i sin nθ**\nn 回かけると、n 回 回転するからだね。', lab: { sliders: [{ label: 'n', min: 0, max: 12, value: 3 }], draw: (F, n) => ({ fig: gauss(F, Array.from({ length: n + 1 }, (_, i) => [4 * Math.cos(rad(30 * i)), 4 * Math.sin(rad(30 * i)), i === n ? `${n}乗` : '', i === n ? '#d9534f' : '#9ecbf0'])), text: `(cos 30°+i sin 30°) の ${n}乗\n→ 角は **${30 * n}°**` }) } },
                    { text: '**例** (1+i)⁸ を求める。\n① 極形式に：1+i=√2(cos 45°+i sin 45°)\n② 8乗：(√2)⁸(cos 360°+i sin 360°)\n=16×1=**16**\n展開しなくてすむね！', ask: number('(1+i)⁴ は？', -4, '', '(√2)⁴=4、角は 180°。4×(−1)=−4 だよ。') },
                    { text: '**1の n 乗根** … zⁿ=1 の解は n 個。\n単位円を **n 等分** する点で、正 n 角形の頂点になる。', lab: { sliders: [{ label: 'n', min: 3, max: 10, value: 6 }], draw: (F, n) => { const p = Array.from({ length: n }, (_, i) => F.polar(150, 130, 100, (360 / n) * i)); return { fig: F.svg(300, 260, '1のn乗根', F.line(20, 130, 280, 130), F.line(150, 10, 150, 250), F.circle(150, 130, 100, { fill: 'none' }), F.poly(p, { 'fill-opacity': 0.5 }), p.map(([x, y]) => F.circle(x, y, 6, { fill: '#d9534f', stroke: 'none' }))), text: `z${sup(n)}=1 の解は **${n}個**` }; } } },
                    { text: '**図形への応用**\n3点 α、β、γ で、**[γ−α/β−α]** の偏角は、角 βαγ の大きさ。\n・この値が **実数** → 3点は一直線上\n・**純虚数** → 直角\n点 α のまわりの回転は、α をひく → 回す → α をたす。', ask: pick('[γ−α/β−α]=i のとき、三角形 αβγ は？', '直角二等辺三角形', ['正三角形', '一直線にならぶ', '二等辺でない直角三角形'], '長さの比が1、角が 90° だからだね。') },
                ],
                questions: [
                    R => { const [d, n] = [R.pick([10, 15, 20, 30]), R.pick([3, 6, 9, 12])]; return number(`(cos ${d}°+i sin ${d}°)${sup(n)} の偏角は何度？`, d * n, '°', `${d}×${n} だよ。`); },
                    R => { const n = R.pick([4, 8, 12]); return number(`(1+i)${sup(n)} は？`, (n / 4) % 2 ? -(2 ** (n / 2)) : 2 ** (n / 2), '', `絶対値は (√2)${sup(n)}=${2 ** (n / 2)}、角は 45°×${n}=${45 * n}° だよ。`); },
                    R => { const n = R.pick([3, 6, 9]); return pick(`(√3+i)${sup(n)} は？`, { 3: '8i', 6: '−64', 9: '−512i' }[n], n === 6 ? ['64', '64i', '−64i'] : n === 3 ? ['8', '−8', '−8i'] : ['512i', '512', '−512'], `絶対値は 2${sup(n)}、角は 30°×${n}=${30 * n}° だよ。`); },
                    R => { const n = R.int(3, 12); return numbers(`z${sup(n)}=1 の解は、複素数平面で何個の点になる？ となり合う点の、中心角は？`, [['', n, '個'], ['、', Kit.round(360 / n * 1000) / 1000, '°']].map(([a, b, c]) => [a, Math.round(b * 1000) / 1000, c]), `360÷${n} だよ。`); },
                    R => { const [a, b, c, d] = [R.int(1, 3), R.int(-2, 2), R.int(1, 4), R.int(1, 4)]; return pick(`点 ${complex(a + c, b + d)} を、点 ${complex(a, b)} のまわりに 90° 回した点は？`, a - d || b + c ? complex(a - d, b + c) : '0', [complex(a + d, b - c) || '0', complex(-(b + d), a + c), complex(a + c + 1, b + d)].filter(Boolean), `ひくと ${complex(c, d)}。i をかけて ${complex(-d, c)}。${complex(a, b)} をたすよ。`); },
                    quiz([['i', '直角二等辺三角形'], ['cos 60°+i sin 60°', '正三角形'], ['2', '三角形にならず、一直線にならぶ'], ['2i', '二等辺でない直角三角形']], c => `[γ−α/β−α]=${c} のとき、3点 α、β、γ は？`),
                    order('(√3+i)⁶ を求める順は？', ['絶対値 2 と、偏角 30° を求める', '極形式 2(cos 30°+i sin 30°) で表す', 'ド・モアブルの定理で 2⁶(cos 180°+i sin 180°)', '64×(−1)=−64'], 'まず極形式、がコツだよ。'),
                ],
            },
            {
                id: 'niji-kyokusen', emoji: '🛰️', title: '【数C】放物線・楕円・双曲線', goal: '円すいを切ると、出てくる曲線', foe: '🛰️ エンスイオービター',
                lesson: [
                    { text: '**2次曲線** … 円すいを平面で切った切り口。切る角度で、円・楕円・放物線・双曲線になる。\n**放物線 y²=4px** … 焦点(p, 0) と、準線 x=−p からの距離が等しい点。\nパラボラアンテナは、電波を焦点に集めるよ。', fig: F => curve(F, '放物線', t => [t * t / 4, t], [-5, 5], { dots: [[1, 0, 'F']], lines: [[[-1, -5], [-1, 5]]] }), ask: pick('y²=8x の焦点は？', '(2, 0)', ['(8, 0)', '(4, 0)', '(0, 2)'], '4p=8 だから p=2 だね。') },
                    { text: '**楕円 [x²/a²]+[y²/b²]=1**（a>b>0）\n2つの **焦点からの距離の和が一定（2a）**。\n焦点は (±√{a²−b²}, 0)\n糸の両はしを画びょうで止めて、えんぴつを動かすと、かけるよ。', lab: { sliders: [{ label: '角度', min: 0, max: 360, step: 10, value: 60 }], draw: (F, d) => { const f = t => [5 * Math.cos(t), 3 * Math.sin(t)]; const p = f(rad(d)); const [a, b] = [Math.hypot(p[0] + 4, p[1]), Math.hypot(p[0] - 4, p[1])]; return { fig: curve(F, '楕円', f, [0, 2 * Math.PI], { size: 6, at: rad(d), dots: [[-4, 0, 'F′'], [4, 0, 'F']], lines: [[[-4, 0], p], [p, [4, 0]]] }), text: `${a.toFixed(2)}+${b.toFixed(2)}=**${(a + b).toFixed(2)}**` }; } } },
                    { text: '**双曲線 [x²/a²]−[y²/b²]=1**\n2つの **焦点からの距離の差が一定（2a）**。\n焦点は (±√{a²+b²}, 0)\n漸近線は **y=±[b/a]x**', fig: F => F.plane({ size: 6, fns: [x => Math.sqrt(x * x - 4), x => -Math.sqrt(x * x - 4)], segments: [[[-6, -6], [6, 6]], [[-6, 6], [6, -6]]] }), ask: pick('[x²/9]−[y²/16]=1 の焦点は？', '(±5, 0)', ['(±√7, 0)', '(±3, 0)', '(±4, 0)'], '√{9+16}=5 だよ。') },
                    { text: '**平行移動** … x を x−p、y を y−q に置きかえる。\n(x−1)²+4(y+2)²=4 は、楕円 [x²/4]+y²=1 を (1, −2) 動かしたもの。\n**惑星の軌道** は、太陽を1つの焦点とする楕円なんだ。\n**接線** … 楕円上の点(x₁, y₁) では [x₁x/a²]+[y₁y/b²]=1' },
                ],
                questions: [
                    R => { const p = nonZero(R, 6); return numbers(`放物線 y²=${signed(4 * p)}x の焦点の x 座標と、準線 x=□ の □ は？`, [['焦点', p, ''], ['、準線 x=', -p, '']], `4p=${signed(4 * p)} だよ。`); },
                    R => { const [a, b, c] = R.pick([[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12]]); return pick(`楕円 [x²/${a * a}]+[y²/${b * b}]=1 の焦点は？`, `(±${c}, 0)`, [`(±${a}, 0)`, `(±${b}, 0)`, `(0, ±${c})`], `√{${a * a}−${b * b}}=${c} だよ。`); },
                    R => { const [a, b, c] = R.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]]); return pick(`双曲線 [x²/${a * a}]−[y²/${b * b}]=1 の焦点は？`, `(±${c}, 0)`, [`(±${a}, 0)`, `(±${b}, 0)`, `(0, ±${c})`], `√{${a * a}+${b * b}}=${c} だよ。楕円とちがって、たし算だね。`); },
                    R => { const [a, b] = [R.int(2, 6), R.int(1, 7)]; return pick(`双曲線 [x²/${a * a}]−[y²/${b * b}]=1 の漸近線は？`, `y=±${rat(b, a)}x`.replace('±1x', '±x'), [`y=±${rat(a, b)}x`.replace('±1x', '±x'), `y=±${rat(b * b, a * a)}x`.replace('±1x', '±x'), `y=±${rat(b + a, a)}x`, `y=±${rat(a, a + b)}x`, `y=±${rat(a + 1, b + 2)}x`], `y=±[b/a]x だよ。`); },
                    R => { const [a, b] = [R.int(3, 8), 2]; return number(`楕円 [x²/${a * a}]+[y²/${b * b}]=1 の上の点から、2つの焦点までの距離の和は？`, 2 * a, '', `2a=2×${a} だよ。`); },
                    quiz([['2つの焦点からの距離の和が一定', '楕円'], ['2つの焦点からの距離の差が一定', '双曲線'], ['焦点と準線からの距離が等しい', '放物線'], ['1つの点からの距離が一定', '円']], c => `「${c}」の点の集まりは？`),
                    quiz([['[x²/4]+[y²/9]=1', '楕円'], ['x²−y²=1', '双曲線'], ['y²=4x', '放物線'], ['x²+y²=9', '円']], c => `${c} が表す図形は？`),
                    R => { const [p, q] = [nonZero(R, 5), nonZero(R, 5)]; return pick(`楕円 [(${linear(1, -p)})²/9]+[(${linear(1, -q).replace('x', 'y')})²/4]=1 の中心は？`, `(${signed(p)}, ${signed(q)})`, [`(${signed(-p)}, ${signed(-q)})`, `(${signed(q)}, ${signed(p)})`, '(0, 0)', '(9, 4)'], '原点が中心の楕円を、動かしたものだね。'); },
                    pick('地球が太陽のまわりを回る軌道の形は？', '太陽を焦点の1つとする楕円', ['太陽を中心とする正円', '放物線', '双曲線'], 'ケプラーの第1法則だよ。ほとんど円に近い楕円だけどね。'),
                ],
            },
            {
                id: 'kyokuzahyo', emoji: '🐚', title: '【数C】媒介変数と極座標', goal: '自転車の車輪が、かく曲線', foe: '🐚 サイクロイドシェル',
                lesson: [
                    { text: '**媒介変数表示** … x と y を、別の変数 t で表す。\n円 … x=r cos θ、y=r sin θ\n楕円 … x=a cos θ、y=b sin θ\nt を消すと、x と y の式にもどるよ。', ask: pick('x=t+1、y=t² から t を消すと？', 'y=(x−1)²', ['y=x²+1', 'y=(x+1)²', 'y=x²−1'], 't=x−1 を入れるよ。') },
                    { text: '**サイクロイド** … 転がる円の、ふちの点がえがく曲線。\nx=a(θ−sin θ)、y=a(1−cos θ)', lab: { sliders: [{ label: '転がした角', min: 0, max: 360, step: 15, value: 120, unit: '°' }], draw: (F, d) => { const a = 42; const at = t => [24 + a * (t - Math.sin(t)), 130 - a * (1 - Math.cos(t))]; const t = rad(d); const [x, y] = at(t); return { fig: F.svg(330, 160, 'サイクロイド', F.line(10, 130, 325, 130), F.path(Array.from({ length: 121 }, (_, i) => at((i / 120) * 2 * Math.PI)).map(([p, q], i) => `${i ? 'L' : 'M'}${p.toFixed(1)} ${q.toFixed(1)}`).join(' '), { stroke: '#9ecbf0', 'stroke-width': 3 }), F.circle(24 + a * t, 130 - a, a, { fill: 'none' }), F.line(24 + a * t, 130 - a, x, y), F.circle(x, y, 7, { fill: '#d9534f', stroke: 'none' })), text: '赤い点の通り道が、サイクロイドだよ。' }; } } },
                    { text: '**極座標 (r, θ)** … 原点からの **距離** と **角** で位置を表す。\n**x=r cos θ、y=r sin θ**\n**r=√{x²+y²}**\nレーダーは、方向と距離で船の位置を示す。極座標だね。', ask: pick('極座標 (2, [π/2]) を、直交座標にすると？', '(0, 2)', ['(2, 0)', '(2, 2)', '(0, −2)'], '真上に、距離 2 だよ。') },
                    { text: '**極方程式** … r=f(θ)\nr=3 … 半径3の円\nr=2cos θ … 中心(1, 0)、半径1の円\nr=θ … **アルキメデスの渦巻き**\nr=sin 2θ … 花の形！', lab: { sliders: [{ label: 'n', min: 2, max: 7, value: 3 }], draw: (F, n) => ({ fig: curve(F, '正葉曲線', t => [Math.sin(n * t) * Math.cos(t), Math.sin(n * t) * Math.sin(t)], [0, 2 * Math.PI], { size: 1.1 }), text: `r=sin ${n}θ\n花びらは **${n % 2 ? n : 2 * n}枚**` }) } },
                ],
                questions: [
                    R => { const [r, d, xy, wrongs] = R.pick([[2, 60, '(1, √3)', ['(√3, 1)', '(2, 1)', '(−1, √3)']], [2, 30, '(√3, 1)', ['(1, √3)', '(2, √3)', '(√3, −1)']], [4, 180, '(−4, 0)', ['(4, 0)', '(0, −4)', '(0, 4)']], [2, 45, '(√2, √2)', ['(1, 1)', '(2, 2)', '(√2, 1)']], [3, 270, '(0, −3)', ['(0, 3)', '(−3, 0)', '(3, 0)']]]); return pick(`極座標 (${r}, ${radian(d)}) を、直交座標にすると？`, xy, wrongs, `x=${r}cos ${d}°、y=${r}sin ${d}° だよ。`); },
                    R => { const [x, y, r, d] = R.pick([['1', '1', '√2', 45], ['√3', '1', '2', 30], ['1', '√3', '2', 60], ['0', '5', '5', 90], ['−3', '0', '3', 180]]); return pick(`直交座標 (${x}, ${y}) を、極座標にすると？`, `(${r}, ${radian(d)})`, [`(${r}, ${radian(d === 45 ? 60 : 180 - d + (d === 90 ? 45 : d === 180 ? 90 : 0))})`, `(1, ${radian(d)})`, `(4, ${radian(d)})`], '原点からの距離と、x 軸からの角を求めるよ。'); },
                    R => { const [a, b] = [R.int(1, 5), R.int(-4, 4)]; return pick(`x=t−${a}、y=t²${b ? (b > 0 ? '+' : '−') + Math.abs(b) : ''} から t を消すと？`, `y=(x+${a})²${b ? (b > 0 ? '+' : '−') + Math.abs(b) : ''}`, [`y=(x−${a})²${b ? (b > 0 ? '+' : '−') + Math.abs(b) : ''}`, `y=x²+${a}`, `y=(x+${a})²+${Math.abs(b) + 1}`], `t=x+${a} を代入するよ。`); },
                    R => { const [a, b] = R.shuffle([2, 3, 4, 5, 6]); return pick(`x=${a}cos θ、y=${b}sin θ が表す曲線は？`, `楕円 [x²/${a * a}]+[y²/${b * b}]=1`, [`楕円 [x²/${b * b}]+[y²/${a * a}]=1`, `円 x²+y²=${a * b}`, `双曲線 [x²/${a * a}]−[y²/${b * b}]=1`], 'cos²θ+sin²θ=1 を使うよ。'); },
                    quiz([['r=3', '原点を中心とする円'], ['θ=[π/4]', '原点を通る直線'], ['r=θ', '渦巻き'], ['r=sin 3θ', '花びらの形']], c => `極方程式 ${c} が表すのは？`),
                    R => { const a = R.int(1, 6); return pick(`極方程式 r=${2 * a}cos θ は、どんな円？`, `中心(${a}, 0)、半径 ${a}`, [`中心(0, 0)、半径 ${2 * a}`, `中心(${2 * a}, 0)、半径 ${2 * a}`, `中心(0, ${a})、半径 ${a}`], `両辺に r をかけると x²+y²=${2 * a}x だよ。`); },
                    R => { const [a, b, t] = [R.int(2, 5), R.int(1, 4), R.int(1, 4)]; return ratio(`x=${a}t、y=${b === 1 ? '' : b}t² のとき、t=${t} での [dy/dx] は？`, [2 * b * t, a], [[a, 2 * b * t], [b * t, a], [2 * b, a]], `[dy/dt]÷[dx/dt]=${2 * b}t÷${a} だよ。`); },
                    pick('自転車の車輪のふちに付けた光が、夜道でえがく曲線は？', 'サイクロイド', ['円', '放物線', 'らせん'], '回りながら進むので、円にはならないんだ。'),
                ],
            },
            {
                id: 'gyoretsu', emoji: '🕸️', title: '【数C】グラフと行列', goal: 'つながりを、点と線と表で', foe: '🕸️ ネットワークスパイダー',
                lesson: [
                    { text: '**離散グラフ** … **頂点** と **辺** で、つながりを表す図。路線図も、友だち関係も、グラフだよ。\n**次数** … 頂点に集まる辺の数。\n次数の合計は、いつも **辺の数の2倍**。', fig: F => F.geo(300, 200, 'グラフ', { lines: [[[60, 50], [240, 50]], [[60, 50], [60, 160]], [[240, 50], [240, 160]], [[60, 160], [240, 160]], [[60, 50], [240, 160]]], dots: [[60, 50], [240, 50], [60, 160], [240, 160]], labels: [[44, 44, 'A'], [256, 44, 'B'], [44, 178, 'C'], [256, 178, 'D']] }), ask: number('この図の、頂点 A の次数は？', 3, '', 'B、C、D とつながっているね。') },
                    { text: '**一筆書きできる条件**（つながったグラフで）\n次数が奇数の頂点が **0個**（もとにもどれる）か **2個**。\n18世紀、ケーニヒスベルクの7つの橋の問題を、オイラーがこの考えで解いたよ。奇数の頂点が4個あったので、渡りきれなかったんだ。' },
                    { text: '**行列** … 数を、行（横）と列（たて）にならべた表。\n**隣接行列** … つながっていれば1、いなければ0。', fig: F => F.table([['', 'A', 'B', 'C', 'D'], ['A', '0', '1', '1', '1'], ['B', '1', '0', '0', '1'], ['C', '1', '0', '0', '1'], ['D', '1', '1', '1', '0']]) },
                    { text: '**行列の積** … 左の **行** と、右の **列** をかけてたす。\n1行目 (1 2) と 1列目 (3 4) → 1×3+2×4=11\n**行列は、かける順番で答えが変わる** ことがある。\n隣接行列を2乗すると、**2回で行ける道の数** が分かる！検索エンジンや、AI の計算にも使われているよ。', ask: number('行 (2 3) と 列 (4 5) の積は？', 23, '', '2×4+3×5=8+15 だよ。') },
                ],
                questions: [
                    R => { const [a, b, c, d] = [R.int(1, 6), R.int(-3, 6), R.int(1, 6), R.int(-3, 6)]; return number(`行 (${signed(a)}\u3000${signed(b)}) と 列 (${signed(c)}\u3000${signed(d)}) の積は？`, a * c + b * d, '', `${a}×${c}+${paren(b)}×${paren(d)} だよ。`); },
                    R => { const m = [R.int(1, 4), R.int(0, 4), R.int(0, 4), R.int(1, 4)]; const [x, y] = [R.int(1, 5), R.int(1, 5)]; return numbers(`1行目が (${m[0]}\u3000${m[1]})、2行目が (${m[2]}\u3000${m[3]}) の行列に、列 (${x}\u3000${y}) をかけると？`, [['上', m[0] * x + m[1] * y, ''], ['、下', m[2] * x + m[3] * y, '']], `上は ${m[0]}×${x}+${m[1]}×${y}、下は ${m[2]}×${x}+${m[3]}×${y} だよ。`); },
                    R => { const n = R.int(4, 12); return number(`${n}本の辺があるグラフで、すべての頂点の次数を合計すると？`, 2 * n, '', '1本の辺は、両はしで1回ずつ数えられるよ。'); },
                    R => { const list = R.pick([[2, 2, 2, 2], [3, 3, 2, 2], [3, 3, 3, 3], [2, 2, 4, 4], [3, 3, 4, 2], [3, 5, 3, 3]]); const odd = list.filter(n => n % 2).length; return pick(`つながったグラフの頂点の次数が ${list.join('、')}。一筆書きは？`, odd === 0 ? 'できて、出発点にもどれる' : odd === 2 ? 'できるが、出発点にはもどれない' : 'できない', ['できて、出発点にもどれる', 'できるが、出発点にはもどれない', 'できない'], `奇数の頂点は ${odd}個だね。`); },
                    R => { const n = R.int(3, 8); return number(`${n}チームが、どのチームとも1回ずつ試合をする。グラフで表すと、辺は何本？`, (n * (n - 1)) / 2, '本', `1つの頂点から ${n - 1}本。両はしで2回数えるから、2でわるよ。`); },
                    R => { const [a, b, p, q] = [R.int(2, 9) * 100, R.int(2, 9) * 100, R.int(1, 5), R.int(1, 5)]; return number(`大人 ${a}円、子ども ${b}円。大人 ${p}人、子ども ${q}人の合計を、行 (${p}\u3000${q}) と 列 (${a}\u3000${b}) の積で求めると？`, p * a + q * b, '円', `${p}×${a}+${q}×${b} だよ。`); },
                    pick('行列 A、B のかけ算について、正しいのは？', 'AB と BA は、等しいとは限らない', ['いつも AB=BA', 'どんな大きさの行列も、かけられる', '積は、同じ場所の数どうしをかける'], '左の行列の列の数と、右の行列の行の数が、同じときだけかけられるよ。'),
                    quiz([['頂点につながる辺の数', '次数'], ['数を行と列にならべたもの', '行列'], ['頂点のつながりを0と1で表した行列', '隣接行列'], ['すべての辺を1回ずつ通ること', '一筆書き']], c => `「${c}」を何という？`),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
