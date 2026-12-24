/**
 * 漢字パズルゲーム
 * Kanji Puzzle Game for ages 7-12
 *
 * Note: innerHTML usage is limited to empty string assignments for clearing
 * containers. All dynamic content is created via DOM APIs (textContent, createElement).
 */

// ブラウザには require が存在しないため、Node/vitest では require で、
// ブラウザでは kanji-data.js が公開する window グローバル経由で参照する (#40)。
// ここで const { kanjiData } = ... と再宣言すると、kanji-data.js の
// グローバル束縛と衝突してブラウザで SyntaxError になるため避ける。
const kanjiDataModule = (typeof module !== 'undefined' && module.exports)
    ? require('../../shared/kanji-data/kanji-data.js')
    : { kanjiData: window.kanjiData, kanjiCompositions: window.kanjiCompositions };

class KanjiPuzzle {
    constructor(container, options = {}) {
        this.container = container;
        this.ageGroup = options.ageGroup || '7-8';
        this.currentGrade = options.startGrade || 1;
        this.score = 0;
        this.totalQuestions = 0;
        this.correctInLevel = 0;
        this.isGameActive = false;
        this.currentProblem = null;
        // 1 ラウンド 1 回答。フィードバック表示中の連打を記録しない
        this.roundAnswered = false;

        // 学習きろく（shared/game-progress）。未読み込みのページでも動くようにダミーで代替する
        // 1 セッション = 5 問（途中でページを離れた分も自動で記録される）
        this.progress = (typeof gameProgress !== 'undefined')
            ? gameProgress.createSession('kanji-puzzle', { flushEvery: 5 })
            : { answer() {}, flush() {}, dispose() {} };
        // まちがえた漢字をあとでもう一度出す（shared/review-queue）
        this.review = (typeof window !== 'undefined' && typeof window.createReviewQueue === 'function')
            ? window.createReviewQueue('kanji-puzzle') : null;
        this.nextTimer = null;

        this.difficultySettings = {
            '7-8':   { grades: [1, 2], choicesCount: 4, types: ['reading', 'writing', 'composition'] },
            '9-10':  { grades: [2, 3, 4], choicesCount: 4, types: ['reading', 'writing', 'composition'] },
            '11-12': { grades: [4, 5, 6], choicesCount: 4, types: ['reading', 'writing', 'composition'] },
        };

        this.kanjiDatabase = kanjiDataModule.kanjiData;
        this.compositions = kanjiDataModule.kanjiCompositions;
        this.correctThreshold = 5;

        this.initializeGame();
    }

    getAvailableKanji() {
        const settings = this.difficultySettings[this.ageGroup];
        const maxGrade = Math.min(
            this.currentGrade,
            settings.grades[settings.grades.length - 1]
        );
        const allKanji = [];
        for (let g = 1; g <= maxGrade; g++) {
            const gradeKey = `grade${g}`;
            if (this.kanjiDatabase[gradeKey]) {
                allKanji.push(...this.kanjiDatabase[gradeKey]);
            }
        }
        return allKanji;
    }

    initializeGame() {
        if (!this.container) return;

        this.clearContainer(this.container);

        const header = document.createElement('div');
        header.className = 'kanji-puzzle-header';

        this.scoreDisplay = document.createElement('span');
        this.scoreDisplay.className = 'kanji-score';
        this.scoreDisplay.textContent = 'スコア: 0';

        this.gradeDisplay = document.createElement('span');
        this.gradeDisplay.className = 'kanji-grade';
        this.gradeDisplay.textContent = `小学${this.currentGrade}年`;

        header.appendChild(this.scoreDisplay);
        header.appendChild(this.gradeDisplay);
        this.container.appendChild(header);

        const gradeSelector = document.createElement('div');
        gradeSelector.className = 'level-selector';
        gradeSelector.setAttribute('role', 'group');
        gradeSelector.setAttribute('aria-label', '学年');
        this.gradeButtons = this.difficultySettings[this.ageGroup].grades.map((grade) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'level-btn';
            btn.dataset.grade = String(grade);
            btn.textContent = `${grade}年の かんじ`;
            btn.addEventListener('click', () => this.selectGrade(grade));
            gradeSelector.appendChild(btn);
            return btn;
        });
        this.container.appendChild(gradeSelector);

