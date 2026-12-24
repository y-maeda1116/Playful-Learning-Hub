/**
 * 漢字パズルゲームのテスト
 * Tests for KanjiPuzzle
 */

const { KanjiPuzzle } = require('./kanji-puzzle.js');
const { GameProgress } = require('../../shared/game-progress/game-progress.js');

describe('KanjiPuzzle', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        container.id = 'kanji-puzzle-game';
        document.body.appendChild(container);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    describe('初期化', () => {
        test('デフォルト設定でインスタンスが作成される', () => {
            const puzzle = new KanjiPuzzle(container);

            expect(puzzle.ageGroup).toBe('7-8');
            expect(puzzle.currentGrade).toBe(1);
            expect(puzzle.score).toBe(0);
            expect(puzzle.totalQuestions).toBe(0);
            expect(puzzle.isGameActive).toBe(true);
            puzzle.destroy();
        });

        test('カスタムオプションが反映される', () => {
            const puzzle = new KanjiPuzzle(container, {
                ageGroup: '9-10',
                startGrade: 2,
            });

            expect(puzzle.ageGroup).toBe('9-10');
            expect(puzzle.currentGrade).toBe(2);
            puzzle.destroy();
        });

        test('コンテナにDOM要素が作成される', () => {
            const puzzle = new KanjiPuzzle(container);

            expect(container.querySelector('.kanji-puzzle-header')).not.toBeNull();
            expect(container.querySelector('.kanji-question-area')).not.toBeNull();
            expect(container.querySelector('.kanji-choices-area')).not.toBeNull();
            expect(container.querySelector('.kanji-feedback')).not.toBeNull();
            puzzle.destroy();
        });

        test('コンテナがnullの場合はエラーにならない', () => {
            expect(() => new KanjiPuzzle(null)).not.toThrow();
        });
    });

    describe('漢字データ', () => {
        test('各学年のデータが存在する', () => {
            const puzzle = new KanjiPuzzle(container);

            expect(puzzle.kanjiDatabase.grade1).toBeDefined();
            expect(puzzle.kanjiDatabase.grade2).toBeDefined();
            expect(puzzle.kanjiDatabase.grade3).toBeDefined();
            expect(puzzle.kanjiDatabase.grade4).toBeDefined();
            expect(puzzle.kanjiDatabase.grade5).toBeDefined();
            expect(puzzle.kanjiDatabase.grade6).toBeDefined();
            puzzle.destroy();
        });

        test('各漢字が必要なプロパティを持つ', () => {
            const puzzle = new KanjiPuzzle(container);

            Object.values(puzzle.kanjiDatabase).forEach(gradeList => {
                gradeList.forEach(entry => {
                    expect(entry).toHaveProperty('kanji');
                    expect(entry).toHaveProperty('reading');
                    // 例の中に、その漢字がちょうど 1 回出る
                    expect(entry.example.split(entry.kanji), entry.example).toHaveLength(2);
                });
            });
            puzzle.destroy();
        });

        test('構成データが存在する', () => {
            const puzzle = new KanjiPuzzle(container);

            expect(puzzle.compositions.length).toBeGreaterThan(0);
            puzzle.compositions.forEach(comp => {
                expect(comp).toHaveProperty('left');
                expect(comp).toHaveProperty('right');
                expect(comp).toHaveProperty('result');
                expect(comp).toHaveProperty('hint');
            });
            puzzle.destroy();
        });
    });

    describe('getAvailableKanji', () => {
        test('7-8歳はgrade1のデータを返す', () => {
            const puzzle = new KanjiPuzzle(container, { ageGroup: '7-8' });

            const kanji = puzzle.getAvailableKanji();
            expect(kanji.length).toBe(80); // grade1 only
            expect(kanji[0].kanji).toBe('一');
            puzzle.destroy();
        });

        test('9-10歳は設定された学年範囲のデータを返す', () => {
            const puzzle = new KanjiPuzzle(container, {
                ageGroup: '9-10',
                startGrade: 2,
            });

            const kanji = puzzle.getAvailableKanji();
            expect(kanji.length).toBe(240); // grade1 + grade2
            puzzle.destroy();
        });
    });

    describe('generateReadingProblem', () => {
        test('読み問題が正しく生成される', () => {
            const puzzle = new KanjiPuzzle(container);

            const problem = puzzle.generateReadingProblem();

            expect(problem).not.toBeNull();
            expect(problem.type).toBe('reading');
            expect(problem.choices.length).toBe(4);
            expect(problem.choices).toContain(problem.answer);
            expect(problem.display).toBeDefined();
            puzzle.destroy();
        });
    });

    describe('漢字データの正しさ', () => {
        test('1 年生 80 字・2 年生 160 字がそろい、学年をまたいで重複しない', () => {
            const puzzle = new KanjiPuzzle(container);
            const grades = Object.values(puzzle.kanjiDatabase).map(list => list.map(k => k.kanji));
            expect(grades[0]).toHaveLength(80);
            expect(grades[1]).toHaveLength(160);
            expect(new Set(grades.flat()).size).toBe(grades.flat().length);
            puzzle.destroy();
        });

        test('組み合わせの答えは、どれも漢字データにある', () => {
            const puzzle = new KanjiPuzzle(container);
            const all = Object.values(puzzle.kanjiDatabase).flat().map(k => k.kanji);
            puzzle.compositions.forEach(c => expect(all).toContain(c.result));
            puzzle.destroy();
        });
    });

    describe('問題の作り方', () => {
        test.each(['reading', 'writing'])('%s: 選択肢は 4 つで、答えになる読みは 1 つだけ', (type) => {
            const puzzle = new KanjiPuzzle(container);
            puzzle.selectGrade(2);
            const readings = new Map(puzzle.getAvailableKanji().map(k => [k.kanji, k.reading]));
            for (let i = 0; i < 300; i++) {
                const problem = puzzle.generateReadingProblem(type);
                expect(new Set(problem.choices).size).toBe(4);
                const target = readings.get(problem.key);
                const asReading = c => (type === 'writing' ? readings.get(c) : c);
                expect(problem.choices.filter(c => asReading(c) === target)).toEqual([problem.answer]);
                // 問題文に答えが見えていない
                expect(problem.example).not.toContain(type === 'writing' ? problem.answer : `【${problem.answer}】`);
            }
            puzzle.destroy();
        });

        test('学年ボタンで、その学年の問題にすぐ変わる', () => {
            const puzzle = new KanjiPuzzle(container);
            container.querySelector('[data-grade="2"]').click();
            expect(puzzle.currentGrade).toBe(2);
            expect(container.querySelector('[data-grade="2"]').getAttribute('aria-pressed')).toBe('true');
            puzzle.destroy();
        });

        test('まちがえると正しい答えを見せ、「つぎへ」を押すまで待つ', () => {
            const puzzle = new KanjiPuzzle(container);
            const wrong = [...container.querySelectorAll('.kanji-choice-btn')]
                .find(b => b.textContent !== puzzle.currentProblem.answer);
            wrong.click();
            expect(container.querySelector('.kanji-choice-btn.correct').textContent).toBe(puzzle.currentProblem.answer);
            expect(puzzle.nextButton.hidden).toBe(false);
            puzzle.nextButton.click();
            expect(puzzle.roundAnswered).toBe(false);
            expect(puzzle.nextButton.hidden).toBe(true);
            puzzle.destroy();
        });
    });

    describe('generateCompositionProblem', () => {
        test('構成問題が正しく生成される', () => {
            const puzzle = new KanjiPuzzle(container, {
                ageGroup: '9-10',
                startGrade: 2,
            });

            const problem = puzzle.generateCompositionProblem();

            expect(problem).not.toBeNull();
            expect(['reading', 'composition']).toContain(problem.type);
            if (problem.type === 'composition') {
                expect(problem.choices.length).toBe(4);
                expect(problem.choices).toContain(problem.answer);
                expect(problem.display).toContain('+');
            }
            puzzle.destroy();
        });
    });

    describe('checkAnswer', () => {
        test('正解時にスコアが増える', () => {
            const puzzle = new KanjiPuzzle(container);
            puzzle.currentProblem = {
                type: 'reading',
                display: '山',
                answer: 'やま',
                choices: ['やま', 'かわ', 'た', 'そら'],
            };

            const btn = document.createElement('button');
            const prevScore = puzzle.score;

            puzzle.checkAnswer('やま', btn);

            expect(puzzle.score).toBe(prevScore + 1);
            expect(btn.classList.contains('correct')).toBe(true);
            expect(puzzle.feedbackArea.textContent).toContain('せいかい');
            puzzle.destroy();
        });

        test('不正解時にスコアは増えない', () => {
            const puzzle = new KanjiPuzzle(container);
            puzzle.currentProblem = {
                type: 'reading',
                display: '山',
                answer: 'やま',
                choices: ['やま', 'かわ', 'た', 'そら'],
            };

            const btn = document.createElement('button');

            puzzle.checkAnswer('かわ', btn);

            expect(puzzle.score).toBe(0);
            expect(btn.classList.contains('incorrect')).toBe(true);
            expect(puzzle.feedbackArea.textContent).toContain('ざんねん');
            puzzle.destroy();
        });
    });

    describe('advanceGrade', () => {
        test('5問正解で学年が進む', () => {
            const puzzle = new KanjiPuzzle(container, { ageGroup: '7-8' });

            expect(puzzle.currentGrade).toBe(1);

            puzzle.correctInLevel = 5;
            puzzle.advanceGrade();

            expect(puzzle.currentGrade).toBe(2);
            expect(puzzle.correctInLevel).toBe(0);
            puzzle.destroy();
        });

        test('最大学年を超えない', () => {
            const puzzle = new KanjiPuzzle(container, { ageGroup: '7-8' });
            puzzle.currentGrade = 2;
            puzzle.correctInLevel = 5;

            puzzle.advanceGrade();

            expect(puzzle.currentGrade).toBe(2); // 7-8歳の上限
            puzzle.destroy();
        });
    });

    describe('getProgress', () => {
        test('進捗情報が正しく返される', () => {
            const puzzle = new KanjiPuzzle(container);
            puzzle.score = 3;
            puzzle.totalQuestions = 5;

            const progress = puzzle.getProgress();

            expect(progress.score).toBe(3);
            expect(progress.totalQuestions).toBe(5);
            expect(progress.currentGrade).toBe(1);
            expect(progress.isGameActive).toBe(true);
            puzzle.destroy();
        });
    });

    describe('destroy', () => {
        test('ゲームが停止しコンテナがクリアされる', () => {
            const puzzle = new KanjiPuzzle(container);

            puzzle.destroy();

            expect(puzzle.isGameActive).toBe(false);
            expect(container.querySelector('.kanji-puzzle-header')).toBeNull();
        });
    });
});

