/** 中学2年 英語（学習指導要領の「外国語」のうち、2年生のころに学ぶ文の形に合わせた書き下ろし） */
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

    const COMPARE = [
        ['tall', 'taller', ['more tall', 'tallest', 'tallier'], 'そのまま er を付けるよ。'], ['large', 'larger', ['largeer', 'more large', 'largest'], 'e で終わる語は、r だけを付けるよ。'], ['easy', 'easier', ['easyer', 'more easy', 'easiest'], '「子音字+y」は、y を i に変えて er。'], ['big', 'bigger', ['biger', 'more big', 'biggest'], '最後の g を重ねるよ。'],
        ['hot', 'hotter', ['hoter', 'more hot', 'hottest'], '最後の t を重ねるよ。'], ['good', 'better', ['gooder', 'more good', 'best'], 'good は、better、best と不規則に変わるよ。'], ['many', 'more', ['manier', 'most', 'manyer'], 'many と much は、more、most と変わるよ。'], ['difficult', 'more difficult', ['difficulter', 'most difficult', 'difficultest'], '長い語は、前に more を置くよ。'],
    ];
    const PARTICIPLE = [
        ['make', 'made', ['maked', 'making', 'maden'], 'make、made、made と変わるよ。'], ['write', 'written', ['wrote', 'writed', 'writing'], 'write、wrote、written と変わるよ。'], ['speak', 'spoken', ['spoke', 'speaked', 'speaking'], 'speak、spoke、spoken と変わるよ。'], ['see', 'seen', ['saw', 'seed', 'seeing'], 'see、saw、seen と変わるよ。'],
        ['use', 'used', ['useed', 'using', 'usen'], '規則どおりに変わる動詞は、過去形と同じだよ。'], ['build', 'built', ['builded', 'building', 'builten'], 'build、built、built と変わるよ。'], ['know', 'known', ['knew', 'knowed', 'knowing'], 'know、knew、known と変わるよ。'], ['eat', 'eaten', ['ate', 'eated', 'eating'], 'eat、ate、eaten と変わるよ。'],
        ['take', 'taken', ['took', 'taked', 'taking'], 'take、took、taken と変わるよ。'], ['break', 'broken', ['broke', 'breaked', 'breaking'], 'break、broke、broken と変わるよ。'],
    ];

    const DIARY = 'Friday, August 8\nToday I went to a river with my class to collect trash.\nAt first, I didn\'t want to go because it was very hot. But when I saw the river, I was surprised. There were a lot of plastic bottles in the water!\nWe worked for two hours. An old man was fishing there. He said, "Thank you. When I was a child, there were many fireflies here. I want to see them again."\nI thought about his words on my way home.\nNext month, we are going to clean the river again. I will ask my brother to come with us.\nSakura';
    const SPEECH = 'Do you know this small cloth? It is called a tenugui. It is a traditional Japanese towel.\nTenugui were used by many people in the Edo period. They are thinner than usual towels, so they dry faster.\nThere are many ways to use them. You can wrap a lunch box, or put one on the wall as a picture.\nLast year, I gave my friend Leo a tenugui with a picture of fish. He was going back to Brazil. Now it is on the wall of his room.\nI think a tenugui is one of the best presents because it is light, useful and beautiful.';

    const course = {
        id: 'english-8',
        boss: '🗽 グローバルタイタン',
        units: [
            {
                id: 'mirai', emoji: '🚀', title: 'I will / I\'m going to', goal: '未来のことを話そう', foe: '🚀 ミライロケット',
                lesson: [
                    { text: '**未来** のことは、動詞の前に **will** か **be going to** を置いて表す。\n後の動詞は、いつも **もとの形（原形）** だよ。\nI **will** call you tonight.\nI **am going to** visit Kyoto.', say: ['I will call you tonight.', 'I am going to visit Kyoto.'], ask: say('He will come tomorrow.', choice(`「彼は明日来るでしょう。」\n**He will ${BLANK} tomorrow.**`, 'come', ['comes', 'came', 'coming'], 'will の後は、主語が He でも原形だよ。')) },
                    { text: '**使い分けのめやす**\n**be going to** … 前から決めていた予定\n**will** … その場で決めたこと、「〜だろう」という予想\n\nThe phone is ringing. — **I\'ll** get it.（電話だ。ぼくが出るよ）\nI\'**m going to** study in Canada next year.（来年、カナダに留学する予定だ）', say: ['The phone is ringing.', 'I\'ll get it.', 'I\'m going to study in Canada next year.'] },
                    { text: '**疑問文と否定文**', fig: F => F.table([['', 'will', 'be going to'], ['疑問文', 'Will you come?', 'Are you going to come?'], ['答え', 'Yes, I will. / No, I won\'t.', 'Yes, I am. / No, I\'m not.'], ['否定文', 'I won\'t come.', 'I\'m not going to come.']]), say: ['Will you come?', 'No, I won\'t.', 'Are you going to come?', 'Yes, I am.'] },
                    { text: '**未来を表すことば**\ntomorrow（明日）、next week（来週）、this weekend（この週末）、in the future（将来）\nWhat **are you going to** do this weekend?', say: ['What are you going to do this weekend?', 'I\'m going to see a movie.'], ask: choice('未来の文で使うのは？', 'next Sunday', ['last night', 'yesterday', 'two days ago'], 'ほかは、過去を表すことばだね。') },
                ],
                questions: [
                    fillIn([['It _ be sunny tomorrow.', 'will', ['is', 'was', 'does'], '明日は晴れるでしょう。', 'be は原形だから、前に will が来るよ。'], ['We _ going to play tennis after school.', 'are', ['will', 'do', 'is'], 'わたしたちは放課後テニスをする予定です。', '主語が We だから are だよ。'], ['She is going to _ a cake.', 'make', ['makes', 'making', 'made'], '彼女はケーキを作る予定です。', 'to の後は、原形だよ。'], ['I _ be late again.', 'won\'t', ['don\'t', 'am not', 'didn\'t'], 'もう二度とおくれません。', 'won\'t は will not の短い形だよ。']]),
                    fillIn([['_ you help me tomorrow?', 'Will', ['Are', 'Did', 'Is'], '明日、手伝ってくれますか。', 'help が原形なので、Will だね。'], ['_ he going to join the team?', 'Is', ['Will', 'Does', 'Are'], '彼はチームに入る予定ですか。', 'going to があるから、be動詞の疑問文だよ。']]),
                    reply([['Are you going to visit your uncle?', 'Yes, I am.', ['Yes, I will do.', 'Yes, I do.', 'Yes, you are.'], 'Are you 〜? には、I am. で答えるよ。'], ['Will it rain tonight?', 'No, it won\'t.', ['No, it isn\'t going.', 'No, it doesn\'t.', 'No, I won\'t.'], 'Will 〜? には、will か won\'t で答えるよ。'], ['What are you going to do on Sunday?', 'I\'m going to go fishing.', ['Yes, I am.', 'I went fishing.', 'On Sunday.'], 'What の質問だから、することを答えよう。']]),
                    arrange([['What|will|you|do|next?', '次に何をしますか。', '疑問詞、will、主語の順だよ。'], ['I|am|going|to|buy|new|shoes.', 'わたしは新しいくつを買う予定です。', 'going to の後に、動詞の原形だね。'], ['He|will|not|be|busy|tomorrow.', '彼は明日、いそがしくないでしょう。', 'will の後に not を置くよ。']]),
                    hear([['I will be fifteen next month.', 'わたしは来月15才になります。'], ['She is going to leave Japan.', '彼女は日本を出発する予定です。'], ['They won\'t come to the party.', '彼らはパーティーに来ないでしょう。'], ['Are you going to cook dinner?', 'あなたは夕食を作る予定ですか。']]),
                    choice('荷物が重そうな人に、その場で「持ちますよ」と言うときは？', 'I\'ll carry it for you.', ['I carried it.', 'I\'m going to carried it.', 'Do you carry it?'], 'その場で決めたことだから、will だね。'),
                    choice('**He will is busy.** を正しく直すと？', 'He will be busy.', ['He will busy.', 'He is will busy.', 'He will being busy.'], 'is の原形は be だよ。'),
                ],
            },
            {
                id: 'must', emoji: '🚦', title: 'must / have to / should', goal: '「しなければ」「しなくていい」', foe: '🚦 マストロボ',
                lesson: [
                    { text: '**must** … 〜しなければならない（話す人の強い気持ち）\n**have to** … 〜しなければならない（まわりの事情）\nどちらも、後の動詞は **原形** だよ。\nYou **must** stop here.\nI **have to** get up early tomorrow.', say: ['You must stop here.', 'I have to get up early tomorrow.'], ask: choice(`「彼女は宿題をしなければならない。」\n**She ${BLANK} do her homework.**`, 'has to', ['have to', 'must to', 'having to'], '主語が3人称単数なら has to。must の後に to は付かないよ。') },
                    { text: '**否定にすると、意味が大きくちがう！**\n**must not** … 〜してはいけない（禁止）\n**don\'t have to** … 〜しなくてもよい（必要がない）\nYou **must not** swim here.\nYou **don\'t have to** bring lunch.', say: ['You must not swim here.', 'You don\'t have to bring lunch.'], test: { yes: '禁止「してはいけない」', no: '「しなくてもよい」', items: [['📵', 'You must not use your phone.', true, '電話を使ってはいけません'], ['👟', 'You don\'t have to run.', false, '走らなくてもよい'], ['🌼', 'You mustn\'t pick the flowers.', true, '花をつんではいけません'], ['💰', 'He doesn\'t have to pay.', false, '彼ははらわなくてよい']] } },
                    { text: '**should** … 〜したほうがよい、〜すべきだ（助言）\nYou **should** see a doctor.\n**過去** のことは、had to を使う。must には、過去の形がないんだ。\nI **had to** wait for an hour.', say: ['You should see a doctor.', 'I had to wait for an hour.'] },
                ],
                questions: [
                    fillIn([['You _ be quiet in the library.', 'must', ['must to', 'has to', 'are'], '図書館では静かにしなければなりません。', 'be が原形なので、助動詞の must だね。'], ['Emi _ to finish it today.', 'has', ['must', 'have', 'should'], 'エミは今日それを終えなければなりません。', '後に to があり、主語が Emi だから has。'], ['We _ to walk home yesterday.', 'had', ['have', 'must', 'has'], 'わたしたちは昨日、歩いて帰らなければなりませんでした。', '過去だから had to だよ。'], ['You _ go to bed. You look tired.', 'should', ['shouldn\'t', 'are', 'did'], 'ねたほうがいいよ。つかれて見えるよ。', '助言をするときは should だね。']]),
                    choice('**You don\'t have to come early.** の意味は？', '早く来なくてもよい', ['早く来てはいけない', '早く来なければならない', '早く来なかった'], '必要がない、という意味だよ。'),
                    choice('**You must not touch it.** の意味は？', 'それにさわってはいけない', ['それにさわらなくてもよい', 'それにさわるべきだ', 'それにさわれない'], '禁止を表すよ。Don\'t touch it. とほぼ同じだね。'),
                    reply([['Must I clean the room now?', 'No, you don\'t have to.', ['No, you must not.', 'No, you aren\'t.', 'No, I don\'t.'], '「しなくてよい」は don\'t have to。must not だと「してはいけない」になるよ。'], ['Do I have to take off my shoes?', 'Yes, you do.', ['Yes, you must to.', 'Yes, you are.', 'Yes, you have.'], 'Do で聞かれたら、do で答えるよ。'], ['I have a headache.', 'You should go home.', ['You should study harder.', 'You must not rest.', 'I will have to it.'], '頭が痛い人への助言だね。']]),
                    arrange([['You|don\'t|have|to|worry.', '心配しなくてもよいです。', 'don\'t have to で「〜しなくてよい」。'], ['Do|we|have|to|wear|uniforms?', '制服を着なければなりませんか。', 'have to の疑問文は、Do で始めるよ。'], ['He|should|drink|more|water.', '彼はもっと水を飲んだほうがよいです。', 'should の後は原形だよ。']]),
                    hear([['You must wash your hands.', 'あなたは手をあらわなければなりません。'], ['You must not open the box.', 'あなたは箱を開けてはいけません。'], ['You don\'t have to wash the dishes.', 'あなたは皿をあらわなくてもよいです。'], ['You should open the window.', 'あなたは窓を開けたほうがよいです。']]),
                    choice('**must** の後に来る動詞の形は？', '原形（もとの形）', ['過去形', 'ing の形', 's の付いた形'], 'can、will、must、should は、どれも後が原形だよ。'),
                ],
            },
            {
                id: 'teinei', emoji: '☕', title: 'May I ...? / Could you ...?', goal: 'ていねいに、たのむ・さそう', foe: '☕ テイネイシツジ',
                lesson: [
                    { text: '**許可を求める**\n**Can I** use this? … 使ってもいい？（友だちに）\n**May I** use this? … 使ってもよろしいですか（ていねい）\n\n答え方 … **Sure.** / **Of course.** / **I\'m sorry, but you can\'t.**', say: ['Can I use this?', 'May I use this?', 'Sure.', 'Of course.'] },
                    { text: '**お願いする**\n**Can you** help me? … 手伝ってくれる？\n**Will you** help me? … 手伝ってくれますか\n**Could you** help me? … 手伝っていただけますか（ていねい）\n\n「I」なら自分がする、「you」なら相手がする。ここが大事！', say: ['Can you help me?', 'Could you help me?'], ask: choice('「窓を開けていただけますか。」は？', 'Could you open the window?', ['Could I open the window?', 'May I open the window?', 'Did you open the window?'], '開けるのは相手だから、you を使うね。') },
                    { text: '**さそう・申し出る**\n**Shall we** dance? … （いっしょに）おどりましょうか\n**Shall I** carry your bag? … （わたしが）かばんを持ちましょうか\n**Would you like** some tea? … お茶はいかがですか\n**I\'d like** a sandwich. … サンドイッチをお願いします（want よりていねい）', say: ['Shall we dance?', 'Shall I carry your bag?', 'Would you like some tea?', 'I\'d like a sandwich.'], ask: choice('「わたしが手伝いましょうか。」は？', 'Shall I help you?', ['Shall we help you?', 'Will you help me?', 'Could you help me?'], '自分がすると申し出るときは、Shall I だよ。') },
                ],
                questions: [
                    fillIn([['_ I sit here?', 'May', ['Will', 'Do', 'Am'], 'ここにすわってもよろしいですか。', 'May I 〜? は、許可を求める言い方だよ。'], ['_ you say that again?', 'Could', ['May', 'Shall', 'Are'], 'もう一度言っていただけますか。', '相手にお願いするときは Could you 〜?'], ['_ we go shopping?', 'Shall', ['Would', 'May', 'Are'], '買い物に行きましょうか。', 'さそうときは Shall we 〜?'], ['_ you like some juice?', 'Would', ['Shall', 'May', 'Are'], 'ジュースはいかがですか。', 'Would you like 〜? は、ていねいにすすめる言い方。']]),
                    reply([['May I come in?', 'Sure. Please sit down.', ['Yes, I may.', 'No, I\'m not.', 'You\'re welcome.'], '許可するときは Sure. や Of course.'], ['Shall we play cards?', 'Yes, let\'s.', ['Yes, please help me.', 'No, I wasn\'t.', 'You must not.'], 'さそいに乗るときは、Yes, let\'s. だよ。'], ['Would you like some cookies?', 'Yes, please.', ['Yes, I would do.', 'You\'re welcome.', 'No, you can\'t.'], '断るときは、No, thank you. だよ。'], ['Shall I open the door?', 'Yes, please.', ['Yes, let\'s.', 'Yes, I shall.', 'You\'re welcome.'], '申し出を受けるときは、Yes, please. だね。']]),
                    arrange([['Could|you|tell|me|the|way?', '道を教えていただけますか。', 'tell me 〜 で「わたしに〜を教える」。'], ['I|would|like|to|order|pizza.', 'ピザを注文したいのですが。', 'would like to は、want to のていねいな形だよ。'], ['Shall|I|bring|some|water?', '水をお持ちしましょうか。', 'Shall I で申し出よう。']]),
                    hear([['Could you close the door?', 'ドアを閉めていただけますか。'], ['May I close the door?', 'ドアを閉めてもよろしいですか。'], ['Shall I close the door?', '（わたしが）ドアを閉めましょうか。'], ['Shall we go home?', '家に帰りましょうか。']]),
                    choice('先生に辞書を借りたいとき、最もていねいなのは？', 'May I use your dictionary?', ['I use your dictionary.', 'Give me your dictionary.', 'You must use a dictionary.'], '目上の人には、May I 〜? がいいね。'),
                    choice('**I\'d like** は、何の短い形？', 'I would like', ['I did like', 'I do like', 'I had like'], 'I want をていねいにした言い方だよ。'),
                    choice('**Can you ...?** とたのまれて、断るときの自然な答えは？', 'I\'m sorry, I can\'t. I\'m busy now.', ['No, you can\'t it.', 'Yes, please.', 'You\'re welcome.'], '理由をそえると、ていねいだね。'),
                ],
            },
            {
                id: 'futeishi', emoji: '🎯', title: 'I want to be a doctor.', goal: 'to + 動詞の原形、3つの使い方', foe: '🎯 トゥーシューター',
                lesson: [
                    { text: '**to + 動詞の原形** を **不定詞** という。使い方は3つ。\n\n**1. 〜すること**（名詞のはたらき）\nI **want to be** a doctor.（なりたい）\nI **like to read** books.（読むことが好き）', say: ['I want to be a doctor.', 'I like to read books.'], ask: choice(`**He wants to ${BLANK} soccer.**`, 'play', ['plays', 'played', 'playing'], '主語が He でも、to の後は原形だよ。') },
                    { text: '**2. 〜するために・〜して**（副詞のはたらき）\nI went to the park **to run**.（走るために）\nI\'m happy **to see** you.（会えてうれしい）\n\n**Why** の質問に、To 〜. で目的を答えられるよ。\nWhy did you go to the station? — **To meet** my aunt.', say: ['I went to the park to run.', 'I\'m happy to see you.', 'Why did you go to the station?', 'To meet my aunt.'] },
                    { text: '**3. 〜するための・〜すべき**（形容詞のはたらき）\n前の名詞をくわしくするよ。\nI have a lot of homework **to do**.（するべき宿題）\nI want something **to drink**.（何か飲む物）', say: ['I have a lot of homework to do.', 'I want something to drink.'], ask: choice('**books to read** の意味は？', '読むための本', ['本を読むために', '本を読むこと', '本を読んだ'], '前の名詞 books をくわしくしているね。') },
                    { text: '**見分けてみよう！**', fig: F => F.table([['英文', '意味', '使い方'], ['I like to swim.', '泳ぐこと', '名詞'], ['I came here to swim.', '泳ぐために', '副詞'], ['I have no time to swim.', '泳ぐ（ための）時間', '形容詞']]) },
                ],
                questions: [
                    fillIn([['I want _ a new bike.', 'to buy', ['buy', 'buying', 'to buying'], 'わたしは新しい自転車を買いたいです。', 'want の後は、to+原形だよ。'], ['She went to Paris _ art.', 'to study', ['studied', 'to studied', 'study'], '彼女は美術を勉強するためにパリへ行きました。', '目的を表す不定詞だね。'], ['I have many things _ today.', 'to do', ['do', 'doing', 'to doing'], 'わたしは今日、することがたくさんあります。', 'things を後ろからくわしくしているよ。'], ['It started _ .', 'to rain', ['rain', 'rained', 'to rained'], '雨が降り始めました。', 'start to 〜 で「〜し始める」。']]),
                    ...[0, 1].map(() => r => { const uses = [['I want to go home.', '〜すること'], ['He tried to open the box.', '〜すること'], ['She got up early to make lunch.', '〜するために'], ['I use a computer to do my homework.', '〜するために'], ['Do you have anything to eat?', '〜するための'], ['There are many places to visit.', '〜するための'], ['I was sad to hear the news.', '〜して（感情の理由）']]; const [text, use] = r.pick(uses); return say(text, choice(`**${text}**\nこの不定詞の意味は？`, use, ['〜すること', '〜するために', '〜するための', '〜して（感情の理由）'].filter(u => u !== use), `「to+動詞の原形」が、この文では「${use}」の意味だよ。`)); }),
                    reply([['Why did you go to the library?', 'To return some books.', ['Yes, I did.', 'To returned some books.', 'At four o\'clock.'], '目的を To+原形 で答えているね。'], ['What do you want to be in the future?', 'I want to be a pilot.', ['Yes, I do.', 'I want be a pilot.', 'I am being a pilot.'], 'want to be 〜 で「〜になりたい」。']]),
                    arrange([['I|want|something|to|eat.', 'わたしは何か食べる物がほしいです。', 'something の後に to eat を置くよ。'], ['My|dream|is|to|be|an|actor.', 'わたしの夢は俳優になることです。', 'to be で「〜になること」。'], ['We|were|glad|to|win|the|game.', 'わたしたちは試合に勝ててうれしかったです。', '感情の理由は、to+原形で後ろに。']]),
                    hear([['I went to the store to buy milk.', 'わたしは牛乳を買うために店へ行きました。'], ['I want to buy some milk.', 'わたしは牛乳を買いたいです。'], ['I have some milk to drink.', 'わたしには飲む牛乳があります。'], ['I like to drink milk.', 'わたしは牛乳を飲むのが好きです。']]),
                    choice('「何か冷たい飲み物」は？', 'something cold to drink', ['cold something to drink', 'something to drink cold', 'to drink something cold'], 'something は、形容詞を後ろに置くんだ。'),
                ],
            },
            {
                id: 'domeishi', emoji: '🎨', title: 'I enjoy playing.', goal: '動詞に ing で「〜すること」', foe: '🎨 アイエヌジー',
                lesson: [
                    { text: '**動詞の ing 形** で「〜すること」という名詞を作れる。これを **動名詞** という。\nI like **cooking**.（料理すること）\n**Playing** the piano is fun.（ひくことは楽しい）', say: ['I like cooking.', 'Playing the piano is fun.'], ask: choice(`**${BLANK} books is important.**`, 'Reading', ['Read', 'Reads', 'To reading'], '「本を読むことは大切だ」。主語になっているね。') },
                    { text: '**不定詞と動名詞、どちらを使う？**\n後に来る形が、動詞によって決まっているよ。', fig: F => F.table([['動詞', '後の形', '例'], ['enjoy・finish・stop', 'ing だけ', 'enjoy singing'], ['want・hope・decide', 'to だけ', 'hope to win'], ['like・start・begin', 'どちらも', 'like to run / running']]), ask: choice(`**I finished ${BLANK} the report.**`, 'writing', ['to write', 'write', 'wrote'], 'finish の後は、ing だけだよ。') },
                    { text: '**前置詞の後は、動名詞！**\nThank you **for helping** me.\nI\'m good **at drawing**.\n**How about going** to the zoo?（〜するのはどう？）', say: ['Thank you for helping me.', 'I\'m good at drawing.', 'How about going to the zoo?'], ask: choice(`**She is interested in ${BLANK} English.**`, 'learning', ['learn', 'to learn', 'learns'], 'in は前置詞だから、動名詞だね。') },
                ],
                questions: [
                    fillIn([['We enjoyed _ at the party.', 'dancing', ['to dance', 'dance', 'danced'], 'わたしたちはパーティーでおどって楽しみました。', 'enjoy の後は ing だよ。'], ['I hope _ you again.', 'to see', ['seeing', 'see', 'saw'], 'わたしはまたあなたに会いたいです。', 'hope の後は to+原形だよ。'], ['Stop _ , please.', 'talking', ['to talk', 'talk', 'talked'], '話すのをやめてください。', 'stop ing で「〜するのをやめる」。'], ['Thank you for _ .', 'coming', ['come', 'to come', 'came'], '来てくれてありがとう。', '前置詞 for の後だから、動名詞だね。']]),
                    fillIn([['My hobby is _ photos.', 'taking', ['take', 'takes', 'took'], 'わたしのしゅみは写真をとることです。', '「とること」だから taking。to take でも正しいよ。'], ['How about _ lunch together?', 'having', ['have', 'to have', 'had'], 'いっしょに昼食を食べるのはどうですか。', 'about の後は、動名詞だよ。'], ['She decided _ abroad.', 'to study', ['studying', 'study', 'studied'], '彼女は留学することに決めました。', 'decide の後は to+原形だよ。']]),
                    choice('**He is running.** と **He likes running.** のちがいは？', '前は「走っている」、後は「走ること」', ['前は「走ること」、後は「走っている」', 'どちらも「走っている」', 'どちらも過去のこと'], '同じ ing でも、be動詞と組むと進行形だよ。'),
                    arrange([['Speaking|English|is|a|lot|of|fun.', '英語を話すことはとても楽しいです。', '動名詞が主語になっているね。'], ['He|is|good|at|playing|chess.', '彼はチェスが得意です。', 'be good at 〜ing で「〜が得意だ」。'], ['I|finished|reading|this|book.', 'わたしはこの本を読み終えました。', 'finish 〜ing だよ。']]),
                    hear([['I like listening to music.', 'わたしは音楽を聞くことが好きです。'], ['I am listening to music.', 'わたしは音楽を聞いています。'], ['I stopped listening to music.', 'わたしは音楽を聞くのをやめました。'], ['I want to listen to music.', 'わたしは音楽を聞きたいです。']]),
                    choice('動名詞（ing）だけを後に取る動詞は？', 'enjoy', ['want', 'hope', 'decide'], 'finish や stop（やめる）も同じだよ。'),
                    choice('**Seeing is believing.** の意味に近いことわざは？', '百聞は一見にしかず', ['石の上にも三年', '早起きは三文の徳', '急がば回れ'], '「見ることは信じること」という意味だよ。'),
                ],
            },
            {
                id: 'setsuzokushi', emoji: '🔗', title: 'when, if, because, that', goal: '文と文を、つなごう', foe: '🔗 ツナギグサリ',
                lesson: [
                    { text: '**when** … 〜するとき　**if** … もし〜なら　**because** … 〜なので\n**When** I came home, my dog was sleeping.\n= My dog was sleeping **when** I came home.\n文の初めに置くときは、区切りに「,（コンマ）」を付けるよ。', say: ['When I came home, my dog was sleeping.', 'My dog was sleeping when I came home.'], ask: choice(`「ひまなら、手伝って。」\n**Help me ${BLANK} you are free.**`, 'if', ['because', 'but', 'that'], '「もし〜なら」は if だね。') },
                    { text: '**because** で理由を言おう。\nI was late **because** I missed the bus.\n**Why** の質問には、Because 〜. で答えられるよ。\n\n「〜, **so** …」は、理由が先、結果が後。\nI missed the bus, **so** I was late.', say: ['I was late because I missed the bus.', 'I missed the bus, so I was late.'] },
                    { text: '**that** … 〜ということ\nI think **that** he is right.\nI know **that** she lives in Kobe.\nこの that は **省略** できるよ。\nI think he is right.', say: ['I think that he is right.', 'I know she lives in Kobe.'], ask: choice('**I hope (　) you will like it.** の空所に入れてもよいのは？', 'that', ['what', 'if', 'who'], '「あなたが気に入ってくれるといいな」という文だよ。') },
                    { text: '**注意！** 時や条件を表す when・if の中では、未来のことも **現在形** で表す。\n○ If it **rains** tomorrow, we will stay home.\n× If it will rain tomorrow, ...', say: ['If it rains tomorrow, we will stay home.'], ask: choice(`**When he ${BLANK}, I will tell him.**`, 'comes', ['will come', 'came', 'coming'], '未来のことだけれど、when の中だから現在形だよ。') },
                ],
                questions: [
                    fillIn([['_ I was ten, I lived in Sendai.', 'When', ['If', 'Because', 'That'], '10才のとき、わたしは仙台に住んでいました。', '「〜のとき」は when だね。'], ['I like summer _ I can swim.', 'because', ['if', 'so', 'but'], '泳げるので、わたしは夏が好きです。', '後ろに理由が来ているね。'], ['_ you are hungry, eat this.', 'If', ['Because', 'That', 'So'], 'おなかがすいているなら、これを食べて。', '条件を表す if だよ。'], ['It was cold, _ I closed the window.', 'so', ['because', 'if', 'when'], '寒かったので、窓を閉めました。', '後ろに結果が来ているから so だよ。']]),
                    fillIn([['I think _ English is interesting.', 'that', ['what', 'if', 'because'], 'わたしは英語はおもしろいと思います。', 'この that は省略もできるよ。'], ['If it _ sunny tomorrow, let\'s go hiking.', 'is', ['will be', 'was', 'be'], '明日晴れたら、ハイキングに行こう。', 'if の中は、未来のことでも現在形だよ。'], ['He was reading when I _ him.', 'called', ['call', 'will call', 'calling'], '電話したとき、彼は本を読んでいました。', '過去の話だから called だね。']]),
                    reply([['Why do you study English?', 'Because I want to work abroad.', ['So I want to work abroad.', 'Yes, I do.', 'If I work abroad.'], '理由を答えるときは Because だね。'], ['Do you think it will rain?', 'Yes, I think so.', ['Yes, I think it.', 'Yes, it is so.', 'Yes, I\'m rain.'], 'I think so. で「そう思います」。']]),
                    arrange([['I|think|this|movie|is|great.', 'この映画はすばらしいと思います。', 'think の後の that を省略しているよ。'], ['Call|me|when|you|arrive.', '着いたら電話してください。', 'when の後は、主語、動詞の順だよ。'], ['Because|he|is|kind,|everyone|likes|him.', '彼は親切なので、みんな彼が好きです。', 'Because が前のときは、コンマで区切るよ。']]),
                    hear([['If you are tired, go to bed.', 'つかれているなら、ねなさい。'], ['When I was tired, I went to bed.', 'つかれていたとき、わたしはねました。'], ['I went to bed because I was tired.', 'つかれていたので、わたしはねました。'], ['I know that you are tired.', 'あなたがつかれていると知っています。']]),
                    choice('**I didn\'t go out because it was raining.** と同じ内容は？', 'It was raining, so I didn\'t go out.', ['I didn\'t go out, so it was raining.', 'If I go out, it rains.', 'It was raining because I didn\'t go out.'], 'because の後が理由、so の後が結果だよ。'),
                    choice('**when** を文の初めに使うとき、2つの文の間に付ける記号は？', ',（コンマ）', ['.（ピリオド）', '?', '!'], 'When I came home, 〜 のように区切るよ。'),
                ],
            },
            {
                id: 'there', emoji: '🏘️', title: 'There is a park.', goal: '「〜があります」', foe: '🏘️ ゼアイズハウス',
                lesson: [
                    { text: '「〜がある・いる」は **There is / There are**。\n後の名詞が **単数なら is、複数なら are**。\n**There is** a park near my house.\n**There are** two cats on the sofa.', say: ['There is a park near my house.', 'There are two cats on the sofa.'], ask: choice(`**There ${BLANK} some eggs in the box.**`, 'are', ['is', 'am', 'be'], 'eggs は複数だから are だね。') },
                    { text: '**疑問文** は There と be動詞を入れかえる。\n**Is there** a bank around here? — Yes, **there is**. / No, **there isn\'t**.\n**How many** students **are there** in your class?\n**過去** なら There **was** / There **were** だよ。', say: ['Is there a bank around here?', 'Yes, there is.', 'How many students are there in your class?'] },
                    { text: '**場所を表すことば**\n**in** … 中に　**on** … （ふれて）上に　**under** … 下に\n**near** … 近くに　**by** … そばに　**in front of** … 前に\n**between A and B** … AとBの間に', say: ['in front of the station', 'between the bank and the library'], ask: choice('**on the wall** の意味は？', 'かべに（ふれて）', ['かべの中に', 'かべの下に', 'かべの後ろに'], 'on は、上だけでなく「ふれている」ことを表すんだ。') },
                    { text: '**注意！** 相手も知っている **特定の物** には、There is を使わない。\n× There is my bag on the desk.\n○ **My bag is** on the desk.\n「初めて話に出す物」に使う、と覚えよう。' },
                ],
                questions: [
                    fillIn([['There _ a big tree in the park.', 'is', ['are', 'were', 'be'], '公園に大きな木があります。', 'a tree で単数だね。'], ['There _ many people at the festival yesterday.', 'were', ['was', 'are', 'is'], '昨日、祭りにはたくさんの人がいました。', 'people は複数、過去だから were。'], ['There _ any milk in the glass.', 'isn\'t', ['aren\'t', 'don\'t', 'weren\'t'], 'コップに牛乳は少しもありません。', 'milk は数えられないので、単数あつかいだよ。'], ['_ there any questions?', 'Are', ['Is', 'Do', 'Was'], '何か質問はありますか。', 'questions は複数だね。']]),
                    fillIn([['The cat is sleeping _ the chair. It isn\'t on it.', 'under', ['on', 'of', 'to'], 'ねこはいすの下でねています。', '「下に」は under だよ。'], ['The shop is _ the bank and the hotel.', 'between', ['in', 'on', 'under'], '店は銀行とホテルの間にあります。', 'between A and B だよ。'], ['There is a picture _ the wall.', 'on', ['in', 'to', 'of'], 'かべに絵がかかっています。', 'かべにふれているから on。']]),
                    reply([['Is there a post office near here?', 'Yes, there is.', ['Yes, it is.', 'Yes, there are.', 'Yes, this is.'], 'Is there 〜? には there で答えるよ。'], ['How many rooms are there in the house?', 'There are five.', ['Yes, there are.', 'It is five.', 'They have fives.'], '数を答えるよ。']]),
                    arrange([['There|are|seven|days|in|a|week.', '1週間は7日あります。', '日数を言うときにも使えるよ。'], ['Is|there|a|hospital|around|here?', 'このあたりに病院はありますか。', 'Is が先頭だね。'], ['There|was|an|old|castle|here.', 'ここに古い城がありました。', '過去だから was だよ。']]),
                    hear([['There is a bird in the tree.', '木に鳥が1{羽|わ}います。'], ['There are some birds in the tree.', '木に鳥が何{羽|わ}かいます。'], ['There were no birds in the tree.', '木に鳥は1{羽|わ}もいませんでした。'], ['Is there a bird in the tree?', '木に鳥はいますか。']]),
                    choice('「あなたのかぎは机の上にあります。」は？', 'Your key is on the desk.', ['There is your key on the desk.', 'There are your key on the desk.', 'Your key has on the desk.'], '特定の物（あなたのかぎ）には、There is を使わないよ。'),
                    choice('**There are no classes today.** の意味は？', '今日は授業がない', ['今日は授業がたくさんある', '今日は教室がせまい', '今日は授業がむずかしい'], 'no 〜 で「1つも〜ない」だよ。'),
                ],
            },
            {
                id: 'svoo', emoji: '🎁', title: 'I gave her a present.', goal: '「人に」「物を」の順番', foe: '🎁 プレゼントボックル',
                lesson: [
                    { text: '「(人)に(物)を〜する」は、**動詞 + 人 + 物** の順。\nI **gave her a present**.（彼女にプレゼントを）\nMr. Ito **teaches us math**.（わたしたちに数学を）\ngive・show・teach・tell・send・buy・make などで使うよ。', say: ['I gave her a present.', 'Mr. Ito teaches us math.', 'She showed me her album.'], ask: say('He told me a story.', choice('「彼はわたしに話をしてくれた。」は？', 'He told me a story.', ['He told a story me.', 'He me told a story.', 'He told my a story.'], '人（me）が先、物（a story）が後だよ。')) },
                    { text: '**物を先に言うとき** は、人の前に **to** か **for** を置く。\nI gave a present **to** her.\nI bought a cake **for** her.', fig: F => F.table([['to を使う', 'for を使う'], ['give, show, teach, tell, send', 'buy, make, cook'], ['相手に届ける動き', '相手のためにする動き']]), ask: choice(`**My father made a chair ${BLANK} me.**`, 'for', ['to', 'at', 'on'], 'make は「〜のために」だから for だよ。') },
                    { text: '**「〜に見える・聞こえる」**\n**look** + 形容詞 … You **look tired**.（つかれて見える）\n**sound** + 形容詞 … That **sounds good**.（よさそうに聞こえる）\n**become** … She **became a singer**.（〜になる）\n主語とイコールの関係になるよ（You = tired）。', say: ['You look tired.', 'That sounds good.', 'She became a singer.'], test: { yes: '「〜に見える」', no: '「〜を見る」', items: [['😊', 'He looks happy.', true, '後ろが形容詞だね'], ['🐦', 'Look at that bird.', false, 'look at 〜 は「〜を見る」'], ['🧥', 'You look nice in that coat.', true, 'そのコート、似合うね'], ['📖', 'She is looking at a map.', false, '地図を見ている']] } },
                ],
                questions: [
                    fillIn([['Can you show _ the photo?', 'me', ['my', 'I', 'mine'], 'わたしに写真を見せてくれますか。', '「〜に」は、me・him・her・us・them だよ。'], ['She sent a letter _ him.', 'to', ['for', 'at', 'of'], '彼女は彼に手紙を送りました。', 'send は、to を使うよ。'], ['I\'ll buy ice cream _ you.', 'for', ['to', 'at', 'of'], 'きみにアイスを買ってあげるよ。', 'buy は、for を使うよ。'], ['You _ sleepy.', 'look', ['look at', 'see', 'watch'], 'あなたはねむそうに見えます。', '後ろが形容詞なので look だけだよ。']]),
                    arrange([['My|aunt|gave|me|this|watch.', 'おばはわたしにこのうで時計をくれました。', '人、物の順だよ。'], ['Please|tell|us|your|idea.', 'わたしたちにあなたの考えを教えてください。', 'tell 人 物 だね。'], ['That|sounds|like|a|good|plan.', 'それはよい計画のようですね。', '名詞が続くときは sound like だよ。']]),
                    choice('**I gave Tom a book.** と同じ意味は？', 'I gave a book to Tom.', ['I gave a book for Tom.', 'I gave Tom to a book.', 'Tom gave me a book.'], '物を先に言うと、to Tom になるね。'),
                    choice('**She made us lunch.** と同じ意味は？', 'She made lunch for us.', ['She made lunch to us.', 'We made her lunch.', 'She made us for lunch.'], 'make は for を使うんだ。'),
                    reply([['You look happy. What happened?', 'I got a letter from my friend.', ['Yes, I look.', 'I look at you.', 'I am a letter.'], 'うれしい理由を答えているね。'], ['How about having a picnic?', 'That sounds great!', ['That looks at great!', 'I sound great!', 'It is a sound.'], '「それはいいね」という定番の返事だよ。']]),
                    hear([['He gave me some flowers.', '彼はわたしに花をくれました。'], ['I gave him some flowers.', 'わたしは彼に花をあげました。'], ['He looks like his father.', '彼は父親に似ています。'], ['He became a teacher.', '彼は先生になりました。']]),
                    choice('**The soup smells good.** の意味は？', 'スープはよいにおいがする', ['スープのにおいをかぐ', 'スープはよく売れる', 'スープがさめている'], 'smell（におう）、taste（味がする）も、後に形容詞が来るよ。'),
                ],
            },
            {
                id: 'hikaku', emoji: '📏', title: 'taller than you', goal: '2つを比べる', foe: '📏 クラベールジャイアント',
                lesson: [
                    { text: '「A は B より〜」は、**形容詞 + er + than**。これを **比較級** という。\nKen is **taller than** Tom.\n副詞でも同じ。I can run **faster than** you.', say: ['Ken is taller than Tom.', 'I can run faster than you.'], ask: choice(`**China is ${BLANK} than Japan.**`, 'larger', ['large', 'largest', 'more large'], '2つを比べているから、比較級だね。') },
                    { text: '**長い語** は、前に **more** を置く。\nbeautiful → **more** beautiful、difficult → **more** difficult\n\n**つづりに注意**', fig: F => F.table([['もとの語', '比較級', 'ルール'], ['large', 'larger', 'e で終わる語は r だけ'], ['easy', 'easier', 'y を i に変えて er'], ['big', 'bigger', '最後の字を重ねて er'], ['good', 'better', '不規則'], ['many / much', 'more', '不規則']]) },
                    { text: '**as 〜 as …** … …と同じくらい〜\nI am **as tall as** my mother.\n**not as 〜 as …** … …ほど〜ではない\nThis bag is **not as heavy as** that one.\nas と as の間は、**もとの形** だよ。', say: ['I am as tall as my mother.', 'This bag is not as heavy as that one.'], ask: choice('**Tom is not as old as Ken.** から分かるのは？', 'ケンのほうが年上', ['トムのほうが年上', '2人は同じ年', 'どちらか分からない'], '「トムはケンほど年を取っていない」だから、ケンが上だね。') },
                    { text: '**どちらが？** とたずねよう。\n**Which is** hotter, July **or** August?\n**Which do you like better**, tea **or** coffee? — I like tea **better**.', say: ['Which is hotter, July or August?', 'Which do you like better, tea or coffee?', 'I like tea better.'] },
                ],
                questions: [
                    ...[0, 1].map(() => change(COMPARE, w => `**${w}** の比較級は？`)),
                    fillIn([['My bag is _ than yours.', 'bigger', ['big', 'biggest', 'more big'], 'わたしのかばんはあなたのより大きいです。', 'than があるから比較級だよ。'], ['This book is _ interesting than that one.', 'more', ['most', 'very', 'as'], 'この本はあの本よりおもしろいです。', '長い語は more だね。'], ['She sings as _ as you.', 'well', ['better', 'best', 'good'], '彼女はあなたと同じくらい上手に歌います。', '動詞をくわしくするから、副詞の well だよ。'], ['It is hotter today _ yesterday.', 'than', ['as', 'then', 'of'], '今日は昨日より暑いです。', '「〜より」は than。then とまちがえないようにね。']]),
                    reply([['Which is longer, this pen or that pencil?', 'This pen is.', ['Yes, it is.', 'Because it is long.', 'This pen does.'], 'Which には、Yes / No で答えないよ。'], ['Which do you like better, dogs or cats?', 'I like dogs better.', ['Yes, I do.', 'Dogs like me.', 'I am a dog.'], 'like 〜 better で「〜のほうが好き」。']]),
                    arrange([['He|is|two|years|older|than|me.', '彼はわたしより2才年上です。', '差は、比較級の前に置くよ。'], ['Mio|gets|up|earlier|than|her|sister.', 'ミオは姉より早く起きます。', 'early は earlier になるよ。'], ['This|question|is|more|difficult|than|that.', 'この問題はあれよりむずかしいです。', 'more difficult だね。']]),
                    hear([['Ken is taller than Aki.', 'ケンはアキより背が高いです。'], ['Ken is as tall as Aki.', 'ケンはアキと同じくらいの背の高さです。'], ['Ken is not as tall as Aki.', 'ケンはアキほど背が高くありません。'], ['Ken is older than Aki.', 'ケンはアキより年上です。']]),
                    choice('「バスは電車ほど速くない。」は？', 'The bus is not as fast as the train.', ['The bus is faster than the train.', 'The train is not as fast as the bus.', 'The bus is as fast as the train.'], 'not as 〜 as … で「…ほど〜でない」。'),
                ],
            },
            {
                id: 'saijokyu', emoji: '🏆', title: 'the best in the world', goal: 'いちばんを言おう', foe: '🏆 ナンバーワンキング',
                lesson: [
                    { text: '3つ以上の中で「いちばん〜」は、**the + 形容詞 + est**。これを **最上級** という。\nMt. Fuji is **the highest** mountain **in** Japan.\n長い語は **the most** 〜。\nThis is **the most famous** song **of** the five.', say: ['Mt. Fuji is the highest mountain in Japan.', 'This is the most famous song of the five.'], ask: choice(`**Aki is the ${BLANK} of the three.**`, 'youngest', ['younger', 'young', 'most young'], '3人の中でいちばんだから、最上級だね。') },
                    { text: '**「〜の中で」の in と of**\n**in** + 場所・グループ … in Japan、in my class\n**of** + 数・仲間 … of the three、of all', test: { yes: 'in を使う', no: 'of を使う', items: [['🗾', '日本で', true, 'in Japan'], ['5️⃣', '5人の中で', false, 'of the five'], ['🏫', 'わたしのクラスで', true, 'in my class'], ['🌐', 'すべての中で', false, 'of all']] } },
                    { text: '**変化をまとめよう**', fig: F => F.table([['もとの語', '比較級', '最上級'], ['tall', 'taller', 'tallest'], ['big', 'bigger', 'biggest'], ['popular', 'more popular', 'most popular'], ['good / well', 'better', 'best'], ['many / much', 'more', 'most'], ['bad', 'worse', 'worst']]) },
                    { text: '**いちばん好き** … like 〜 **the best**\nI like math **the best** of all subjects.\n**one of the + 最上級 + 複数の名詞** … 最も〜なうちの1つ\nKyoto is **one of the most popular cities** in Japan.', say: ['I like math the best of all subjects.', 'Kyoto is one of the most popular cities in Japan.'], ask: choice(`**Tennis is one of the most popular ${BLANK}.**`, 'sports', ['sport', 'a sport', 'the sport'], '「いくつかあるうちの1つ」だから、複数の名詞だよ。') },
                ],
                questions: [
                    fillIn([['This is the _ building in our city.', 'tallest', ['taller', 'tall', 'most tall'], 'これはわたしたちの市でいちばん高い建物です。', 'the と in our city があるから、最上級だね。'], ['She is the best player _ the team.', 'in', ['of', 'than', 'as'], '彼女はチームでいちばんの選手です。', 'team はグループだから in だよ。'], ['He runs the fastest _ the four.', 'of', ['in', 'than', 'as'], '彼は4人の中でいちばん速く走ります。', '数だから of だね。'], ['This is the _ important rule.', 'most', ['more', 'best', 'very'], 'これがいちばん大切な規則です。', 'important は長い語なので most。']]),
                    ...[0, 1].map(() => change([['good', 'best', ['goodest', 'better', 'most good'], 'good、better、best だよ。'], ['bad', 'worst', ['baddest', 'worse', 'most bad'], 'bad、worse、worst だよ。'], ['happy', 'happiest', ['happyest', 'happier', 'most happy'], 'y を i に変えて est。'], ['hot', 'hottest', ['hotest', 'hotter', 'most hot'], '最後の t を重ねるよ。'], ['useful', 'most useful', ['usefulest', 'more useful', 'usefullest'], 'ful で終わる語は、most を使うよ。'], ['nice', 'nicest', ['niceest', 'nicer', 'most nice'], 'e で終わる語は、st だけだよ。']], w => `**${w}** の最上級は？`)),
                    reply([['What subject do you like the best?', 'I like science the best.', ['Yes, I like science.', 'Science is better than you.', 'I am the best.'], 'like 〜 the best で「いちばん好き」。'], ['Who is the oldest in your family?', 'My grandmother is.', ['Yes, she is.', 'My grandmother does.', 'She is older.'], 'Who is 〜? には、〜 is. で答えられるよ。']]),
                    arrange([['February|is|the|shortest|month|of|all.', '2月はすべての中でいちばん短い月です。', 'the shortest month の順だよ。'], ['This|is|the|most|exciting|game.', 'これがいちばんわくわくする試合です。', 'the most exciting だね。'], ['Who|sings|the|best|in|your|class?', 'あなたのクラスでだれがいちばん上手に歌いますか。', 'well の最上級も best だよ。']]),
                    hear([['He is the tallest in his class.', '彼はクラスでいちばん背が高いです。'], ['He is taller than his brother.', '彼は兄より背が高いです。'], ['He is one of the best players.', '彼は最もよい選手の1人です。'], ['He likes soccer the best.', '彼はサッカーがいちばん好きです。']]),
                    choice('ほぼ同じ意味になるのは？\n**Ken is the tallest boy in the class.**', 'Ken is taller than any other boy in the class.', ['Ken is as tall as the other boys.', 'Ken is not as tall as the other boys.', 'The other boys are taller than Ken.'], '「ほかのどの男子よりも高い」だね。'),
                ],
            },
            {
                id: 'ukemi', emoji: '🏰', title: 'This was built in 1600.', goal: '「〜される」の文', foe: '🏰 サレルキャッスル',
                lesson: [
                    { text: '「〜される・〜された」は、**be動詞 + 過去分詞**。これを **受け身** という。\nEnglish **is spoken** in many countries.\nThis temple **was built** in 1600.\n時は **be動詞** で表すよ。', say: ['English is spoken in many countries.', 'This temple was built in 1600.'], ask: choice(`**This car ${BLANK} made in Japan last year.**`, 'was', ['is', 'did', 'has'], '去年のことだから was だね。') },
                    { text: '**だれによって** かは、**by** 〜 で表す。\nMany people love this song. （みんなが、この歌を愛している）\n→ This song **is loved by** many people.\nもとの「〜を」が、主語になるよ。', say: ['This song is loved by many people.'], ask: choice('**Aki wrote this letter.** を受け身にすると？', 'This letter was written by Aki.', ['This letter wrote by Aki.', 'This letter is written Aki.', 'Aki was written this letter.'], '過去の文だから、was written だね。') },
                    { text: '**過去分詞** … 規則動詞は、過去形と同じ（used、played）。不規則動詞は、覚えよう！', fig: F => F.table([['原形', '過去形', '過去分詞'], ['make', 'made', 'made'], ['write', 'wrote', 'written'], ['speak', 'spoke', 'spoken'], ['see', 'saw', 'seen'], ['know', 'knew', 'known'], ['read', 'read', 'read']]) },
                    { text: '**疑問文・否定文** は、be動詞の文と同じ。\n**Is** this room **used** every day? — No, it **isn\'t**.\nThis room **isn\'t used** on Sundays.\n\n**by 以外** も覚えよう。\nbe known **to**（〜に知られている）\nbe covered **with**（〜でおおわれている）\nbe made **of**（木など、見て分かる材料でできている）', say: ['Is this room used every day?', 'The mountain is covered with snow.', 'This desk is made of wood.'] },
                ],
                questions: [
                    ...[0, 1].map(() => change(PARTICIPLE, w => `**${w}** の過去分詞は？`)),
                    fillIn([['This picture was _ by my sister.', 'painted', ['paint', 'painting', 'paints'], 'この絵はわたしの姉がかきました。', '「かかれた」だから過去分詞だよ。'], ['Soccer _ played all over the world.', 'is', ['does', 'has', 'are'], 'サッカーは世界中でプレーされています。', '主語が単数なので is だね。'], ['The top of the mountain is covered _ snow.', 'with', ['to', 'of', 'at'], '山の頂上は雪でおおわれています。', 'be covered with で覚えよう。'], ['These cookies _ made by Tom yesterday.', 'were', ['was', 'are', 'did'], 'これらのクッキーは昨日トムが作りました。', '複数で過去だから were。']]),
                    reply([['Was this book written by Soseki?', 'Yes, it was.', ['Yes, he was.', 'Yes, it did.', 'Yes, it wrote.'], 'be動詞の疑問文だから、be動詞で答えるよ。'], ['When was the bridge built?', 'It was built in 1998.', ['Yes, it was.', 'It built in 1998.', 'By many people.'], 'When だから、年を答えるね。']]),
                    arrange([['What|language|is|spoken|in|Brazil?', 'ブラジルでは何語が話されていますか。', 'What language がひとまとまりで主語だよ。'], ['The|window|was|broken|by|the|wind.', '窓は風でこわされました。', 'break、broke、broken だね。'], ['This|story|is|not|known|to|children.', 'この話は子どもたちに知られていません。', 'be known to だよ。']]),
                    hear([['This cake was made by Yuki.', 'このケーキはユキが作りました。'], ['Yuki is making a cake.', 'ユキはケーキを作っています。'], ['This cake is loved by children.', 'このケーキは子どもたちに愛されています。'], ['Is this cake eaten in France?', 'このケーキはフランスで食べられていますか。']]),
                    choice('受け身の文は？', 'The door was opened by Ken.', ['Ken was opening the door.', 'Ken opened the door.', 'Ken is going to open the door.'], 'be動詞+過去分詞だよ。was opening は、過去進行形。'),
                ],
            },
            {
                id: 'bamen', emoji: '🗺️', title: '場面で話そう（道案内・電話・買い物）', goal: '町で使える英語', foe: '🗺️ ミチアンナイダー',
                lesson: [
                    { text: '**道案内**\n**Excuse me. How can I get to** the museum?（どう行けますか）\n**Go straight.**（まっすぐ行って）\n**Turn left at** the second corner.（2つ目の角を左に）\n**You\'ll see it on your right.**（右側に見えます）', say: ['Excuse me. How can I get to the museum?', 'Go straight.', 'Turn left at the second corner.', 'You\'ll see it on your right.'], ask: choice('**Turn right at the first corner.** の意味は？', '最初の角を右に曲がって', ['最初の角を左に曲がって', '2つ目の角を右に曲がって', 'まっすぐ行って'], 'first は1番目、right は右だよ。') },
                    { text: '**電車やバス**\n**Which train goes to** Ueno?（どの電車が行きますか）\n**Take** the Blue Line.（乗ってください）\n**Change trains at** Tokyo.（乗りかえて）\n**How long does it take?** — **It takes** ten minutes.（10分かかります）', say: ['Which train goes to Ueno?', 'Take the Blue Line.', 'Change trains at Tokyo.', 'How long does it take?', 'It takes ten minutes.'] },
                    { text: '**電話**\nHello. **This is** Mio. **May I speak to** Ken, please?\n**Speaking.**（わたしです）\nSorry, he\'s out now. **Can I take a message?**（伝言をうかがいましょうか）\nI\'ll **call back** later.（後でかけ直します）', say: ['May I speak to Ken, please?', 'Speaking.', 'Can I take a message?', 'I\'ll call back later.'] },
                    { text: '**買い物**\n**May I help you?**（いらっしゃいませ）\n**I\'m looking for** a T-shirt.（さがしています）\n**Do you have a smaller one?**（もっと小さいのは？）\n**Can I try it on?**（試着できますか）\n**I\'ll take it.**（これにします）', say: ['May I help you?', 'I\'m looking for a T-shirt.', 'Do you have a smaller one?', 'Can I try it on?', 'I\'ll take it.'], ask: choice('**I\'m just looking.** は、どんなときに言う？', '見ているだけのとき', ['買うと決めたとき', '道をたずねるとき', '電話を切るとき'], '「見ているだけです」という、便利なことばだよ。') },
                ],
                questions: [
                    reply([['Excuse me. How can I get to the station?', 'Go straight and turn right.', ['I like the station.', 'It\'s two hundred yen.', 'Yes, you can.'], '行き方を答えよう。'], ['How long does it take to the airport?', 'It takes about an hour.', ['It\'s 30 kilometers.', 'At seven o\'clock.', 'By bus.'], 'How long は、時間の長さだよ。'], ['How much is this cap?', 'It\'s 1,500 yen.', ['I have two caps.', 'It\'s very cool.', 'It\'s mine.'], 'How much は、ねだんだね。']]),
                    reply([['May I speak to Ms. Green, please?', 'Speaking.', ['I\'m speaking English.', 'Yes, you may speak.', 'You\'re welcome.'], '電話で「わたしです」という言い方だよ。'], ['May I help you?', 'Yes, please. I\'m looking for a hat.', ['You\'re welcome.', 'No, you may not.', 'Yes, I help you.'], 'お店の人のことばだよ。'], ['How do you like this blue one?', 'It\'s nice. I\'ll take it.', ['I take a bus.', 'Yes, I do blue.', 'By train.'], '買うと決めたときは I\'ll take it.']]),
                    order('電話の会話を、自然な順に並べよう。', ['Hello?', 'Hello. This is Emi. May I speak to Tom?', 'Sorry, he is out now.', 'OK. I\'ll call back later.', 'Thank you for calling. Bye.'], '相手がいないので、かけ直すことにしたんだね。'),
                    order('買い物の会話を、自然な順に並べよう。', ['May I help you?', 'Yes. I\'m looking for a bag.', 'How about this one?', 'It\'s nice, but it\'s too big.', 'Then, how about this smaller one?'], '店の人と客が、かわるがわる話しているね。'),
                    hear([['Turn left at the bank.', '銀行を左に曲がってください。'], ['Go straight to the bank.', '銀行までまっすぐ行ってください。'], ['The bank is on your left.', '銀行は左側にあります。'], ['The bank is next to the park.', '銀行は公園のとなりにあります。']]),
                    fillIn([['It _ ten minutes on foot.', 'takes', ['goes', 'makes', 'has'], '歩いて10分かかります。', '時間がかかるときは take だよ。'], ['Can I _ it on?', 'try', ['take', 'do', 'wear'], '試着してもいいですか。', 'try on で「試着する」。'], ['You\'ll see it _ your left.', 'on', ['in', 'at', 'to'], '左側に見えますよ。', 'on your left / right で覚えよう。']]),
                    choice('相手の言ったことが聞き取れなかったときは？', 'Pardon me?', ['Here you are.', 'Good job!', 'Never mind.'], 'Could you say that again? でもいいよ。'),
                    choice('「どこで乗りかえればいいですか。」は？', 'Where should I change trains?', ['Which train is cheap?', 'When does the train come?', 'Where is my train?'], '乗りかえるときは、2本の電車を使うので trains と複数になるよ。'),
                ],
            },
            {
                id: 'nikki', emoji: '🏞️', title: '日記を読もう', goal: '流れと気持ちをつかむ', foe: '🏞️ リバークリーナー',
                lesson: [
                    { text: '**日記を読むコツ**\n・いつ・どこで・だれが・何をした、をつかむ\n・**At first**（初めは）、**But**（しかし）など、流れの変わり目に注目\n・気持ちを表すことば（surprised、happy など）をさがす', passage: DIARY, say: ['Today I went to a river with my class to collect trash.'] },
                    { text: '**新しいことば**\n**collect** … 集める　**trash** … ごみ\n**plastic bottle** … ペットボトル　**firefly** … ほたる（複数は fireflies）\n**on my way home** … 帰り道で\n\n知らない単語も、前後から意味を考えてみよう。', passage: DIARY, ask: choice('**At first** の後に、続くことが多い流れは？', '初めの気持ちが、後で変わる', ['最後の結論が来る', '例が並ぶ', '質問が来る'], '「初めは〜だった。でも…」という流れだね。') },
                    { text: '**代名詞が指すものを、確かめよう**\n**he**・**it**・**them** が出てきたら、前の文にもどって、何のことかを考える。\n「fireflies … **them**」のように、数（単数・複数）が合うものをさがすといいよ。\n\n声に出して、まとまりごとに区切りながら読んでみよう。', passage: DIARY, say: ['When I was a child, there were many fireflies here.', 'I want to see them again.'] },
                ],
                questions: withPassage(DIARY, [
                    choice('Sakura が川へ行った目的は？', 'ごみを集めるため', ['魚をつるため', '泳ぐため', 'ほたるを見るため'], 'to collect trash（ごみを集めるために）とあるね。'),
                    choice('Why didn\'t Sakura want to go at first?', 'Because it was very hot.', ['Because it was raining.', 'Because she was sick.', 'Because she was busy.'], 'At first の文に、because があるよ。'),
                    choice('What surprised Sakura?', 'There were many plastic bottles in the river.', ['There were many fish in the river.', 'The old man was swimming.', 'There were many fireflies.'], 'surprised の後の文に書かれているね。'),
                    choice('How long did they work?', 'For two hours.', ['For one hour.', 'At two o\'clock.', 'For two days.'], 'We worked for two hours. とあるよ。'),
                    choice('お年寄りの男の人の願いは？', 'もう一度、この川でほたるを見ること', ['新しいつりざおを買うこと', '川で泳ぐこと', '子どもにもどること'], 'I want to see them again. の them は、fireflies だよ。'),
                    choice('**them**（again の前）が指すのは？', 'fireflies', ['bottles', 'children', 'words'], '前の文の、複数の名詞をさがそう。'),
                    choice('来月のクラスの予定は？', '川をもう一度きれいにする', ['海へ行く', 'ほたるを買う', '学校をそうじする'], 'we are going to clean the river again だね。'),
                    choice('最後の文から分かる、Sakura の気持ちの変化は？', '自分から、人をさそうほどやる気になった', ['もう行きたくなくなった', '兄に、おこっている', '川がこわくなった'], '初めは行きたくなかったのに、大きな変化だね。'),
                ]),
            },
            {
                id: 'speech', emoji: '🎤', title: 'スピーチを読もう', goal: '伝えたいことを、見つける', foe: '🎤 テヌグイマスター',
                lesson: [
                    { text: '**スピーチの組み立て**\n**初め** … 聞き手への問いかけ、話題の紹介\n**中** … 説明、例、自分の体験\n**終わり** … 自分の考え（I think 〜 because …）\n\nいちばん伝えたいことは、**初めか終わり** にあることが多いよ。', passage: SPEECH, say: ['Do you know this small cloth?', 'It is called a tenugui.'], ask: choice('話し手の考えが書かれている文の目印は？', 'I think', ['Last year', 'There are', 'It is called'], '最後の段落にあるね。') },
                    { text: '**新しいことば**\n**cloth** … 布　**be called 〜** … 〜とよばれる\n**period** … 時代　**thin** … うすい（thinner は比較級）\n**dry** … かわく　**wrap** … 包む\n**light** … 軽い　**useful** … 役に立つ', passage: SPEECH },
                    { text: '**自分のスピーチを作ってみよう**\n1. **Do you know 〜?** で問いかける\n2. **It is 〜.** **It is used 〜.** で説明する\n3. **Last year, I 〜.** で体験を話す\n4. **I think 〜 because …** で考えをまとめる\n\nあなたなら、何を紹介する？', passage: SPEECH, say: ['I think a tenugui is one of the best presents.'] },
                ],
                questions: withPassage(SPEECH, [
                    choice('What is a tenugui?', 'A traditional Japanese towel', ['A Japanese lunch box', 'A Brazilian picture', 'A kind of fish'], '2つ目と3つ目の文に、説明があるね。'),
                    choice('手ぬぐいが、ふつうのタオルより早くかわく理由は？', 'うすいから', ['小さいから', '新しいから', '高いから'], 'They are thinner 〜, so they dry faster. だね。'),
                    choice('スピーチで、手ぬぐいの使い方として出てきたのは？', '弁当箱を包む', ['かばんを作る', 'まどをふく', '火をおこす'], 'wrap a lunch box とあるよ。'),
                    choice('話し手が Leo に手ぬぐいをあげたのは、なぜ？', 'ブラジルへ帰るところだったから', ['誕生日だったから', 'かぜをひいていたから', '魚が好きだったから'], 'He was going back to Brazil. だね。'),
                    choice('Where is Leo\'s tenugui now?', 'On the wall of his room.', ['In his lunch box.', 'At the school.', 'In the river.'], '最後から2つ目の段落に書かれているよ。'),
                    choice('話し手が、いちばん伝えたいことは？', '手ぬぐいは、とてもよいおくり物だ', ['ブラジルは、遠い国だ', '江戸時代は、くらしにくかった', 'タオルは、使わないほうがよい'], '最後の文の I think 〜 に、考えがまとまっているね。'),
                    choice('**Tenugui were used by many people** の意味は？', '手ぬぐいは、多くの人に使われた', ['手ぬぐいは、多くの人を使った', '多くの人は、手ぬぐいを使わなかった', '手ぬぐいは、多くの人が作った'], '受け身の過去の文だよ。'),
                    order('スピーチの流れの順に並べよう。', ['問いかけ', '歴史の説明', '使い方の紹介', '自分の体験', '考えのまとめ'], 'このまま、自分のスピーチにも使えるね。'),
                ]),
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
