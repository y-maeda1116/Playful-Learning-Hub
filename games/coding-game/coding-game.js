/**
 * プログラミングあそび（プログラミング基礎ゲーム）
 * Coding Game for ages 7-8
 *
 * ブロック（まえへ/みぎ/ひだり）をクリックでプログラムに並べ、実行すると
 * キャラがグリッド上を動く。ゴールに届けばクリア、複数ステージ。
 *
 * 前半は「まえへ・まわる」の順序、中盤は岩（walls）をよける道すじ、
 * 後半は少ないブロック（maxBlocks）と「くりかえし」（loop）の使い方を考える。
 */

/** direction: 0=up, 1=right, 2=down, 3=left。walls は [x, y] のならび */
var CODING_STAGES = [
    { start: { x: 0, y: 4, dir: 1 }, goal: { x: 4, y: 4 } },
    { start: { x: 0, y: 0, dir: 2 }, goal: { x: 0, y: 4 } },
    { start: { x: 0, y: 0, dir: 1 }, goal: { x: 4, y: 4 } },
    { start: { x: 0, y: 4, dir: 1 }, goal: { x: 4, y: 4 }, walls: [[2, 4], [2, 3]] },
    { start: { x: 2, y: 4, dir: 0 }, goal: { x: 2, y: 0 }, walls: [[2, 2], [1, 2], [3, 2]] },
    { start: { x: 0, y: 0, dir: 1 }, goal: { x: 4, y: 0 }, walls: [[1, 0], [1, 1], [3, 0], [3, 1], [3, 2], [1, 3]] },
    { start: { x: 0, y: 2, dir: 1 }, goal: { x: 4, y: 2 }, maxBlocks: 1, loop: true },
    { start: { x: 0, y: 4, dir: 0 }, goal: { x: 4, y: 0 }, maxBlocks: 4, loop: true },
    { start: { x: 0, y: 0, dir: 1 }, goal: { x: 0, y: 4 }, walls: [[0, 1], [1, 1], [2, 1], [0, 3], [1, 3], [2, 3]], maxBlocks: 5, loop: true },
    { start: { x: 4, y: 4, dir: 3 }, goal: { x: 0, y: 0 }, walls: [[3, 3], [1, 4], [1, 3], [3, 2], [1, 1]], maxBlocks: 6, loop: true },
];

