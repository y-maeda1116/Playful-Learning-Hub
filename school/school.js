/**
 * がっこうコース（学年と教科で学ぶページ）
 * School courses: pick a grade and subject, then read, practice, and battle
 *
 * 1 つのユニットは「かいせつ → れんしゅう → バトル」で進む。
 * 画面は URL の # で切り替える（例: #math-3/division）。ブラウザの「もどる」がそのまま使える。
 */
(function () {
    const STORAGE_KEY = 'playful-learning-school';
    const PRACTICE_COUNT = 5;
    const BATTLE_HP = 8;
    /** 小1・小2 は、みじかい時間で終われるように、モンスターの体力を少なくする */
    const LITTLE_HP = 6;
    const BATTLE_HEARTS = 3;
    const COMBO = 3;
    const REVIEW_UNIT = 'matome';

    // ---- 記録 ----
    /** @returns {{ stars: Object<string, number>, grade: number, allRuby: boolean, autoRead: boolean }} */
    function loadSave() {
        const save = { stars: {}, grade: 1, allRuby: false, autoRead: true };
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (parsed && typeof parsed === 'object') {
                if (Number.isInteger(parsed.grade)) save.grade = parsed.grade;
                save.allRuby = parsed.allRuby === true;
                save.autoRead = parsed.autoRead !== false;
                Object.entries(parsed.stars || {}).forEach(([key, value]) => {
                    if ([1, 2, 3].includes(value)) save.stars[key] = value;
                });
            }
        } catch {
            // 壊れている・使えない場合は、はじめから
        }
        return save;
    }
    function writeSave(save) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
        } catch {
            // 保存できなくても、開いているあいだは遊べる
        }
    }

    function initSchool(root, options = {}) {
        const Kit = options.kit || window.SchoolKit;
        const Figures = options.figures || window.SchoolFigures;
        const { GRADES, SUBJECTS, COURSES, R } = Kit;
        const save = loadSave();
        /** 小1・小2 のコースか。字を大きくして、画面が変わるたびに文章を読み上げる */
        let isLittle = false;
        let toRead = [];

        // ---- 画面を組み立てる道具 ----
        function h(tag, className, ...children) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            children.flat(2).forEach(child => {
                if (typeof child === 'string') {
                    node.appendChild(Kit.fill(document.createElement('span'), child));
                } else if (child) {
                    node.appendChild(child);
                }
            });
            return node;
        }
        function button(className, label, onClick) {
            const node = h('button', className, label);
            node.type = 'button';
            node.addEventListener('click', onClick);
            return node;
        }
        function link(className, href, ...children) {
            const node = h('a', className, ...children);
            node.href = href;
            return node;
        }
        const figure = make => {
            const drawn = typeof make === 'function' ? make(Figures) : null;
            return drawn ? h('div', 'school-figure', drawn) : null;
        };
        const canSpeak = () => typeof window.speakJapanese === 'function';
        const speak = text => window.speakJapanese(Kit.speechText(text));
        const speakButton = text => (canSpeak() ? button('speak-btn', '🔊 きく', () => speak(text)) : null);
        /** 小1・小2 で、じどうの読み上げがオンのときだけ読む */
        const autoSpeak = text => { if (isLittle && save.autoRead && canSpeak() && text) speak(text); };
        function autoReadToggle() {
            if (!isLittle || !canSpeak()) return null;
            const toggle = button('level-btn auto-read-toggle', '🔊 じどうで よみあげる', () => {
                save.autoRead = !save.autoRead;
                writeSave(save);
                toggle.setAttribute('aria-pressed', String(save.autoRead));
                if (!save.autoRead && window.speechSynthesis) window.speechSynthesis.cancel();
            });
            toggle.setAttribute('aria-pressed', String(save.autoRead));
            return toggle;
        }
        /** 英語の発音を聞くボタン */
        function englishButton(text) {
            if (typeof window.speakJapanese !== 'function') return null;
            return button('speak-btn', `🔊 ${text}`, () => window.speakJapanese(text, { lang: 'en-US', rate: 0.8, pitch: 1.1 }));
        }
        /** 聞きとり問題のボタン。音が出ない所でも答えられるように、文字も見られる */
        function listenView(text) {
            const reveal = button('school-sub-btn', '👀 文字で見る', () => { reveal.replaceWith(h('p', 'school-text', text)); });
            const play = englishButton(text);
            if (play) play.textContent = '🔊 英語をきく';
            return h('div', 'school-listen', play, reveal);
        }
        const starText = count => '★'.repeat(count) + '☆'.repeat(3 - count);

        function show(...children) {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            root.textContent = '';
            root.append(...children.flat(2).filter(Boolean));
            const heading = root.querySelector('h2');
            if (heading) {
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
            }
            if (typeof root.scrollIntoView === 'function' && window.scrollY > 200) root.scrollIntoView();
            autoSpeak(toRead.join('\n'));
            toRead = [];
        }

        // ---- コースの読み込み ----
        const loading = new Map();
        const parseId = id => {
            const [subject, grade] = id.split('-');
            return { id, grade: Number(grade), subject: SUBJECTS.find(s => s.id === subject) };
        };
        function loadCourse(id) {
            if (Kit.getCourse(id)) return Promise.resolve(Kit.getCourse(id));
            if (!loading.has(id)) {
                loading.set(id, new Promise((resolve, reject) => {
                    const script = document.createElement('script');
                    script.src = `school/courses/${id}.js`;
                    script.onload = () => resolve(Kit.getCourse(id));
                    script.onerror = () => { loading.delete(id); reject(new Error(id)); };
                    document.head.appendChild(script);
                }));
            }
            return loading.get(id);
        }

        function setLittle(value) {
            isLittle = value;
            root.classList.toggle('little', value);
        }

        // ---- 学年と教科を選ぶ ----
        function showHome() {
            Kit.setReader({ grade: 1, all: true });
            setLittle(false);
            const grades = [...new Set(COURSES.map(id => parseId(id).grade))].sort((a, b) => a - b);
            const current = grades.includes(save.grade) ? save.grade : grades[0];
            const tabs = h('div', 'level-selector', grades.map(grade => {
                const tab = button('level-btn', GRADES[grade], () => {
                    save.grade = grade;
                    writeSave(save);
                    showHome();
                    root.querySelector('.level-btn[aria-pressed="true"]').focus();
                });
                tab.setAttribute('aria-pressed', String(grade === current));
                tab.dataset.grade = grade;
                return tab;
            }));
            const cards = COURSES.map(parseId).filter(c => c.grade === current).map(course => {
                const cleared = Object.keys(save.stars).filter(key => key.startsWith(`${course.id}/`)).length;
                return link(`school-card subject-${course.subject.id}`, `#${course.id}`,
                    h('span', 'school-card-emoji', course.subject.emoji), h('strong', '', course.subject.label(course.grade)),
                    h('small', '', cleared ? `${cleared}こ クリア` : 'はじめよう'));
            });
            show(h('h2', '', '学年をえらんでね'), tabs, h('div', 'school-grid', cards),
                h('p', 'school-note', '小学校に入る前の人は、5〜6歳のページの ゲームで あそべるよ。'),
                link('back-link', 'ages-5-6.html', '5〜6歳のページへ'));
        }

        // ---- ユニットを選ぶ ----
        function rubyToggle() {
            const toggle = button('level-btn ruby-toggle', 'ぜんぶの漢字に ふりがな', () => {
                save.allRuby = !save.allRuby;
                writeSave(save);
                route();
            });
            toggle.setAttribute('aria-pressed', String(save.allRuby));
            return toggle;
        }
        function showCourse(course) {
            const info = parseId(course.id);
            const title = `${GRADES[info.grade]} ${info.subject.label(info.grade)}`;
            const friends = course.units.filter(u => save.stars[`${course.id}/${u.id}`]);
            const card = (id, emoji, name, goal) => {
                const stars = save.stars[`${course.id}/${id}`] || 0;
                const node = link(`school-unit subject-${info.subject.id}${stars ? ' cleared' : ''}`, `#${course.id}/${id}`,
                    h('span', 'school-card-emoji', emoji), h('span', 'school-unit-text', h('strong', '', name), h('small', '', goal)),
                    h('span', 'school-stars', starText(stars)));
                node.querySelector('.school-stars').setAttribute('aria-label', `星${stars}こ`);
                return node;
            };
            show(h('h2', '', title), h('div', 'level-selector', info.grade > 1 && rubyToggle(), autoReadToggle()),
                h('div', 'school-units', course.units.map(u => card(u.id, u.emoji, u.title, u.goal)),
                    card(REVIEW_UNIT, '👑', 'まとめバトル', 'ぜんぶのユニットから問題が出るよ')),
                h('div', 'school-friends', h('h3', '', `なかまになったモンスター（${friends.length}/${course.units.length}）`),
                    h('p', '', friends.length ? friends.map(u => u.foe.split(' ')[0]).join(' ') : 'バトルに勝つと、なかまがふえるよ。')),
                course.games && h('div', 'school-games', h('h3', '', 'あわせて あそぼう'), course.games.map(g => link('level-btn', g.href, g.label))),
                link('back-link', '#', '学年をえらぶ画面へ'));
        }

        // ---- 問題 ----
        /**
         * 問題を 1 問見せる
         * @param {Object} q 問題
         * @param {{ retry: boolean, nextLabel?: string, onAnswer: (ok: boolean) => void, onNext: () => void }} handlers
         *   retry: まちがえたとき、もう 1 回だけ考えられるか
         */
        function questionView(q, { retry, nextLabel = 'つぎへ', onAnswer, onNext }) {
            const feedback = h('div', 'school-feedback');
            feedback.setAttribute('role', 'status');
            const next = button('school-main-btn school-next', nextLabel, onNext);
            next.hidden = true;
            const area = h('div', 'school-answer');
            let tries = 0;
            let finished = false;

            const answerText = () => {
                if (q.type === 'choice') return q.answer;
                if (q.type === 'order') return q.items.join(' → ');
                return q.fields.map(f => `${f.before}${Kit.signed(f.answer)}${f.after}`).join('');
            };
            /** @returns {boolean} この問題が終わったら true */
            function submit(ok, markWrong) {
                if (finished) return true;
                tries++;
                if (tries === 1) onAnswer(ok);
                if (!ok) markWrong();
                if (!ok && retry && tries === 1 && !(q.type === 'choice' && q.wrongs.length === 1)) {
                    feedback.className = 'school-feedback again';
                    Kit.fill(feedback, '🤔 おしい！ もう1回 考えてみよう。');
                    autoSpeak('おしい！ もう1回 考えてみよう。');
                    return false;
                }
                finished = true;
                feedback.className = `school-feedback ${ok ? 'correct' : 'incorrect'}`;
                feedback.textContent = '';
                feedback.append(h('strong', '', ok ? '🎉 せいかい！' : `こたえは ${answerText()}`));
                if (q.why) feedback.append(h('p', '', q.why));
                // 答えたあとで、正しい発音を聞けるようにする
                if (q.say) feedback.append(englishButton(q.say) || '');
                autoSpeak(`${ok ? 'せいかい！' : `こたえは ${answerText()}`}\n${q.why || ''}`);
                next.hidden = false;
                next.focus({ preventScroll: true });
                if (typeof next.scrollIntoView === 'function') next.scrollIntoView({ block: 'nearest' });
                return true;
            }

            /** 選ぶボタン。小1・小2 では、ことばを 1 つずつ聞けるようにする */
            function optionView(option, onClick) {
                const node = button('school-choice', option, onClick);
                node.dataset.value = option;
                if (!isLittle || !canSpeak() || !/[ぁ-んァ-ヶ\p{Script=Han}]/u.test(option) || option.includes('|-}')) return { node, view: node };
                const listen = button('school-choice-speak', '🔊', () => speak(option));
                listen.setAttribute('aria-label', `「${Kit.plainText(option)}」をきく`);
                return { node, view: h('div', 'school-choice-row', node, listen) };
            }

            /** 読み上げる選択肢。画面と同じ順番にする */
            let spoken = [];
            if (q.type === 'choice') buildChoice();
            else if (q.type === 'order') buildOrder();
            else buildNumber();

            function buildChoice() {
                const options = R.shuffle([q.answer, ...q.wrongs]);
                // 「あ・い・う」のような図の記号は、順番どおりのほうが探しやすい
                if (options.every(o => /^[あ-おア-オ]$/.test(o))) options.sort();
                if (!q.say && !options.some(o => o.includes('|-}'))) spoken = options;
                area.classList.add('school-choices');
                options.forEach(option => {
                    const { node, view } = optionView(option, () => {
                        const ok = option === q.answer;
                        const done = submit(ok, () => node.classList.add('incorrect'));
                        node.disabled = true;
                        if (done) {
                            area.querySelectorAll('.school-choice').forEach(b => {
                                b.disabled = true;
                                if (b.dataset.value === q.answer) b.classList.add('correct');
                            });
                        }
                    });
                    area.appendChild(view);
                });
            }

            function buildOrder() {
                const picked = [];
                const slots = h('ol', 'school-order-slots');
                const pool = h('div', 'school-choices');
                const reset = () => {
                    picked.length = 0;
                    slots.textContent = '';
                    pool.querySelectorAll('button').forEach(b => { b.disabled = false; });
                };
                R.shuffle(q.items).forEach(item => {
                    const { node, view } = optionView(item, () => {
                        node.disabled = true;
                        picked.push(item);
                        slots.appendChild(h('li', '', item));
                        if (picked.length < q.items.length) return;
                        const ok = picked.every((value, i) => value === q.items[i]);
                        if (!submit(ok, () => {})) reset();
                        else undo.hidden = true;
                    });
                    pool.appendChild(view);
                });
                const undo = button('level-btn', 'えらびなおす', reset);
                area.append(slots, pool, undo);
            }

            function buildNumber() {
                let active = 0;
                // 中学では負の数も答えになるので、マイナスのキーをいつも出しておく
                const withSign = save.grade >= 7;
                const inputs = q.fields.map((field, i) => {
                    const input = document.createElement('input');
                    input.className = 'school-input';
                    // 画面のキーを使うので、スマホのキーボードは出さない
                    input.readOnly = true;
                    input.setAttribute('aria-label', Kit.plainText(`${field.before}こたえ${field.after}`));
                    input.addEventListener('focus', () => select(i));
                    input.addEventListener('keydown', onKey);
                    return input;
                });
                function select(i) {
                    active = i;
                    inputs.forEach((input, k) => input.classList.toggle('active', k === i));
                }
                function type(key) {
                    if (finished) return;
                    const input = inputs[active];
                    if (key === '⌫') input.value = input.value.slice(0, -1);
                    else if (key === '±') input.value = input.value.startsWith('−') ? input.value.slice(1) : `−${input.value}`;
                    else if (key === '.' && (input.value === '' || input.value.includes('.'))) return;
                    else if (input.value.length < 16) input.value += key;
                }
                function onKey(event) {
                    if (/^[0-9.]$/.test(event.key)) type(event.key);
                    else if (event.key === '-' && withSign) type('±');
                    else if (event.key === 'Backspace') type('⌫');
                    else if (event.key === 'Enter') check();
                    else return;
                    event.preventDefault();
                }
                function check() {
                    if (finished) return;
                    const empty = inputs.findIndex(input => /^−?$/.test(input.value));
                    if (empty >= 0) {
                        inputs[empty].focus();
                        return;
                    }
                    // 「x=」が 2 つある二次方程式の解は、どちらを先に入れてもよい
                    const free = q.fields.length > 1 && q.fields.every(field => field.before === 'x=');
                    const inOrder = list => (free ? list.sort((a, b) => a - b) : list);
                    const given = inOrder(inputs.map(input => Number(input.value.replace('−', '-'))));
                    const ok = inOrder(q.fields.map(field => field.answer)).every((answer, i) => answer === given[i]);
                    if (submit(ok, () => {})) {
                        pad.hidden = true;
                    } else {
                        inputs.forEach(input => { input.value = ''; });
                        inputs[0].focus();
                    }
                }
                const row = h('div', 'school-fields', q.fields.map((field, i) => [field.before, inputs[i], field.after]).flat());
                const pad = h('div', withSign ? 'school-keypad wide' : 'school-keypad', (withSign ? '789⌫456±123.0' : isLittle ? '7894561230⌫' : '7894561230.⌫').split('').map(key => {
                    const node = button('school-key', key, () => type(key));
                    if (key === '⌫') node.setAttribute('aria-label', '1文字けす');
                    if (key === '±') node.setAttribute('aria-label', 'マイナスを付ける、はずす');
                    return node;
                }), button('school-main-btn school-ok', 'こたえる', check));
                area.append(row, pad);
                select(0);
                // 画面に入ったあとで、すぐに数を打てるようにする
                Promise.resolve().then(() => { if (inputs[0].isConnected) inputs[0].focus({ preventScroll: true }); });
            }

            const speech = [q.text, ...spoken].join('\n');
            toRead.push(speech);
            return h('div', 'school-question', q.passage && [h('p', 'school-passage', q.passage), speakButton(q.passage)],
                h('p', 'school-text', q.text), figure(q.fig), speakButton(speech),
                q.listen && listenView(q.say), area, feedback, next);
        }

        // ---- かいせつ ----
        /** スライダーを動かして、図がどう変わるかを見る */
        function labView(lab) {
            const stage = h('div', 'school-lab-stage');
            stage.setAttribute('aria-live', 'polite');
            const values = lab.sliders.map(s => s.value);
            const outputs = [];
            const draw = () => {
                const result = lab.draw(Figures, ...values);
                stage.textContent = '';
                stage.append(h('div', 'school-figure', result.fig), h('p', 'school-lab-text', result.text));
                lab.sliders.forEach((s, i) => { outputs[i].textContent = s.show ? s.show(values[i]) : `${values[i]}${s.unit || ''}`; });
            };
            const controls = lab.sliders.map((s, i) => {
                const input = document.createElement('input');
                Object.assign(input, { type: 'range', min: s.min, max: s.max, step: s.step || 1 });
                input.value = s.value;
                outputs[i] = document.createElement('output');
                input.addEventListener('input', () => { values[i] = Number(input.value); draw(); });
                return h('label', 'school-slider', s.label, input, outputs[i]);
            });
            draw();
            return h('div', 'school-lab', h('p', 'school-lab-title', '🧪 うごかして ためそう'), controls, stage);
        }
        /** 予想してから、1 つずつ調べる */
        function testView(test) {
            const rows = test.items.map(([emoji, name, isYes, note]) => {
                const result = h('span', 'school-test-result');
                result.setAttribute('role', 'status');
                const guess = isGuessYes => () => {
                    row.querySelectorAll('button').forEach(b => { b.disabled = true; });
                    row.classList.add(isYes ? 'yes' : 'no');
                    Kit.fill(result, `${isGuessYes === isYes ? '⭕ 予想どおり！' : '😲 予想とちがった！'} ${isYes ? test.yes : test.no}。${note || ''}`);
                };
                const row = h('div', 'school-test-row', h('span', 'school-test-name', `${emoji} ${name}`),
                    button('level-btn', test.yes, guess(true)), button('level-btn', test.no, guess(false)), result);
                return row;
            });
            return h('div', 'school-lab', h('p', 'school-lab-title', '🔎 予想してから しらべよう'), rows);
        }

        const steps = (course, unit, now) => h('ol', 'school-steps', ['かいせつ', 'れんしゅう', 'バトル'].map((name, i) => {
            const item = h('li', i === now ? 'now' : '', button('school-step', name, [() => showLesson(course, unit), () => showPractice(course, unit), () => showBattle(course, unit)][i]));
            if (i === now) item.firstChild.setAttribute('aria-current', 'step');
            return item;
        }));
        const unitHeader = (course, unit, now) => [
            h('h2', '', `${unit.emoji} ${unit.title}`), autoReadToggle(), unit.id === REVIEW_UNIT ? null : steps(course, unit, now)];
        const backToCourse = course => link('back-link', `#${course.id}`, 'ユニットをえらぶ画面へ');

        function showLesson(course, unit, index = 0) {
            const slide = unit.lesson[index];
            const isLast = index === unit.lesson.length - 1;
            toRead.push(...[slide.text, slide.passage].filter(Boolean));
            const goNext = () => (isLast ? showPractice(course, unit) : showLesson(course, unit, index + 1));
            const next = button('school-main-btn school-next', isLast ? 'れんしゅうへ' : 'つぎへ', goNext);
            const body = slide.ask
                ? questionView(slide.ask, { retry: true, nextLabel: isLast ? 'れんしゅうへ' : 'つぎへ', onAnswer: () => {}, onNext: goNext })
                : null;
            show(unitHeader(course, unit, 0),
                h('div', 'school-panel',
                    h('p', 'school-count', `${index + 1} / ${unit.lesson.length}`),
                    slide.text && h('p', 'school-text', slide.text), slide.text && speakButton(slide.text),
                    slide.passage && [h('p', 'school-passage', slide.passage), speakButton(slide.passage)],
                    slide.say && h('div', 'school-listen', slide.say.map(englishButton)), figure(slide.fig),
                    slide.lab && labView(slide.lab), slide.test && testView(slide.test), body, !body && next,
                    index > 0 && button('school-sub-btn', 'まえへ', () => showLesson(course, unit, index - 1))),
                backToCourse(course));
        }

        // ---- れんしゅう ----
        function showPractice(course, unit) {
            const deal = Kit.createDealer(unit.questions);
            let done = 0;
            let correct = 0;
            const ask = () => {
                const view = questionView(deal(), {
                    retry: true,
                    onAnswer: ok => { if (ok) correct++; },
                    onNext: () => {
                        done++;
                        if (done < PRACTICE_COUNT) ask();
                        else finish();
                    },
                });
                show(unitHeader(course, unit, 1),
                    h('div', 'school-panel', h('p', 'school-count', `れんしゅう ${done + 1} / ${PRACTICE_COUNT}`), view), backToCourse(course));
            };
            const finish = () => show(unitHeader(course, unit, 1),
                h('div', 'school-panel', h('p', 'school-big', '💪'),
                    h('p', 'school-text', correct === PRACTICE_COUNT ? `**ぜんぶ1回で せいかい！**\nバトルの じゅんびは ばっちりだよ。` : `1回で せいかいしたのは ${correct}問。\nもう1回れんしゅうしても、バトルに行ってもいいよ。`),
                    button('school-main-btn', '⚔️ バトルへ', () => showBattle(course, unit)),
                    button('school-sub-btn', 'もう1回 れんしゅう', () => showPractice(course, unit)),
                    button('school-sub-btn', 'かいせつを見なおす', () => showLesson(course, unit))),
                backToCourse(course));
            ask();
        }

        // ---- バトル ----
        function showBattle(course, unit) {
            const deal = Kit.createDealer(unit.questions);
            const fullHp = isLittle ? LITTLE_HP : BATTLE_HP;
            const [foeEmoji, ...foeName] = unit.foe.split(' ');
            const foe = foeName.join(' ');
            /** まちがえた問題。2 問あとにもう一度出す */
            const missed = [];
            let hp = fullHp;
            let hearts = BATTLE_HEARTS;
            let combo = 0;
            let turn = 0;
            let message = `${foe}が あらわれた！`;
            let effect = '';

            const status = () => {
                const bar = h('div', 'school-hp', h('span', 'school-hp-bar'));
                bar.firstChild.style.width = `${(hp / fullHp) * 100}%`;
                bar.setAttribute('role', 'img');
                bar.setAttribute('aria-label', `モンスターの体力 のこり${hp}`);
                const life = h('p', 'school-hearts', '❤️'.repeat(hearts) + '🤍'.repeat(BATTLE_HEARTS - hearts));
                life.setAttribute('aria-label', `ハート のこり${hearts}`);
                return h('div', 'school-battle', h('div', `school-foe ${effect}`, foeEmoji), bar, life, h('p', 'school-message', message));
            };
            const ask = () => {
                turn++;
                const question = missed.length > 0 && missed[0].turn <= turn ? missed.shift().question : deal();
                const field = h('div', 'school-field', status());
                const view = questionView(question, {
                    retry: false,
                    nextLabel: 'つぎの こうげき',
                    onAnswer: ok => {
                        if (ok) {
                            combo++;
                            const critical = combo % COMBO === 0;
                            hp = Math.max(0, hp - (critical ? 2 : 1));
                            message = critical ? `${COMBO}れんぞく！ かいしんの いちげき！` : 'こうげきが あたった！';
                            effect = critical ? 'critical' : 'hit';
                        } else {
                            combo = 0;
                            hearts--;
                            message = `${foe}の はんげき！`;
                            effect = 'attack';
                            missed.push({ question, turn: turn + 3 });
                        }
                        field.replaceChildren(status());
                    },
                    onNext: () => {
                        effect = '';
                        if (hp === 0) win();
                        else if (hearts === 0) lose();
                        else { message = 'つぎは どうする？'; ask(); }
                    },
                });
                show(unitHeader(course, unit, 2), h('div', 'school-panel', field, view), backToCourse(course));
            };
            const win = () => {
                const key = `${course.id}/${unit.id}`;
                const isFirst = !save.stars[key];
                save.stars[key] = Math.max(save.stars[key] || 0, hearts);
                writeSave(save);
                toRead.push(`${foe}に 勝った！`);
                const index = course.units.findIndex(u => u.id === unit.id);
                const following = index >= 0 ? course.units[index + 1] : null;
                show(unitHeader(course, unit, 2),
                    h('div', 'school-panel win', h('p', 'school-big', `${foeEmoji}🎉`), h('p', 'school-stars big', starText(hearts)),
                        h('p', 'school-text', `**${foe}に 勝った！**${isFirst ? `\n${foe}が なかまになったよ。` : ''}${hearts < 3 ? '\nノーミスなら 星が3つに なるよ。' : ''}`),
                        following && button('school-main-btn', `つぎのユニット: ${following.title}`, () => { location.hash = `#${course.id}/${following.id}`; }),
                        button('school-sub-btn', 'もう1回 バトル', () => showBattle(course, unit))),
                    backToCourse(course));
            };
            const lose = () => show(unitHeader(course, unit, 2),
                h('div', 'school-panel', h('p', 'school-big', `${foeEmoji}💨`),
                    h('p', 'school-text', `${foe}に にげられた！\nまちがえた問題を見なおして、もう1回 ちょうせんしよう。`),
                    missed.length > 0 && h('ul', 'school-missed', missed.map(({ question }) => h('li', '', question.text, question.why ? h('small', '', question.why) : null))),
                    button('school-main-btn', '⚔️ もう1回 ちょうせん', () => showBattle(course, unit)),
                    unit.lesson && button('school-sub-btn', 'かいせつを見なおす', () => showLesson(course, unit))),
                backToCourse(course));
            ask();
        }

        // ---- 画面の切り替え ----
        async function route() {
            const [courseId, unitId] = location.hash.slice(1).split('/');
            if (!COURSES.includes(courseId)) {
                showHome();
                return;
            }
            const requested = location.hash;
            let course;
            try {
                course = await loadCourse(courseId);
            } catch {
                show(h('h2', '', 'よみこめませんでした'), h('p', '', 'インターネットに つながっているか たしかめてね。'), link('back-link', '#', 'もどる'));
                return;
            }
            // 読み込みを待つあいだに、ほかの画面へ移っていたら何もしない
            if (location.hash !== requested) return;
            save.grade = parseId(courseId).grade;
            Kit.setReader({ grade: save.grade, all: save.allRuby });
            setLittle(save.grade <= 2);
            writeSave(save);
            const unit = course.units.find(u => u.id === unitId);
            if (unit) showLesson(course, unit);
            else if (unitId === REVIEW_UNIT) {
                showBattle(course, { id: REVIEW_UNIT, emoji: '👑', title: 'まとめバトル', foe: course.boss, questions: course.units.flatMap(u => u.questions) });
            } else showCourse(course);
        }

        window.addEventListener('hashchange', route);
        const ready = route();
        return { ready, route, destroy: () => window.removeEventListener('hashchange', route) };
    }

    if (typeof window !== 'undefined' && typeof module === 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            const root = document.getElementById('school');
            if (root) initSchool(root);
        });
    }
    if (typeof module !== 'undefined') {
        module.exports = { initSchool, STORAGE_KEY };
    }
})();
