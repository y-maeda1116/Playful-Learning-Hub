/**
 * はかせクイズ（科学と社会のクイズ）
 * Science Quiz for ages 5-8
 *
 * 5 つのテーマから選び、4 択で答える。答えのあとに理由を見せ、
 * 「つぎへ」を押すまで待つ。まちがえた問題は、あとでもう一度出す。
 */
const SCIENCE_TOPICS = [
    {
        id: 'body', label: '🧍 からだ', questions: [
            { emoji: '❤️', question: 'しんぞうの しごとは？', answer: 'ちを おくりだす', wrongs: ['たべものを とかす', 'においを かぐ', 'おとを きく'], why: 'ポンプのように、からだじゅうへ ちを おくっているよ。' },
            { emoji: '🫁', question: 'いきを すって、からだに とりこむのは？', answer: 'さんそ', wrongs: ['みず', 'さとう', 'ひかり'], why: 'はいで さんそを とりこんで、ちが からだじゅうに はこぶよ。' },
            { emoji: '🦴', question: 'おとなの ほねは、ぜんぶで なんこくらい？', answer: '200こくらい', wrongs: ['20こくらい', '50こくらい', '2000こくらい'], why: 'ちいさな ほねが たくさん あるから、てや あしが よく うごくよ。' },
            { emoji: '🍙', question: 'のみこんだ たべものが、さいしょに たまる ところは？', answer: 'い', wrongs: ['はい', 'しんぞう', 'のう'], why: 'いで どろどろに してから、ちょうで えいようを とりこむよ。' },
            { emoji: '💦', question: 'あつい ときに あせを かくのは なぜ？', answer: 'からだを ひやすため', wrongs: ['からだを あたためるため', 'せを のばすため', 'おなかを いっぱいに するため'], why: 'あせが かわく ときに、からだの ねつを うばって くれるよ。' },
            { emoji: '🤧', question: 'くしゃみが でるのは なぜ？', answer: 'はなの ごみを だすため', wrongs: ['おなかが すいたから', 'かみを のばすため', 'めを よくするため'], why: 'はなに はいった ごみや ほこりを、いきで ふきとばすよ。' },
            { emoji: '🤒', question: 'かぜの ときに ねつが でるのは なぜ？', answer: 'からだが ばいきんなどと たたかうため', wrongs: ['ごはんを たべすぎたから', 'よく ねたから', 'おふろに はいったから'], why: 'ねつが でると、からだを まもる しくみが よく はたらくよ。' },
            { emoji: '🍰', question: 'たべものの あじを かんじるのは、おもに どこ？', answer: 'した', wrongs: ['みみ', 'ゆび', 'かみのけ'], why: 'したに あじを かんじる つぶつぶが たくさん あるよ。' },
            { emoji: '🦷', question: 'こどもの は（にゅうし）は、ぜんぶで なんぼん？', answer: '20ぽん', wrongs: ['8ほん', '10ぽん', '50ぽん'], why: 'おとなの はは おやしらずも いれると 32ほん。ぬけたあとに おおきな はが はえるよ。' },
            { emoji: '👀', question: 'くらい ところで、ひとみ（めの くろい まる）は どうなる？', answer: 'おおきくなる', wrongs: ['ちいさくなる', 'あかくなる', 'なくなる'], why: 'ひかりを たくさん いれるためだよ。あかるい ところでは ちいさくなるよ。' },
            { emoji: '😴', question: 'ねている あいだ、のうは なにを している？', answer: 'おぼえたことを せいりする', wrongs: ['なにも していない', 'ほねを かぞえる', 'ごはんを つくる'], why: 'よく ねると、べんきょうや うんどうで おぼえたことが みに つくよ。' },
            { emoji: '💪', question: 'うでを まげる ときに、ちぢんで はたらくのは？', answer: 'きんにく', wrongs: ['つめ', 'かみのけ', 'は'], why: 'きんにくが ちぢんで ほねを ひっぱるから、うでが まがるよ。' },
        ],
    },
    {
        id: 'earth', label: '🌏 ちきゅうと てんき', questions: [
            { emoji: '☁️', question: 'くもは なにで できている？', answer: 'ちいさな みずや こおりの つぶ', wrongs: ['わた', 'けむり', 'しろい すな'], why: 'つぶが あつまって おもくなると、あめや ゆきに なって おちてくるよ。' },
            { emoji: '🌈', question: 'にじは なにと なにで できる？', answer: 'おひさまの ひかりと みずの つぶ', wrongs: ['かぜと すな', 'つきと ほし', 'くもと かみなり'], why: 'ひかりが みずの つぶの なかで まがって、いろに わかれるよ。' },
            { emoji: '⚡', question: 'とおくの かみなりは、ひかった あとで おとが する。なぜ？', answer: 'おとより ひかりが はやいから', wrongs: ['おとが かくれているから', 'おとの ほうが はやいから', 'かみなりが 2ついるから'], why: 'ひかりは すぐ とどくけど、おとは 1びょうに 340メートルくらいしか すすまないよ。' },
            { emoji: '🌊', question: 'ちきゅうの ひょうめんで、いちばん ひろいのは どれ？', answer: 'うみ', wrongs: ['りく', 'さばく', 'もり'], why: 'ちきゅうの 10の うち 7くらいは うみだよ。' },
            { emoji: '🧂', question: 'うみの みずが しょっぱいのは なぜ？', answer: 'しおが とけているから', wrongs: ['さかなが しおを まくから', 'なつに あついから', 'なみが あるから'], why: 'いわの なかの しおの もとが、ながい じかんを かけて うみに たまったよ。' },
            { emoji: '🌗', question: 'ひると よるが あるのは なぜ？', answer: 'ちきゅうが まわっているから', wrongs: ['おひさまが ねむるから', 'くもが かくすから', 'つきが おすから'], why: 'ちきゅうは 1にちに 1かい まわるよ。おひさまの ほうを むくと ひるだよ。' },
            { emoji: '❄️', question: 'ゆきの けっしょうは、おもに どんな かたち？', answer: 'ろっかくけい', wrongs: ['さんかくけい', 'しかくけい', 'ほしの かたち（5つの かど）'], why: 'こおりの つぶは 6つの ほうこうに そだちやすいよ。' },
            { emoji: '🦕', question: 'おおむかしの いきものの からだや あとが、いしなどに のこったものは？', answer: 'かせき', wrongs: ['ほうせき', 'れんが', 'かざん'], why: 'かせきを しらべると、きょうりゅうの くらしが わかるよ。' },
            { emoji: '🌋', question: 'かざんから でてくる、とけた あつい いわは？', answer: 'ようがん', wrongs: ['おんせん', 'すな', 'せきゆ'], why: 'ちきゅうの なかの マグマが、そとに でたものが ようがんだよ。' },
            { emoji: '🌅', question: 'おひさまは どの ほうがくから のぼる？', answer: 'ひがし', wrongs: ['にし', 'みなみ', 'きた'], why: 'ひがしから のぼって、にしに しずむよ。' },
            { emoji: '🕛', question: 'はれた ひの かげが いちばん みじかいのは いつごろ？', answer: 'おひるごろ', wrongs: ['あさ はやく', 'ゆうがた', 'よなか'], why: 'おひさまが たかい ところに あると、かげは みじかくなるよ。' },
            { emoji: '🗻', question: 'にほんで いちばん たかい やまは？', answer: 'ふじさん', wrongs: ['たかおさん', 'あそさん', 'エベレスト'], why: 'ふじさんの たかさは 3776メートル。かざんだよ。' },
        ],
    },
    {
        id: 'space', label: '🚀 うちゅう', questions: [
            { emoji: '☀️', question: 'たいようは どんな ほし？', answer: 'じぶんで ひかる ほし', wrongs: ['こおりの ほし', 'つきの こども', 'みずの ほし'], why: 'よぞらの せいざの ほしも、たいようと おなじ じぶんで ひかる ほしだよ。' },
            { emoji: '🌙', question: 'つきが ひかって みえるのは なぜ？', answer: 'たいようの ひかりを はねかえすから', wrongs: ['でんきが ついているから', 'もえているから', 'ほたるが いるから'], why: 'つきは じぶんでは ひかっていないよ。' },
            { emoji: '🌓', question: 'つきの かたちが かわって みえるのは なぜ？', answer: 'ひかりの あたって みえる ところが かわるから', wrongs: ['つきが かけるから', 'くもが たべるから', 'つきが しぼむから'], why: 'つきは いつも まるいよ。ちきゅうの まわりを まわるから、みえかたが かわるんだよ。' },
            { emoji: '🟤', question: 'たいようけいで いちばん おおきい わくせいは？', answer: 'もくせい', wrongs: ['ちきゅう', 'かせい', 'すいせい'], why: 'もくせいの はばは、ちきゅうを 11こ ならべたくらい あるよ。' },
            { emoji: '🪐', question: 'おおきな わ（リング）で ゆうめいな わくせいは？', answer: 'どせい', wrongs: ['きんせい', 'かせい', 'ちきゅう'], why: 'わは、たくさんの こおりや いわの つぶで できているよ。' },
            { emoji: '🌍', question: 'ちきゅうが たいようの まわりを 1しゅうするのに かかるのは？', answer: 'やく 1ねん', wrongs: ['1にち', '1しゅうかん', '100ねん'], why: '365にちと すこし かかるよ。だから 4ねんに 1かいくらい うるうどしが あるよ。' },
            { emoji: '👨‍🚀', question: 'つきの うえで ジャンプすると どうなる？', answer: 'ちきゅうより たかく とべる', wrongs: ['ぜんぜん とべない', 'ちきゅうと おなじ', 'うちゅうの はてまで とんでいく'], why: 'つきが ひっぱる ちからは、ちきゅうの 6ぶんの1くらいだよ。' },
            { emoji: '🔇', question: 'うちゅうくうかんで おとが つたわらないのは なぜ？', answer: 'くうきが ほとんど ないから', wrongs: ['くらいから', 'ほしが うるさいから', 'さむいから'], why: 'おとは、くうきなどが ふるえて つたわるよ。' },
            { emoji: '🔥', question: 'たいように いちばん ちかい わくせいは？', answer: 'すいせい', wrongs: ['ちきゅう', 'どせい', 'かいおうせい'], why: 'たいようから、すいせい、きんせい、ちきゅう、かせいの じゅんばんだよ。' },
            { emoji: '🔴', question: 'かせいが あかく みえるのは なぜ？', answer: 'てつの さびを ふくむ すなが あるから', wrongs: ['もえているから', 'トマトが あるから', 'あかい ライトが あるから'], why: 'くぎが さびると あかちゃいろに なるのと にているよ。' },
            { emoji: '🌠', question: 'ながれぼしの しょうたいは？', answer: 'うちゅうの ちいさな ちり', wrongs: ['おちてくる つき', 'ひこうきの ライト', 'かみなり'], why: 'ちりが ちきゅうの くうきに とびこんで、ひかって みえるよ。' },
            { emoji: '🛰️', question: 'ちきゅうに いちばん ちかい ほしは？', answer: 'つき', wrongs: ['たいよう', 'かせい', 'もくせい'], why: 'それでも 38まんキロメートルくらい はなれているよ。' },
        ],
    },
    {
        id: 'things', label: '🧲 ものの ふしぎ', questions: [
            { emoji: '🧊', question: 'こおりを みずに いれると どうなる？', answer: 'うく', wrongs: ['そこに しずむ', 'すぐ きえる', 'おゆに なる'], why: 'みずは こおると ふくらむから、おなじ おおきさの みずより かるいよ。' },
            { emoji: '🧲', question: 'じしゃくに つくのは どれ？', answer: 'てつの クリップ', wrongs: ['アルミの 1えんだま', 'わりばし', 'ガラスの コップ'], why: 'きんぞくでも、アルミや どうは じしゃくに つかないよ。' },
            { emoji: '👤', question: 'かげは どうして できる？', answer: 'ひかりが さえぎられるから', wrongs: ['くろい みずが でるから', 'かぜが ふくから', 'つちが よごれるから'], why: 'ひかりは まっすぐ すすむから、ものの うしろに とどかないよ。' },
            { emoji: '🥁', question: 'おとが でている ものは、どうなっている？', answer: 'ふるえている', wrongs: ['こおっている', 'ひかっている', 'おもくなっている'], why: 'たいこに そっと さわると、ぶるぶるが わかるよ。' },
            { emoji: '🥤', question: 'つめたい コップの そとがわに つく みずは、どこから きた？', answer: 'まわりの くうき', wrongs: ['コップの なか', 'テーブル', 'てんじょう'], why: 'くうきの なかの みえない みずが、ひやされて つぶに なったよ。' },
            { emoji: '♨️', question: 'みずを どんどん あたためて ふっとうさせると、なにに かわる？', answer: 'すいじょうき', wrongs: ['こおり', 'あぶら', 'しお'], why: 'みずは、こおり、みず、すいじょうきと すがたを かえるよ。' },
            { emoji: '🚲', question: 'じてんしゃの ブレーキで とまれるのは なぜ？', answer: 'こすれる ちからが はたらくから', wrongs: ['かるくなるから', 'かぜが とまるから', 'じしゃくが あるから'], why: 'こすれる ちからを「まさつ」と いうよ。ゆきみちでは ちいさくて すべりやすいよ。' },
            { emoji: '⚖️', question: 'シーソーで、おとなと こどもが つりあうには？', answer: 'おとなが まんなかに ちかづく', wrongs: ['おとなが はしに いく', 'こどもが まんなかに いく', 'こどもが おりる'], why: 'まんなかから とおいほど、かたむける はたらきが おおきくなるよ。' },
            { emoji: '🚢', question: 'てつの ふねが うくのは なぜ？', answer: 'みずが うえに おしあげるから', wrongs: ['てつは みんな うくから', 'さかなが もちあげるから', 'なかに おゆが あるから'], why: 'なかが からっぽの おおきな かたちだと、みずを たくさん おしのけて、つよく おしあげられるよ。' },
            { emoji: '🧼', question: 'せっけんで あぶらよごれが おちるのは なぜ？', answer: 'あぶらと みずを まぜて くれるから', wrongs: ['いろを ぬるから', 'てが あつくなるから', 'においが いいから'], why: 'あぶらと みずは まざりにくいけど、せっけんが なかを とりもつよ。' },
            { emoji: '🎈', question: 'おなじ かみを、ひろげたまま おとすのと まるめて おとすのでは？', answer: 'まるめた ほうが はやく おちる', wrongs: ['ひろげた ほうが はやく おちる', 'かならず おなじ', 'どちらも おちない'], why: 'ひろげた かみは、くうきに たくさん ぶつかって ゆっくり おちるよ。ためしてみよう！' },
            { emoji: '🪞', question: 'かがみに うつるのは なぜ？', answer: 'ひかりを きれいに はねかえすから', wrongs: ['なかに ひとが いるから', 'カメラが あるから', 'みずが はいっているから'], why: 'つるつるの めんは、ひかりを おなじ むきに そろえて はねかえすよ。' },
        ],
    },
    {
        id: 'society', label: '🏙️ くらしと せかい', questions: [
            { emoji: '🚒', question: 'かじの ときに かける でんわばんごうは？', answer: '119', wrongs: ['110', '117', '100'], why: 'かじと きゅうきゅうしゃは 119。110は けいさつだよ。' },
            { emoji: '🚓', question: 'じけんや こうつうじこの ときに かける でんわばんごうは？', answer: '110', wrongs: ['119', '177', '101'], why: '110は けいさつ。けがを した ひとが いたら 119にも かけるよ。' },
            { emoji: '🗼', question: 'にほんの とどうふけんは、ぜんぶで いくつ？', answer: '47', wrongs: ['10', '27', '100'], why: 'とが 1つ、どうが 1つ、ふが 2つ、けんが 43あるよ。' },
            { emoji: '🧭', question: 'ふつうの ちずでは、うえは どの ほうがく？', answer: 'きた', wrongs: ['みなみ', 'ひがし', 'にし'], why: 'うえが きたなら、みぎは ひがし、したは みなみ、ひだりは にしだよ。' },
            { emoji: '🍞', question: 'パンの おもな ざいりょうは？', answer: 'こむぎ', wrongs: ['だいず', 'じゃがいも', 'わかめ'], why: 'こむぎを こなに して、みずと こねて ふくらませて やくよ。' },
            { emoji: '🫘', question: 'とうふは なにから できている？', answer: 'だいず', wrongs: ['こむぎ', 'おこめ', 'ぎゅうにゅう'], why: 'しょうゆ、みそ、なっとうも、だいずから つくるよ。' },
            { emoji: '♻️', question: 'ペットボトルを わけて すてるのは なぜ？', answer: 'もういちど つかうため', wrongs: ['うみに ながすため', 'おもく するため', 'ジュースに するため'], why: 'とかして、ふくや あたらしい ボトルに うまれかわるよ。' },
            { emoji: '🟡', question: 'みちに ある きいろい でこぼこの ブロックは なんの ため？', answer: 'めの ふじゆうな ひとが あるくため', wrongs: ['かざるため', 'じてんしゃを とめるため', 'みずを ためるため'], why: 'あしの うらや つえで、すすむ みちや とまる ところが わかるよ。うえに ものを おかないでね。' },
            { emoji: '🏫', question: 'みちや がっこうを つくる おかねは、おもに どこから でている？', answer: 'みんなが はらう ぜいきん', wrongs: ['せんせいの おこづかい', 'おまつりの けいひん', 'ひろった おかね'], why: 'かいものの ときの しょうひぜいも、ぜいきんの ひとつだよ。' },
            { emoji: '🌐', question: 'せかいで いちばん ひろい くには？', answer: 'ロシア', wrongs: ['にほん', 'アメリカ', 'ブラジル'], why: 'にほんの 45ばいくらいの ひろさが あるよ。' },
            { emoji: '🇧🇷', question: 'にほんが よるの とき、ブラジルは だいたい いつ？', answer: 'ひる', wrongs: ['おなじ よる', 'いつも ゆうがた', 'いつも あさ'], why: 'ちきゅうの はんたいがわに あるから、ひると よるが ほとんど ぎゃくだよ。' },
            { emoji: '📅', question: '2がつ29にちが ある としを なんという？', answer: 'うるうどし', wrongs: ['おおどし', 'はんぶんどし', 'ゆきどし'], why: 'だいたい 4ねんに 1かい あって、その としは 366にちだよ。' },
        ],
    },
];

