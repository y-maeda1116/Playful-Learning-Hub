/** 小学1年 算数（学習指導要領の第1学年「算数」の内容に合わせた書き下ろし。ひらがなの短い文で書く） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, number, numbers, order } = Kit;

    const THINGS = ['🍎', '🍓', '🐟', '⭐', '🌷', '🚗', '🐸', '🍪'];
    /** 「3ぷん」「5ふん」 */
    const fun = m => `${m}${'01346'.includes(String(m % 10)) ? 'ぷん' : 'ふん'}`;
    /** 「3ぼん」「6ぽん」「2ほん」 */
    const hon = n => `${n}${n % 10 === 3 ? 'ぼん' : '1680'.includes(String(n % 10)) ? 'ぽん' : 'ほん'}`;
    /** 「3ばい」「6ぱい」「2はい」 */
    const hai = n => `${n}${n % 10 === 3 ? 'ばい' : '1680'.includes(String(n % 10)) ? 'ぱい' : 'はい'}`;
    const clockText = (h, m) => `${h}じ${m === 30 ? 'はん' : m ? fun(m) : ''}`;
    /** 1 つの絵を count こ並べて、数を聞く */
    const count = (min, max) => R => {
        const n = R.int(min, max);
        const mark = R.pick(THINGS);
        return number('いくつ あるかな？', n, 'こ', `1、2、3… と かぞえると、${n}こ だよ。`, F => F.items([[mark, n]]));
    };
    const bigger = (min, max) => R => {
        const [a, b] = R.shuffle(Array.from({ length: max - min + 1 }, (_, i) => i + min)).slice(0, 2);
        return choice('おおきい かずは どっち？', Math.max(a, b), [Math.min(a, b)], `${Math.max(a, b)} の ほうが、${Math.min(a, b)} より おおきいよ。`);
    };
    const smallFirst = (min, max) => R => order('ちいさい じゅんに ならべよう。', R.shuffle(Array.from({ length: max - min + 1 }, (_, i) => i + min)).slice(0, 4).sort((a, b) => a - b),
        'かずを じゅんばんに いって、はやく でてくる ほうが ちいさいよ。');

    const course = {
        id: 'math-1',
        boss: '👑 かずの おうさま',
        games: [{ href: 'ages-5-6.html', label: '🔟 いくつと いくつ・🕐 とけい・🔷 ずけい' }, { href: 'ages-7-8.html', label: '⚔️ さんすうバトル' }],
        units: [
            {
                id: 'kazu', emoji: '🍎', title: '10までの かず', goal: 'かぞえて みよう', foe: '🐛 カゾエムシ',
                lesson: [
                    { text: 'りんごは いくつ？\nゆびで さして、1、2、3、4、5。\n**5こ** あるね。', fig: F => F.items([['🍎', 5]]) },
                    { text: '6、7、8、9、10。\n5より おおきい かずは、**5と いくつ** と みると わかりやすいよ。', fig: F => F.tenFrame(5, 2) },
                    { text: 'うごかして、かずが かわる ようすを みよう。', lab: { sliders: [{ label: 'かず', min: 0, max: 10, value: 3 }], draw: (F, n) => ({ fig: F.tenFrame(Math.min(n, 5), Math.max(0, n - 5)), text: n === 0 ? 'ひとつも ないとき、**0** と かくよ。' : `**${n}** だよ。${n === 10 ? 'はこが いっぱいに なったね！' : ''}` }) } },
                    { ask: choice('ひとつも ないとき、かずは いくつ？', 0, [1, 10], 'なにも ない ことを「0（れい）」と いうよ。', F => F.shelf([['🍽️']])) },
                ],
                questions: [
                    count(3, 6), count(6, 10), bigger(1, 10), bigger(0, 10), smallFirst(1, 10),
                    R => { const n = R.int(1, 9); return number(`${n} の つぎの かずは？`, n + 1, '', `${n}、${n + 1} と つづくね。`); },
                    R => { const n = R.int(2, 10); return number(`${n} の ひとつ まえの かずは？`, n - 1, '', `${n - 1}、${n} と つづくね。`); },
                    R => { const [a, b] = R.shuffle([3, 4, 5, 6, 7]).slice(0, 2); return choice('おおいのは どっち？', a > b ? '🐶' : '🐱', [a > b ? '🐱' : '🐶'], `🐶は ${a}、🐱は ${b}。せんで むすんで、あまる ほうが おおいよ。`, F => F.items([['🐶', a], ['🐱', b]], 7)); },
                ],
            },
            {
                id: 'nanban', emoji: '🚶', title: 'なんばんめ', goal: 'まえ・うしろ・みぎ・ひだり', foe: '🐧 ナラビペンギン',
                lesson: [
                    { text: 'どうぶつが ならんで いるよ。\nうさぎは **まえから 3ばんめ**。', fig: F => F.lineUp(['🐶', '🐱', '🐰', '🐻', '🐸']) },
                    { text: '「まえから 3ばんめ」は **1ぴきだけ**。\n「まえから 3びき」は **3びき ぜんぶ**。\nちがいに きを つけよう！', fig: F => F.lineUp(['🐶', '🐱', '🐰', '🐻', '🐸']) },
                    { text: 'ばしょは **うえ・した・みぎ・ひだり** で いえるよ。\nほしは、うえから 1ばんめ、みぎから 1ばんめ。', fig: F => F.shelf([['🍎', '🧸', '⭐'], ['📕', '🚗', '🎩']]) },
                    { ask: choice('うしろから 2ばんめは だれ？', '🐻', ['🐱', '🐸', '🐰'], 'うしろから かぞえて、🐸、🐻 の じゅんだね。', F => F.lineUp(['🐶', '🐱', '🐰', '🐻', '🐸'])) },
                ],
                questions: [
                    ...['まえ', 'うしろ'].flatMap(side => [0, 1].map(() => R => {
                        const marks = R.shuffle(['🐶', '🐱', '🐰', '🐻', '🐸', '🐼']);
                        const k = R.int(2, 4);
                        const answer = side === 'まえ' ? marks[k - 1] : marks[6 - k];
                        return choice(`${side}から ${k}ばんめは だれ？`, answer, R.shuffle(marks.filter(m => m !== answer)).slice(0, 3), `${side}から ひとつずつ かぞえて みよう。`, F => F.lineUp(marks));
                    })),
                    R => { const marks = R.shuffle(['🐶', '🐱', '🐰', '🐻', '🐸', '🐼']); const k = R.int(2, 5); return number(`${marks[k - 1]} は、まえから なんばんめ？`, k, 'ばんめ', `まえから じゅんに かぞえると ${k}ばんめ。`, F => F.lineUp(marks)); },
                    R => {
                        const [a, b, c, d, e, f] = R.shuffle(['🍎', '🧸', '⭐', '📕', '🚗', '🎩']);
                        const [word, answer] = R.pick([['うえの だんの、いちばん ひだり', a], ['うえの だんの、いちばん みぎ', c], ['したの だんの、いちばん ひだり', d], ['したの だんの、いちばん みぎ', f], ['うえの だんの、まんなか', b], ['したの だんの、まんなか', e]]);
                        return choice(`${word}に あるのは？`, answer, R.shuffle([a, b, c, d, e, f].filter(m => m !== answer)).slice(0, 3), 'おはしや えんぴつを もつ てが、みぎの ひとが おおいよ。じぶんの みぎてを おもいだしてね。', F => F.shelf([[a, b, c], [d, e, f]]));
                    },
                    R => { const k = R.int(2, 4); return choice(`「まえから ${k}にん」は、なんにんの こと？`, `${k}にん`, ['1にん', `${k + 1}にん`], `「${k}ばんめ」なら 1にん。「${k}にん」なら ${k}にん みんなだよ。`, F => F.lineUp(['👦', '👧', '🧒', '👶', '🧑'])); },
                ],
            },
            {
                id: 'ikutsu', emoji: '🔟', title: 'いくつと いくつ', goal: '10を つくる なかまを さがそう', foe: '🦔 ジュウハリネズミ',
                lesson: [
                    { text: '5を ふたつに わけて みよう。\n5は **2と 3**。5は **1と 4** でも いいね。', fig: F => F.tenFrame(2, 3) },
                    { text: '**10は いくつと いくつ？**\nあおと オレンジ、あわせて いつも 10 だよ。', lab: { sliders: [{ label: 'あお', min: 0, max: 10, value: 7 }], draw: (F, n) => ({ fig: F.tenFrame(n, 10 - n), text: `10は **${n}と ${10 - n}**` }) } },
                    { text: '10に なる なかまは、たしざんや ひきざんで **だいかつやく** するよ。\n1と9、2と8、3と7、4と6、5と5。\nこえに だして おぼえよう！' },
                    { ask: number('10は 8と いくつ？', 2, '', '8に あと 2で 10。はこの あいた ところを みてね。', F => F.tenFrame(8)) },
                ],
                questions: [
                    ...[0, 1, 2].map(() => R => { const a = R.int(1, 9); return number(`10は ${a}と いくつ？`, 10 - a, '', `${a}と ${10 - a}で 10 だよ。`, F => F.tenFrame(a)); }),
                    R => { const n = R.int(5, 6); const a = R.int(1, n - 1); return number(`${n}は ${a}と いくつ？`, n - a, '', `${a}と ${n - a}で ${n} だよ。`); },
                    R => { const n = R.int(7, 9); const a = R.int(2, n - 1); return number(`${n}は ${a}と いくつ？`, n - a, '', `${a}と ${n - a}で ${n} だよ。`); },
                    R => { const a = R.int(1, 4); return choice('あわせて 10に なるのは どれ？', `${a}と ${10 - a}`, [`${a}と ${9 - a}`, `${a + 1}と ${10 - a}`], `${a}と ${10 - a}で 10 だね。`); },
                    R => { const n = R.int(5, 9); const a = R.int(1, n - 1); return number(`${a}と ${n - a}で いくつ？`, n, '', `あわせると ${n} だよ。`, F => F.tenFrame(a, n - a)); },
                ],
            },
            {
                id: 'tashizan', emoji: '➕', title: 'たしざん', goal: 'あわせて いくつ？', foe: '🐙 タシダコ',
                lesson: [
                    { text: 'あかい はなが 3ぼん、きいろい はなが 2ほん。\n**あわせて** 5ほん。\nしきは **3+2=5**。「3 たす 2 は 5」と よむよ。', fig: F => F.items([['🌷', 3], ['🌼', 2]]) },
                    { text: 'いけに かえるが 4ひき。\nそこへ 3びき **ふえると**、4+3=7。\n**ふえる** ときも、たしざんだよ。', fig: F => F.items([['🐸', 7]]) },
                    { text: 'かずを かえて ためして みよう。', lab: { sliders: [{ label: 'はじめ', min: 0, max: 5, value: 3 }, { label: 'ふえる', min: 0, max: 5, value: 2 }], draw: (F, a, b) => ({ fig: F.tenFrame(a, b), text: `**${a}+${b}=${a + b}**${b === 0 ? '\n0を たしても、かずは かわらないね。' : ''}` }) } },
                    { ask: choice('「あわせて」「ぜんぶで」「ふえると」と きかれたら？', 'たしざん', ['ひきざん'], 'かずが おおきく なる ときは、たしざんだね。') },
                ],
                questions: [
                    ...[0, 1, 2].map(k => R => { const a = R.int(1, 5 + k); const b = R.int(1, 10 - a); return number(`${a}+${b} = □`, a + b, '', `${a}に ${b}を たすと ${a + b} だよ。`, F => F.tenFrame(a, b)); }),
                    R => { const a = R.int(1, 9); return number(R.pick([`${a}+0 = □`, `0+${a} = □`]), a, '', '0を たしても、かずは かわらないよ。'); },
                    R => { const a = R.int(2, 6); const b = R.int(1, 10 - a); return number(`あかい くるまが ${a}だい、あおい くるまが ${b}だい あります。\nあわせて なんだい？`, a + b, 'だい', `あわせるから たしざん。${a}+${b}=${a + b}`, F => F.items([['🚗', a], ['🚙', b]])); },
                    R => { const a = R.int(2, 6); const b = R.int(1, 10 - a); return number(`こどもが ${a}にん あそんで います。\n${b}にん きました。\nみんなで なんにん？`, a + b, 'にん', `ふえるから たしざん。${a}+${b}=${a + b}`); },
                    R => { const a = R.int(1, 4); const b = R.int(1, 4); return choice(`こたえが ${a + b}に なる しきは？`, `${a}+${b}`, [`${a}+${b + 1}`, `${a + 1}+${b + 1}`], `${a}+${b}=${a + b} だね。`); },
                ],
            },
            {
                id: 'hikizan', emoji: '➖', title: 'ひきざん', goal: 'のこりは？ ちがいは？', foe: '🦊 ヒキギツネ',
                lesson: [
                    { text: 'ドーナツが 5こ。2こ たべると、**のこりは** 3こ。\nしきは **5−2=3**。「5 ひく 2 は 3」と よむよ。', fig: F => F.items([['🍩', 5, 2]]) },
                    { text: 'いぬが 6ぴき、ねこが 4ひき。\n**ちがいは** 6−4=2 ひき。\nくらべる ときも、ひきざんだよ。', fig: F => F.items([['🐶', 6], ['🐱', 4]], 6) },
                    { text: 'へらして ためして みよう。', lab: { sliders: [{ label: 'へらす', min: 0, max: 8, value: 3 }], draw: (F, n) => ({ fig: F.items([['🍪', 8, n]]), text: `**8−${n}=${8 - n}**${n === 8 ? '\nぜんぶ なくなると 0 だね。' : n === 0 ? '\nへらさないと、そのままだね。' : ''}` }) } },
                    { ask: choice('「のこりは」「ちがいは」と きかれたら？', 'ひきざん', ['たしざん'], 'へる ときと、くらべる ときは ひきざんだね。') },
                ],
                questions: [
                    ...[0, 1, 2].map(() => R => { const a = R.int(3, 10); const b = R.int(1, a - 1); return number(`${a}−${b} = □`, a - b, '', `${a}から ${b}を とると、のこりは ${a - b} だよ。`, F => F.items([['🔵', a, b]])); }),
                    R => { const a = R.int(2, 9); return number(R.pick([`${a}−0 = □`]), a, '', '0を ひいても、かずは かわらないよ。'); },
                    R => { const a = R.int(2, 9); return number(`${a}−${a} = □`, 0, '', 'ぜんぶ とると、なにも のこらないから 0 だよ。'); },
                    R => { const a = R.int(5, 10); const b = R.int(2, a - 2); return number(`いちごが ${a}こ あります。\n${b}こ たべました。\nのこりは なんこ？`, a - b, 'こ', `のこりだから ひきざん。${a}−${b}=${a - b}`, F => F.items([['🍓', a]])); },
                    R => { const a = R.int(5, 9); const b = R.int(2, a - 1); return number(`あかい ふうせんが ${a}こ、あおい ふうせんが ${b}こ。\nあかは あおより なんこ おおい？`, a - b, 'こ', `ちがいは ひきざん。${a}−${b}=${a - b}`, F => F.items([['🔴', a], ['🔵', b]], 9)); },
                ],
            },
            {
                id: 'nijuu', emoji: '🎒', title: '20までの かず', goal: '10と いくつで かんがえよう', foe: '🐢 ニジュウガメ',
                lesson: [
                    { text: '10と 3で **13**。「じゅうさん」と よむよ。\n103では ないよ。きを つけて！', fig: F => F.tenFrame(10, 3) },
                    { text: '10の まとまりを つくると、かぞえやすいね。', lab: { sliders: [{ label: 'かず', min: 10, max: 20, value: 14 }], draw: (F, n) => ({ fig: F.tenFrame(10, n - 10), text: n === 20 ? '10が 2つで **20**（にじゅう）。' : n === 10 ? 'ちょうど **10**。' : `10と ${n - 10}で **${n}**` }) } },
                    { text: '10と いくつが わかれば、けいさんも できるよ。\n**10+4=14**　**14−4=10**　**12+3=15**', fig: F => F.tenFrame(10, 5) },
                    { ask: number('10と 7で いくつ？', 17, '', '「じゅうなな」。1と 7を ならべて かくよ。', F => F.tenFrame(10, 7)) },
                ],
                questions: [
                    R => { const a = R.int(1, 9); return number(`10と ${a}で いくつ？`, 10 + a, '', `10と ${a}で ${10 + a} だよ。`, F => F.tenFrame(10, a)); },
                    R => { const a = R.int(1, 9); return number(`${10 + a}は 10と いくつ？`, a, '', `${10 + a}は 10と ${a} だよ。`); },
                    R => { const n = R.int(11, 20); return number('まるは いくつ ある？', n, 'こ', `10の はこが ひとつ いっぱい。のこりを かぞえて ${n}。`, F => F.tenFrame(10, n - 10)); },
                    bigger(9, 20), smallFirst(8, 20),
                    R => { const a = R.int(1, 5); const b = R.int(1, 9 - a); return number(`${10 + a}+${b} = □`, 10 + a + b, '', `10は そのまま。${a}+${b}=${a + b} だから ${10 + a + b}。`); },
                    R => { const a = R.int(3, 9); const b = R.int(1, a); return number(`${10 + a}−${b} = □`, 10 + a - b, '', `10は そのまま。${a}−${b}=${a - b} だから ${10 + a - b}。`); },
                    R => { const s = R.pick([1, 2]); const a = s === 1 ? R.int(9, 16) : R.int(5, 7) * 2; return number(`${a}、${a + s}、□、${a + 3 * s}\n□に はいる かずは？`, a + 2 * s, '', `${s}ずつ ふえて いるよ。`); },
                ],
            },
            {
                id: 'tokei', emoji: '🕐', title: 'とけい', goal: 'なんじ・なんじはん・なんぷん', foe: '🦉 チクタクフクロウ',
                lesson: [
                    { text: '**みじかい はり** で「なんじ」を よむよ。\nながい はりが 12の ときは、ちょうど **3じ**。', fig: F => F.clock(3, 0) },
                    { text: 'ながい はりが **6** の ときは「**はん**」。\nこれは **3じはん**。みじかい はりは、3と 4の あいだに あるよ。', fig: F => F.clock(3, 30) },
                    { text: 'ながい はりは、ちいさい めもり 1つで **1ぷん**。\n1の ところが 5ふん、2が 10ぷん、3が 15ふん…', lab: { sliders: [{ label: 'ながい はり', min: 0, max: 55, step: 5, value: 15 }], draw: (F, m) => ({ fig: F.clock(8, m), text: `**${clockText(8, m)}**${m === 30 ? '（30ぷん）' : ''}` }) } },
                    { ask: choice('この とけいは なんじ？', '7じ', ['12じ', '6じ', '8じ'], 'みじかい はりが 7、ながい はりが 12。だから 7じ。', F => F.clock(7, 0)) },
                ],
                questions: [
                    ...[0, 30].map(m => R => { const h = R.int(1, 12); return choice('なんじかな？', clockText(h, m), [clockText(h % 12 + 1, m), clockText((h + 5) % 12 + 1, m), clockText(h, 30 - m)], m ? `ながい はりが 6だから「はん」。みじかい はりは ${h}を すぎた ところ。` : `みじかい はりが ${h}だから、${h}じ。`, F => F.clock(h, m)); }),
                    ...[0, 1].map(() => R => { const h = R.int(1, 11); const m = R.pick([5, 10, 15, 20, 25, 35, 40, 45, 50]); return numbers('なんじ なんぷん？', [['', h, 'じ'], ['', m, fun(m).slice(-2)]], `みじかい はりは ${h}を すぎた ところ。ながい はりは ${m}の めもり。`, F => F.clock(h, m)); }),
                    R => { const h = R.int(1, 11); const m = R.int(1, 59); return choice('なんじ なんぷん？', clockText(h, m), Kit.others(clockText(h, m), [clockText(h + 1, m), clockText(h, (m + 5) % 60), clockText(h, (m + 11) % 60)]), 'ちいさい めもりは 1つで 1ぷん。ちかくの 5とびの かずから かぞえよう。', F => F.clock(h, m)); },
                    choice('ながい はりが 1まわり すると、みじかい はりは どうなる？', 'つぎの すうじまで すすむ', ['うごかない', 'いっしょに 1まわりする'], 'ながい はりが 1まわりする あいだに、「なんじ」が 1つ すすむよ。'),
                    choice('「8じはん」の とき、ながい はりは どこ？', '6', ['12', '8', '3'], '「はん」は、ながい はりが はんぶん まわった ところ。6だよ。'),
                    choice('あさ おきるのは、だいたい なんじ ごろ？', '7じごろ', ['1じごろ', '12じごろ'], 'あさごはんを たべて、がっこうに いく じかんから かんがえよう。'),
                ],
            },
            {
                id: 'mittsu', emoji: '🚌', title: '3つの かずの けいさん', goal: 'まえから じゅんばんに', foe: '🐨 ミツゴコアラ',
                lesson: [
                    { text: 'バスに 3にん のって います。\nふたり のって、また ひとり のりました。\nしきは 1つに かけるよ。**3+2+1=6**' },
                    { text: '**まえから じゅんばんに** けいさんしよう。\n3+2=5、5+1=6。', fig: F => F.tenFrame(5, 1) },
                    { text: 'へってから ふえる ときも、おなじだよ。\n8−3+2 は、8−3=5、5+2=**7**。' },
                    { ask: number('9−4−2 = □', 3, '', '9−4=5。5−2=3 だよ。') },
                ],
                questions: [
                    R => { const a = R.int(1, 4); const b = R.int(1, 3); const c = R.int(1, 10 - a - b > 3 ? 3 : 10 - a - b); return number(`${a}+${b}+${c} = □`, a + b + c, '', `${a}+${b}=${a + b}。${a + b}+${c}=${a + b + c}。`); },
                    R => { const a = R.int(1, 9); const c = R.int(1, 9); return number(`${a}+${10 - a}+${c} = □`, 10 + c, '', `${a}+${10 - a}で 10。10+${c}=${10 + c}。`); },
                    R => { const a = R.int(7, 10); const b = R.int(1, 3); const c = R.int(1, 3); return number(`${a}−${b}−${c} = □`, a - b - c, '', `${a}−${b}=${a - b}。${a - b}−${c}=${a - b - c}。`); },
                    R => { const a = R.int(5, 9); const b = R.int(2, 4); const c = R.int(1, 4); return number(`${a}−${b}+${c} = □`, a - b + c, '', `${a}−${b}=${a - b}。${a - b}+${c}=${a - b + c}。`); },
                    R => { const a = R.int(2, 5); const b = R.int(2, 5); const c = R.int(1, 3); return number(`${a}+${b}−${c} = □`, a + b - c, '', `${a}+${b}=${a + b}。${a + b}−${c}=${a + b - c}。`); },
                    R => { const a = R.int(5, 8); const b = R.int(2, 3); const c = R.int(1, 3); return number(`とりが ${a}わ いました。\n${b}わ とんで いきました。\nそのあと ${c}わ きました。\nいま なんわ？`, a - b + c, 'わ', `${a}−${b}+${c}=${a - b + c}。へって、ふえたね。`); },
                    R => { const a = R.int(5, 8); const b = R.int(2, 4); const c = R.int(1, 3); return choice(`あめが ${a}こ あります。${b}こ もらって、${c}こ たべました。\nしきは どれ？`, `${a}+${b}−${c}`, [`${a}−${b}−${c}`, `${a}−${b}+${c}`, `${a}+${b}+${c}`], 'もらうと ふえるから たす。たべると へるから ひく。'); },
                ],
            },
            {
                id: 'kuriagari', emoji: '🚀', title: 'くりあがりの たしざん', goal: '10の まとまりを つくろう', foe: '🐉 クリアガリュウ',
                lesson: [
                    { text: '**9+4** は いくつ？\nこつは、**10を つくること**！' },
                    { text: '9は あと **1** で 10。\n4を 1と 3に わけて、9に 1を あげよう。\n10と 3で **13**！', fig: F => F.tenFrame(9, 4) },
                    { text: 'オレンジを ふやして、はこが いっぱいに なる ところを みよう。', lab: { sliders: [{ label: 'たす かず', min: 1, max: 9, value: 2 }], draw: (F, b) => ({ fig: F.tenFrame(8, b), text: b < 2 ? '8+1=9。まだ 10に ならないね。' : b === 2 ? '8+2=10。ちょうど いっぱい！' : `${b}を 2と ${b - 2}に わけて、10と ${b - 2}で **8+${b}=${8 + b}**` }) } },
                    { text: '3+9の ように、うしろが おおきい ときは、**うしろを 10に** すると かんたん。\n9に 1を あげて、10と 2で **12**。', ask: number('3+9 = □', 12, '', '3を 2と 1に わけて、1を 9に あげると 10。10と 2で 12。') },
                ],
                questions: [
                    ...[9, 8].map(a => R => { const b = R.int(11 - a, 9); return number(`${a}+${b} = □`, a + b, '', `${a}は あと ${10 - a}で 10。${b}を ${10 - a}と ${b - 10 + a}に わけて、10と ${b - 10 + a}で ${a + b}。`, F => F.tenFrame(a, b)); }),
                    R => { const a = R.int(6, 7); const b = R.int(11 - a, 9); return number(`${a}+${b} = □`, a + b, '', `${a}は あと ${10 - a}で 10。10と ${a + b - 10}で ${a + b}。`, F => F.tenFrame(a, b)); },
                    R => { const b = R.int(8, 9); const a = R.int(11 - b, 5); return number(`${a}+${b} = □`, a + b, '', `${b}は あと ${10 - b}で 10。${a}から ${10 - b}を もらって、10と ${a + b - 10}で ${a + b}。`); },
                    R => { const a = R.int(6, 9); const b = R.int(11 - a, 9); return number(`${a}+${b} の けいさん。\n${a}は あと いくつで 10？`, 10 - a, '', `${a}と ${10 - a}で 10 だね。`, F => F.tenFrame(a)); },
                    R => { const a = R.int(6, 9); const b = R.int(5, 9); return number(`どんぐりを、わたしは ${a}こ、おとうとは ${b}こ ひろいました。\nあわせて なんこ？`, a + b, 'こ', `${a}+${b}=${a + b} だよ。`); },
                    R => { const a = R.int(7, 9); const b = R.int(4, 6); return choice(`${a}+${b} と こたえが おなじ しきは？`, `${b}+${a}`, [`${a}+${b + 1}`, `${b}+${a - 1}`], `たす じゅんばんを かえても、こたえは おなじ ${a + b} だよ。`); },
                ],
            },
            {
                id: 'kurisagari', emoji: '🪂', title: 'くりさがりの ひきざん', goal: '10から ひいて みよう', foe: '🦖 クリサガザウルス',
                lesson: [
                    { text: '**13−9** は いくつ？\n3から 9は ひけないね。\nそんな ときは、**10の はこから ひこう**！', fig: F => F.tenFrame(10, 3) },
                    { text: '13は 10と 3。\n10から 9を ひいて **1**。\n1と 3で **4**！\nだから 13−9=4。', fig: F => F.tenFrame(1, 3) },
                    { text: 'ひく かずを かえて みよう。', lab: { sliders: [{ label: 'ひく かず', min: 3, max: 9, value: 9 }], draw: (F, b) => ({ fig: F.tenFrame(10 - b, 2), text: `10−${b}=${10 - b}。${10 - b}と 2で **12−${b}=${12 - b}**` }) } },
                    { text: '11−2の ように、ひく かずが ちいさい ときは、**すこしずつ ひく** ほうが かんたん。\n11−1=10、10−1=**9**。', ask: number('14−8 = □', 6, '', '10−8=2。2と 4で 6 だよ。') },
                ],
                questions: [
                    ...[9, 8].map(b => R => { const a = R.int(11, 10 + b - 1); return number(`${a}−${b} = □`, a - b, '', `10−${b}=${10 - b}。${10 - b}と ${a - 10}で ${a - b}。`, F => F.tenFrame(10, a - 10)); }),
                    R => { const b = R.int(5, 7); const a = R.int(11, 10 + b - 1); return number(`${a}−${b} = □`, a - b, '', `10−${b}=${10 - b}。${10 - b}と ${a - 10}で ${a - b}。`, F => F.tenFrame(10, a - 10)); },
                    R => { const b = R.int(2, 4); const a = R.int(11, 10 + b - 1); return number(`${a}−${b} = □`, a - b, '', `${a}−${a - 10}=10。あと ${b - a + 10}を ひいて ${a - b}。`); },
                    R => { const a = R.int(12, 16); const b = R.int(a - 9, 9); return number(`たまごが ${a}こ あります。\n${b}こ つかいました。\nのこりは なんこ？`, a - b, 'こ', `${a}−${b}=${a - b} だよ。`); },
                    R => { const a = R.int(11, 15); const b = R.int(6, 9); return number(`ねえさんは ${a}さつ、ぼくは ${b}さつ ほんを よみました。\nちがいは なんさつ？`, a - b, 'さつ', `ちがいは ひきざん。${a}−${b}=${a - b}`); },
                    R => { const b = R.int(6, 9); const c = R.int(4, 9); return number(`□+${b} = ${b + c}\n□に はいる かずは？`, c, '', `${b + c}−${b}=${c}。たしざんを ひきざんで たしかめられるね。`); },
                ],
            },
            {
                id: 'kurabe', emoji: '📏', title: 'くらべて みよう', goal: 'ながさ・かさ・ひろさ', foe: '🐍 ノビールヘビ',
                lesson: [
                    { text: 'ながさを くらべる ときは、**はしを そろえて** まっすぐに のばそう。\nはしが そろって いれば、すぐ わかるね。', fig: F => F.strips([[9, 'あか'], [6, 'あお']]) },
                    { text: 'うごかせない ものは、**ひもや テープに うつして** くらべよう。\nつくえの よこと、ドアの はばも くらべられるよ。' },
                    { text: '**おなじ もの いくつぶん** で くらべても いいね。\nけしゴム 6つぶんと 4つぶんなら、2つぶん ながいと わかるよ。', fig: F => F.items([['🟦', 6], ['🟧', 4]], 6) },
                    { text: '**かさ** は、おなじ コップで なんばいぶんか かぞえよう。\n**ひろさ** は、かさねたり、おなじ ますの かずを かぞえたり するよ。', ask: choice('みずの おおさを くらべるには？', 'おなじ コップで かぞえる', ['いれものの いろを みる', 'おとを きく'], 'おなじ おおきさの コップで、なんばいぶんか かぞえると わかるね。') },
                ],
                questions: [
                    R => { const [a, b, c] = R.shuffle([4, 6, 8, 10]); const list = [['あか', a], ['あお', b], ['みどり', c]]; const best = list.slice().sort((x, y) => y[1] - x[1]); return choice('いちばん ながいのは？', best[0][0], [best[1][0], best[2][0]], 'ひだりの はしが そろって いるから、みぎに いちばん でている ものだよ。', F => F.strips(list.map(([n, v]) => [v, n]))); },
                    R => { const a = R.int(5, 9); const b = R.int(2, a - 1); return number(`えんぴつは けしゴム ${a}こぶん、クレヨンは ${b}こぶん。\nえんぴつは なんこぶん ながい？`, a - b, 'こぶん', `ちがいだから ひきざん。${a}−${b}=${a - b}`, F => F.items([['🟦', a], ['🟧', b]], 9)); },
                    R => { const a = R.int(4, 9); const b = a + R.int(1, 3); return choice(`やかんは コップ ${hai(a)}ぶん、すいとうは コップ ${hai(b)}ぶん。\nおおく はいるのは？`, 'すいとう', ['やかん', 'おなじ'], `おなじ コップで ${b}と ${a}を くらべると、${b}の ほうが おおいね。`); },
                    R => { const [a, b] = R.shuffle([[5, 9], [6, 8], [7, 4], [8, 5]])[0]; return choice(`あかい ますは ${a}こ、あおい ますは ${b}こ。\nひろいのは どっち？`, a > b ? 'あか' : 'あお', [a > b ? 'あお' : 'あか'], 'おなじ おおきさの ますなら、かずが おおい ほうが ひろいよ。', F => F.items([['🟥', a], ['🟦', b]])); },
                    choice('ながさを くらべる とき、まず なにを する？', 'はしを そろえる', ['ぐるぐる まく', 'いろを そろえる'], 'はしが ずれて いると、ただしく くらべられないよ。'),
                    choice('ひもの ながさを くらべる ときは？', 'ぴんと のばす', ['たるませる', 'まるめる'], 'たるんで いると、ほんとうの ながさが わからないよ。'),
                    choice('ほそながい コップの みずを、ふとい コップに うつすと、みずの たかさは？', 'ひくく なる', ['たかく なる', 'かならず おなじ'], 'たかさは かわっても、みずの かさは おなじだよ。ふしぎだね。'),
                    choice('ノートと したじき。ひろさを くらべるには？', 'かさねて くらべる', ['おもさを はかる', 'いろを くらべる'], 'かさねて、はみだした ほうが ひろいね。'),
                ],
            },
            {
                id: 'katachi', emoji: '🔺', title: 'かたち', goal: 'ころがる？ つめる？', foe: '🤖 カタチロボ',
                lesson: [
                    { text: 'はこの かたち、つつの かたち、ボールの かたち。\nみの まわりにも あるかな？ さがして みよう。', fig: F => F.toys(['box', 'can', 'ball']) },
                    { text: 'ころがるかな？ よそうして みよう。', test: { yes: 'ころがる', no: 'ころがらない', items: [['⚽', 'ボール', true, 'どの むきでも ころがるよ'], ['📦', 'はこ', false, 'たいらな ところだけだね'], ['🥫', 'かんづめ', true, 'よこに たおすと ころがるよ'], ['🎲', 'さいころ', false, 'たいらな めんで とまるよ']] } },
                    { text: 'つみきの そこを かみに うつすと、かたちが とれるよ。\nはこは **しかく**、つつは **まる**。', fig: F => F.toys(['rectangle', 'circle', 'triangle', 'square']) },
                    { ask: choice('かんづめの そこを かみに うつすと？', 'まる', ['さんかく', 'しかく'], 'つつの そこは まるいね。', F => F.toys(['can'])) },
                ],
                questions: [
                    choice('ティッシュの はこは、どの かたち？', 'はこの かたち', ['つつの かたち', 'ボールの かたち'], 'かどが あって、たいらな めんで できて いるね。', F => F.toys(['box', 'can', 'ball'])),
                    choice('かんづめは、どの かたち？', 'つつの かたち', ['はこの かたち', 'ボールの かたち'], 'うえと したが まるくて たいら。よこは まるく まがって いるね。', F => F.toys(['box', 'can', 'ball'])),
                    choice('すいかに にて いるのは？', 'ボールの かたち', ['はこの かたち', 'つつの かたち'], 'どこも まるいね。', F => F.toys(['box', 'can', 'ball'])),
                    R => { const [kind, name] = R.pick([['circle', 'まる'], ['triangle', 'さんかく'], ['square', 'しかく']]); return choice('この かたちは？', name, ['まる', 'さんかく', 'しかく'].filter(n => n !== name), `${name}だね。みの まわりでも さがして みよう。`, F => F.toys([kind])); },
                    choice('どの むきに おいても ころがるのは？', 'ボール', ['はこ', 'さいころ'], 'たいらな ところが ないから、どの むきでも ころがるよ。'),
                    choice('たかく つみやすいのは どっち？', 'はこ', ['ボール'], 'たいらな めんが あるから、かさねても おちにくいね。'),
                    choice('おなじ さんかくの いろいた 2まいを、ぴったり あわせると、できる ことが あるのは？', 'しかく', ['まる'], 'ながい ところを あわせると、しかくに なるよ。おりがみを ななめに きって ためそう。'),
                ],
            },
            {
                id: 'hyaku', emoji: '💯', title: '100までの かず', goal: '10の まとまりが いくつ？', foe: '🐘 ヒャクゾウ',
                lesson: [
                    { text: '10が 3つで **30**。30と 4で **34**。\n「3」が **十のくらい**、「4」が **一のくらい**。', fig: F => F.blocks(34) },
                    { text: 'かずを つくって みよう。', lab: { sliders: [{ label: '10の ぼう', min: 0, max: 9, value: 4 }, { label: 'ばら', min: 0, max: 9, value: 2 }], draw: (F, a, b) => ({ fig: F.blocks(a * 10 + b), text: `10が ${a}こ、1が ${b}こで **${a * 10 + b}**` }) } },
                    { text: '10が 10こで **100**（ひゃく）。\n99の つぎの かずだよ。100を こえると、101、102、103… と つづくよ。', fig: F => F.blocks(100) },
                    { ask: number('10が 6こと、1が 5こで いくつ？', 65, '', '60と 5で 65 だね。', F => F.blocks(65)) },
                ],
                questions: [
                    R => { const a = R.int(2, 9); const b = R.int(1, 9); return number(`10が ${a}こと、1が ${b}こで いくつ？`, a * 10 + b, '', `${a * 10}と ${b}で ${a * 10 + b}。`, F => F.blocks(a * 10 + b)); },
                    R => { const n = R.int(21, 98); return number('ブロックは いくつ？', n, '', `10の ぼうが ${hon(Math.floor(n / 10))}、ばらが ${n % 10}こ。`, F => F.blocks(n)); },
                    R => { const n = R.int(21, 98); return numbers(`${n}の くらいの すうじは？`, [['十のくらい ', Math.floor(n / 10), ''], ['一のくらい ', n % 10, '']], 'ひだりが 十のくらい、みぎが 一のくらいだよ。'); },
                    bigger(35, 99), smallFirst(30, 100),
                    R => { const n = R.pick([29, 39, 59, 79, 99, 48, 65, 100, 109]); return number(`${n} の つぎの かずは？`, n + 1, '', `${n}、${n + 1} と つづくよ。`); },
                    R => { const s = R.pick([5, 10]); const a = s === 5 ? R.int(4, 15) * 5 : R.int(1, 6) * 10 + R.int(0, 9); return number(`${a}、${a + s}、□、${a + 3 * s}\n□に はいる かずは？`, a + 2 * s, '', `${s}ずつ ふえて いるよ。`); },
                    R => { const a = R.int(2, 9); return number(`${a * 10} は、10を いくつ あつめた かず？`, a, 'こ', `10が ${a}こで ${a * 10}。`, F => F.blocks(a * 10)); },
                ],
            },
            {
                id: 'ookii-keisan', emoji: '🧮', title: 'おおきい かずの けいさん', goal: '10の まとまりで かんがえよう', foe: '🦁 ケイサンライオン',
                lesson: [
                    { text: '**30+20** は？\n10の ぼうが 3ぼんと 2ほんで 5ほん。\nだから **50** だよ。', fig: F => F.blocks(50) },
                    { text: '**24+3** は？\nばらの 4と 3を たして 7。\nだから **27** だよ。\n10の ぼうは そのままだね。', fig: F => F.blocks(27) },
                    { text: 'ひきざんも おなじ。\n**60−20=40**（6ぽん ひく 2ほん）\n**38−5=33**（8から 5を ひく）' },
                    { ask: number('40+30 = □', 70, '', '10の ぼうが 4ほんと 3ぼんで 7ほん。', F => F.blocks(70)) },
                ],
                questions: [
                    R => { const a = R.int(1, 6); const b = R.int(1, 9 - a); return number(`${a * 10}+${b * 10} = □`, (a + b) * 10, '', `10が ${a}こと ${b}こで ${a + b}こ。`); },
                    R => { const a = R.int(3, 10); const b = R.int(1, a - 1); return number(`${a * 10}−${b * 10} = □`, (a - b) * 10, '', `10が ${a}こから ${b}こ とって ${a - b}こ。`); },
                    R => { const t = R.int(2, 9) * 10; const a = R.int(1, 6); const b = R.int(1, 9 - a); return number(`${t + a}+${b} = □`, t + a + b, '', `${t}は そのまま。${a}+${b}=${a + b}。`); },
                    R => { const t = R.int(2, 9) * 10; const a = R.int(3, 9); const b = R.int(1, a); return number(`${t + a}−${b} = □`, t + a - b, '', `${t}は そのまま。${a}−${b}=${a - b}。`); },
                    R => { const t = R.int(2, 9) * 10; const a = R.int(1, 9); return number(`${t}+${a} = □`, t + a, '', `${t}と ${a}で ${t + a}。`); },
                    R => { const a = R.int(2, 5) * 10; const b = R.int(1, 4) * 10; return number(`いろがみを ${a}まい もって います。\n${b}まい もらいました。\nぜんぶで なんまい？`, a + b, 'まい', `もらうと ふえるから たしざん。${a}+${b}=${a + b}`); },
                    R => { const a = R.int(5, 9) * 10; const b = R.int(1, 4) * 10; return number(`${a}えん もって います。\n${b}えんの あめを かいました。\nのこりは いくら？`, a - b, 'えん', `のこりは ひきざん。${a}−${b}=${a - b}`); },
                ],
            },
            {
                id: 'graph', emoji: '📊', title: 'せいりして みよう', goal: 'えを ならべて くらべよう', foe: '🐒 セイリザル',
                lesson: [
                    { text: 'くだものが ばらばら。\nどれが おおいか、わかりにくいね。', fig: F => F.shelf([['🍌', '🍎', '🍇'], ['🍎', '🍌', '🍌'], ['🍇', '🍌', '🍎']]) },
                    { text: 'おなじ ものを **たてに そろえて** ならべると、ひとめで わかる！\nいちばん たかいのが、いちばん おおい。', fig: F => F.pictograph([['🍎', 'りんご', 3], ['🍌', 'バナナ', 4], ['🍇', 'ぶどう', 2]]) },
                    { text: 'かずを よむ ときは、したから かぞえよう。\nりんごは 3こ、バナナは 4こ、ぶどうは 2こ だね。' },
                    { ask: choice('いちばん すくないのは？', 'うさぎ', ['いぬ', 'ねこ'], 'いちばん ひくい ところだね。', F => F.pictograph([['🐶', 'いぬ', 5], ['🐱', 'ねこ', 3], ['🐰', 'うさぎ', 2]])) },
                ],
                questions: ['おおい', 'すくない', 'かず', 'ちがい', 'ぜんぶ', 'おおい'].map(kind => R => {
                    const [a, b, c] = R.shuffle([1, 2, 3, 4, 5, 6]);
                    const data = R.shuffle([['🐶', 'いぬ'], ['🐱', 'ねこ'], ['🐰', 'うさぎ'], ['🐼', 'パンダ']]).slice(0, 3).map((d, i) => [...d, [a, b, c][i]]);
                    const fig = F => F.pictograph(data);
                    const sorted = data.slice().sort((x, y) => y[2] - x[2]);
                    if (kind === 'おおい') return choice('いちばん おおいのは？', sorted[0][1], [sorted[1][1], sorted[2][1]], 'いちばん たかく つんで あるね。', fig);
                    if (kind === 'すくない') return choice('いちばん すくないのは？', sorted[2][1], [sorted[0][1], sorted[1][1]], 'いちばん ひくい ところだね。', fig);
                    if (kind === 'かず') return number(`${data[1][1]}は いくつ？`, b, '', `したから かぞえると ${b}。`, fig);
                    if (kind === 'ちがい') return number(`${sorted[0][1]}と ${sorted[2][1]}の ちがいは いくつ？`, sorted[0][2] - sorted[2][2], '', `${sorted[0][2]}−${sorted[2][2]}=${sorted[0][2] - sorted[2][2]}`, fig);
                    return number('ぜんぶで いくつ？', a + b + c, '', `${a}+${b}+${c}=${a + b + c}`, fig);
                }),
            },
            {
                id: 'bunshou', emoji: '📝', title: 'おはなしの さんすう', goal: 'えを かいて かんがえよう', foe: '🐺 オハナシオオカミ',
                lesson: [
                    { text: 'おはなしの もんだいは、\n**1. なにが わかって いる？**\n**2. なにを きいて いる？**\n**3. えに かく**\nの じゅんで かんがえよう。' },
                    { text: '「りんごは、みかんより 2こ おおい。みかんは 5こ。りんごは？」\nえに かくと すぐ わかる！ 5+2=**7こ**。', fig: F => F.items([['🍎', 7], ['🍊', 5]], 7) },
                    { text: '「わたしは まえから 4ばんめ。うしろに 3にん います。みんなで？」\n4+3=**7にん**。まるを かいて たしかめよう。', fig: F => F.lineUp(['⚪', '⚪', '⚪', '🙂', '⚪', '⚪', '⚪']) },
                    { ask: number('いすが 5こ。8にんで いすとりゲームを します。\nすわれないのは なんにん？', 3, 'にん', 'ひとつの いすに ひとり。8−5=3にん あまるね。', F => F.items([['🙂', 8], ['🪑', 5]], 8)) },
                ],
                questions: [
                    R => { const a = R.int(4, 9); const b = R.int(2, 4); return number(`みかんは ${a}こ。りんごは みかんより ${b}こ おおいです。\nりんごは なんこ？`, a + b, 'こ', `みかんと おなじ ${a}こと、あと ${b}こ。${a}+${b}=${a + b}`, F => F.items([['🍊', a]], 5)); },
                    R => { const a = R.int(7, 12); const b = R.int(2, 5); return number(`あかい はなは ${hon(a)}。しろい はなは あかより ${hon(b)} すくないです。\nしろは なんぼん？`, a - b, hon(a - b).slice(-2), `すくないから ひきざん。${a}−${b}=${a - b}`); },
                    R => { const a = R.int(3, 6); const b = R.int(2, 6); return number(`ゆきさんは まえから ${a}ばんめ。\nゆきさんの うしろに ${b}にん います。\nみんなで なんにん？`, a + b, 'にん', `ゆきさんまでで ${a}にん。うしろに ${b}にん。${a}+${b}=${a + b}`); },
                    R => { const a = R.int(2, 5); const b = R.int(2, 5); return number(`けんさんの まえに ${a}にん、うしろに ${b}にん います。\nみんなで なんにん？`, a + b + 1, 'にん', `けんさんも わすれないで！ ${a}+1+${b}=${a + b + 1}`, F => F.lineUp([...Array(a).fill('⚪'), '🙂', ...Array(b).fill('⚪')])); },
                    R => { const a = R.int(9, 14); const b = R.int(3, 6); return number(`${a}にんで ならんで います。\nあおいさんは まえから ${b}ばんめ。\nうしろには なんにん いる？`, a - b, 'にん', `あおいさんまでで ${b}にん。${a}−${b}=${a - b}`); },
                    R => { const a = R.int(5, 8); const b = R.int(2, 4); return number(`${a}にんの こどもに、あめを 1こずつ くばると、${b}こ あまりました。\nあめは はじめ なんこ？`, a + b, 'こ', `くばったのが ${a}こ、のこりが ${b}こ。${a}+${b}=${a + b}`); },
                    R => { const n = R.int(2, 4); const g = R.int(2, 3); return number(`クッキーを ${g}にんに ${n}こずつ くばります。\nぜんぶで なんこ いる？`, g * n, 'こ', `${Array(g).fill(n).join('+')}=${g * n}。おなじ かずずつの たしざんだね。`, F => F.plates(g, n)); },
                    R => { const n = R.int(2, 5); return number(`いちごが ${n * 2}こ あります。\nふたりで おなじ かずずつ わけると、ひとり なんこ？`, n, 'こ', `${n}と ${n}で ${n * 2} だね。`, F => F.items([['🍓', n * 2]])); },
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