describe('KanjiPuzzle: 学習きろく', () => {
    let container;
    let progress;
    let puzzle;

    const answer = (isCorrect) => {
        const { answer: correctAnswer } = puzzle.currentProblem;
        const selected = isCorrect ? correctAnswer : `${correctAnswer}-x`;
        puzzle.checkAnswer(selected, document.createElement('button'));
        // 正解なら自動で、まちがいなら「つぎへ」で次の問題へ
        vi.advanceTimersByTime(2000);
        if (!isCorrect) puzzle.nextButton.click();
    };

    beforeEach(() => {
        vi.useFakeTimers();
        localStorage.clear();
        progress = new GameProgress();
        globalThis.gameProgress = progress;
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(() => {
        puzzle.destroy();
        // 前のテストのセッションが pagehide で別テストの記録に混ざらないよう、先に吐き出す
        window.dispatchEvent(new Event('pagehide'));
        vi.clearAllTimers();
        vi.useRealTimers();
        delete globalThis.gameProgress;
        document.body.removeChild(container);
    });

    test('5 問ごとに正答数・回答数が 1 セッションとして保存される', () => {
        puzzle = new KanjiPuzzle(container);
        [true, true, false, true].forEach(answer);
        expect(progress.getStats('kanji-puzzle')).toBeNull();

        answer(true);
        expect(progress.getStats('kanji-puzzle')).toMatchObject({ plays: 1, correct: 4, total: 5 });
    });

    test('フィードバック表示中の連打は 1 回しか記録されない', () => {
        puzzle = new KanjiPuzzle(container);
        const { answer: correctAnswer } = puzzle.currentProblem;
        puzzle.checkAnswer(correctAnswer, document.createElement('button'));
        puzzle.checkAnswer(correctAnswer, document.createElement('button'));
        puzzle.checkAnswer(correctAnswer, document.createElement('button'));
        puzzle.destroy();
        expect(progress.getStats('kanji-puzzle')).toMatchObject({ plays: 1, correct: 1, total: 1 });
        expect(puzzle.getProgress().totalQuestions).toBe(1);
    });

    test('destroy すると pagehide / visibilitychange のリスナーも解除される', () => {
        puzzle = new KanjiPuzzle(container);
        const removeWindow = vi.spyOn(window, 'removeEventListener');
        puzzle.destroy();
        expect(removeWindow).toHaveBeenCalledWith('pagehide', expect.any(Function));
        removeWindow.mockRestore();
    });

    test('destroy すると、たまっている回答が保存される', () => {
        puzzle = new KanjiPuzzle(container);
        answer(true);
        answer(false);
        puzzle.destroy();
        expect(progress.getStats('kanji-puzzle')).toMatchObject({ plays: 1, correct: 1, total: 2 });
    });

    test('gameProgress が読み込まれていないページでもゲームは動く', () => {
        delete globalThis.gameProgress;
        puzzle = new KanjiPuzzle(container);
        expect(() => answer(true)).not.toThrow();
        expect(puzzle.score).toBe(1);
    });
});
