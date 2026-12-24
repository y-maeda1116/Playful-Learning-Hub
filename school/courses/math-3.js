/** 小学3年 算数（学習指導要領の第3学年「算数」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, number, numbers, order, round } = Kit;

    /** くり上がりのようすを見せる、たし算・ひき算の筆算 */
    const column = (a, sign, b, result) => F => F.hissan([String(a), `${sign}${String(b).padStart(String(a).length)}`, result === undefined ? ' ' : String(result)]);
    const timeText = minutes => `${Math.floor(minutes / 60)}時${minutes % 60 ? `${minutes % 60}分` : ''}`;
    /** 数を「3万5000」のように書く */
    const man = n => `${Math.floor(n / 10000)}万${n % 10000 || ''}`;

    const course = {
        id: 'math-3',
        boss: '👑 さんすう大王',
        games: [{ href: 'ages-9-10.html', label: '🍕 分数ピザ・九九バトル' }],
        units: [
            {
                id: 'kakezan', emoji: '✖️', title: 'かけ算のきまり', goal: '九九を広げて考えよう', foe: '🐸 カケロン',
                lesson: [
                    { text: '玉は ぜんぶで何こ？ たてに3こ、横に7こだから **3×7=21**。\nでは、九九をわすれてしまったら どうする？', fig: F => F.dots(3, 7) },
                    {
                        text: '色を分けると、小さなかけ算2つに なるよ。どこで分けても、合計は同じ！',
                        lab: { sliders: [{ label: '分ける場所', min: 1, max: 6, value: 5 }], draw: (F, k) => ({ fig: F.dots(3, 7, k), text: `3×${k} と 3×${7 - k} をたして、${3 * k}+${3 * (7 - k)}=21` }) },
                    },
                    { text: 'この考えを使うと、九九にない **3×12** も、3×10 と 3×2 に分けて 30+6=36 と分かるね。', fig: F => F.dots(3, 12, 10) },
                    { text: 'どんな数に0をかけても、答えは **0**。\n0点のまとに 5回あたっても、0×5=0点だね。', ask: choice('8×0 の答えは？', 0, [8, 80, 1], '8が 0こ分だから、0だよ。') },
                ],
                questions: [
                    R => { const a = R.int(3, 9); const b = R.int(3, 9); return number(`${a}×${b} = ${b}×□\n□に入る数は？`, a, '', 'かけられる数と かける数を入れかえても、答えは同じだよ。'); },
                    R => { const a = R.int(3, 9); const b = R.int(4, 8); return number(`${a}×${b + 1} は、${a}×${b} より いくつ大きい？`, a, '', `かける数が1ふえると、答えは かけられる数の ${a} だけ ふえるよ。`); },
                    R => { const a = R.int(3, 9); return number(`${a}×10 = □`, a * 10, '', `${a}×9=${a * 9} に、あと ${a} をたして ${a * 10} だよ。`); },
                    R => { const a = R.int(2, 6); const b = R.int(11, 15); return number(`${a}×${b} = □`, a * b, '', `${a}×10=${a * 10} と ${a}×${b - 10}=${a * (b - 10)} に分けて、たそう。`, F => F.dots(a, b, 10)); },
                    R => { const a = R.int(2, 9); return number(R.pick([`${a}×0 = □`, `0×${a} = □`]), 0, '', 'どんな数に0をかけても、0に どんな数をかけても、答えは0だよ。'); },
                    R => { const a = R.int(3, 9); const b = R.int(3, 9); return number(`${a}×□ = ${a * b}\n□に入る数は？`, b, '', `${a}のだんの九九で、答えが ${a * b} になるのは ${a}×${b} だよ。`); },
                    R => { const a = R.int(4, 9); const b = R.int(6, 9); const k = R.int(2, b - 2); return number(`${a}×${b} は、${a}×${k} と ${a}×□ を合わせた数。\n□に入る数は？`, b - k, '', `${b} を ${k} と ${b - k} に分けているよ。`, F => F.dots(a, b, k)); },
                ],
            },
            {
                id: 'jikan', emoji: '⏰', title: '時こくと時間', goal: '何分後、何秒を考えよう', foe: '🦉 トケイフクロウ',
                lesson: [
                    { text: '時計の長いはりが 1まわりすると **1時間=60分**。\n細い秒のはりが 1まわりすると **1分=60秒** だよ。', fig: F => F.clock(3, 20, 40) },
                    {
                        text: '8時40分から 何分後に、9時になるかな？ 9時をこえると どうなる？',
                        lab: { sliders: [{ label: '進める時間', min: 0, max: 50, step: 5, value: 0, unit: '分' }], draw: (F, m) => ({ fig: F.clock(8 + Math.floor((40 + m) / 60), (40 + m) % 60), text: `8時40分の ${m}分後は ${timeText(520 + m)}` }) },
                    },
                    { text: '**こつ:** ちょうどの時こくで いったん止まろう。\n8時40分 から 9時までで20分。あと10分進むと 9時10分。合わせて30分だね。', fig: F => F.numberLine({ from: 0, to: 40, step: 10, labelEvery: 0, jumps: [[0, 20, '20分'], [20, 30, '10分']], marks: [[0, '8:40'], [20, '9:00'], [30, '9:10']] }) },
                    { ask: number('1分20秒は 何秒？', 80, '秒', '1分は60秒。60+20=80秒だよ。') },
                ],
                questions: [
                    R => { const s = R.int(1, 5) * 10; const m = R.int(1, 3); return number(`${m}分${s}秒は 何秒？`, m * 60 + s, '秒', `${m}分は ${m * 60}秒。それに ${s}秒をたすよ。`); },
                    R => { const total = R.int(7, 17) * 10; return numbers(`${total}秒は 何分何秒？`, [['', Math.floor(total / 60), '分'], ['', total % 60, '秒']], `60秒で1分。${total}から 60を何回ひけるかな。`); },
                    R => { const start = R.int(8, 14) * 60 + R.int(7, 10) * 5; const add = R.int(6, 9) * 5; const end = start + add; return numbers(`${timeText(start)}の ${add}分後は 何時何分？`, [['', Math.floor(end / 60), '時'], ['', end % 60, '分']], `${Math.floor(start / 60) + 1}時まで ${60 - (start % 60)}分。のこりは ${add - 60 + (start % 60)}分だよ。`, F => F.clock(Math.floor(start / 60), start % 60)); },
                    R => { const start = R.int(9, 14) * 60 + R.int(7, 11) * 5; const add = R.int(6, 11) * 5; return number(`${timeText(start)}に家を出て、${timeText(start + add)}に公園に着いた。\nかかった時間は 何分？`, add, '分', `${Math.floor(start / 60) + 1}時までの ${60 - (start % 60)}分と、そのあとの時間をたそう。`); },
                    R => { const end = R.int(9, 14) * 60 + R.int(1, 4) * 5; const back = R.int(6, 9) * 5; const start = end - back; return numbers(`${timeText(end)}の ${back}分前は 何時何分？`, [['', Math.floor(start / 60), '時'], ['', start % 60, '分']], `まず ${Math.floor(end / 60)}時まで ${end % 60}分もどって、あと ${back - (end % 60)}分もどるよ。`); },
                    R => { const a = R.int(3, 5) * 10; const b = R.int(3, 5) * 10; const t = a + b; return numbers(`本を 午前に${a}分、午後に${b}分 読んだ。\n合わせて 何時間何分？`, [['', Math.floor(t / 60), '時間'], ['', t % 60, '分']], `${a}+${b}=${t}分。60分で1時間だよ。`); },
                    order('短い時間から じゅんに ならべよう。', ['50秒', '1分', '90秒', '2分', '1時間'], '1分=60秒、90秒=1分30秒 だね。'),
                ],
            },
            {
                id: 'warizan', emoji: '🍪', title: 'わり算', goal: '同じ数ずつ分けよう', foe: '🦀 ワリガニ',
                lesson: [
                    { text: 'クッキー12まいを 3人で同じ数ずつ分けると、1人分は4まい。\nこれを **12÷3=4** と書いて、「12わる3は4」と読むよ。', fig: F => F.plates(3, 4) },
                    {
                        text: '人数を変えると、1人分は どう変わる？',
                        lab: { sliders: [{ label: '人数', min: 1, max: 6, value: 3, unit: '人', show: v => `${[1, 2, 3, 4, 6, 12][v - 1]}人` }], draw: (F, i) => { const n = [1, 2, 3, 4, 6, 12][i - 1]; return { fig: F.plates(n, 12 / n), text: `12÷${n}=${12 / n}\nたしかめ: ${12 / n}×${n}=12` }; } },
                    },
                    { text: '「12まいを 1人に4まいずつ配ると、何人に配れる？」も、12÷4=3 の **わり算**。\nわり算には「1人分を出す」と「いくつ分を出す」の2つの意味があるよ。', fig: F => F.plates(3, 4) },
                    { text: '答えは、わる数の **九九** で見つけられる。\n28÷7 は、7×□=28 の□をさがそう。', ask: number('28÷7 = □', 4, '', '7×4=28 だから、28÷7=4 だよ。') },
                ],
                questions: [
                    R => { const b = R.int(2, 9); const q = R.int(2, 9); return number(`${b * q}÷${b} = □`, q, '', `${b}×${q}=${b * q} だから、答えは ${q}。`); },
                    R => { const b = R.int(6, 9); const q = R.int(5, 9); return number(`${b * q}÷${b} = □`, q, '', `${b}のだんの九九で さがそう。${b}×${q}=${b * q}`); },
                    R => { const b = R.int(3, 9); const q = R.int(3, 9); return number(`あめが ${b * q}こ あります。${b}人で同じ数ずつ分けると、1人分は何こ？`, q, 'こ', `${b * q}÷${b}=${q}`); },
                    R => { const b = R.int(3, 9); const q = R.int(3, 9); return number(`花が ${b * q}本 あります。${b}本ずつ たばにすると、何たばできる？`, q, 'たば', `${b * q}÷${b}=${q}`); },
                    R => { const a = R.int(2, 9); return R.pick([() => number(`0÷${a} = □`, 0, '', '分けるものが0このとき、1人分も0こだよ。'), () => number(`${a}÷1 = □`, a, '', '1人で全部もらうから、数は変わらないよ。'), () => number(`${a}÷${a} = □`, 1, '', `${a}こを ${a}人で分けると 1こずつだよ。`)])(); },
                    R => { const b = R.int(2, 4); const q = R.pick([10, 20, 30, 11, 12, 21, 22]); return number(`${b * q}÷${b} = □`, q, '', `十の位と一の位に分けて わろう。${q}×${b}=${b * q}`); },
                    R => { const small = R.int(3, 8); const times = R.int(2, 6); return number(`赤いテープは ${small * times}cm、青いテープは ${small}cm。\n赤は青の 何倍？`, times, '倍', `${small * times}÷${small}=${times}。何倍かは わり算で もとめるよ。`, F => F.tape(Array.from({ length: times }, () => [1, `${small}cm`]), `赤 ${small * times}cm`)); },
                    choice('「15÷3」の式になる問題は どれ？', '15このりんごを 3人で同じ数ずつ分ける', ['15このりんごと 3このみかんを合わせる', '15このりんごから 3こ食べる', '15このりんごが入った箱が 3箱ある'], '同じ数ずつ分けるときに、わり算を使うよ。'),
                ],
            },
            {
                id: 'tashihiki', emoji: '🧮', title: 'たし算とひき算の筆算', goal: '3けた、4けたの計算', foe: '🦔 ヒッサンハリネズミ',
                lesson: [
                    { text: '大きな数も、**位をたてにそろえて**、一の位から じゅんに計算すればいい。\n287+145 をやってみよう。', fig: column(287, '+', 145) },
                    { text: '一の位: 7+5=12。2を書いて、十の位に1くり上げる。\n十の位: 1+8+4=13。3を書いて、百の位に1くり上げる。\n百の位: 1+2+1=4。答えは **432**！', fig: column(287, '+', 145, 432) },
                    { text: '302−158 は、一の位の 2から8がひけない。十の位は0。\nこんなときは **百の位から** くり下げよう。百を1つくずして、十の位は10、そこから1つ一の位へ。', fig: column(302, '-', 158, 144) },
                    { text: '答えのたしかめは、ぎゃくの計算で。144+158=302 になるから、合っているね。', ask: choice('198+305 は、だいたい いくつ？', '500くらい', ['400くらい', '600くらい', '5000くらい'], '198は200に、305は300に近いから、500くらい。先に見当をつけると まちがいに気づけるよ。') },
                ],
                questions: [
                    R => { const a = R.int(124, 689); const b = R.int(115, 299); return number(`${a}+${b} = □`, a + b, '', `答えは ${a + b}。くり上がりに気をつけよう。`, column(a, '+', b)); },
                    R => { const a = R.int(421, 989); const b = R.int(125, 399); return number(`${a}−${b} = □`, a - b, '', `たしかめ: ${a - b}+${b}=${a}`, column(a, '-', b)); },
                    R => { const a = R.int(3, 9) * 100 + R.int(0, 4); const b = R.int(115, 289); return number(`${a}−${b} = □`, a - b, '', `十の位が0だから、百の位からくり下げるよ。たしかめ: ${a - b}+${b}=${a}`, column(a, '-', b)); },
                    R => { const a = R.int(1200, 6400); const b = R.int(1100, 3300); return number(`${a}+${b} = □`, a + b, '', '4けたになっても、やり方は同じだよ。', column(a, '+', b)); },
                    R => { const b = R.int(120, 880); return number(`1000円を出して、${b}円の本を買った。おつりは いくら？`, 1000 - b, '円', `1000−${b}=${1000 - b}`); },
                    R => { const a = R.int(210, 480); const b = R.int(150, 390); return number(`きのうの入場者は ${a}人、今日は ${b}人。\n合わせて何人？`, a + b, '人', `${a}+${b}=${a + b}`); },
                    R => { const a = R.int(3, 7) * 100 - R.int(1, 3); const b = R.int(120, 260); return number(`くふうして計算しよう。\n${a}+${b} = □`, a + b, '', `${a}を ${Math.ceil(a / 100) * 100} とみて計算し、多くたした分 ${Math.ceil(a / 100) * 100 - a} をひくと かんたんだよ。`); },
                ],
            },
            {
                id: 'nagasa', emoji: '📏', title: '長い長さ', goal: 'kmとm、道のりときょり', foe: '🐍 ナガナガヘビ',
                lesson: [
                    { text: '長い道のりを表すときは **km（キロメートル）** を使う。\n**1km=1000m** だよ。', fig: F => F.numberLine({ from: 0, to: 1000, step: 100, labelEvery: 5, unit: 'm', marks: [[1000, '1km']] }) },
                    { text: '道にそって はかった長さが **道のり**。\nまっすぐに はかった長さが **きょり**。どちらが長いかな？', fig: F => F.svg(360, 160, '家と学校の地図', F.path('M50 120 L50 40 L300 40 L300 120', { stroke: '#f0932b', 'stroke-width': 5 }), F.line(66, 120, 284, 120, { 'stroke-dasharray': '6 5', stroke: '#3f7ab0' }), F.text(50, 136, '🏠', { 'font-size': 30 }), F.text(300, 136, '🏫', { 'font-size': 30 }), F.text(175, 30, '道のり'), F.text(175, 146, 'きょり')) },
                    { text: '1km300m + 800m は？ mどうしをたすと 1100m。1000mは1kmだから、**2km100m** だね。', ask: number('1km500m は 何m？', 1500, 'm', '1km=1000m だから、1000+500=1500m。') },
                    { text: '長いものや まるいものは、**まきじゃく** ではかると べんり。教室の横の長さや、木のまわりを はかってみよう！', ask: choice('木のまわりの長さを はかるのに、いちばん いい道具は？', 'まきじゃく', ['30cmのものさし', 'はかり', '時計'], 'まきじゃくは、やわらかいので まるいものにも まきつけられるよ。') },
                ],
                questions: [
                    R => { const k = R.int(1, 5); const m = R.pick([50, 80, 200, 350, 400, 700, 900]); return number(`${k}km${m}m は 何m？`, k * 1000 + m, 'm', `${k}km=${k * 1000}m。そこに ${m}mをたすよ。`); },
                    R => { const m = R.int(1, 6) * 1000 + R.pick([40, 100, 250, 600, 800]); return numbers(`${m}m は 何km何m？`, [['', Math.floor(m / 1000), 'km'], ['', m % 1000, 'm']], '1000mで 1kmだよ。'); },
                    R => { const a = R.int(5, 9) * 100; const b = R.int(6, 9) * 100; const t = a + b; return numbers(`家から公園まで ${a}m、公園から駅まで ${b}m。\n家から公園を通って駅までの道のりは？`, [['', Math.floor(t / 1000), 'km'], ['', t % 1000, 'm']], `${a}+${b}=${t}m だよ。`); },
                    R => { const road = R.int(11, 19) * 100; const straight = R.int(6, 9) * 100; return number(`家から学校までの道のりは ${Math.floor(road / 1000)}km${road % 1000}m、きょりは ${straight}m。\n道のりは きょりより 何m長い？`, road - straight, 'm', `${road}−${straight}=${road - straight}`); },
                    R => { const [q, a, w] = R.pick([['えんぴつの長さ', 'cm', ['km', 'm', 'kg']], ['マラソンコースの長さ', 'km', ['cm', 'mm', 'g']], ['プールのたての長さ', 'm', ['km', 'mm', 'kg']], ['ノートのあつさ', 'mm', ['m', 'km', 'g']]]); return choice(`${q}を表すのに ちょうどいい たんいは？`, a, w, `${q}は、${a}を使うと 分かりやすい数になるよ。`); },
                    order('短い じゅんに ならべよう。', ['90cm', '900m', '1km', '1km90m', '1900m'], 'ぜんぶ mにそろえると くらべやすいよ。1km=1000m だね。'),
                ],
            },
            {
                id: 'amari', emoji: '🥚', title: 'あまりのあるわり算', goal: 'あまりを正しく使おう', foe: '🐔 アマリンコ',
                lesson: [
                    { text: 'いちご14こを 1人に4こずつ分けると、3人に分けられて 2こあまる。\n**14÷4=3 あまり 2** と書くよ。', fig: F => F.plates(3, 4, 2) },
                    {
                        text: 'いちごの数を ふやしてみよう。あまりは どこまで大きくなる？',
                        lab: { sliders: [{ label: 'いちご', min: 8, max: 20, value: 14, unit: 'こ' }], draw: (F, n) => ({ fig: F.plates(Math.floor(n / 4), 4, n % 4), text: n % 4 ? `${n}÷4=${Math.floor(n / 4)} あまり ${n % 4}` : `${n}÷4=${n / 4}\nわりきれた！` }) },
                    },
                    { text: '気がついた？ **あまりは、わる数より いつも小さい**。4こあまったら、もう1人に分けられるからね。', ask: choice('わる数が6のとき、あまりに ならない数は？', '6', ['1', '3', '5'], '6あまったら、もう1つ分 わけられるよ。') },
                    { text: '**たしかめ:** わる数×答え+あまり=わられる数。\n4×3+2=14 で、合っているね。\n問題によっては、あまりのために **+1** することもあるよ。', ask: number('14人が、4人がけの長いすに すわります。\n全員すわるには、長いすは何こ いる？', 4, 'こ', '14÷4=3 あまり 2。あまった2人のために もう1こ いるから、3+1=4こ。') },
                ],
                questions: [
                    R => { const b = R.int(3, 9); const q = R.int(2, 9); const r = R.int(1, b - 1); return numbers(`${b * q + r}÷${b}`, [['', q, ''], ['あまり', r, '']], `${b}×${q}=${b * q}。${b * q + r}−${b * q}=${r} だから、あまりは ${r}。`); },
                    R => { const b = R.int(6, 9); const q = R.int(4, 9); const r = R.int(1, b - 1); return numbers(`${b * q + r}÷${b}`, [['', q, ''], ['あまり', r, '']], `たしかめ: ${b}×${q}+${r}=${b * q + r}`); },
                    R => { const b = R.int(4, 8); const q = R.int(3, 7); const r = R.int(1, b - 1); return number(`${b * q + r}この荷物を、1回に${b}こずつ運ぶ。\n全部運ぶには、何回かかる？`, q + 1, '回', `${b * q + r}÷${b}=${q} あまり ${r}。あまった${r}こを運ぶのに もう1回かかるよ。`); },
                    R => { const b = R.int(4, 8); const q = R.int(3, 7); const r = R.int(1, b - 1); return number(`${b * q + r}この玉で、1こに玉を${b}こ使う かざりを作る。\nかざりは何こできる？`, q, 'こ', `${b * q + r}÷${b}=${q} あまり ${r}。あまりの${r}こでは もう1こ作れないよ。`); },
                    R => { const b = R.int(4, 9); return choice(`□÷${b} の計算で、いちばん大きいあまりは？`, b - 1, [b, b + 1, 1], `あまりは わる数の ${b} より小さいから、いちばん大きくて ${b - 1}。`); },
                    R => { const b = R.int(3, 9); const q = R.int(3, 9); const r = R.int(1, b - 1); return number(`□÷${b}=${q} あまり ${r}\n□に入る数は？`, b * q + r, '', `わる数×答え+あまり だから、${b}×${q}+${r}=${b * q + r}`); },
                    R => { const start = R.int(0, 6); const add = R.int(9, 25); const days = '日月火水木金土'; return choice(`今日は${days[start]}曜日。${add}日後は 何曜日？`, `${days[(start + add) % 7]}曜日`, R.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).map(k => `${days[(start + add + k) % 7]}曜日`), `${add}÷7=${Math.floor(add / 7)} あまり ${add % 7}。7日ごとに同じ曜日だから、${add % 7 ? `${add % 7}日 進めよう` : '曜日は変わらないよ'}。`); },
                ],
            },
            {
                id: 'ookiikazu', emoji: '🌌', title: '1万より大きい数', goal: '千万の位まで、10倍と100倍', foe: '🐘 マンゾウ',
                lesson: [
                    { text: '1000を10こ集めた数が **一万（10000）**。\n一万が10こで十万、100こで百万、1000こで千万。\n千万が10こで **一億** だよ。', fig: F => F.table([['千万', '百万', '十万', '一万', '千', '百', '十', '一'], ['2', '4', '6', '3', '5', '0', '0', '0']]) },
                    { text: '上の表の数は、右から4つ目と5つ目の間で区切ると、**2463** | **5000**。\n「二千四百六十三万五千」と読めるね。' },
                    {
                        text: '数を10倍、100倍、1000倍すると、どうなる？',
                        lab: { sliders: [{ label: '倍', min: 0, max: 3, value: 0, show: v => `${10 ** v}倍` }], draw: (F, k) => ({ fig: F.table([['十万', '一万', '千', '百', '十', '一'], [...String(35 * 10 ** k).padStart(6)].map(c => c.trim() || '\n')]), text: `35を ${10 ** k}倍すると ${35 * 10 ** k}。${k ? `位が${k}つ 上がって、右に0が${k}こ つくね。` : ''}` }) },
                    },
                    { text: 'ぎゃくに、一の位が0の数を **10でわる** と、位が1つ下がって 右はしの0が1こ とれるよ。', ask: number('350÷10 = □', 35, '', '位が1つ下がって、35になるよ。') },
                ],
                questions: [
                    R => { const a = R.int(2, 9); const b = R.int(1, 9); return number(`一万を${a}こ、千を${b}こ 合わせた数は？`, a * 10000 + b * 1000, '', `${a}万と ${b}千で、${a}万${b}000だよ。`); },
                    R => { const n = R.int(12, 98); return number(`1000を ${n}こ集めた数は？`, n * 1000, '', `1000が10こで1万。${n}こなら ${man(n * 1000)} だよ。`); },
                    R => { const n = R.int(12, 98); const k = R.pick([10, 100, 1000]); return number(`${n}を ${k}倍した数は？`, n * k, '', `右に0を ${String(k).length - 1}こ つけるよ。`); },
                    R => { const n = R.int(12, 98) * 10; return number(`${n}を 10でわった数は？`, n / 10, '', '位が1つ下がるから、右はしの0を1こ とるよ。'); },
                    R => { const base = R.int(2, 7) * 10000; const k = R.int(1, 9); return number('やじるしの目もりが表す数は？', base + k * 1000, '', `1万を10に分けているから、1目もりは1000。${man(base)}から ${k}こ目だよ。`, F => F.numberLine({ from: base, to: base + 10000, step: 1000, labelEvery: 10, marks: [[base + k * 1000, '?']] })); },
                    R => { const n = R.int(21, 79) * 1000; const list = [n, n + 900, n + 9000, n * 10]; return order('小さい じゅんに ならべよう。', list, 'まず けた数をくらべて、同じなら 上の位から くらべるよ。'); },
                    R => { const a = R.int(12, 48); const b = R.int(11, 39); return number(`${a}万+${b}万 = □万`, a + b, '万', `1万をもとにすると、${a}+${b}=${a + b} だよ。`); },
                    choice('99999の次の数は？', '100000', ['99990', '1000000', '10000'], '99999に1をたすと、十万（100000）になるよ。'),
                ],
            },
            {
                id: 'kakezan-hissan', emoji: '🚀', title: 'かけ算の筆算', goal: '2けた、3けたのかけ算', foe: '🐙 カケダコ',
                lesson: [
                    { text: '23×4 は、20×4=80 と 3×4=12 に分けて、80+12=**92**。\n筆算は、この計算を 一の位から じゅんに書いたものだよ。', fig: F => F.hissan(['23', '× 4', '92']) },
                    {
                        text: '長方形の広さで見てみよう。数を分けても、全体は変わらないね。',
                        lab: { sliders: [{ label: 'かける数', min: 2, max: 9, value: 4 }], draw: (F, k) => ({ fig: F.tape([[20, `20×${k}=${20 * k}`], [12, `3×${k}=${3 * k}`]], `23×${k}`), text: `23×${k} = ${20 * k}+${3 * k} = ${23 * k}` }) },
                    },
                    { text: '×2けたの筆算は、かける数を位ごとに分ける。\n23×14 なら、23×4=92 と 23×10=230 をたして **322**。\n2だん目は 左に1けた ずらして書くよ（230の0を はぶくことが多い）。', fig: F => F.hissan(['23', '×14', '92', '23 ', '322'], [2, 4]) },
                    { ask: number('30×20 = □', 600, '', '3×2=6 に、0を2こ つけて 600。10が3こと 10が2こだからね。') },
                ],
                questions: [
                    R => { const a = R.int(12, 49); const b = R.int(2, 9); return number(`${a}×${b} = □`, a * b, '', `${Math.floor(a / 10) * 10}×${b}=${Math.floor(a / 10) * 10 * b} と ${a % 10}×${b}=${(a % 10) * b} をたすよ。`, F => F.hissan([String(a), `× ${b}`, ' '])); },
                    R => { const a = R.int(112, 389); const b = R.int(2, 6); return number(`${a}×${b} = □`, a * b, '', '3けたでも、一の位から じゅんに計算すればいいよ。', F => F.hissan([String(a), `×  ${b}`, ' '])); },
                    R => { const a = R.int(2, 9) * 10; const b = R.int(2, 9) * 10; return number(`${a}×${b} = □`, a * b, '', `${a / 10}×${b / 10}=${(a * b) / 100} に、0を2こ つけるよ。`); },
                    R => { const a = R.int(12, 39); const b = R.int(12, 29); return number(`${a}×${b} = □`, a * b, '', `${a}×${b % 10}=${a * (b % 10)} と ${a}×${b - (b % 10)}=${a * (b - (b % 10))} をたすよ。`, F => F.hissan([String(a), `×${b}`, ' '])); },
                    R => { const a = R.int(3, 9) * 10 + 5; const b = R.int(12, 36); return number(`1こ${a}円のおかしを ${b}こ買うと、何円？`, a * b, '円', `${a}×${b}=${a * b}`); },
                    R => { const a = R.pick([25, 50]); const [b, c] = a === 25 ? [R.int(2, 9), 4] : [R.int(3, 9), 2]; return number(`くふうして計算しよう。\n${b}×${a}×${c} = □`, a * b * c, '', `先に ${a}×${c}=${a * c} を計算すると、${b}×${a * c} で かんたんになるよ。`); },
                    R => { const a = R.int(18, 42); const b = R.int(2, 4) * 10 + 1; return choice(`${a}×${b} の答えに いちばん近いのは？`, `${Math.round(a / 10) * 10 * (b - 1)}`, [`${Math.round(a / 10) * (b - 1)}`, `${Math.round(a / 10) * 100 * (b - 1)}`, `${Math.round(a / 10) * 10 * (b - 1) * 3}`], `${Math.round(a / 10) * 10}×${b - 1} とみて、見当をつけよう。`); },
                ],
            },
            {
                id: 'en', emoji: '⚽', title: '円と球', goal: '中心、半径、直径', foe: '🐡 マルマルフグ',
                lesson: [
                    { text: '1つの点から 長さが同じになるように かいた まるい形を **円** という。\nまん中の点が **中心**、中心から円のまわりまでの直線が **半径** だよ。', fig: F => F.round('radius', '半径') },
                    { text: '中心を通って、円のまわりから まわりまで引いた直線が **直径**。\n直径の長さは **半径の2倍** だよ。', fig: F => F.round('diameter', '直径') },
                    { text: '円の中に引いた直線で、いちばん長いのは？', ask: choice('ア〜エの中で、いちばん長い直線は？', 'イ', ['ア', 'ウ', 'エ'], '中心を通る直線（直径）が、いちばん長いよ。', F => F.round('chords')) },
                    { text: 'ボールのように、どこから見ても円に見える形が **球**。\n球をどこで切っても、切り口は円。**ちょうど半分** に切ったとき、切り口がいちばん大きいよ。', fig: F => F.emoji('⚽ 🏀 🎾') },
                    { text: 'コンパスは、円をかくだけでなく、**長さを写しとる** こともできる。コンパスで もようをかいて、色をぬってみよう！', ask: choice('半径5cmの円をかく。コンパスは 何cmに開く？', '5cm', ['10cm', '15cm', '2cm'], 'はりを中心に、半径の長さだけ開くよ。') },
                ],
                questions: [
                    R => { const r = R.int(2, 15); return number(`半径が ${r}cm の円の、直径は？`, r * 2, 'cm', '直径は半径の2倍だよ。', F => F.round('radius', `${r}cm`)); },
                    R => { const r = R.int(3, 15); return number(`直径が ${r * 2}cm の円の、半径は？`, r, 'cm', '半径は直径の半分だよ。', F => F.round('diameter', `${r * 2}cm`)); },
                    R => { const d = R.int(4, 9); const c = R.int(3, 5); return number(`同じ大きさのボールが、箱に ぴったり1列に入っている。ボールの直径は？`, d, 'cm', `${d * c}cmに ${c}こ ならぶから、${d * c}÷${c}=${d}`, F => F.ballsInBox(c, 1, `${d * c}cm`)); },
                    R => { const r = R.int(2, 6); return number('ボールが箱に ぴったり入っている。ボールの半径は？', r, 'cm', `直径は ${r * 6}÷3=${r * 2}cm。半径は その半分だよ。`, F => F.ballsInBox(3, 2, `${r * 6}cm`)); },
                    choice('球を切った切り口は、どんな形？', '円', ['正方形', '三角形', '切る場所によって四角にもなる'], '球は、どこを平らに切っても 切り口は円だよ。'),
                    choice('1つの円で、半径は何本引ける？', '何本でも引ける', ['1本だけ', '2本だけ', '4本だけ'], '中心から円のまわりまで、どこへでも引けるね。長さは全部同じだよ。'),
                    choice('円の形をした紙の中心を見つけるには？', 'ぴったり重なるように2回おって、おり目の交わる点を見る', ['はしを少しだけおる', '重さをはかる', 'まわりの長さをはかる'], 'おり目は直径になる。2本の直径が交わる点が 中心だよ。ためしてみよう！'),
                ],
            },
            {
                id: 'shosu', emoji: '💧', title: '小数', goal: '1より小さい数を表そう', foe: '🐌 コンマイマイ',
                lesson: [
                    { text: '1を10に等しく分けた1つ分が **0.1**。\n0.1が3つで **0.3**。1と 0.3で **1.3** だよ。「.」を小数点という。', fig: F => F.numberLine({ from: 0, to: 2, step: 0.1, labelEvery: 5, marks: [[0.3, '0.3'], [1.3, '1.3']] }) },
                    {
                        text: '0.1を集めると、いくつになる？ 10こ集まったところに注目！',
                        lab: { sliders: [{ label: '0.1を', min: 0, max: 20, value: 3, unit: 'こ' }], draw: (F, n) => ({ fig: F.numberLine({ from: 0, to: 2, step: 0.1, labelEvery: 5, marks: [[n / 10, String(n / 10)]] }), text: `0.1が ${n}こで ${n / 10}` }) },
                    },
                    { text: '小数のたし算・ひき算は、**0.1の何こ分** かで考える。\n0.8+0.5 は、8こ+5こ=13こだから **1.3**。\n筆算では、**小数点をそろえて** 書くよ。', fig: F => F.hissan(['0.8', '+0.5', '1.3']) },
                    { text: '小数は、長さや かさにも使える。1mm は 0.1cm、1dL は 0.1L だよ。', ask: number('4cm7mm は 何cm？', 4.7, 'cm', '7mmは 0.7cm だから、4.7cm だよ。') },
                ],
                questions: [
                    R => { const n = R.int(2, 39); return number(`0.1を ${n}こ集めた数は？`, n / 10, '', '0.1が10こで 1になるよ。'); },
                    R => { const n = R.int(11, 59); return number(`${n / 10} は、0.1を 何こ集めた数？`, n, 'こ', `${Math.floor(n / 10)} は 0.1が ${Math.floor(n / 10) * 10}こ分だよ。`); },
                    R => { const a = R.int(2, 29); const b = R.int(3, 29); return number(`${a / 10}+${b / 10} = □`, (a + b) / 10, '', `0.1が ${a}+${b}=${a + b}こ だから ${(a + b) / 10}。`); },
                    R => { const b = R.int(3, 25); const a = b + R.int(2, 25); return number(`${a / 10}−${b / 10} = □`, (a - b) / 10, '', `0.1が ${a}−${b}=${a - b}こ だから ${(a - b) / 10}。`); },
                    R => { const a = R.int(2, 6); const b = R.int(3, 9); return number(`${a}−0.${b} = □`, round(a - b / 10), '', `${a}は 0.1が ${a * 10}こ。${a * 10}−${b}=${a * 10 - b}こ分だよ。`); },
                    R => { const n = R.int(2, 18); return number('やじるしの目もりが表す数は？', n / 10, '', '小さい1目もりは 0.1だよ。', F => F.numberLine({ from: 0, to: 2, step: 0.1, labelEvery: 10, marks: [[n / 10, '?']] })); },
                    R => { const a = R.int(1, 3); const list = [`0.${R.int(2, 9)}`, a, `${a}.${R.int(1, 4)}`, `${a}.${R.int(5, 9)}`, a + 1]; return order('小さい じゅんに ならべよう。', list, 'まず一の位をくらべて、同じなら 0.1の位をくらべるよ。'); },
                    R => { const a = R.int(11, 19); const b = R.int(3, 9); return number(`ジュースが ${a / 10}L ある。${b / 10}L 飲むと、のこりは？`, (a - b) / 10, 'L', `${a / 10}−${b / 10}=${(a - b) / 10}`); },
                ],
            },
            {
                id: 'omosa', emoji: '⚖️', title: '重さ', goal: 'gとkg、はかりの読み方', foe: '🦏 オモサイ',
                lesson: [
                    { text: '重さは **g（グラム）** という たんいで表す。1円玉1まいが ちょうど **1g**。\n重いものは **kg（キログラム）** を使うよ。**1kg=1000g**。', fig: F => F.balance('🍎', '1円', -1) },
                    {
                        text: 'はかりのはりを動かして、目もりを読もう。このはかりの 小さい1目もりは何g？',
                        lab: { sliders: [{ label: 'のせた重さ', min: 0, max: 990, step: 10, value: 350, unit: 'g', show: () => '' }], draw: (F, g) => ({ fig: F.scale(g), text: `はりは ${g}g を さしているよ。小さい1目もりは 10g。` }) },
                    },
                    { text: 'もっと重いものは **t（トン）**。**1t=1000kg** だよ。\n大人のアフリカゾウは、何tもの重さがあるよ。', fig: F => F.emoji('🐘 🚚') },
                    { text: '入れ物に入ったものの重さは、**全体−入れ物** で分かるね。', ask: number('200gのかごに みかんを入れて はかると、900g。\nみかんだけの重さは？', 700, 'g', '900−200=700g だよ。') },
                ],
                questions: [
                    R => { const g = R.int(5, 97) * 10; return number('はりは 何gを さしている？', g, 'g', `100gを10に分けているから、小さい1目もりは10g。${Math.floor(g / 100) * 100}gから 数えよう。`, F => F.scale(g)); },
                    R => { const k = R.int(1, 6); const g = R.pick([50, 200, 350, 600, 800]); return number(`${k}kg${g}g は 何g？`, k * 1000 + g, 'g', `${k}kg=${k * 1000}g だよ。`); },
                    R => { const g = R.int(1, 5) * 1000 + R.pick([30, 400, 750, 900]); return numbers(`${g}g は 何kg何g？`, [['', Math.floor(g / 1000), 'kg'], ['', g % 1000, 'g']], '1000gで 1kgだよ。'); },
                    R => { const box = R.int(2, 5) * 100; const fruit = R.int(6, 9) * 100; const t = box + fruit; return numbers(`${box}gの箱に、${fruit}gのりんごを入れる。全体の重さは？`, [['', Math.floor(t / 1000), 'kg'], ['', t % 1000, 'g']], `${box}+${fruit}=${t}g だよ。`); },
                    R => { const [q, a, w] = R.pick([['たまご1この重さ', 'g', ['kg', 't', 'km']], ['ランドセルの重さ', 'kg', ['t', 'm', 'L']], ['トラックの重さ', 't', ['g', 'cm', 'L']], ['えんぴつ1本の重さ', 'g', ['kg', 't', 'm']]]); return choice(`${q}を表すのに ちょうどいい たんいは？`, a, w, `${q}には ${a} が合うよ。`); },
                    R => { const t = R.int(2, 9); return number(`${t}t は 何kg？`, t * 1000, 'kg', '1t=1000kg だよ。'); },
                    choice('kg と g、km と m。「k（キロ）」は どんな意味？', '1000倍', ['10倍', '100倍', '重い'], '1kgは1gの1000倍、1kmは1mの1000倍だよ。'),
                    order('軽い じゅんに ならべよう。', ['80g', '800g', '1kg', '1kg80g', '1800g'], 'gにそろえてくらべよう。1kg=1000g だね。'),
                ],
            },
            {
                id: 'bunsu', emoji: '🍫', title: '分数', goal: '等しく分けた大きさ', foe: '🦊 ブンブンギツネ',
                lesson: [
                    { text: '1を3つに **等しく** 分けた1つ分が **[1/3]**（三分の一）。\n2つ分なら **[2/3]**。下の数を分母、上の数を分子というよ。', fig: F => F.fractionBars([[1, 3], [2, 3]]) },
                    {
                        text: '分母と分子を変えて、大きさがどう変わるか見てみよう。',
                        lab: { sliders: [{ label: '分母', min: 2, max: 10, value: 5 }, { label: '分子', min: 1, max: 10, value: 2 }], draw: (F, d, n) => ({ fig: F.fractionBars([[Math.min(n, d), d]]), text: n >= d ? `[${d}/${d}] は、ちょうど **1** だね。` : `[1/${d}] の ${n}こ分で [${n}/${d}]` }) },
                    },
                    { text: '分母が同じ分数は、[1/5]の **何こ分** かで計算できる。\n[2/5]+[1/5] は、2こ+1こ=3こだから **[3/5]**。', fig: F => F.fractionBars([[2, 5], [1, 5], [3, 5]]), },
                    { ask: choice('[3/8]+[2/8] の答えは？', '[5/8]', ['[5/16]', '[1/8]', '[6/8]'], '[1/8]が 3+2=5こ。分母はたさないよ。') },
                ],
                questions: [
                    R => { const d = R.int(3, 8); const n = R.int(1, d - 1); const wrongs = R.shuffle([`[${d}/${d + n}]`, `[${n}/${d + 1}]`, `[${n + 1}/${d + 1}]`, `[1/${d + 2}]`]).slice(0, 3); return choice('色のついたところは、全体のどれだけ？', `[${n}/${d}]`, wrongs, `${d}こに等しく分けた ${n}こ分だよ。`, F => F.fractionBars([[n, d]], false)); },
                    R => { const d = R.int(5, 9); const a = R.int(1, d - 3); const b = R.int(1, d - a - 1); return choice(`[${a}/${d}]+[${b}/${d}] の答えは？`, `[${a + b}/${d}]`, [`[${a + b}/${d * 2}]`, `[${a + b + 1}/${d}]`, `[${a + b}/${d + 1}]`], `[1/${d}]が ${a}+${b}=${a + b}こ分だよ。`); },
                    R => { const d = R.int(5, 9); const b = R.int(1, d - 3); const a = R.int(b + 1, d - 1); return choice(`[${a}/${d}]−[${b}/${d}] の答えは？`, `[${a - b}/${d}]`, [`[${a - b + 1}/${d}]`, `[${a}/${b + d}]`, `[${a - b}/${d + 1}]`], `[1/${d}]が ${a}−${b}=${a - b}こ分だよ。`); },
                    R => { const d = R.int(3, 9); const n = R.int(1, d - 1); return choice(`1−[${n}/${d}] の答えは？`, `[${d - n}/${d}]`, [`[${d - n + 1}/${d}]`, `[${d - n}/${d + 1}]`, `[1/${d + 2}]`], `1は [${d}/${d}] と同じだよ。`, F => F.fractionBars([[d, d], [n, d]])); },
                    R => { const d = R.int(4, 9); const n = R.int(2, d - 1); return number(`[${n}/${d}] は、[1/${d}] の 何こ分？`, n, 'こ分', '分子の数が、何こ分かを表しているよ。'); },
                    R => { const d = R.int(6, 9); return order('小さい じゅんに ならべよう。', [`[1/${d}]`, `[3/${d}]`, `[${d - 1}/${d}]`, '1'], '分母が同じなら、分子が大きいほど大きいよ。'); },
                    R => { const n = R.int(2, 9); return choice(`0.${n} と同じ大きさの分数は？`, `[${n}/10]`, [`[${n}/100]`, `[1/${n}]`, `[10/${n}]`], '0.1 は 1を10に分けた1つ分だから、[1/10] と同じだよ。'); },
                    R => { const list = [1, 2, 3].map(k => `[1/${10 - k * 2 - R.int(0, 1)}]`); return order('小さい じゅんに ならべよう。', list, '分子が1のときは、分母が大きいほど 細かく分けているから 小さいよ。'); },
                ],
            },
            {
                id: 'shikaku', emoji: '⬜', title: '□を使った式', goal: '分からない数を□にしよう', foe: '🎁 シカクボックス',
                lesson: [
                    { text: '「あめを何こか持っていて、5こもらったら 12こになった。」\nはじめの数が分からないとき、**□** を使って **□+5=12** と書けるよ。', fig: F => F.tape([[7, '□こ'], [5, '5こ']], '12こ') },
                    {
                        text: '□に数を入れて、ちょうど12になる数を さがそう。',
                        lab: { sliders: [{ label: '□', min: 1, max: 12, value: 3 }], draw: (F, n) => ({ fig: F.balance(`${n}+5`, '12', Math.sign(12 - n - 5)), text: `${n}+5=${n + 5}\n${n === 7 ? '**つりあった！** □は7だね。' : n < 7 ? '12より 小さい。' : '12より 大きい。'}` }) },
                    },
                    { text: '**図** を見ると、□は 12−5 でもとめられると分かる。\nかけ算の □×4=24 なら、わり算の 24÷4=6 だね。', ask: number('□×4=24\n□に入る数は？', 6, '', '24÷4=6。たしかめ: 6×4=24') },
                ],
                questions: [
                    R => { const x = R.int(8, 60); const b = R.int(7, 40); return number(`□+${b}=${x + b}\n□に入る数は？`, x, '', `${x + b}−${b}=${x}`, F => F.tape([[1, '□'], [1, String(b)]], String(x + b))); },
                    R => { const x = R.int(20, 80); const b = R.int(5, 19); return number(`□−${b}=${x - b}\n□に入る数は？`, x, '', `へらす前の数だから、${x - b}+${b}=${x}`, F => F.tape([[1, String(b)], [2, String(x - b)]], '□')); },
                    R => { const x = R.int(3, 9); const b = R.int(3, 9); return number(`□×${b}=${x * b}\n□に入る数は？`, x, '', `${x * b}÷${b}=${x}`); },
                    R => { const x = R.int(3, 9); const b = R.int(3, 9); return number(`□÷${b}=${x}\n□に入る数は？`, x * b, '', `${x}×${b}=${x * b}`); },
                    R => { const x = R.int(6, 25); const b = R.int(4, 15); return choice(`「カードを□まい持っていた。${b}まいあげたら、${x}まいになった。」\n式で表すと？`, `□−${b}=${x}`, [`□+${b}=${x}`, `${b}−□=${x}`, `□×${b}=${x}`], 'あげると へるから、ひき算だよ。'); },
                    R => { const x = R.int(3, 9); const b = R.int(4, 9); return choice(`「1ふくろに □こずつ入ったパンが ${b}ふくろで、全部で${x * b}こ。」\n式で表すと？`, `□×${b}=${x * b}`, [`□+${b}=${x * b}`, `□÷${b}=${x * b}`, `${x * b}×${b}=□`], '1つ分の数×いくつ分=全部の数 だよ。'); },
                ],
            },
            {
                id: 'sankaku', emoji: '🔺', title: '三角形と角', goal: '二等辺三角形と正三角形', foe: '🦈 サンカクザメ',
                lesson: [
                    { text: '**2つの辺** の長さが等しい三角形を **二等辺三角形** という。\n**3つの辺** がみんな等しい三角形を **正三角形** というよ。\n（同じ印の辺は、同じ長さ）', fig: F => F.triangles(['isosceles', 'equilateral'], true) },
                    { text: '1つの点から出ている2つの直線が作る形を **角** という。\n角の大きさは、**辺の開きぐあい** で決まる。辺の長さは関係ないよ。', lab: { sliders: [{ label: '開きぐあい', min: 10, max: 170, value: 40, show: () => '' }], draw: (F, d) => ({ fig: F.angle(d), text: d === 90 ? 'ちょうど **直角** だよ！' : d < 90 ? '直角より 小さい角' : '直角より 大きい角' }) } },
                    { text: '二等辺三角形は、**2つの角** が同じ大きさ。\n正三角形は、**3つの角** がみんな同じ大きさ。\n紙で作って、おって重ねてみよう！', fig: F => F.triangles(['isosceles', 'equilateral'], true) },
                    { ask: choice('まわりの長さが 12cm の正三角形。1つの辺は 何cm？', '4cm', ['3cm', '6cm', '12cm'], '3つの辺が同じ長さだから、12÷3=4cm。') },
                ],
                questions: [
                    choice('正三角形は どれ？', 'い', ['あ', 'う', 'え'], '3つの辺の長さがみんな等しいのが、正三角形だよ。', F => F.triangles(['isosceles', 'equilateral', 'right', 'scalene'], true)),
                    choice('直角のある三角形は どれ？', 'う', ['あ', 'い', 'え'], '直角（四角い印）があるのは「う」。直角三角形だよ。', F => F.triangles(['scalene', 'isosceles', 'right', 'equilateral'], true)),
                    R => { const a = R.int(4, 12); return choice(`3つの辺が ${a}cm、${a}cm、${a + R.int(1, 3)}cm の三角形は？`, '二等辺三角形', ['正三角形', '直角三角形', '三角形は作れない'], '2つの辺の長さが等しいから、二等辺三角形だよ。'); },
                    R => { const a = R.int(3, 15); return number(`1つの辺が ${a}cm の正三角形。まわりの長さは？`, a * 3, 'cm', `${a}×3=${a * 3}`); },
                    R => { const a = R.int(6, 12); const b = R.int(3, 5); return number(`まわりの長さが ${a * 2 + b}cm の二等辺三角形。\n長さの等しい2つの辺は、どちらも ${a}cm。のこりの辺は？`, b, 'cm', `${a * 2 + b}−${a}−${a}=${b}`); },
                    choice('角の大きさについて、正しいのは？', '辺を長くしても、角の大きさは変わらない', ['辺を長くすると、角も大きくなる', '辺を短くすると、角は0になる', '紙に書くと、角は小さくなる'], '角の大きさは、辺の開きぐあいだけで決まるよ。'),
                    choice('正三角形の3つの角の大きさは？', '3つとも同じ', ['1つだけ直角', '2つだけ同じ', '3つともちがう'], '正三角形は、3つの辺も3つの角もみんな等しいよ。'),
                    choice('円の中心と、円のまわりの2つの点を結んで三角形を作った。いつも どんな三角形になる？', '2つの辺が等しい三角形', ['3つの角がちがう三角形', '直角のある三角形', '四角形'], '2つの辺が どちらも半径だから、同じ長さになるよ。'),
                ],
            },
            {
                id: 'graph', emoji: '📊', title: 'ぼうグラフと表', goal: '調べたことを見やすくしよう', foe: '🦒 グラフキリン',
                lesson: [
                    { text: '好きなくだものを調べて、表にまとめたよ。\n「正」の字を使うと、1つずつ数えやすい。「正」1つで5だね。', fig: F => F.table([['くだもの', '人数'], ['りんご', '8'], ['いちご', '12'], ['みかん', '5'], ['ぶどう', '7']]) },
                    { text: '同じことを **ぼうグラフ** にすると、多い少ないが ぱっと分かる！\nまず、**1目もりがいくつか** をたしかめよう。このグラフは 1目もり2人だよ。', fig: F => F.bars([['いちご', 12], ['りんご', 8], ['ぶどう', 7], ['みかん', 5]], { max: 14, step: 2, unit: '人' }) },
                    {
                        text: '目もりの付け方を変えると、同じ数でも見え方が変わるよ。グラフを見るときは 気をつけよう。',
                        lab: { sliders: [{ label: 'いちばん上の目もり', min: 0, max: 3, value: 1, show: v => `${[10, 20, 40, 100][v]}` }], draw: (F, i) => { const max = [10, 20, 40, 100][i]; return { fig: F.bars([['A組', 9], ['B組', 6]], { max, step: max / 10, unit: '点' }), text: `A組は9点、B組は6点。1目もりは ${max / 10}点。` }; } },
                    },
                    { ask: choice('1日のことを ぼうグラフにするとき、ふつう ぼうは どんなじゅんに ならべる？\n（すきな食べ物のように、じゅんばんが決まっていないとき）', '数の多いじゅん', ['あいうえおじゅん', 'すきなじゅん', '数の少ないものをまん中に'], '多いじゅんに ならべると くらべやすいよ。曜日や学年のように じゅんばんがあるものは、そのままならべるよ。') },
                ],
                questions: [
                    R => { const data = R.shuffle(['犬', 'ねこ', 'うさぎ', '鳥']).map((name, i) => [name, [7, 5, 4, 2][i] * 2]); const [name, value] = R.pick(data); return number(`${name}が好きな人は 何人？`, value, '人', '1目もりは2人だよ。', F => F.bars(data, { max: 16, step: 2, unit: '人' })); },
                    R => { const data = ['月', '火', '水', '木', '金'].map(name => [name, R.int(1, 9) * 5]); const a = data[0]; const b = [data[1][0], a[1] === data[1][1] ? a[1] + 5 : data[1][1]]; data[1] = b; return number('図書室で本をかりた人数のグラフ。\n月曜日と火曜日の ちがいは 何人？', Math.abs(a[1] - b[1]), '人', `月は${a[1]}人、火は${b[1]}人。1目もりは5人だよ。`, F => F.bars(data, { max: 50, step: 5, unit: '人' })); },
                    R => { const values = R.shuffle([30, 50, 70, 80, 90]).slice(0, 4); const names = ['1組', '2組', '3組', '4組']; const best = names[values.indexOf(Math.max(...values))]; return choice('あきかんを いちばん多く集めた組は？', best, names.filter(n => n !== best), 'ぼうが いちばん長い組だよ。', F => F.bars(names.map((n, i) => [n, values[i]]), { max: 100, step: 10, unit: 'こ' })); },
                    R => { const a = R.int(4, 12); const b = R.int(3, 11); const c = R.int(2, 9); return number('ア に入る数は？', c, '人', `合計${a + b + c}から ${a}と ${b}をひくよ。`, F => F.table([['すきな遊び', '人数'], ['おにごっこ', String(a)], ['なわとび', String(b)], ['ドッジボール', 'ア'], ['合計', String(a + b + c)]])); },
                    R => { const v = [R.int(3, 9), R.int(3, 9), R.int(3, 9), R.int(3, 9)]; return number('けがをした人数を、組と場所で分けた表。\nアに入る数（全部の合計）は？', v.reduce((s, x) => s + x), '人', '横の合計どうしをたしても、たての合計どうしをたしても、同じになるよ。', F => F.table([['', '1組', '2組', '合計'], ['校庭', String(v[0]), String(v[1]), String(v[0] + v[1])], ['ろう下', String(v[2]), String(v[3]), String(v[2] + v[3])], ['合計', String(v[0] + v[2]), String(v[1] + v[3]), 'ア']])); },
                    choice('ぼうグラフの よいところは？', '数の大小が ひと目で分かる', ['文を書かなくても 理由まで分かる', '計算しなくても 合計が書いてある', '時こくが分かる'], 'ぼうの長さで、多い少ないを くらべられるね。'),
                    number('「正」の字が2つと、「正」の3画目まで書いてある。数は いくつ？', 13, '', '「正」は5画だから、5+5+3=13だよ。'),
                ],
            },
            {
                id: 'soroban', emoji: '🧮', title: 'そろばん', goal: '玉の数の読み方', foe: '🐼 ソロバンダ',
                lesson: [
                    { text: 'そろばんは、**はり** に近づけた玉で 数を表す。\n下の玉（一玉）は1こで **1**、上の玉（五玉）は1こで **5** だよ。\nこれは 2、7、4 で「274」。', fig: F => F.soroban('274') },
                    {
                        text: '数を動かして、玉の動きを見てみよう。4から5になるときに注目！',
                        lab: { sliders: [{ label: '数', min: 0, max: 30, value: 3 }], draw: (F, n) => ({ fig: F.soroban(String(n).padStart(2, '0')), text: `これは ${n}` }) },
                    },
                    { text: '4+3 をするとき、一玉はあと3こも ない。\nそこで **五玉を入れて（5をたして）、2をとる**。5−2=3 だから、同じことだね。', ask: number('この数は いくつ？', 68, '', '左は 5+1=6、右は 5+3=8 だよ。', F => F.soroban('68')) },
                    { text: 'てんのついた けたを一の位にすると、その右は **小数** の位になるよ。', fig: F => F.soroban('0236', 1), ask: choice('てんのある3けた目が 一の位のとき、この数は？', '23.6', ['236', '2.36', '0.236'], '一の位が3、その右は 0.1の位で 6だから、23.6。') },
                ],
                questions: [
                    R => { const n = R.int(11, 99); return number('この数は いくつ？', n, '', '上の玉は5、下の玉は1こが1。はりに近づいている玉を数えよう。', F => F.soroban(String(n))); },
                    R => { const n = R.int(102, 989); return number('この数は いくつ？', n, '', 'どの玉も はりから はなれている けたは、0だよ。', F => F.soroban(String(n))); },
                    R => { const a = R.int(1, 4); const b = R.int(1, 5); return number(`そろばんに ${a} が入っている。${b} をたすと？`, a + b, '', `${a}+${b}=${a + b}${a < 5 && a + b >= 5 ? '。五玉を使うよ。' : ''}`, F => F.soroban(String(a))); },
                    R => { const a = R.int(3, 9); const b = 10 - R.int(1, 2); return number(`${a}+${b} = □`, a + b, '', `10を入れて、${10 - b} をとると 同じだよ。${a}+10−${10 - b}=${a + b}`, F => F.soroban(`0${a}`)); },
                    choice('そろばんで 8を表すとき、はりに近づける玉は？', '五玉1こと 一玉3こ', ['一玉8こ', '五玉2こ', '五玉1こと 一玉4こ'], '5+3=8 だからね。'),
                    R => { const n = R.int(11, 89); return number('左のけたが一の位、右のけたが 0.1の位。この数は？', n / 10, '', `${Math.floor(n / 10)} と 0.${n % 10} だよ。`, F => F.soroban(String(n), 1)); },
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
