/**
 * がっこうコースの図（小1・小2 で使うもの）
 * Figures for grades 1–2. They are added to the same SchoolFigures object as the elementary ones.
 */
(function () {
    const isNode = typeof module !== 'undefined';
    const F = isNode ? require('./figures-junior.js') : window.SchoolFigures;
    const { el, svg, text, line, rect, circle, path, poly } = F;

    const INK = '#26465f';
    const BLUE = '#3f7ab0';
    const ORANGE = '#f0932b';
    const RED = '#d9534f';
    const range = count => Array.from({ length: count }, (_, i) => i);

    /** 絵文字を 5 こずつ区切って並べる。groups は [絵文字, 数, 消す数] の並びで、1 組ごとに行を変える */
    function items(groups, perRow = 5) {
        const size = 40;
        let row = 0;
        const nodes = groups.map(([mark, count, gone = 0], g) => {
            const top = row * size + g * 14;
            row += Math.max(1, Math.ceil(count / perRow));
            return range(count).map(i => {
                const x = 30 + (i % perRow) * size;
                const y = top + 34 + Math.floor(i / perRow) * size;
                const isGone = i >= count - gone;
                return el('g', {}, text(x, y, mark, { 'font-size': 29, opacity: isGone ? 0.35 : 1 }),
                    isGone && [line(x - 14, y - 24, x + 14, y + 4, { stroke: RED, 'stroke-width': 3 }), line(x + 14, y - 24, x - 14, y + 4, { stroke: RED, 'stroke-width': 3 })]);
            });
        });
        const cols = Math.min(perRow, Math.max(1, ...groups.map(g => g[1])));
        return svg(cols * size + 20, row * size + (groups.length - 1) * 14 + 12, '数える絵', nodes);
    }

    /** 10 こ入る はこ（5 こずつ 2 だん）。a を青、つづけて b をオレンジで入れる。10 をこえると 2 つ目のはこになる */
    function tenFrame(a, b = 0) {
        const size = 32;
        const total = a + b;
        return svg(size * 5 + 20, (total > 10 ? 2 : 1) * (size * 2 + 14) + 6, '10 こ入る はこ', range(total > 10 ? 2 : 1).map(box =>
            range(10).map(i => {
                const x = 10 + (i % 5) * size;
                const y = 8 + box * (size * 2 + 14) + Math.floor(i / 5) * size;
                const at = box * 10 + i;
                return el('g', {}, rect(x, y, size, size, { fill: '#fff', 'stroke-width': 1.5 }),
                    at < total && circle(x + size / 2, y + size / 2, 11, { fill: at < a ? BLUE : ORANGE, stroke: 'none' }));
            })));
    }

    /** 数のブロック。100 のいた、10 のぼう、1 のばら */
    function blocks(number) {
        const [hundreds, tens, ones] = [Math.floor(number / 100), Math.floor(number / 10) % 10, number % 10];
        const u = 9;
        let x = 10;
        const cell = (left, top, fill) => rect(left, top, u, u, { fill, 'stroke-width': 0.8 });
        const parts = [];
        range(hundreds).forEach(i => {
            const [left, top] = [x + (i % 3) * 98, 10 + Math.floor(i / 3) * 98];
            parts.push(rect(left, top, 90, 90, { fill: '#f7c948' }), range(9).map(k => [
                line(left + (k + 1) * u, top, left + (k + 1) * u, top + 90, { 'stroke-width': 0.5 }), line(left, top + (k + 1) * u, left + 90, top + (k + 1) * u, { 'stroke-width': 0.5 })]));
        });
        x += Math.min(hundreds, 3) * 98 + (hundreds ? 8 : 0);
        range(tens).forEach(i => parts.push(range(10).map(k => cell(x + i * 15, 10 + k * u, '#9cc7ea'))));
        x += tens * 15 + (tens ? 10 : 0);
        range(ones).forEach(i => parts.push(cell(x + Math.floor(i / 5) * 16, 10 + (i % 5) * 18, '#ffc58a')));
        x += Math.ceil(ones / 5) * 16;
        return svg(Math.max(x + 6, 90), Math.max(1, Math.ceil(hundreds / 3)) * 98 + 14, 'ブロックで表した数', parts);
    }

    /** 絵グラフ。data は [絵文字, 名前, 数] の並び。下からつみ上げる */
    function pictograph(data) {
        const size = 32;
        const top = Math.max(...data.map(d => d[2]));
        const height = top * size + 40;
        return svg(data.length * 70 + 20, height, '絵グラフ', line(10, height - 32, data.length * 70 + 10, height - 32),
            data.map(([mark, name, count], i) => el('g', {}, range(count).map(k => text(45 + i * 70, height - 42 - k * size, mark, { 'font-size': 25 })),
                text(45 + i * 70, height - 12, name, { 'font-size': 14 }))));
    }

    /** 一列にならんだ絵。from・to は左右のはしに書くことば */
    const lineUp = (marks, from = 'まえ', to = 'うしろ') => svg(marks.length * 44 + 110, 66, '一列にならんだ絵',
        text(26, 40, from, { 'font-size': 14, fill: RED }), marks.map((mark, i) => text(76 + i * 44, 45, mark, { 'font-size': 30 })),
        text(marks.length * 44 + 80, 40, to, { 'font-size': 14, fill: RED }));

    /** たな。rows は上のだんからの絵文字の並び */
    const shelf = rows => svg(rows[0].length * 58 + 20, rows.length * 58 + 20, 'たな', rows.map((cells, r) => cells.map((mark, c) =>
        el('g', {}, rect(10 + c * 58, 10 + r * 58, 58, 58, { fill: '#fff8ea', stroke: '#a9743f', 'stroke-width': 3 }), text(39 + c * 58, 50 + r * 58, mark, { 'font-size': 32 })))));

    /** つみ木の形と、うつしとった形。kinds は形の名前の並び */
    function toys(kinds) {
        const FACE = '#dcebf7';
        const SIDE = '#a9cbe8';
        const draw = {
            box: () => [rect(16, 44, 62, 40, { fill: FACE }), poly([[16, 44], [34, 26], [96, 26], [78, 44]], { fill: '#fff' }), poly([[78, 44], [96, 26], [96, 66], [78, 84]], { fill: SIDE })],
            cube: () => [rect(24, 38, 46, 46, { fill: FACE }), poly([[24, 38], [40, 22], [86, 22], [70, 38]], { fill: '#fff' }), poly([[70, 38], [86, 22], [86, 68], [70, 84]], { fill: SIDE })],
            can: () => [path('M28 28 V76 A27 10 0 0 0 82 76 V28', { fill: FACE }), el('ellipse', { cx: 55, cy: 28, rx: 27, ry: 10, fill: '#fff', stroke: INK, 'stroke-width': 2 })],
            ball: () => [circle(55, 54, 32, { fill: FACE }), circle(44, 42, 7, { fill: '#fff', stroke: 'none' })],
            circle: () => circle(55, 54, 32, { fill: '#ffd9b0' }),
            triangle: () => poly([[55, 22], [90, 84], [20, 84]], { fill: '#cfe8d4' }),
            square: () => rect(24, 24, 60, 60, { fill: '#f6d3d3' }),
            rectangle: () => rect(12, 32, 86, 46, { fill: '#e3d6f2' }),
        };
        return svg(kinds.length * 110, 104, 'かたち', kinds.map((kind, i) => el('g', { transform: `translate(${i * 110} 0)` }, draw[kind]())));
    }

    /** ものさし。length は mm。テープの右はしの目もりを読む */
    function ruler(length, cm = 10) {
        const u = 3.4;
        return svg(cm * 10 * u + 30, 96, 'ものさしではかる テープ', rect(12, 8, length * u, 22, { fill: '#ffc58a' }),
            rect(6, 34, cm * 10 * u + 14, 54, { fill: '#fff8ea' }),
            range(cm * 10 + 1).map(i => line(12 + i * u, 34, 12 + i * u, 34 + (i % 10 === 0 ? 24 : i % 5 === 0 ? 17 : 11), { 'stroke-width': i % 10 === 0 ? 1.8 : 0.8 })),
            range(cm + 1).map(i => text(12 + i * 10 * u, 78, i, { 'font-size': 14 })));
    }

    /** 1L ます（10 の目もりつき）と 1dL ます。水の入ったようす */
    function cups(liters, deciliters = 0) {
        const count = Math.max(1, liters);
        const small = deciliters && liters ? deciliters : 0;
        const level = liters ? 10 : deciliters;
        const big = range(count).map(i => {
            const x = 12 + i * 84;
            return el('g', {}, rect(x, 18 + (10 - level) * 9, 64, level * 9, { fill: '#9cc7ea', stroke: 'none' }), path(`M${x} 12 V108 H${x + 64} V12`),
                range(9).map(k => line(x, 99 - k * 9, x + (k === 4 ? 22 : 14), 99 - k * 9, { 'stroke-width': 1.2 })), text(x + 34, 126, '1L', { 'font-size': 14 }));
        });
        const start = 12 + count * 84;
        const cup = range(small).map(i => {
            const [x, y] = [start + (i % 5) * 34, 24 + Math.floor(i / 5) * 54];
            return el('g', {}, rect(x, y + 4, 24, 24, { fill: '#9cc7ea', stroke: 'none' }), path(`M${x} ${y} V${y + 28} H${x + 24} V${y}`), text(x + 12, y + 42, '1dL', { 'font-size': 11 }));
        });
        return svg(start + Math.min(5, small) * 34 + 8, 134, '水のかさ', big, cup);
    }

    /** 同じ大きさに分けた紙。parts に分けた filled こ分をぬる。kind は 'square' | 'tape' | 'circle' */
    function paper(parts, filled = 1, kind = 'tape') {
        const color = i => (i < filled ? '#ffc58a' : '#fff');
        if (kind === 'circle') {
            const at = i => F.polar(80, 80, 66, 90 - (i * 360) / parts);
            return svg(160, 160, '分けた紙', range(parts).map(i => { const [a, b] = [at(i), at(i + 1)]; return path(`M80 80 L${a} A66 66 0 0 1 ${b} Z`, { fill: color(i) }); }));
        }
        if (kind === 'square') {
            const cols = parts <= 3 ? parts : parts / 2;
            const [w, h] = [140 / cols, parts <= 3 ? 140 : 70];
            return svg(160, 160, '分けた紙', range(parts).map(i => rect(10 + (i % cols) * w, 10 + Math.floor(i / cols) * h, w, h, { fill: color(i) })));
        }
        return svg(300, 60, '分けた紙', range(parts).map(i => rect(10 + (i * 280) / parts, 10, 280 / parts, 40, { fill: color(i) })));
    }

    Object.assign(F, { items, tenFrame, blocks, pictograph, lineUp, shelf, toys, ruler, cups, paper });
    if (isNode) module.exports = F;
})();