function initScienceQuiz() {
    const gameContainer = document.getElementById('science-quiz');
    if (!gameContainer) return;

    let topic = SCIENCE_TOPICS[0];
    let current = null;
    let answered = false;

    const review = typeof window.createReviewQueue === 'function'
        ? window.createReviewQueue('science-quiz') : null;
    const progress = window.gameProgress
        ? window.gameProgress.createSession('science-quiz', { flushEvery: 5 }) : null;
    // テーマごとに、まだ出していない問題。全部出したら最初に戻る
    const unseen = new Map();

    const find = selector => gameContainer.querySelector(selector);

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    function shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function buildUI() {
        gameContainer.innerHTML = `
            <h2>はかせクイズ</h2>
            <div class="level-selector" role="group" aria-label="テーマ"></div>
            <div class="science-emoji" aria-hidden="true"></div>
            <p class="science-question"></p>
            <button type="button" class="speak-btn science-speak">🔊 もんだいを きく</button>
            <div class="science-choices"></div>
            <p class="science-feedback" aria-live="polite"></p>
            <button type="button" class="speak-btn science-next" hidden>つぎへ ▶</button>
        `;
        const selector = find('.level-selector');
        SCIENCE_TOPICS.forEach(item => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.dataset.topic = item.id;
            button.textContent = item.label;
            button.addEventListener('click', () => {
                topic = item;
                startRound();
            });
            selector.appendChild(button);
        });
        find('.science-speak').addEventListener('click', () => {
            const labels = Array.from(gameContainer.querySelectorAll('.science-choice'), b => b.textContent);
            speak(`${current.question} ${labels.join('、')}`);
        });
        find('.science-next').addEventListener('click', startRound);
    }

    function pickQuestion() {
        let rest = unseen.get(topic.id) || [];
        if (rest.length === 0) rest = topic.questions.filter(q => q !== current);
        const due = review ? review.narrow(topic.questions, q => q.question) : topic.questions;
        // narrow が絞りこんだときは復習、そうでなければまだ出していない問題から
        const pool = due.length < topic.questions.length && due.some(q => q !== current)
            ? due.filter(q => q !== current) : rest;
        const question = pool[Math.floor(Math.random() * pool.length)];
        unseen.set(topic.id, rest.filter(q => q !== question));
        return question;
    }

    function startRound() {
        answered = false;
        current = pickQuestion();
        gameContainer.querySelectorAll('.level-btn').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.topic === topic.id));
        });
        find('.science-emoji').textContent = current.emoji;
        find('.science-question').textContent = current.question;
        find('.science-feedback').textContent = '';
        find('.science-next').hidden = true;

        const choices = find('.science-choices');
        choices.textContent = '';
        shuffle([current.answer, ...current.wrongs]).forEach(label => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'science-choice';
            button.textContent = label;
            button.addEventListener('click', () => checkAnswer(label, button));
            choices.appendChild(button);
        });
    }

    function checkAnswer(label, button) {
        if (answered) return;
        answered = true;
        const isCorrect = label === current.answer;
        if (progress) progress.answer(isCorrect);
        const overcame = review ? review.record(current.question, isCorrect) : false;

        gameContainer.querySelectorAll('.science-choice').forEach(b => {
            if (b.textContent === current.answer) b.classList.add('correct');
        });
        if (!isCorrect) button.classList.add('incorrect');

        const head = isCorrect
            ? `せいかい！${overcame ? 'にがてを こくふくしたね！' : ''} 🎉`
            : `こたえは「${current.answer}」だよ。`;
        find('.science-feedback').textContent = `${head} ${current.why}`;
        speak(`${isCorrect ? 'せいかい！' : ''}${current.answer}。${current.why}`);
        find('.science-next').hidden = false;
    }

    buildUI();
    startRound();
}

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initScienceQuiz);
}

if (typeof module !== 'undefined') {
    module.exports = { initScienceQuiz, SCIENCE_TOPICS };
}
