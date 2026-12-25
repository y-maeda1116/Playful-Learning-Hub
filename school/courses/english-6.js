/** 小学6年 英語（学習指導要領の第6学年「外国語」の内容に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, order, withPassage, say, listen, wordQuestions } = Kit;

    const COUNTRIES = [['France', 'フランス', '🇫🇷', 'see the Eiffel Tower', 'エッフェル塔を見る'], ['Italy', 'イタリア', '🇮🇹', 'eat pizza', 'ピザを食べる'], ['Egypt', 'エジプト', '🇪🇬', 'see the pyramids', 'ピラミッドを見る'], ['Australia', 'オーストラリア', '🇦🇺', 'see koalas', 'コアラを見る'], ['India', 'インド', '🇮🇳', 'eat curry', 'カレーを食べる'], ['Brazil', 'ブラジル', '🇧🇷', 'watch soccer games', 'サッカーの試合を見る'], ['China', '中国', '🇨🇳', 'see pandas', 'パンダを見る'], ['Canada', 'カナダ', '🇨🇦', 'see Niagara Falls', 'ナイアガラのたきを見る']];
    const PAST = [['went', 'go', '行った', 'I went to the sea.', '海へ行きました。'], ['ate', 'eat', '食べた', 'I ate watermelon.', 'すいかを食べました。'], ['saw', 'see', '見た', 'I saw fireworks.', '花火を見ました。'], ['enjoyed', 'enjoy', '楽しんだ', 'I enjoyed camping.', 'キャンプを楽しみました。'], ['played', 'play', 'した（遊んだ）', 'I played tennis.', 'テニスをしました。'], ['was', 'is', '〜だった', 'It was fun.', '楽しかったです。']];
    const JOBS = [['doctor', '医者', '🧑‍⚕️'], ['teacher', '先生', '🧑‍🏫'], ['baker', 'パン職人', '🥖'], ['vet', 'じゅう{医|い}', '🐶'], ['farmer', '農家の人', '🧑‍🌾'], ['astronaut', '宇宙飛行士', '🧑‍🚀'], ['artist', '芸術家', '🧑‍🎨'], ['firefighter', '消防士', '🧑‍🚒'], ['programmer', 'プログラマー', '🧑‍💻']];
    const TASTE = [['sweet', 'あまい', '🍯'], ['sour', 'すっぱい', '🍋'], ['salty', '塩からい', '🧂'], ['spicy', 'からい', '🌶️'], ['delicious', 'とてもおいしい', '😋']];
    const TOWN = [['library', '図書館', '📚'], ['amusement park', '遊園地', '🎡'], ['zoo', '動物園', '🦁'], ['aquarium', '水族館', '🐠'], ['museum', '博物館・美術館', '🏛️'], ['stadium', 'スタジアム', '🏟️'], ['swimming pool', 'プール', '🏊'], ['shopping mall', 'ショッピングモール', '🛍️']];
    const EVENTS = [['sports day', '運動会', '🏃'], ['school trip', '修学旅行', '🚌'], ['music festival', '音楽会', '🎵'], ['entrance ceremony', '入学式', '🌸'], ['graduation ceremony', '卒業式', '🎓'], ['swimming meet', '水泳大会', '🏊'], ['drama festival', '学芸会', '🎭']];
    const CLUBS = [['brass band', 'すいそう{楽|がく}部', '🎺'], ['tennis team', 'テニス部', '🎾'], ['science club', '科学部', '🔬'], ['art club', '美術部', '🎨'], ['track and field team', '陸上部', '🏃'], ['basketball team', 'バスケットボール部', '🏀']];
    const others = (r, list, item, index, count = 3) => r.shuffle(list.filter(x => x !== item)).slice(0, count).map(x => x[index]);

    const LETTER = 'Hello. My name is Yuki.\nI\'m from Japan.\nI like music. I can play the piano.\nI went to Hokkaido this summer.\nI ate ice cream. It was delicious.\nI want to be a music teacher.\nThank you.';
    const TOWN_TEXT = 'This is my town.\nWe have a big park. I like the park.\nWe have a library, too.\nWe don\'t have a zoo.\nI want a zoo.\nI like animals.';

    const course = {
        id: 'english-6',
        boss: '👑 キング・オブ・イングリッシュ',
        games: [{ href: 'ages-11-12.html', label: '🎮 11〜12歳の ゲーム' }],
        units: [
            {
                id: 'intro', emoji: '🙋', title: 'I\'m from Japan.', goal: '自分のことを 伝えよう', foe: '🙋 アイアムロボ',
                lesson: [
                    { text: '自己紹介を くわしくしよう。\n**I\'m from Japan.** … 日本の出身です。\n**I\'m good at drawing.** … 絵をかくのが得意です。\n**My treasure is this watch.** … 宝物は この時計です。', say: ['I\'m from Japan.', 'I\'m good at drawing.', 'My treasure is this watch.'] },
                    { text: '**Where are you from?** … どこの出身ですか。\n**I\'m from Kenya.** … ケニアです。', say: ['Where are you from?', 'I\'m from Kenya.'], ask: say('Where are you from?', choice('出身を 聞くには？', 'Where are you from?', ['How are you?', 'When are you from?', 'What do you want?'], '**from** は「〜から・〜出身の」だよ。')) },
                    { text: '**Are you 〜?** には **am**、**Do you 〜?** には **do**、**Can you 〜?** には **can** で答える。', fig: F => F.table([['質問', 'はい', 'いいえ'], ['Are you ...?', 'Yes, I am.', 'No, I\'m not.'], ['Do you ...?', 'Yes, I do.', 'No, I don\'t.'], ['Can you ...?', 'Yes, I can.', 'No, I can\'t.']]) },
                ],
                questions: [
                    ...Array.from({ length: 2 }, () => r => {
                        const list = [['Are you a sixth grader?', 'Yes, I am.', '**Are** には **am**'], ['Do you like science?', 'Yes, I do.', '**Do** には **do**'], ['Can you ride a unicycle?', 'Yes, I can.', '**Can** には **can**']];
                        const w = r.pick(list);
                        return say(w[0], choice(`**${w[0]}** 「はい」の答えは？`, w[1], list.filter(x => x !== w).map(x => x[1]), `${w[2]} で答えるよ。`));
                    }),
                    r => { const c = r.pick(COUNTRIES); return listen(`I'm from ${c[0]}.`, choice('どこの出身？', `${c[2]} ${c[1]}`, r.shuffle(COUNTRIES.filter(x => x !== c)).slice(0, 3).map(x => `${x[2]} ${x[1]}`), `**${c[0]}** = ${c[1]}`)); },
                    say('I\'m good at cooking.', choice('「料理が 得意です。」は？', 'I\'m good at cooking.', ['I\'m cooking.', 'I\'m a good cooking.', 'I don\'t cook.'], '**good at** の後ろは、-ing の形になるよ。')),
                    choice('**treasure** の意味は？', '宝物', ['時間', '教科書', '友だち'], '**My treasure is 〜.** で 紹介できるね。'),
                    ...withPassage(LETTER, [
                        choice('ゆきさんが できることは？', 'ピアノをひくこと', ['ギターをひくこと', '泳ぐこと', '料理をすること'], '**I can play the piano.** と あるね。'),
                        choice('ゆきさんが なりたいのは？', '音楽の先生', ['ピアノを作る人', 'アイスクリーム屋', '医者'], '**I want to be a music teacher.** だね。'),
                        choice('夏に 行った所は？', '北海道', ['沖縄', '東京', '外国'], '**I went to Hokkaido this summer.** と 書いてあるよ。'),
                    ]),
                ],
            },
            {
                id: 'japan', emoji: '🏯', title: 'Welcome to Japan!', goal: '日本の文化を しょうかい', foe: '🏯 オモテナシン',
                lesson: [
                    { text: '**Welcome to Japan!** … 日本へ ようこそ！\n**We have snow festivals in winter.** … 冬には 雪まつりがあります。\n**You can enjoy hanami in spring.** … 春には 花見を楽しめます。', say: ['Welcome to Japan!', 'We have snow festivals in winter.', 'You can enjoy hanami in spring.'], ask: say('We have fireworks in summer.', choice('「夏には 花火があります。」は？', 'We have fireworks in summer.', ['We are fireworks in summer.', 'We have fireworks in winter.', 'I like summer.'], '**We have 〜.** で「（わたしたちの国・町には）〜があります」だよ。')) },
                    { text: '味を伝えよう', say: TASTE.map(t => `It's ${t[0]}.`), fig: F => F.table(TASTE.map(t => [`${t[2]} ${t[0]}`, t[1]])) },
                    { text: '季節の名前\n**spring** 春　**summer** 夏　**fall** 秋　**winter** 冬\n秋は、イギリスなどでは **autumn** と言うよ。', say: ['spring', 'summer', 'fall', 'winter'], ask: choice('日本のことばが、そのまま 英語になっているのは？', 'sushi', ['pizza', 'hot dog', 'pancake'], 'tofu、kimono、manga、emoji なども 英語の辞書にのっているよ！') },
                ],
                questions: [
                    ...wordQuestions(TASTE),
                    r => { const list = [['spring', '春'], ['summer', '夏'], ['fall', '秋'], ['winter', '冬']]; const w = r.pick(list); return listen(`We have a festival in ${w[0]}.`, choice('祭りが あるのは いつ？', w[1], list.filter(x => x !== w).map(x => x[1]), `**${w[0]}** = ${w[1]}`)); },
                    say('You can eat sushi.', choice('「すしを 食べられますよ。」は？', 'You can eat sushi.', ['You are sushi.', 'I can\'t eat sushi.', 'Do you like sushi?'], '**You can 〜.** は、相手に「〜できますよ」と すすめる言い方。')),
                    say('Welcome to our school.', choice('「わたしたちの学校へ ようこそ。」は？', 'Welcome to our school.', ['Go to our school.', 'Welcome from our school.', 'This is your school.'], '**our** は「わたしたちの」だよ。')),
                    choice('**It\'s a traditional Japanese toy.** の traditional は？', '伝統的な', ['新しい', '高い', '大きな'], 'けん玉や こまのことを 説明できるね。'),
                ],
            },
            {
                id: 'summer', emoji: '🌻', title: 'I went to the sea.', goal: '過去のことを 話そう', foe: '🌻 カコカコマシン',
                lesson: [
                    { text: '終わったことを話すときは、動きのことばが **変身** する。', say: PAST.map(p => p[3]), fig: F => F.table([['今', '過去', '意味'], ...PAST.map(p => [p[1], p[0], p[2]])]) },
                    { text: '**I went to the sea.** … 海へ行きました。\n**I enjoyed swimming.** … 泳ぐのを楽しみました。\n**It was fun.** … 楽しかったです。\n「行った所 → したこと → 感想」の順で 話そう。', say: ['I went to the sea.', 'I enjoyed swimming.', 'It was fun.'], ask: say('I went to the zoo.', choice('「動物園へ 行きました。」は？', 'I went to the zoo.', ['I go to the zoo.', 'I want a zoo.', 'I can go to the zoo.'], '**go** の過去は **went** だね。')) },
                    { ask: order('夏休みの話を、伝わりやすい順に ならべよう。', ['I went to my grandfather\'s house.', 'I ate watermelon.', 'It was sweet and delicious.', 'I had a good time.'], '行った所 → したこと → 感想 → まとめ。**I had a good time.** は「楽しくすごしました」。') },
                ],
                questions: [
                    ...Array.from({ length: 3 }, () => r => { const p = r.pick(PAST); return say(p[3], choice(`「${p[4]}」は？\n${p[3].replace(` ${p[0]} `, ' （\u3000\u3000） ')}`, p[0], [p[1], ...others(r, PAST, p, 0, 2)], `**${p[1]}** の過去は **${p[0]}**。${p[4]}`)); }),
                    ...Array.from({ length: 2 }, () => r => { const p = r.pick(PAST); return listen(p[3], choice('何と言った？', p[4], others(r, PAST, p, 4), `**${p[3]}** … ${p[4]}`)); }),
                    r => { const p = r.pick(PAST.slice(0, 5)); return choice(`**${p[1]}** の 過去の形は？`, p[0], others(r, PAST, p, 0), `**${p[1]}** → **${p[0]}**（${p[2]}）`); },
                    say('How was your summer vacation?', choice('「夏休みは どうでしたか。」は？', 'How was your summer vacation?', ['How is the weather?', 'When is summer?', 'What is a vacation?'], '答えは **It was great!** などだね。')),
                    choice('**It was exciting.** の気持ちは？', 'わくわくした', ['たいくつだった', 'こわかった', 'ねむかった'], '**fun**（楽しい）、**beautiful**（美しい）、**great**（すばらしい）も 使ってみよう。'),
                ],
            },
            {
                id: 'town', emoji: '🏙️', title: 'We have a library.', goal: '自分たちの町', foe: '🏙️ マチノヌシ',
                lesson: [
                    { text: '町の施設', say: TOWN.map(t => t[0]), fig: F => F.table(TOWN.map(t => [`${t[2]} ${t[0]}`, t[1]])) },
                    { text: '**We have a library.** … 図書館があります。\n**We don\'t have a zoo.** … 動物園はありません。\n**I want an aquarium in our town.** … 町に 水族館がほしいです。', say: ['We have a library.', 'We don\'t have a zoo.', 'I want an aquarium in our town.'], ask: say('We don\'t have a stadium.', choice('「スタジアムは ありません。」は？', 'We don\'t have a stadium.', ['We have a stadium.', 'I don\'t like a stadium.', 'We can\'t a stadium.'], '「ない」は **don\'t have** だね。')) },
                    { text: '**a** と **an** のちがい\n「ア・イ・ウ・エ・オ」に近い音で始まることばの前では **an** になるよ。\na zoo / **an** aquarium / a park / **an** amusement park', ask: choice('（\u3000） apple に入るのは？', 'an', ['a', 'the a', 'on'], 'apple は「ア」に近い音で 始まるね。') },
                ],
                questions: [
                    ...wordQuestions(TOWN),
                    r => { const t = r.pick(TOWN); const has = r.int(0, 1) === 1; const an = /^[aeiou]/.test(t[0]) ? 'an' : 'a'; return listen(`We ${has ? 'have' : 'don\'t have'} ${an} ${t[0]}.`, choice(`${t[2]} ${t[1]}は ある？`, has ? 'ある' : 'ない', [has ? 'ない' : 'ある'], has ? '**have** … ある、だね。' : '**don\'t have** … ない、だね。')); },
                    r => { const [an, word] = r.pick([['an', 'egg'], ['an', 'orange'], ['an', 'elephant'], ['a', 'dog'], ['a', 'banana'], ['a', 'museum']]); return choice(`（\u3000） ${word} に入るのは？`, an, [an === 'a' ? 'an' : 'a'], `**${an} ${word}** だよ。最初の音に 注目しよう。`); },
                    ...withPassage(TOWN_TEXT, [
                        choice('この町に あるのは？', '公園と 図書館', ['公園と 動物園', '動物園と 図書館', '水族館だけ'], '**We have 〜.** の文を 見つけよう。'),
                        choice('この人が 町にほしいのは？', '動物園', ['図書館', '公園', 'プール'], '**I want a zoo.** だね。'),
                        choice('動物園が ほしいのは なぜ？', '動物が 好きだから', ['公園が ないから', '本が 好きだから', '町が 大きいから'], '**I like animals.** が 理由だね。'),
                    ]),
                ],
            },
            {
                id: 'travel', emoji: '✈️', title: 'Where do you want to go?', goal: '行きたい国', foe: '✈️ ジェットコンドル',
                lesson: [
                    { text: '国の名前', say: COUNTRIES.map(c => c[0]), fig: F => F.table(COUNTRIES.map(c => [`${c[2]} ${c[0]}`, c[1]])) },
                    { text: '**Where do you want to go?** … どこへ行きたい？\n**I want to go to Italy.** … イタリアへ行きたい。\n**Why?** … なぜ？\n**I want to eat pizza.** … ピザを食べたいから。', say: ['Where do you want to go?', 'I want to go to Italy.', 'Why?', 'I want to eat pizza.'], ask: say('I want to see koalas.', choice('「コアラを 見たいです。」は？', 'I want to see koalas.', ['I want koalas see.', 'I see koalas.', 'I can see to koalas.'], '**want to + 動きのことば** で「〜したい」だよ。')) },
                    { text: '相手を さそう 観光案内\n**Let\'s go to Egypt.** … エジプトへ行こう。\n**You can see the pyramids.** … ピラミッドを見られるよ。\n**It\'s amazing!** … おどろくほど すばらしいよ！', say: ['Let\'s go to Egypt.', 'You can see the pyramids.', 'It\'s amazing!'] },
                ],
                questions: [
                    ...wordQuestions(COUNTRIES),
                    ...Array.from({ length: 2 }, () => r => { const c = r.pick(COUNTRIES); return listen(`I want to go to ${c[0]}. I want to ${c[3]}.`, choice('何を したいと言った？', c[4], others(r, COUNTRIES, c, 4), `**${c[3]}** … ${c[4]}。国は ${c[1]}だね。`)); }),
                    r => { const c = r.pick(COUNTRIES); return choice(`**You can ${c[3]}.** どの国の 案内？`, `${c[2]} ${c[0]}`, r.shuffle(COUNTRIES.filter(x => x !== c)).slice(0, 3).map(x => `${x[2]} ${x[0]}`), `${c[4]}なら、${c[1]}が 有名だね。`); },
                    say('Where do you want to go?', choice('行きたい所を 聞くには？', 'Where do you want to go?', ['Where are you from?', 'What do you want to eat?', 'When do you go?'], '**Where** で始めて、**want to go** と続けるよ。')),
                ],
            },
            {
                id: 'memory', emoji: '📷', title: 'My best memory', goal: '小学校の 思い出', foe: '📷 オモイデカメラ',
                lesson: [
                    { text: '学校の行事', say: EVENTS.map(e => e[0]), fig: F => F.table(EVENTS.map(e => [`${e[2]} ${e[0]}`, e[1]])) },
                    { text: '**What\'s your best memory?** … いちばんの思い出は？\n**My best memory is our school trip.** … 修学旅行です。\n**We went to Kyoto.** … 京都へ行きました。\n**We saw many temples.** … たくさんのお寺を見ました。', say: ['What\'s your best memory?', 'My best memory is our school trip.', 'We went to Kyoto.', 'We saw many temples.'], ask: say('My best memory is our sports day.', choice('いちばんの思い出が 運動会の人は？', 'My best memory is our sports day.', ['My best sport is memory.', 'I want a sports day.', 'My best memory is our school trip.'], '**best** は「いちばんよい」だよ。')) },
                    { text: '音と文字の つながり\n英語の文字には、名前（エイ・ビー・スィー）と、単語の中での **音** がある。\n**b**: /b/ … bag, bed　**s**: /s/ … sun, six　**m**: /m/ … map, milk', say: ['bag, bed', 'sun, six', 'map, milk'], ask: listen('sun', choice('最初の音は どの文字？', 's', ['b', 'm', 't'], '**sun** は s で 始まるね。')) },
                ],
                questions: [
                    ...wordQuestions(EVENTS),
                    ...Array.from({ length: 2 }, () => r => {
                        const list = [['bag', 'b'], ['cat', 'c'], ['dog', 'd'], ['fish', 'f'], ['hat', 'h'], ['map', 'm'], ['pig', 'p'], ['red', 'r'], ['sun', 's'], ['ten', 't']];
                        const w = r.pick(list);
                        return listen(w[0], choice('きこえた単語の 最初の文字は？', w[1], others(r, list, w, 1), `**${w[0]}** だよ。`));
                    }),
                    r => {
                        const [en, ja, wrong] = r.pick([['We enjoyed singing.', '歌うのを 楽しみました。', ['歌を 作りました。', '歌えませんでした。', '走るのを 楽しみました。']], ['We went to Nikko.', '日光へ 行きました。', ['日光へ 行きたいです。', '日光に 住んでいます。', '京都へ 行きました。']], ['It was beautiful.', '美しかったです。', ['こわかったです。', 'おいしかったです。', '美しくありませんでした。']]]);
                        return listen(en, choice('何と言った？', ja, wrong, `**${en}** … ${ja}`));
                    },
                    say('What\'s your best memory?', choice('いちばんの思い出を 聞くには？', 'What\'s your best memory?', ['What\'s your best friend\'s name?', 'Where is your memory?', 'Do you have a memory?'], '卒業の前に、友だちに 聞いてみよう。')),
                ],
            },
            {
                id: 'jobs', emoji: '🚀', title: 'What do you want to be?', goal: '将来の夢', foe: '🚀 ユメクイバク',
                lesson: [
                    { text: '仕事の名前。**teach**（教える）+ **er** で **teacher** のように、「〜する人」は **er** が付くことが多いよ。', say: JOBS.map(j => j[0]), fig: F => F.table(JOBS.map(j => [`${j[2]} ${j[0]}`, j[1]])) },
                    { text: '**What do you want to be?** … 何になりたい？\n**I want to be a vet.** … じゅう{医|い}になりたい。\n**I like animals.** … 動物が好きだから。\n**I want to help animals.** … 動物を助けたい。', say: ['What do you want to be?', 'I want to be a vet.', 'I like animals.', 'I want to help animals.'], ask: say('I want to be an astronaut.', choice('「宇宙飛行士に なりたいです。」は？', 'I want to be an astronaut.', ['I want an astronaut.', 'I am an astronaut.', 'I want to see an astronaut.'], '「〜になりたい」は **want to be 〜**。')) },
                    { text: '友だちの夢を聞いたら、応援しよう！\n**That\'s great!** … すごいね！\n**Good luck!** … がんばって！\n**You can do it!** … きみなら できるよ！', say: ['That\'s great!', 'Good luck!', 'You can do it!'] },
                ],
                questions: [
                    ...wordQuestions(JOBS),
                    ...Array.from({ length: 2 }, () => r => { const list = JOBS.map(j => [...j, /^[aeiou]/.test(j[0]) ? 'an' : 'a']); const j = r.pick(list); return listen(`I want to be ${j[3]} ${j[0]}.`, choice('何に なりたい？', j[1], others(r, list, j, 1), `**${j[0]}** = ${j[1]}`)); }),
                    r => { const [text, job, why] = r.pick([['I like animals. I want to help sick dogs and cats.', 'vet', '病気の犬や ねこを助けたい → じゅう{医|い}'], ['I like stars. I want to go to space.', 'astronaut', '宇宙へ行きたい → 宇宙飛行士'], ['I get up early. I make bread.', 'baker', 'パンを作る → パン職人'], ['I grow rice and vegetables.', 'farmer', '米や野菜を育てる → 農家の人']]); return say(text, choice(`**${text}**\nどの仕事？`, job, r.shuffle(JOBS.map(j => j[0]).filter(x => x !== job)).slice(0, 3), why)); },
                    say('What do you want to be?', choice('将来の夢を 聞くには？', 'What do you want to be?', ['What do you want to eat?', 'Where do you want to go?', 'Who are you?'], '**be** は「〜になる」という意味で 使われているよ。')),
                ],
            },
            {
                id: 'junior', emoji: '🎓', title: 'My junior high school life', goal: '中学校で したいこと', foe: '🎓 ミライゲート',
                lesson: [
                    { text: '中学校の部活動', say: CLUBS.map(c => c[0]), fig: F => F.table(CLUBS.map(c => [`${c[2]} ${c[0]}`, c[1]])) },
                    { text: '**What club do you want to join?** … 何部に入りたい？\n**I want to join the brass band.** … すいそう{楽|がく}部に入りたい。\n**I want to study hard.** … 一生けんめい勉強したい。\n**I want to make many friends.** … 友だちをたくさん作りたい。', say: ['What club do you want to join?', 'I want to join the brass band.', 'I want to study hard.', 'I want to make many friends.'], ask: say('I want to join the art club.', choice('「美術部に 入りたいです。」は？', 'I want to join the art club.', ['I want to draw the club.', 'I join art.', 'I like the art club.'], '**join** は「加わる・入る」だよ。')) },
                    { text: '**これまでの まとめ**\nあなたは もう、こんなことを英語で言えるよ！', fig: F => F.table([['言いたいこと', '英語'], ['〜できる', 'I can ...'], ['〜した', 'I went / ate / saw ...'], ['〜したい', 'I want to ...'], ['〜になりたい', 'I want to be ...'], ['〜がある', 'We have ...']]) },
                ],
                questions: [
                    ...wordQuestions(CLUBS),
                    ...Array.from({ length: 3 }, () => r => {
                        const list = [['I can swim.', '泳げます。'], ['I went swimming.', '泳ぎに 行きました。'], ['I want to swim.', '泳ぎたいです。'], ['I like swimming.', '泳ぐのが 好きです。']];
                        const w = r.pick(list);
                        return listen(w[0], choice('どういう意味？', w[1], list.filter(x => x !== w).map(x => x[1]), `**${w[0]}** … ${w[1]}`));
                    }),
                    order('自分の夢の スピーチを、分かりやすい順に ならべよう。', ['Hello, everyone.', 'I like science.', 'I want to join the science club.', 'I want to be a doctor. Thank you.'], 'あいさつ → 好きなこと → 中学で したいこと → 将来の夢、だね。'),
                    say('I want to study English hard.', choice('**I want to study English hard.** の意味は？', '英語を 一生けんめい勉強したい。', ['英語は むずかしい。', '英語の先生に なりたい。', '英語を 勉強しました。'], '**hard** には「一生けんめいに」という意味があるよ。')),
                ],
            },
        ],
    };
    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
