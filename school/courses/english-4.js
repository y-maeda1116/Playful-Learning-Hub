/** 小学4年 英語（学習指導要領の第4学年「外国語活動」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, order, say, listen, wordQuestions } = Kit;

    const WEATHER = [['sunny', '晴れ', '☀️'], ['cloudy', 'くもり', '☁️'], ['rainy', '雨', '🌧️'], ['snowy', '雪', '⛄'], ['hot', '暑い', '🥵'], ['cold', '寒い', '🥶']];
    const PLAY = [['tag', 'おにごっこ', '🏃'], ['jump rope', 'なわとび', '🤸'], ['cards', 'トランプ', '🃏'], ['dodgeball', 'ドッジボール', '🤾'], ['soccer', 'サッカー', '⚽']];
    const DAYS = [['Sunday', '日曜日'], ['Monday', '月曜日'], ['Tuesday', '火曜日'], ['Wednesday', '水曜日'], ['Thursday', '木曜日'], ['Friday', '金曜日'], ['Saturday', '土曜日']];
    const HOURS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const GOODS = [['pen', 'ペン', '🖊️'], ['pencil', 'えんぴつ', '✏️'], ['ruler', 'じょうぎ', '📏'], ['scissors', 'はさみ', '✂️'], ['notebook', 'ノート', '📓'], ['crayon', 'クレヨン', '🖍️'], ['bag', 'かばん', '🎒'], ['chair', 'いす', '🪑']];
    const FOODS = [['potato', 'じゃがいも', '🥔'], ['carrot', 'にんじん', '🥕'], ['corn', 'とうもろこし', '🌽'], ['tomato', 'トマト', '🍅'], ['onion', 'たまねぎ', '🧅'], ['mushroom', 'きのこ', '🍄'], ['meat', '肉', '🍖'], ['egg', 'たまご', '🥚']];
    const PLACES = [['library', '図書室', '📚'], ['gym', '体育館', '🏀'], ['music room', '音楽室', '🎵'], ['science room', '理科室', '🔬'], ['playground', '運動場', '🛝'], ['restroom', 'トイレ', '🚻'], ['computer room', 'コンピューター室', '💻'], ['cooking room', '調理室', '🍳']];
    const ROUTINE = [['wake up', '目をさます', '🌅'], ['wash my face', '顔をあらう', '🧼'], ['eat breakfast', '朝ごはんを食べる', '🍞'], ['go to school', '学校へ行く', '🏫'], ['do my homework', '宿題をする', '📝'], ['take a bath', 'おふろに入る', '🛀'], ['go to bed', 'ねる', '🛏️']];
    const others = (r, h) => r.shuffle(HOURS.map((_h, i) => i + 1).filter(x => x !== h)).slice(0, 3);
    const LOWER = 'abcdefghijklmnopqrstuvwxyz';
    const WORLD = [['Hello.', '英語', 'アメリカや イギリスなど'], ['ニーハオ', '中国語', '中国'], ['アンニョンハセヨ', '韓国語', '韓国'], ['ボンジュール', 'フランス語', 'フランス'], ['オラ', 'スペイン語', 'スペインや メキシコなど'], ['グーテンターク', 'ドイツ語', 'ドイツ'], ['ナマステ', 'ヒンディー語', 'インド'], ['ジャンボ', 'スワヒリ語', 'ケニアなど']];

    const course = {
        id: 'english-4',
        boss: '🌍 ワールドキャプテン',
        games: [{ href: 'ages-9-10.html', label: '🌍 がいこくごゲーム' }],
        units: [
            {
                id: 'world', emoji: '🌍', title: 'Hello, world!', goal: '世界の あいさつ', foe: '🌍 グローブン',
                lesson: [
                    { text: '時こくに合わせた 英語の あいさつ。\n**Good morning.** … おはよう\n**Good afternoon.** … こんにちは（昼すぎ）\n**Good night.** … おやすみ', say: ['Good morning.', 'Good afternoon.', 'Good night.'] },
                    { text: '世界には 何千もの ことばが あると言われているよ。\n同じ「こんにちは」でも、こんなに ちがう！', fig: F => F.table([['ことば', 'あいさつ'], ['中国語', 'ニーハオ'], ['韓国語', 'アンニョンハセヨ'], ['フランス語', 'ボンジュール'], ['スペイン語', 'オラ'], ['ヒンディー語', 'ナマステ'], ['スワヒリ語', 'ジャンボ']]) },
                    { text: 'あいさつの **しぐさ** も いろいろ。手を合わせる国、ほおを よせる国、あく手をする国…', ask: choice('ちがう国の しぐさを 見た時、大切なのは？', 'ちがいを 知って、大切にする', ['へんだと 笑う', '見ないふりをする', 'やめさせる'], 'それぞれに、相手を 大切にする 気持ちが こもっているよ。') },
                ],
                questions: [
                    r => { const [word, lang, place] = r.pick(WORLD.slice(1)); return choice(`「${word}」は 何語の あいさつ？`, lang, r.shuffle(WORLD.filter(w => w[1] !== lang)).slice(0, 3).map(w => w[1]), `${lang}だよ。${place}で 使われているよ。`); },
                    r => { const [word, lang] = r.pick(WORLD.slice(1)); return choice(`${lang}の「こんにちは」は？`, word, r.shuffle(WORLD.slice(1).filter(w => w[1] !== lang)).slice(0, 3).map(w => w[0]), `「${word}」だね。言ってみよう！`); },
                    listen('Good morning.', choice('いつの あいさつ？', '朝', ['昼すぎ', 'ねる前'], '**morning** は「朝」だよ。')),
                    listen('Good afternoon.', choice('いつの あいさつ？', '昼すぎ', ['朝', 'ねる前'], '**afternoon** は「午後」だよ。')),
                    listen('Good night.', choice('いつの あいさつ？', 'ねる前', ['朝', '昼すぎ'], '**night** は「夜」だよ。')),
                    say('Good morning.', choice('朝 8時に 先生に会った。何と言う？', 'Good morning.', ['Good night.', 'Goodbye.', 'Good afternoon.'], '名前も付けて Good morning, Ms. Sato. のように 言えるよ。')),
                    say('I like dogs.', choice('**I like dogs.** の意味は？', '犬が 好きです。', ['わたしは 犬です。', '犬を ください。', '犬は 何びき？'], '「犬が（全体として）好き」と言う時は、s を付けるよ。')),
                ],
            },
            {
                id: 'play', emoji: '☀️', title: 'Let\'s play cards.', goal: '天気と 遊びの さそい', foe: '⛄ スノーマンモス',
                lesson: [
                    { text: '**How\'s the weather?** … 天気は どう？\n**It\'s sunny.** … 晴れだよ。', say: ['How\'s the weather?', ...WEATHER.map(w => `It's ${w[0]}.`)], fig: F => F.table(WEATHER.map(w => [w[2], w[0], w[1]])) },
                    { text: '**Let\'s play cards.** … トランプを しよう。\n**Yes, let\'s.** … うん、しよう。　**Sorry.** … ごめんね。', say: ['Let\'s play cards.', 'Yes, let\'s.', 'Sorry.'], ask: say('Let\'s play tag.', choice('「おにごっこを しよう。」は？', 'Let\'s play tag.', ['I\'m tag.', 'How\'s the tag?', 'I don\'t like tag.'], '**Let\'s** は「〜しよう」と さそう ことばだよ。')) },
                    { text: '体を 動かすことば。先生ごっこを してみよう！\n**Stand up.**（立って）**Sit down.**（すわって）**Stop.**（止まって）**Jump.**（とんで）**Turn around.**（回って）', say: ['Stand up.', 'Sit down.', 'Stop.', 'Jump.', 'Turn around.'] },
                ],
                questions: [
                    ...wordQuestions(WEATHER), ...wordQuestions(PLAY),
                    say('It\'s rainy.', choice('🌧️ **How\'s the weather?**', 'It\'s rainy.', ['It\'s sunny.', 'I\'m rainy.', 'I like rain.'], '天気を 言う時は **It\'s 〜.** だよ。')),
                    r => { const [en, ja] = r.pick([['Stand up.', '立って'], ['Sit down.', 'すわって'], ['Stop.', '止まって'], ['Jump.', 'とんで'], ['Turn around.', '回って']]); return listen(en, choice('先生は 何と言った？', ja, ['立って', 'すわって', '止まって', 'とんで', '回って'].filter(x => x !== ja).slice(0, 3), `**${en}** … ${ja}、だね。`)); },
                    say('Let\'s play inside.', choice('外は 雨。**inside**（中で）と **outside**（外で）、合うのは？', 'Let\'s play inside.', ['Let\'s play outside.'], '雨の日は、中で トランプも いいね。')),
                ],
            },
            {
                id: 'days', emoji: '📅', title: 'I like Mondays.', goal: '曜日を 言おう', foe: '📅 カレンダーン',
                lesson: [
                    { text: '一週間の 曜日。大文字で 書き始めるよ。', say: DAYS.map(d => d[0]), fig: F => F.table(DAYS.map(d => [d[1], d[0]])) },
                    { text: '**What day is it?** … 何曜日？\n**It\'s Monday.** … 月曜日だよ。\n**Do you like Mondays?** … 月曜日は 好き？', say: ['What day is it?', 'It\'s Monday.', 'Do you like Mondays?'], ask: say('It\'s Friday.', choice('昨日は 木曜日だった。**What day is it?**', 'It\'s Friday.', ['It\'s Thursday.', 'It\'s Saturday.', 'It\'s Wednesday.'], '木曜日の 次の日は 金曜日、**Friday** だね。')) },
                    { text: '曜日の名前には、星や 神様の名前が かくれている。\n**Sunday** は Sun（太陽）、**Monday** は Moon（月）。日本語の「日」「月」と 同じだね！', ask: choice('**Saturday** に かくれている 星は？', 'Saturn（土星）', ['Mars（火星）', 'Jupiter（木星）', 'Sun（太陽）'], '日本語の「土曜日」とも つながっているね。') },
                ],
                questions: [
                    r => { const i = r.int(0, 6); return say(DAYS[i][0], choice(`「${DAYS[i][1]}」は 英語で？`, DAYS[i][0], r.shuffle(DAYS.filter((_d, k) => k !== i)).slice(0, 3).map(d => d[0]), `${DAYS[i][1]} = **${DAYS[i][0]}**`)); },
                    r => { const i = r.int(0, 6); return listen(DAYS[i][0], choice('きこえたのは 何曜日？', DAYS[i][1], r.shuffle(DAYS.filter((_d, k) => k !== i)).slice(0, 3).map(d => d[1]), `**${DAYS[i][0]}** = ${DAYS[i][1]}`)); },
                    r => { const i = r.int(0, 6); return say(DAYS[(i + 1) % 7][0], choice(`**${DAYS[i][0]}** の 次の日は？`, DAYS[(i + 1) % 7][0], [2, 4, 6].map(k => DAYS[(i + k) % 7][0]), `${DAYS[i][1]}の 次は ${DAYS[(i + 1) % 7][1]}だよ。`)); },
                    r => { const i = r.int(0, 6); return choice(`**${DAYS[i][0]}** は 何曜日？`, DAYS[i][1], r.shuffle(DAYS.filter((_d, k) => k !== i)).slice(0, 3).map(d => d[1]), `**${DAYS[i][0]}** = ${DAYS[i][1]}`); },
                    r => { const i = r.int(0, 3); return order('日曜日から土曜日の じゅんで、早い方から ならべよう。', DAYS.slice(i, i + 4).map(d => d[0]), DAYS.slice(i, i + 4).map(d => d[1]).join(' → ')); },
                    say('What day is it?', choice('曜日を 聞くには？', 'What day is it?', ['How are you?', 'What\'s this?', 'How\'s the weather?'], '**day** は「日」や「曜日」のことだよ。')),
                ],
            },
            {
                id: 'time', emoji: '⏰', title: 'What time is it?', goal: '今、何時？', foe: '⏰ チックタックン',
                lesson: [
                    { text: '**What time is it?** … 今、何時？\n**It\'s 8 a.m.** … 午前8時だよ。\n**a.m.** は 午前、**p.m.** は 午後。', say: ['What time is it?', 'It\'s eight a.m.', 'It\'s three p.m.'], fig: F => F.clock(8, 0) },
                    { text: '**It\'s 7:30.**（seven thirty）… 7時30分\n時・分の じゅんに、数を ならべて 言うだけ！', say: ['seven thirty', 'ten fifteen', 'four forty-five'], ask: say('It\'s seven thirty.', choice('この時計は？ **What time is it?**', 'It\'s seven thirty.', ['It\'s six thirty.', 'It\'s seven fifteen.', 'It\'s eight thirty.'], '短いはりが 7と8の間、長いはりが 6。7時30分だね。', F => F.clock(7, 30))) },
                    { text: '**It\'s snack time.** … おやつの時間だよ。\n国が ちがうと、時こくも ちがう。これを **時差** と いうよ。', say: ['It\'s snack time.', 'It\'s homework time.', 'It\'s dream time.'], ask: choice('日本が 昼の時、地球の 反対がわは？', '夜', ['昼', '朝だけ', '時間がない'], '地球が 回っているから、太陽の当たる所が 変わっていくんだ。') },
                ],
                questions: [
                    r => { const h = r.int(1, 12); return listen(`It's ${HOURS[h - 1]}.`, choice('今、何時？', `${h}時`, others(r, h).map(x => `${x}時`), `**${HOURS[h - 1]}** は ${h} だから、${h}時だね。`)); },
                    r => { const h = r.int(1, 12); return say(`It's ${HOURS[h - 1]}.`, choice('**What time is it?**', `It's ${h}.`, others(r, h).map(x => `It's ${x}.`), `短いはりが ${h} を 指しているね。`, F => F.clock(h % 12, 0))); },
                    r => { const h = r.int(1, 11); return listen(`It's ${HOURS[h - 1]} thirty.`, choice('今、何時？', `${h}時30分`, [`${h}時13分`, `${h + 1}時30分`, `${h}時3分`], `**thirty** は 30。${h}時30分だよ。`)); },
                    choice('**p.m.** の 意味は？', '午後', ['午前', '夜中だけ', '分'], '**a.m.** が 午前、**p.m.** が 午後だよ。'),
                    say('It\'s nine p.m.', choice('夜の 9時は？', 'It\'s 9 p.m.', ['It\'s 9 a.m.'], '夜は 午後だから **p.m.** だね。')),
                    r => { const [en, ja] = r.pick([['lunch time', 'お昼ごはんの時間'], ['homework time', '宿題の時間'], ['bath time', 'おふろの時間'], ['snack time', 'おやつの時間']]); return listen(`It's ${en}.`, choice('何の時間？', ja, ['お昼ごはんの時間', '宿題の時間', 'おふろの時間', 'おやつの時間'].filter(x => x !== ja), `**${en}** … ${ja}だね。`)); },
                    say('What time is it?', choice('時こくを 聞くには？', 'What time is it?', ['What day is it?', 'How many?', 'Who are you?'], '**time** は「時間」「時こく」だよ。')),
                ],
            },
            {
                id: 'have', emoji: '✏️', title: 'Do you have a pen?', goal: '持っている？', foe: '✂️ チョキチョキン',
                lesson: [
                    { text: '文ぼう具や 身の回りの物。', say: GOODS.map(g => g[0]), fig: F => F.emoji('✏️ 📏 ✂️ 🎒') },
                    { text: '**Do you have a pen?** … ペンを 持っている？\n**Yes, I do.** / **No, I don\'t.**\n**I have two pens.** … ペンを 2本 持っているよ。', say: ['Do you have a pen?', 'Yes, I do.', 'No, I don\'t.', 'I have two pens.'], ask: say('I have three pencils.', choice('✏️✏️✏️ を 持っている。何と言う？', 'I have three pencils.', ['I like three pencils.', 'I\'m three pencils.', 'I have three pencil.'], '2本以上なら **s** を わすれずに。')) },
                    { text: '**scissors**（はさみ）は、1つでも **s** が付く。刃が 2つ あるからだよ。めがね（glasses）や ズボン（pants）も 同じ！', say: ['scissors', 'glasses', 'pants'], ask: choice('いつも s の付く形で 使うのは？', 'scissors', ['pen', 'ruler', 'bag'], '2つの部分が 組になっている物だね。') },
                ],
                questions: [
                    ...wordQuestions(GOODS),
                    r => { const [en, ja, emoji] = r.pick(GOODS.filter(g => g[0] !== 'scissors')); return listen(`Do you have a ${en}?`, choice('何を 持っているか 聞かれた？', emoji, r.shuffle(GOODS.filter(g => g[0] !== en)).slice(0, 3).map(g => g[2]), `**${en}** … ${ja} だね。`)); },
                    say('No, I don\'t.', choice('**Do you have a ruler?**\nじょうぎは 持っていない。答えは？', 'No, I don\'t.', ['Yes, I do.', 'No, I\'m not.', 'It\'s a ruler.'], '**Do you 〜?** と聞かれたら、**do / don\'t** で 答えるよ。')),
                    r => { const n = r.int(2, 6); return listen(`I have ${HOURS[n - 1]} notebooks.`, choice('ノートを 何さつ 持っている？', `${n}さつ`, r.near(n).map(x => `${x}さつ`), `**${HOURS[n - 1]}** … ${n} だね。`)); },
                ],
            },
            {
                id: 'lower', emoji: '🔡', title: 'Alphabet（小文字）', goal: 'a から z まで', foe: '🔡 コモジン',
                lesson: [
                    { text: '小文字も 26文字。大文字と **形がにている** ものと、**ちがう** ものが あるよ。', fig: F => F.table([['A a', 'B b', 'C c', 'D d', 'E e'], ['F f', 'G g', 'H h', 'I i', 'J j'], ['K k', 'L l', 'M m', 'N n', 'O o'], ['P p', 'Q q', 'R r', 'S s', 'T t'], ['U u', 'V v', 'W w', 'X x', 'Y y'], ['Z z', '', '', '', '']]) },
                    { text: '高さに 注目しよう。\n**高い** 文字: b d f h k l\n**下に出る** 文字: g j p q y\n**ふつう** の文字: a c e m n o …', ask: choice('下に つき出る 文字は？', 'g', ['b', 'm', 'h'], 'g・j・p・q・y の 5つだよ。') },
                    { text: '**b と d** は まちがえやすい！\n**b** は 右に おなか、**d** は 左に おなか。\n「b**e**d」（ベッド）の 形を 思いうかべると、b が 頭がわ、d が 足がわの ついたてに 見えるよ。', ask: choice('**D** の 小文字は？', 'd', ['b', 'p', 'q'], 'おなかが 左にあるのが **d** だよ。') },
                ],
                questions: [
                    r => { const c = r.pick([...LOWER]); return say(c, choice(`**${c.toUpperCase()}** の 小文字は？`, c, r.shuffle([...LOWER].filter(x => x !== c)).slice(0, 3), `${c.toUpperCase()} と ${c} だよ。`)); },
                    r => { const c = r.pick([...LOWER]); return say(c, choice(`**${c}** の 大文字は？`, c.toUpperCase(), r.shuffle([...LOWER].filter(x => x !== c)).slice(0, 3).map(x => x.toUpperCase()), `${c} と ${c.toUpperCase()} だよ。`)); },
                    r => { const c = r.pick(['b', 'd', 'p', 'q']); return say(c, choice(`にている文字に 注意！ **${c.toUpperCase()}** の 小文字は？`, c, ['b', 'd', 'p', 'q'].filter(x => x !== c), `${c.toUpperCase()} の 小文字は ${c}。ぼうの どちらがわに 丸があるかな？`)); },
                    r => { const c = r.pick([...LOWER]); return listen(c, choice('きこえた文字は？', c, r.shuffle([...LOWER].filter(x => x !== c)).slice(0, 3), `**${c}** だよ。`)); },
                    r => { const i = r.int(0, 22); return order('アルファベットの じゅんに ならべよう。', [...LOWER.slice(i, i + 4)], 'ABCの歌で たしかめよう。'); },
                    r => { const [word, ja, emoji] = r.pick([['open', '開いている', '🏪'], ['stop', '止まれ', '🛑'], ['taxi', 'タクシー', '🚕'], ['news', 'ニュース', '📰'], ['juice', 'ジュース', '🧃'], ['bus', 'バス', '🚌']]); const i = r.int(0, word.length - 1); return say(word, choice(`${emoji} ${ja}\n**${word.slice(0, i)}＿${word.slice(i + 1)}** に 入る文字は？`, word[i], r.shuffle([...LOWER].filter(x => x !== word[i])).slice(0, 3), `**${word}** だよ。町で さがしてみよう！`)); },
                ],
            },
            {
                id: 'want', emoji: '🥕', title: 'What do you want?', goal: 'ほしいものを 伝えよう', foe: '🥕 キャロットン',
                lesson: [
                    { text: '食べ物の 名前。', say: FOODS.map(f => f[0]), fig: F => F.emoji('🥔 🥕 🌽 🍅') },
                    { text: 'お店での 会話。\n**What do you want?** … 何が ほしい？\n**I want potatoes, please.** … じゃがいもを ください。\n**How many?** … いくつ？　**Two, please.** … 2つ ください。', say: ['What do you want?', 'I want potatoes, please.', 'How many?', 'Two, please.', 'Here you are.', 'Thank you.'] },
                    { ask: order('買い物の会話を、じゅんに ならべよう。', ['What do you want?', 'I want tomatoes, please.', 'How many?', 'Three, please.', 'Here you are.'], 'さいごに **Thank you.** と 言おうね。') },
                ],
                questions: [
                    ...wordQuestions(FOODS),
                    r => { const [en, ja, emoji] = r.pick(FOODS); const one = ['meat', 'corn'].includes(en) ? en : `${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en}`; return listen(`I want ${one}, please.`, choice('お客さんが ほしいのは？', emoji, r.shuffle(FOODS.filter(f => f[0] !== en)).slice(0, 3).map(f => f[2]), `**${en}** … ${ja} だね。`)); },
                    say('How many?', choice('お店の人が「いくつ？」と 聞くには？', 'How many?', ['How are you?', 'What day?', 'Who?'], '数を 聞いているね。')),
                    say('I want carrots, please.', choice('「にんじんを ください。」は？', 'I want carrots, please.', ['I\'m a carrot.', 'I don\'t like carrots.', 'Do you like carrots?'], '**want** は「ほしい」だよ。')),
                    choice('カレーライスの 材料に ふつう 入れないのは？', 'strawberry', ['potato', 'carrot', 'onion'], 'strawberry は いちご。ほかの3つは カレーの 仲間だね。'),
                ],
            },
            {
                id: 'place', emoji: '🏫', title: 'This is my favorite place.', goal: '学校を 案内しよう', foe: '🧭 マヨイネコ',
                lesson: [
                    { text: '学校の 場所の 名前。', say: PLACES.map(p => p[0]), fig: F => F.table(PLACES.slice(0, 6).map(p => [p[2], p[0], p[1]])) },
                    { text: '道案内の ことば。\n**Go straight.** … まっすぐ 進んで\n**Turn right.** … 右に 曲がって\n**Turn left.** … 左に 曲がって\n**Stop.** … 止まって', say: ['Go straight.', 'Turn right.', 'Turn left.', 'Stop.'], ask: say('Turn right.', choice('➡️ 右に 曲がってほしい。何と言う？', 'Turn right.', ['Turn left.', 'Go straight.', 'Stop.'], 'えんぴつを 持つ手が どちらかで おぼえる人も いるよ。right は 右、left は 左！')) },
                    { text: '**This is my favorite place.** … ここが お気に入りの場所。\n**Why?** … どうして？\n**I like books.** … 本が 好きだから。', say: ['This is my favorite place.', 'Why?', 'I like books.'], ask: say('library', choice('**I like books.** と言う人の お気に入りの場所は？', 'library', ['gym', 'music room', 'restroom'], '本が たくさんあるのは 図書室だね。')) },
                ],
                questions: [
                    ...wordQuestions(PLACES),
                    r => { const [en, ja] = r.pick([['Go straight.', '⬆️ まっすぐ'], ['Turn right.', '➡️ 右へ'], ['Turn left.', '⬅️ 左へ'], ['Stop.', '🛑 止まる']]); return listen(en, choice('どちらへ 行く？', ja, ['⬆️ まっすぐ', '➡️ 右へ', '⬅️ 左へ', '🛑 止まる'].filter(x => x !== ja), `**${en}** だよ。`)); },
                    r => {
                        const turn = r.pick(['right', 'left']);
                        const row = turn === 'right' ? ['📚', '🚶', '🎵'] : ['🎵', '🚶', '📚'];
                        return listen(`Go straight. Turn ${turn}.`, choice('🚶 は 上を 向いて 進む。きいた とおりに 行くと、どちらに 着く？', turn === 'right' ? row[2] : row[0], [turn === 'right' ? row[0] : row[2]], `**${turn}** は ${turn === 'right' ? '右' : '左'} だよ。`, F => F.svg(300, 200, '道の図', F.path('M150 190 L150 70 M60 70 L240 70', { stroke: '#c9d6e2', 'stroke-width': 34 }), F.text(40, 82, row[0], { 'font-size': 40 }), F.text(150, 186, row[1], { 'font-size': 36 }), F.text(260, 82, row[2], { 'font-size': 40 }), F.arrow(150, 140, 150, 96))));
                    },
                    say('Why?', choice('理由を 聞く ことばは？', 'Why?', ['Who?', 'What?', 'How many?'], '**Why** は「なぜ、どうして」だよ。')),
                ],
            },
            {
                id: 'day', emoji: '🌅', title: 'This is my day.', goal: '一日の ことを 話そう', foe: '🌙 ドリームイーター',
                lesson: [
                    { text: '一日に すること。まねして 言ってみよう。', say: ROUTINE.map(x => `I ${x[0]}.`), fig: F => F.table(ROUTINE.map(x => [x[2], x[0]])) },
                    { text: '時こくを 付けるには **at** を 使うよ。\n**I wake up at 6:30.** … 6時30分に 目をさます。', say: ['I wake up at six thirty.', 'I go to bed at nine.'], ask: say('I go to bed at nine.', choice('「9時に ねます。」は？', 'I go to bed at nine.', ['I wake up at nine.', 'I go to bed nine at.', 'I take a bath at nine.'], '**go to bed** … ベッドに 行く、つまり「ねる」だね。')) },
                    { text: '小さな お話を 読んでみよう。\n**I wake up at 6:00.**\n**I eat breakfast at 6:30.**\n**I go to school at 7:45.**', say: ['I wake up at six.', 'I eat breakfast at six thirty.', 'I go to school at seven forty-five.'], ask: choice('この人が 朝ごはんを 食べるのは？', '6時30分', ['6時', '7時45分', '9時'], '**eat breakfast** の 文を さがそう。') },
                ],
                questions: [
                    ...wordQuestions(ROUTINE),
                    order('ふつうの 一日の じゅんに ならべよう。', ['wake up', 'eat breakfast', 'go to school', 'do my homework', 'go to bed'], '目をさます、朝ごはん、学校、宿題、ねる だね。'),
                    r => { const h = r.int(5, 8); return listen(`I wake up at ${HOURS[h - 1]}.`, choice('何時に 起きる？', `${h}時`, others(r, h).map(x => `${x}時`), `**at ${HOURS[h - 1]}** と 言っていたね。`)); },
                    say('at', choice('**I eat lunch （　　） 12:00.** に 入るのは？', 'at', ['a', 'an', 'am'], '時こくの前には **at** を 付けるよ。')),
                    say('I brush my teeth.', choice('🪥 **I brush my （　　）.**', 'teeth', ['face', 'homework', 'bed'], '**brush my teeth** … 歯を みがく。1本なら tooth だよ。')),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
