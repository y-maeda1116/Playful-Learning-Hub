/**
 * がっこうコースの図（中学の数学）
 * Figures for junior-high courses. Adds to SchoolFigures and uses the same drawing tools
 */
(function () {
    const isNode = typeof module !== 'undefined';
    const F = isNode ? require('./figures.js') : window.SchoolFigures;
    const { fill } = isNode ? require('./kit.js') : window.SchoolKit;
    const { el, svg, text, line, rect, circle, path, poly, polar } = F;
    const INK = '#26465f';
    const RED = '#d9534f';
    const BLUE = '#3f7ab0';
    const GREEN = '#3b9b5b';
    const COLORS = [RED, BLUE, GREEN];
    const DASH = { stroke: '#7d93a5', 'stroke-dasharray': '5 4' };
    const range = count => Array.from({ length: count }, (_, i) => i);
    const sign = value => String(Math.round(value * 1000) / 1000).replace('-', '−');

    /** 0 の両側にのびる数直線。marks は [数, 文字]、jumps は [はじめ, おわり] の並び */
    function signedLine({ from = -6, to = 6, marks = [], jumps = [] } = {}) {
        const x = v => 24 + ((v - from) / (to - from)) * 372;
        const top = jumps.length ? 74 : 40;
        return svg(420, top + 44, '数直線', line(8, top, 412, top),
            range(to - from + 1).map(i => el('g', {}, line(x(from + i), top - 6, x(from + i), top + 6, { 'stroke-width': from + i ? 1.3 : 3 }),
                (to - from <= 14 || (from + i) % 5 === 0) && text(x(from + i), top + 26, sign(from + i), { 'font-size': 14 }))),
            jumps.map(([a, b], i) => {
                const [p, q] = [x(a), x(b)]; const y = top - 12 - i * 26; const color = b >= a ? BLUE : RED;
                return el('g', {}, line(p, y, p, top, { stroke: color, 'stroke-width': 1, 'stroke-dasharray': '3 3' }), F.arrow(p, y, q, y, color),
                    text((p + q) / 2, y - 7, b >= a ? `+${sign(b - a)}` : sign(b - a), { 'font-size': 14, fill: color, 'font-weight': 'bold' }));
            }),
            marks.map(([v, label]) => el('g', {}, circle(x(v), top, 6, { fill: RED, stroke: 'none' }), text(x(v), top - 14, label, { 'font-weight': 'bold' }))));
    }

    /**
     * 座標平面。fns は x から y を求める関数の並び（値がないところは NaN か無限大を返す）
     * marks は [x, y, 文字]、area は色をぬる多角形の頂点、segments は点線で結ぶ 2 点の並び
     */
    function plane({ size = 6, yMax = size, step = 1, yStep = step, fns = [], marks = [], area = null, segments = [] } = {}) {
        const X = v => 170 + (v / size) * 145; const Y = v => 170 - (v / yMax) * 145;
        const grid = (max, by) => range(Math.floor(max / by) * 2 + 1).map(i => (i - Math.floor(max / by)) * by);
        const curve = f => {
            let d = ''; let pen = false; let last = 0;
            range(241).forEach(i => {
                const x = -size + (i / 240) * 2 * size; const y = f(x);
                const inside = Number.isFinite(y) && Math.abs(y) <= yMax * 1.03;
                if (inside) d += `${pen && Math.abs(y - last) < yMax ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)} `;
                pen = inside; last = y;
            });
            return d;
        };
        return svg(340, 340, '座標平面',
            grid(size, step).map(v => el('g', {}, line(X(v), 25, X(v), 315, { 'stroke-width': 0.5 }), v !== 0 && text(X(v), Y(0) + 15, sign(v), { 'font-size': 11 }))),
            grid(yMax, yStep).map(v => el('g', {}, line(25, Y(v), 315, Y(v), { 'stroke-width': 0.5 }), v !== 0 && text(X(0) - 11, Y(v) + 4, sign(v), { 'font-size': 11 }))),
            area && poly(area.map(([x, y]) => [X(x), Y(y)]), { fill: '#f7c948', 'fill-opacity': 0.55, stroke: 'none' }),
            F.arrow(20, Y(0), 328, Y(0), INK, 2), F.arrow(X(0), 320, X(0), 12, INK, 2), text(334, Y(0) + 16, 'x', { 'font-size': 14 }), text(X(0) + 14, 16, 'y', { 'font-size': 14 }), text(X(0) - 9, Y(0) + 15, 'O', { 'font-size': 12 }),
            segments.map(([[a, b], [c, d]]) => line(X(a), Y(b), X(c), Y(d), { stroke: GREEN, 'stroke-dasharray': '5 4' })),
            fns.map((f, i) => path(curve(f), { stroke: COLORS[i % 3], 'stroke-width': 3 })),
            marks.map(([x, y, name = '']) => el('g', {}, circle(X(x), Y(y), 5, { fill: INK, stroke: 'none' }), text(X(x) + (x > size * 0.6 ? -16 : 16), Y(y) - 9, name, { 'font-size': 14, 'font-weight': 'bold' }))));
    }

    /**
     * 自由な図形。座標は画面と同じで、右と下がプラス
     * shapes: 頂点の並び / lines, dashes: [点, 点] / circles: [中心, 半径] / labels: [x, y, 文字] / dots: 点
     * angles: [頂点, 点, 点, 文字]（頂点から見た角。小さいほうの角に印を付ける） / rights: 直角の印 / ticks: [点, 点, 本数]（等しい長さの印）
     */
    function geo(width, height, name, { shapes = [], lines = [], dashes = [], circles = [], labels = [], dots = [], angles = [], rights = [], ticks = [] }) {
        const toward = ([x, y], [px, py], d) => { const l = Math.hypot(px - x, py - y) || 1; return [x + ((px - x) / l) * d, y + ((py - y) / l) * d]; };
        const corner = ([v, p, q]) => { const a = toward(v, p, 11); const b = toward(v, q, 11); return path(`M${a} L${a[0] + b[0] - v[0]} ${a[1] + b[1] - v[1]} L${b}`, { stroke: RED }); };
        const arc = ([v, p, q, label = '', r = 20]) => {
            const a = toward(v, p, r); const b = toward(v, q, r);
            const sweep = (a[0] - v[0]) * (b[1] - v[1]) - (a[1] - v[1]) * (b[0] - v[0]) > 0 ? 1 : 0;
            const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            const [tx, ty] = toward(v, middle, r + 14 + String(label).length * 2.5);
            return el('g', {}, path(`M${a} A${r} ${r} 0 0 ${sweep} ${b}`, { stroke: '#f0932b', 'stroke-width': 3 }), label !== '' && text(tx, ty + 5, label, { 'font-size': 14, 'font-weight': 'bold', fill: '#a14a00' }));
        };
        const tick = ([p, q, count = 1]) => {
            const angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
            return range(count).map(i => {
                const shift = (i - (count - 1) / 2) * 6;
                const [mx, my] = [(p[0] + q[0]) / 2 + shift * Math.cos(angle), (p[1] + q[1]) / 2 + shift * Math.sin(angle)];
                return line(mx - 7 * Math.sin(angle), my + 7 * Math.cos(angle), mx + 7 * Math.sin(angle), my - 7 * Math.cos(angle), { stroke: RED });
            });
        };
        return svg(width, height, name, circles.map(([[x, y], r]) => circle(x, y, r, { fill: '#f3f9fe' })), shapes.map(s => poly(s)),
            lines.map(([p, q]) => line(...p, ...q)), dashes.map(([p, q]) => line(...p, ...q, DASH)), angles.map(arc), rights.map(corner), ticks.map(tick),
            dots.map(([x, y]) => circle(x, y, 4, { fill: INK })), labels.map(([x, y, value, attrs]) => text(x, y, value, { 'font-size': 15, ...attrs })));
    }

    /** おうぎ形 */
    function sector(degrees, radius = '', angleLabel = `${degrees}°`) {
        const [ex, ey] = polar(110, 110, 88, degrees);
        const large = degrees > 180 ? 1 : 0;
        const [ax, ay] = polar(110, 110, 24, degrees);
        return svg(230, 220, `中心角 ${degrees}度のおうぎ形`, circle(110, 110, 88, { fill: 'none', ...DASH }),
            degrees >= 360 ? circle(110, 110, 88) : path(`M110 110 L198 110 A88 88 0 ${large} 0 ${ex} ${ey} Z`, { fill: '#dcebf7' }),
            degrees < 360 && path(`M134 110 A24 24 0 ${large} 0 ${ax} ${ay}`, { stroke: '#f0932b', 'stroke-width': 3 }),
            text(...polar(110, 115, 44, Math.min(degrees, 300) / 2), angleLabel, { 'font-size': 14, 'font-weight': 'bold' }), radius && text(156, 128, radius, { 'font-size': 14 }));
    }

    /** 立体。kind は cone / sphere / pyramid / cylinder。labels は [高さ, 半径（底辺）, 母線] */
    function solid(kind, [height = '', base = '', slant = ''] = []) {
        const hint = { 'font-size': 14 };
        const ring = y => [path(`M50 ${y} A70 22 0 0 0 190 ${y}`), path(`M50 ${y} A70 22 0 0 1 190 ${y}`, DASH)];
        if (kind === 'sphere') {
            return svg(240, 180, '球', circle(120, 90, 74), path('M46 90 A74 22 0 0 0 194 90'), path('M46 90 A74 22 0 0 1 194 90', DASH), line(120, 90, 194, 90, { stroke: RED }), circle(120, 90, 3, { fill: INK }), text(156, 84, base, hint));
        }
        if (kind === 'pyramid') {
            const [a, b, c, d] = [[40, 140], [140, 164], [204, 126], [104, 104]]; const top = [122, 18];
            return svg(250, 190, '正四角錐', poly([top, a, b], { fill: '#dcebf7' }), poly([top, b, c], { fill: '#c7dff1' }), line(...a, ...d, DASH), line(...c, ...d, DASH), line(...top, ...d, DASH), line(122, 18, 122, 134, { stroke: RED, 'stroke-dasharray': '4 3' }),
                text(136, 90, height, { ...hint, 'text-anchor': 'start' }), text(84, 174, base, hint), text(192, 158, base, hint));
        }
        const shape = kind === 'cone' ? poly([[120, 20], [50, 144], [190, 144]], { stroke: 'none' }) : rect(50, 36, 140, 108, { stroke: 'none' });
        const sides = kind === 'cone' ? [line(120, 20, 50, 144), line(120, 20, 190, 144)] : [line(50, 36, 50, 144), line(190, 36, 190, 144), el('ellipse', { cx: 120, cy: 36, rx: 70, ry: 22, fill: '#eef6fc', stroke: INK, 'stroke-width': 2 })];
        return svg(250, 184, kind === 'cone' ? '円錐' : '円柱', shape, el('ellipse', { cx: 120, cy: 144, rx: 70, ry: 22, fill: '#dcebf7', stroke: 'none' }), sides, ring(144),
            line(120, kind === 'cone' ? 20 : 36, 120, 144, { stroke: RED, 'stroke-dasharray': '4 3' }), line(120, 144, 190, 144, { stroke: RED, 'stroke-dasharray': '4 3' }),
            text(108, 100, height, { ...hint, 'text-anchor': 'end' }), text(154, 139, base, hint), text(170, 76, slant, { ...hint, 'text-anchor': 'start' }));
    }

    /** 投影図。front は立面図、top は平面図の形 */
    function projection(front, top) {
        const draw = (kind, cy) => ({
            circle: () => circle(120, cy, 40), triangle: () => poly([[120, cy - 40], [80, cy + 40], [160, cy + 40]]), square: () => rect(80, cy - 40, 80, 80),
            cross: () => el('g', {}, rect(80, cy - 40, 80, 80), line(80, cy - 40, 160, cy + 40), line(160, cy - 40, 80, cy + 40)),
            wide: () => rect(80, cy - 28, 80, 56), tri: () => poly([[120, cy - 34], [80, cy + 34], [160, cy + 34]]),
            dot: () => el('g', {}, circle(120, cy, 40), circle(120, cy, 2.5, { fill: INK })),
        })[kind]();
        return svg(260, 236, '投影図', draw(front, 58), line(20, 112, 240, 112, { 'stroke-width': 1.3 }), draw(top, 170),
            text(212, 62, '立面図', { 'font-size': 13 }), text(212, 174, '平面図', { 'font-size': 13 }));
    }

    /** 箱ひげ図。rows は [名前, [最小, 第1四分位, 中央, 第3四分位, 最大]] の並び */
    function boxPlot(rows, from, to, step, unit = '') {
        const x = v => 66 + ((v - from) / (to - from)) * 320; const bottom = 20 + rows.length * 54;
        return svg(420, bottom + 34, '箱ひげ図', range(Math.round((to - from) / step) + 1).map(i => el('g', {}, line(x(from + i * step), 14, x(from + i * step), bottom, { 'stroke-width': 0.6 }), text(x(from + i * step), bottom + 18, from + i * step, { 'font-size': 13 }))),
            rows.map(([name, [low, q1, middle, q3, high]], i) => {
                const y = 44 + i * 54;
                return el('g', {}, text(28, y + 5, name, { 'font-size': 14 }), line(x(low), y, x(q1), y), line(x(q3), y, x(high), y), line(x(low), y - 9, x(low), y + 9), line(x(high), y - 9, x(high), y + 9),
                    rect(x(q1), y - 16, x(q3) - x(q1), 32, { fill: '#bcd9f0' }), line(x(middle), y - 16, x(middle), y + 16, { stroke: RED, 'stroke-width': 3 }));
            }), unit && text(404, bottom + 32, `(${unit})`, { 'font-size': 12 }));
    }

    /** 樹形図。branches は [はじめ, [つぎ, …]] の並び。hits に入れた「はじめ+つぎ」を赤くする */
    function tree(branches, hits = []) {
        const total = branches.reduce((n, [, next]) => n + next.length, 0);
        let row = 0;
        return svg(260, total * 26 + 20, '樹形図', branches.map(([first, next]) => {
            const middle = 26 + (row + (next.length - 1) / 2) * 26;
            const leaves = next.map((leaf, i) => {
                const y = 26 + (row + i) * 26; const hit = hits.includes(first + leaf);
                return el('g', {}, line(76, middle - 5, 166, y - 5, { 'stroke-width': 1.5, stroke: hit ? RED : INK }), text(188, y, leaf, hit ? { fill: RED, 'font-weight': 'bold' } : {}), hit && text(222, y, '◎', { fill: RED }));
            });
            row += next.length;
            return el('g', {}, text(52, middle, first), leaves);
        }));
    }

    /** 式や手順を、大きくたてに並べて見せる */
    function steps(rows) {
        const box = document.createElement('table');
        box.className = 'fig-steps';
        rows.forEach(row => {
            const tr = box.insertRow();
            row.forEach(cell => fill(tr.insertCell(), cell));
        });
        return box;
    }

    Object.assign(F, { signedLine, plane, geo, sector, solid, projection, boxPlot, tree, steps });
    if (isNode) module.exports = F;
})();
