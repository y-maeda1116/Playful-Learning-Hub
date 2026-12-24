/** 小学5年 英語（学習指導要領の第5学年「外国語」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, order, say, listen, wordQuestions } = Kit;

    const MONTHS = [['January', '1月'], ['February', '2月'], ['March', '3月'], ['April', '4月'], ['May', '5月'], ['June', '6月'], ['July', '7月'], ['August', '8月'], ['September', '9月'], ['October', '10月'], ['November', '11月'], ['December', '12月']];
    const ORDINALS = [['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth'], ['5th', 'fifth'], ['8th', 'eighth'], ['9th', 'ninth'], ['12th', 'twelfth'], ['20th', 'twentieth'], ['21st', 'twenty-first']];
    const SUBJECTS = [['Japanese', '国語', '📖'], ['math', '算数', '🧮'], ['science', '理科', '🔬'], ['social studies', '社会', '🗺️'], ['English', '英語', '🔤'], ['music', '音楽', '🎵'], ['P.E.', '体育', '🏃'], ['arts and crafts', '図工', '🎨'], ['home economics', '家庭科', '🧵']];
    const CAN = [['swim', '泳ぐ', '🏊'], ['cook', '料理する', '🍳'], ['dance', 'おどる', '💃'], ['sing well', '上手に歌う', '🎤'], ['ride a unicycle', '一輪車に乗る', '🎪'], ['play the piano', 'ピアノをひく', '🎹'], ['play soccer', 'サッカーをする', '⚽'], ['run fast', '速く走る', '🏃']];
    const DAILY = [['get up', '起きる', '🌅'], ['brush my teeth', '歯をみがく', '🪥'], ['walk my dog', '犬の散歩をする', '🐕'], ['set the table', '食事の用意をする', '🍽️'], ['wash the dishes', '皿をあらう', '🧼'], ['take out the garbage', 'ごみを出す', '🗑️'], ['clean my room', '部屋をそうじする', '🧹']];
    const HOW_OFTEN = [['always', 'いつも', 100], ['usually', 'たいてい', 80], ['sometimes', 'ときどき', 50], ['never', '決して〜ない', 0]];
    const BUILDINGS = [['station', '駅', '🚉'], ['hospital', '病院', '🏥'], ['post office', '郵便局', '🏤'], ['police station', '警察署', '🚓'], ['park', '公園', '🌳'], ['bookstore', '本屋', '📚'], ['supermarket', 'スーパー', '🛒'], ['school', '学校', '🏫']];
    const MENU = [['hamburger', 'ハンバーガー', '🍔', 300], ['pizza', 'ピザ', '🍕', 450], ['salad', 'サラダ', '🥗', 200], ['curry and rice', 'カレーライス', '🍛', 500], ['ice cream', 'アイスクリーム', '🍨', 150], ['orange juice', 'オレンジジュース', '🧃', 120], ['cake', 'ケーキ', '🍰', 250]];
    const NUMBER = { 100: 'one hundred', 200: 'two hundred', 300: 'three hundred', 400: 'four hundred', 500: 'five hundred', 600: 'six hundred' };
    const PEOPLE = [['brave', '勇気がある', '🦸'], ['kind', '親切な', '🤝'], ['funny', 'おもしろい', '🤡'], ['active', '活発な', '🤸'], ['strong', '強い', '💪'], ['smart', 'かしこい', '🧠'], ['friendly', '親しみやすい', '😊']];
    const others = (r, list, item, index, count = 3) => r.shuffle(list.filter(x => x !== item)).slice(0, count).map(x => x[index]);

    const course = {
        id: 'english-5',
        boss: '🎩 マスター・アルファベット',
        games: [{ href: 'ages-11-12.html', label: '🎮 11〜12歳の ゲーム' }],
        units: [
            {
                id: 'name', emoji: '📛', title: 'How do you spell it?', goal: '自己紹介と つづり', foe: '📛 スペルン',
                lesson: [
                    { text: '**My name is Hana.** … 私の名前は はなです。\n**How do you spell it?** … どうつづりますか。\n**H-A-N-A.** … 1文字ずつ 言うよ。', say: ['My name is Hana.', 'How do you spell it?', 'H, A, N, A. Hana.'] },
                    { text: '好きな物を 聞いてみよう。\n**What color do you like?** … 何色が好き？\n**I like blue.** … 青が好き。\ncolor を sport・food・animal などに変えれば、いろいろ聞ける！', say: ['What color do you like?', 'I like blue.', 'What sport do you like?', 'I like tennis.'], ask: say('What animal do you like?', choice('「何の動物が 好きですか。」は？', 'What animal do you like?', ['Do you have an animal?', 'How many animals?', 'What is this animal?'], '**What + 物の種類** で始めるよ。')) },
                    { text: '英語の文を書くときの 決まり\n① 文の最初は **大文字**\n② 単語と単語の間は、小文字1つ分くらい **あける**\n③ 終わりに **ピリオド（.）** か **はてなマーク（?）**\n④ 人の名前・国・曜日・月の最初と、**I**（私）は いつも大文字', ask: choice('正しく書けているのは？', 'My name is Ken.', ['my name is Ken.', 'My name is ken.', 'MynameisKen.'], '文の最初と、名前の最初が 大文字だね。') },
                ],
                questions: [
                    ...Array.from({ length: 2 }, () => r => {
                        const [name, wrong] = r.pick([['Ken', ['Kan', 'Ben', 'Kem']], ['Emi', ['Ami', 'Eri', 'Emy']], ['Taku', ['Toku', 'Taka', 'Daku']], ['Mika', ['Nika', 'Miki', 'Mike']], ['Sora', ['Sara', 'Zora', 'Soya']]]);
                        return listen([...name.toUpperCase()].join(', '), choice('つづりを聞いて、名前を 選ぼう。', name, wrong, `${[...name.toUpperCase()].join('-')} で **${name}** だね。`));
                    }),
                    r => {
                        const [en, ja, wrong] = r.pick([['I like blue.', '青が好きです。', ['赤が好きです。', '青い物を持っています。', '青は好きではありません。']], ['I like tennis.', 'テニスが好きです。', ['テニスができます。', '野球が好きです。', 'テニスをしましょう。']], ['I like dogs.', '犬が好きです。', ['ねこが好きです。', '犬をかっています。', '犬は好きではありません。']]]);
                        return listen(en, choice('何と言った？', ja, wrong, `**${en}** … ${ja}`));
                    },
                    say('How do you spell your name?', choice('相手の名前の つづりを 知りたい。何と聞く？', 'How do you spell your name?', ['What time is it?', 'How are you?', 'How much is your name?'], '**spell** は「つづる」という意味だよ。')),
                    choice('正しく書けているのは？', 'I like soccer.', ['i like soccer.', 'I likesoccer.', 'I like Soccer'], '「私」の **I** は いつも大文字。最後のピリオドも わすれずに。'),
                    choice('文の終わりに ? を付けるのは？', 'What food do you like', ['I like pizza', 'My name is Mei', 'Nice to meet you'], '質問の文だね。'),
                    say('Nice to meet you, too.', choice('**Nice to meet you.** と言われたら？', 'Nice to meet you, too.', ['Good night.', 'You\'re welcome.', 'I\'m sorry.'], '「こちらこそ、はじめまして」。**too** は「〜も」だね。')),
                ],
            },
            {
                id: 'birthday', emoji: '🎂', title: 'When is your birthday?', goal: '月と 日にち', foe: '🎂 バースデーモン',
                lesson: [
                    { text: '12か月の名前', say: MONTHS.map(m => m[0]), fig: F => F.table(MONTHS.slice(0, 6).map((m, i) => [`${m[1]} **${m[0]}**`, `${MONTHS[i + 6][1]} **${MONTHS[i + 6][0]}**`])) },
                    { text: '日にちは「〜番目」の言い方。\n**1st** first、**2nd** second、**3rd** third は 特別。\nあとは だいたい **th** を付ける。4th fourth、10th tenth。', say: ORDINALS.map(o => o[1]), fig: F => F.table(ORDINALS.slice(0, 5)) },
                    { text: '**When is your birthday?** … 誕生日は いつ？\n**My birthday is May 5th.** … 5月5日です。', say: ['When is your birthday?', 'My birthday is May fifth.'], ask: say('My birthday is July third.', choice('誕生日が 7月3日の人は？', 'My birthday is July 3rd.', ['My birthday is June 3rd.', 'My birthday is July 13th.', 'I like July.'], '7月は **July**、6月は **June**。にているので 注意！')) },
                    { text: '**What do you want for your birthday?** … 誕生日に 何がほしい？\n**I want a new bike.** … 新しい自転車がほしい。\n**This is for you.** … これを あなたに。', say: ['What do you want for your birthday?', 'I want a new bike.', 'This is for you.'] },
                ],
                questions: [
                    ...Array.from({ length: 2 }, () => r => { const m = r.pick(MONTHS); return listen(m[0], choice('きこえたのは 何月？', m[1], others(r, MONTHS, m, 1), `**${m[0]}** = ${m[1]}`)); }),
                    ...Array.from({ length: 2 }, () => r => { const m = r.pick(MONTHS); return say(m[0], choice(`「${m[1]}」は 英語で？`, m[0], others(r, MONTHS, m, 0), `${m[1]} = **${m[0]}**`)); }),
                    r => { const i = r.int(0, 11); const next = MONTHS[(i + 1) % 12]; return say(next[0], choice(`**${MONTHS[i][0]}** の 次の月は？`, next[0], r.shuffle(MONTHS.filter((_m, k) => k !== i && k !== (i + 1) % 12)).slice(0, 3).map(m => m[0]), `${MONTHS[i][1]}の次は ${next[1]}だね。`)); },
                    r => { const o = r.pick(ORDINALS); return listen(o[1], choice('何番目？', o[0], others(r, ORDINALS, o, 0), `**${o[1]}** = ${o[0]}`)); },
                    r => { const i = r.int(0, 8); return order('1年の 早い順に ならべよう。', MONTHS.slice(i, i + 4).map(m => m[0]), MONTHS.slice(i, i + 4).map(m => m[1]).join(' → ')); },
                    say('When is your birthday?', choice('誕生日を 聞くには？', 'When is your birthday?', ['Where is your birthday?', 'What is your name?', 'How is your birthday?'], '**When** は「いつ」。**Where** は「どこ」だよ。')),
                ],
            },
            {
                id: 'subjects', emoji: '🎒', title: 'I have math on Monday.', goal: '時間割を 英語で', foe: '🎒 ジカンワリオン',
                lesson: [
                    { text: '教科の名前', say: SUBJECTS.map(s => s[0]), fig: F => F.table(SUBJECTS.map(s => [`${s[2]} ${s[0]}`, s[1]])) },
                    { text: '**What do you have on Monday?** … 月曜日は 何がある？\n**I have math, music and P.E.** … 算数・音楽・体育があるよ。\n曜日の前には **on** を付けるよ。', say: ['What do you have on Monday?', 'I have math, music and P.E.'], ask: say('I have science on Friday.', choice('「金曜日に 理科があります。」は？', 'I have science on Friday.', ['I like science on Friday.', 'I have science at Friday.', 'I have Friday on science.'], '「〜曜日に」は **on 〜day** だね。')) },
                    { text: '世界の学校は いろいろ。始まる月も、昼休みの長さも、教科も ちがう。\n国語のことを、日本では **Japanese** と言うけれど、オーストラリアの学校なら **English** が「国語」だね。', ask: choice('アメリカの学校が 始まることが多い月は？', '8月から9月', ['4月', '1月', '12月'], '長い夏休みのあとに、新しい学年が 始まることが多いよ。') },
                ],
                questions: [
                    ...wordQuestions(SUBJECTS),
                    r => { const s = r.pick(SUBJECTS); const d = r.pick([['Monday', '月曜日'], ['Tuesday', '火曜日'], ['Wednesday', '水曜日'], ['Thursday', '木曜日'], ['Friday', '金曜日']]); return listen(`I have ${s[0]} on ${d[0]}.`, choice('何曜日に 何がある？', `${d[1]}に ${s[1]}`, [...others(r, SUBJECTS, s, 1, 2).map(x => `${d[1]}に ${x}`), `日曜日に ${s[1]}`], `**${s[0]}** は ${s[1]}、**${d[0]}** は ${d[1]}だよ。`)); },
                    say('What do you have on Tuesday?', choice('「火曜日には 何の授業がありますか。」は？', 'What do you have on Tuesday?', ['What do you like, Tuesday?', 'What day is it?', 'When is Tuesday?'], '**have** は、授業が「ある」のときにも 使うよ。')),
                    choice('**I study math every day.** の every day は？', '毎日', ['毎週', 'ときどき', '昨日'], '**every** は「毎〜」。every week なら 毎週だね。'),
                ],
            },
            {
                id: 'daily', emoji: '⏰', title: 'What time do you get up?', goal: '一日の生活', foe: '⏰ ネボスケドン',
                lesson: [
                    { text: '一日に することの 言い方', say: DAILY.map(d => d[0]), fig: F => F.table(DAILY.map(d => [`${d[2]} ${d[0]}`, d[1]])) },
                    { text: 'どのくらい するか を表すことば', say: HOW_OFTEN.map(h => h[0]), fig: F => F.bars(HOW_OFTEN.map(h => [h[0], h[2]]), { max: 100, step: 20, unit: '%' }), ask: say('I usually get up at six.', choice('**I usually get up at six.** の意味は？', 'たいてい 6時に起きます。', ['いつも 6時にねます。', '6時には 決して起きません。', 'ときどき 7時に起きます。'], '**usually** は「たいてい」、**get up** は「起きる」。')) },
                    { text: '**What time do you get up?** … 何時に起きますか。\n**I get up at 6:30.** … 6時30分に起きます。\n時こくの前は **at** だよ。', say: ['What time do you get up?', 'I get up at six thirty.'], ask: say('I go to bed at nine.', choice('「9時に」は？', 'at 9', ['on 9', 'in 9', 'to 9'], '時こくは **at**、曜日は **on**、月は **in** を使うよ。')) },
                ],
                questions: [
                    ...wordQuestions(DAILY),
                    r => { const h = r.pick(HOW_OFTEN); return say(h[0], choice(`「${h[1]}」は どれ？`, h[0], others(r, HOW_OFTEN, h, 0), `**${h[0]}** = ${h[1]}`)); },
                    r => { const d = r.pick(DAILY); const h = r.pick(HOW_OFTEN.slice(0, 3)); return listen(`I ${h[0]} ${d[0]}.`, choice('どのくらい すると言った？', h[1], HOW_OFTEN.filter(x => x !== h).map(x => x[1]), `**${h[0]}** は「${h[1]}」。${d[0]} は「${d[1]}」だよ。`)); },
                    order('する回数が 多い順に ならべよう。', ['always', 'usually', 'sometimes', 'never'], 'いつも → たいてい → ときどき → 決してしない、だね。'),
                    say('What time do you go to bed?', choice('「何時に ねますか。」は？', 'What time do you go to bed?', ['What time do you get up?', 'What do you want?', 'Where is your bed?'], '**go to bed** で「ねる」だよ。')),
                ],
            },
            {
                id: 'can', emoji: '🤸', title: 'Can you swim?', goal: 'できること・できないこと', foe: '🤸 デキルンバ',
                lesson: [
                    { text: '**I can swim.** … 泳げます。\n**I can\'t swim.** … 泳げません。\n**can** の後ろに、動きを表すことばを 置くだけ！', say: ['I can swim.', 'I can\'t cook.', ...CAN.map(c => c[0])], fig: F => F.table(CAN.map(c => [`${c[2]} ${c[0]}`, c[1]])) },
                    { text: '**Can you play the piano?** … ピアノがひける？\n**Yes, I can.** … はい、ひけます。\n**No, I can\'t.** … いいえ、ひけません。', say: ['Can you play the piano?', 'Yes, I can.', 'No, I can\'t.'], ask: say('Can you dance?', choice('「おどれますか。」は？', 'Can you dance?', ['You can dance.', 'Do you like dance?', 'I can\'t dance.'], '質問のときは **Can** を 前に出すよ。')) },
                    { text: '友だちや家族を 紹介しよう。\n**He** … 彼（男の人）　**She** … 彼女（女の人）\n**She can run fast.** … 彼女は 速く走れます。\n名前だけで **Mio can run fast.** と言っても いいよ。', say: ['He can cook.', 'She can run fast.'], ask: say('He can cook.', choice('お父さんを 紹介。「料理が できます。」は？', 'He can cook.', ['She can cook.', 'I can cook.', 'He can\'t cook.'], '男の人は **He**、女の人は **She**。本人がよんでほしい言い方を 大切にしようね。')) },
                ],
                questions: [
                    ...wordQuestions(CAN),
                    ...Array.from({ length: 2 }, () => r => {
                        const c = r.pick(CAN); const able = r.int(0, 1) === 1;
                        return listen(`I ${able ? 'can' : 'can\'t'} ${c[0]}.`, choice('何と言った？', `${c[1]}ことが ${able ? 'できる' : 'できない'}`, [`${c[1]}ことが ${able ? 'できない' : 'できる'}`, ...others(r, CAN, c, 1, 2).map(x => `${x}ことが ${able ? 'できる' : 'できない'}`)], able ? '**can** は「できる」。軽く短く 聞こえるよ。' : '**can\'t** は「できない」。強く はっきり聞こえるよ。'));
                    }),
                    say('Yes, I can.', choice('**Can you swim?** 泳げるときの答えは？', 'Yes, I can.', ['No, I can\'t.', 'Yes, I do.', 'I\'m fine.'], '**Can** で聞かれたら **can** で答えるよ。')),
                    say('She can sing well.', choice('「彼女は 上手に歌えます。」は？', 'She can sing well.', ['He can sing well.', 'She can\'t sing.', 'I sing well.'], '**well** は「上手に」だね。')),
                ],
            },
            {
                id: 'where', emoji: '🗺️', title: 'Where is the station?', goal: '道案内を しよう', foe: '🗺️ マヨイミチ',
                lesson: [
                    { text: '町にあるもの', say: BUILDINGS.map(b => b[0]), fig: F => F.table(BUILDINGS.map(b => [`${b[2]} ${b[0]}`, b[1]])) },
                    { text: '場所を表すことば\n**in** … 中に　**on** … 上に（ふれて）　**under** … 下に　**by** … そばに', say: ['in the box', 'on the desk', 'under the chair', 'by the window'], ask: say('It\'s under the desk.', choice('ボールが 机の下にある。', 'It\'s under the desk.', ['It\'s on the desk.', 'It\'s in the desk.', 'It\'s by the desk.'], '**under** は「〜の下に」だね。', F => F.svg(260, 150, '机の下にボールがある', F.rect(40, 40, 180, 14, { fill: '#c9a36a' }), F.rect(52, 54, 10, 84, { fill: '#c9a36a' }), F.rect(198, 54, 10, 84, { fill: '#c9a36a' }), F.circle(130, 120, 18, { fill: '#e07a5f' })))) },
                    { text: '道案内の 表現\n**Go straight.** … まっすぐ行って\n**Turn right at the corner.** … {角|かど}を 右に曲がって\n**Turn left.** … 左に曲がって\n**You can see it on your right.** … 右に見えますよ', say: ['Go straight.', 'Turn right at the corner.', 'Turn left.', 'You can see it on your right.'], ask: say('Turn left.', choice('「左に 曲がってください。」は？', 'Turn left.', ['Turn right.', 'Go straight.', 'Stop.'], '**left** が左、**right** が右だよ。')) },
                ],
                questions: [
                    ...wordQuestions(BUILDINGS),
                    ...Array.from({ length: 2 }, () => r => {
                        const list = [['Go straight.', 'まっすぐ行く', '⬆️'], ['Turn right.', '右に曲がる', '➡️'], ['Turn left.', '左に曲がる', '⬅️'], ['Stop.', '止まる', '🛑']];
                        const w = r.pick(list);
                        return listen(w[0], choice('どう行く？', `${w[2]} ${w[1]}`, list.filter(x => x !== w).map(x => `${x[2]} ${x[1]}`), `**${w[0]}** … ${w[1]}`));
                    }),
                    r => {
                        const list = [['in', '中に'], ['on', '上に'], ['under', '下に'], ['by', 'そばに']];
                        const w = r.pick(list);
                        return listen(`It's ${w[0]} the box.`, choice('箱の どこにある？', `箱の ${w[1]}`, list.filter(x => x !== w).map(x => `箱の ${x[1]}`), `**${w[0]}** は「〜の${w[1]}」だよ。`));
                    },
                    say('Where is the station?', choice('駅の場所を 聞くには？', 'Where is the station?', ['When is the station?', 'What is a station?', 'Who is the station?'], '**Where** は「どこ」。知らない人には、まず **Excuse me.**（すみません）と 声をかけよう。')),
                ],
            },
            {
                id: 'menu', emoji: '🍔', title: 'What would you like?', goal: 'レストランで 注文', foe: '🍔 バーガーキャッスル',
                lesson: [
                    { text: 'レストランで 使う、ていねいな言い方。\n**What would you like?** … 何になさいますか。\n**I\'d like a hamburger.** … ハンバーガーを お願いします。', say: ['What would you like?', 'I\'d like a hamburger.'], ask: say('I\'d like pizza.', choice('**I want pizza.** より ていねいなのは？', 'I\'d like pizza.', ['Give me pizza.', 'I have pizza.', 'I\'m pizza.'], '**I\'d like** は **I would like** を短くした形だよ。')) },
                    { text: '**How much is it?** … いくらですか。\n**It\'s 300 yen.** … 300円です。\n**100 = one hundred**　**250 = two hundred fifty**', say: ['How much is it?', 'It\'s three hundred yen.', 'two hundred fifty'], fig: F => F.table([['メニュー', 'ねだん'], ...MENU.map(m => [`${m[2]} ${m[0]}`, `${m[3]} yen`])]) },
                    { text: '**Here you are.** … はい、どうぞ。\n**Thank you.** … ありがとう。\n日本円は **yen**、アメリカは **dollar**（ドル）。yen は 1円でも100円でも、s を付けないよ。', say: ['Here you are.', 'Thank you.', 'How much is this cake?'], ask: say('How much is this?', choice('ねだんを 聞くには？', 'How much is this?', ['How many is this?', 'What is this?', 'How are you?'], '数は **How many**、ねだんは **How much**。')) },
                ],
                questions: [
                    ...wordQuestions(MENU),
                    r => { const list = [100, 200, 300, 400, 500, 600]; const n = r.pick(list); return listen(`It's ${NUMBER[n]} yen.`, choice('いくら？', `${n}円`, r.shuffle(list.filter(x => x !== n)).slice(0, 3).map(x => `${x}円`), `**${NUMBER[n]}** = ${n}`)); },
                    r => { const [a, b] = r.shuffle(MENU); const sum = a[3] + b[3]; return choice(`メニューを見て。\n**I'd like ${a[0]} and ${b[0]}.** 全部でいくら？`, `${sum}円`, [`${sum + 100}円`, `${sum - 50}円`, `${Math.max(a[3], b[3])}円`], `${a[3]}+${b[3]}=${sum}。${sum}円だね。`, F => F.table(MENU.map(m => [`${m[2]} ${m[0]}`, `${m[3]} yen`]))); },
                    say('What would you like?', choice('店員さんが お客さんに 聞くのは？', 'What would you like?', ['How old are you?', 'What\'s your name?', 'Can you cook?'], 'ていねいに 注文を聞く言い方だよ。')),
                    say('Here you are.', choice('物を わたすとき、何と言う？', 'Here you are.', ['See you.', 'I\'m hungry.', 'Good morning.'], '「はい、どうぞ」だね。')),
                ],
            },
            {
                id: 'hero', emoji: '🦸', title: 'My hero', goal: 'あこがれの人を 紹介', foe: '🦸 ブラックヒーロー',
                lesson: [
                    { text: '人の性格や 様子を表すことば', say: PEOPLE.map(p => p[0]), fig: F => F.table(PEOPLE.map(p => [`${p[2]} ${p[0]}`, p[1]])) },
                    { text: '**Who is your hero?** … あなたの ヒーローは だれ？\n**My hero is my grandmother.** … おばあちゃんです。\n**She is kind.** … 親切です。\n**She is good at cooking.** … 料理が得意です。', say: ['Who is your hero?', 'My hero is my grandmother.', 'She is kind.', 'She is good at cooking.'], ask: say('He is good at singing.', choice('**He is good at singing.** の意味は？', '彼は 歌うのが得意です。', ['彼は 歌うのがきらいです。', '彼は 歌手です。', '彼は 歌っています。'], '**be good at 〜ing** は「〜するのが得意」だよ。')) },
                    { ask: order('ヒーローの紹介を、分かりやすい順に ならべよう。', ['Hello. This is my hero.', 'His name is Ken.', 'He can play the guitar well.', 'He is cool. Thank you.'], 'あいさつ → 名前 → できること → 感想、だね。') },
                ],
                questions: [
                    ...wordQuestions(PEOPLE),
                    say('She is good at swimming.', choice('「彼女は 泳ぐのが得意です。」は？', 'She is good at swimming.', ['She is a swimming.', 'She can\'t swim.', 'He is good at swimming.'], '**good at** は「〜が得意」だったね。')),
                    say('Why?', choice('「なぜ？」と 理由を聞くには？', 'Why?', ['When?', 'Who?', 'Where?'], '答えは **Because 〜.**（なぜなら〜）で 始められるよ。')),
                    r => { const list = [['Who', 'だれ'], ['What', '何'], ['When', 'いつ'], ['Where', 'どこ'], ['Why', 'なぜ'], ['How', 'どう・どうやって']]; const w = r.pick(list); return say(w[0], choice(`**${w[0]}** の意味は？`, w[1], r.shuffle(list.filter(x => x !== w)).slice(0, 3).map(x => x[1]), `**${w[0]}** = ${w[1]}`)); },
                    listen('My hero is my brother.', choice('ヒーローは だれ？', '兄（弟）', ['姉（妹）', '父', '先生'], '**brother** は 兄や弟、**sister** は 姉や妹だよ。')),
                ],
            },
        ],
    };
    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
