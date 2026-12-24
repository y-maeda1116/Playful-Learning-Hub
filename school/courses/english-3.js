/** 小学3年 英語（学習指導要領の第3学年「外国語活動」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, order, say, listen, wordQuestions } = Kit;

    const FEELINGS = [['happy', 'うれしい', '😊'], ['sad', 'かなしい', '😢'], ['sleepy', 'ねむい', '😪'], ['hungry', 'おなかがすいた', '🤤'], ['tired', 'つかれた', '😩'], ['angry', 'おこっている', '😠']];
    const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
    const COLORS = [['red', '赤', '🔴'], ['blue', '青', '🔵'], ['yellow', '黄色', '🟡'], ['green', '緑', '🟢'], ['purple', 'むらさき', '🟣'], ['orange', 'オレンジ色', '🟠'], ['brown', '茶色', '🟤'], ['black', '黒', '⚫'], ['white', '白', '⚪'], ['pink', 'ピンク', '🌸']];
    const FOODS = [['apple', 'りんご', '🍎'], ['banana', 'バナナ', '🍌'], ['strawberry', 'いちご', '🍓'], ['grapes', 'ぶどう', '🍇'], ['pizza', 'ピザ', '🍕'], ['hamburger', 'ハンバーガー', '🍔'], ['ice cream', 'アイスクリーム', '🍦'], ['milk', '牛にゅう', '🥛']];
    const SPORTS = [['soccer', 'サッカー', '⚽'], ['baseball', '野球', '⚾'], ['tennis', 'テニス', '🎾'], ['basketball', 'バスケットボール', '🏀'], ['volleyball', 'バレーボール', '🏐'], ['swimming', '水泳', '🏊']];
    const SHAPES = [['circle', '丸', '⭕'], ['triangle', '三角', '🔺'], ['square', '正方形', '🟦'], ['star', '星', '⭐'], ['heart', 'ハート', '❤️'], ['diamond', 'ひし形', '🔷']];
    const ANIMALS = [['dog', '犬', '🐶'], ['cat', 'ねこ', '🐱'], ['elephant', 'ぞう', '🐘'], ['tiger', 'とら', '🐯'], ['owl', 'ふくろう', '🦉'], ['monkey', 'さる', '🐒'], ['rabbit', 'うさぎ', '🐰'], ['panda', 'パンダ', '🐼'], ['horse', '馬', '🐴'], ['snake', 'へび', '🐍']];
    const BODY = [['eyes', '目（両方）', '👀'], ['ear', '耳', '👂'], ['nose', '鼻', '👃'], ['mouth', '口', '👄'], ['hand', '手', '✋'], ['foot', '足', '🦶']];
    const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const counted = r => { const n = r.int(1, 10); const [en, , emoji] = r.pick([['apple', '', '🍎'], ['ball', '', '⚽'], ['pencil', '', '✏️'], ['star', '', '⭐']]); return { n, en, emoji }; };

    const course = {
        id: 'english-3',
        boss: '🗽 キング・アルファベット',
        games: [{ href: 'ages-9-10.html', label: '🌍 がいこくごゲーム' }],
        units: [
            {
                id: 'hello', emoji: '👋', title: 'Hello!', goal: 'あいさつを しよう', foe: '👋 ハローくん',
                lesson: [
                    { text: '英語の あいさつ。🔊 をおして、まねして 言ってみよう。\n**Hello.** / **Hi.** … こんにちは、やあ\n**Goodbye.** … さようなら\n**See you.** … またね', say: ['Hello.', 'Hi.', 'Goodbye.', 'See you.'] },
                    { text: '自分の名前を 言う時は **I\'m 〜.**\n（わたしは 〜です）\n**I\'m Hinata.** … わたしは ひなたです。', say: ['Hello. I\'m Hinata.'], ask: say('I\'m Ken.', choice('「ぼくは ケンです。」は？', 'I\'m Ken.', ['See you, Ken.', 'Goodbye, Ken.'], '自分の名前を 入れて 言ってみよう。Hello. I\'m …')) },
                    { text: '相手の目を見て、えがおで 言うと、もっと 伝わるよ。\nあいさつは 国によって いろいろ。手をふる、おじぎをする、あく手をする…', ask: choice('人と 別れる時の あいさつは？', 'See you.', ['Hello.', 'Hi.'], 'See you. は「また 会おうね」という 気持ちが 入っているよ。') },
                ],
                questions: [
                    listen('Hello.', choice('英語を きいて、意味を えらぼう。', 'こんにちは', ['さようなら', 'ありがとう', 'ごめんなさい'], '**Hello.** は、一日中 使えるよ。')),
                    listen('Goodbye.', choice('英語を きいて、意味を えらぼう。', 'さようなら', ['こんにちは', 'ありがとう', 'おはよう'], '**Goodbye.** だね。**Bye.** とも 言うよ。')),
                    listen('See you.', choice('英語を きいて、意味を えらぼう。', 'またね', ['はじめまして', 'おなかが すいた', 'ありがとう'], '**See you.** は、友だちと 別れる時に よく使うよ。')),
                    say('Hi.', choice('友だちに 気軽に「やあ」と言うなら？', 'Hi.', ['Goodbye.', 'See you.', 'Sorry.'], '**Hi.** は、**Hello.** より 気軽な 感じだよ。')),
                    say('I\'m Yuki.', choice('**I\'m Yuki.** の意味は？', 'わたしは ゆきです。', ['ゆきさん、さようなら。', 'ゆきが ふっています。', 'ゆきさんが 好きです。'], '**I\'m** は「わたしは 〜です」だよ。')),
                    order('はじめて会った友だちとの 会話。じゅんに ならべよう。', ['Hello.', 'I\'m Sora.', 'See you.'], 'あいさつ、名前、別れの じゅんだね。'),
                    listen('Hello. I\'m Emma.', choice('きこえた 名前は？', 'Emma', ['Ken', 'Lucy', 'Tom'], '**I\'m** のあとに 名前が 来るよ。')),
                ],
            },
            {
                id: 'how', emoji: '😊', title: 'How are you?', goal: '気持ちを 伝えよう', foe: '😪 スリーピー',
                lesson: [
                    { text: '**How are you?** … 元気？ 調子は どう？\n**I\'m happy.** … うれしいよ。\n気持ちを表す ことばを 入れかえて 答えよう。', say: ['How are you?', 'I\'m happy.', 'I\'m sleepy.', 'I\'m hungry.'], fig: F => F.table([['😊', 'happy'], ['😢', 'sad'], ['😪', 'sleepy'], ['🤤', 'hungry'], ['😩', 'tired'], ['😠', 'angry']]) },
                    { text: '**I\'m fine.** … 元気だよ。　**I\'m good.** … いい調子だよ。\n顔や 身ぶりも いっしょに 使うと よく伝わるね。', say: ['I\'m fine.', 'I\'m good.'], ask: say('I\'m hungry.', choice('お昼前。おなかが 鳴っている。**How are you?** と聞かれたら？', 'I\'m hungry.', ['I\'m sleepy.', 'I\'m sad.'], '🤤 hungry は「おなかが すいた」だよ。')) },
                    { text: '**身ぶり** も 国によって 意味が ちがう。\n日本の「おいで」の 手の動きは、国によっては「あっちへ行って」に 見えることも あるよ。', ask: choice('ことばが 分からない時に、役に立つのは？', '表じょうや 身ぶり', ['だまって 下を向く', 'にげる', '大きな声だけ'], '伝えようとする 気持ちが いちばん 大切だよ。') },
                ],
                questions: [
                    ...wordQuestions(FEELINGS),
                    listen('How are you?', choice('こう 聞かれた。答えとして 合うのは？', 'I\'m good.', ['See you.', 'I\'m Ken. Goodbye.', 'Blue.'], '**How are you?** は「元気？」だね。')),
                    r => { const [en, ja, emoji] = r.pick(FEELINGS); return listen(`I'm ${en}.`, choice('この人は どんな気持ち？', `${emoji} ${ja}`, r.shuffle(FEELINGS.filter(f => f[0] !== en)).slice(0, 3).map(f => `${f[2]} ${f[1]}`), `**I'm ${en}.** と 言っていたね。`)); },
                ],
            },
            {
                id: 'number', emoji: '🔢', title: 'How many?', goal: '1から 20まで 数えよう', foe: '🔢 カウントはくしゃく',
                lesson: [
                    { text: '数を 言ってみよう。', say: NUMBERS.slice(0, 10), fig: F => F.table([['1 one', '6 six'], ['2 two', '7 seven'], ['3 three', '8 eight'], ['4 four', '9 nine'], ['5 five', '10 ten']]) },
                    { text: '11と 12は 特別な名前。13からは、後ろに **teen** が 付くよ。', say: NUMBERS.slice(10), ask: say('sixteen', choice('**sixteen** は いくつ？', '16', ['6', '60', '17'], 'six（6）+ teen で 16 だね。')) },
                    { text: '**How many apples?** … りんごは いくつ？\n2つ以上の時は、物の名前に **s** が 付くよ。one apple、two apple**s**', say: ['How many apples?', 'Three apples.'], ask: say('Four stars.', choice('⭐⭐⭐⭐ **How many stars?**', 'Four.', ['Three.', 'Five.', 'Six.'], 'one, two, three, four … Four stars! だね。')) },
                ],
                questions: [
                    r => { const n = r.int(1, 20); return listen(NUMBERS[n - 1], choice('きこえた数は？', n, r.near(n), `**${NUMBERS[n - 1]}** は ${n} だよ。`)); },
                    r => { const n = r.int(11, 20); return listen(NUMBERS[n - 1], choice('きこえた数は？', n, r.near(n), `**${NUMBERS[n - 1]}** は ${n} だよ。`)); },
                    r => { const n = r.int(1, 20); return say(NUMBERS[n - 1], choice(`${n} は 英語で？`, NUMBERS[n - 1], r.shuffle(NUMBERS.filter(x => x !== NUMBERS[n - 1])).slice(0, 3), `${n} は **${NUMBERS[n - 1]}** だよ。`)); },
                    r => { const { n, en, emoji } = counted(r); return say(`${NUMBERS[n - 1]} ${en}${n > 1 ? 's' : ''}`, choice(`${emoji.repeat(n)}\n**How many ${en}s?**`, NUMBERS[n - 1], r.shuffle(NUMBERS.slice(0, 10).filter(x => x !== NUMBERS[n - 1])).slice(0, 3), `${n}こ だから **${NUMBERS[n - 1]}** だね。`)); },
                    r => { const a = r.int(1, 9); const b = r.int(1, 9); return say(NUMBERS[a + b - 1], choice(`**${NUMBERS[a - 1]}** + **${NUMBERS[b - 1]}** = ？`, NUMBERS[a + b - 1], r.shuffle(NUMBERS.filter(x => x !== NUMBERS[a + b - 1])).slice(0, 3), `${a}+${b}=${a + b} で **${NUMBERS[a + b - 1]}** だよ。`)); },
                    r => { const s = r.int(1, 16); return order('小さい数から ならべよう。', NUMBERS.slice(s - 1, s + 3), `${s}, ${s + 1}, ${s + 2}, ${s + 3} だね。`); },
                    say('How many pencils?', choice('「えんぴつは 何本？」と 聞くには？', 'How many pencils?', ['How are you?', 'I\'m pencils.', 'See you, pencils.'], '数を聞く時は **How many** だよ。')),
                ],
            },
            {
                id: 'color', emoji: '🌈', title: 'I like blue.', goal: '好きな色を 言おう', foe: '🌈 レインボーン',
                lesson: [
                    { text: '色の 名前を 言ってみよう。', say: COLORS.map(c => c[0]), fig: F => F.table([['🔴 red', '🔵 blue'], ['🟡 yellow', '🟢 green'], ['🟣 purple', '🟠 orange'], ['⚫ black', '⚪ white']]) },
                    { text: '**I like blue.** … 青が 好き。\n**I don\'t like blue.** … 青は 好きではない。', say: ['I like blue.', 'I don\'t like blue.'], ask: say('I like green.', choice('「わたしは 緑が 好きです。」は？', 'I like green.', ['I\'m green.', 'I don\'t like green.'], '**I\'m green.** だと「わたしは 緑です」に なってしまうね。')) },
                    { text: '**Do you like red?** … 赤は 好き？\n**Yes, I do.** … はい。　**No, I don\'t.** … いいえ。', say: ['Do you like red?', 'Yes, I do.', 'No, I don\'t.'] },
                    { text: '**にじの色** は、日本では 7色と 言うことが 多い。でも、6色や 5色と 言う国も あるんだ。', ask: choice('にじの色の数が、国で ちがうのは なぜ？', '色の 分け方や 見方が ちがうから', ['にじの 形が ちがうから', '太陽が ちがうから', '数え まちがえたから'], '同じ物を 見ても、文化によって とらえ方が ちがう。おもしろいね！') },
                ],
                questions: [
                    ...wordQuestions(COLORS),
                    r => { const [en, ja, emoji] = r.pick(COLORS); return listen(`I like ${en}.`, choice('この人の 好きな色は？', emoji, r.shuffle(COLORS.filter(c => c[0] !== en)).slice(0, 3).map(c => c[2]), `**I like ${en}.** … ${ja}が 好き、だね。`)); },
                    say('No, I don\'t.', choice('**Do you like purple?**\nむらさきは 好きではない。何と答える？', 'No, I don\'t.', ['Yes, I do.', 'I\'m fine.', 'See you.'], '好きなら **Yes, I do.** だよ。')),
                    r => { const [a, b, mix] = r.pick([['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'blue', 'purple'], ['red', 'white', 'pink']]); return say(mix, choice(`絵の具を まぜると？\n**${a}** + **${b}** = ？`, mix, r.shuffle(['orange', 'green', 'purple', 'pink', 'black'].filter(x => x !== mix)).slice(0, 3), `${a} と ${b} を まぜると **${mix}** だよ。`)); },
                ],
            },
            {
                id: 'like', emoji: '🍕', title: 'What do you like?', goal: '何が 好き？', foe: '🍕 ピザゴラス',
                lesson: [
                    { text: '食べ物の 名前。日本語の カタカナと、発音を くらべてみよう。', say: FOODS.map(f => f[0]), fig: F => F.emoji('🍎 🍌 🍕 🍔') },
                    { text: 'スポーツの 名前。', say: SPORTS.map(f => f[0]), fig: F => F.emoji('⚽ ⚾ 🎾 🏀') },
                    { text: '**What do you like?** … 何が 好き？\n**What sport do you like?** … どんな スポーツが 好き？\n**I like tennis.** … テニスが 好き。', say: ['What do you like?', 'What sport do you like?', 'I like tennis.'], ask: say('I like soccer.', choice('**What sport do you like?** の 答えとして 合うのは？', 'I like soccer.', ['I like pizza.', 'I like blue.', 'I\'m hungry.'], '**sport**（スポーツ）を 聞かれているね。')) },
                ],
                questions: [
                    ...wordQuestions(FOODS), ...wordQuestions(SPORTS),
                    say('What color do you like?', choice('好きな 色を 聞くには？', 'What color do you like?', ['What sport do you like?', 'How many colors?', 'How are you?'], '**What** のあとに、聞きたい物の なかまを 入れるよ。')),
                    r => { const [en, , emoji] = r.pick([...FOODS, ...SPORTS]); return listen(`I like ${en}.`, choice('この人が 好きなのは？', emoji, r.shuffle([...FOODS, ...SPORTS].filter(c => c[0] !== en)).slice(0, 3).map(c => c[2]), `**I like ${en}.** と 言っていたね。`)); },
                ],
            },
            {
                id: 'upper', emoji: '🔠', title: 'ALPHABET（大文字）', goal: 'A から Z まで', foe: '🔠 エービーシーサー',
                lesson: [
                    { text: 'アルファベットは **26文字**。これは 大文字だよ。声に出して 言ってみよう。', say: ['A, B, C, D, E, F, G', 'H, I, J, K, L, M, N', 'O, P, Q, R, S, T, U', 'V, W, X, Y, Z'], fig: F => F.table([['A', 'B', 'C', 'D', 'E', 'F'], ['G', 'H', 'I', 'J', 'K', 'L'], ['M', 'N', 'O', 'P', 'Q', 'R'], ['S', 'T', 'U', 'V', 'W', 'X'], ['Y', 'Z', '', '', '', '']]) },
                    { text: '形で なかま分けしてみよう。まっすぐな線だけで できている文字は？', test: { yes: 'まっすぐな線だけ', no: '曲がった線がある', items: [['🔤', 'E', true, 'たて1本と 横3本だね'], ['🔤', 'S', false, 'くねくね 曲がっているね'], ['🔤', 'M', true, 'まっすぐな線が 4本'], ['🔤', 'O', false, '丸い形だよ'], ['🔤', 'Z', true, '3本の線だね']] } },
                    { text: '町の中は アルファベットで いっぱい！\n**TV**、**ATM**、**P**（ちゅう車場）、**JR**…', ask: choice('エレベーターなどの「B1」の B は、何の 頭文字？', 'basement（地下）', ['banana（バナナ）', 'blue（青）', 'bus（バス）'], '「F」は floor（階）の 頭文字だよ。さがしてみよう！') },
                ],
                questions: [
                    r => { const i = r.int(0, 24); return say(UPPER[i + 1], choice(`**${UPPER[i]}** の 次の文字は？`, UPPER[i + 1], r.shuffle([...UPPER].filter(c => c !== UPPER[i + 1] && c !== UPPER[i])).slice(0, 3), `${UPPER[i]} → ${UPPER[i + 1]} だよ。`)); },
                    r => { const i = r.int(1, 25); return say(UPPER[i - 1], choice(`**${UPPER[i]}** の 前の文字は？`, UPPER[i - 1], r.shuffle([...UPPER].filter(c => c !== UPPER[i - 1] && c !== UPPER[i])).slice(0, 3), `${UPPER[i - 1]} → ${UPPER[i]} だよ。`)); },
                    r => { const c = r.pick([...UPPER]); return listen(c, choice('きこえた文字は どれ？', c, r.shuffle([...UPPER].filter(x => x !== c)).slice(0, 3), `**${c}** だよ。`)); },
                    r => { const set = r.pick(['BVDP', 'GZJC', 'MNLF', 'AKHI']); const c = r.pick([...set]); return listen(c, choice('音が にている文字に 注意！ きこえたのは？', c, [...set].filter(x => x !== c), `**${c}** だよ。もう一度 きいて、口の形も まねしてみよう。`)); },
                    r => { const i = r.int(0, 22); return order('アルファベットの じゅんに ならべよう。', [...UPPER.slice(i, i + 4)], 'ABCの歌を 歌いながら たしかめよう。'); },
                    choice('アルファベットは ぜんぶで 何文字？', '26文字', ['20文字', '50文字', '46文字'], 'ひらがなは 46文字。英語は たった26文字で、全部の ことばを 書くんだね。'),
                ],
            },
            {
                id: 'shape', emoji: '⭐', title: 'This is for you.', goal: '形を 使って カードを作ろう', foe: '🔷 カドマル',
                lesson: [
                    { text: '形の 名前。', say: SHAPES.map(s => s[0]), fig: F => F.emoji('⭕ 🔺 🟦 ⭐') },
                    { text: '**What do you want?** … 何が ほしい？\n**A star, please.** … 星を ください。\n**Here you are.** … はい、どうぞ。\n**Thank you.** … ありがとう。　**You\'re welcome.** … どういたしまして。', say: ['What do you want?', 'A star, please.', 'Here you are.', 'Thank you.', 'You\'re welcome.'] },
                    { text: 'プレゼントを わたす時は **This is for you.**（これを あなたに）', say: ['This is for you.'], ask: order('カードの材料を もらう会話。じゅんに ならべよう。', ['What do you want?', 'A star, please.', 'Here you are.', 'Thank you.'], '**please** を付けると、ていねいになるよ。') },
                ],
                questions: [
                    ...wordQuestions(SHAPES),
                    say('Here you are.', choice('物を わたす時に 言うのは？', 'Here you are.', ['How are you?', 'Goodbye.', 'I like you.'], '「はい、どうぞ」だね。')),
                    say('You\'re welcome.', choice('**Thank you.** と言われたら？', 'You\'re welcome.', ['Hello.', 'A star, please.', 'I\'m sad.'], '「どういたしまして」だよ。')),
                    say('Two hearts, please.', choice('ハートが 2つ ほしい。何と言う？', 'Two hearts, please.', ['Two hearts, goodbye.', 'I\'m two hearts.', 'How many hearts?'], '数 + 形 + **please** だね。')),
                    say('This is for you.', choice('プレゼントを わたす時に 合うのは？', 'This is for you.', ['What do you want?', 'See you.', 'No, I don\'t.'], '「これを あなたに」という 意味だよ。')),
                ],
            },
            {
                id: 'what', emoji: '❓', title: 'What\'s this?', goal: 'これは なあに？', foe: '🦉 ナゾフクロウ',
                lesson: [
                    { text: '動物の 名前。', say: ANIMALS.map(a => a[0]), fig: F => F.emoji('🐘 🐯 🦉 🐰') },
                    { text: '**What\'s this?** … これは 何？\n**It\'s an owl.** … ふくろうだよ。\n**Hint, please.** … ヒントを ください。', say: ['What\'s this?', 'It\'s an owl.', 'Hint, please.'], ask: say('It\'s a panda.', choice('🐼 **What\'s this?**', 'It\'s a panda.', ['I\'m a panda.', 'I like panda.'], '**It\'s** は「それは 〜です」だよ。')) },
                    { text: '**a** と **an**: 名前が ア・イ・ウ・エ・オのような音で 始まる時は **an** を使う。\n**a** dog、**an** elephant、**an** apple', say: ['a dog', 'an elephant', 'an apple'], ask: choice('（　　）**owl** に 入るのは？', 'an', ['a'], 'owl は「ア」のような音で 始まるから **an** だよ。') },
                ],
                questions: [
                    ...wordQuestions(ANIMALS),
                    say('elephant', choice('3つのヒント！\n**It\'s big.**（大きい）\n**It\'s an animal.**（動物）\n**Long nose.**（長い鼻）', 'elephant', ['rabbit', 'owl', 'cat'], '🐘 鼻の長い 動物は ぞう だね。')),
                    say('rabbit', choice('3つのヒント！\n**It\'s small.**（小さい）\n**It\'s white.**（白い）\n**Long ears.**（長い耳）', 'rabbit', ['tiger', 'elephant', 'snake'], '🐰 耳の長い うさぎ だね。')),
                    say('What\'s this?', choice('「これは 何ですか？」は？', 'What\'s this?', ['How are you?', 'How many?', 'Who are you?'], '**What** は「何」だよ。')),
                    say('Hint, please.', choice('クイズの ヒントが ほしい時は？', 'Hint, please.', ['Goodbye, please.', 'I\'m hint.', 'See you, hint.'], '**please** は、お願いの ことばだね。')),
                ],
            },
            {
                id: 'who', emoji: '🙈', title: 'Who are you?', goal: 'きみは だれ？', foe: '🙈 カクレンボー',
                lesson: [
                    { text: '体の 部分の 名前。自分の体を さわりながら 言ってみよう。', say: ['head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'] },
                    { text: 'かくれんぼで 使える会話。\n**Who are you?** … あなたは だれ？\n**Are you a dog?** … あなたは 犬？\n**Yes, I am.** … はい。　**No, I\'m not.** … いいえ。', say: ['Who are you?', 'Are you a dog?', 'Yes, I am.', 'No, I\'m not.', 'I\'m a cat.'] },
                    { text: '草むらから、長い耳が 見えている。\n🌿👂👂🌿 **Who are you?**', ask: say('Are you a rabbit?', choice('何と 聞けば いい？', 'Are you a rabbit?', ['Are you a snake?', 'How many rabbits?', 'I\'m a rabbit.'], '長い耳なら、うさぎかも しれないね。')) },
                ],
                questions: [
                    ...wordQuestions(BODY),
                    r => { const [en, ja, emoji] = r.pick(ANIMALS); return listen(`I'm a${/^[aeiou]/.test(en) ? 'n' : ''} ${en}.`, choice('かくれているのは だれ？', emoji, r.shuffle(ANIMALS.filter(a => a[0] !== en)).slice(0, 3).map(a => a[2]), `**${en}** … ${ja} だったね。`)); },
                    say('No, I\'m not.', choice('🐱 に **Are you a dog?** と聞いた。答えは？', 'No, I\'m not.', ['Yes, I am.', 'Yes, I do.', 'I\'m fine.'], 'ねこだから「ちがうよ」。そのあと **I\'m a cat.** と 言うよ。')),
                    say('Who are you?', choice('「あなたは だれ？」は？', 'Who are you?', ['What\'s this?', 'How are you?', 'Do you like you?'], '**Who** は「だれ」だよ。')),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
