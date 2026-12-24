/** 中学1年 英語（学習指導要領の「外国語」のうち、中学校の最初に学ぶ文の形に合わせた書き下ろし） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { choice, number, order, withPassage, say, listen } = Kit;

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

    const PLURAL = [
        ['book', 'books', ['bookes', 'book', 'bookies'], 'ふつうは、そのまま s を付けるよ。'], ['box', 'boxes', ['boxs', 'boxies', 'box'], 'x で終わる語には es を付けるよ。'], ['class', 'classes', ['classs', 'class', 'classies'], 's で終わる語には es を付けるよ。'],
        ['city', 'cities', ['citys', 'cityes', 'city'], '「子音字+y」は、y を i に変えて es。'], ['boy', 'boys', ['boies', 'boyes', 'boy'], '「母音字（a, i, u, e, o）+y」は、そのまま s でいいよ。'], ['child', 'children', ['childs', 'childes', 'childrens'], '不規則に変わる名詞だよ。'],
        ['man', 'men', ['mans', 'manes', 'mens'], '不規則に変わる名詞だよ。'], ['knife', 'knives', ['knifes', 'knifs', 'knife'], 'fe で終わる語は、ves に変わることが多いよ。'], ['watch', 'watches', ['watchs', 'watchies', 'watch'], 'ch で終わる語には es を付けるよ。'],
    ];
    const THIRD = [
        ['play', 'plays', ['plaies', 'playes', 'play'], '「母音字+y」は、そのまま s。'], ['study', 'studies', ['studys', 'studyes', 'study'], '「子音字+y」は、y を i に変えて es。'], ['go', 'goes', ['gos', 'goies', 'go'], 'o で終わる go は、es を付けるよ。'], ['watch', 'watches', ['watchs', 'watchies', 'watch'], 'ch で終わるので es。'],
        ['have', 'has', ['haves', 'have', 'hases'], 'have だけは、特別に has になるよ。'], ['teach', 'teaches', ['teachs', 'teachies', 'teach'], 'ch で終わるので es。'], ['wash', 'washes', ['washs', 'washies', 'wash'], 'sh で終わるので es。'], ['like', 'likes', ['likees', 'like', 'likies'], 'そのまま s を付けるよ。'],
    ];
    const ING = [
        ['play', 'playing', ['plaing', 'playying', 'plays'], 'そのまま ing を付けるよ。'], ['make', 'making', ['makeing', 'makking', 'makes'], 'e で終わる語は、e を取って ing。'], ['run', 'running', ['runing', 'runeing', 'runs'], '「短い母音+子音字」で終わる語は、最後の字を重ねて ing。'],
        ['swim', 'swimming', ['swiming', 'swimeing', 'swims'], '最後の m を重ねるよ。'], ['write', 'writing', ['writeing', 'writting', 'writes'], 'e を取って ing。t は重ねないよ。'], ['study', 'studying', ['studing', 'studiing', 'studies'], 'y で終わる語も、そのまま ing だよ。'], ['sit', 'sitting', ['siting', 'siteing', 'sits'], '最後の t を重ねるよ。'],
    ];
    const PAST = [
        ['play', 'played', ['plaied', 'playd', 'plays'], '「母音字+y」は、そのまま ed。'], ['use', 'used', ['useed', 'usied', 'uses'], 'e で終わる語は、d だけを付けるよ。'], ['study', 'studied', ['studyed', 'studed', 'studies'], '「子音字+y」は、y を i に変えて ed。'], ['stop', 'stopped', ['stoped', 'stopd', 'stops'], '最後の p を重ねて ed。'],
        ['go', 'went', ['goed', 'goes', 'gone'], '不規則に変わる動詞だよ。'], ['have', 'had', ['haved', 'has', 'haded'], '不規則に変わる動詞だよ。'], ['see', 'saw', ['seed', 'sees', 'sawed'], '不規則に変わる動詞だよ。'], ['eat', 'ate', ['eated', 'eats', 'ated'], '不規則に変わる動詞だよ。'],
        ['make', 'made', ['maked', 'makes', 'maded'], '不規則に変わる動詞だよ。'], ['buy', 'bought', ['buyed', 'buys', 'boughted'], 'gh は発音しないよ。'], ['come', 'came', ['comed', 'comes', 'camed'], '不規則に変わる動詞だよ。'], ['write', 'wrote', ['writed', 'writes', 'wroted'], '不規則に変わる動詞だよ。'],
    ];

    const MAIL = 'Hi, Emma.\nHow are you? I\'m Haruto. I live in Kobe, Japan.\nI\'m on the basketball team at school. We practice on Tuesdays and Fridays.\nMy sister Mio is five years old. She likes animals, and she draws pictures of cats every day.\nLast Sunday, we went to the zoo. Mio saw a red panda for the first time. She was very happy.\nDo you have any pets? Please write to me soon.\nHaruto';
    const STORY = 'It was Saturday morning. Ken was at the station with his grandmother\'s birthday present.\n"Where is my ticket?" He looked in his bag, but it was not there.\nA girl came to him. "Is this your ticket? It was under the bench."\n"Yes! Thank you very much!"\nKen got on the train. He sat down and looked at his hands.\nHe had the ticket. But he did not have the present!\nThen he looked out of the window. The girl was running to the train with a big box.';

    const course = {
        id: 'english-7',
        boss: '🐉 グラマードラゴン',
        units: [
            {
                id: 'be', emoji: '🙋', title: 'I am / You are / He is', goal: 'be動詞で「〜です」', foe: '🙋 ビードウシー',
                lesson: [
                    { text: '「A は B です」「A は〜にいます」と言うときに使う **am・are・is** を **be動詞** という。主語によって使い分けるよ。', say: ['I am Yuki.', 'You are kind.', 'He is my brother.', 'We are in Osaka.'], fig: F => F.table([['主語', 'be動詞', '短い形'], ['I', 'am', 'I\'m'], ['You / We / They・複数', 'are', 'You\'re / We\'re'], ['He / She / It・単数', 'is', 'He\'s / It\'s']]) },
                    { text: '**疑問文** は、be動詞を主語の前へ。\n**Are you** a student? — Yes, I **am**. / No, I\'**m not**.\n**否定文** は、be動詞の後に not。\nI am **not** hungry.', say: ['Are you a student?', 'Yes, I am.', 'I am not hungry.'], ask: say('Is she from Canada?', choice('「彼女はカナダ出身ですか。」は？', 'Is she from Canada?', ['She is from Canada?', 'Does she from Canada?', 'Are she from Canada?'], 'be動詞 is を、主語 she の前に出すよ。')) },
                    { text: 'be動詞の意味は「=（イコール）」と考えると分かりやすい。\n**Ken is tall.** … Ken = 背が高い\n**Ken and Mio are friends.** … 2人いるから **are**！', say: ['Ken is tall.', 'Ken and Mio are friends.'], ask: say('My parents are teachers.', choice(`**My parents ${BLANK} teachers.**`, 'are', ['is', 'am', 'be'], 'parents（両親）は2人だから are だね。')) },
                ],
                questions: [
                    fillIn([['I _ a junior high school student.', 'am', ['is', 'are', 'be'], 'わたしは中学生です。', 'I には am だよ。'], ['You _ a good singer.', 'are', ['is', 'am', 'be'], 'あなたは歌が上手です。', 'You には are だよ。'], ['Tom _ in the library.', 'is', ['am', 'are', 'be'], 'トムは図書館にいます。', 'Tom は1人なので is。「〜にいる」もbe動詞だよ。'], ['These books _ new.', 'are', ['is', 'am', 'be'], 'これらの本は新しいです。', '複数だから are だね。']]),
                    fillIn([['_ you busy now?', 'Are', ['Is', 'Do', 'Am'], 'あなたは今いそがしいですか。', 'busy はようすを表すことば。be動詞の疑問文だよ。'], ['_ this your pen?', 'Is', ['Are', 'Do', 'Does'], 'これはあなたのペンですか。', 'this は単数なので Is。'], ['I\'m _ tired.', 'not', ['no', 'don\'t', 'isn\'t'], 'わたしはつかれていません。', 'be動詞の後に not を置くよ。']]),
                    reply([['Are you a soccer fan?', 'Yes, I am.', ['Yes, I do.', 'Yes, you are.', 'Yes, it is.'], 'Are you 〜? には I am で答えるよ。'], ['Is Ms. Brown a teacher?', 'No, she isn\'t.', ['No, she doesn\'t.', 'No, I\'m not.', 'No, he isn\'t.'], 'Ms. は女の人に付けることば。she で答えるよ。'], ['Are Ken and Yuki in the gym?', 'Yes, they are.', ['Yes, he is.', 'Yes, we do.', 'Yes, it is.'], '2人なので they で答えるよ。']]),
                    arrange([['Is|he|your|brother?', '彼はあなたのお兄さんですか。', 'be動詞が先頭だね。'], ['We|are|not|from|China.', 'わたしたちは中国出身ではありません。', 'not は be動詞の後だよ。'], ['She|is|a|good|dancer.', '彼女はダンスが上手です。', '「上手なおどり手です」という言い方だよ。']]),
                    hear([['I am twelve years old.', 'わたしは12才です。'], ['You are very kind.', 'あなたはとても親切です。'], ['They are in the park.', '彼らは公園にいます。'], ['He is not my teacher.', '彼はわたしの先生ではありません。'], ['It is cold today.', '今日は寒いです。']]),
                    choice('**He\'s** は、何の短い形？', 'He is', ['He has been', 'His', 'He are'], '「\'」（アポストロフィ）は、字を省いた印だよ。'),
                    say('We are classmates.', choice('「わたしたちはクラスメートです。」は？', 'We are classmates.', ['We are classmate.', 'We is classmates.', 'Our are classmates.'], 'We は複数だから、classmates も複数の形にするよ。')),
                    choice('**My brother and I** の後のbe動詞は？', 'are', ['am', 'is', 'be'], '「兄とわたし」で2人。直前が I でも are だよ！'),
                ],
            },
            {
                id: 'do', emoji: '⚽', title: 'I play soccer.', goal: '一般動詞と do', foe: '⚽ ドゥードゥードリ',
                lesson: [
                    { text: 'be動詞以外の動詞を **一般動詞** という。\nplay（する）・like（好きだ）・have（持っている）・study（勉強する）など。\n英語の語順は **「だれが → どうする → 何を」** が基本だよ。', say: ['I play soccer.', 'I like music.', 'We have a dog.'], ask: say('I study English.', order('「わたしは英語を勉強します。」を英語の順に。', ['I', 'study', 'English.'], '日本語とちがって、動詞が先に来るよ。')) },
                    { text: '疑問文は、文の初めに **Do** を置く。\n**Do** you like tennis? — Yes, I **do**. / No, I **don\'t**.\n否定文は、動詞の前に **do not（don\'t）**。\nI **don\'t** eat breakfast.', say: ['Do you like tennis?', 'Yes, I do.', 'I don\'t eat breakfast.'] },
                    { text: '**be動詞と一般動詞は、いっしょに使わない！**\n× I am play tennis.\n○ I play tennis.\n「〜です・いる」ならbe動詞、「〜する」なら一般動詞、と考えよう。', test: { yes: 'be動詞を使う', no: '一般動詞を使う', items: [['😴', '「わたしはねむいです」', true, 'I am sleepy. だね'], ['🏃', '「わたしは毎日走ります」', false, 'I run every day. だね'], ['🏠', '「わたしは家にいます」', true, 'I am at home. だね'], ['🐕', '「わたしは犬を飼っています」', false, 'I have a dog. だよ']] } },
                    { text: 'ひん度を表すことばは、一般動詞の **前** に置くよ。\nI **always** walk to school.（いつも）\nI **usually** get up at six.（たいてい）\nI **sometimes** cook dinner.（ときどき）', say: ['I always walk to school.', 'I usually get up at six.', 'I sometimes cook dinner.'] },
                ],
                questions: [
                    fillIn([['I _ to music every day.', 'listen', ['am listen', 'hear', 'am'], 'わたしは毎日音楽を聞きます。', 'listen to 〜 で「〜を（耳をかたむけて）聞く」。'], ['We _ in Nagoya.', 'live', ['are live', 'lives', 'are'], 'わたしたちは名古屋に住んでいます。', 'live in 〜 で「〜に住んでいる」。'], ['I _ two cats.', 'have', ['am have', 'am', 'has'], 'わたしはねこを2ひき飼っています。', 'have は「飼っている」の意味でも使うよ。']]),
                    fillIn([['_ you play the guitar?', 'Do', ['Are', 'Is', 'Does'], 'あなたはギターをひきますか。', 'play は一般動詞だから Do。'], ['_ you a baseball player?', 'Are', ['Do', 'Is', 'Does'], 'あなたは野球選手ですか。', '動詞がないので、be動詞の疑問文だよ。'], ['I _ like natto.', 'don\'t', ['am not', 'not', 'isn\'t'], 'わたしは納豆が好きではありません。', 'like は一般動詞だから don\'t。']]),
                    arrange([['Do|you|walk|to|school?', 'あなたは歩いて学校へ行きますか。', 'Do が先頭だね。'], ['I|usually|study|after|dinner.', 'わたしはたいてい夕食の後に勉強します。', 'usually は動詞の前だよ。'], ['We|don\'t|have|a|car.', 'わたしたちは車を持っていません。', 'don\'t は動詞の前だよ。']]),
                    reply([['Do you like science?', 'Yes, I do.', ['Yes, I am.', 'Yes, I like.', 'Yes, you do.'], 'Do で聞かれたら do で答えるよ。'], ['Do they speak Japanese?', 'No, they don\'t.', ['No, they aren\'t.', 'No, I don\'t.', 'No, they not.'], '主語 they で答えるよ。']]),
                    hear([['I read a book before bed.', 'わたしはねる前に本を読みます。'], ['I don\'t drink milk.', 'わたしは牛乳を飲みません。'], ['I sometimes help my father.', 'わたしはときどき父を手伝います。'], ['We play tennis on Sundays.', 'わたしたちは日曜日にテニスをします。']]),
                    choice('正しい文は？', 'I play the piano.', ['I am play the piano.', 'I the piano play.', 'I playing the piano.'], '楽器をひくときは、the を付けるよ。'),
                    say('I always eat breakfast.', choice('always を入れる場所が正しいのは？', 'I always eat breakfast.', ['I eat always breakfast.', 'Always eat I breakfast.', 'I eat breakfast do always.'], '一般動詞の前に置くんだね。')),
                    choice('**study** の意味は？', '勉強する', ['走る', '見る', '歌う'], 'I study math. なら「わたしは数学を勉強します」。'),
                ],
            },
            {
                id: 'this', emoji: '👉', title: 'What is this? / Who is that?', goal: '近く・遠くの物や人をたずねる', foe: '👉 ナニナニモンスター',
                lesson: [
                    { text: '**this** … 近くの物・人「これ・この」\n**that** … はなれた物・人「あれ・それ・あの」\n一度話に出た物は **it**、男の人は **he**、女の人は **she** で受けるよ。', say: ['This is my bag.', 'That is a temple.', 'It is very old.'], ask: say('Is that a school? No, it isn\'t.', choice(`**Is that a school? — No, ${BLANK} isn't.**`, 'it', ['that', 'this', 'he'], 'this や that で聞かれても、答えは it を使うよ。')) },
                    { text: '**What is this?** … これは何ですか。 — **It\'s** a kendama.\n**Who is that girl?** … あの女の子はだれですか。 — **She\'s** my friend, Aya.\nwhat は物、who は人をたずねるよ。', say: ['What is this?', 'It\'s a kendama.', 'Who is that girl?', 'She\'s my friend, Aya.'] },
                    { text: '複数のときは、**these**（これら）・**those**（あれら）。\n**These are** my shoes.\n**Those birds are** beautiful.\n受けるときは **they** だよ。', say: ['These are my shoes.', 'Those birds are beautiful.'], fig: F => F.table([['', '近い', '遠い'], ['1つ', 'this', 'that'], ['2つ以上', 'these', 'those']]) },
                ],
                questions: [
                    fillIn([['_ is that boy? — He is Shun.', 'Who', ['What', 'When', 'Where'], 'あの男の子はだれですか。', '人をたずねるから Who だね。'], ['_ is this? — It\'s a dictionary.', 'What', ['Who', 'When', 'How'], 'これは何ですか。', '物をたずねるから What だね。'], ['_ are my notebooks.', 'These', ['This', 'That', 'It'], 'これらはわたしのノートです。', '複数なので These だよ。'], ['Look at _ stars.', 'those', ['that', 'this', 'it'], 'あれらの星を見て。', '遠くの複数だから those。']]),
                    reply([['What is this?', 'It\'s a map.', ['He\'s a map.', 'Yes, it is.', 'She\'s Emma.'], 'What の質問に、Yes / No では答えないよ。'], ['Who is that woman?', 'She is my aunt.', ['It is a book.', 'Yes, she is.', 'They are my aunt.'], '女の人だから She で答えるよ。'], ['Are these your pencils?', 'Yes, they are.', ['Yes, these are.', 'Yes, it is.', 'Yes, I am.'], 'these は they で受けるよ。']]),
                    arrange([['What|is|that|building?', 'あの建物は何ですか。', 'What が先頭だよ。'], ['Who|are|those|boys?', 'あの男の子たちはだれですか。', '複数だから are those になるね。'], ['This|is|not|my|umbrella.', 'これはわたしのかさではありません。', 'be動詞の後に not だね。']]),
                    hear([['This is my new bike.', 'これはわたしの新しい自転車です。'], ['That is a post office.', 'あれは郵便局です。'], ['These are my old photos.', 'これらはわたしの古い写真です。'], ['Those are Emma\'s cats.', 'あれらはエマのねこです。']]),
                    choice('友だちに、となりの人を紹介するときは？', 'This is my classmate, Rin.', ['It is Rin.', 'She Rin.', 'These is Rin.'], '人の紹介でも This is 〜. を使うよ。'),
                    choice('電話で「（こちらは）ケンです。」は？', 'This is Ken.', ['That is Ken.', 'You are Ken.', 'Who is Ken?'], '電話では、自分のことを This is 〜. と言うんだ。'),
                    choice('**that** の複数の形は？', 'those', ['these', 'thats', 'they'], 'this → these、that → those。'),
                    choice('ペットのねこ1ぴきを、次の文で受けることばは？', 'it（または he / she）', ['they', 'we', 'those'], '家族のように思って、he や she で受けることも多いよ。'),
                ],
            },
            {
                id: 'can', emoji: '🏊', title: 'I can swim.', goal: 'can でできること・お願い', foe: '🏊 キャンキャンドッグ',
                lesson: [
                    { text: '**can + 動詞のもとの形** で「〜できる」。主語が何でも、can も動詞も **形が変わらない**。\nShe **can swim** fast.\n否定文は **can\'t（cannot）**、疑問文は **Can** を先頭に。', say: ['I can swim.', 'She can swim fast.', 'I can\'t ski.', 'Can you ski?'], ask: say('He can run fast.', choice(`**He can ${BLANK} fast.**`, 'run', ['runs', 'running', 'is run'], 'can の後は、いつももとの形だよ。')) },
                    { text: 'can は、許可やお願いにも使える。\n**Can I use** this pen? … 使ってもいいですか。\n**Can you help** me? … 手伝ってくれますか。\n答えは **Sure.**（いいですよ）、**Sorry, I can\'t.** など。', say: ['Can I use this pen?', 'Sure.', 'Can you help me?', 'Sorry, I can\'t.'] },
                    { text: '**Can I 〜?** は「自分がする」許可。\n**Can you 〜?** は「相手がする」能力やお願い。\n主語をよく見よう。', test: { yes: '許可（〜してもいい？）', no: 'お願い（〜してくれる？）', items: [['🍪', 'Can I eat this cookie?', true, '食べるのは「わたし」だね'], ['🪟', 'Can you open the window?', false, '開けるのは「あなた」だね'], ['📷', 'Can I take a picture?', true, '写真をとるのは「わたし」だね']] } },
                ],
                questions: [
                    fillIn([['My sister can _ the violin.', 'play', ['plays', 'playing', 'to play'], '姉はバイオリンをひくことができます。', 'can の後は動詞のもとの形だよ。'], ['I _ ride a horse.', 'can\'t', ['don\'t can', 'am not', 'not can'], 'わたしは馬に乗れません。', 'cannot を短くして can\'t。'], ['_ your brother cook?', 'Can', ['Is', 'Do', 'Are'], 'あなたのお兄さんは料理ができますか。', 'Can を先頭に出すよ。']]),
                    reply([['Can you play chess?', 'Yes, I can.', ['Yes, I do.', 'Yes, I am.', 'Yes, you can play.'], 'Can には can で答えるよ。'], ['Can I sit here?', 'Sure.', ['Yes, I am.', 'No, I don\'t.', 'I\'m fine.'], '許可を求められたら、Sure. や Of course. で答えよう。'], ['Can you carry this box?', 'Sorry, I can\'t. It\'s too heavy.', ['Yes, it is.', 'It\'s a box.', 'I\'m a student.'], 'ことわるときは、Sorry と理由をそえるとていねいだね。']]),
                    arrange([['Can|I|use|your|eraser?', 'あなたの消しゴムを使ってもいいですか。', '自分が使うから Can I だね。'], ['We|can|see|many|stars|here.', 'ここではたくさんの星が見えます。', 'can の後に動詞のもとの形 see。'], ['Can|you|speak|slowly,|please?', 'ゆっくり話してくれますか。', '聞き取れないときに便利な文だよ。']]),
                    hear([['I can\'t find my key.', 'かぎが見つかりません。'], ['Can you close the door?', 'ドアを閉めてくれますか。'], ['Can I go home now?', 'もう家に帰ってもいいですか。'], ['She can speak three languages.', '彼女は3つの言語を話せます。']]),
                    choice('正しい文は？', 'He can dance well.', ['He cans dance well.', 'He can dances well.', 'He is can dance well.'], 'can に s は付かないよ。'),
                    say('Can I drink water?', choice('「水を飲んでもいいですか。」は？', 'Can I drink water?', ['Can you drink water?', 'Do I can water?', 'Am I drink water?'], '自分がすることの許可だから Can I だね。')),
                    choice('**Can you help me?** の意味は？', '手伝ってくれますか。', ['手伝いましょうか。', 'だれが手伝いますか。', '手伝いはいりません。'], '「手伝いましょうか」は Can I help you? だよ。'),
                    choice('**well** の意味は？', '上手に', ['速く', '高く', '静かに'], 'good（上手な・良い）は名詞に、well（上手に）は動詞にかかるよ。'),
                ],
            },
            {
                id: 'plural', emoji: '🍎', title: 'How many apples?', goal: '数えられる名詞と複数形', foe: '🍎 フクスウリンゴ',
                lesson: [
                    { text: '英語では、1つか2つ以上かをいつも区別する。\n1つ … **a** book / **an** apple（母音の音の前は an）\n2つ以上 … two book**s**', say: ['a book', 'an apple', 'two books'], ask: say('an umbrella', choice(`${BLANK} umbrella に入るのは？`, 'an', ['a', 'two', 'many'], 'umbrella は「ア」の音で始まるから an。')) },
                    { text: '**複数形のつくり方**', fig: F => F.table([['語の終わり', '付け方', '例'], ['ふつう', 's', 'dogs'], ['s・x・ch・sh', 'es', 'boxes'], ['子音字+y', 'y → ies', 'cities'], ['f・fe', '多くは ves', 'knives'], ['不規則', '変わる', 'children']]) },
                    { text: '**How many** + 複数形 で「いくつの〜」。\n**How many books do you have?** — I have **about thirty**.\n「いくつか」は、ふつうの文では **some**、疑問文・否定文では **any** をよく使う。\nI have **some** pens. / I don\'t have **any** pens.', say: ['How many books do you have?', 'I have some pens.', 'I don\'t have any pens.'] },
                    { text: 'water・milk・rice・music などは、形が決まっていないので **数えられない名詞**。a も s も付けないよ。\n数えたいときは **a glass of water**（コップ1ぱいの水）のように言う。', test: { yes: '数えられる', no: '数えられない', items: [['🥛', 'milk', false, 'a glass of milk と言うよ'], ['🍊', 'orange', true, 'oranges と言えるね'], ['🎵', 'music', false, '「音楽」は1つ2つと数えないんだ'], ['🪑', 'chair', true, 'chairs と言えるね']] } },
                ],
                questions: [
                    change(PLURAL, b => `**${b}** の複数形は？`), change(PLURAL, b => `「two 〜」に続く、**${b}** の形は？`),
                    fillIn([['I have _ brothers.', 'two', ['a', 'an', 'any'], 'わたしには兄弟が2人います。', 'brothers と複数形になっているね。'], ['Do you have _ questions?', 'any', ['a', 'an', 'much'], '何か質問はありますか。', '疑問文では any をよく使うよ。'], ['She has _ old clock.', 'an', ['a', 'some', 'two'], '彼女は古い時計を持っています。', 'old は母音で始まるから an old clock。']]),
                    arrange([['How|many|pencils|do|you|have?', 'えんぴつを何本持っていますか。', 'How many の後は複数形だよ。'], ['I|don\'t|have|any|homework|today.', '今日は宿題がありません。', 'homework は数えられない名詞だよ。'], ['We|need|three|eggs.', 'わたしたちは卵が3つ必要です。', '卵は複数の eggs だね。']]),
                    reply([['How many cats do you have?', 'I have two.', ['Yes, I do.', 'It\'s two o\'clock.', 'They are cute.'], '数を答えよう。後の cats は省けるよ。'], ['Do you have any sisters?', 'No, I don\'t.', ['No, I\'m not.', 'No, any sisters.', 'No, she isn\'t.'], 'Do には do で答えるよ。']]),
                    hear([['I have three classes today.', '今日は授業が3つあります。'], ['She has a lot of friends.', '彼女には友だちがたくさんいます。'], ['I want some water.', '水が少しほしいです。'], ['There are no children in the park.', '公園に子どもはいません。']]),
                    choice('正しいのは？', 'a glass of milk', ['a milk', 'two milks', 'an milk'], 'milk は数えられない名詞だね。'),
                    choice('**an** を付けるのは？', 'hour（時間）', ['uniform（制服）', 'book（本）', 'house（家）'], 'hour の h は読まないので、母音の音で始まる。uniform は「ユ」の音なので a だよ！'),
                ],
            },
            {
                id: 'meirei', emoji: '📢', title: 'Open your book. / Let\'s go!', goal: '指示・禁止・さそい', foe: '📢 メイレイダイジン',
                lesson: [
                    { text: '主語をつけずに、**動詞のもとの形** で始めると「〜しなさい・〜して」。\n**Open** your book.\n**please** を付けると、少していねいになるよ。', say: ['Open your book.', 'Please sit down.', 'Wash your hands.'] },
                    { text: '**Don\'t** + 動詞 … 「〜してはいけません」\n**Don\'t run** here.\n**Let\'s** + 動詞 … 「〜しましょう」\n**Let\'s play** soccer. — Yes, let\'s. / Good idea!', say: ['Don\'t run here.', 'Let\'s play soccer.', 'Good idea!'], ask: say('Don\'t touch it.', choice('「さわってはいけません。」は？', 'Don\'t touch it.', ['Not touch it.', 'No touch it is.', 'Let\'s touch it.'], '危ないときにとっさに言えるといいね。')) },
                    { text: 'be動詞の命令文は **Be** で始める。\n**Be** careful. … 気をつけて。\n**Be** quiet. … 静かに。\n**Don\'t be** afraid. … こわがらないで。', say: ['Be careful.', 'Be quiet.', 'Don\'t be afraid.'] },
                ],
                questions: [
                    fillIn([['_ quiet in the library.', 'Be', ['Is', 'Do', 'Are'], '図書館では静かにしなさい。', 'be動詞の命令文は Be だね。'], ['_ swim in this river.', 'Don\'t', ['Not', 'Isn\'t', 'No'], 'この川で泳いではいけません。', '禁止は Don\'t + 動詞のもとの形。'], ['_ have lunch together.', 'Let\'s', ['Don\'t', 'Be', 'Are'], 'いっしょに昼食を食べましょう。', 'さそうときは Let\'s。']]),
                    fillIn([['Please _ your name here.', 'write', ['writes', 'writing', 'to write'], 'ここに名前を書いてください。', '命令文は動詞のもとの形だよ。'], ['Don\'t _ late.', 'be', ['are', 'is', 'do'], 'おくれないで。', 'late はようすを表すことば。be が必要だね。']]),
                    arrange([['Don\'t|eat|in|this|room.', 'この部屋で食べてはいけません。', 'Don\'t が先頭だね。'], ['Let\'s|go|to|the|beach.', '浜辺へ行きましょう。', 'Let\'s の後は動詞のもとの形。'], ['Turn|left|at|the|corner.', '角を左に曲がってください。', '道案内で使えるね。']]),
                    reply([['Let\'s sing together.', 'Yes, let\'s.', ['Yes, I am.', 'Yes, it is.', 'No, I\'m not.'], 'ことわるなら No, let\'s not. や Sorry, I\'m busy. だよ。'], ['Please come to my house.', 'Thank you. I\'d love to.', ['Yes, you do.', 'It\'s a house.', 'I\'m from Japan.'], '「ぜひ行きたいです」という返事だね。']]),
                    hear([['Wash your hands before lunch.', '昼食の前に手を洗いなさい。'], ['Don\'t open the box.', 'その箱を開けてはいけません。'], ['Let\'s take a break.', '休けいしましょう。'], ['Be kind to animals.', '動物にやさしくしなさい。']]),
                    choice('**No Smoking** と書かれた印の意味は？', 'たばこをすってはいけない', ['たばこを売っている', '火気に強い', 'すってもよい'], 'Don\'t smoke. と同じ意味だね。'),
                    choice('**Look at the blackboard.** の指示は？', '黒板を見る', ['黒板を消す', '黒板に書く', '席を立つ'], 'look at 〜 で「〜を見る」だよ。'),
                    choice('命令文の作り方は？', '主語を付けず、動詞のもとの形で始める', ['You are で始める', '動詞に s を付ける', '最後に ? を付ける'], '相手（You）に言うのは当たり前なので、省かれるんだ。'),
                ],
            },
            {
                id: 'third', emoji: '👧', title: 'She plays the piano.', goal: '三人称単数現在の s', foe: '👧 サンタンゲンエス',
                lesson: [
                    { text: '**わたし（I）でも、あなた（you）でもない、1人・1つ** が主語で、**現在** のことを言うとき、一般動詞に **s** を付ける。\nI play tennis. → **He plays** tennis.', say: ['I play tennis.', 'He plays tennis.', 'My cat likes fish.'], test: { yes: 's を付ける', no: '付けない', items: [['👦', 'My brother', true, '1人で、わたしでもあなたでもないね'], ['👫', 'Ken and Aya', false, '2人（複数）だから付けないよ'], ['🐶', 'My dog', true, '動物1ぴきも同じだよ'], ['👉', 'You', false, 'you には付けないよ']] } },
                    { text: '**s の付け方**', fig: F => F.table([['語の終わり', '付け方', '例'], ['ふつう', 's', 'likes'], ['s・x・ch・sh・o', 'es', 'watches・goes'], ['子音字+y', 'y → ies', 'studies'], ['have', '特別', 'has']]) },
                    { text: '疑問文・否定文では **does** を使う。\n**Does** she **play** the piano? — Yes, she **does**.\nHe **doesn\'t play** tennis.\ndoes が s を引き受けるので、**動詞はもとの形にもどる** よ！', say: ['Does she play the piano?', 'Yes, she does.', 'He doesn\'t play tennis.'], ask: say('Does he like dogs?', choice(`**Does he ${BLANK} dogs?**`, 'like', ['likes', 'liking', 'is like'], 'does があるので、動詞に s は付けないよ。')) },
                ],
                questions: [
                    change(THIRD, b => `主語が He のとき、**${b}** の現在の形は？`),
                    fillIn([['My mother _ English at school.', 'teaches', ['teach', 'teaching', 'is teach'], '母は学校で英語を教えています。', 'My mother は三人称単数だね。'], ['Ken and Yuta _ in the same town.', 'live', ['lives', 'is live', 'living'], 'ケンとユウタは同じ町に住んでいます。', '2人だから s は付けないよ。'], ['Mr. Sato _ a big car.', 'has', ['have', 'haves', 'is'], '佐藤さんは大きな車を持っています。', 'have は has になるよ。']]),
                    fillIn([['_ your father cook dinner?', 'Does', ['Do', 'Is', 'Are'], 'あなたのお父さんは夕食を作りますか。', 'your father は三人称単数だから Does。'], ['She _ eat meat.', 'doesn\'t', ['don\'t', 'isn\'t', 'not'], '彼女は肉を食べません。', 'She だから doesn\'t だよ。'], ['It doesn\'t _ much in winter here.', 'rain', ['rains', 'raining', 'is rain'], 'ここでは冬にあまり雨が降りません。', 'doesn\'t の後は動詞のもとの形。']]),
                    reply([['Does your sister like sports?', 'Yes, she does.', ['Yes, she is.', 'Yes, she likes.', 'Yes, I do.'], 'Does には does で答えるよ。'], ['Does this bus go to the station?', 'No, it doesn\'t.', ['No, it isn\'t.', 'No, I don\'t.', 'No, he doesn\'t.'], 'bus は it で受けるよ。']]),
                    arrange([['Does|he|walk|to|school?', '彼は歩いて学校へ行きますか。', 'Does が先頭、動詞はもとの形。'], ['My|uncle|works|at|a|hospital.', 'おじは病院で働いています。', 'work に s を付けるよ。'], ['She|doesn\'t|have|a|bike.', '彼女は自転車を持っていません。', 'doesn\'t の後は have だね。']]),
                    hear([['He gets up at six every day.', '彼は毎日6時に起きます。'], ['She doesn\'t like carrots.', '彼女はにんじんが好きではありません。'], ['My father washes the car on Sundays.', '父は日曜日に車を洗います。'], ['Aya studies science after dinner.', 'アヤは夕食の後に理科を勉強します。']]),
                    choice('正しい文は？', 'Does she have a dog?', ['Does she has a dog?', 'Do she have a dog?', 'Is she have a dog?'], 'Does の後は、has ではなく have にもどるよ。'),
                    choice('s が必要なのは、どの主語？', 'Our teacher', ['My parents', 'I', 'You and I'], '「わたしたちの先生」は1人だから、三人称単数だよ。'),
                ],
            },
            {
                id: 'daimeishi', emoji: '🧑‍🤝‍🧑', title: 'I, my, me, mine', goal: '代名詞の変化', foe: '🧑‍🤝‍🧑 アイマイミーマイン',
                lesson: [
                    { text: '同じ「わたし」でも、文の中の役割で形が変わる。', fig: F => F.table([['', '〜は', '〜の', '〜を・に', '〜のもの'], ['わたし', 'I', 'my', 'me', 'mine'], ['あなた', 'you', 'your', 'you', 'yours'], ['彼', 'he', 'his', 'him', 'his'], ['彼女', 'she', 'her', 'her', 'hers'], ['それ', 'it', 'its', 'it', '—'], ['わたしたち', 'we', 'our', 'us', 'ours'], ['彼ら', 'they', 'their', 'them', 'theirs']]) },
                    { text: '動詞や、with・for・to などの後では **「〜を・に」の形**。\nI know **him**. / Come with **me**. / This is for **her**.', say: ['I know him.', 'Come with me.', 'This is for her.'], ask: say('Look at them.', choice(`「彼らを見て。」 **Look at ${BLANK}.**`, 'them', ['they', 'their', 'theirs'], 'at の後だから them だよ。')) },
                    { text: '**Whose** … 「だれの」\n**Whose** umbrella is this? — It\'s **mine**.（わたしのものです）\n名前には **\'s** を付ける。It\'s **Ken\'s**.', say: ['Whose umbrella is this?', 'It\'s mine.', 'It\'s Ken\'s.'] },
                ],
                questions: [
                    fillIn([['This is _ sister, Mio.', 'my', ['me', 'I', 'mine'], 'こちらはわたしの妹のミオです。', '「わたしの」は my。'], ['Do you know _?', 'him', ['he', 'his', 'he\'s'], 'あなたは彼を知っていますか。', '「彼を」は him。'], ['That bag is _.', 'hers', ['her', 'she', 'she\'s'], 'あのかばんは彼女のものです。', '後ろに名詞がないので hers だよ。'], ['_ house is near the sea.', 'Their', ['They', 'Them', 'Theirs'], '彼らの家は海の近くです。', '後ろに house があるので Their。']]),
                    fillIn([['Please help _.', 'us', ['we', 'our', 'ours'], 'わたしたちを助けてください。', '動詞 help の後だから us。'], ['The dog likes _ ball.', 'its', ['it', 'it\'s', 'them'], 'その犬は自分のボールが好きです。', 'its は「それの」。it\'s は it is の短い形だよ。'], ['I go to school with _.', 'her', ['she', 'hers', 'she\'s'], 'わたしは彼女と学校へ行きます。', 'with の後は「〜を・に」の形だよ。']]),
                    r => { const rows = [['I', 'my', 'me', 'mine'], ['he', 'his', 'him', 'his'], ['she', 'her', 'her', 'hers'], ['we', 'our', 'us', 'ours'], ['they', 'their', 'them', 'theirs']]; const row = r.pick(rows); const k = r.int(1, 2); const label = ['〜は', '〜の', '〜を・に'][k]; return choice(`**${row[0]}** の「${label}」の形は？`, row[k], [...new Set(rows.filter(x => x !== row).map(x => x[k]))].slice(0, 3), `${row.join(' - ')} だね。声に出して覚えよう。`); },
                    reply([['Whose pen is this?', 'It\'s Yuki\'s.', ['It\'s Yuki.', 'Yes, it is.', 'She is Yuki.'], '「ユキのもの」だから \'s を付けるよ。'], ['Is this your notebook?', 'Yes, it\'s mine.', ['Yes, it\'s my.', 'Yes, it\'s me.', 'Yes, I\'m mine.'], '「わたしのもの」は mine だね。']]),
                    arrange([['Whose|shoes|are|these?', 'これらはだれのくつですか。', 'Whose の後に名詞が続くよ。'], ['My|teacher|often|helps|me.', '先生はよくわたしを助けてくれます。', '動詞の後だから me だね。'], ['His|dog|is|very|big.', '彼の犬はとても大きいです。', '名詞の前は His だよ。']]),
                    hear([['I like him very much.', 'わたしは彼が大好きです。'], ['This camera is ours.', 'このカメラはわたしたちのものです。'], ['Her brother is tall.', '彼女のお兄さんは背が高いです。'], ['Can you come with us?', 'わたしたちといっしょに来てくれますか。']]),
                    choice('**Tom and I** を1語で言いかえると？', 'we', ['they', 'you', 'us'], '自分が入っているから「わたしたち」だね。'),
                    choice('正しい文は？', 'I love them.', ['I love they.', 'Me love them.', 'I love their.'], '「だれを」には them を使うよ。'),
                ],
            },
            {
                id: 'gimonshi', emoji: '❓', title: 'When, Where, Why, How', goal: '疑問詞でくわしくたずねる', foe: '❓ ギモンシーフ',
                lesson: [
                    { text: '**疑問詞** は、文の先頭に置く。後は、ふつうの疑問文の順番だよ。', fig: F => F.table([['疑問詞', '意味', '答え方の例'], ['when', 'いつ', 'In July.'], ['where', 'どこ', 'At the park.'], ['why', 'なぜ', 'Because I like it.'], ['how', 'どうやって・どんな', 'By bus.'], ['which', 'どちら', 'This one.'], ['what time', '何時', 'At seven.']]) },
                    { text: '**Where do you live?** … どこに住んでいますか。\n**When is your birthday?** … 誕生日はいつですか。\n**Why do you like summer?** — **Because** I can swim.', say: ['Where do you live?', 'When is your birthday?', 'Why do you like summer?', 'Because I can swim.'], ask: say('Where do you live?', order('「どこに住んでいますか。」を英語の順に。', ['Where', 'do', 'you', 'live?'], '疑問詞 + do + 主語 + 動詞。')) },
                    { text: '**how** は、組み合わせでいろいろたずねられる。\n**How old** … 何才　**How many** … いくつ\n**How much** … いくら　**How long** … どのくらいの長さ・時間\n**How about** 〜? … 〜はどうですか', say: ['How old is your dog?', 'How much is this?', 'How long is the movie?', 'How about you?'] },
                ],
                questions: [
                    r => { const list = [['When', 'いつ'], ['Where', 'どこ'], ['Why', 'なぜ'], ['Who', 'だれ'], ['Which', 'どちら'], ['How', 'どうやって']]; const w = r.pick(list); return say(w[0], choice(`「${w[1]}」とたずねる疑問詞は？`, w[0], r.shuffle(list.filter(x => x !== w)).slice(0, 3).map(x => x[0]), `**${w[0]}** … ${w[1]}`)); },
                    reply([['When do you study?', 'After dinner.', ['In my room.', 'Because I like it.', 'By bus.'], 'when は「いつ」だね。'], ['Where is my cap?', 'On the desk.', ['At seven.', 'It\'s red.', 'Yes, it is.'], 'where は「どこ」だね。'], ['How do you come to school?', 'By bike.', ['At eight.', 'With pleasure.', 'It\'s a school.'], '手だんをたずねる how。by + 乗り物で答えるよ。'], ['Why are you happy?', 'Because it\'s my birthday.', ['On Monday.', 'I\'m fine.', 'In the park.'], 'why には because で答えよう。']]),
                    reply([['How much is this T-shirt?', 'It\'s 1,500 yen.', ['It\'s ten years old.', 'I have two.', 'It\'s white.'], 'how much は値段だよ。'], ['How long is your summer vacation?', 'About forty days.', ['In August.', 'It\'s hot.', 'Forty meters old.'], '期間をたずねているね。'], ['What time do you get up?', 'At six thirty.', ['On Sunday.', 'In summer.', 'For six hours.'], '時こくには at を付けるよ。']]),
                    fillIn([['_ do you want, tea or milk?', 'Which', ['When', 'Where', 'Who'], 'お茶と牛乳のどちらがほしいですか。', '2つから選ぶときは which。'], ['_ is your music teacher?', 'Who', ['When', 'What time', 'How many'], '音楽の先生はだれですか。', '人をたずねるから Who。'], ['_ does the concert start?', 'When', ['Who', 'Whose', 'How many'], 'コンサートはいつ始まりますか。', '時をたずねるから When。']]),
                    arrange([['Where|does|she|practice|tennis?', '彼女はどこでテニスを練習しますか。', 'she だから does を使うよ。'], ['What|do|you do|on|Sundays?', '日曜日には何をしますか。', '2つ目の do は「する」という動詞だよ。'], ['How|old|is|your|school?', 'あなたの学校は創立何年ですか。', '建物などの古さもたずねられるよ。']]),
                    hear([['Where are you from?', 'どちらの出身ですか。'], ['What time is it now?', '今、何時ですか。'], ['How is the weather today?', '今日の天気はどうですか。'], ['Why do you study English?', 'なぜ英語を勉強するのですか。'], ['When is the school festival?', '学園祭はいつですか。']]),
                    choice('**How about you?** の意味は？', 'あなたはどうですか。', ['あなたはだれですか。', 'あなたは何才ですか。', 'どうやって行きますか。'], '自分の話をした後に、相手に聞き返すときに便利だよ。'),
                    choice('疑問詞は、文のどこに置く？', '先頭', ['動詞の後', 'いちばん最後', '主語の後'], 'その後に、do you 〜? や is it 〜? が続くよ。'),
                ],
            },
            {
                id: 'ing', emoji: '🏃', title: 'I am running now.', goal: '現在進行形で「〜している」', foe: '🏃 シンコウケイバイク',
                lesson: [
                    { text: '今まさにしている最中のことは、**be動詞 + 動詞の ing形** で表す。これを **現在進行形** という。\nI **study** English every day.（ふだんの習慣）\nI **am studying** English now.（今している）', say: ['I study English every day.', 'I am studying English now.'], test: { yes: '今している最中', no: 'ふだんの習慣', items: [['📺', 'He is watching TV.', true, 'is + watching だね'], ['📺', 'He watches TV every night.', false, 'every night は「毎晩」'], ['🍽️', 'We are eating lunch.', true, 'are + eating だね']] } },
                    { text: '**ing の付け方**', fig: F => F.table([['語の終わり', '付け方', '例'], ['ふつう', 'ing', 'playing'], ['e', 'e を取って ing', 'making'], ['短い母音+子音字', '重ねて ing', 'running・swimming']]) },
                    { text: '疑問文・否定文は、be動詞の文と同じ。\n**Are** you **listening**? — Yes, I am.\nShe is **not sleeping**.\n**What are you doing?** — I\'m reading a book.', say: ['Are you listening?', 'She is not sleeping.', 'What are you doing?', 'I\'m reading a book.'] },
                    { text: 'like（好きだ）・know（知っている）・want（ほしい）・have（持っている）など、**状態を表す動詞** は、ふつう進行形にしないよ。\n× I am knowing him.\n○ I know him.（知っています）', ask: say('I have a bike.', choice('「わたしは自転車を持っています。」は？', 'I have a bike.', ['I am having a bike.', 'I am have a bike.', 'I having a bike.'], '日本語は「〜ている」でも、状態だから進行形にしないんだ。')) },
                ],
                questions: [
                    change(ING, b => `**${b}** の ing形は？`), change(ING, b => `「今〜している」というときの、**${b}** の形は？`),
                    fillIn([['They _ playing soccer now.', 'are', ['is', 'do', 'am'], '彼らは今サッカーをしています。', '主語が They だから are。'], ['Mio is _ a letter.', 'writing', ['writes', 'write', 'writeing'], 'ミオは手紙を書いています。', 'is の後だから ing形だね。'], ['_ your father working now?', 'Is', ['Does', 'Do', 'Are'], 'お父さんは今仕事中ですか。', 'working があるので、be動詞の疑問文。'], ['I _ him well.', 'know', ['am knowing', 'knowing', 'am know'], 'わたしは彼をよく知っています。', 'know は状態を表す動詞だよ。']]),
                    reply([['What are you doing?', 'I\'m cleaning my room.', ['I clean every Sunday.', 'Yes, I am.', 'I\'m a cleaner room.'], '今していることを、ing形で答えよう。'], ['Is she sleeping?', 'No, she isn\'t.', ['No, she doesn\'t.', 'No, she not.', 'No, I\'m not.'], 'Is には is で答えるよ。']]),
                    arrange([['What|is|Ken|making?', 'ケンは何を作っていますか。', '疑問詞 + be動詞 + 主語 + ing形。'], ['The|baby|is|not|crying|now.', '赤ちゃんは今泣いていません。', 'be動詞の後に not だよ。'], ['We|are|waiting|for|the|bus.', 'わたしたちはバスを待っています。', 'wait for 〜 で「〜を待つ」。']]),
                    hear([['It is raining now.', '今、雨が降っています。'], ['My brother is taking a bath.', '兄はおふろに入っています。'], ['The students are singing a song.', '生徒たちは歌を歌っています。'], ['I\'m looking for my watch.', 'わたしは時計をさがしています。']]),
                    choice('現在進行形の文は？', 'She is drinking tea.', ['She drinks tea.', 'She can drink tea.', 'Drink tea.'], 'be動詞 + ing形が目印だね。'),
                    choice('**now** といっしょに使うことが多いのは？', '現在進行形', ['過去形', '命令文だけ', '複数形'], '「今」していることを表すからだね。'),
                ],
            },
            {
                id: 'past', emoji: '🕰️', title: 'I went to Kyoto.', goal: '一般動詞の過去形', foe: '🕰️ カコノトビラ',
                lesson: [
                    { text: '終わったことは **過去形** で表す。多くの動詞は **ed** を付ける（**規則動詞**）。\nI play**ed** tennis **yesterday**.\n主語が he でも they でも、過去形は同じだよ。', say: ['I played tennis yesterday.', 'He played tennis yesterday.'], fig: F => F.table([['語の終わり', '付け方', '例'], ['ふつう', 'ed', 'played'], ['e', 'd', 'used'], ['子音字+y', 'y → ied', 'studied'], ['短い母音+子音字', '重ねて ed', 'stopped']]) },
                    { text: '形が大きく変わる **不規則動詞** もある。よく使うものほど不規則なんだ。', say: ['go, went', 'have, had', 'see, saw', 'eat, ate', 'make, made', 'buy, bought', 'come, came'], fig: F => F.table([['もとの形', '過去形', '意味'], ['go', 'went', '行く'], ['have', 'had', '持っている'], ['see', 'saw', '見る'], ['eat', 'ate', '食べる'], ['make', 'made', '作る'], ['buy', 'bought', '買う'], ['come', 'came', '来る'], ['get', 'got', '手に入れる'], ['take', 'took', '取る'], ['write', 'wrote', '書く']]) },
                    { text: '疑問文・否定文は **did**。\n**Did** you **go** to school? — Yes, I **did**.\nI **didn\'t go** to school.\ndid が過去を引き受けるので、**動詞はもとの形にもどる** よ。', say: ['Did you go to school?', 'Yes, I did.', 'I didn\'t go to school.'], ask: say('Did you see the movie?', choice(`**Did you ${BLANK} the movie?**`, 'see', ['saw', 'seeing', 'sees'], 'did があるので、もとの形だよ。')) },
                    { text: '**過去を表すことば**\n**yesterday** 昨日　**last week** 先週　**last night** 昨夜\n**two days ago** 2日前　**in 2020** 2020年に', say: ['yesterday', 'last week', 'last night', 'two days ago'] },
                ],
                questions: [
                    change(PAST, b => `**${b}** の過去形は？`), change(PAST, b => `「yesterday」のある文で使う、**${b}** の形は？`),
                    fillIn([['I _ my homework last night.', 'finished', ['finish', 'finishes', 'finishing'], 'わたしは昨夜、宿題を終えました。', 'last night があるので過去形。'], ['She _ a new bag last week.', 'bought', ['buys', 'buyed', 'buying'], '彼女は先週新しいかばんを買いました。', 'buy の過去形は bought。'], ['We didn\'t _ TV yesterday.', 'watch', ['watched', 'watches', 'watching'], 'わたしたちは昨日テレビを見ませんでした。', 'didn\'t の後はもとの形だよ。'], ['_ he come to the party?', 'Did', ['Does he did', 'Was', 'Is'], '彼はパーティーに来ましたか。', '過去の疑問文は Did。']]),
                    reply([['Did you have breakfast?', 'No, I didn\'t.', ['No, I don\'t have.', 'No, I wasn\'t.', 'No, I\'m not.'], 'Did には did で答えるよ。'], ['Where did you go last Sunday?', 'I went to the zoo.', ['I go to the zoo.', 'Yes, I did.', 'I\'m going to school every day.'], '過去のことは過去形で答えよう。']]),
                    arrange([['What|did|you|do|yesterday?', '昨日は何をしましたか。', '疑問詞 + did + 主語 + 動詞。'], ['He|didn\'t|read|the|book.', '彼はその本を読みませんでした。', 'didn\'t の後はもとの形だね。'], ['I|got|up|late|this|morning.', '今朝はおそく起きました。', 'get の過去形は got。']]),
                    hear([['I lost my key yesterday.', '昨日、かぎをなくしました。'], ['We saw a big rainbow.', 'わたしたちは大きなにじを見ました。'], ['She came home at five.', '彼女は5時に帰宅しました。'], ['I made a cake for my mother.', '母のためにケーキを作りました。']]),
                    choice('**ago** の使い方で正しいのは？', 'three days ago', ['ago three days', 'three ago days', 'last ago day'], '「3日前に」。期間の後に ago を置くよ。'),
                    choice('**read** の過去形は？', 'read（発音は「レッド」）', ['readed', 'red', 'reads'], 'つづりは同じで、発音だけが変わる動詞だよ。'),
                ],
            },
            {
                id: 'was', emoji: '📷', title: 'It was fun. / I was reading.', goal: 'be動詞の過去と過去進行形', foe: '📷 ワズワーカメラ',
                lesson: [
                    { text: 'be動詞の過去形は **was** と **were** の2つ。\nam・is → **was**　／　are → **were**\nI **was** tired yesterday.\nWe **were** at home last night.', say: ['I was tired yesterday.', 'We were at home last night.'], ask: say('They were in Hokkaido last week.', choice(`**They ${BLANK} in Hokkaido last week.**`, 'were', ['was', 'are', 'did'], 'They だから were だね。')) },
                    { text: '疑問文・否定文は、be動詞のルールと同じ。\n**Was** it cold? — Yes, it **was**.\nThe test **wasn\'t** easy.', say: ['Was it cold?', 'Yes, it was.', 'The test wasn\'t easy.'] },
                    { text: '**was / were + ing形** で「〜していました」。これを **過去進行形** という。\nI **was reading** a book **at nine last night**.\n過去の、ある時点でしている最中だったことを表すよ。', say: ['I was reading a book at nine last night.', 'What were you doing then?'], fig: F => F.table([['時', '〜する・した', '〜している・していた'], ['現在', 'I read.', 'I am reading.'], ['過去', 'I read.（レッド）', 'I was reading.']]) },
                ],
                questions: [
                    fillIn([['I _ sick yesterday.', 'was', ['were', 'am', 'did'], '昨日は具合が悪かったです。', 'am の過去形は was。'], ['You _ great on the stage!', 'were', ['was', 'did', 'are be'], '舞台のあなたはすばらしかったです！', 'You には were だよ。'], ['The shops _ open last Monday.', 'weren\'t', ['wasn\'t', 'didn\'t', 'aren\'t be'], '先週の月曜日、店は開いていませんでした。', 'shops は複数だから weren\'t。']]),
                    fillIn([['She was _ dinner at six.', 'cooking', ['cooked', 'cooks', 'cook'], '彼女は6時に夕食を作っていました。', 'was + ing形だね。'], ['What _ you doing then?', 'were', ['was', 'did', 'do'], 'あなたはそのとき何をしていましたか。', 'you だから were。'], ['We _ to the park yesterday.', 'went', ['were go', 'was went', 'were went'], 'わたしたちは昨日公園へ行きました。', '一般動詞の過去形だから、were はいらないよ。']]),
                    reply([['Were you busy last weekend?', 'Yes, I was.', ['Yes, I did.', 'Yes, I were.', 'Yes, I am did.'], 'Were you 〜? には I was で答えるよ。'], ['How was the movie?', 'It was exciting.', ['It is a movie.', 'Yes, it was.', 'I was a movie.'], '感想を聞かれているね。'], ['What was Ken doing at eight?', 'He was doing his homework.', ['He does his homework.', 'Yes, he was.', 'He is eight.'], '過去進行形で答えよう。']]),
                    arrange([['Were|you|at|school|yesterday?', '昨日、学校にいましたか。', 'be動詞が先頭だね。'], ['It|was|not|raining|then.', 'そのとき雨は降っていませんでした。', 'was not + ing形だよ。'], ['My|parents|were|very|kind.', '両親はとてもやさしかったです。', 'parents は複数だから were。']]),
                    hear([['I was in the library after school.', '放課後は図書館にいました。'], ['The river was beautiful.', 'その川は美しかったです。'], ['They were dancing on the stage.', '彼らは舞台でおどっていました。'], ['It wasn\'t my fault.', 'それはわたしのせいではありませんでした。']]),
                    choice('**is** の過去形は？', 'was', ['were', 'did', 'ised'], 'am と is は was になるよ。'),
                    choice('正しい文は？', 'I played tennis yesterday.', ['I was play tennis yesterday.', 'I was played tennis yesterday.', 'I am played tennis yesterday.'], '一般動詞の過去形に、be動詞は付けないよ。'),
                    choice('「電話が鳴ったとき、ふろに入っていた」の「入っていた」の形は？', '過去進行形', ['現在進行形', '命令文', '現在形'], 'I was taking a bath. だね。'),
                ],
            },
            {
                id: 'bamen', emoji: '🗣️', title: '場面で話そう', goal: '買い物・道案内・電話・体調', foe: '🗣️ カイワノカゼ',
                lesson: [
                    { text: '**買い物**\nMay I help you? … いらっしゃいませ。\nI\'m looking for a T-shirt. … Tシャツをさがしています。\nI\'ll take it. … それをください。\nHere you are. … はい、どうぞ。', say: ['May I help you?', 'I\'m looking for a T-shirt.', 'I\'ll take it.', 'Here you are.'] },
                    { text: '**道案内**\nExcuse me. How can I get to the station?\nGo straight. … まっすぐ行ってください。\nTurn right at the second corner. … 2つ目の角を右に。\nIt\'s on your left. … 左側にあります。', say: ['Excuse me. How can I get to the station?', 'Go straight.', 'Turn right at the second corner.', 'It\'s on your left.'], ask: say('Turn left.', choice('**Turn left.** の意味は？', '左に曲がる', ['右に曲がる', 'まっすぐ行く', 'もどる'], 'right が右、left が左だよ。')) },
                    { text: '**体調をたずねる**\nWhat\'s wrong? … どうしたのですか。\nI have a headache. … 頭が痛いです。\nThat\'s too bad. … それはお気の毒に。\nTake care. … お大事に。', say: ['What\'s wrong?', 'I have a headache.', 'That\'s too bad.', 'Take care.'] },
                    { text: '**聞き取れなかったとき**\nPardon? / Sorry? … もう一度お願いします。\nCan you say that again? … もう一度言ってくれますか。\nWhat does it mean? … それはどういう意味ですか。\n聞き返すのは、はずかしいことじゃないよ！', say: ['Pardon?', 'Can you say that again?', 'What does it mean?'] },
                ],
                questions: [
                    reply([['May I help you?', 'Yes, please. I\'m looking for a cap.', ['Yes, you may help.', 'You\'re welcome.', 'I\'m fine, and you?'], '店で声をかけられたときの返事だよ。'], ['What\'s wrong?', 'I have a stomachache.', ['It\'s wrong.', 'I\'m from Tokyo.', 'Here you are.'], '体調を答えよう。'], ['I have a cold.', 'That\'s too bad. Take care.', ['Congratulations!', 'Here you are.', 'Yes, let\'s.'], '相手を気づかうことばだね。'], ['Thank you for your help.', 'You\'re welcome.', ['Yes, I am.', 'I\'m sorry.', 'Good night.'], '「どういたしまして」だね。']]),
                    fillIn([['I\'m _ for a present for my sister.', 'looking', ['look', 'seeing', 'watching'], '妹へのプレゼントをさがしています。', 'look for 〜 で「〜をさがす」。'], ['Go _ and turn right.', 'straight', ['street', 'left', 'stop'], 'まっすぐ行って、右に曲がってください。', 'straight は「まっすぐ」。'], ['I have a _.', 'fever', ['hot', 'sick', 'ill'], '熱があります。', 'have a fever で「熱がある」。sick は I\'m sick. と使うよ。']]),
                    order('買い物の会話の順に並べよう。', ['May I help you?', 'Yes. How much is this cap?', 'It\'s 1,200 yen.', 'OK. I\'ll take it.', 'Thank you. Here you are.'], '店の人 → 客 → 店の人 → 客 → 店の人、の順だね。'),
                    order('道案内の会話の順に並べよう。', ['Excuse me. Where is the museum?', 'Go straight and turn left at the bank.', 'Turn left at the bank. I see. Thank you.', 'You\'re welcome.'], '聞いたことをくり返すと、まちがいがへるよ。'),
                    hear([['Turn right at the hospital.', '病院の所で右に曲がってください。'], ['It\'s next to the park.', 'それは公園のとなりです。'], ['I have a sore throat.', 'のどが痛いです。'], ['Do you have a bigger one?', 'もっと大きいのはありますか。'], ['Can you say that again?', 'もう一度言ってくれますか。']]),
                    choice('知らない人に話しかけるとき、最初に言うのは？', 'Excuse me.', ['Good night.', 'You\'re welcome.', 'See you.'], '「すみません」とよびかけることばだよ。'),
                    choice('**between the bank and the school** の意味は？', '銀行と学校の間', ['銀行の前', '学校の後ろ', '銀行の中'], 'between A and B で「AとBの間」。'),
                    choice('聞き取れなかったときに言うのは？', 'Pardon?', ['Here you are.', 'Of course.', 'Me, too.'], '最後を上げて言うよ。'),
                ],
            },
            {
                id: 'yomu', emoji: '📖', title: '英文を読もう', goal: 'メールと短い物語', foe: '📖 リーディングウィザード',
                lesson: [
                    { text: '長い文も、**「だれが・どうした」** を1文ずつたどれば読める。\nまず全体を読んで、だれからだれへのメールかをつかもう。知らない単語があっても、止まらずに進むのがコツだよ。', passage: MAIL, ask: choice('このメールを書いたのは？', 'Haruto', ['Emma', 'Mio', '動物園の人'], 'I\'m Haruto. と自己紹介しているね。') },
                    { text: '**She** や **it** がだれ・何をさすかを、たしかめながら読もう。\n**on Tuesdays and Fridays** のように、曜日に s が付くと「毎週〜曜日に」。\n**for the first time** は「初めて」。', passage: MAIL, ask: choice('**She was very happy.** の She は？', 'Mio', ['Emma', 'Haruto', 'a red panda'], '直前の文の主語が Mio だね。') },
                    { text: '次は短い物語。**過去形** に注目すると、出来事の順番が見えてくるよ。\n**present** … プレゼント　**ticket** … 切符　**bench** … ベンチ\n**get on** … （乗り物に）乗る', passage: STORY },
                    { text: '最後の1文から、**この後どうなるか** を想像してみよう。\n「The girl was running to the train with a big box.」\n大きな箱は、何だろう？', passage: STORY, ask: choice('**a big box** は、何だと考えられる？', 'ケンが忘れたプレゼント', ['女の子の昼ごはん', 'ケンの切符', '新しいベンチ'], '「プレゼントを持っていない！」の後だから、分かるね。') },
                ],
                questions: [
                    ...withPassage(MAIL, [
                        choice('ハルトのバスケットボールの練習は、週に何回？', '2回', ['1回', '3回', '5回'], 'Tuesdays and Fridays（火曜日と金曜日）だね。'),
                        choice('ミオが毎日することは？', 'ねこの絵をかく', ['バスケットボールをする', '動物園へ行く', '手紙を書く'], 'she draws pictures of cats every day とあるよ。'),
                        choice('先週の日曜日、ミオが初めて見たのは？', 'レッサーパンダ', ['ねこ', 'ジャイアントパンダ', 'コアラ'], 'red panda は、レッサーパンダのことだよ。'),
                        choice('ハルトがエマに質問していることは？', 'ペットを飼っているか', ['何才か', 'どこに住んでいるか', '動物園に行ったか'], 'Do you have any pets? だね。'),
                    ]),
                    ...withPassage(STORY, [
                        choice('ケンがさがしていたのは？', '切符', ['かばん', '電車', '祖母'], 'Where is my ticket? と言っているね。'),
                        choice('切符は、どこにあった？', 'ベンチの下', ['かばんの中', '電車の中', '箱の中'], 'It was under the bench. とあるよ。'),
                        choice('電車の中で、ケンが気づいたことは？', 'プレゼントを持っていないこと', ['切符がないこと', '電車をまちがえたこと', 'かばんが重いこと'], 'But he did not have the present! だね。'),
                    ]),
                    number('ハルトの妹のミオは何才？\n**My sister Mio is five years old.**', 5, '才', 'five は5だね。'),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