        this.questionArea = document.createElement('div');
        this.questionArea.className = 'kanji-question-area';
        this.container.appendChild(this.questionArea);

        this.choicesArea = document.createElement('div');
        this.choicesArea.className = 'kanji-choices-area';
        this.container.appendChild(this.choicesArea);

        this.feedbackArea = document.createElement('p');
        this.feedbackArea.className = 'kanji-feedback';
        this.container.appendChild(this.feedbackArea);

        this.nextButton = document.createElement('button');
        this.nextButton.type = 'button';
        this.nextButton.className = 'speak-btn';
        this.nextButton.textContent = 'つぎへ ▶';
        this.nextButton.hidden = true;
        this.nextButton.addEventListener('click', () => this.startNewRound());
        this.container.appendChild(this.nextButton);

        this.startNewGame();
    }

    /** 学年を自分で選ぶ */
    selectGrade(grade) {
        this.currentGrade = grade;
        this.correctInLevel = 0;
        this.updateDisplay();
        this.startNewRound();
    }

    clearContainer(el) {
        while (el.firstChild) {
            el.removeChild(el.firstChild);
        }
    }

    startNewGame() {
        this.score = 0;
        this.totalQuestions = 0;
        this.correctInLevel = 0;
        this.currentGrade = this.difficultySettings[this.ageGroup].grades[0];
        this.isGameActive = true;
        this.updateDisplay();
        this.startNewRound();
    }

    startNewRound() {
        if (!this.isGameActive) return;

        clearTimeout(this.nextTimer);
        this.nextButton.hidden = true;
        this.roundAnswered = false;
        this.feedbackArea.textContent = '';
        const settings = this.difficultySettings[this.ageGroup];
        const type = settings.types[Math.floor(Math.random() * settings.types.length)];

        if (type === 'composition') {
            this.currentProblem = this.generateCompositionProblem();
        } else {
            this.currentProblem = this.generateReadingProblem(type);
        }

        this.renderProblem();
    }

    shuffle(array) {
        const arr = array.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    /** 今の学年の漢字を中心に、ときどき前の学年の漢字も出す。直前と同じ漢字は避ける */
    pickTarget() {
        const grade = this.kanjiDatabase[`grade${this.currentGrade}`] || [];
        const pool = grade.length > 0 && Math.random() < 0.75 ? grade : this.getAvailableKanji();
        const last = this.currentProblem && this.currentProblem.key;
        const notLast = pool.filter(k => k.kanji !== last);
        const candidates = this.review ? this.review.narrow(notLast, k => k.kanji) : notLast;
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    /**
     * 読み（reading: 漢字 → 読み）と、書き（writing: 読み → 漢字）の問題を作る
     */
    generateReadingProblem(type = 'reading') {
        const available = this.getAvailableKanji();
        if (available.length === 0) {
            return null;
        }

        const target = this.pickTarget();
        // 同じ読みの漢字はまちがいの選択肢にしない（花・鼻 など、答えが 2 つになる）
        const seen = new Set([target.reading]);
        const distractors = this.shuffle(available).filter(k => {
            if (seen.has(k.reading)) return false;
            seen.add(k.reading);
            return true;
        }).slice(0, 3);

        const isWriting = type === 'writing';
        const label = k => (isWriting ? k.kanji : k.reading);
        return {
            type: isWriting ? 'writing' : 'reading',
            key: target.kanji,
            display: isWriting ? target.reading : target.kanji,
            example: isWriting ? target.example.replace(target.kanji, `【${target.reading}】`) : target.example,
            explanation: `${target.example}（${target.kanji} = ${target.reading}）`,
            answer: label(target),
            choices: this.shuffle([target, ...distractors].map(label)),
        };
    }

    generateCompositionProblem() {
        const available = this.compositions.filter(c =>
            this.getAvailableKanji().some(k => k.kanji === c.result)
        );

        if (available.length === 0) {
            return this.generateReadingProblem();
        }

        const target = available[Math.floor(Math.random() * available.length)];

        const distractors = this.shuffle(this.getAvailableKanji().filter(k => k.kanji !== target.result))
            .slice(0, 3)
            .map(k => k.kanji);

        return {
            type: 'composition',
            key: target.result,
            display: `${target.left} + ${target.right}`,
            hint: target.hint,
            explanation: `${target.left} と ${target.right} で ${target.result}（${target.hint}）`,
            answer: target.result,
            choices: this.shuffle([target.result, ...distractors]),
        };
    }

    renderProblem() {
        if (!this.currentProblem) return;

        this.clearContainer(this.questionArea);

        const { type, display, example, hint } = this.currentProblem;
        const add = (className, text, tag = 'div') => {
            const el = document.createElement(tag);
            el.className = className;
            el.textContent = text;
            this.questionArea.appendChild(el);
        };
        if (type === 'composition') {
            add('kanji-composition-display', display);
            add('kanji-hint', `ヒント: ${hint}`);
            add('kanji-prompt', 'くみあわせて できる かんじは？', 'p');
        } else {
            add('kanji-display-char', display);
            add('kanji-example', example);
            add('kanji-prompt', type === 'reading'
                ? `「${display}」は なんと よむ？` : `【${display}】は どの かんじ？`, 'p');
        }

        this.clearContainer(this.choicesArea);
        this.currentProblem.choices.forEach((choice) => {
            const btn = document.createElement('button');
            btn.className = 'kanji-choice-btn';
            btn.textContent = choice;
            btn.addEventListener('click', () => this.checkAnswer(choice, btn));
            this.choicesArea.appendChild(btn);
        });
    }

    checkAnswer(selected, buttonElement) {
        if (!this.isGameActive || !this.currentProblem || this.roundAnswered) return;
        this.roundAnswered = true;

        this.totalQuestions++;
        const isCorrect = selected === this.currentProblem.answer;
        this.progress.answer(isCorrect);
        if (this.review && this.currentProblem.key) this.review.record(this.currentProblem.key, isCorrect);
        const explanation = this.currentProblem.explanation || '';

        if (isCorrect) {
            this.score++;
            this.correctInLevel++;
            buttonElement.classList.add('correct');
            this.feedbackArea.textContent = `せいかい！ ✨ ${explanation}`;
            this.feedbackArea.style.color = '#2e7d32';

            if (this.correctInLevel >= this.correctThreshold) {
                this.advanceGrade();
            }
        } else {
            buttonElement.classList.add('incorrect');
            this.feedbackArea.textContent = `ざんねん... こたえは「${this.currentProblem.answer}」だよ。${explanation}`;
            this.feedbackArea.style.color = '#c62828';
        }

        this.updateDisplay();

        if (isCorrect) {
            this.nextTimer = setTimeout(() => this.startNewRound(), 2000);
        } else {
            // 正しい答えをよく見てから、自分で進む
            this.choicesArea.querySelectorAll('button').forEach((btn) => {
                if (btn.textContent === this.currentProblem.answer) btn.classList.add('correct');
            });
            this.nextButton.hidden = false;
        }
    }

    advanceGrade() {
        const settings = this.difficultySettings[this.ageGroup];
        const maxGrade = settings.grades[settings.grades.length - 1];

        if (this.currentGrade < maxGrade) {
            this.currentGrade++;
            this.correctInLevel = 0;
            this.feedbackArea.textContent += ` 小学${this.currentGrade}年に レベルアップ！ 🎉`;
        }
    }

    updateDisplay() {
        if (this.scoreDisplay) {
            this.scoreDisplay.textContent = `スコア: ${this.score}`;
        }
        if (this.gradeDisplay) {
            this.gradeDisplay.textContent = `小学${this.currentGrade}年`;
        }
        (this.gradeButtons || []).forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.dataset.grade === String(this.currentGrade)));
        });
    }

    getProgress() {
        return {
            score: this.score,
            currentGrade: this.currentGrade,
            totalQuestions: this.totalQuestions,
            isGameActive: this.isGameActive,
        };
    }

    destroy() {
        this.progress.flush();
        this.progress.dispose();
        this.isGameActive = false;
        clearTimeout(this.nextTimer);
        if (this.container) {
            this.clearContainer(this.container);
        }
    }
}

// ブラウザ環境でのグローバル設定
if (typeof window !== 'undefined') {
    window.KanjiPuzzle = KanjiPuzzle;
}

// Node.js環境
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { KanjiPuzzle };
}
