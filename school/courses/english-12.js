/** 高校3年 英語（英語コミュニケーションIII・論理・表現III の内容に合わせた書き下ろし。演説は作者の権利が切れたものから引用） */
(function () {
    const Kit = typeof module !== 'undefined' ? require('../kit.js') : window.SchoolKit;
    const { order, pick, quiz, withPassage, english } = Kit;
    const { fillIn, arrange, hear, meaning } = english;

    const BEES = 'How can a honeybee tell her sisters where to find flowers? She has no words and no map. Instead, she dances.\nWhen a bee returns from a rich field of flowers, she moves in the shape of a figure eight on the honeycomb. In the middle of the figure, she runs straight while shaking her body from side to side. The direction of this straight run shows the direction of the flowers in relation to the sun, and the length of the run shows how far away they are. The longer she runs, the farther the flowers.\nWhat makes this system remarkable is that the dance is performed in the dark, inside the hive. The other bees cannot see it well; they follow the dancer closely and feel her movements. In other words, they "read" the message with their bodies.\nThe dance was explained by the Austrian scientist Karl von Frisch, who shared a Nobel Prize in 1973. At first, not everyone believed that an insect could use such a system. It took years of careful experiments to persuade them. The bees, of course, had known it all along.';
    const SURVEY = 'A high school asked 400 students how they usually get news. They could choose only one answer. Social media was the most common answer (52%), followed by television (24%), news websites or apps (15%), and newspapers (4%). The rest said that they did not follow the news.\nThe school also asked, "Do you check whether a news story is true before you share it?" Among those who chose social media, 35% answered "always" or "often," while the figure was 60% among those who chose news websites or apps.\n(This is an imaginary survey.)';
    const TRANSLATION = 'Machine translation has become so good that some people ask a simple question: why should we spend years learning a foreign language?\nIt is true that a smartphone can now help a tourist order dinner or find the right train. For such purposes, a machine may be all we need. It would be foolish to refuse a useful tool.\nHowever, learning a language is not only a way to exchange information. When you learn that English has no exact word for "itadakimasu," you begin to notice what the word does: it thanks not only the cook but also the living things on the plate. A machine can give you a translation, but it cannot do the noticing for you.\nMoreover, when we speak to someone in their own language, however poorly, we show that we are willing to make an effort. That effort itself is a message.\nThe question, therefore, is not whether machines or people translate better. It is what we want to become through learning.';
    const BUS = 'The last bus left at 9:40. Mio reached the stop at 9:41.\nShe sat down on the bench and looked at her exam papers under the weak light. Sixty-two points. She had told her mother that she would study at the library until late, which was true. She had not told her that it was not working.\n"Missed it?" An old woman was closing the flower shop across the street. Mio nodded. The woman disappeared into the shop and came back with two paper cups of tea and a small pot with nothing in it but soil.\n"What is it?" asked Mio.\n"I planted it in October," said the woman. "Looks like nothing, doesn\'t it? My husband used to dig them up to see if they were growing. He killed a lot of tulips that way."\nMio laughed for the first time that day. When her mother\'s car finally turned the corner, the woman put the pot into her hands. "Don\'t dig," she said.\nAt home, Mio put the pot by the window. Then she opened her textbook to the page she had closed.';
    const GETTYSBURG = 'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.\n…that government of the people, by the people, for the people, shall not perish from the earth.';

    const course = {
        id: 'english-12',
        boss: '🌐 バベルドラゴン',
        units: [
            {
                id: 'honegumi', emoji: '🦴', title: '長い文の骨組み', goal: '主語と動詞が見えれば、こわくない', foe: '🦴 ナガブンリュウ',
                lesson: [
                    { text: '**まず、文の動詞をさがす**\nThe book (that my uncle gave me last year) **is** interesting.\nかっこの中は、the book の説明。\n骨組みは **The book is interesting.**\nthat / which / who のあとの動詞は、**文全体の動詞ではない** よ。', say: ['The book that my uncle gave me last year is interesting.'], ask: pick('The man standing by the two windows （　　） my teacher.', 'is', ['are', 'being', 'be'], '主語は The man。近くの windows にだまされないで。') },
                    { text: '**主語が長くなるパターン**\n**To 〜** / **〜ing** … To learn a language takes time.\n**What 〜** … What he said **was** true.\n**That 〜** … That the earth is round **is** well known.\n**Whether 〜** … Whether it is true **does** not matter.\nどれも、1つのまとまりとして **単数** あつかい。', say: ['What he said was true.', 'Whether it is true does not matter.'] },
                    { text: '**形式主語・形式目的語の it**\n**It** is clear **that** he is right.\nI found **it** difficult **to** solve the problem.\n（it = to solve the problem）\n**make it a rule to** 〜 … 〜することにしている\n**take it for granted that** 〜 … 〜を当然と思う', say: ['I found it difficult to solve the problem.', 'I make it a rule to get up early.'], ask: pick('I found （　　） easy to read the book.', 'it', ['that', 'what', 'this'], 'to read 以下を指す、形式目的語だよ。') },
                ],
                questions: [
                    fillIn([['The number of tourists _ increasing.', 'is', ['are', 'have', 'were'], '観光客の数が増えている。', '主語は The number（数）で、単数。'], ['A number of tourists _ waiting outside.', 'are', ['is', 'has', 'was'], '多くの観光客が、外で待っている。', 'a number of は「多くの」。主語は tourists。'], ['What I want to know _ the reason.', 'is', ['are', 'do', 'being'], '私が知りたいのは、理由だ。', 'What 〜 のまとまりが主語。'], ['One of my friends _ in Canada.', 'lives', ['live', 'living', 'are living'], '友人の一人が、カナダに住んでいる。', '主語は One。']]),
                    fillIn([['I take it for _ that you will come.', 'granted', ['given', 'grant', 'sure'], '君が来るのは当然だと思っている。', 'take it for granted that 〜。'], ['I make it a _ to walk to school.', 'rule', ['way', 'plan', 'law'], '私は、歩いて学校に行くことにしている。', 'make it a rule to 〜。'], ['_ is important that you tell the truth.', 'It', ['That', 'What', 'This'], '君が本当のことを言うのが大切だ。', 'that 以下を指す形式主語。'], ['Computers have made _ possible to work at home.', 'it', ['that', 'them', 'so'], 'コンピューターのおかげで、家で働けるようになった。', 'to work 以下を指すよ。']]),
                    ...[0, 1].map(() => quiz([['The girl who won the two races is my sister.', 'is'], ['The letters written by the poet were found in Kyoto.', 'were found'], ['What makes him popular is his kindness.', 'is'], ['The idea that animals have feelings interests many people.', 'interests'], ['Students living far from school often get up early.', 'get up']], c => `**${c}**\n文全体の動詞は？`)),
                    arrange([['What|he|told me|was|a lie', '彼が私に言ったことは、うそだった。', 'What he told me が主語。'], ['Whether|he will come|does not|matter', '彼が来るかどうかは、重要ではない。', 'Whether 〜 が主語。'], ['I|found|it|hard|to believe him', '彼を信じるのは難しいと分かった。', 'it は to believe him を指すよ。']]),
                    meaning([['The fact that he said nothing made me worry.', '彼が何も言わなかったという事実が、私を心配にさせた', ['彼が言った事実は、私には何でもなかった', '彼は、私を心配して何も言わなかった', '事実を言わなかったので、彼は心配した'], '主語は The fact、動詞は made。'], ['The more important question is how to use it.', 'より重要な問いは、それをどう使うかだ', ['それを使えば使うほど、重要になる', 'それの使い方は、重要ではない', '重要な問いほど、よく使われる'], '〈the+比較級+名詞〉で、「より〜なほう」。']]),
                    hear([['What he said is true.', '彼が言ったことは本当だ。'], ['He said that it is true.', '彼は、それは本当だと言った。'], ['It is true that he said so.', '彼がそう言ったのは本当だ。'], ['Is what he said true?', '彼が言ったことは本当ですか。']]),
                ],
            },
            {
                id: 'goho', emoji: '🧲', title: '動詞の語法', goal: '動詞が、後ろの形を決める', foe: '🧲 ドウシマグネット',
                lesson: [
                    { text: '**自動詞と他動詞**\n前置詞が **いらない** 動詞：**discuss** the plan / **marry** him / **reach** the station / **approach** the house / **resemble** her mother\n**まぎらわしいペア**\n**lie**-lay-lain（横になる） / **lay**-laid-laid（横たえる）\n**rise**-rose-risen（上がる） / **raise**-raised-raised（上げる）', ask: pick('Prices （　　） last month.', 'rose', ['raised', 'were risen', 'raise'], '「値段が上がった」。目的語がないから、自動詞 rise の過去形。') },
                    { text: '**提案・要求・命令の動詞 + that + 原形**\n**suggest, propose, demand, insist, recommend, order**\nI suggested that he **see** a doctor.\n主語が he でも、過去の文でも、**動詞の原形**（または should+原形）になるよ。', say: ['I suggested that he see a doctor.', 'She insisted that the meeting be held on Monday.'] },
                    { text: '**動詞 + 人 + 前置詞 + 物**\n**remind** A **of** B … AにBを思い出させる\n**inform** A **of** B … AにBを知らせる\n**rob** A **of** B … AからBをうばう（steal B from A）\n**provide** A **with** B … AにBをあたえる\n**prevent** A **from** 〜ing … Aが〜するのを防ぐ\n**regard** A **as** B … AをBとみなす', say: ['This song reminds me of my childhood.', 'The rain prevented us from going out.'], test: { yes: 'of を使う', no: 'with を使う', items: [['🎵', 'remind me （　） my childhood', true, 'remind A of B'], ['🍱', 'provide them （　） food', false, 'provide A with B'], ['👜', 'rob him （　） his bag', true, 'rob A of B'], ['📦', 'supply the town （　） water', false, 'supply A with B']] } },
                ],
                questions: [
                    fillIn([['We _ the problem for two hours.', 'discussed', ['discussed about', 'talked', 'said'], '私たちは、その問題を2時間話し合った。', 'discuss は他動詞。'], ['She _ her baby on the bed.', 'laid', ['lay', 'lied', 'lain'], '彼女は、赤ちゃんをベッドに寝かせた。', 'lay（横たえる）の過去形は laid。'], ['He _ down on the sofa and fell asleep.', 'lay', ['laid', 'lied', 'lain'], '彼はソファに横になり、眠った。', 'lie（横になる）の過去形は lay。'], ['_ your hand if you have a question.', 'Raise', ['Rise', 'Rose', 'Arise'], '質問があれば、手を挙げなさい。', '目的語 your hand があるから raise。']]),
                    fillIn([['The doctor recommended that he _ smoking.', 'stop', ['stops', 'stopped', 'stopping'], '医者は、彼がたばこをやめるよう勧めた。', 'recommend that+原形。'], ['She demanded that she _ told the truth.', 'be', ['is', 'was', 'being'], '彼女は、本当のことを話すよう求めた。', 'demand that+原形。受け身なので be told。'], ['This picture reminds me _ my trip to Nara.', 'of', ['with', 'for', 'from'], 'この写真は、奈良への旅を思い出させる。', 'remind A of B。'], ['The noise prevented me _ sleeping.', 'from', ['of', 'to', 'with'], '騒音で、眠れなかった。', 'prevent A from 〜ing。']]),
                    fillIn([['My mother made me _ my room.', 'clean', ['to clean', 'cleaned', 'cleaning'], '母は、私に部屋をそうじさせた。', 'make+人+原形。'], ['The news made her _.', 'happy', ['happily', 'happiness', 'to happy'], 'その知らせは、彼女を幸せにした。', 'SVOC の C には形容詞。'], ['I had my hair _ yesterday.', 'cut', ['cutting', 'to cut', 'cuts'], '昨日、髪を切ってもらった。', 'have+物+過去分詞。'], ['He _ me to try again.', 'encouraged', ['suggested', 'said', 'hoped'], '彼は、もう一度やるようはげましてくれた。', 'encourage+人+to do。suggest や hope は、この形をとらないよ。']]),
                    ...[0, 1].map(() => quiz([['He married with Kate.', 'He married Kate.'], ['Please explain me the rule.', 'Please explain the rule to me.'], ['She resembles to her mother.', 'She resembles her mother.'], ['I hope you to succeed.', 'I hope that you will succeed.'], ['The price is expensive.', 'The price is high.']], c => `**${c}**\nまちがいを直すと？`)),
                    arrange([['They|robbed|him|of|his money', '彼らは、彼からお金をうばった。', 'rob+人+of+物。'], ['We|regard|him|as|a hero', '私たちは、彼を英雄とみなしている。', 'regard A as B。'], ['I|suggested|that|we|take a break', '私は、休けいすることを提案した。', 'suggest that+原形。']]),
                    hear([['He had his bike stolen.', '彼は、自転車を盗まれた。'], ['He stole a bike.', '彼は、自転車を盗んだ。'], ['He had his bike repaired.', '彼は、自転車を直してもらった。'], ['He repaired his bike.', '彼は、自転車を直した。']]),
                ],
            },
            {
                id: 'zenchishi', emoji: '🧭', title: '前置詞のイメージ', goal: '丸暗記より、絵で覚えよう', foe: '🧭 ゼンチシコンパス',
                lesson: [
                    { text: '**1つのイメージから、広がる**\n**on** … 接している → on the wall / on Monday / **depend on** / on foot\n**off** … はなれる → take off / 20% off\n**over** … 弧をえがいてこえる → over the river / over 100 people / **get over** a cold\n**through** … 通りぬける → through the tunnel / all through the night' },
                    { text: '**for / to / at**\n**for** … 向かう気持ち → leave for Tokyo / for sale / **for or against**（賛成か反対か）\n**to** … 到着する → go to Tokyo / to my surprise\n**at** … 一点 → at noon / look at / at 60 km an hour\n**against** … ぶつかる → against the wall / against the plan', ask: pick('Are you for or （　　） the plan?', 'against', ['off', 'from', 'over'], '「賛成ですか、反対ですか」。') },
                    { text: '**まとまりで使う前置詞**\n**because of / due to / owing to** … 〜のために（原因）\n**in spite of / despite** … 〜にもかかわらず\n**instead of** … 〜の代わりに　**according to** … 〜によれば\n**by means of** … 〜によって（手段）　**in addition to** … 〜に加えて\n**regardless of** … 〜に関係なく　**in terms of** … 〜の点から', say: ['We went out in spite of the rain.', 'Anyone can join regardless of age.'] },
                    { text: '**前置詞か、接続詞か**\n前置詞のあと … **名詞**\n接続詞のあと … **主語+動詞**\n**despite** the rain ↔ **although** it rained\n**because of** the snow ↔ **because** it snowed\n**during** the vacation ↔ **while** I was on vacation', test: { yes: '後ろは名詞', no: '後ろは主語+動詞', items: [['🌧️', 'despite', true, '前置詞'], ['🌂', 'although', false, '接続詞'], ['🏖️', 'during', true, '前置詞'], ['⏳', 'while', false, '接続詞']] } },
                ],
                questions: [
                    fillIn([['_ the heavy rain, the game was held.', 'Despite', ['Although', 'Because', 'While'], '大雨にもかかわらず、試合は行われた。', '後ろが名詞だから、前置詞。'], ['_ it rained heavily, the game was held.', 'Although', ['Despite', 'In spite of', 'During'], '大雨が降ったが、試合は行われた。', '後ろが主語+動詞だから、接続詞。'], ['The train was late _ the snow.', 'because of', ['because', 'though', 'instead of'], '雪のために、電車が遅れた。', '後ろが名詞だから because of。'], ['I visited my uncle _ the summer vacation.', 'during', ['while', 'when', 'since then'], '夏休みの間に、おじをたずねた。', 'during+名詞。']]),
                    fillIn([['Anyone can enter _ of age.', 'regardless', ['because', 'instead', 'spite'], '年齢に関係なく、だれでも入れる。', 'regardless of 〜。'], ['_ to the weather report, it will snow.', 'According', ['Owing', 'Due', 'Thanks'], '天気予報によれば、雪が降る。', 'according to 〜。'], ['He drank tea _ of coffee.', 'instead', ['because', 'spite', 'means'], '彼は、コーヒーの代わりに紅茶を飲んだ。', 'instead of 〜。'], ['In _ to English, she speaks French.', 'addition', ['spite', 'terms', 'front'], '英語に加えて、彼女はフランス語を話す。', 'in addition to 〜。']]),
                    fillIn([['It took me a week to get _ my cold.', 'over', ['off', 'against', 'at'], 'かぜが治るのに、1週間かかった。', 'get over は「乗りこえる」。'], ['He was leaning _ the wall.', 'against', ['through', 'over', 'to'], '彼は、かべに寄りかかっていた。', 'against は、ぶつかり合う力。'], ['The train _ Osaka leaves at ten.', 'for', ['at', 'through', 'over'], '大阪行きの電車は、10時に出る。', 'for は、向かう方向。'], ['_ my surprise, he agreed.', 'To', ['For', 'At', 'With'], 'おどろいたことに、彼は賛成した。', 'to+one\'s+感情の名詞。']]),
                    arrange([['It|depends|on|the weather', 'それは天気次第だ。', 'depend on 〜。'], ['Thanks|to|your advice,|I|succeeded', '君の助言のおかげで、成功した。', 'thanks to 〜。'], ['In terms|of|cost,|this plan|is better', '費用の点では、この計画のほうがよい。', 'in terms of 〜。']]),
                    meaning([['I am against the idea.', '私は、その考えに反対だ', ['私は、その考えに賛成だ', '私は、その考えが分からない', '私は、その考えを思いついた'], 'against は、ぶつかるイメージ。'], ['The shop is open all through the year.', 'その店は、一年中開いている', ['その店は、一年前に開いた', 'その店は、来年開く', 'その店は、一年で閉まる'], '通りぬけるイメージだね。']]),
                    hear([['He left for the station.', '彼は、駅に向かって出発した。'], ['He left the station.', '彼は、駅を出発した。'], ['He arrived at the station.', '彼は、駅に着いた。'], ['He left it at the station.', '彼は、それを駅に置いてきた。']]),
                ],
            },
            {
                id: 'joho', emoji: '🪄', title: '譲歩と条件の表現', goal: 'たとえ何があっても、読みとる', foe: '🪄 ノーマターキング',
                lesson: [
                    { text: '**〜ever = no matter 〜**\n**However** hard you try = **No matter how** hard you try … どんなにがんばっても\n**Whatever** happens = **No matter what** happens … 何が起ころうと\n**Whoever** comes … だれが来ても／来る人はだれでも\n**Wherever** you go … どこへ行っても', say: ['However hard you try, you cannot do it alone.', 'Whatever happens, I will help you.'], ask: pick('（　　） tired he is, he never stops.', 'However', ['Whatever', 'Whoever', 'Wherever'], '形容詞 tired が続くから、However（=No matter how）。') },
                    { text: '**譲歩のいろいろな形**\n**even if** … たとえ〜でも（仮定）\n**even though** … 〜なのに（事実）\n形容詞+**as**+主語+動詞 … **Young as he is**, he is wise.（若いけれど）\n**while / whereas** … 一方で〜\n**It is true that 〜, but …** … 確かに〜だが、…' },
                    { text: '**条件を表すことば**\n**unless** … 〜でないかぎり\n**as long as** … 〜するかぎり（条件）\n**as far as** … 〜するかぎり（範囲） **as far as I know**\n**provided (that)** … 〜という条件で\n**in case** … 〜するといけないから\n**once** … いったん〜すると', say: ['You can stay here as long as you are quiet.', 'As far as I know, he is honest.', 'Take an umbrella in case it rains.'], test: { yes: 'as long as', no: 'as far as', items: [['🤫', '静かにしている（　）、いてよい', true, '条件'], ['🧠', '私の知っている（　）、彼は正直だ', false, '知識の範囲'], ['👀', '見わたす（　）、海だ', false, '目の届く範囲'], ['💛', '生きている（　）、忘れない', true, '〜の間ずっと']] } },
                ],
                questions: [
                    fillIn([['_ I know, the store is closed today.', 'As far as', ['As long as', 'As soon as', 'As well as'], '私の知るかぎり、店は今日は休みだ。', '範囲を表すのは as far as。'], ['You may go out _ you come back by six.', 'as long as', ['as far as', 'unless', 'even though'], '6時までに帰るなら、出かけてよい。', '条件を表すのは as long as。'], ['Take a map _ you get lost.', 'in case', ['unless', 'so far', 'even if'], '道に迷うといけないから、地図を持っていきなさい。', 'in case 〜。'], ['We will miss the train _ we hurry.', 'unless', ['if', 'once', 'because'], '急がないと、電車に乗り遅れる。', 'unless=if … not。']]),
                    fillIn([['_ happens, stay calm.', 'Whatever', ['However', 'Whenever', 'Wherever'], '何が起こっても、落ち着いていなさい。', '主語になるのは Whatever。'], ['_ hard it may be, I will finish it.', 'However', ['Whatever', 'Whichever', 'Whoever'], 'どんなに難しくても、終わらせる。', 'however+形容詞・副詞。'], ['_ wins, I will be happy.', 'Whoever', ['However', 'Wherever', 'Whenever'], 'だれが勝っても、私はうれしい。', '人を表す主語は Whoever。'], ['No matter _ you live, you can join online.', 'where', ['what', 'who', 'how'], 'どこに住んでいても、オンラインで参加できる。', 'no matter where=wherever。']]),
                    meaning([['Young as she is, she has a lot of experience.', '彼女は若いけれど、経験が豊かだ', ['彼女は若いので、経験が少ない', '彼女と同じくらい若い人は、経験がある', '若いころ、彼女は経験を積んだ'], '形容詞+as+主語+動詞は、「〜だけれども」。'], ['Even if it rains, we will go.', 'たとえ雨が降っても、行くつもりだ', ['雨が降ったので、行かない', '雨が降らなければ、行く', '雨が降るまで、待つつもりだ'], 'even if は「たとえ〜でも」。'], ['Once you learn it, you will never forget it.', 'いったん覚えれば、決して忘れない', ['一度しか、覚えられない', '昔覚えたことは、忘れた', '一度忘れたら、覚えられない'], 'once は「いったん〜すると」。']]),
                    ...[0, 1].map(() => quiz([['However rich you are', 'No matter how rich you are'], ['Whatever you say', 'No matter what you say'], ['Whoever calls', 'No matter who calls'], ['Wherever he goes', 'No matter where he goes'], ['Whenever you come', 'No matter when you come']], c => `**${c}** と同じ意味は？`)),
                    arrange([['No matter|what|he|says,|don\'t believe him', '彼が何を言っても、信じるな。', 'no matter what+主語+動詞。'], ['It is|true|that|he is rich,|but he is not happy', '確かに彼は金持ちだが、幸せではない。', 'It is true that 〜, but …。'], ['However|busy|she|is,|she calls her mother', 'どんなに忙しくても、彼女は母に電話する。', 'however+形容詞+主語+動詞の順。']]),
                    hear([['I will go even if it rains.', 'たとえ雨でも行く。'], ['I will go unless it rains.', '雨が降らないかぎり行く。'], ['I will not go if it rains.', '雨なら行かない。'], ['I went even though it was raining.', '雨が降っていたのに行った。']]),
                ],
            },
            {
                id: 'shoryaku', emoji: '🫥', title: '省略・同格・挿入', goal: '書かれていない言葉を、おぎなう', foe: '🫥 ショウリャクニンジャ',
                lesson: [
                    { text: '**くり返しは、消える**\nSome like tea, and others (like) coffee.\nI wanted to help, but I wasn\'t able **to** (help).\n**接続詞のあとの「主語+be」** も消えるよ。\n**When (I was) young**, I lived in Kobe.\n**if (it is) necessary** … 必要なら　**if (it is) possible** … できれば', say: ['When young, I lived in Kobe.', 'I will help you if necessary.'], ask: pick('**While in London, I met her.** 省かれているのは？', 'I was', ['she was', 'it is', 'you are'], 'While I was in London だね。') },
                    { text: '**同格 … 言いかえて説明する**\nMr. Mori**,** our teacher**,** is from Aomori.\nthe fact **that** he lied … 彼がうそをついた **という** 事実\nthe idea **of** living abroad … 外国で暮らす **という** 考え\n**同格の that と、関係代名詞の that**\n後ろが **完全な文** → 同格\n後ろに **名詞の穴** がある → 関係代名詞', test: { yes: '同格の that', no: '関係代名詞の that', items: [['📰', 'the news that he won', true, 'he won は完全な文'], ['📺', 'the news that I heard', false, 'heard の目的語がない'], ['💡', 'the idea that all people are equal', true, '完全な文'], ['🎁', 'the gift that she gave me', false, 'gave の目的語が1つない']] } },
                    { text: '**挿入 … いったん飛ばして読む**\nThis plan**, I think,** is the best.\nHe is**, so to speak,** a walking dictionary.（いわば）\nThere are few**, if any,** mistakes.（あるとしても）\nHe seldom**, if ever,** gets angry.（あるとしても、めったに）\nコンマではさまれた所を外すと、骨組みが見えるよ。', say: ['He is, so to speak, a walking dictionary.', 'There are few, if any, mistakes.'] },
                ],
                questions: [
                    fillIn([['There is little, if _, hope.', 'any', ['ever', 'so', 'not'], '望みは、あるとしてもほとんどない。', '名詞について言うときは if any。'], ['She seldom, if _, watches TV.', 'ever', ['any', 'some', 'never'], '彼女は、めったにテレビを見ない。', '回数について言うときは if ever。'], ['He is, so to _, a grown-up baby.', 'speak', ['say', 'talk', 'tell'], '彼は、いわば大きな赤ちゃんだ。', 'so to speak。'], ['The fact _ he is young does not matter.', 'that', ['which', 'what', 'of'], '彼が若いという事実は、重要ではない。', '同格の that。']]),
                    ...[0, 1].map(() => quiz([['When asked, he said nothing.', 'he was'], ['If possible, come by noon.', 'it is'], ['Though tired, I kept working.', 'I was'], ['While walking, she sang.', 'she was']], c => `**${c}**\n省かれているのは？`)),
                    pick('**You don\'t have to go if you don\'t want to.** 最後の to のあとに省かれているのは？', 'go', ['want', 'have', 'you'], 'to だけ残して、くり返しの go を省いているよ。'),
                    meaning([['Few, if any, people know the truth.', '真実を知る人は、いたとしてもほとんどいない', ['真実を知る人は、少しいるはずだ', '真実を知れば、人は減る', '真実を知る人がいれば、教えてほしい'], 'few だけでも「ほとんどいない」。if any で強めているよ。'], ['The rumor that he quit is false.', '彼がやめたといううわさは、うそだ', ['彼がやめたうわさは、本当だ', 'うわさのせいで、彼はやめた', '彼は、うわさをするのをやめた'], '同格の that だね。'], ['To err is human, to forgive divine.', 'あやまちは人の常、許すは神のわざ', ['人は、あやまちを許せない', '神も、あやまちをおかす', '人間だけが、許すことができる'], '後半に is が省かれている。18世紀の詩人ポープの言葉だよ。']]),
                    arrange([['The news|that|our team|won|surprised us', '私たちのチームが勝ったという知らせに、おどろいた。', '主語は The news、動詞は surprised。'], ['She has|a dream|of|becoming|a pilot', '彼女には、パイロットになるという夢がある。', '同格の of+動名詞。'], ['Correct|the mistakes,|if|any', 'まちがいがあれば、直しなさい。', 'if (there are) any の省略。']]),
                    hear([['Come early if possible.', 'できれば早く来て。'], ['Come early if necessary.', '必要なら早く来て。'], ['Come when called.', 'よばれたら来て。'], ['Come as early as possible.', 'できるだけ早く来て。']]),
                ],
            },
            {
                id: 'tagigo', emoji: '🎭', title: '多義語', goal: '知っている単語の、知らない顔', foe: '🎭 タギゴマスク',
                lesson: [
                    { text: '**1つの芯から、意味が広がる**\n**address** … 向ける → 住所／演説する／問題に取り組む\n**issue** … 出てくる → 問題／（雑誌の）号／発行する\n**book** … 本 → 予約する\n**company** … いっしょにいること → 会社／仲間・同席\n**fine** … 終わり、けじめ → 元気な／細かい／**罰金**', ask: pick('**We must address the problem of plastic waste.** の address は？', '取り組む', ['住所を書く', '演説する', '発送する'], '問題に「向き合う」んだね。') },
                    { text: '**動詞の意外な意味**\n**stand** … がまんする（I can\'t stand the noise.）\n**run** … 経営する（run a shop）\n**meet** … 満たす（meet the need）\n**cover** … 報道する／（費用を）まかなう\n**count** … 重要である（Every vote counts.）\n**last** … 続く（The rain lasted two days.）\n**matter** … 重要である', say: ['She runs a small shop.', 'Every vote counts.', 'The rain lasted for two days.'] },
                    { text: '**名詞・形容詞の意外な意味**\n**means** … 手段（単複同形）　**interest** … 利子／利害\n**subject** … 科目／主題／主語／被験者\n**term** … 期間／用語／条件　**figure** … 数字／人物／図\n**present** … 出席している／現在の／贈り物\n**late** … 亡くなった（the late Mr. Ito）　**certain** … ある〜／確かな', say: ['A bicycle is a useful means of transportation.'] },
                ],
                questions: [
                    ...[0, 1].map(() => quiz([['I can\'t stand this heat.', 'がまんする'], ['My aunt runs a restaurant.', '経営する'], ['The hotel could not meet our needs.', '満たす'], ['The meeting lasted three hours.', '続いた'], ['Your opinion counts.', '重要である'], ['Reporters covered the accident.', '報道した']], c => `**${c}**\n動詞の意味は？`)),
                    ...[0, 1].map(() => quiz([['He paid a fine for parking there.', '罰金'], ['Language is a means of communication.', '手段'], ['The bank pays little interest.', '利子'], ['See the figure on page 10.', '図'], ['The latest issue of the magazine is out.', '号'], ['I enjoyed your company.', '同席（いっしょにいること）']], c => `**${c}**\n名詞の意味は？`)),
                    meaning([['All the students were present.', '生徒は全員、出席していた', ['生徒は全員、贈り物をもらった', '生徒は全員、今の生徒だ', '生徒は全員、発表した'], 'be present で「出席している」。absent の反対だよ。'], ['The late president loved music.', '亡くなった大統領は、音楽を愛した', ['遅刻した大統領は、音楽を愛した', '最近の大統領は、音楽を愛する', '大統領は、夜おそく音楽を聞いた'], 'the late+人 で「故〜」。'], ['A certain man came to see you.', 'ある男の人が、君に会いに来た', ['確かな男が、君に会いに来た', '男の人が、必ず会いに来る', 'その男は、君を信じている'], '名詞の前の certain は「ある〜」。']]),
                    fillIn([['I\'d like to _ a table for four.', 'book', ['issue', 'address', 'count'], '4人分の席を予約したいのですが。', 'book は「予約する」。'], ['It doesn\'t _ to me.', 'matter', ['last', 'run', 'cover'], 'それは、私にはどうでもよい。', 'matter は「重要である」。'], ['In the long _, honesty pays.', 'run', ['stand', 'term of', 'last'], '長い目で見れば、正直は報われる。', 'in the long run。ここの pay は「割に合う」。'], ['The president _ the nation on TV.', 'addressed', ['spoke', 'said', 'talked'], '大統領は、テレビで国民に演説した。', 'address は他動詞だから、to がいらないよ。']]),
                    hear([['She can\'t stand him.', '彼女は、彼にがまんできない。'], ['She can\'t stand up.', '彼女は、立ち上がれない。'], ['She stands by him.', '彼女は、彼の味方だ。'], ['She can understand him.', '彼女は、彼を理解できる。']]),
                ],
            },
            {
                id: 'kudoshi', emoji: '🧷', title: '句動詞とイディオム', goal: 'やさしい単語の、組み合わせ', foe: '🧷 クドウシタコ',
                lesson: [
                    { text: '**up / down / out / off のイメージ**\n**up** … 完全に、現れて → use up（使い切る）／ show up（現れる）／ bring up（育てる・話題に出す）\n**down** … 下がる、止まる → break down（こわれる）／ calm down（落ち着く）\n**out** … 外へ、明らかに → find out（知る）／ figure out（分かる）／ carry out（実行する）\n**off** … はなれる → put off（延期する）／ call off（中止する）', ask: pick('The game was （　　） off because of the storm.', 'called', ['carried', 'found', 'shown'], '「中止された」。put off なら「延期」だよ。') },
                    { text: '**3語でまとまる**\n**look forward to** 〜ing … 楽しみに待つ\n**put up with** … がまんする　**come up with** … 思いつく\n**keep up with** … ついていく　**catch up with** … 追いつく\n**run out of** … 使い果たす　**get along with** … 仲良くやる\n**look up to** … 尊敬する ↔ **look down on** … 見下す', say: ['I am looking forward to seeing you.', 'She came up with a good idea.', 'We ran out of time.'] },
                    { text: '**決まり文句**\n**once in a blue moon** … ごくまれに\n**a piece of cake** … とても簡単なこと\n**break the ice** … 場をなごませる\n**It is no use 〜ing** … 〜してもむだだ\n**There is no 〜ing** … 〜できない\n**cannot help 〜ing** … 〜せずにはいられない', say: ['The test was a piece of cake.', 'It is no use crying over spilt milk.'] },
                ],
                questions: [
                    fillIn([['We have run _ of milk.', 'out', ['up', 'off', 'down'], '牛乳を切らした。', 'run out of 〜。'], ['She came up _ a new plan.', 'with', ['to', 'for', 'on'], '彼女は、新しい計画を思いついた。', 'come up with 〜。'], ['I can\'t put up _ his attitude.', 'with', ['to', 'at', 'of'], '彼の態度には、がまんできない。', 'put up with 〜。'], ['He failed to show _.', 'up', ['out', 'off', 'down'], '彼は、現れなかった。', 'show up=appear。']]),
                    fillIn([['I am looking forward to _ from you.', 'hearing', ['hear', 'heard', 'be heard'], 'お便りを楽しみにしています。', 'この to は前置詞。後ろは動名詞。'], ['I could not help _ at the joke.', 'laughing', ['laugh', 'to laugh', 'laughed'], 'その冗談に、笑わずにはいられなかった。', 'cannot help 〜ing。'], ['It is no use _ about it.', 'worrying', ['worry', 'to worry', 'worried'], 'それを心配しても、むだだ。', 'It is no use 〜ing。'], ['There is no _ what will happen.', 'telling', ['tell', 'to tell', 'told'], '何が起こるか、だれにも分からない。', 'There is no 〜ing。']]),
                    ...[0, 1].map(() => quiz([['put off', 'postpone（延期する）'], ['call off', 'cancel（中止する）'], ['look up to', 'respect（尊敬する）'], ['carry out', 'perform（実行する）'], ['put up with', 'tolerate（がまんする）'], ['bring up', 'raise（育てる）'], ['find out', 'discover（知る）']], c => `**${c}** とほぼ同じ意味の動詞は？`)),
                    meaning([['It was a piece of cake.', 'とても簡単だった', ['とてもあまかった', '少しだけ食べた', 'お祝いの日だった'], 'ケーキを一切れ食べるくらい、楽だということ。'], ['He told a joke to break the ice.', '場をなごませるために、冗談を言った', ['氷を割るために、大声を出した', 'けんかを始めるために、冗談を言った', '話を終わらせるために、冗談を言った'], 'はりつめた空気を、氷にたとえているよ。'], ['We go out once in a blue moon.', '私たちは、ごくまれに出かける', ['私たちは、月に一度出かける', '私たちは、夜になると出かける', '私たちは、一度だけ月を見に行った'], '「青い月」が見えるほど、めずらしいということ。']]),
                    arrange([['It is|hard|to keep up|with|the class', '授業についていくのは大変だ。', 'keep up with 〜。'], ['She|gets|along|with|her neighbors', '彼女は、近所の人と仲良くやっている。', 'get along with 〜。'], ['We|had to|put|off|the meeting', '私たちは、会議を延期しなければならなかった。', 'put off 〜。']]),
                    hear([['The game was put off.', '試合は延期された。'], ['The game was called off.', '試合は中止された。'], ['The game went on.', '試合は続いた。'], ['The game is over.', '試合は終わった。']]),
                ],
            },
            {
                id: 'kaiwa', emoji: '💬', title: '会話と討論の表現', goal: '相手を大切にして、意見を言う', foe: '💬 ディベートイーグル',
                lesson: [
                    { text: '**ていねいさには、段階がある**\nOpen the window. ＜ **Can you** 〜? ＜ **Could you** 〜? ＜ **Would you mind** 〜ing? ＜ **I was wondering if you could** 〜.\n過去形や遠回しな形にするほど、やわらかくなるよ。\n**Would you mind** opening the window?\n→ いいですよ：**Not at all.** / **Of course not.**（「気にしません」だから、No の形）', say: ['Would you mind opening the window?', 'I was wondering if you could help me.'], ask: pick('**Would you mind if I sat here?** に「どうぞ」と答えるのは？', 'Not at all.', ['Yes, I do.', 'Yes, please mind.', 'No, you can\'t.'], '「いやですか」と聞かれているから、否定で答えるよ。') },
                    { text: '**討論で使う**\n**意見** … In my view, 〜 / From my point of view, 〜\n**賛成** … I couldn\'t agree more.（大賛成）\n**一部賛成** … I see your point, but 〜 / That may be true, but 〜\n**確認** … Do you mean that 〜? / Could you be more specific?\n**まとめ** … Let me sum up. / To sum up, 〜' },
                    { text: '**言葉の裏の気持ち**\n**I\'d love to, but 〜** … さそいを断るとき\n**You must be kidding!** … まさか！\n**It can\'t be helped.** … 仕方がない\n**Never mind.** … 気にしないで\n**That depends.** … 場合による\n**I beg your pardon?** … もう一度言ってください', say: ['I would love to, but I have a test tomorrow.', 'That depends.', 'Never mind.'] },
                ],
                questions: [
                    ...[0, 1].map(() => quiz([['Would you like to come to the party?', 'I\'d love to, but I have to work.'], ['Would you mind closing the door?', 'Not at all.'], ['I failed the test again.', 'Don\'t give up. You can do it.'], ['How would you like your steak?', 'Medium, please.'], ['Shall we eat out or cook at home?', 'It\'s up to you.']], c => `**${c}**\n合う返事は？`)),
                    pick('いちばんていねいな頼み方は？', 'I was wondering if you could lend me your notes.', ['Lend me your notes.', 'You must lend me your notes.', 'Can you lend me your notes?'], '「〜していただけないかと思いまして」という言い方だよ。'),
                    meaning([['I couldn\'t agree more.', '大賛成だ', ['これ以上、賛成できない', 'まったく賛成できない', '少しだけ賛成だ'], '「これ以上賛成できないほど、賛成」ということ。'], ['Could you be more specific?', 'もっと具体的に言ってもらえますか', ['もっと静かにしてもらえますか', 'もっと特別な物はありますか', 'もっとゆっくり話してもらえますか'], 'あいまいな意見を、くわしく聞くときに使おう。'], ['I see your point, but I have a different view.', '言いたいことは分かるが、私の見方はちがう', ['点数は見えるが、景色が見えない', '君の意見は、まったく分からない', '君と同じ意見を持っている'], '相手を認めてから、自分の意見を言う形だね。']]),
                    order('討論の流れになるように並べると？', ['I think our town needs more buses.', 'I see your point, but buses cost a lot of money.', 'That may be true, but older people need them to see a doctor.', 'Then, how about small buses that run only when called?'], '意見 → 反対意見 → 反論 → 新しい提案、だよ。'),
                    fillIn([['_ my point of view, the plan is too expensive.', 'From', ['In', 'At', 'To'], '私から見ると、その計画は費用がかかりすぎる。', 'from my point of view。'], ['Would you mind _ on the light?', 'turning', ['turn', 'to turn', 'turned'], '明かりをつけていただけますか。', 'mind+動名詞。'], ['Let me _ up what we have discussed.', 'sum', ['show', 'come', 'give'], '話し合ったことをまとめます。', 'sum up は「要約する」。'], ['It can\'t be _.', 'helped', ['minded', 'stood', 'cared'], '仕方がない。', 'この help は「避ける」。']]),
                    hear([['Would you mind waiting here?', 'ここで待っていただけますか。'], ['I don\'t mind waiting.', '待つのは、かまいません。'], ['Never mind. I can wait.', '気にしないで。待てます。'], ['I can\'t wait!', '待ちきれない！']]),
                ],
            },
            {
                id: 'listening', emoji: '🎧', title: 'まとまった英語を聞く', goal: '全部でなく、必要なことを聞きとる', foe: '🎧 キキトリフクロウ',
                lesson: [
                    { text: '**聞く前に、質問を読む**\n「何時？」「どこ？」「なぜ？」… 何を聞けばよいかを決めてから聞く。\n**つなぎことばのあとが大事**\n**but / however / actually**（実は）のあとには、本当の答えが来やすい。\n聞きのがした所は追わず、次へ進もう。', say: ['The train usually leaves at five, but today it will leave at five thirty.'], ask: pick('**The train usually leaves at five, but today it will leave at five thirty.** 今日の出発は？', '5時30分', ['5時', '5時13分', '3時5分'], 'but のあとに、今日の情報があるね。') },
                    { text: '**つながる音・消える音**\n**check it out** → チェキラウ\n**want to** → ワナ　**going to** → ゴナ\n**next day** → ネクスデイ（t が消える）\n**did you** → ディジュ\n弱く読むのは、of, to, can, and など。\n**can** は弱く、**can\'t** は強く、が手がかりだよ。', say: ['Check it out.', 'What did you do the next day?', 'I can swim, but I can\'t dive.'] },
                    { text: '**数字の聞き分け**\n**thirteen**（後ろが強い） / **thirty**（前が強い）\n**a quarter past six** … 6時15分　**a quarter to six** … 5時45分\n**half past six** … 6時30分\n**double** … 2倍　**half** … 半分　**dozen** … 12個', say: ['Thirteen. Thirty.', 'A quarter past six. A quarter to six.'] },
                ],
                questions: [
                    ...[
                        ['Attention, please. The museum will close at six today. However, the gift shop will stay open until seven.', '英語を聞いて答えよう。\n売店は、何時まで開いている？', '7時', ['6時', '5時', '8時'], 'However のあとの、gift shop の時刻だよ。'],
                        ['Woman: Shall we meet at the station at two? Man: Actually, my class ends at two. How about half past two? Woman: That is fine.', '会話を聞いて答えよう。\n2人が会うのは、何時？', '2時30分', ['2時', '1時30分', '3時'], 'Actually のあとで、時刻が変わったね。'],
                        ['Good morning. Today it will be cloudy in the morning, but the rain will start in the afternoon. Tomorrow will be sunny all day.', '天気予報を聞いて答えよう。\n今日の午後の天気は？', '雨', ['くもり', '晴れ', '雪'], 'but のあとに、the rain will start in the afternoon。'],
                        ['Man: How much are these notebooks? Woman: Two dollars each, but if you buy three, the total is five dollars. Man: Then I will take three.', '会話を聞いて答えよう。\n男の人が払うのは、いくら？', '5ドル', ['6ドル', '2ドル', '3ドル'], '3冊で5ドル。2×3=6ではないよ。'],
                        ['Woman: Did you walk to school today? Man: I usually ride my bike, but it broke down, so my father drove me.', '会話を聞いて答えよう。\n男の人は今日、どうやって学校に来た？', '車で送ってもらった', ['自転車で来た', '歩いて来た', 'バスで来た'], 'usually はふだんの話。so のあとが今日のことだね。'],
                    ].map(([text, question, answer, wrongs, why]) => Kit.listen(text, pick(question, answer, wrongs, `${why}\n${text}`))),
                    hear([['It is a quarter to eight.', '7時45分だ。'], ['It is a quarter past eight.', '8時15分だ。'], ['It is half past eight.', '8時30分だ。'], ['It is eight o\'clock.', '8時ちょうどだ。']]),
                    hear([['I have thirteen books.', '本を13冊持っている。'], ['I have thirty books.', '本を30冊持っている。'], ['I have three dozen books.', '本を36冊持っている。'], ['I have a third book.', '3冊目の本がある。']]),
                    hear([['He must have missed the train.', '彼は、電車に乗り遅れたにちがいない。'], ['He must not miss the train.', '彼は、電車に乗り遅れてはならない。'], ['He nearly missed the train.', '彼は、危うく電車に乗り遅れるところだった。'], ['He may miss the train.', '彼は、電車に乗り遅れるかもしれない。']]),
                ],
            },
            {
                id: 'setsumei', emoji: '🐝', title: '説明文「みつばちのダンス」', goal: 'しくみを、図にしながら読む', foe: '🐝 ハニーダンサー',
                lesson: [
                    { text: '**最初の疑問文が、文章全体のテーマ**\nHow can a honeybee tell her sisters where to find flowers?\nその答えをさがしながら読もう。', passage: BEES, say: ['How can a honeybee tell her sisters where to find flowers?'], ask: pick('みつばちが、花の場所を伝える方法は？', 'ダンスをする', ['においの地図をえがく', '大きな羽音で歌う', '仲間を1ぴきずつ連れていく'], 'Instead, she dances. だね。') },
                    { text: '**しくみを、表に整理する**\n文章の中の「A shows B」を見つけると、整理しやすいよ。', fig: F => F.table([['ダンス', '伝えること'], ['まっすぐ走る向き', '太陽を基準にした、花の方向'], ['まっすぐ走る長さ', '花までの、きょり']]) },
                    { text: '**重要な表現**\n**in relation to** … 〜との関係で、〜を基準に\n**The longer 〜, the farther …** … 長く〜するほど、遠い\n**What makes 〜 remarkable is that …** … 〜がすばらしいのは、…という点だ\n**In other words** … 言いかえれば\n**persuade** … 説得する　**all along** … はじめからずっと' },
                ],
                questions: withPassage(BEES, [
                    pick('まっすぐ走る「長さ」が表すのは？', '花までのきょり', ['花の数', '花の色', '巣の大きさ'], 'the length of the run shows how far away they are。'),
                    pick('まっすぐ走る「向き」は、何を基準にした方向？', '太陽', ['北', '巣の出口', '風'], 'in relation to the sun。'),
                    pick('このしくみのすばらしい点として、筆者が挙げるのは？', '暗い巣の中で、体で感じて伝わること', ['明るい場所で、色を見せること', '人間の言葉を理解すること', '一度も練習しないで歌えること'], 'performed in the dark と、feel her movements に注目。'),
                    pick('フォン・フリッシュの説は、はじめどう受け止められた？', '信じない人もいた', ['だれもが、すぐに信じた', 'だれにも知られなかった', '法律で禁じられた'], 'not everyone believed は、部分否定だね。'),
                    pick('最後の一文に、こめられた調子は？', '人間がおどろくことも、はちには当たり前だというユーモア', ['はちが、ノーベル賞を受けたことへのお祝い', '科学者の研究は、むだだったという怒り', 'はちが、人間をだましたという批判'], 'The bees, of course, had known it all along.'),
                    pick('走る長さが、より長いとき、花は？', 'より遠くにある', ['より近くにある', 'より大きい', 'より少ない'], 'The longer she runs, the farther the flowers.'),
                    order('文章の流れの順は？', ['はちは、どうやって花の場所を伝えるのか', 'ダンスの向きと長さが、場所を示す', '仲間は、暗い中で体で読みとる', '科学者が説明し、時間をかけて認められた'], '疑問 → しくみ → すばらしい点 → 研究の歴史、だよ。'),
                ]),
            },
            {
                id: 'survey', emoji: '📰', title: '調査とグラフを英語で読む', goal: '数字を、正しい言葉で', foe: '📰 グラフウォッチャー',
                lesson: [
                    { text: '**割合を表すことば**\n**half** of 〜 … 半分　**a quarter** … 4分の1　**two-thirds** … 3分の2\n**the majority of** … 大多数の　**one in five** … 5人に1人\n**followed by** … 次に〜が続く\n**account for** 30% … 30%をしめる\n**while the figure was 60% among …** … 一方、…では60%', passage: SURVEY, fig: F => F.bars([['SNS', 52], ['テレビ', 24], ['サイト', 15], ['新聞', 4], ['見ない', 5]], { max: 60, step: 20, unit: '%' }) },
                    { text: '**増減を表すことば**\n**increase / rise / go up** ↔ **decrease / fall / decline**\n**by** 10% … 10% **だけ**（差）\n**to** 10% … 10% **に**（結果）\n**gradually** … だんだん　**sharply** … 急に　**slightly** … わずかに\n**remain the same** … 変わらない', say: ['The number increased by ten percent.', 'The number increased to ten percent.'], ask: pick('「40人から50人に増えた」を、by を使って言うと？', 'It increased by ten.', ['It increased by fifty.', 'It increased to ten.', 'It decreased by ten.'], '差は10人。to なら increased to fifty だよ。') },
                    { text: '**分かることと、分からないこと**\n調査から言えるのは「**この学校の400人では**」ということ。\nSNS を選んだ人は、確かめる割合が低い。\nでも「SNS を使うと、確かめなくなる」とは **言い切れない**。\n**correlation**（相関）と **causation**（因果）を分けよう。' },
                ],
                questions: withPassage(SURVEY, [
                    pick('テレビを選んだ生徒は、何人？', '96人', ['24人', '52人', '240人'], '400人の24%。400×0.24=96。'),
                    pick('「ニュースを見ない」生徒の割合は？', '5%', ['4%', '15%', '0%'], '100−（52+24+15+4）=5。The rest がかぎだね。'),
                    pick('SNS を選んだ生徒のうち、いつも、またはよく真偽を確かめる人は、およそ何人？', '73人', ['35人', '140人', '208人'], 'SNS の生徒は 400×0.52=208人。その35%で、約73人。'),
                    pick('本文の内容と合うのは？', 'More than half of the students chose social media.', ['Newspapers were more common than websites.', 'Students could choose two answers.', 'All the students follow the news.'], '52% は、半分より多いね。'),
                    pick('この調査だけからは、言えないことは？', 'SNS を使うことが、確かめない習慣の原因である', ['SNS を選んだ人が、いちばん多かった', '確かめる人の割合は、選んだ手段によってちがった', '新聞を選んだ人は、4%だった'], '相関と因果は、別だよ。'),
                    pick('**television (24%)** と **news websites (15%)** の関係を表すのは？', 'Television was more common than news websites by nine points.', ['Television was less common than news websites.', 'Television was common by 24 times.', 'News websites were followed by television.'], '24−15=9ポイント。followed by は、大きいほうが先だよ。'),
                    pick('**the figure was 60%** の figure の意味は？', '数字、割合', ['人の姿', '人形', '図形'], '多義語だね。ここでは「確かめる人の割合」を指すよ。'),
                ]),
            },
            {
                id: 'iken', emoji: '🤖', title: '意見文「翻訳機と語学」', goal: '筆者は、何に反対している？', foe: '🤖 ホンヤクロボ',
                lesson: [
                    { text: '**問いに対する、筆者の立場をさがす**\nはじめの疑問：why should we spend years learning a foreign language?\n**It is true that 〜. However, …** は、譲歩の合図。\nHowever のあとから、主張が始まるよ。', passage: TRANSLATION, ask: pick('第2段落で、筆者が認めているのは？', '旅行の場面などでは、機械で足りることもある', ['機械は、まったく役に立たない', '語学は、すぐにやめるべきだ', '旅行者は、語学を学ぶべきではない'], 'For such purposes, a machine may be all we need.') },
                    { text: '**論の道すじ**\n① 疑問 … 機械があるのに、なぜ学ぶ？\n② 譲歩 … 機械は便利だ\n③ 理由1 … 学ぶことで、言葉の働きに **気づく**\n④ 理由2 … 努力そのものが、相手への **メッセージ** になる\n⑤ 結論 … 学ぶことで、**どんな自分になりたいか** が問題だ' },
                    { text: '**重要な表現**\n**all we need** … 必要なすべて（=それだけで足りる）\n**It would be foolish to** … 〜するのは、おろかだろう（仮定法）\n**however poorly** … どんなに下手でも（=no matter how poorly）\n**be willing to** … 〜する気がある\n**The question is not whether A or B. It is what 〜.** … 問題はAかBかではなく、〜だ', say: ['That effort itself is a message.'] },
                ],
                questions: withPassage(TRANSLATION, [
                    pick('「いただきます」の例で、筆者が言いたいことは？', '語学は、言葉の働きに気づかせてくれる', ['日本語は、英語より優れている', '機械は、日本語を訳せない', '食事の作法を、守るべきだ'], 'you begin to notice what the word does。'),
                    pick('**it cannot do the noticing for you** の意味は？', '気づくことを、あなたの代わりにはしてくれない', ['あなたのお知らせを、書いてくれない', 'あなたに気づかれないように動く', 'あなたの注意を、引くことができない'], 'the noticing は「気づくこと」。気づくのは自分だね。'),
                    pick('相手の言葉で話すことの意味を、筆者はどう考える？', '努力する気持ちが、相手に伝わる', ['発音が、必ず上手になる', '情報が、より速く伝わる', '機械の電池を、節約できる'], 'That effort itself is a message.'),
                    pick('筆者の主張に、もっとも近いのは？', '学ぶことで自分がどう変わるかを、考えるべきだ', ['機械と人の、どちらが正確かを競うべきだ', '機械翻訳を、法律で禁じるべきだ', '旅行の前だけ、語学を学べばよい'], '最後の2文に注目しよう。'),
                    pick('筆者の意見への、筋の通った反論は？', '限られた時間を、別の学びに使ったほうが成長する人もいる', ['「いただきます」は、日本語だ', 'スマートフォンは、電池で動く', '筆者は、英語を書いている'], '「学ぶ意味」という論点に、正面から答えているね。'),
                    pick('**however poorly** を言いかえると？', 'no matter how poorly', ['but poorly', 'as poorly as possible', 'not poorly at all'], 'ここの however は「しかし」ではないよ。'),
                    order('文章の流れの順は？', ['機械があるのに、なぜ語学を学ぶのかという疑問', '機械の便利さを認める', '学ぶと、言葉の働きに気づく', '努力が相手に伝わる', '学んで何になりたいかが大切だ'], '疑問 → 譲歩 → 理由1 → 理由2 → 結論。'),
                ]),
            },
            {
                id: 'monogatari', emoji: '🌷', title: '物語「掘り返さないで」', goal: '植木ばちが、伝えたこと', foe: '🌷 チューリップノメ',
                lesson: [
                    { text: '**短い文が作る、緊張**\nThe last bus left at 9:40. Mio reached the stop at 9:41.\n1分の差を、並べるだけで伝えている。\n気持ちの言葉がなくても、がっかりした様子が分かるね。', passage: BUS, say: ['The last bus left at nine forty. Mio reached the stop at nine forty-one.'], ask: pick('**She had not told her that it was not working.** の it が指すのは？', '勉強のがんばり', ['図書館の時計', '最後のバス', '母の車'], '点数が上がらず、「うまくいっていない」んだね。') },
                    { text: '**物が、何かを表す（象徴）**\n土だけの植木ばち … 見た目は「何もない」\nでも、中では **チューリップの球根が育っている**。\n掘り返して確かめると、だめになる。\n→ すぐに結果が見えなくても、力は育っている。あせって確かめすぎないで。' },
                    { text: '**重要な表現**\n**which was true** … それは本当だった（前の文を受ける which）\n**used to dig them up** … よく掘り返したものだ\n**nothing in it but soil** … 土のほかに何もない（but=except）\n**that way** … そんなふうにして\n**for the first time that day** … その日初めて' },
                ],
                questions: withPassage(BUS, [
                    pick('Mio が母に言わなかったことは？', '勉強の成果が出ていないこと', ['図書館に行くこと', 'バスに乗ること', '花屋に行くこと'], 'She had not told her that it was not working.'),
                    pick('植木ばちに、入っているように見えたのは？', '土だけ', ['赤いチューリップ', 'お茶', '試験の答案'], 'nothing in it but soil。but は「〜のほかに」。'),
                    pick('女の人の夫が、チューリップをだめにした理由は？', '育っているかを見るために、掘り返したから', ['水をやり忘れたから', '10月に植えたから', '店で売ったから'], 'dig them up to see if they were growing。'),
                    pick('**"Don\'t dig"** にこめられた、Mio への助言は？', '結果をあせって確かめず、続けなさい', ['庭に入ってはいけない', '勉強をやめて、花を育てなさい', '早く家に帰りなさい'], '球根と、Mio の努力が重なっているね。'),
                    pick('最後の一文から分かる、Mio の変化は？', 'あきらめかけた勉強に、もう一度向き合おうとしている', ['勉強をやめると、決めた', '花屋で働くことにした', '母とけんかをした'], 'she opened her textbook to the page she had closed。'),
                    pick('**which was true** の which が指すのは？', 'おそくまで図書館で勉強すると言ったこと', ['母', '62点の答案', '図書館という建物'], '前の内容全体を受ける、関係代名詞だよ。'),
                    order('できごとの順は？', ['Mio が、最後のバスに乗り遅れる', '女の人が、お茶と植木ばちを持ってくる', '母の車が来る', 'Mio が、教科書を開く'], '夜の短い時間に、気持ちが動いたね。'),
                ]),
            },
            {
                id: 'enzetsu', emoji: '🎩', title: '歴史に残る演説', goal: '270語ほどで、世界を動かした', foe: '🎩 ゲティスバーグ',
                lesson: [
                    { text: '**ゲティスバーグ演説**（1863年11月19日）\nアメリカの **南北戦争** のさなか、大統領 **リンカン**（Abraham Lincoln）が、戦死者の墓地をささげる式で行った。\n約270語、2分ほどの、とても短い演説だよ。', passage: GETTYSBURG, ask: pick('**score** は20を表す。**four score and seven** は？', '87', ['47', '27', '407'], '20×4+7=87。87年前は1776年、独立宣言の年だね。') },
                    { text: '**ことばを読む**\n**bring forth** … 生み出す（古い、重々しい言い方）\n**conceived in Liberty** … 自由の中で生まれ\n**dedicated to the proposition that 〜** … 〜という命題にささげられた\n**created equal** … 平等につくられた\n骨組みは、**our fathers brought forth a new nation**。', fig: F => F.table([['かざり', '意味'], ['Four score and seven years ago', '87年前'], ['on this continent', 'この大陸に'], ['conceived in Liberty', '自由の中で生まれた'], ['dedicated to 〜', '〜にささげられた']]) },
                    { text: '**なぜ、心に残る？**\n**くり返し** … of the people, by the people, for the people\n**of** … 人民 **の**　**by** … 人民 **による**　**for** … 人民 **のための**\n3つ並べると、リズムが生まれ、強く残る（**rule of three**）。\n日本国憲法の前文にも、「国民に由来し、国民の代表者が行使し、国民が享受する」と、同じ考えが書かれているよ。' },
                    { text: '**話すときの工夫**\n① 聞き手と **共有していること** から始める\n② 短い文と、**くり返し** を使う\n③ 数字や、目にうかぶ例を入れる\n④ 最後に、**いちばん伝えたい一文** を置く\n自分のスピーチにも使ってみよう。', ask: order('スピーチの組み立てを、並べかえよう。', ['Have you ever eaten lunch alone at school?', 'I was new here last year, and nobody spoke to me.', 'Then, one student said, "Sit with us."', 'Three words can change someone\'s day.'], '問いかけ → 体験 → 転機 → いちばん伝えたい一文。') },
                ],
                questions: withPassage(GETTYSBURG, [
                    pick('この演説をしたのは？', 'エイブラハム・リンカン', ['ジョージ・ワシントン', 'マーティン・ルーサー・キング', 'トマス・ジェファソン'], '南北戦争の時の、大統領だよ。'),
                    pick('**of the people, by the people, for the people** の意味は？', '人民の、人民による、人民のための', ['人民から、人民へ、人民とともに', '人民が、人民を、人民に', '人民の前で、横で、後ろで'], '民主主義を表す言葉として、世界中で知られているよ。'),
                    pick('**shall not perish from the earth** の意味は？', '地上から、滅びることはない', ['地上に、生まれることはない', '地球を、出ることはない', '地面に、うめてはならない'], 'perish は「滅びる」。'),
                    pick('**all men are created equal** が、もともと書かれていた文書は？', 'アメリカ独立宣言', ['マグナ・カルタ', '日本国憲法', '国際連合憲章'], '1776年。リンカンは、その理想に立ち返ったんだ。'),
                    pick('1文目の、主語と動詞は？', 'our fathers / brought forth', ['Four score / ago', 'a new nation / conceived', 'all men / created'], '前の Four score 〜 ago は、時を表すかざりだよ。'),
                    pick('同じ形を3回くり返す効果は？', 'リズムが生まれ、強く印象に残る', ['意味が、毎回反対になる', '時間かせぎになる', '文が、疑問文に変わる'], '「見た、聞いた、感じた」のように、3つ並べると強くなるよ。'),
                    pick('**fathers** は、ここではだれのこと？', '国の基礎を築いた、祖先たち', ['兵士たちの父親', '教会の神父', '大統領の父'], '「建国の父」とよばれる人々だね。'),
                ]),
            },
            {
                id: 'eisaku', emoji: '🖋️', title: '要約と英作文', goal: '伝わる英語に、組みかえる', foe: '🖋️ エイサクフェニックス',
                lesson: [
                    { text: '**日本語を、英語にしやすい日本語に直す**\n「猫の手も借りたい」\n→ とてもいそがしい → I am **extremely busy**.\n「彼は顔が広い」\n→ 多くの人を知っている → He **knows a lot of people**.\n**直訳しない**。主語と動詞を決めてから、書き始めよう。', ask: pick('「試験が目の前にせまっている」を、英語にしやすく直すと？', '試験が、もうすぐある', ['試験が、目の前に立っている', '試験が、目に入った', '試験が、せまい部屋である'], 'The exam is just around the corner. / The exam is coming soon.') },
                    { text: '**主語を決める**\n「この薬を飲めば、よくなるよ」\n→ **This medicine** will make you feel better.\n「朝ごはんは、パンでした」\n→ **I** had bread for breakfast.（× Breakfast was me …）\n「雨で、出かけられなかった」\n→ **The rain** kept us from going out.', say: ['This medicine will make you feel better.', 'The rain kept us from going out.'] },
                    { text: '**要約（summary）の3ステップ**\n① 各段落を、**1文** にする\n② 例や数字は **省く**\n③ **自分の言葉** に言いかえる（paraphrase）\n× 本文の文を、そのまま写す\n× 自分の感想を入れる\n**The writer argues that 〜.** の形で始めると、書きやすいよ。' },
                    { text: '**書いたあとの、見直しリスト**\n□ 主語と動詞が、合っている？（He **go** → goes）\n□ 時制は、そろっている？\n□ 数えられる名詞に、a / the / s がある？\n□ 1文が長すぎない？\n□ 理由は、主張に答えている？\n声に出して読むと、まちがいに気づきやすいよ。', test: { yes: '正しい文', no: '直す文', items: [['✅', 'She gave me some advice.', true, 'advice は数えられない'], ['✏️', 'She gave me an advice.', false, 'some advice / a piece of advice'], ['✅', 'There are many people in the park.', true, 'people は複数あつかい'], ['✏️', 'I have many homeworks.', false, 'a lot of homework']] } },
                ],
                questions: [
                    ...[0, 1].map(() => quiz([['彼は顔が広い。', 'He knows a lot of people.'], ['彼女は口がかたい。', 'She can keep a secret.'], ['そのドラマは、見逃せない。', 'You should not miss the drama.'], ['もう、くたくただ。', 'I am completely exhausted.'], ['約束を守りなさい。', 'Keep your promise.'], ['風邪をひいてしまった。', 'I have caught a cold.']], c => `「${c}」\n伝わる英語は？`)),
                    arrange([['This photo|reminds|me|of|my grandmother', 'この写真を見ると、祖母を思い出す。', '「写真が思い出させる」と考えるよ。'], ['It|has been|five years|since|we moved here', '私たちがここに引っこしてから、5年になる。', 'It has been 〜 since …。'], ['All|you|have to do|is|push this button', 'このボタンを押すだけでよい。', '「すべきすべては、押すことだ」。']]),
                    fillIn([['The writer _ that reading helps us think.', 'argues', ['argue', 'arguing', 'to argue'], '筆者は、読書は考える助けになると主張している。', '要約の書き出しに使えるよ。'], ['My room is _ than I expected.', 'smaller', ['small', 'more small', 'smallest'], '部屋は、思っていたより小さかった。', '比較級+than I expected。'], ['She gave me a piece of _.', 'advice', ['advices', 'advise', 'an advice'], '彼女は、私に助言を一つくれた。', 'advice は数えられない名詞。'], ['It was not until yesterday _ I heard the news.', 'that', ['when', 'which', 'what'], '昨日になって初めて、その知らせを聞いた。', 'It is not until 〜 that …。']]),
                    { ...pick('この文章を、いちばんよく要約したのは？', 'Walking is good for both our bodies and our minds.', ['A study asked 1,000 people about their shoes.', 'I like walking with my dog.', 'People who walked were 65 years old.'], '例を省いて、共通する結論だけを残そう。'), passage: 'In one study, people who walked for thirty minutes every day slept better and had stronger hearts. They also said that they felt less stress. Some of them even made new friends in the park.\n(This is an imaginary study.)' },
                    pick('**Many young people are leaving the village.** の言いかえとして、よいのは？', 'The young population of the village is decreasing.', ['The village is leaving many young people alone.', 'Many villages are young.', 'Young people are arriving at the village.'], '主語を変えて言いかえると、別の見方ができるね。'),
                    ...[0, 1].map(() => quiz([['I have many homeworks.', 'I have a lot of homework.'], ['He go to school by bus.', 'He goes to school by bus.'], ['She has lived here since five years.', 'She has lived here for five years.'], ['I went to shopping yesterday.', 'I went shopping yesterday.'], ['Please teach me your address.', 'Please tell me your address.'], ['I could pass the exam yesterday.', 'I was able to pass the exam yesterday.']], c => `**${c}**\nまちがいを直すと？`)),
                    order('要約の手順は？', ['文章全体を読み、主張をつかむ', '各段落を、1文にまとめる', '例を省いて、つなぎ合わせる', '自分の言葉に言いかえ、見直す'], 'いきなり書き始めないのが、近道だよ。'),
                ],
            },
        ],
    };

    if (typeof module !== 'undefined') module.exports = course;
    else Kit.register(course);
})();
