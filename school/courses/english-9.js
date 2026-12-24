/** 中学3年 英語（学習指導要領の「外国語」のうち、3年生のころに学ぶ文の形に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, order, withPassage, say, listen } = Kit;

    const BLANK = '（\u3000\u3000）';
    /** 英文の空所に入ることばを選ぶ。items は [空所のある英文, 答え, まちがい, 日本語, ひとこと] */
    const fillIn = items => r => {
        const [text, answer, wrongs, ja, why] = r.pick(items);
        return say(text.replace('_', answer), choice(`「${ja}」\n**${text.replace('_', BLANK)}**`, answer, wrongs, why));
    };
    /** 単語を並べかえて英文にする。items は [英文, 日本語, ひとこと] */
    const arrange = items => r => {
        const [text, ja, why] = r.pick(items);
        return say(text.replace(/\|/g, ' '), order(`「${ja}」\n英語の順に並べよう。`, text.split('|'), why));
    };
    /** 英文を聞いて意味を選ぶ。items は [英文, 日本語] */
    const hear = items => r => {
        const [text, ja] = r.pick(items);
        return listen(text, choice('英語を聞いて、合う意味を選ぼう。', ja, r.shuffle(items.filter(i => i[1] !== ja)).slice(0, 3).map(i => i[1]), `**${text}** … ${ja}`));
    };
    /** 英語で返事をする。items は [問いかけ, 返事, まちがい, ひとこと] */
    const reply = items => r => {
        const [ask, answer, wrongs, why] = r.pick(items);
        return say(ask, choice(`**${ask}**\n合う答えは？`, answer, wrongs, why));
    };
    /** [もとの形, 変えた形, ひとこと] の表から出す。items の wrongs は、まちがえやすい形 */
    const change = (items, ask) => r => {
        const [base, answer, wrongs, why] = r.pick(items);
        return say(answer, choice(ask(base), answer, wrongs, why));
    };

    /** 英語の説明に合う単語を選ぶ。items は [説明, 単語] */
    const pickWord = items => r => {
        const [text, word] = r.pick(items);
        return say(text, choice(`**${text}**\nこの説明に合う単語は？`, word, r.shuffle(items.map(i => i[1]).filter(w => w !== word)).slice(0, 3), `${text} … ${word}`));
    };

    const PARTICIPLE = [
        ['do', 'done', ['did', 'doed', 'doing'], 'do、did、done と変わるよ。'], ['go', 'gone', ['went', 'goed', 'going'], 'go、went、gone と変わるよ。'], ['be', 'been', ['was', 'being', 'beed'], 'be、was / were、been と変わるよ。'], ['see', 'seen', ['saw', 'seed', 'seeing'], 'see、saw、seen と変わるよ。'],
        ['read', 'read', ['readed', 'reading', 'ridden'], 'つづりは同じ。過去形と過去分詞は「レッド」と読むよ。'], ['write', 'written', ['wrote', 'writed', 'writing'], 'write、wrote、written だよ。'], ['eat', 'eaten', ['ate', 'eated', 'eating'], 'eat、ate、eaten だよ。'], ['hear', 'heard', ['heared', 'hearing', 'hear'], 'hear、heard、heard だよ。'],
        ['meet', 'met', ['meeted', 'meeting', 'meeten'], 'meet、met、met だよ。'], ['lose', 'lost', ['losed', 'losing', 'losen'], 'lose、lost、lost だよ。'], ['finish', 'finished', ['finishing', 'finishen', 'finish'], '規則どおりに変わる動詞だよ。'], ['live', 'lived', ['liven', 'living', 'live'], '規則どおりに変わる動詞だよ。'],
    ];

    const MAIL = 'Hi Haruka,\n\nHow have you been? It has been three months since I left Japan. I miss you and our classmates.\nI have something to tell you. My school is looking for a Japanese student who can join our online science class in November. We are going to talk about plastic in the sea. I remembered the poster you made last year. It was really good! So I thought of you first.\nThe class starts at 8 p.m. on Friday here, so it will be Saturday morning in Japan. If you are interested, please let me know by October 10. You don\'t have to speak perfect English. We want to hear your ideas.\n\nI hope you\'ll join us!\nLiam';
    const ESSAY = 'Have you ever talked with someone who can\'t see? I hadn\'t, until last summer.\nI was at the station when I saw a woman with a white cane. She looked worried. I wanted to help her, but I didn\'t know what to say. While I was thinking, a little boy walked up to her and said, "Can I help you?" She smiled and said, "Yes, please. Could you tell me where the elevator is?" The boy took her there.\nI felt ashamed. I was afraid of making a mistake, so I did nothing. The boy only asked a simple question.\nAfter that, I learned how to guide people who can\'t see. The most important thing I learned was this: ask first. Some people need help, and others don\'t. We can\'t know that by just looking.\nIf everyone asked one simple question, our town would be a kinder place.';

    const course = {
        id: 'english-9',
        boss: '🌐 ワールドフェニックス',
        units: [
            {
                id: 'kanryo', emoji: '✅', title: 'I have just finished.', goal: '「もう終わった」を言おう', foe: '✅ カンリョウナイト',
                lesson: [
                    { text: '**現在完了** … **have / has + 過去分詞**\n過去のことが、**今につながっている** ときに使う。\n\nI lost my key.（かぎをなくした。今は、あるかも）\nI **have lost** my key.（なくして、**今もない**）', say: ['I lost my key.', 'I have lost my key.'], ask: choice('**I have lost my key.** から分かるのは？', '今も、かぎがない', ['もう、見つかった', '明日、なくす', 'かぎを買った'], '「今」につながっているのが、現在完了だよ。') },
                    { text: '**完了** … 「〜したところだ」「もう〜した」\n**just** … ちょうど（have の後）\n**already** … もう、すでに（have の後）\nI have **just** finished lunch.\nShe has **already** gone home.', say: ['I have just finished lunch.', 'She has already gone home.'], ask: say('He has just arrived.', choice(`「彼はちょうど着いたところです。」\n**He ${BLANK} just arrived.**`, 'has', ['have', 'is', 'did'], '主語が3人称単数なら has だよ。')) },
                    { text: '**疑問文と否定文の yet**\n疑問文の yet … 「もう」　否定文の yet … 「まだ」\n**Have** you finished your homework **yet**?\n— Yes, I **have**. / No, not **yet**.\nI **haven\'t** eaten breakfast **yet**.', say: ['Have you finished your homework yet?', 'Yes, I have.', 'No, not yet.', 'I haven\'t eaten breakfast yet.'], ask: choice('**I haven\'t read it yet.** の意味は？', 'わたしは、まだそれを読んでいません', ['わたしは、もうそれを読みました', 'わたしは、それを読んだことがあります', 'わたしは、それを読みません'], '否定文の yet は「まだ」だね。') },
                    { text: '**注意！** 現在完了は、yesterday や last week、When 〜? のような、**過去のある時をはっきり示すことば** といっしょに使えない。\n× I have finished it yesterday.\n○ I **finished** it yesterday.', test: { yes: '現在完了で言える', no: '過去形で言う', items: [['🍱', 'just といっしょに', true, 'I have just eaten.'], ['📅', 'yesterday といっしょに', false, 'I ate it yesterday.'], ['✅', 'already といっしょに', true, 'I have already eaten.'], ['🕒', 'an hour ago といっしょに', false, 'I ate it an hour ago.']] } },
                ],
                questions: [
                    ...[0, 1].map(() => change(PARTICIPLE, w => `**${w}** の過去分詞は？`)),
                    fillIn([['I have _ cleaned my room.', 'already', ['yet', 'ago', 'ever'], 'わたしはもう部屋をそうじしました。', 'ふつうの文の「もう」は already だよ。'], ['Has the bus left _?', 'yet', ['just', 'ago', 'already just'], 'バスはもう出ましたか。', '疑問文の「もう」は yet で、文の最後に置くよ。'], ['She has just _ a letter.', 'written', ['wrote', 'write', 'writing'], '彼女はちょうど手紙を書いたところです。', 'has の後は過去分詞だね。'], ['They _ not come back yet.', 'have', ['has', 'do', 'are'], '彼らはまだもどってきていません。', 'They だから have だよ。']]),
                    reply([['Have you finished your homework yet?', 'No, not yet.', ['Yes, I did it yet.', 'No, I don\'t.', 'Yes, I am.'], '「まだです」は not yet だよ。'], ['Has Ken gone home?', 'Yes, he has.', ['Yes, he does.', 'Yes, he have.', 'Yes, he is.'], 'Has 〜? には has で答えるよ。']]),
                    arrange([['I|have|just|heard|the|news.', 'わたしはちょうどその知らせを聞いたところです。', 'just は have と過去分詞の間だよ。'], ['Have|you|washed|the|dishes|yet?', 'もうお皿を洗いましたか。', 'have を主語の前に出すよ。'], ['He|has|not|read|the|book|yet.', '彼はまだその本を読んでいません。', 'not は has の後だね。']]),
                    hear([['I have already done it.', 'わたしはもうそれをしました。'], ['I haven\'t done it yet.', 'わたしはまだそれをしていません。'], ['I will do it tomorrow.', 'わたしは明日それをします。'], ['Have you done it yet?', 'あなたはもうそれをしましたか。']]),
                    choice('正しい文は？', 'I finished my report last night.', ['I have finished my report last night.', 'I have finish my report.', 'I has finished my report.'], 'last night があるから、過去形だね。'),
                    choice('**Spring has come.** の意味に近いのは？', '春が来て、今は春だ', ['春が来るだろう', '去年、春が来た', '春は、もう終わった'], '「来た」結果が、今も続いているんだ。'),
                ],
            },
            {
                id: 'keiken', emoji: '🎡', title: 'Have you ever ...?', goal: '「〜したことがある」', foe: '🎡 ケイケンチョウジャ',
                lesson: [
                    { text: '**経験** … 「〜したことがある」も、現在完了で表す。\nI **have visited** Nara **twice**.（2回行ったことがある）\n\n**once** 1回　**twice** 2回　**three times** 3回\n**before** 以前に　**many times** 何回も', say: ['I have visited Nara twice.', 'I have seen this movie before.'], ask: choice('「2回」を英語で言うと？', 'twice', ['once', 'two time', 'second'], '3回からは 〜 times を使うよ。') },
                    { text: '**ever** … 「今までに」（疑問文で）\n**never** … 「一度も〜ない」\n**Have** you **ever** eaten sushi? — Yes, I have. / No, I **never** have.\nI **have never seen** snow.', say: ['Have you ever eaten sushi?', 'I have never seen snow.'], ask: say('I have never played golf.', choice(`「わたしは一度もゴルフをしたことがありません。」\n**I have ${BLANK} played golf.**`, 'never', ['ever', 'yet', 'don\'t'], 'never だけで、否定の意味になるよ。')) },
                    { text: '**been と gone**\nI **have been to** Kyoto.（行ったことがある。今はここにいる）\nHe **has gone to** Kyoto.（行ってしまった。今はここにいない）', say: ['I have been to Kyoto.', 'He has gone to Kyoto.'], ask: choice('「わたしは沖縄に行ったことがあります。」は？', 'I have been to Okinawa.', ['I have gone to Okinawa.', 'I have went to Okinawa.', 'I am been to Okinawa.'], '経験を表すときは have been to だね。') },
                    { text: '**回数をたずねる**\n**How many times have you** climbed Mt. Fuji?\n— I have climbed it **once**.\n— **Never.** But I want to try!', say: ['How many times have you climbed Mt. Fuji?', 'I have climbed it once.'] },
                ],
                questions: [
                    change(PARTICIPLE, w => `**${w}** の過去分詞は？`),
                    fillIn([['Have you _ ridden a horse?', 'ever', ['never yet', 'ago', 'once ago'], '今までに馬に乗ったことがありますか。', '「今までに」は ever だよ。'], ['I have _ to Hawaii three times.', 'been', ['gone', 'went', 'go'], 'わたしはハワイに3回行ったことがあります。', 'have been to で「行ったことがある」。'], ['She has _ eaten natto.', 'never', ['ever', 'yet', 'not ever yet'], '彼女は一度も納豆を食べたことがありません。', 'never は「一度も〜ない」だね。'], ['I have met him _.', 'before', ['ago', 'yesterday', 'last year'], 'わたしは以前彼に会ったことがあります。', 'ago は現在完了と使えないよ。']]),
                    reply([['Have you ever been to Canada?', 'No, I never have.', ['No, I\'m not.', 'Yes, I did.', 'No, I don\'t.'], 'No, I haven\'t. と答えてもいいよ。'], ['How many times have you seen the movie?', 'Three times.', ['For three hours.', 'At three.', 'Yes, I have.'], '回数を答えるんだね。'], ['Where is Emi?', 'She has gone to the library.', ['She has been to the library twice.', 'She goes ever.', 'Yes, she is.'], '行ってしまって、今ここにいないときは has gone to だよ。']]),
                    arrange([['I|have|never|heard|such|a|story.', 'わたしは一度もそんな話を聞いたことがありません。', 'never は have の後に置くよ。'], ['Have|you|ever|been|to|a|castle?', '今までにお城に行ったことがありますか。', 'Have you ever 〜? で覚えよう。'], ['We|have|met|her|many|times.', 'わたしたちは彼女に何回も会ったことがあります。', '回数は文の最後だね。']]),
                    hear([['I have been to London.', 'わたしはロンドンに行ったことがあります。'], ['He has gone to London.', '彼はロンドンに行ってしまいました。'], ['I have never been to London.', 'わたしは一度もロンドンに行ったことがありません。'], ['I want to go to London.', 'わたしはロンドンに行きたいです。']]),
                    choice('**He has gone to Osaka.** から分かるのは？', '彼は今、ここにいない', ['彼は大阪から帰ってきた', '彼は大阪に行ったことがない', '彼は明日、大阪に行く'], 'gone は「行ってしまった」だね。'),
                    choice('「わたしは一度、富士山に登ったことがあります。」は？', 'I have climbed Mt. Fuji once.', ['I climb Mt. Fuji one time ago.', 'I have climb Mt. Fuji once.', 'I have climbed Mt. Fuji ever.'], '1回は once だよ。'),
                    choice('**Have you ever seen a koala?** の意味は？', '今までにコアラを見たことがありますか', ['いつコアラを見ましたか', 'コアラを見ていますか', 'コアラを見たいですか'], '経験をたずねているね。'),
                ],
            },
            {
                id: 'keizoku', emoji: '⏳', title: 'for ten years / since 2020', goal: '「ずっと〜している」', foe: '⏳ ズットスナドケイ',
                lesson: [
                    { text: '**継続** … 「ずっと〜している」\nI **have lived** here **for** ten years.（10年間ずっと）\nI **have known** him **since** 2020.（2020年からずっと）\n\n**for + 期間**（three days）　**since + 始まりの時**（Monday、I was five）', say: ['I have lived here for ten years.', 'I have known him since 2020.'], test: { yes: 'for を使う', no: 'since を使う', items: [['📆', 'two weeks', true, '期間だから for'], ['🌅', 'this morning', false, '始まりの時だから since'], ['⏱️', 'a long time', true, 'for a long time（長い間）'], ['🎂', 'I was born', false, 'since I was born（生まれてからずっと）']] } },
                    { text: '**How long 〜?** … どのくらい長く\n**How long have you** been in Japan?\n— **For** two months. / **Since** April.\n\nlive、know、want、be などの **状態を表す動詞** は、この形で「ずっと〜」を表すよ。', say: ['How long have you been in Japan?', 'For two months.', 'Since April.'], ask: choice('**How long have you lived here?** の答えは？', 'For five years.', ['Five times.', 'Five years ago.', 'At five.'], '期間を答えるから for だね。') },
                    { text: '**現在完了進行形** … **have / has been + 動詞の ing 形**\n**動作** が、過去から今まで続いているときに使う。\nIt **has been raining** since yesterday.\nI **have been waiting** for an hour!', say: ['It has been raining since yesterday.', 'I have been waiting for an hour!'], ask: say('She has been studying for three hours.', choice(`「彼女は3時間ずっと勉強しています。」\n**She has been ${BLANK} for three hours.**`, 'studying', ['studied', 'study', 'studies'], 'has been の後は、ing 形だよ。')) },
                    { text: '**使い分け**', fig: F => F.table([['', '使う動詞', '例'], ['現在完了', '状態（know、want、be）', 'I have known her for years.'], ['現在完了進行形', '動作（play、run、read）', 'I have been reading since noon.']]), say: ['I have known her for years.', 'I have been reading since noon.'], ask: choice('正しい文は？', 'I have known Tom for a year.', ['I have been knowing Tom for a year.', 'I am knowing Tom for a year.', 'I know Tom since a year.'], 'know は状態を表すから、進行形にしないよ。') },
                ],
                questions: [
                    fillIn([['We have been friends _ 2018.', 'since', ['for', 'from in', 'during'], 'わたしたちは2018年からずっと友だちです。', '始まりの時を示すから since だよ。'], ['He has been sick _ three days.', 'for', ['since', 'from', 'ago'], '彼は3日間ずっと病気です。', '期間だから for だね。'], ['I have _ a camera for a long time.', 'wanted', ['wanting', 'want', 'been wanted'], 'わたしは長い間カメラがほしいと思っています。', 'want は状態だから、過去分詞だけだよ。'], ['She has lived here since she _ six.', 'was', ['is', 'has been', 'were'], '彼女は6才のときからここに住んでいます。', 'since の後の文は、過去形だよ。']]),
                    fillIn([['They have been _ soccer for two hours.', 'playing', ['played', 'play', 'plays'], '彼らは2時間ずっとサッカーをしています。', 'have been + ing 形だね。'], ['It _ been snowing since last night.', 'has', ['have', 'is', 'was'], '昨夜からずっと雪が降っています。', 'It だから has だよ。'], ['How _ have you been waiting?', 'long', ['many', 'much', 'time'], 'どのくらい待っているのですか。', '時間の長さは How long だね。']]),
                    reply([['How long have you studied English?', 'For six years.', ['Six years ago.', 'Six times.', 'At six.'], '期間は for だよ。'], ['How long has she been sleeping?', 'Since ten o\'clock.', ['At ten o\'clock.', 'Ten times.', 'Yes, she has.'], '「10時からずっと」だね。']]),
                    arrange([['I|have|been|reading|this|book|since|noon.', 'わたしは正午からずっとこの本を読んでいます。', 'have been + ing 形だよ。'], ['How|long|have|you|known|each|other?', 'あなたたちはどのくらい知り合いですか。', 'How long の後は、疑問文の形だね。'], ['He|has|been|busy|since|Monday.', '彼は月曜日からずっといそがしいです。', 'is busy の is が been になったよ。']]),
                    hear([['He has been running for an hour.', '彼は1時間ずっと走っています。'], ['He ran for an hour yesterday.', '彼は昨日1時間走りました。'], ['He has never run for an hour.', '彼は1時間走ったことが一度もありません。'], ['He is going to run for an hour.', '彼は1時間走る予定です。']]),
                    choice('**since** の後に来ないのは？', 'three weeks', ['last Friday', '2015', 'I was a child'], 'three weeks は期間だから、for だよ。'),
                    choice('「1時間前に雨が降り始め、今も降っている。」を1文で言うと？', 'It has been raining for an hour.', ['It rained an hour ago.', 'It is raining an hour ago.', 'It has rained since an hour.'], '動作が続いているので、現在完了進行形だね。'),
                    choice('現在完了の「継続」の文は？', 'I have lived in Osaka for ten years.', ['I have been to Osaka twice.', 'I have just arrived in Osaka.', 'I went to Osaka last year.'], 'for ten years が目印だよ。'),
                ],
            },
            {
                id: 'svoc', emoji: '🏷️', title: 'The song makes me happy.', goal: '「AをBにする」「AをBとよぶ」', foe: '🏷️ ナヅケオヤ',
                lesson: [
                    { text: '**call A B** … A を B とよぶ\n**name A B** … A を B と名付ける\nWe **call** the dog **Koro**.\nThey **named** the baby **Hana**.\n\nthe dog = Koro。A と B が **イコール** の関係だよ。', say: ['We call the dog Koro.', 'They named the baby Hana.'], ask: choice('「わたしたちは彼をケンとよびます。」は？', 'We call him Ken.', ['We call Ken him.', 'We call he Ken.', 'We are called Ken him.'], '「人」を先に、「よび名」を後に置くよ。') },
                    { text: '**make A B** … A を B（の状態）にする\nThe news **made** me **sad**.（その知らせは、わたしを悲しませた）\nThis song **makes** me **happy**.\n\nB には、形容詞がよく来るよ。', say: ['The news made me sad.', 'This song makes me happy.'], ask: say('The movie made him famous.', choice(`「その映画は彼を有名にした。」\n**The movie made ${BLANK} famous.**`, 'him', ['he', 'his', 'he is'], '動詞の後だから、「〜を」の形だね。')) },
                    { text: '**keep A B** … A を B のままにしておく\n**leave A B** … A を B のままほうっておく\n**find A B** … A が B だと分かる\nPlease **keep** the room **clean**.\nI **found** the book **interesting**.', say: ['Please keep the room clean.', 'I found the book interesting.'] },
                    { text: '**受け身にすると**\nWe call this flower *sakura*.\n→ This flower **is called** *sakura* in Japanese.\n\n日本のものを紹介するときに、とても便利な形だよ。', say: ['This flower is called sakura in Japanese.'], ask: choice('**What do you call this in English?** の意味は？', 'これを英語で何とよびますか', ['これはいつ英語になりましたか', 'だれが英語でよびましたか', '英語で電話してください'], '分からない物の名前を、たずねることができるね。') },
                ],
                questions: [
                    fillIn([['Music _ me happy.', 'makes', ['is', 'does', 'gives'], '音楽はわたしを幸せにします。', 'make A B で「A を B にする」だよ。'], ['My friends call me _.', 'Yuki', ['to Yuki', 'as is Yuki', 'for Yuki'], '友だちはわたしをユキとよびます。', '間に to などは、いらないよ。'], ['We _ the cat Tama.', 'named', ['said', 'told', 'spoke'], 'わたしたちはそのネコをタマと名付けました。', 'name A B だね。'], ['Please keep the door _.', 'open', ['to open', 'opens', 'openly'], 'ドアを開けたままにしてください。', 'B には形容詞の open が来るよ。']]),
                    arrange([['The|letter|made|her|very|angry.', 'その手紙は彼女をとてもおこらせました。', 'made の後に「人」、「状態」の順だよ。'], ['What|do|you|call|this|animal?', 'この動物を何とよびますか。', 'What を先に出すよ。'], ['We|found|the|question|easy.', 'その問題はかんたんだと分かりました。', 'the question = easy の関係だね。'], ['This|fish|is|called|tai|in|Japanese.', 'この魚は日本語でタイとよばれます。', '受け身の形だよ。']]),
                    arrange([['The|good|news|made|us|happy.', 'そのよい知らせはわたしたちを喜ばせました。', 'us = happy の関係だよ。'], ['Please|call|me|Taka.', 'わたしをタカとよんでください。', '自己紹介で使えるね。']]),
                    hear([['His words made me sad.', '彼のことばはわたしを悲しくさせました。'], ['His words made me happy.', '彼のことばはわたしを喜ばせました。'], ['He made me a cake.', '彼はわたしにケーキを作ってくれました。'], ['He made a sad movie.', '彼は悲しい映画を作りました。']]),
                    choice('**She made me a dress.** と **She made me happy.** のちがいは？', '前は「わたしに服を作った」、後は「わたしを幸せにした」', ['どちらも「作った」', 'どちらも「幸せにした」', '意味は同じ'], 'me = happy は成り立つけど、me = a dress は成り立たないね。'),
                    choice('「その試合は、わたしたちをわくわくさせた。」は？', 'The game made us excited.', ['The game made excited us.', 'The game made we excited.', 'The game was us excited.'], 'make + 人 + 状態の順だよ。'),
                    choice('**The room was left dark.** の意味に近いのは？', '部屋は、暗いままにされていた', ['部屋は、左側が暗かった', '部屋を、出て行った', '部屋は、明るくなった'], 'leave A B の受け身だよ。'),
                    choice('日本の「風呂敷」を紹介する文として正しいのは？', 'This cloth is called furoshiki.', ['This cloth calls furoshiki.', 'This cloth is calling furoshiki.', 'We called furoshiki is this cloth.'], '「よばれている」だから、受け身だね。'),
                ],
            },
            {
                id: 'genkei', emoji: '🤲', title: 'Let me try.', goal: 'let / help / make + 人 + 原形', foe: '🤲 レットミーゴー',
                lesson: [
                    { text: '**let + 人 + 動詞の原形** … 人に〜させてあげる（許す）\n**Let me try.**（わたしにやらせて）\n**Let me introduce** myself.（自己紹介させてください）\nMy parents **let me go** to the concert.', say: ['Let me try.', 'Let me introduce myself.', 'My parents let me go to the concert.'], ask: choice(`「ちょっと考えさせて。」\n**Let me ${BLANK}.**`, 'think', ['to think', 'thinking', 'thought'], 'to は付けずに、原形だよ。') },
                    { text: '**help + 人 + 動詞の原形** … 人が〜するのを手伝う\nI **helped** my father **wash** the car.\n（to を付けて help him **to wash** と言うこともあるよ）', say: ['I helped my father wash the car.'], ask: say('Can you help me carry this box?', choice(`「この箱を運ぶのを手伝ってくれますか。」\n**Can you help ${BLANK} this box?**`, 'me carry', ['me carrying', 'my carry', 'I carry'], 'help + 人 + 原形だね。')) },
                    { text: '**make + 人 + 動詞の原形** … 人に（無理にでも）〜させる\nHe **made** me **laugh**.（笑わせた）\nThe teacher **made** us **run**.（走らせた）\n\n**let** は「させてあげる」、**make** は「させる」。気持ちがちがうね。', say: ['He made me laugh.', 'The teacher made us run.'], test: { yes: '「させてあげる」（let）', no: '「無理にさせる」（make）', items: [['🎮', 'Mom let me play the game.', true, '遊ばせてくれた'], ['🧹', 'Mom made me clean my room.', false, 'そうじをさせられた'], ['📷', 'She let me use her camera.', true, '使わせてくれた'], ['⏰', 'Dad made me get up at five.', false, '起こされた']] } },
                    { text: '**人に「〜してと言う」は、to を使う**\n**want** 人 **to** … 人に〜してほしい\n**ask** 人 **to** … 人に〜するようにたのむ\n**tell** 人 **to** … 人に〜するように言う\nI **want you to** come.\nShe **asked me to** help her.', say: ['I want you to come.', 'She asked me to help her.', 'My mother told me to go to bed.'], ask: choice('**I want you to sing.** で、歌うのはだれ？', 'あなた', ['わたし', '彼女', 'わたしたち'], '「あなたに歌ってほしい」だね。want to sing なら、歌うのはわたし。') },
                ],
                questions: [
                    fillIn([['Let me _ you the way.', 'show', ['to show', 'showing', 'shown'], '道をご案内させてください。', 'let の後は原形だよ。'], ['She helped me _ my homework.', 'finish', ['finished', 'finishing', 'finishes'], '彼女は宿題を終えるのを手伝ってくれました。', 'help + 人 + 原形だね。'], ['The story made us _.', 'cry', ['to cry', 'crying', 'cried'], 'その話はわたしたちを泣かせました。', 'make + 人 + 原形だよ。']]),
                    fillIn([['I want you _ my friend.', 'to be', ['be', 'being', 'are'], 'あなたに友だちになってほしいです。', 'want + 人 + to だよ。'], ['He asked me _ the window.', 'to open', ['open', 'opening', 'opened'], '彼はわたしに窓を開けるようにたのみました。', 'ask + 人 + to だね。'], ['Our teacher told us _ quiet.', 'to be', ['be', 'are', 'been'], '先生はわたしたちに静かにするように言いました。', 'tell + 人 + to だよ。']]),
                    arrange([['Let|me|know|your|new|address.', 'あなたの新しい住所を教えてください。', 'let me know は「知らせて」という決まった言い方だよ。'], ['I|helped|Tom|find|his|bike.', 'わたしはトムが自転車を見つけるのを手伝いました。', 'help + 人 + 原形だね。'], ['I|want|you|to|read|this.', 'あなたにこれを読んでほしいです。', 'want + 人 + to だよ。']]),
                    arrange([['She|told|me|to|wait|here.', '彼女はわたしにここで待つように言いました。', 'tell + 人 + to だよ。'], ['His|joke|made|everyone|laugh.', '彼のじょうだんはみんなを笑わせました。', 'make + 人 + 原形だね。']]),
                    hear([['Let me help you.', 'お手伝いさせてください。'], ['I want you to help me.', 'わたしはあなたに手伝ってほしいです。'], ['I want to help you.', 'わたしはあなたを手伝いたいです。'], ['He helped me.', '彼はわたしを手伝ってくれました。']]),
                    choice('**I want to go.** と **I want you to go.** のちがいは？', '行くのが、前は「わたし」、後は「あなた」', ['どちらも、行くのは「わたし」', 'どちらも、行くのは「あなた」', '意味は同じ'], 'want と to の間の「人」が、することになるよ。'),
                    choice('「父はわたしに車を洗わせた。」（無理に）は？', 'My father made me wash the car.', ['My father let me to wash the car.', 'My father made me to wash the car.', 'My father wanted wash the car.'], 'make の後は、to のない原形だね。'),
                    choice('電話を切る前に「何かあったら知らせてね。」は？', 'Please let me know if you need anything.', ['Please let me to know anything.', 'Please make you know.', 'Please know me.'], 'Let me know. は、メールでもよく使うよ。'),
                ],
            },
            {
                id: 'itfor', emoji: '🧗', title: 'It is ... for me to ...', goal: '「〜することは…だ」', foe: '🧗 イットイズクライマー',
                lesson: [
                    { text: '**It is 〜 (for 人) to …** … （人にとって）…することは〜だ\n**It is** important **to** sleep well.\n**It is** difficult **for me to** get up early.\n\nこの It は、「それ」とは訳さない。本当の主語は **to 以下** だよ。', say: ['It is important to sleep well.', 'It is difficult for me to get up early.'], ask: say('It is fun for us to play soccer.', choice(`「わたしたちにとって、サッカーをすることは楽しい。」\n**It is fun ${BLANK} us to play soccer.**`, 'for', ['to', 'of', 'with'], '「〜にとって」は for だよ。')) },
                    { text: '**疑問詞 + to**\n**how to** … 〜のしかた　**what to** … 何を〜すべきか\n**where to** … どこで〜すべきか　**when to** … いつ〜すべきか\nI know **how to** use this machine.\nI don\'t know **what to** say.', say: ['I know how to use this machine.', 'I don\'t know what to say.', 'Tell me where to go.'], ask: choice('**how to swim** の意味は？', '泳ぎ方', ['どこで泳ぐか', '何を泳ぐか', '泳ぐ理由'], 'how to で「〜のしかた」だね。') },
                    { text: '**too 〜 to …** … 〜すぎて…できない\nI was **too** tired **to** walk.（つかれすぎて、歩けなかった）\n\n**〜 enough to …** … …するのに十分〜\nHe is tall **enough to** reach it.', say: ['I was too tired to walk.', 'He is tall enough to reach it.'], ask: choice('**This tea is too hot to drink.** の意味は？', 'このお茶は熱すぎて飲めない', ['このお茶は熱いから飲もう', 'このお茶は熱くて、おいしい', 'このお茶は、十分に熱くない'], 'not がなくても、「できない」という意味だよ。') },
                    { text: '**so 〜 that …** … とても〜なので…\nI was **so** tired **that** I couldn\'t walk.\n（= I was too tired to walk.）\n\n同じ内容を、2つの言い方で言えるね。', say: ['I was so tired that I couldn\'t walk.'], ask: choice('**The box is so heavy that I can\'t carry it.** と近い意味は？', 'The box is too heavy for me to carry.', ['The box is heavy enough to carry.', 'I can carry the heavy box.', 'The box isn\'t heavy.'], 'for me を入れると、「わたしには」という意味になるよ。') },
                ],
                questions: [
                    fillIn([['It is easy _ him to cook.', 'for', ['of', 'to', 'with'], '彼にとって料理をすることはかんたんです。', 'for + 人 + to だよ。'], ['_ is necessary to drink water.', 'It', ['This', 'That', 'He'], '水を飲むことは必要です。', '文の初めに It を置く形だね。'], ['I don\'t know _ to start.', 'when', ['that', 'who is', 'whose'], 'いつ始めたらよいか分かりません。', '「いつ〜すべきか」は when to だよ。'], ['She is _ young to drive.', 'too', ['so', 'very', 'enough'], '彼女はわかすぎて運転できません。', 'too 〜 to … の形だね。']]),
                    fillIn([['He was _ kind that everyone liked him.', 'so', ['too', 'very', 'enough'], '彼はとても親切だったので、みんなが彼を好きでした。', 'so 〜 that … の形だよ。'], ['She is old _ to vote.', 'enough', ['too', 'so', 'much'], '彼女は投票できる年れいです。', 'enough は形容詞の後だね。'], ['Can you tell me _ to get there?', 'how', ['what', 'who', 'which is'], 'そこへの行き方を教えてくれますか。', '方法は how to だよ。']]),
                    arrange([['It|is|hard|for|me|to|speak|English.', 'わたしにとって英語を話すことはむずかしいです。', 'It is 〜 for 人 to の順だよ。'], ['I|learned|how|to|make|curry.', 'わたしはカレーの作り方を習いました。', 'how to + 原形だね。'], ['It|was|too|dark|to|see|anything.', '暗すぎて何も見えませんでした。', 'too 〜 to だよ。']]),
                    arrange([['Please|tell|me|what|to|do|next.', '次に何をすべきか教えてください。', 'what to do で「何をすべきか」。'], ['It|is|important|to|help|each|other.', '助け合うことは大切です。', 'To help 〜 を後ろに回した形だよ。']]),
                    hear([['I don\'t know where to go.', 'どこへ行ったらよいか分かりません。'], ['I don\'t know what to buy.', '何を買ったらよいか分かりません。'], ['I don\'t know how to go.', '行き方が分かりません。'], ['I don\'t know when to go.', 'いつ行ったらよいか分かりません。']]),
                    choice('**It is dangerous to swim here.** で、本当の主語は？', 'to swim here', ['It', 'dangerous', 'is'], '「ここで泳ぐこと」が危険なんだね。'),
                    choice('「わたしはとてもねむかったので、テレビを見られなかった。」は？', 'I was too sleepy to watch TV.', ['I was sleepy enough to watch TV.', 'I was too sleepy to not watch TV.', 'I was so sleepy to watch TV.'], 'too 〜 to には、not を付けないよ。'),
                    choice('**He is rich enough to buy a ship.** から分かるのは？', '彼は船を買える', ['彼は船を買えない', '彼は船をもう買った', '彼は船が好きだ'], '「船を買うのに十分、お金持ち」だね。'),
                ],
            },
            {
                id: 'kansetsu', emoji: '🕵️', title: 'I know where he lives.', goal: '文の中に、疑問文を入れる', foe: '🕵️ ギモンタンテイ',
                lesson: [
                    { text: '**間接疑問文** … 疑問文が、文の一部になったもの。\nWhere does he live?\n→ I know **where he lives**.\n\n**疑問詞 + 主語 + 動詞**。ふつうの文の順番にもどるよ！', say: ['Where does he live?', 'I know where he lives.'], ask: choice('**What is this?** を、I don\'t know に続けると？', 'I don\'t know what this is.', ['I don\'t know what is this.', 'I don\'t know this is what.', 'I don\'t know is this what.'], 'what の後は、主語、動詞の順だね。') },
                    { text: '**do / does / did は、消える**\nWhen **did** she **come**? → Do you know when she **came**?\nWhat **does** he **want**? → Tell me what he **wants**.\n\n動詞の形が変わるのを、忘れずに。', say: ['Do you know when she came?', 'Tell me what he wants.'], ask: say('I don\'t remember where I put it.', choice(`「どこに置いたか覚えていません。」\n**I don't remember ${BLANK} it.**`, 'where I put', ['where did I put', 'where put I', 'where do I put'], '疑問詞 + 主語 + 動詞だよ。')) },
                    { text: '**疑問詞が主語のとき** は、順番が変わらない。\nWho broke the cup? → I know **who broke** the cup.\n\n**未来や can**\nWhen will he come? → I don\'t know when he **will come**.', say: ['I know who broke the cup.', 'I don\'t know when he will come.'] },
                    { text: '**ていねいにたずねる**\nWhere is the station? より、\n**Could you tell me where the station is?** のほうが、ずっとていねい。\n\n**tell / show / teach 人 + 間接疑問** の形だよ。', say: ['Could you tell me where the station is?'], ask: choice('ていねいに時間をたずねるなら？', 'Could you tell me what time it is?', ['Could you tell me what time is it?', 'What time you tell me?', 'Tell what time.'], 'it is の順になるね。') },
                ],
                questions: [
                    fillIn([['I know what she _.', 'likes', ['does like', 'like', 'do like'], '彼女が何を好きか知っています。', 'does が消えて、動詞に s が付くよ。'], ['Do you know who _ is?', 'he', ['is he', 'him', 'his'], '彼がだれか知っていますか。', 'who he is の順だね。'], ['I don\'t know why he _ angry.', 'was', ['did', 'were', 'be'], '彼がなぜおこっていたか分かりません。', '主語の he の後に、was だよ。'], ['Tell me when the shop _.', 'opens', ['does open', 'open', 'opening'], '店がいつ開くか教えて。', '主語の後に、動詞だね。']]),
                    arrange([['I|know|where|she|is|from.', '彼女がどこの出身か知っています。', 'where + 主語 + 動詞だよ。'], ['Do|you|know|how|old|he|is?', '彼が何才か知っていますか。', 'how old をまとめて置くよ。'], ['I|wonder|what|this|word|means.', 'この単語はどういう意味だろう。', 'I wonder は「〜かなあ」だよ。']]),
                    arrange([['Please|tell|me|when|you|will|leave.', 'いつ出発するのか教えてください。', '主語、will、動詞の順だね。'], ['Nobody|knows|who|made|it.', 'だれがそれを作ったのか、だれも知りません。', 'who が主語だから、順番は変わらないよ。']]),
                    hear([['I know where he is.', '彼がどこにいるか知っています。'], ['I know who he is.', '彼がだれか知っています。'], ['I know when he comes.', '彼がいつ来るか知っています。'], ['I know why he came.', '彼がなぜ来たか知っています。']]),
                    reply([['Do you know where the post office is?', 'Yes. It\'s next to the bank.', ['Yes, I am a post office.', 'No, it isn\'t.', 'At nine o\'clock.'], '場所を教えてあげよう。'], ['Could you tell me what this sign means?', 'It means "No parking."', ['Yes, it is a sign.', 'I can see it.', 'No, I don\'t mean.'], '意味を答えるんだね。']]),
                    choice('**How did she make it?** を、I want to know に続けると？', 'I want to know how she made it.', ['I want to know how did she make it.', 'I want to know how she make it.', 'I want to know she made how it.'], 'did が消えて、made になるよ。'),
                    choice('正しい文は？', 'Do you know what time the game starts?', ['Do you know what time does the game start?', 'Do you know what time starts the game does?', 'Do you know the game starts what time?'], 'what time + 主語 + 動詞だね。'),
                    choice('**I don\'t know if he will come.** の if の意味は？', '〜かどうか', ['もし〜なら', '〜のとき', '〜なので'], 'know や ask の後の if は、「〜かどうか」という意味だよ。'),
                ],
            },
            {
                id: 'bunshi', emoji: '🧩', title: 'the girl playing the piano', goal: '名詞を、後ろから説明する (1)', foe: '🧩 ウシロカラパズル',
                lesson: [
                    { text: '日本語「**ピアノをひいている** 女の子」… 前から説明\n英語 the girl **playing the piano** … **後ろから** 説明！\n\n**名詞 + 動詞の ing 形〜** … 「〜している（名詞）」', say: ['The girl playing the piano is my sister.'], ask: choice('**the boy running in the park** の意味は？', '公園で走っている男の子', ['男の子は公園で走る', '公園まで走りなさい', '男の子の公園'], 'running in the park が、the boy を説明しているよ。') },
                    { text: '**名詞 + 過去分詞〜** … 「〜された（名詞）」\na car **made in Japan**（日本で作られた車）\nthe language **spoken in Brazil**（ブラジルで話されている言語）', say: ['This is a car made in Japan.', 'What is the language spoken in Brazil?'], ask: say('I have a watch made in Switzerland.', choice(`「わたしはスイスで作られた時計を持っています。」\n**I have a watch ${BLANK} in Switzerland.**`, 'made', ['making', 'make', 'makes'], '時計は「作られる」ほうだから、過去分詞だよ。')) },
                    { text: '**ing 形？ 過去分詞？**\nその名詞が **「する」** 側なら ing 形、**「される」** 側なら過去分詞。', test: { yes: 'ing 形（している）', no: '過去分詞（された）', items: [['🐕', '走っている犬', true, 'the dog running over there'], ['📖', '英語で書かれた本', false, 'a book written in English'], ['👩‍🍳', '料理をしている人', true, 'the person cooking in the kitchen'], ['🏯', '400年前に建てられた城', false, 'a castle built 400 years ago']] } },
                    { text: '**文の中心を見つけよう**\n**The man** [standing by the door] **is** Mr. Sato.\n[　] を外すと、The man is Mr. Sato. という文だね。\n\n1語だけのときは、名詞の **前** に置くよ。\na **sleeping** cat（ねているネコ）、a **broken** window（割れた窓）', say: ['The man standing by the door is Mr. Sato.', 'a sleeping cat', 'a broken window'], ask: choice('**The girl talking with Ken is Mio.** で、文の動詞は？', 'is', ['talking', 'with', 'girl'], 'talking with Ken は、The girl の説明だよ。') },
                ],
                questions: [
                    fillIn([['Look at the bird _ on the roof.', 'singing', ['sings', 'sung', 'sang'], '屋根の上で歌っている鳥を見て。', '鳥が「歌っている」から ing 形だよ。'], ['This is a picture _ by my uncle.', 'taken', ['taking', 'took', 'takes'], 'これはおじによってとられた写真です。', '写真は「とられる」ほうだね。'], ['The woman _ a red hat is my aunt.', 'wearing', ['worn', 'wears', 'wore'], '赤いぼうしをかぶっている女性はわたしのおばです。', '女性が「かぶっている」んだね。'], ['I like stories _ by Miyazawa Kenji.', 'written', ['writing', 'wrote', 'writes'], 'わたしは宮沢賢治によって書かれた話が好きです。', '話は「書かれる」ほうだよ。']]),
                    fillIn([['English is a language _ all over the world.', 'spoken', ['speaking', 'spoke', 'speaks'], '英語は世界中で話されている言語です。', '言語は「話される」ほうだね。'], ['Who is the boy _ under the tree?', 'sleeping', ['slept', 'sleeps', 'sleep'], '木の下でねむっている男の子はだれですか。', '男の子が「ねむっている」んだね。']]),
                    arrange([['The|boy|playing|tennis|is|Tom.', 'テニスをしている男の子はトムです。', 'playing tennis が The boy を説明するよ。'], ['I|got|a|letter|written|in|French.', 'フランス語で書かれた手紙をもらいました。', 'letter の後ろに written だね。'], ['Do|you|know|the|man|drinking|coffee?', 'コーヒーを飲んでいる男の人を知っていますか。', 'the man の後ろに説明が来るよ。']]),
                    arrange([['This|is|a|temple|built|long|ago.', 'これは昔に建てられた寺です。', 'temple の後ろに built だよ。'], ['The|dog|swimming|there|is|mine.', 'あそこで泳いでいる犬はわたしのです。', 'swimming there が The dog を説明するね。']]),
                    hear([['The man washing the car is my father.', '車を洗っている男の人はわたしの父です。'], ['My father washed the car.', 'わたしの父は車を洗いました。'], ['The car washed by my father is new.', '父に洗われた車は新しいです。'], ['My father is going to wash the car.', '父は車を洗う予定です。']]),
                    choice('**The cake made by Aki was good.** の意味は？', 'アキが作ったケーキは、おいしかった', ['アキは、おいしいケーキを作るだろう', 'ケーキは、アキを喜ばせた', 'アキは、ケーキを食べた'], '「アキによって作られたケーキ」だね。'),
                    choice('**a sleeping baby** と同じ並べ方で、「割れたコップ」は？', 'a broken cup', ['a breaking cup', 'a cup break', 'a broke cup'], 'コップは「割られた」ほうだから、過去分詞だね。'),
                    choice('**The students practicing in the gym are in the brass band.** で、文の主語は？', 'The students practicing in the gym', ['the gym', 'the brass band', 'practicing'], '後ろの説明もふくめて、長い主語になっているよ。'),
                ],
            },
            {
                id: 'kankei-1', emoji: '🪢', title: 'a friend who lives in Kobe', goal: '名詞を、後ろから説明する (2)', foe: '🪢 カンケイダイメイシン',
                lesson: [
                    { text: '**関係代名詞** … 2つの文をつなぎ、名詞を後ろから説明する。\nI have a friend. **He** lives in Kobe.\n→ I have a friend **who** lives in Kobe.\n\n説明される名詞（a friend）を、**先行詞** というよ。', say: ['I have a friend who lives in Kobe.'], ask: choice('**a friend who lives in Kobe** の意味は？', '神戸に住んでいる友だち', ['友だちは神戸に住む', 'だれが神戸に住んでいますか', '神戸の友だちの家'], 'who は「だれ」ではなく、つなぎのことばだよ。') },
                    { text: '**使い分け（後ろに動詞が続くとき）**', fig: F => F.table([['先行詞', '関係代名詞'], ['人', '**who** / that'], ['物・動物', '**which** / that']]), say: ['The woman who teaches us music is kind.', 'I want a robot which can cook.'], ask: say('This is a bus that goes to the airport.', choice(`「これは空港に行くバスです。」\n**This is a bus ${BLANK} goes to the airport.**`, 'which', ['who', 'it', 'what'], 'バスは物だから、which か that だよ。')) },
                    { text: '**動詞の形に注意**\n関係代名詞の後の動詞は、**先行詞** に合わせる。\nI know **a girl** who **speaks** three languages.\nI know **some girls** who **speak** three languages.', say: ['I know a girl who speaks three languages.', 'I know some girls who speak three languages.'], ask: choice(`**He has a dog which ${BLANK} very fast.**`, 'runs', ['run', 'running', 'is run'], 'a dog（1ぴき）だから、s が付くよ。') },
                    { text: '**説明する力！**\nことばが分からないときも、関係代名詞があれば伝えられる。\n「図書館員」→ a person **who** works in a library\n「冷蔵庫」→ a machine **which** keeps food cold', say: ['a person who works in a library', 'a machine which keeps food cold'], ask: choice('**a person who flies a plane** は？', 'パイロット', ['客室乗務員', '鳥', '整備士'], '「飛行機を飛ばす人」だね。') },
                ],
                questions: [
                    fillIn([['I have an uncle _ lives in Canada.', 'who', ['which', 'he', 'whose is'], 'わたしにはカナダに住んでいるおじがいます。', '先行詞が人だから who だよ。'], ['This is the train _ goes to Nagoya.', 'which', ['who', 'it', 'where it'], 'これは名古屋に行く電車です。', '先行詞が物だから which だね。'], ['She is the player _ won the race.', 'that', ['which', 'she', 'what'], '彼女はそのレースに勝った選手です。', 'that は、人にも物にも使えるよ。']]),
                    fillIn([['I like books which _ me laugh.', 'make', ['makes', 'making', 'is making'], 'わたしは笑わせてくれる本が好きです。', '先行詞が books（複数）だから make だよ。'], ['The boy who _ next to me is Ken.', 'sits', ['sit', 'sitting', 'is sit'], 'わたしのとなりにすわる男の子はケンです。', '先行詞が The boy（単数）だからだね。']]),
                    arrange([['I|know|a|boy|who|can|dance|well.', 'わたしは上手におどれる男の子を知っています。', 'a boy の後ろに who だよ。'], ['This|is|a|song|that|makes|people|happy.', 'これは人々を幸せにする歌です。', 'a song の後ろに that だね。'], ['The|man|who|helped|me|was|kind.', 'わたしを助けてくれた男の人は親切でした。', 'who helped me が The man を説明するよ。']]),
                    choice('**I met a girl. She is from India.** を1つの文にすると？', 'I met a girl who is from India.', ['I met a girl which is from India.', 'I met a girl who she is from India.', 'I met who a girl is from India.'], 'She を who に変えて、つなぐよ。She は残さないでね。'),
                    pickWord([['a person who teaches at school', 'teacher'], ['a person who takes care of sick people in a hospital', 'nurse'], ['an animal which has a long nose', 'elephant'], ['a thing that tells us the time', 'clock'], ['a place which has many books to borrow', 'library'], ['a person who grows rice or vegetables', 'farmer']]),
                    pickWord([['a person who writes stories', 'writer'], ['a machine which washes clothes', 'washing machine'], ['a bird that can\'t fly but can swim well', 'penguin'], ['a thing which we use when it rains', 'umbrella'], ['a person who cooks at a restaurant', 'chef']]),
                    hear([['I have a cat which has blue eyes.', 'わたしは青い目のネコを飼っています。'], ['I have a friend who has blue eyes.', 'わたしには青い目の友だちがいます。'], ['I have a friend who has a cat.', 'わたしにはネコを飼っている友だちがいます。'], ['My cat has blue eyes.', 'わたしのネコは青い目をしています。']]),
                    choice('**The people who live here are friendly.** で、文の動詞は？', 'are', ['live', 'who', 'here'], 'who live here は、The people の説明だよ。'),
                ],
            },
            {
                id: 'kankei-2', emoji: '📸', title: 'the photo I took', goal: '省略できる、つなぎのことば', foe: '📸 カクレンボシャッター',
                lesson: [
                    { text: 'This is a book. I bought **it** yesterday.\n→ This is a book **which（that）** I bought yesterday.\n\n「〜を」にあたる it が which に変わって、前に出たよ。後ろは **主語 + 動詞** が続く。', say: ['This is a book which I bought yesterday.'], ask: choice('**the movie that we saw** の意味は？', 'わたしたちが見た映画', ['わたしたちを見た映画', '映画を見よう', 'あの映画を見た'], 'we saw が、the movie を説明しているね。') },
                    { text: '**省略できる！**\n後ろに「主語 + 動詞」が続くとき、関係代名詞は **省略** できる。会話では、省くほうが多いよ。\nThis is the photo (that) I took.\nThe man (that) I met was kind.', say: ['This is the photo I took.', 'The man I met was kind.'], test: { yes: '省略できる', no: '省略できない', items: [['📷', 'the photo that I took', true, 'that の後ろが、主語 + 動詞だね'], ['🏠', 'a friend who lives in Kobe', false, 'who の後ろが、すぐ動詞だよ'], ['🍰', 'the cake which she made', true, 'the cake she made と言えるよ'], ['🚌', 'a bus which goes to the sea', false, 'which が主語の役目をしているね']] } },
                    { text: '**余分な it を残さない**\n× This is the book that I read **it**.\n○ This is the book that I read.\n\nit は、もう that に変わっているからね。', say: ['This is the book that I read.'], ask: choice('正しい文は？', 'The song she sang was beautiful.', ['The song she sang it was beautiful.', 'The song sang she was beautiful.', 'The song who she sang was beautiful.'], 'The song を、she sang が説明しているよ。') },
                    { text: '**会話で使ってみよう**\nIs there **anything you need**?（何か必要な物は、ある？）\n**The person I respect** is my grandmother.（わたしが尊敬する人は、祖母です）\nThat\'s **all I know**.（知っているのは、それだけ）', say: ['Is there anything you need?', 'The person I respect is my grandmother.', 'That\'s all I know.'] },
                ],
                questions: [
                    fillIn([['The bag _ I bought is blue.', 'which', ['who', 'it', 'what'], 'わたしが買ったかばんは青いです。', '先行詞が物だから which か that だよ。'], ['He is the singer _ I like the best.', 'that', ['which', 'he', 'what'], '彼はわたしがいちばん好きな歌手です。', 'that は人にも使えるね。'], ['This is the picture _ painted.', 'she', ['her', 'who', 'hers'], 'これは彼女がかいた絵です。', '関係代名詞が省略されて、主語が続いているよ。']]),
                    arrange([['The|book|you|gave|me|was|good.', 'あなたがくれた本はよかったです。', 'you gave me が The book を説明しているよ。'], ['This|is|the|watch|my|father|uses.', 'これは父が使っている時計です。', 'the watch の後ろに、主語 + 動詞だね。'], ['I\'ll|show|you|the|pictures|that|I|took.', 'わたしがとった写真を見せましょう。', 'that は省略することもできるよ。']]),
                    arrange([['Is|this|the|key|you|lost?', 'これはあなたがなくしたかぎですか。', 'the key の後ろに you lost だよ。'], ['The|girl|we|met|is|Lisa.', 'わたしたちが会った女の子はリサです。', 'we met が The girl を説明しているね。']]),
                    hear([['The cake he made was sweet.', '彼が作ったケーキはあまかったです。'], ['He made a sweet cake.', '彼はあまいケーキを作りました。'], ['The man who made the cake is here.', 'そのケーキを作った男の人はここにいます。'], ['He likes sweet cakes.', '彼はあまいケーキが好きです。']]),
                    choice('**This is the bike. My brother gave it to me.** を1つの文にすると？', 'This is the bike my brother gave me.', ['This is the bike my brother gave it me.', 'This is the bike who my brother gave me.', 'This is the bike gave my brother me.'], 'it は消えて、残らないよ。'),
                    choice('関係代名詞を **省略できない** のは？', 'the boy who plays the guitar', ['the letter that I wrote', 'the food which she cooked', 'the man that we helped'], 'who の後ろが、すぐ動詞だからだよ。'),
                    choice('**The movie I saw last night was exciting.** の意味は？', '昨夜見た映画は、わくわくした', ['昨夜、わくわくして映画に行った', '映画は、昨夜わたしを見た', '昨夜の映画は、見なかった'], 'I saw last night が、The movie の説明だね。'),
                    choice('「わたしが尊敬する人は、母です。」は？', 'The person I respect is my mother.', ['The person respects me is my mother.', 'I respect is the person my mother.', 'The person who respect I is my mother.'], 'The person の後ろに、I respect が続くよ。'),
                ],
            },
            {
                id: 'katei', emoji: '🌠', title: 'If I had wings, ...', goal: '「もし〜だったらなあ」', foe: '🌠 モシモドラゴン',
                lesson: [
                    { text: '**仮定法** … **今の事実とちがうこと** を、想像して言う形。\n**If + 主語 + 過去形, 主語 + would / could + 原形**\n**If I had** wings, **I could fly**.（つばさがあったら、飛べるのに）\n\n過去形だけど、過去の話ではない。現実からの **きょり** を表しているんだ。', say: ['If I had wings, I could fly.'], ask: choice('**If I had time, I would help you.** から分かるのは？', '今は時間がないので、手伝えない', ['時間があったので、手伝った', '明日は時間がある', '手伝いたくない'], '「時間があれば手伝うのに（実際はない）」という意味だよ。') },
                    { text: '**be動詞は were** を使うのが基本（会話では was も）。\nIf I **were** you, I **would** ask the teacher.\n（ぼくがきみなら、先生に聞くよ）\n\n**助言** するときに、よく使うよ。', say: ['If I were you, I would ask the teacher.'], ask: say('If it were sunny, we could play outside.', choice(`「もし晴れていたら、外で遊べるのに。」\n**If it were sunny, we ${BLANK} play outside.**`, 'could', ['can', 'will', 'are'], '後の文も、過去の形の could や would にするよ。')) },
                    { text: '**I wish + 過去形** … 「〜だったらなあ」\nI **wish** I **could** speak French.（話せたらなあ）\nI **wish** I **had** a brother.（兄弟がいたらなあ）\nI **wish** it **were** Sunday today.', say: ['I wish I could speak French.', 'I wish I had a brother.', 'I wish it were Sunday today.'], ask: choice('**I wish I were taller.** の気持ちは？', 'もっと背が高かったらなあ', ['背が高くて、うれしい', '背が高くなるだろう', '昔は背が高かった'], '実際には、そうではないんだね。') },
                    { text: '**ただの条件と、仮定法**\nIf it **rains** tomorrow, I **will** stay home.（降るかもしれない。本当にありそう）\nIf it **rained** candy, I **would** be happy.（あめ{玉|だま}が降ったら。ありえない！）', say: ['If it rains tomorrow, I will stay home.', 'If it rained candy, I would be happy.'], test: { yes: '本当にありそう（ふつうの条件）', no: '現実とちがう想像（仮定法）', items: [['🚌', 'If the bus is late, I will call you.', true, 'バスは、おくれるかもしれないね'], ['🐦', 'If I were a bird, I would fly to you.', false, '鳥ではないからね'], ['📚', 'If you have a question, ask me.', true, '質問は、あるかもしれないよ'], ['🏝️', 'If I had an island, I would live there.', false, '島は、持っていないんだね']] } },
                ],
                questions: [
                    fillIn([['If I _ a car, I could go there.', 'had', ['have', 'will have', 'having'], '車があれば、そこへ行けるのに。', '現実とちがう想像だから、過去形だよ。'], ['If I were you, I _ take the job.', 'would', ['will', 'am', 'do'], 'わたしがあなたなら、その仕事を引き受けます。', '後の文は would だね。'], ['I wish I _ swim well.', 'could', ['can', 'will', 'am'], '上手に泳げたらなあ。', 'wish の後は、過去の形だよ。'], ['If she _ here, she would be happy.', 'were', ['is', 'will be', 'been'], '彼女がここにいれば、喜ぶのに。', 'be動詞は were だよ。']]),
                    fillIn([['If I knew his number, I would _ him.', 'call', ['called', 'calling', 'calls'], '番号を知っていれば、電話するのに。', 'would の後は、原形だよ。'], ['What would you do if you _ a million yen?', 'had', ['have', 'has', 'will have'], '100万円持っていたら、何をしますか。', '想像の話だから、過去形だね。']]),
                    arrange([['I|wish|you|were|here.', 'あなたがここにいたらなあ。', '絵はがきなどで、よく使う表現だよ。'], ['If|I|were|rich,|we|could|travel.', 'わたしがお金持ちなら、旅行できるのに。', 'If の文の後に、could の文だね。'], ['What|would|you|do|in|my|place?', 'わたしの立場なら、あなたはどうしますか。', 'would で、想像をたずねているよ。']]),
                    reply([['What would you do if you were invisible?', 'I would travel for free.', ['I will be fine.', 'Yes, I would.', 'I was invisible.'], '「とうめい人間だったら？」という質問だよ。would で答えよう。'], ['I don\'t know what to do.', 'If I were you, I would talk to him.', ['If I am you, I talk.', 'I wish you do.', 'You were me.'], '「わたしがあなたなら」と助言しているね。']]),
                    hear([['If I had a dog, I would walk it every day.', 'もし犬を飼っていたら、毎日散歩するのに。'], ['I have a dog and walk it every day.', '犬を飼っていて、毎日散歩します。'], ['I wish I had a dog.', '犬を飼っていたらなあ。'], ['I had a dog when I was a child.', '子どものころ、犬を飼っていました。']]),
                    choice('**If I had a map, I could find the way.** から分かるのは？', '今、地図を持っていない', ['地図を持っていた', '道が分かった', '地図を買う予定だ'], '現実とは、反対のことを言っているよ。'),
                    choice('「もし明日雨が降ったら、家にいます。」（降るかもしれない）は？', 'If it rains tomorrow, I will stay home.', ['If it rained tomorrow, I would stay home.', 'I wish it rains tomorrow.', 'If it will rain tomorrow, I stay home.'], '本当にありそうなことは、ふつうの条件の文だね。'),
                    choice('**I wish I had more time.** の意味は？', 'もっと時間があったらなあ', ['もっと時間があった', '時間がありすぎる', '時間をください'], '実際には、時間が足りないんだね。'),
                ],
            },
            {
                id: 'toron', emoji: '💬', title: '意見を伝える・話し合う', goal: 'I agree, but ...', foe: '💬 ディベートライオン',
                lesson: [
                    { text: '**意見の組み立て**\n1. 意見 … **I think（that）** school lunches are good.\n2. 理由 … **I have two reasons. First, 〜. Second, 〜.**\n3. 例 … **For example, 〜.**\n4. まとめ … **So / That\'s why 〜.**', say: ['I think that school lunches are good.', 'I have two reasons.', 'First, they are healthy.', 'Second, we can eat together.', 'That\'s why I like school lunches.'], ask: choice('理由を2つ言うとき、最初に使うのは？', 'First,', ['Finally,', 'For example,', 'However,'], '聞き手が、整理しながら聞けるね。') },
                    { text: '**賛成・反対**\n**I agree with you.**（賛成です）\n**I don\'t think so.**（そうは思いません）\n**I see your point, but 〜.**（言いたいことは分かりますが）\n**That may be true, but 〜.**（それは本当かもしれませんが）', say: ['I agree with you.', 'I don\'t think so.', 'I see your point, but it costs a lot.', 'That may be true, but we need more time.'], ask: choice('相手を大切にしながら反対する言い方は？', 'I see your point, but I have another idea.', ['You are wrong.', 'Be quiet.', 'I don\'t listen.'], 'まず受け止めてから、自分の考えを言おう。') },
                    { text: '**たずねる・確かめる**\n**What do you think about 〜?**（どう思いますか）\n**Why do you think so?**（なぜそう思うのですか）\n**Do you mean 〜?**（〜という意味ですか）\n**Could you say that again?**', say: ['What do you think about this plan?', 'Why do you think so?', 'Do you mean we should start now?', 'Could you say that again?'] },
                    { text: '**付加疑問** … 「〜ですね」「〜でしょう？」\nIt\'s hot today, **isn\'t it**?\nYou like dogs, **don\'t you**?\n\nふつうの文の後ろに、短い疑問の形を付けて、相手に確かめたり、同意を求めたりするよ。', say: ['It\'s hot today, isn\'t it?', 'You like dogs, don\'t you?'] },
                ],
                questions: [
                    fillIn([['I agree _ you.', 'with', ['to be', 'at', 'of'], 'あなたに賛成です。', 'agree with + 人だよ。'], ['What do you think _ this idea?', 'about', ['with', 'to', 'in'], 'この考えについてどう思いますか。', 'think about だね。'], ['_ example, we can use old bottles.', 'For', ['In', 'With', 'At'], '例えば、古いびんを使えます。', 'For example で「例えば」。']]),
                    reply([['Why do you think so?', 'Because it is good for our health.', ['I agree with you.', 'Yes, I think.', 'For three years.'], '理由は Because で答えよう。'], ['I think we should have more club time. What do you think?', 'I see your point, but we also need time to rest.', ['I\'m fifteen years old.', 'You\'re welcome.', 'See you tomorrow.'], '受け止めてから、別の考えを言っているね。'], ['Do you mean we should cancel the trip?', 'No, I mean we should change the date.', ['Yes, I am a trip.', 'I like trips.', 'It means a lot.'], '誤解を、正しているよ。']]),
                    order('意見を言う順に並べよう。', ['I think we should plant more trees at school.', 'I have two reasons.', 'First, trees make the air clean.', 'Second, birds will come to them.', 'So, let\'s plant some trees this spring.'], '意見、理由、まとめの順だね。'),
                    order('話し合いを、自然な順に並べよう。', ['What should we do for the school festival?', 'How about a play?', 'That sounds fun, but we don\'t have much time.', 'Then, how about making a short movie?', 'I agree. Let\'s do that!'], '別の案を出して、合意しているね。'),
                    hear([['I agree with your idea.', 'わたしはあなたの考えに賛成です。'], ['I don\'t agree with your idea.', 'わたしはあなたの考えに賛成しません。'], ['What is your idea?', 'あなたの考えは何ですか。'], ['I have a new idea.', 'わたしには新しい考えがあります。']]),
                    choice('**That\'s why I study English.** の意味は？', 'そういうわけで、わたしは英語を勉強しています', ['なぜ、わたしは英語を勉強するのですか', 'それは、英語の勉強ではありません', '英語の勉強は、むずかしいです'], '理由を言った後の、まとめに使うよ。'),
                    choice('**However,** の働きは？', '前の内容と、反対のことを言う', ['例をあげる', '理由を言う', '同じことをくり返す'], '「しかしながら」。書きことばで、よく使うよ。'),
                    choice('「いい天気ですね。」と、同意を求めるのは？', 'It\'s a nice day, isn\'t it?', ['It\'s a nice day, is it?', 'It\'s a nice day, don\'t you?', 'Is a nice day it?'], '前が is なら、後ろは isn\'t it? だね。'),
                ],
            },
            {
                id: 'mail', emoji: '📧', title: 'メールを読もう', goal: '必要な情報を、すばやく見つける', foe: '📧 メールバトラー',
                lesson: [
                    { text: 'カナダに帰った **Liam** から、**Haruka** へのメール。まず「**何のためのメール？**」をつかもう。', passage: MAIL, say: ['How have you been?', 'It has been three months since I left Japan.'], ask: choice('このメールの、いちばんの目的は？', 'オンラインの授業に、さそうこと', ['日本へ行く日を伝えること', 'ポスターを返すこと', '学校の場所をたずねること'], 'My school is looking for a Japanese student 〜 とあるね。') },
                    { text: '**学んだ形をさがそう**\nIt **has been** three months **since** I left … 現在完了（継続）\na Japanese student **who** can join … 関係代名詞\nthe poster **you made** … 省略された関係代名詞\n**let me know** … let + 人 + 原形', passage: MAIL, ask: choice('**the poster you made last year** の意味は？', 'あなたが去年作ったポスター', ['去年あなたを作ったポスター', 'ポスターは去年あなたのだった', 'あなたは去年ポスターを見た'], 'you made last year が、the poster を説明しているよ。') },
                    { text: '**必要な情報だけを読む**（スキャニング）\n「いつまでに返事？」→ **by** をさがす\n「何曜日？」→ 曜日のことばをさがす\n\n**by October 10** … 10月10日 **までに**（期限）\nuntil October 10 … 10日 **まで（ずっと）**', passage: MAIL, say: ['Please let me know by October 10.'] },
                ],
                questions: withPassage(MAIL, [
                    choice('How long has it been since Liam left Japan?', 'Three months.', ['Three weeks.', 'One year.', 'Ten days.'], 'It has been three months 〜 だね。'),
                    choice('授業のテーマは？', '海のプラスチック', ['日本の食べ物', 'ポスターのかき方', '英語の発音'], 'plastic in the sea とあるよ。'),
                    choice('Why did Liam think of Haruka first?', 'Because her poster was good.', ['Because her English is perfect.', 'Because she lives in Canada.', 'Because she is his teacher.'], '去年のポスターを、覚えていたんだね。'),
                    choice('ハルカが授業に参加すると、日本では何曜日？', '土曜日', ['金曜日', '日曜日', '木曜日'], 'it will be Saturday morning in Japan だね。時差があるんだ。'),
                    choice('参加したいとき、ハルカがすることは？', '10月10日までに、リアムに知らせる', ['金曜日の8時に、学校へ行く', '新しいポスターを送る', '英語の試験を受ける'], 'please let me know by October 10 だよ。'),
                    choice('**You don\'t have to speak perfect English.** で、リアムが伝えたいことは？', '英語が完ぺきでなくても、だいじょうぶ', ['英語を話してはいけない', '英語を完ぺきにしなさい', '日本語で話しなさい'], 'don\'t have to は「〜しなくてよい」だね。'),
                    choice('ハルカの返事として、合うのは？', 'I\'d love to join the class. Thank you for asking me!', ['I have never been to October.', 'You must come to my house at eight.', 'No, I am not a poster.'], 'I\'d love to は「ぜひ〜したい」という言い方だよ。'),
                    order('メールの内容を、書かれている順に並べよう。', ['日本をはなれてからのあいさつ', '授業の紹介', '曜日と時間', '返事のしめきり', '結びのことば'], 'あいさつ、用件、くわしい情報、お願い、結びの順だね。'),
                ]),
            },
            {
                id: 'essay', emoji: '🦯', title: 'エッセイを読もう', goal: '体験から、考えへ', foe: '🦯 ヒトコトノユウキ',
                lesson: [
                    { text: '駅での体験をもとにした文章。**何が起きて、筆者はどう感じた？**\n**cane** … つえ　**ashamed** … はずかしい\n**be afraid of 〜ing** … 〜するのをおそれる\n**guide** … 案内する', passage: ESSAY, say: ['Have you ever talked with someone who can\'t see?'], ask: choice('駅で、女性に声をかけたのは？', '小さな男の子', ['筆者', '駅員', '筆者の母'], 'a little boy walked up to her とあるね。') },
                    { text: '**長い文は、区切って読もう**\nI saw a woman / with a white cane.\nI learned / how to guide people / who can\'t see.\n\n**代名詞が指すもの** も確かめよう。\nThe boy took **her there**. → her = the woman、there = the elevator', passage: ESSAY, say: ['I learned how to guide people who can\'t see.'], ask: choice('**Could you tell me where the elevator is?** と言ったのは？', '白いつえを持った女性', ['男の子', '筆者', '駅員'], '男の子の Can I help you? に答えたことばだよ。') },
                    { text: '**最後の一文**\n**If** everyone **asked** one simple question, our town **would be** a kinder place.\n仮定法だね。「もし、みんなが一言たずねたら、町はもっとやさしい場所になるのに」。\n\nその「一言」とは、何だったかな？', passage: ESSAY, say: ['If everyone asked one simple question, our town would be a kinder place.'] },
                ],
                questions: withPassage(ESSAY, [
                    choice('What did the woman want to know?', 'Where the elevator was.', ['What time it was.', 'Where the boy lived.', 'How to buy a ticket.'], 'Could you tell me where the elevator is? だね。'),
                    choice('筆者がすぐに声をかけられなかったのは、なぜ？', '何と言えばよいか分からず、失敗がこわかったから', ['いそいでいたから', '女性がきらいだったから', '気づかなかったから'], 'I didn\'t know what to say / afraid of making a mistake とあるよ。'),
                    choice('**I felt ashamed.** の理由は？', '何もしなかった自分と、男の子を比べたから', ['女性にしかられたから', '切符をなくしたから', '道にまよったから'], '男の子は、かんたんな質問をしただけだったんだ。'),
                    choice('筆者が学んだ、いちばん大切なことは？', 'まず、たずねること', ['すぐに手を引くこと', '遠くから見守ること', '駅員をよぶこと'], 'The most important thing 〜 : ask first. だね。'),
                    choice('**We can\'t know that by just looking.** の that が指すのは？', '助けが必要かどうか', ['エレベーターの場所', '男の子の名前', '電車の時こく'], '前の文の Some people need help, and others don\'t. を受けているよ。'),
                    choice('最後の文から分かる、筆者の願いは？', '多くの人が、気軽に一言たずねる町になること', ['駅が新しくなること', '一人で旅をすること', 'つえをなくすこと'], '「やさしい場所になるのに」という想像に、願いがこもっているね。'),
                    choice('この文章の題名として、最も合うのは？', 'One Simple Question', ['My New Cane', 'A Long Train Trip', 'How to Make an Elevator'], '「一つのかんたんな質問」が、話の中心だね。'),
                    order('出来事の順に並べよう。', ['筆者が、困っている女性を見る', '男の子が、声をかける', '男の子が、女性を案内する', '筆者が、案内のしかたを学ぶ'], '体験が、行動につながったんだね。'),
                ]),
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