function initCodingGame() {
    var container = document.getElementById('coding-game');
    if (!container) return;

    var GRID = 5;
    var DIR_VEC = { 0: [0, -1], 1: [1, 0], 2: [0, 1], 3: [-1, 0] };
    var DIR_LABELS = ['うえ', 'みぎ', 'した', 'ひだり'];
    var stages = CODING_STAGES;

    var stageIdx = 0;
    var player = { x: 0, y: 0, dir: 0 };
    var program = [];
    var running = false;
    var timer = null;
    var nextTimer = null;
    var repeat = 1;
    var cleared = [];

    function loadStage(i) {
        var s = stages[i];
        clearTimeout(nextTimer);
        stageIdx = i;
        program = [];
        repeat = 1;
        running = false;
        if (timer) { clearInterval(timer); timer = null; }
        resetPlayer();
        setMessage(stageHint(s), '');
        document.getElementById('coding-loop').hidden = !s.loop;
        render();
    }

    function resetPlayer() {
        var start = stages[stageIdx].start;
        player = { x: start.x, y: start.y, dir: start.dir };
    }

    function stageHint(s) {
        if (s.maxBlocks) return 'ブロックは ' + s.maxBlocks + 'こまで。「くりかえし」を つかおう！';
        if (s.walls) return '🪨には ぶつかるよ。まわりみちを さがそう！';
        return '🐱を 🎯まで うごかそう。▲の むきに すすむよ。';
    }

    function isWall(x, y) {
        return (stages[stageIdx].walls || []).some(function (w) { return w[0] === x && w[1] === y; });
    }

    function buildUI() {
        container.textContent = '';

        var header = document.createElement('div');
        header.className = 'coding-header';
        var title = document.createElement('h2');
        title.textContent = 'プログラミングあそび';
        header.appendChild(title);
        var stageLabel = document.createElement('span');
        stageLabel.className = 'coding-stage';
        stageLabel.id = 'coding-stage';
        header.appendChild(stageLabel);
        container.appendChild(header);

        var stageList = document.createElement('div');
        stageList.className = 'coding-stage-list';
        stageList.setAttribute('role', 'group');
        stageList.setAttribute('aria-label', 'ステージを えらぶ');
        stages.forEach(function (_, i) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'coding-stage-btn';
            btn.addEventListener('click', function () { loadStage(i); });
            stageList.appendChild(btn);
        });
        container.appendChild(stageList);

        var grid = document.createElement('div');
        grid.className = 'coding-grid';
        grid.id = 'coding-grid';
        container.appendChild(grid);

        var palette = document.createElement('div');
        palette.className = 'coding-palette';
        palette.id = 'coding-palette';
        [['forward', 'まえへ 1マス'], ['right', 'みぎに まわる'], ['left', 'ひだりに まわる']].forEach(function (pair) {
            var btn = document.createElement('button');
            btn.className = 'coding-block-btn';
            btn.textContent = pair[1];
            btn.dataset.type = pair[0];
            btn.addEventListener('click', function () { addBlock(pair[0]); });
            palette.appendChild(btn);
        });
        container.appendChild(palette);

        var progLabel = document.createElement('h3');
        progLabel.textContent = 'プログラム（ならんだ じゅん）';
        container.appendChild(progLabel);

        var programEl = document.createElement('div');
        programEl.className = 'coding-program';
        programEl.id = 'coding-program';
        container.appendChild(programEl);

        var loop = document.createElement('div');
        loop.className = 'coding-loop';
        loop.id = 'coding-loop';
        loop.setAttribute('role', 'group');
        loop.setAttribute('aria-label', 'くりかえし');
        var loopLabel = document.createElement('span');
        loopLabel.textContent = '🔁 ぜんぶを くりかえす:';
        loop.appendChild(loopLabel);
        [1, 2, 3, 4].forEach(function (n) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'coding-loop-btn';
            btn.dataset.repeat = String(n);
            btn.textContent = n + 'かい';
            btn.addEventListener('click', function () {
                if (running) return;
                repeat = n;
                renderProgram();
            });
            loop.appendChild(btn);
        });
        container.appendChild(loop);

        var controls = document.createElement('div');
        controls.className = 'coding-controls';

        var runBtn = document.createElement('button');
        runBtn.className = 'coding-run-btn';
        runBtn.id = 'coding-run-btn';
        runBtn.textContent = 'じっこう';
        runBtn.addEventListener('click', run);
        controls.appendChild(runBtn);

        var undoBtn = document.createElement('button');
        undoBtn.className = 'coding-reset-btn';
        undoBtn.id = 'coding-undo-btn';
        undoBtn.textContent = 'ひとつ けす';
        undoBtn.addEventListener('click', function () {
            if (running) return;
            program.pop();
            renderProgram();
        });
        controls.appendChild(undoBtn);

        var clearBtn = document.createElement('button');
        clearBtn.className = 'coding-clear-btn';
        clearBtn.textContent = 'ぜんぶ けす';
        clearBtn.addEventListener('click', function () {
            if (running) return;
            program = [];
            renderProgram();
        });
        controls.appendChild(clearBtn);

        container.appendChild(controls);

        var msg = document.createElement('p');
        msg.className = 'coding-message';
        msg.id = 'coding-message';
        container.appendChild(msg);

        loadStage(stageIdx);
    }

    function addBlock(type) {
        if (running) return;
        var max = stages[stageIdx].maxBlocks;
        if (max && program.length >= max) {
            setMessage('ブロックは ' + max + 'こまで だよ。くりかえしを つかってみよう！', '');
            return;
        }
        program.push({ type: type });
        renderProgram();
    }

    function blockLabel(type) {
        return { forward: 'まえへ', right: 'みぎ', left: 'ひだり' }[type];
    }

    function renderProgram() {
        var el = document.getElementById('coding-program');
        el.textContent = '';
        container.querySelectorAll('.coding-loop-btn').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.dataset.repeat === String(repeat)));
        });
        if (program.length === 0) {
            el.textContent = 'ブロックを ついかしてね';
            return;
        }
        program.forEach(function (b, i) {
            var chip = document.createElement('span');
            chip.className = 'coding-chip coding-chip-' + b.type;
            chip.textContent = (i + 1) + '. ' + blockLabel(b.type);
            el.appendChild(chip);
        });
    }

    function render() {
        var stage = stages[stageIdx];
        var grid = document.getElementById('coding-grid');
        grid.textContent = '';
        for (var y = 0; y < GRID; y++) {
            for (var x = 0; x < GRID; x++) {
                var cell = document.createElement('div');
                cell.className = 'coding-cell';
                if (isWall(x, y)) {
                    cell.classList.add('wall');
                    cell.textContent = '🪨';
                }
                if (x === stage.goal.x && y === stage.goal.y) {
                    cell.classList.add('goal');
                    cell.textContent = '🎯';
                }
                if (x === player.x && y === player.y) {
                    cell.classList.add('player');
                    cell.textContent = '🐱';
                    // むいている方向は、CSS で小さな▲を出す
                    cell.dataset.dir = String(player.dir);
                    cell.setAttribute('aria-label', 'ねこ。' + DIR_LABELS[player.dir] + 'を むいている');
                }
                grid.appendChild(cell);
            }
        }
        document.getElementById('coding-stage').textContent = 'ステージ ' + (stageIdx + 1);
        container.querySelectorAll('.coding-stage-btn').forEach(function (btn, i) {
            btn.textContent = (cleared.includes(i) ? '⭐' : '') + (i + 1);
            btn.setAttribute('aria-pressed', String(i === stageIdx));
        });
        renderProgram();
    }

    function run() {
        if (running) return;
        if (program.length === 0) {
            setMessage('ブロックを ならべてね', '');
            return;
        }
        clearTimeout(nextTimer);
        running = true;
        // なおして もう一度ためせるように、毎回スタート地点から動かす
        resetPlayer();
        render();
        setMessage('じっこうちゅう...', '');
        var step = 0;
        var total = program.length * (stages[stageIdx].loop ? repeat : 1);
        timer = setInterval(function () {
            if (step >= total) {
                finish('ゴールに つかなかったよ。どこを なおせば いいかな？', false);
                return;
            }
            var index = step % program.length;
            step++;
            if (!execute(program[index].type)) {
                finish((index + 1) + 'ばんめの ブロックで ぶつかったよ。なおしてみよう！', false);
            } else if (isGoal()) {
                finish('クリア！やったー！ 🎉', true);
            }
        }, 500);
    }

    /** ブロックを 1 つ実行する。壁や岩にぶつかったら false */
    function execute(type) {
        if (type === 'forward') {
            var vec = DIR_VEC[player.dir];
            var nx = player.x + vec[0];
            var ny = player.y + vec[1];
            if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID || isWall(nx, ny)) return false;
            player.x = nx;
            player.y = ny;
        } else if (type === 'right') {
            player.dir = (player.dir + 1) % 4;
        } else if (type === 'left') {
            player.dir = (player.dir + 3) % 4;
        }
        render();
        return true;
    }

    function isGoal() {
        var goal = stages[stageIdx].goal;
        return player.x === goal.x && player.y === goal.y;
    }

    function finish(message, isClear) {
        clearInterval(timer);
        timer = null;
        running = false;
        if (!isClear) {
            setMessage(message, 'fail');
            return;
        }
        if (!cleared.includes(stageIdx)) cleared.push(stageIdx);
        render();
        if (stageIdx < stages.length - 1) {
            setMessage(message, 'success');
            nextTimer = setTimeout(function () { loadStage(stageIdx + 1); }, 1500);
        } else {
            setMessage(message + ' さいごの ステージだよ。すごい！', 'success');
        }
    }

    function setMessage(text, kind) {
        var el = document.getElementById('coding-message');
        el.textContent = text;
        el.className = 'coding-message' + (kind ? ' ' + kind : '');
    }

    buildUI();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initCodingGame);
}

if (typeof module !== 'undefined') {
    module.exports = { initCodingGame, CODING_STAGES };
}
