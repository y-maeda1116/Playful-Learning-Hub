/**
 * がっこうコースの図
 * SVG figures drawn from parameters, so that no image files are needed
 *
 * どの関数も、ページに置ける要素（SVG か表）を返す。
 */
(function () {
    const isNode = typeof module !== 'undefined';
    const { fill } = isNode ? require('./kit.js') : window.SchoolKit;
    const NS = 'http://www.w3.org/2000/svg';
    const INK = '#26465f';
    const BLUE = '#3f7ab0';
    const RED = '#d9534f';
    const ORANGE = '#f0932b';
    const GREEN = '#3c9d5d';
    const PALE = '#dcebf7';
    const GOLD = '#f7c948';

    // ---- 描くための小さな道具 ----
    function el(tag, attrs, ...children) {
        const node = document.createElementNS(NS, tag);
        Object.entries(attrs || {}).forEach(([key, value]) => {
            if (value !== undefined && value !== null) node.setAttribute(key, value);
        });
        children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false).forEach(child => node.append(child));
        return node;
    }
    const svg = (width, height, label, ...children) =>
        el('svg', { viewBox: `0 0 ${width} ${height}`, class: 'fig', role: 'img', 'aria-label': label, style: `max-width:${width}px` }, children);
    const text = (x, y, value, attrs) =>
        el('text', { x, y, 'text-anchor': 'middle', 'font-size': 16, fill: INK, ...attrs }, String(value));
    const line = (x1, y1, x2, y2, attrs) => el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 2, ...attrs });
    const rect = (x, y, width, height, attrs) => el('rect', { x, y, width, height, fill: PALE, stroke: INK, 'stroke-width': 2, ...attrs });
    const circle = (cx, cy, r, attrs) => el('circle', { cx, cy, r, fill: PALE, stroke: INK, 'stroke-width': 2, ...attrs });
    const path = (d, attrs) => el('path', { d, fill: 'none', stroke: INK, 'stroke-width': 2, ...attrs });
    const poly = (points, attrs) => el('polygon', { points: points.map(p => p.join(',')).join(' '), fill: PALE, stroke: INK, 'stroke-width': 2, ...attrs });
    const range = count => Array.from({ length: count }, (_, i) => i);
    const rad = degrees => (degrees * Math.PI) / 180;
    /** 中心から、右を 0 度として反時計回りに角度を測った点 */
    const polar = (cx, cy, r, degrees) => [cx + r * Math.cos(rad(degrees)), cy - r * Math.sin(rad(degrees))];
    const tidy = value => String(Math.round(value * 1000) / 1000);
    /** 矢印（先が x2, y2） */
    function arrow(x1, y1, x2, y2, color = RED, width = 3) {
        const a = Math.atan2(y2 - y1, x2 - x1);
        const wing = side => [x2 - 11 * Math.cos(a + side), y2 - 11 * Math.sin(a + side)];
        return el('g', {},
            line(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), { stroke: color, 'stroke-width': width }),
            poly([[x2, y2], wing(0.45), wing(-0.45)], { fill: color, stroke: 'none' }));
    }

    // ---- 数 ----
    /** 絵文字を大きく見せる */
    const emoji = (value, note) => svg(320, note ? 120 : 96, note || 'イラスト',
        text(160, 70, value, { 'font-size': 56 }), note && text(160, 108, note));

    /** たて rows、よこ cols の玉。split 列目で色を変える */
    function dots(rows, cols, split = cols) {
        const size = 26;
        return svg(cols * size + 20, rows * size + 20, `たてに${rows}こ、よこに${cols}この玉`,
            range(rows).map(r => range(cols).map(c =>
                circle(23 + c * size, 23 + r * size, 9, { fill: c < split ? BLUE : ORANGE, stroke: 'none' }))));
    }

    /** groups 人に each こずつ分けたお皿 */
    function plates(groups, each, rest = 0) {
        const perRow = 4;
        const rows = Math.ceil((groups + (rest ? 1 : 0)) / perRow);
        const cells = range(groups).map(() => each).concat(rest ? [rest] : []);
        return svg(perRow * 80, rows * 80, `${groups}つのお皿`, cells.map((count, i) => {
            const x = 40 + (i % perRow) * 80;
            const y = 40 + Math.floor(i / perRow) * 80;
            const isRest = i >= groups;
            return el('g', {},
                circle(x, y, 34, { fill: isRest ? '#fff4d6' : '#fff', 'stroke-dasharray': isRest ? '5 4' : undefined }),
                range(count).map(k => {
                    const [px, py] = count === 1 ? [x, y] : polar(x, y, count > 6 ? 23 : 18, 90 + (360 / count) * k);
                    return circle(px, py, 6, { fill: isRest ? ORANGE : RED, stroke: 'none' });
                }));
        }));
    }

    /** 数直線。marks は [位置, 文字] の並び、labelEvery 目もりごとに数を書く（0 なら書かない） */
    function numberLine({ from, to, step, labelEvery = 1, marks = [], jumps = [], unit = '' }) {
        const x = v => 30 + ((v - from) / (to - from)) * 380;
        const count = Math.round((to - from) / step);
        return svg(440, 104, '数直線',
            line(20, 60, 420, 60),
            range(count + 1).map(i => {
                const v = from + i * step;
                const big = i % labelEvery === 0;
                return el('g', {}, line(x(v), big ? 50 : 55, x(v), big ? 70 : 65, { 'stroke-width': big ? 2 : 1.2 }),
                    big && text(x(v), 90, tidy(v) + unit, { 'font-size': 13 }));
            }),
            jumps.map(([a, b, label]) => el('g', {},
                path(`M${x(a)} 48 Q${(x(a) + x(b)) / 2} 14 ${x(b)} 48`, { stroke: ORANGE, 'stroke-width': 3 }),
                text((x(a) + x(b)) / 2, 22, label, { 'font-size': 13, fill: '#a55b00' }))),
            marks.map(([v, label]) => el('g', {}, arrow(x(v), 24, x(v), 49), text(x(v), 18, label, { fill: RED, 'font-weight': 'bold' }))));
    }

    /**
     * 分数のテープ。bars は [分子, 分母] の並び。どの段も、1 の長さをそろえてかく
     * wholes: 1 をいくつ分まで見せるか（省くと、いちばん大きい分数に合わせる）
     */
    function fractionBars(bars, showLabel = true, wholes = Math.max(...bars.map(([n, d]) => Math.ceil(n / d)))) {
        const one = 330 / wholes;
        return svg(400, bars.length * 48 + 6, '分数のテープ', bars.map(([n, d], row) => {
            const y = 8 + row * 48;
            const shown = Math.max(1, Math.ceil(n / d));
            return el('g', {}, range(shown * d).map(i => rect(8 + (i * one) / d, y, one / d, 32, { fill: i < n ? GOLD : '#fff', 'stroke-width': 1.5 })),
                range(shown).map(i => rect(8 + i * one, y, one, 32, { fill: 'none', 'stroke-width': 3 })),
                showLabel && text(368, y + 22, `${n}/${d}`));
        }));
    }

    /** 長さをくらべるテープ。strips は [長さ, 文字] の並び */
    function strips(items) {
        const longest = Math.max(...items.map(([w]) => w));
        return svg(420, items.length * 44 + 6, '長さをくらべるテープ', items.map(([w, label], row) => el('g', {},
            rect(8, 6 + row * 44, (w / longest) * 400, 32, { fill: row % 2 ? '#fde3c4' : PALE }), text(8 + (w / longest) * 200, 28 + row * 44, label, { 'font-size': 15 }))));
    }

    /** 筆算。lines は上から順の文字列。最後の行の上に線を引く */
    function hissan(lines, rules = [lines.length - 1]) {
        const width = Math.max(...lines.map(l => l.length));
        return svg(width * 26 + 40, lines.length * 34 + 12, '筆算',
            lines.map((value, row) => [...value.replace('-', '−').padStart(width)].map((char, i) =>
                char !== ' ' && text(33 + i * 26, 32 + row * 34, char, { 'font-size': 25, fill: row === lines.length - 1 ? RED : INK }))),
            rules.map(row => line(12, 6 + row * 34, width * 26 + 28, 6 + row * 34)));
    }

    /** わり算の筆算。steps は商の下に書く行（右からのけた数, 文字列） */
    function hissanDivision(divisor, dividend, quotient, steps = []) {
        const left = String(divisor).length * 22 + 16;
        const digits = String(dividend);
        const right = left + 24 + digits.length * 24;
        const put = (value, y, shift = 0, attrs) => [...String(value)].reverse().map((char, i) =>
            text(right - 12 - (i + shift) * 24, y, char, { 'font-size': 24, ...attrs }));
        return svg(right + 16, 76 + steps.length * 32, 'わり算の筆算',
            [...String(divisor)].map((char, i) => text(18 + i * 22, 64, char, { 'font-size': 24 })),
            path(`M${left} 74 Q${left + 12} 56 ${left} 40 L${right + 4} 40`),
            put(quotient, 30, 0, { fill: RED }), put(digits, 64),
            steps.map(([shift, value], i) => el('g', {}, put(value, 96 + i * 32, shift),
                i % 2 === 0 && line(right - 6 - (shift + value.length) * 24, 102 + i * 32, right + 4, 102 + i * 32, { 'stroke-width': 1.5 }))));
    }

    /** テープ図。parts は [長さ, 文字] の並び、total は全体の文字 */
    function tape(parts, total) {
        const sum = parts.reduce((s, [w]) => s + w, 0);
        let x = 10;
        return svg(420, 96, 'テープ図',
            path('M10 40 Q12 24 40 24 L380 24 Q408 24 410 40', { 'stroke-width': 1.5 }),
            text(210, 18, total),
            parts.map(([w, label], i) => {
                const width = (w / sum) * 400;
                const node = el('g', {}, rect(x, 46, width, 36, { fill: i % 2 ? '#fde3c4' : PALE }), text(x + width / 2, 70, label, { 'font-size': 15 }));
                x += width;
                return node;
            }));
    }

    /** そろばん。digits は左の位からの数字、point は一の位の列（右から数えて 0 から） */
    function soroban(digits, point = 0) {
        const cols = String(digits).split('').map(Number);
        const w = cols.length * 44 + 28;
        return svg(w, 176, 'そろばん',
            rect(4, 4, w - 8, 168, { fill: '#fff8ea', 'stroke-width': 5, stroke: '#7a4a21' }),
            cols.map((digit, i) => {
                const x = 36 + i * 44;
                const five = digit >= 5;
                const ones = digit % 5;
                const bead = (y, on) => poly([[x - 19, y], [x - 7, y - 11], [x + 7, y - 11], [x + 19, y], [x + 7, y + 11], [x - 7, y + 11]],
                    { fill: on ? ORANGE : '#d8b48a', stroke: '#7a4a21', 'stroke-width': 1.5 });
                return el('g', {}, line(x, 8, x, 168, { stroke: '#a9743f' }), bead(five ? 39 : 21, five),
                    range(4).map(k => bead(k < ones ? 69 + k * 23 : 88 + k * 23 - 0.5, k < ones)));
            }),
            line(6, 54, w - 6, 54, { 'stroke-width': 5, stroke: '#7a4a21' }),
            circle(36 + (cols.length - 1 - point) * 44, 54, 3, { fill: '#fff', stroke: 'none' }));
    }

    // ---- 量 ----
    function clock(hour, minute, second) {
        const hand = (degrees, length, width, color) => {
            const [x, y] = polar(90, 90, length, 90 - degrees);
            return line(90, 90, x, y, { 'stroke-width': width, stroke: color || INK, 'stroke-linecap': 'round' });
        };
        return svg(180, 180, '時計', circle(90, 90, 82, { fill: '#fff', 'stroke-width': 4 }),
            range(60).map(i => {
                const [x1, y1] = polar(90, 90, 80, i * 6);
                const [x2, y2] = polar(90, 90, i % 5 ? 76 : 71, i * 6);
                return line(x1, y1, x2, y2, { 'stroke-width': i % 5 ? 1 : 2.5 });
            }),
            range(12).map(i => { const [x, y] = polar(90, 90, 59, 90 - (i + 1) * 30); return text(x, y + 6, i + 1); }),
            hand((hour % 12) * 30 + minute / 2, 38, 6), hand(minute * 6, 58, 4),
            second !== undefined && hand(second * 6, 66, 1.5, RED), circle(90, 90, 4, { fill: INK }));
    }

    /** はかり。grams を max までの目もりで指す */
    function scale(grams, max = 1000) {
        const cx = 120; const cy = 130;
        const big = max / 10;
        const at = (g, r) => polar(cx, cy, r, 90 - (g / max) * 360);
        const [nx, ny] = at(grams, 72);
        return svg(240, 240, 'はかり', rect(50, 8, 140, 12, { fill: '#cfd8dc' }), rect(112, 20, 16, 14, { fill: '#cfd8dc' }),
            circle(cx, cy, 98, { fill: '#fff', 'stroke-width': 4 }),
            range(100).map(i => {
                const [x1, y1] = at((i * max) / 100, 92);
                const [x2, y2] = at((i * max) / 100, i % 10 === 0 ? 78 : i % 5 === 0 ? 83 : 87);
                return line(x1, y1, x2, y2, { 'stroke-width': i % 10 ? 1 : 2.5 });
            }),
            range(10).map(i => {
                const [x, y] = at(i * big, 62);
                const g = i * big;
                return text(x, y + 5, g >= 1000 && g % 1000 === 0 ? `${g / 1000}kg` : g, { 'font-size': 13 });
            }),
            line(cx, cy, nx, ny, { stroke: RED, 'stroke-width': 3 }), circle(cx, cy, 5, { fill: RED, stroke: 'none' }));
    }

    /** てんびん。tilt は -1（左が重い）0（つりあう）1（右が重い） */
    function balance(left, right, tilt = 0) {
        const pan = (x, y, label) => el('g', {}, line(x, y, x - 26, y + 48, { 'stroke-width': 1.5 }), line(x, y, x + 26, y + 48, { 'stroke-width': 1.5 }),
            path(`M${x - 34} ${y + 48} Q${x} ${y + 70} ${x + 34} ${y + 48} Z`, { fill: GOLD }), text(x, y + 44, label, { 'font-size': 22 }));
        const d = 18 * tilt;
        return svg(320, 180, 'てんびん', line(160, 40, 160, 160, { 'stroke-width': 6 }), rect(110, 158, 100, 12, { fill: INK }),
            line(70, 40 - d, 250, 40 + d, { 'stroke-width': 5 }), pan(70, 40 - d, left), pan(250, 40 + d, right));
    }

    // ---- 図形 ----
    function round(kind, label = '') {
        const c = 100;
        return svg(200, 200, '円', circle(c, c, 84),
            kind !== 'none' && circle(c, c, 4, { fill: RED, stroke: 'none' }),
            (kind === 'radius' || kind === 'all') && line(c, c, c + 84, c, { stroke: RED, 'stroke-width': 3 }),
            (kind === 'diameter' || kind === 'all') && line(...polar(c, c, 84, 60), ...polar(c, c, 84, 240), { stroke: BLUE, 'stroke-width': 3 }),
            kind === 'chords' && [[20, 160], [60, 240], [340, 215], [320, 260]].map(([a, b], i) => el('g', {},
                line(...polar(c, c, 84, a), ...polar(c, c, 84, b), { stroke: i === 1 ? RED : BLUE }),
                text(...polar(c, c - 2, 94, a).map(v => Math.min(192, Math.max(12, v))), 'アイウエ'[i], { 'font-size': 15 }))),
            text(kind === 'diameter' ? c - 26 : c + 42, c - 8, label, { fill: RED }));
    }

    /** 半径 r の円を箱にならべた図 */
    const ballsInBox = (cols, rows, label) => svg(cols * 60 + 60, rows * 60 + 50, '箱に入ったボール',
        rect(30, 10, cols * 60, rows * 60, { fill: '#fff8ea' }),
        range(rows).map(r => range(cols).map(c => circle(60 + c * 60, 40 + r * 60, 30, { fill: '#ffd7d7' }))),
        text(30 + cols * 30, rows * 60 + 36, label));

    /** 三角形をならべる。kinds は 'equilateral' | 'isosceles' | 'right' | 'scalene' */
    function triangles(kinds, showTicks = false) {
        const shapes = new Map([
            ['equilateral', [[50, 16.6], [10, 86], [90, 86]]],
            ['isosceles', [[50, 6], [24, 86], [76, 86]]],
            ['right', [[18, 20], [18, 86], [92, 86]]],
            ['scalene', [[70, 22], [8, 86], [94, 86]]],
        ]);
        const names = kinds.length > 1 ? 'あいうえお' : '';
        return svg(kinds.length * 110, 122, '三角形', kinds.map((kind, i) => {
            const points = shapes.get(kind).map(([x, y]) => [x + i * 110, y]);
            const tick = (a, b) => {
                const mx = (a[0] + b[0]) / 2; const my = (a[1] + b[1]) / 2;
                const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
                return line(mx - 7 * Math.cos(angle), my - 7 * Math.sin(angle), mx + 7 * Math.cos(angle), my + 7 * Math.sin(angle), { stroke: RED });
            };
            return el('g', {}, poly(points), kind === 'right' && path(`M${18 + i * 110} 74 h12 v12`, { stroke: RED }),
                showTicks && kind !== 'scalene' && kind !== 'right' && [tick(points[0], points[1]), tick(points[0], points[2]), kind === 'equilateral' && tick(points[1], points[2])],
                names && text(50 + i * 110, 114, names[i]));
        }));
    }

    /** 角。protractor を付けると分度器を重ねる */
    function angle(degrees, protractor = false, label = '') {
        const cx = 160; const cy = degrees > 180 ? 130 : 160;
        const [ex, ey] = polar(cx, cy, 125, degrees);
        const [ax, ay] = polar(cx, cy, 34, degrees);
        return svg(320, degrees > 180 ? 262 : 185, protractor ? '分度器で測った角' : '角',
            protractor && path(`M${cx - 130} ${cy} A130 130 0 0 1 ${cx + 130} ${cy} Z`, { fill: '#eef7ee', stroke: GREEN }),
            protractor && range(37).map(i => {
                const [x1, y1] = polar(cx, cy, 130, i * 5);
                const [x2, y2] = polar(cx, cy, i % 2 ? 124 : 118, i * 5);
                const [tx, ty] = polar(cx, cy, 107, i * 5);
                return el('g', {}, line(x1, y1, x2, y2, { stroke: GREEN, 'stroke-width': 1.3 }),
                    i % 6 === 0 && text(tx, ty + (i % 36 ? 5 : -3), i * 5, { 'font-size': 13, fill: '#236b3b' }));
            }),
            path(`M${cx + 34} ${cy} A34 34 0 ${degrees > 180 ? 1 : 0} 0 ${ax} ${ay}`, { stroke: ORANGE, 'stroke-width': 4 }),
            line(cx, cy, cx + 135, cy, { 'stroke-width': 3 }), line(cx, cy, ex, ey, { 'stroke-width': 3, stroke: RED }),
            circle(cx, cy, 4, { fill: INK }), label && text(...polar(cx, cy - 2, 58, Math.min(degrees, 180) / 2), label, { 'font-weight': 'bold' }));
    }

    /** 1 cm² のますを並べた長方形 */
    function gridRect(rows, cols, { unit = 'cm', showCells = true, size = 24 } = {}) {
        return svg(cols * size + 90, rows * size + 44, `たて${rows}${unit}、横${cols}${unit}の長方形`,
            rect(60, 10, cols * size, rows * size),
            showCells && [range(cols - 1).map(i => line(60 + (i + 1) * size, 10, 60 + (i + 1) * size, 10 + rows * size, { 'stroke-width': 0.8 })),
                range(rows - 1).map(i => line(60, 10 + (i + 1) * size, 60 + cols * size, 10 + (i + 1) * size, { 'stroke-width': 0.8 }))],
            text(30, 15 + (rows * size) / 2, `${rows}${unit}`), text(60 + (cols * size) / 2, rows * size + 32, `${cols}${unit}`));
    }

    /** 右上が欠けた L 字の図形（単位 cm） */
    function lShape(height, width, cutHeight, cutWidth) {
        const k = 22; const x = 56; const y = 30;
        return svg(width * k + 116, height * k + 66, 'Lの字の形',
            poly([[x, y], [x + (width - cutWidth) * k, y], [x + (width - cutWidth) * k, y + cutHeight * k], [x + width * k, y + cutHeight * k], [x + width * k, y + height * k], [x, y + height * k]]),
            text(28, y + (height * k) / 2 + 5, `${height}cm`), text(x + (width * k) / 2, y + height * k + 24, `${width}cm`),
            text(x + ((width - cutWidth) * k) / 2, 22, `${width - cutWidth}cm`),
            text(x + width * k + 28, y + ((height + cutHeight) * k) / 2 + 5, `${height - cutHeight}cm`));
    }

    /** 四角形をならべる */
    function quads(kinds) {
        const shapes = new Map([
            ['trapezoid', [[34, 20], [74, 20], [98, 80], [8, 80]]],
            ['parallelogram', [[32, 22], [102, 22], [78, 80], [8, 80]]],
            ['rhombus', [[55, 10], [96, 50], [55, 90], [14, 50]].map(([x, y]) => [x, 50 + (y - 50) * 0.72])],
            ['rectangle', [[10, 24], [100, 24], [100, 78], [10, 78]]],
            ['square', [[24, 18], [86, 18], [86, 80], [24, 80]]],
            ['irregular', [[20, 14], [92, 34], [78, 84], [8, 70]]],
        ]);
        const names = kinds.length > 1 ? 'あいうえお' : '';
        return svg(kinds.length * 112, 120, '四角形', kinds.map((kind, i) => el('g', {},
            poly(shapes.get(kind).map(([x, y]) => [x + i * 112, y])), names && text(55 + i * 112, 112, names[i]))));
    }

    /** 2 本の直線。'perpendicular' | 'parallel' | 'slant' を並べる */
    function linePairs(kinds) {
        const names = kinds.length > 1 ? 'あいうえお' : '';
        return svg(kinds.length * 120, 126, '2本の直線', kinds.map((kind, i) => {
            const x = i * 120;
            const pair = kind === 'perpendicular' ? [[20, 30, 100, 78], [84, 14, 36, 94]]
                : kind === 'parallel' ? [[14, 60, 90, 16], [28, 92, 104, 48]] : [[14, 30, 106, 46], [20, 92, 98, 26]];
            return el('g', {}, pair.map(p => line(p[0] + x, p[1], p[2] + x, p[3], { 'stroke-width': 3 })), names && text(60 + x, 118, names[i]));
        }));
    }

    /** 直方体の見取図。label を付けると頂点に名前を書く */
    function box(width, depth, height, { labels = false, sizes = false } = {}) {
        const k = 20; const x = 40; const y = 26 + depth * k * 0.5;
        const dx = depth * k * 0.5; const w = width * k; const h = height * k;
        const front = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
        const back = front.map(([a, b]) => [a + dx, b - dx]);
        const hidden = { 'stroke-dasharray': '5 4', stroke: '#7d93a5' };
        const names = [[back[0], 'ア', -10, -4], [back[1], 'イ', 12, -4], [front[1], 'ウ', 13, 16], [front[0], 'エ', -12, 6],
            [back[3], 'オ', 12, -6], [back[2], 'カ', 13, 6], [front[2], 'キ', 10, 20], [front[3], 'ク', -10, 20]];
        return svg(w + dx + 90, h + dx + 64, '直方体の見取図',
            poly([front[0], front[1], back[1], back[0]], { fill: '#eef6fc' }), poly([front[1], back[1], back[2], front[2]], { fill: '#c7dff1' }), poly(front),
            line(...back[3], ...back[0], hidden), line(...back[3], ...back[2], hidden), line(...back[3], ...front[3], hidden),
            labels && names.map(([p, name, ox, oy]) => text(p[0] + ox, p[1] + oy, name)),
            sizes && [text(x + w / 2, y + h + 22, `${width}cm`), text(x + w + dx + 26, y - dx + h / 2, `${height}cm`),
                text(x + w + dx / 2 + 24, y + h - dx / 2 + 12, `${depth}cm`)]);
    }

    /** 正方形をつないだ図。cells は [列, 行, 文字] の並び */
    function squares(cells, size = 40) {
        const cols = Math.max(...cells.map(c => c[0])) + 1;
        const rows = Math.max(...cells.map(c => c[1])) + 1;
        return svg(cols * size + 10, rows * size + 10, '正方形をつないだ形', cells.map(([c, r, name]) => el('g', {},
            rect(5 + c * size, 5 + r * size, size, size), name && text(5 + (c + 0.5) * size, 11 + (r + 0.5) * size, name))));
    }

    /** 方眼の上の点。points は [横, たて, 文字] の並び */
    function coordinates(points, cols = 6, rows = 5) {
        const x = v => 34 + v * 40; const y = v => 20 + (rows - v) * 40;
        return svg(cols * 40 + 60, rows * 40 + 56, '横とたての位置',
            range(cols + 1).map(i => el('g', {}, line(x(i), y(0), x(i), y(rows), { 'stroke-width': i ? 0.8 : 2 }), text(x(i), y(0) + 20, i, { 'font-size': 14 }))),
            range(rows + 1).map(i => el('g', {}, line(x(0), y(i), x(cols), y(i), { 'stroke-width': i ? 0.8 : 2 }), i > 0 && text(x(0) - 14, y(i) + 5, i, { 'font-size': 14 }))),
            points.map(([px, py, name]) => el('g', {}, circle(x(px), y(py), 7, { fill: RED, stroke: 'none' }), text(x(px) + 16, y(py) - 9, name))));
    }

    // ---- グラフと表 ----
    /** ぼうグラフ。data は [名前, 数] の並び */
    function bars(data, { max, step, unit = '' }) {
        const y = v => 190 - (v / max) * 160;
        const gap = 330 / data.length;
        return svg(390, 226, 'ぼうグラフ', text(24, 18, unit && `(${unit})`, { 'font-size': 13 }),
            range(max / step + 1).map(i => el('g', {}, line(44, y(i * step), 380, y(i * step), { 'stroke-width': 0.7 }), text(26, y(i * step) + 5, tidy(i * step), { 'font-size': 13 }))),
            data.map(([name, value], i) => el('g', {}, rect(52 + i * gap, y(value), gap * 0.62, 190 - y(value), { fill: BLUE, stroke: 'none' }),
                text(52 + i * gap + gap * 0.31, 210, name, { 'font-size': 14 }))),
            line(44, 30, 44, 190), line(44, 190, 380, 190));
    }

    /** 折れ線グラフ。series は数の並び、またはその並び */
    function lineGraph(labels, series, { min = 0, max, step, unit = '', names = [] }) {
        const sets = Array.isArray(series[0]) ? series : [series];
        const y = v => 200 - ((v - min) / (max - min)) * 165;
        const x = i => 60 + (i * 320) / (labels.length - 1);
        const colors = [RED, BLUE];
        return svg(420, 240, '折れ線グラフ', text(28, 18, unit && `(${unit})`, { 'font-size': 13 }),
            range(Math.round((max - min) / step) + 1).map(i => el('g', {}, line(48, y(min + i * step), 392, y(min + i * step), { 'stroke-width': 0.7 }),
                text(28, y(min + i * step) + 5, tidy(min + i * step), { 'font-size': 13 }))),
            labels.map((name, i) => text(x(i), 222, name, { 'font-size': 13 })),
            sets.map((values, s) => el('g', {},
                el('polyline', { points: values.map((v, i) => `${x(i)},${y(v)}`).join(' '), fill: 'none', stroke: colors[s], 'stroke-width': 3, 'stroke-dasharray': s ? '7 4' : undefined }),
                values.map((v, i) => circle(x(i), y(v), 4, { fill: colors[s], stroke: 'none' })),
                names[s] && text(x(labels.length - 1) - 24, y(values[values.length - 1]) + (s ? 20 : -12), names[s], { fill: colors[s], 'font-size': 14 }))),
            line(48, 30, 48, 200), line(48, 200, 392, 200));
    }

    /** 表。はじめの行とはじめの列は見出し */
    function table(rows) {
        const node = document.createElement('table');
        node.className = 'fig-table';
        rows.forEach((cells, r) => {
            const tr = document.createElement('tr');
            cells.forEach((value, c) => tr.appendChild(fill(document.createElement(r === 0 || c === 0 ? 'th' : 'td'), value)));
            node.appendChild(tr);
        });
        return node;
    }

    // ---- 理科 ----
    /** 上から見た、棒のかげ。hour は 6〜18 時 */
    function shadow(hour) {
        const cx = 170; const cy = 130;
        const sunAngle = ((hour - 12) / 6) * 90; // 0 で南、-90 で東
        const sun = [cx - 118 * Math.sin(rad(sunAngle)), cy + 92 * Math.cos(rad(sunAngle))];
        const length = 26 + 60 * (Math.abs(hour - 12) / 6);
        const a = Math.atan2(cy - sun[1], cx - sun[0]);
        const tip = [cx + length * Math.cos(a), cy + length * Math.sin(a)];
        return svg(340, 262, '上から見た太陽とぼうのかげ', circle(cx, cy, 104, { fill: '#f3ead7', stroke: '#c9b48c' }),
            [['北', cx, 18], ['南', cx, 257], ['東', 322, cy + 6], ['西', 18, cy + 6]].map(([name, x, y]) => text(x, y, name, { 'font-weight': 'bold' })),
            line(cx, cy, ...tip, { 'stroke-width': 9, stroke: '#7b7b86' }), circle(cx, cy, 7, { fill: '#8a5a2b' }),
            circle(...sun, 16, { fill: GOLD, stroke: ORANGE }), text(sun[0], sun[1] + 5, '日', { 'font-size': 13 }));
    }

    /** 月の形。age は新月からの日数（0〜29） */
    function moon(age, size = 180) {
        const r = size * 0.4; const c = size / 2;
        const phase = (age % 29.5) / 29.5;
        const k = Math.cos(2 * Math.PI * phase);
        const waxing = phase <= 0.5;
        const edge = waxing ? 1 : 0;
        const bulge = Math.abs(k) * r;
        const inner = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
        return svg(size, size, '月', rect(0, 0, size, size, { fill: '#14213d', stroke: 'none', rx: 14 }), circle(c, c, r, { fill: '#2b3a5c', stroke: 'none' }),
            path(`M${c} ${c - r} A${r} ${r} 0 0 ${edge} ${c} ${c + r} A${bulge} ${r} 0 0 ${inner} ${c} ${c - r} Z`, { fill: '#ffe9a8', stroke: 'none' }));
    }

    /**
     * かん電池と豆電球の回路
     * cells: 電池の数、mode: 'series' | 'parallel'、closed: つながっているか、load: 光らせる物か 'M'（モーター）、reverse: 電池の向き
     */
    function circuit({ cells = 1, mode = 'series', closed = true, load = '💡', reverse = false } = {}) {
        const battery = (x, y) => el('g', {}, rect(x - 34, y - 13, 60, 26, { fill: reverse ? INK : ORANGE }), rect(x - 34, y - 13, 30, 26, { fill: reverse ? ORANGE : INK }),
            rect(reverse ? x - 41 : x + 26, y - 5, 7, 10, { fill: '#ccc' }), text(x + 14, y + 6, reverse ? '−' : '＋', { fill: '#fff' }), text(x - 19, y + 6, reverse ? '＋' : '−', { fill: '#fff' }));
        const level = !closed ? 0 : mode === 'series' ? cells : 1;
        const wire = { stroke: closed ? RED : INK, 'stroke-width': 3 };
        const y = 170;
        const right = cells === 2 && mode === 'series' ? 236 : reverse ? 186 : 192;
        return svg(320, 214, '電気の回路',
            level > 0 && load === '💡' && range(8).map(i => line(...polar(160, 46, 32, i * 45 + 22), ...polar(160, 46, 32 + level * 11, i * 45 + 22), { stroke: '#f5a300', 'stroke-width': 1.5 + level * 1.5 })),
            load === '💡' ? el('g', {}, circle(160, 46, 25, { fill: ['#eef2f5', '#fff0a8', '#ffd21f'][level] }), path('M150 58 L154 42 L160 52 L166 42 L170 58'))
                : el('g', {}, circle(160, 46, 27, { fill: '#cfd8dc' }), text(160, 53, 'M', { 'font-size': 20 }),
                    level > 0 && path(reverse ? 'M195 62 A40 40 0 0 0 195 28' : 'M125 62 A40 40 0 0 1 125 28', { stroke: RED, 'stroke-width': level * 2 }),
                    level > 0 && text(reverse ? 228 : 92, 50, ['', 'くるくる', 'びゅんびゅん'][level], { 'font-size': 13, fill: RED })),
            path(`M135 60 L40 60 L40 ${y} L${cells === 2 && mode === 'series' ? 80 : 126} ${y}`, wire),
            closed ? path(`M186 60 L280 60 L280 ${y} L${right} ${y}`, wire)
                    : path(`M186 60 L280 60 L280 94 M300 112 L280 138 L280 ${y} L${right} ${y}`, wire),
            cells === 1 && battery(160, y),
            cells === 2 && mode === 'series' && [battery(114, y), battery(203, y), line(147, y, 169, y, wire)],
            cells === 2 && mode === 'parallel' && [path('M96 170 L96 126 L126 126 M192 126 L224 126 L224 170', wire), battery(160, 126), battery(160, y)]);
    }

    /** ぼうじしゃく 2 本。left・right は向かい合う極 */
    function magnets(left, right) {
        const color = pole => (pole === 'N' ? RED : BLUE);
        const other = pole => (pole === 'N' ? 'S' : 'N');
        const attract = left !== right;
        const bar = (x, a, b) => el('g', {}, rect(x, 40, 50, 36, { fill: color(a) }), rect(x + 50, 40, 50, 36, { fill: color(b) }),
            text(x + 25, 65, a, { fill: '#fff', 'font-size': 20 }), text(x + 75, 65, b, { fill: '#fff', 'font-size': 20 }));
        return svg(340, 116, '2本のぼうじしゃく', bar(attract ? 54 : 24, other(left), left), bar(attract ? 186 : 216, right, other(right)),
            attract ? [arrow(80, 98, 130, 98, GREEN), arrow(260, 98, 210, 98, GREEN)] : [arrow(120, 98, 70, 98), arrow(220, 98, 270, 98)]);
    }

    /** 注射器。kind は 'air' | 'water'、push は 0〜10 の力 */
    function syringe(kind, push) {
        const top = kind === 'air' ? 50 + push * 7 : 50;
        return svg(220, 220, kind === 'air' ? '空気の入った注射器' : '水の入った注射器',
            rect(78, top, 64, 180 - top, { fill: kind === 'air' ? `rgba(120,190,230,${0.18 + push * 0.05})` : '#4da3e0', stroke: 'none' }),
            kind === 'air' && range(18).map(i => circle(88 + (i % 6) * 9, top + 12 + Math.floor(i / 6) * ((168 - top) / 3), 2.6, { fill: BLUE, stroke: 'none' })),
            path('M78 26 L78 180 L142 180 L142 26', { 'stroke-width': 4 }), rect(72, 180, 76, 14, { fill: '#8d6e63' }),
            rect(80, top - 10, 60, 10, { fill: INK }), line(110, top - 10, 110, 8, { 'stroke-width': 8 }),
            push > 0 && arrow(180, 14, 180, 14 + 16 + push * 5), push > 0 && arrow(40, 176, 40, 176 - 16 - push * 5, GREEN),
            text(180, 118, push ? 'おす力' : '', { 'font-size': 13, fill: RED }), text(40, 206, push ? 'おし返す力' : '', { 'font-size': 12, fill: '#236b3b' }));
    }

    /** こん虫の体（頭・むね・はら） */
    const insect = (names = ['頭', 'むね', 'はら']) => svg(340, 200, 'こん虫の体を上から見た図',
        [[140, 40, 118, 20], [160, 40, 168, 10], [186, 40, 214, 18]].map(([x, , tx, ty]) => [
            line(x, 84, tx, ty + 8, { 'stroke-width': 4 }), line(x, 104, tx, 180 - ty, { 'stroke-width': 4 })]),
        path('M88 84 Q60 60 44 66', { 'stroke-width': 3 }), path('M88 104 Q60 128 44 122', { 'stroke-width': 3 }),
        circle(104, 94, 20, { fill: '#ffb74d' }), circle(160, 94, 32, { fill: '#81c784' }), el('ellipse', { cx: 246, cy: 94, rx: 56, ry: 26, fill: '#64b5f6', stroke: INK, 'stroke-width': 2 }),
        circle(96, 85, 3.5, { fill: INK }), circle(96, 103, 3.5, { fill: INK }),
        text(106, 99, names[0], { 'font-size': 14 }), text(160, 99, names[1], { 'font-size': 14 }), text(246, 99, names[2], { 'font-size': 14 }));

    /** 植物の体（葉・くき・根） */
    const plant = (names = ['葉', 'くき', '根']) => svg(300, 230, '植物の体',
        rect(20, 150, 260, 76, { fill: '#e2c9a6', stroke: 'none' }), line(140, 40, 140, 150, { stroke: GREEN, 'stroke-width': 8 }),
        path('M140 110 Q90 110 72 74 Q120 70 140 110 Z M140 84 Q186 84 206 48 Q160 46 140 84 Z', { fill: '#7bc67e', stroke: GREEN }), circle(140, 32, 16, { fill: '#ff8a9a', stroke: RED }),
        path('M140 150 L140 212 M140 164 Q112 176 100 204 M140 168 Q170 178 182 204 M140 182 Q124 196 122 216 M140 186 Q156 198 160 216', { stroke: '#8a5a2b', 'stroke-width': 3 }),
        [[names[0], 226, 60], [names[1], 176, 132], [names[2], 222, 194]].map(([name, x, y]) => text(x, y, name, { 'font-size': 18, 'font-weight': 'bold' })));

    /** 虫めがねで日光を集める。distance は紙からの近さ 0〜10（8 で一番小さい） */
    function lens(distance) {
        const half = 6 + Math.abs(8 - distance) * 6;
        const y = 50; const paper = 70 + distance * 14;
        const cross = distance > 8;
        return svg(300, 256, '虫めがねで集めた日光',
            range(5).map(i => line(100 + i * 25, 4, 100 + i * 25, y, { stroke: ORANGE })),
            poly([[100, y], [200, y], [150 + (cross ? -half : half), paper], [150 - (cross ? -half : half), paper]], { fill: '#fff0a8', stroke: 'none' }),
            el('ellipse', { cx: 150, cy: y, rx: 58, ry: 9, fill: '#bfe3f7', stroke: INK, 'stroke-width': 2 }),
            line(208, y, 262, y, { 'stroke-width': 7 }), rect(60, paper, 180, 10, { fill: '#5d6d7e', stroke: 'none' }),
            el('ellipse', { cx: 150, cy: paper + 1, rx: half, ry: 4, fill: '#fff', stroke: ORANGE }), text(150, paper + 32, '黒い紙', { 'font-size': 14 }));
    }

    /** ゴムで走る車。stretch は引いた長さ(cm) */
    function rubberCar(stretch, distance) {
        const x = 70 + distance * 0.5;
        return svg(420, 110, 'ゴムで走る車', line(20, 80, 410, 80), line(60, 40, 60, 80, { 'stroke-width': 5, stroke: GREEN }),
            range(7).map(i => el('g', {}, line(70 + i * 50, 80, 70 + i * 50, 88), text(70 + i * 50, 104, `${i}m`, { 'font-size': 13 }))),
            line(60, 30, 60 - stretch * 3, 30, { stroke: RED, 'stroke-width': 4 }), el('g', { transform: `translate(${2 * x} 0) scale(-1 1)` }, text(x, 78, '🚗', { 'font-size': 32 })));
    }

    /** うでの曲げのばし。bend は 0（のばす）〜 1（曲げる） */
    function arm(bend) {
        const [hx, hy] = polar(190, 150, 110, 10 + bend * 110);
        const bulge = 10 + bend * 20;
        return svg(330, 230, 'うでの骨と筋肉', line(40, 150, 190, 150, { stroke: '#d9c9a3', 'stroke-width': 16, 'stroke-linecap': 'round' }),
            line(190, 150, hx, hy, { stroke: '#d9c9a3', 'stroke-width': 14, 'stroke-linecap': 'round' }), circle(190, 150, 11, { fill: '#fff' }),
            path(`M60 140 Q120 ${136 - bulge * 2} ${190 + (hx - 190) * 0.25} ${150 + (hy - 150) * 0.25} Q130 ${146 - bulge * 0.2} 60 140 Z`, { fill: '#e57373', stroke: RED }),
            path(`M60 160 Q120 ${200 - bulge * 0.8} 196 162 Q120 164 60 160 Z`, { fill: '#f4a9a9', stroke: RED }),
            text(hx + 6, hy - 4, '✋', { 'font-size': 32 }), text(112, 88, bend > 0.5 ? 'ちぢむ' : 'ゆるむ', { fill: RED }), text(112, 218, bend > 0.5 ? 'ゆるむ' : 'ちぢむ', { fill: RED }));
    }

    /** 星空。stars は [x, y, 大きさ, 色, 名前] の並び、links は結ぶ番号 */
    const sky = (stars, links = [], note = '') => svg(340, 240, '星空の図', rect(0, 0, 340, 240, { fill: '#14213d', stroke: 'none', rx: 14 }),
        links.map(([a, b]) => line(stars[a][0], stars[a][1], stars[b][0], stars[b][1], { stroke: '#6f86b5', 'stroke-width': 1.2 })),
        stars.map(([x, y, r, color, name]) => el('g', {}, circle(x, y, r, { fill: color, stroke: 'none' }), name && text(x, y - r - 6, name, { fill: '#fff', 'font-size': 13 }))),
        note && text(170, 230, note, { fill: '#c9d6f0', 'font-size': 13 }));
    /** オリオン座。turn で全体を回す（度） */
    function orion(turn = 0, dx = 0, dy = 0, named = true) {
        const base = [[-40, -55, 6, '#ff9a7a', 'ベテルギウス'], [36, -48, 4, '#fff'], [-14, 2, 3.5, '#fff'], [0, -2, 3.5, '#fff'], [14, -7, 3.5, '#fff'], [-30, 58, 4, '#fff'], [44, 50, 6, '#a9d0ff', 'リゲル']];
        const stars = base.map(([x, y, r, color, name]) => {
            const a = rad(turn);
            return [170 + dx + x * Math.cos(a) - y * Math.sin(a), 118 + dy + x * Math.sin(a) + y * Math.cos(a), r, color, named ? name : ''];
        });
        return sky(stars, [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]);
    }
    /** 時刻で動く星座。hour は 18〜30 時（東から南を通って西へ） */
    function starPath(hour) {
        const t = (hour - 18) / 12;
        const degrees = 160 - t * 140;
        const x = 170 - 118 * Math.cos(rad(180 - degrees));
        const y = 205 - 120 * Math.sin(rad(degrees));
        const a = rad((t - 0.5) * 80);
        const pattern = [[-15, -20], [14, -18], [-5, 1], [0, 0], [5, -2], [-11, 21], [16, 18]].map(([px, py]) =>
            circle(x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a), 2.8, { fill: '#fff', stroke: 'none' }));
        return svg(340, 240, '南の空と星座', rect(0, 0, 340, 240, { fill: '#14213d', stroke: 'none', rx: 14 }), rect(0, 206, 340, 34, { fill: '#24433a', stroke: 'none' }),
            pattern, [['東', 30], ['南', 170], ['西', 310]].map(([name, px]) => text(px, 229, name, { fill: '#fff' })));
    }

    /** 氷を熱しつづけたときの温度。t は 0〜10 */
    function boiling(t) {
        const temp = [[0, -10], [1, 0], [3, 0], [7, 100], [10, 100]];
        const x = v => 50 + v * 31; const y = v => 170 - v * 1.3;
        const i = temp.findIndex(([a], k) => k + 1 < temp.length && t <= temp[k + 1][0] && t >= a);
        const [[a, p], [b, q]] = [temp[i], temp[i + 1]];
        const now = p + ((q - p) * (t - a)) / (b - a);
        const past = temp.filter(([v]) => v < t).concat([[t, now]]);
        const figure = svg(380, 220, '温度の変わり方のグラフ', [0, 20, 40, 60, 80, 100].map(v => el('g', {}, line(50, y(v), 364, y(v), { 'stroke-width': 0.7 }), text(28, y(v) + 5, `${v}℃`, { 'font-size': 12 }))),
            line(50, 26, 50, 190), line(50, 190, 364, 190), text(214, 210, '熱した時間 →', { 'font-size': 13 }),
            el('polyline', { points: past.map(([v, w]) => `${x(v)},${y(w)}`).join(' '), fill: 'none', stroke: RED, 'stroke-width': 4 }), circle(x(t), y(now), 6, { fill: RED, stroke: 'none' }));
        return { figure, temperature: Math.round(now) };
    }

    /** 温まり方。kind は 'metal' | 'water'、t は 0〜10 */
    function heating(kind, t) {
        const warm = f => `rgb(${Math.round(120 + 135 * f)},${Math.round(180 - 90 * f)},${Math.round(230 - 170 * f)})`;
        const clamp = v => Math.max(0, Math.min(1, v));
        if (kind === 'metal') {
            return svg(340, 130, '金ぞくのぼうを熱する図', range(20).map(i => rect(30 + i * 14, 40, 14.5, 20, { fill: warm(clamp(t / 4 - i / 10)), stroke: 'none' })), text(40, 104, '🔥', { 'font-size': 34 }));
        }
        return svg(260, 230, '水を熱する図', range(8).map(i => rect(60, 40 + i * 15, 140, 15.5, { fill: warm(clamp(t / 4 - i / 5.5)), stroke: 'none' })),
            path('M58 26 L58 162 L202 162 L202 26', { 'stroke-width': 4 }), t > 0 && [arrow(84, 148, 84, 62, '#fff'), arrow(176, 62, 176, 148, '#fff'), arrow(100, 52, 160, 52, '#fff')], text(84, 206, '🔥', { 'font-size': 34 }));
    }

    // ---- 地図 ----
    /** 地図記号。今の地形図の記号を、線だけで かき直したもの */
    const MAP_SYMBOLS = {
        学校: () => text(60, 78, '文', { 'font-size': 54 }),
        高等学校: () => [circle(60, 60, 40, { fill: 'none', 'stroke-width': 4 }), text(60, 76, '文', { 'font-size': 44 })],
        市役所: () => [circle(60, 60, 36, { fill: 'none', 'stroke-width': 5 }), circle(60, 60, 20, { fill: 'none', 'stroke-width': 5 })],
        交番: () => path('M34 34 L86 86 M86 34 L34 86', { 'stroke-width': 6 }),
        けいさつ署: () => [circle(60, 60, 40, { fill: 'none', 'stroke-width': 4 }), path('M36 36 L84 84 M84 36 L36 84', { 'stroke-width': 5 })],
        消防署: () => path('M60 98 L60 58 M32 24 Q32 58 60 58 Q88 58 88 24', { 'stroke-width': 6 }),
        ゆうびん局: () => [circle(60, 60, 40, { fill: 'none', 'stroke-width': 4 }), path('M40 42 L80 42 M40 56 L80 56 M60 56 L60 84', { 'stroke-width': 5 })],
        病院: () => [path('M28 28 L92 28 L92 70 L60 96 L28 70 Z', { 'stroke-width': 4 }), path('M60 38 L60 74 M42 56 L78 56', { 'stroke-width': 6 })],
        神社: () => path('M24 34 L96 34 M32 52 L88 52 M42 34 L42 96 M78 34 L78 96', { 'stroke-width': 5 }),
        寺: () => path('M60 28 L60 92 M28 60 L92 60 M60 28 L28 28 M28 60 L28 92 M60 92 L92 92 M92 60 L92 28', { 'stroke-width': 6 }),
        図書館: () => path('M60 40 Q42 26 22 34 L22 84 Q42 76 60 90 Q78 76 98 84 L98 34 Q78 26 60 40 L60 90', { 'stroke-width': 4 }),
        田: () => path('M50 40 L50 80 M70 40 L70 80', { 'stroke-width': 5 }),
        畑: () => path('M40 40 Q44 66 60 80 Q76 66 80 40', { 'stroke-width': 5 }),
        茶畑: () => [[60, 40], [40, 76], [80, 76]].map(([x, y]) => circle(x, y, 8, { fill: INK, stroke: 'none' })),
        果樹園: () => [circle(60, 66, 26, { fill: 'none', 'stroke-width': 5 }), path('M60 40 L60 24', { 'stroke-width': 5 })],
        温せん: () => [path('M30 66 Q28 92 60 92 Q92 92 90 66', { 'stroke-width': 5 }), [42, 60, 78].map(x => path(`M${x} 74 Q${x - 8} 62 ${x} 50 Q${x + 8} 38 ${x} 26`, { 'stroke-width': 4 }))],
    };
    const mapSymbol = name => svg(120, 120, '地図記号', rect(2, 2, 116, 116, { fill: '#fff', stroke: '#b8c9d9' }), MAP_SYMBOLS[name]());

    /** 方位じしん。names は [北, 東, 南, 西] */
    const compass = (names = ['北', '東', '南', '西']) => svg(200, 200, '方位の図', circle(100, 100, 62, { fill: '#fff' }),
        poly([[100, 44], [112, 100], [88, 100]], { fill: RED, stroke: 'none' }), poly([[100, 156], [112, 100], [88, 100]], { fill: '#9fb3c4', stroke: 'none' }),
        [[100, 28], [182, 106], [100, 184], [18, 106]].map(([x, y], i) => text(x, y, names[i], { 'font-size': 20, 'font-weight': 'bold' })));

    /** 3×3 の町の地図（上が北）。places は 左上から じゅんに 9 か所の絵文字 */
    const townMap = places => svg(300, 330, '町の地図（上が北）', range(9).map(i => {
        const x = 15 + (i % 3) * 90; const y = 45 + Math.floor(i / 3) * 90;
        return el('g', {}, rect(x, y, 90, 90, { fill: i % 2 ? '#eef7e6' : '#f7f3e6', stroke: '#b8c9a8' }), text(x + 45, y + 60, places[i], { 'font-size': 40 }));
    }), arrow(150, 38, 150, 10), text(172, 28, '北', { 'font-weight': 'bold' }));

    /** 都道府県を同じ大きさの四角で表した地図。[名前, 地方, 横, たて] */
    const PREFECTURES = [
        ['北海道', '北海道', 13, 0], ['青森県', '東北', 12, 2], ['秋田県', '東北', 11, 3], ['岩手県', '東北', 12, 3], ['山形県', '東北', 11, 4], ['宮城県', '東北', 12, 4], ['福島県', '東北', 12, 5],
        ['茨城県', '関東', 13, 6], ['栃木県', '関東', 12, 6], ['群馬県', '関東', 11, 6], ['埼玉県', '関東', 11, 7], ['東京都', '関東', 12, 7], ['千葉県', '関東', 13, 7], ['神奈川県', '関東', 12, 8],
        ['新潟県', '中部', 11, 5], ['富山県', '中部', 10, 5], ['石川県', '中部', 9, 5], ['福井県', '中部', 8, 6], ['岐阜県', '中部', 9, 6], ['長野県', '中部', 10, 6], ['山梨県', '中部', 10, 7], ['愛知県', '中部', 9, 7], ['静岡県', '中部', 10, 8],
        ['三重県', '近畿', 8, 8], ['滋賀県', '近畿', 8, 7], ['京都府', '近畿', 7, 7], ['兵庫県', '近畿', 6, 7], ['大阪府', '近畿', 6, 8], ['奈良県', '近畿', 7, 8], ['和歌山県', '近畿', 7, 9],
        ['鳥取県', '中国', 5, 7], ['島根県', '中国', 4, 7], ['岡山県', '中国', 5, 8], ['広島県', '中国', 4, 8], ['山口県', '中国', 3, 8],
        ['香川県', '四国', 5, 10], ['愛媛県', '四国', 4, 10], ['徳島県', '四国', 5, 11], ['高知県', '四国', 4, 11],
        ['福岡県', '九州', 1, 9], ['佐賀県', '九州', 0, 9], ['大分県', '九州', 2, 9], ['長崎県', '九州', 0, 10], ['熊本県', '九州', 1, 10], ['宮崎県', '九州', 2, 10], ['鹿児島県', '九州', 1, 11], ['沖縄県', '九州', 0, 13],
    ];
    const REGION_COLORS = { 北海道: '#cfe3f5', 東北: '#d5edd8', 関東: '#fde2b8', 中部: '#f6d3d3', 近畿: '#e3d6f2', 中国: '#fdf0b5', 四国: '#cdeeea', 九州: '#f8d7e8' };
    /** marked に入れた都道府県だけを こくぬる。names なら 頭の 2 文字まで書く */
    const label = name => (name === '北海道' ? name : name.slice(0, -1));
    const japan = (marked = [], names = false) => svg(452, 452, '日本の都道府県の かんたんな地図', PREFECTURES.map(([name, region, x, y]) => {
        const hit = marked.includes(name);
        return el('g', {}, rect(4 + x * 32, 4 + y * 32, 30, 30, { rx: 5, fill: hit ? RED : REGION_COLORS[region], stroke: hit ? INK : '#8fa3b5', 'stroke-width': hit ? 2.5 : 1 }),
            names && text(19 + x * 32, 23 + y * 32, label(name), { 'font-size': label(name).length > 2 ? 9.5 : 12, fill: hit ? '#fff' : INK }));
    }));

    // ---- 高学年の図形とグラフ ----
    /** 点をむすんだ図形に、文字と点線を付ける。labels は [横, たて, 文字]、dashes は [x1, y1, x2, y2] の並び */
    const labelled = (points, labels = [], dashes = [], width = 300, height = 190, name = '図形') => svg(width, height, name, poly(points),
        dashes.map(d => line(...d, { stroke: RED, 'stroke-dasharray': '6 4' })), labels.map(([x, y, value]) => text(x, y, value, { 'font-size': 16 })));

    const parallelogram = (base, height) => labelled([[80, 30], [260, 30], [210, 140], [30, 140]],
        [[120, 166, `${base}cm`], [112, 92, `${height}cm`]], [[80, 30, 80, 140]], 300, 180, '平行四辺形');
    const triangleArea = (base, height) => labelled([[110, 24], [260, 140], [40, 140]],
        [[150, 166, `${base}cm`], [140, 96, `${height}cm`]], [[110, 24, 110, 140]], 300, 180, '三角形');
    const trapezoid = (top, bottom, height) => labelled([[90, 34], [200, 34], [260, 140], [40, 140]],
        [[145, 24, `${top}cm`], [150, 166, `${bottom}cm`], [122, 94, `${height}cm`]], [[90, 34, 90, 140]], 300, 180, '台形');
    const rhombus = (wide, tall) => labelled([[150, 16], [260, 90], [150, 164], [40, 90]],
        [[100, 82, `${wide}cm`], [178, 140, `${tall}cm`]], [[40, 90, 260, 90], [150, 16, 150, 164]], 300, 184, 'ひし形（たてと横の対角線の長さつき）');

    /** 円の中にかいた正多角形。spokes で中心からの線も引く */
    function polygon(sides, { spokes = false, ring = true, label = '' } = {}) {
        const points = range(sides).map(i => polar(110, 110, 88, 90 + (360 / sides) * i));
        return svg(220, 220, `正${sides}角形`, ring && circle(110, 110, 88, { fill: '#fff', stroke: '#8fa3b5' }), poly(points),
            spokes && points.map(([x, y]) => line(110, 110, x, y, { stroke: RED, 'stroke-width': 1.5 })),
            label && text(...polar(110, 114, 40, 90 + 180 / sides), label, { 'font-size': 15 }));
    }

    const PASTELS = ['#9cc7ea', '#ffc58a', '#a5d9b4', '#fbe08a', '#cfd8dc', '#d9c8ef'];
    /** 割合の円グラフ。data は [名前, %] の並び。真上から右回りにかく */
    function pie(data) {
        const colors = PASTELS;
        let sum = 0;
        return svg(260, 250, '円グラフ', range(100).map(i => {
            const long = i % 10 === 0;
            return line(...polar(130, 124, 104, 90 - i * 3.6), ...polar(130, 124, long ? 111 : 107, 90 - i * 3.6), { 'stroke-width': 1 });
        }), data.map(([name, percent], i) => {
            const from = sum;
            sum += percent;
            const [x1, y1] = polar(130, 124, 104, 90 - from * 3.6);
            const [x2, y2] = polar(130, 124, 104, 90 - sum * 3.6);
            const [tx, ty] = polar(130, 124, 66, 90 - (from + percent / 2) * 3.6);
            return el('g', {}, path(`M130 124 L${x1} ${y1} A104 104 0 ${percent > 50 ? 1 : 0} 1 ${x2} ${y2} Z`, { fill: colors[i % colors.length], stroke: '#fff' }),
                text(tx, ty + 4, name, { 'font-size': 14 }));
        }), [0, 25, 50, 75].map(v => text(...polar(130, 129, 119, 90 - v * 3.6), v, { 'font-size': 11 })));
    }

    /** 割合の帯グラフ。rows は [見出し, [[名前, %], ...]] の並び */
    function bands(rows) {
        const colors = PASTELS;
        return svg(420, rows.length * 62 + 34, '帯グラフ', rows.map(([title, data], r) => {
            let sum = 0;
            const y = 22 + r * 62;
            return el('g', {}, text(26, y + 24, title, { 'font-size': 13 }), data.map(([name, percent], i) => {
                const x = 54 + sum * 3.5;
                sum += percent;
                return el('g', {}, rect(x, y, percent * 3.5, 38, { fill: colors[i % colors.length], stroke: '#fff' }), text(x + percent * 1.75, y + 24, name, { 'font-size': 13 }));
            }));
        }), range(11).map(i => el('g', {}, line(54 + i * 35, rows.length * 62 + 4, 54 + i * 35, rows.length * 62 + 11, { 'stroke-width': 1 }),
            text(54 + i * 35, rows.length * 62 + 26, i * 10, { 'font-size': 11 }))));
    }

    /** 角柱（sides 角柱）と円柱（sides = 0）の見取図 */
    function prism(sides, label = '') {
        const rx = 70; const ry = 24; const top = 36; const bottom = 150;
        if (!sides) {
            return svg(240, 190, '円柱', path(`M50 ${top} V${bottom} A${rx} ${ry} 0 0 0 190 ${bottom} V${top}`, { fill: PALE }),
                path(`M50 ${bottom} A${rx} ${ry} 0 0 1 190 ${bottom}`, { stroke: '#7d93a5', 'stroke-dasharray': '5 4' }),
                el('ellipse', { cx: 120, cy: top, rx, ry, fill: '#eef6fc', stroke: INK, 'stroke-width': 2 }), label && text(120, 184, label));
        }
        const turn = sides === 3 ? 90 : sides === 4 ? 25 : 90 / sides;
        const ring = y => range(sides).map(i => { const [x, dy] = polar(0, 0, 1, turn + (360 / sides) * i); return [120 + x * rx, y + dy * ry]; });
        const upper = ring(top); const lower = ring(bottom);
        const xs = lower.map(([x]) => x);
        const back = i => lower[i][1] < bottom - 1 && lower[i][0] > Math.min(...xs) + 1 && lower[i][0] < Math.max(...xs) - 1;
        const hidden = { stroke: '#7d93a5', 'stroke-dasharray': '5 4' };
        return svg(240, 190, `${sides}角柱`, range(sides).map(i => { const j = (i + 1) % sides; const far = back(i) || back(j); return el('g', {}, line(...lower[i], ...lower[j], far ? hidden : {}), line(...upper[i], ...lower[i], back(i) ? hidden : {})); }),
            poly(upper, { fill: '#c7dff1' }), label && text(120, 184, label));
    }

    /** 対称な形。kind は図形の名前。axis で対称の軸、center で対称の中心をかく */
    function symmetric(kind, { axis = [], center = false } = {}) {
        const shapes = new Map([
            ['heart', 'M100 60 C80 20 20 30 30 80 C36 116 80 140 100 164 C120 140 164 116 170 80 C180 30 120 20 100 60 Z'],
            ['arrow', 'M100 24 L160 90 L124 90 L124 166 L76 166 L76 90 L40 90 Z'],
            ['parallelogram', 'M70 50 L180 50 L130 140 L20 140 Z'],
            ['z', 'M40 36 L160 36 L160 60 L84 140 L160 140 L160 164 L40 164 L40 140 L116 60 L40 60 Z'],
            ['rectangle', 'M30 55 L170 55 L170 145 L30 145 Z'],
            ['isosceles', 'M100 30 L160 160 L40 160 Z'],
            ['plus', 'M78 30 H122 V78 H170 V122 H122 V170 H78 V122 H30 V78 H78 Z'],
        ]);
        return svg(200, 200, '図形', path(shapes.get(kind), { fill: PALE }),
            axis.map(a => line(...polar(100, 100, 96, a), ...polar(100, 100, 96, a + 180), { stroke: RED, 'stroke-dasharray': '7 4' })),
            center && circle(100, center === true ? 100 : center, 5, { fill: RED, stroke: 'none' }));
    }

    /**
     * 横 x とたて y のグラフ。lines は [[x, y], ...] の並びをいくつか、marks は [x, y, 文字] の並び
     * 目もりは 0 から xMax、0 から yMax まで
     */
    function plot({ xMax, yMax, xStep = 1, yStep = 1, xName = '', yName = '', lines: curves = [], marks = [], dots: showDots = false }) {
        const X = v => 46 + (v / xMax) * 330; const Y = v => 236 - (v / yMax) * 200;
        const colors = [RED, BLUE];
        return svg(420, 274, 'グラフ', range(Math.round(xMax / xStep) + 1).map(i => el('g', {}, line(X(i * xStep), 36, X(i * xStep), 236, { 'stroke-width': i ? 0.6 : 2 }), text(X(i * xStep), 254, tidy(i * xStep), { 'font-size': 12 }))),
            range(Math.round(yMax / yStep) + 1).map(i => el('g', {}, line(46, Y(i * yStep), 376, Y(i * yStep), { 'stroke-width': i ? 0.6 : 2 }), i > 0 && text(26, Y(i * yStep) + 4, tidy(i * yStep), { 'font-size': 12 }))),
            text(46, 20, yName, { 'font-size': 13 }), text(390, 270, xName, { 'font-size': 13 }),
            curves.map((points, i) => el('g', {}, el('polyline', { points: points.map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), fill: 'none', stroke: colors[i % 2], 'stroke-width': 3 }),
                showDots && points.map(([a, b]) => circle(X(a), Y(b), 4, { fill: colors[i % 2], stroke: 'none' })))),
            marks.map(([a, b, name]) => el('g', {}, circle(X(a), Y(b), 5, { fill: INK, stroke: 'none' }), text(X(a) + 14, Y(b) - 9, name, { 'font-size': 14 }))));
    }

    /** ドットプロット。values は数の並び */
    function dotPlot(values, from, to, unit = '') {
        const x = v => 30 + ((v - from) / (to - from)) * 360;
        const count = new Map();
        return svg(420, 160, 'ドットプロット', line(16, 124, 404, 124),
            range(to - from + 1).map(i => el('g', {}, line(x(from + i), 118, x(from + i), 130, { 'stroke-width': 1.3 }), (to - from < 15 || i % 5 === 0) && text(x(from + i), 148, from + i, { 'font-size': 13 }))),
            values.map(v => { const k = count.get(v) || 0; count.set(v, k + 1); return circle(x(v), 108 - k * 18, 7, { fill: BLUE, stroke: 'none' }); }),
            unit && text(394, 104, `(${unit})`, { 'font-size': 12 }));
    }

    /** ヒストグラム（柱状グラフ）。counts は階級ごとの人数。はしの値は from から step ずつ */
    function histogram(counts, from, step, unit = '') {
        const max = Math.max(...counts) + 1;
        const w = 330 / counts.length; const y = v => 196 - (v / max) * 160;
        return svg(410, 236, 'ヒストグラム', text(26, 18, '(人)', { 'font-size': 13 }),
            range(max + 1).map(i => el('g', {}, line(48, y(i), 382, y(i), { 'stroke-width': 0.6 }), text(32, y(i) + 5, i, { 'font-size': 12 }))),
            counts.map((c, i) => rect(48 + i * w, y(c), w, 196 - y(c), { fill: BLUE, stroke: '#fff' })),
            range(counts.length + 1).map(i => text(48 + i * w, 214, tidy(from + i * step), { 'font-size': 13 })), unit && text(384, 230, `(${unit})`, { 'font-size': 12 }));
    }

    // ---- 高学年の理科 ----
    /** ふりこ。length は cm、degrees はふれはば */
    function pendulum(length, degrees, weight = '') {
        const l = 30 + length * 1.5;
        const at = d => [150 + l * Math.sin(rad(d)), 24 + l * Math.cos(rad(d))];
        const [x, y] = at(degrees);
        return svg(300, 220, 'ふりこ', rect(90, 10, 120, 12, { fill: '#a9743f' }), line(150, 24, 150, 24 + l + 14, { 'stroke-dasharray': '5 5', 'stroke-width': 1 }),
            [0, -degrees].map(d => circle(...at(d), 13, { fill: 'none', stroke: '#b5c4d0', 'stroke-dasharray': '4 4' })),
            line(150, 24, x, y), circle(x, y, 14, { fill: ORANGE }), weight && text(x, y + 5, weight, { 'font-size': 11 }));
    }

    /** 実験用てこ。[支点からの目もり, おもりの重さ(g)] を左右に。tilt は 1 で右が下がる */
    function lever([leftAt, leftWeight], [rightAt, rightWeight]) {
        const diff = rightAt * rightWeight - leftAt * leftWeight;
        const tilt = Math.sign(diff) * 9;
        const at = (n, drop = 0) => [180 + n * 25 * Math.cos(rad(tilt)), 60 + n * 25 * Math.sin(rad(tilt)) + drop];
        const load = (n, w) => w > 0 && el('g', {}, line(...at(n), ...at(n, 34)), rect(at(n)[0] - 20, at(n)[1] + 34, 40, 26, { fill: GOLD }), text(at(n)[0], at(n)[1] + 52, `${w}g`, { 'font-size': 13 }));
        return svg(360, 190, '実験用てこ', line(180, 60, 180, 172, { 'stroke-width': 6 }), rect(130, 170, 100, 12, { fill: INK }), line(...at(-6.3), ...at(6.3), { 'stroke-width': 8, stroke: '#a9743f' }),
            range(13).map(i => i !== 6 && text(at(i - 6)[0], at(i - 6)[1] - 10, Math.abs(i - 6), { 'font-size': 12 })), circle(180, 60, 6, { fill: RED, stroke: 'none' }),
            load(-leftAt, leftWeight), load(rightAt, rightWeight));
    }

    /** 地層。layers は上からの [名前, 色, もよう] の並び。もようは 'dots' | 'stones' | 'ash' | '' */
    function strata(layers) {
        const h = 44;
        return svg(320, layers.length * h + 20, '地層の図', layers.map(([name, color, pattern], i) => {
            const y = 10 + i * h;
            const marks = { dots: 1.6, ash: 2.4, stones: 6 }[pattern];
            return el('g', {}, path(`M10 ${y} Q90 ${y - 6} 170 ${y} T310 ${y} V${y + h} H10 Z`, { fill: color }),
                marks && range(pattern === 'stones' ? 14 : 34).map(k => circle(24 + ((k * 61) % 280), y + 10 + ((k * 17) % (h - 18)), marks, { fill: pattern === 'ash' ? '#555' : '#fff', stroke: 'none', opacity: 0.75 })),
                text(160, y + h / 2 + 6, name, { 'font-weight': 'bold', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }));
        }));
    }

    /** 曲がって流れる川を上から見た図 */
    const riverBend = (names = ['外側', '内側']) => svg(320, 200, '曲がって流れる川', rect(0, 0, 320, 200, { fill: '#e6efd0', stroke: 'none' }),
        path('M10 40 C290 14 290 186 10 160', { stroke: '#8cc4ea', 'stroke-width': 40 }), path('M56 37 C274 22 274 178 20 160', { stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '9 7' }),
        text(272, 104, names[0], { 'font-weight': 'bold' }), text(130, 106, names[1], { 'font-weight': 'bold' }), arrow(16, 39, 52, 36));

    /** 電磁石。turns はまき数、batteries は電池の数 */
    function electromagnet(turns, batteries, clips) {
        const n = Math.round(turns / 10);
        return svg(360, 190, '電磁石', rect(60, 40, 220, 22, { fill: '#9aa7b1' }), range(n).map(i => path(`M${84 + i * (170 / n)} 34 q6 18 0 34`, { stroke: ORANGE, 'stroke-width': 4 })),
            range(batteries).map(i => el('g', {}, rect(110 + i * 72, 142, 60, 26, { fill: GOLD }), text(140 + i * 72, 160, '−  +', { 'font-size': 13 }))),
            path(`M84 68 L84 155 L110 155 M${98 + batteries * 72} 155 L262 155 L262 68`),
            range(clips).map(i => el('ellipse', { cx: 294 + (i % 3) * 14, cy: 50 + Math.floor(i / 3) * 12, rx: 6, ry: 4, fill: 'none', stroke: BLUE, 'stroke-width': 2 })));
    }

    /** 花のつくり */
    const flower = (names = ['めしべ', 'おしべ', '花びら', 'がく']) => svg(320, 220, '花のつくり',
        path('M160 170 C70 150 50 80 90 50 C130 60 150 120 160 170 Z', { fill: '#ffd1dc' }), path('M160 170 C250 150 270 80 230 50 C190 60 170 120 160 170 Z', { fill: '#ffd1dc' }),
        [128, 192].map(x => el('g', {}, line(160, 168, x, 82), el('ellipse', { cx: x, cy: 78, rx: 7, ry: 11, fill: GOLD, stroke: INK }))),
        path('M152 168 Q160 136 156 66 H164 Q160 136 168 168 Z', { fill: '#a5d9b4' }), path('M120 168 Q160 196 200 168 L160 182 Z', { fill: GREEN }), line(160, 182, 160, 214, { stroke: GREEN, 'stroke-width': 6 }),
        line(200, 78, 262, 24, { 'stroke-width': 1.3 }), line(74, 70, 50, 50, { 'stroke-width': 1.3 }), line(186, 172, 226, 190, { 'stroke-width': 1.3 }),
        text(160, 54, names[0]), text(272, 20, names[1]), text(40, 42, names[2]), text(250, 198, names[3]));

    const SchoolFigures = {
        el, svg, text, line, rect, circle, path, poly, polar, arrow, emoji, dots, plates, numberLine, fractionBars, strips, hissan, hissanDivision, tape, soroban,
        clock, scale, balance, round, ballsInBox, triangles, angle, gridRect, lShape, quads, linePairs, box, squares, coordinates, bars, lineGraph, table,
        shadow, moon, circuit, magnets, syringe, insect, plant, lens, rubberCar, arm, sky, orion, starPath, boiling, heating,
        MAP_SYMBOLS, mapSymbol, compass, townMap, PREFECTURES, japan,
        labelled, parallelogram, triangleArea, trapezoid, rhombus, polygon, pie, bands, prism, symmetric, plot, dotPlot, histogram,
        pendulum, lever, strata, riverBend, electromagnet, flower,
    };
    if (typeof window !== 'undefined') window.SchoolFigures = SchoolFigures;
    if (isNode) module.exports = SchoolFigures;
})();
