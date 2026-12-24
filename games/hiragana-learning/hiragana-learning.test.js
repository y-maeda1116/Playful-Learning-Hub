/**
 * ひらがな・カタカナ学習ゲームのテスト
 * Tests for Hiragana and Katakana Learning Game
 */

const { HiraganaLearningGame } = require('./hiragana-learning.js');

describe('HiraganaLearningGame', () => {
    let mockContainer;

    beforeEach(() => {
        // jsdomのリアルDOM要素をコンテナとして使用
        mockContainer = document.createElement('div');
        document.body.appendChild(mockContainer);

        // グローバル関数として文字データを設定
        // （hiragana-learning.js は getCharacterSetForAge をグローバル関数として優先的に探す）
        const charData = require('../../shared/character-data/character-data.js');
        global.getCharacterSetForAge = charData.getCharacterSetForAge;
        global.basicHiraganaData = charData.basicHiraganaData;
        global.fullHiraganaData = charData.fullHiraganaData;
        global.katakanaData = charData.katakanaData;
    });

    afterEach(() => {
        if (mockContainer && mockContainer.parentNode) {
            mockContainer.parentNode.removeChild(mockContainer);
        }
    });

    describe('初期化', () => {
        test('3-4歳向けゲームが正しく初期化される', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);

            expect(game.ageGroup).toBe('3-4');
            expect(game.mode).toBe('hiragana');
            expect(game.difficultySettings.choiceCount).toBe(3);
            expect(game.characters.length).toBeGreaterThan(0);
            expect(game.isGameActive).toBe(true);
        });

        test('5-6歳向けゲームが正しく初期化される', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer);

            expect(game.ageGroup).toBe('5-6');
            expect(game.difficultySettings.choiceCount).toBe(4);
            expect(game.characters.length).toBeGreaterThan(0);
        });
    });

    describe('難易度設定', () => {
        test('年齢別難易度設定が正しく取得される', () => {
            const game34 = new HiraganaLearningGame('3-4', mockContainer);
            const game56 = new HiraganaLearningGame('5-6', mockContainer);

            expect(game34.difficultySettings.choiceCount).toBe(3);
            expect(game34.difficultySettings.characterRange).toBe('basic');
            expect(game34.difficultySettings.maxDifficulty).toBe(1);

            expect(game56.difficultySettings.choiceCount).toBe(4);
            expect(game56.difficultySettings.characterRange).toBe('full');
            expect(game56.difficultySettings.maxDifficulty).toBe(3);
        });
    });

    describe('文字セット取得', () => {
        test.each([
            ['basic', 'あ', 'は', 25],
            ['rest', 'は', 'あ', 21],
            ['all', 'は', 'ア', 46],
        ])('3-4歳向けの範囲 %s: 「%s」が出て「%s」は出ない', (range, included, excluded, count) => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            game.setLetterRange(range);
            const ids = game.characters.map(c => c.id);
            expect(ids).toHaveLength(count);
            expect(ids).toContain(included);
            expect(ids).not.toContain(excluded);
            const choices = game.generateChoices(game.characters[0]);
            expect(new Set(choices.map(c => c.id)).size).toBe(3);
        });

        test('3-4歳向けは基本ひらがなのみ取得される', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);

            expect(game.characters.every(char => char.type === 'hiragana')).toBe(true);
            expect(game.characters.every(char => char.difficulty <= 1)).toBe(true);
        });

        test('5-6歳向けひらがなモードで全ひらがなが取得される', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer, { mode: 'hiragana' });

            expect(game.characters.every(char => char.type === 'hiragana')).toBe(true);
            expect(game.characters.length).toBeGreaterThan(25);
        });

        test('5-6歳向けカタカナモードでカタカナが取得される', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer, { mode: 'katakana' });

            expect(game.characters.every(char => char.type === 'katakana')).toBe(true);
        });
    });

    describe('選択肢生成', () => {
        test('3-4歳向けで3つの選択肢が生成される', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            const targetChar = game.characters[0];
            const choices = game.generateChoices(targetChar);

            expect(choices.length).toBe(3);
            expect(choices.includes(targetChar)).toBe(true);
        });

        test('5-6歳向けで4つの選択肢が生成される', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer);
            const targetChar = game.characters[0];
            const choices = game.generateChoices(targetChar);

            expect(choices.length).toBe(4);
            expect(choices.includes(targetChar)).toBe(true);
        });

        test('選択肢は同じタイプの文字から生成される', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer, { mode: 'mixed' });
            const hiraganaChar = game.characters.find(char => char.type === 'hiragana');
            const choices = game.generateChoices(hiraganaChar);

            expect(choices.every(char => char.type === 'hiragana')).toBe(true);
        });
    });

    describe('回答判定', () => {
        test('正解の判定が正しく行われる', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            game.currentCharacter = game.characters[0];

            game.handleAnswer(game.currentCharacter);
            expect(game.score).toBe(1);
        });

        test('不正解の判定が正しく行われる', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            game.currentCharacter = game.characters[0];
            const wrongChar = game.characters[1];

            game.handleAnswer(wrongChar);
            expect(game.score).toBe(0);
        });
    });

    describe('励ましメッセージ', () => {
        test('年齢に応じた励ましメッセージが取得される', () => {
            const game34 = new HiraganaLearningGame('3-4', mockContainer);
            const game56 = new HiraganaLearningGame('5-6', mockContainer);

            const message34 = game34.getEncouragementMessages(true);
            const message56 = game56.getEncouragementMessages(true);

            expect(message34.message).toBeDefined();
            expect(message34.icon).toBeDefined();
            expect(message56.message).toBeDefined();
            expect(message56.icon).toBeDefined();
        });
    });

    describe('進捗情報', () => {
        test('進捗情報が正しく取得される', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            game.score = 5;
            game.totalQuestions = 10;

            const progress = game.getProgress();

            expect(progress.score).toBe(5);
            expect(progress.totalQuestions).toBe(10);
            expect(progress.accuracy).toBe(50);
            expect(progress.mode).toBe('hiragana');
            expect(progress.ageGroup).toBe('3-4');
        });
    });

    describe('モード切り替え', () => {
        test('モードが正しく切り替わる', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer);

            game.switchMode('katakana');
            expect(game.mode).toBe('katakana');
            expect(game.characters.every(char => char.type === 'katakana')).toBe(true);
        });
    });

    describe('文字習得スタンプ', () => {
        // ProgressTracker と BadgeSystem の最小限のモック（awardStamp は progress.stamps に記録する）
        const setup = (progress) => {
            const progressTracker = {
                loadProgress: () => progress,
                saveProgressData: () => {},
            };
            const badgeSystem = {
                awardStamp: vi.fn((id, context) => {
                    progress.stamps = progress.stamps || [];
                    progress.stamps.push({ id, context });
                }),
            };
            const game = new HiraganaLearningGame('3-4', mockContainer, { progressTracker });
            game.badgeSystem = badgeSystem;
            return { game, badgeSystem };
        };
        const todayStats = (type = 'hiragana') => ({ type, masteryLevel: 90, lastAttemptDate: new Date().toISOString() });

        test('同じ日にセッションを何度終えても、同じ文字には 1 回だけ付く', () => {
            const progress = { masteredCharacters: ['あ'], characterStats: { 'あ': todayStats() }, stamps: [] };
            const { game, badgeSystem } = setup(progress);

            game.checkNewCharacterMastery();
            game.checkNewCharacterMastery();
            game.checkNewCharacterMastery();

            expect(badgeSystem.awardStamp).toHaveBeenCalledTimes(1);
            expect(badgeSystem.awardStamp).toHaveBeenCalledWith('character-mastered', expect.objectContaining({ character: 'あ' }));
        });

        test('前にスタンプを付けた文字は、今日また答えても付かない。新しく習得した文字には付く', () => {
            const progress = {
                masteredCharacters: ['あ', 'い'],
                characterStats: { 'あ': todayStats(), 'い': todayStats() },
                stamps: [{ id: 'character-mastered', context: { character: 'あ', mode: 'hiragana' } }],
            };
            const { game, badgeSystem } = setup(progress);

            game.checkNewCharacterMastery();

            expect(badgeSystem.awardStamp).toHaveBeenCalledTimes(1);
            expect(badgeSystem.awardStamp).toHaveBeenCalledWith('character-mastered', expect.objectContaining({ character: 'い' }));
        });
    });

    describe('学習の記録', () => {
        const { ProgressTracker } = require('../../shared/progress-tracker/progress-tracker.js');
        const { ProgressIntegration } = require('../../shared/progress-integration/progress-integration.js');

        let integration;

        beforeEach(() => localStorage.clear());
        // window のリスナーは残るので、次のテストにセッションを持ち越さない
        afterEach(() => integration.finishSession());

        const setup = () => {
            integration = new ProgressIntegration();
            integration.progressTracker = new ProgressTracker();
            integration.isInitialized = true;
            const game = new HiraganaLearningGame('3-4', mockContainer);
            integration.connectGameToProgress(game);
            const answer = (correct) => {
                game.startNewRound();
                game.handleAnswer(game.choices.find(c => (c.id === game.currentCharacter.id) === correct));
                return game.currentCharacter.id;
            };
            return { game, tracker: integration.progressTracker, answer };
        };

        test('答えた文字と正誤が、文字ごとに残る', () => {
            const { tracker, answer } = setup();
            const char = answer(false);
            const stats = tracker.getCharacterMastery(char);
            expect(stats).toMatchObject({ character: char, type: 'hiragana', totalAttempts: 1, correctAttempts: 0 });
            expect(Number.isFinite(stats.averageResponseTime)).toBe(true);
        });

        test('ページを離れるとセッションが保存され、そのあとの回答は次のセッションになる', () => {
            const { tracker, answer } = setup();
            answer(true);
            window.dispatchEvent(new Event('pagehide'));
            window.dispatchEvent(new Event('pagehide'));
            expect(tracker.loadProgress().sessions).toHaveLength(1);
            answer(true);
            window.dispatchEvent(new Event('pagehide'));
            const { sessions } = tracker.loadProgress();
            expect(sessions.map(s => s.totalQuestions)).toEqual([1, 1]);
            expect(sessions[1].mode).toBe('hiragana');
        });

        test('1 問も答えずに離れたら、空の記録を残さない', () => {
            const { game, tracker } = setup();
            game.destroy();
            expect(tracker.loadProgress().sessions).toHaveLength(0);
        });
    });

    describe('聞いて文字を選ぶ', () => {
        beforeEach(() => {
            const words = require('../../shared/character-data/example-words.js');
            window.getExampleWord = words.getExampleWord;
            window.getLookAlikes = words.getLookAlikes;
            window.speakJapanese = vi.fn();
        });
        afterEach(() => {
            delete window.getExampleWord;
            delete window.getLookAlikes;
            delete window.speakJapanese;
        });

        test('答えの文字は画面に出さず、ことばを読み上げる。選択肢はひらがな', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer);
            for (let i = 0; i < 30; i++) {
                game.startNewRound();
                const { id } = game.currentCharacter;
                expect(mockContainer.querySelector('.question-section').textContent).not.toContain(`「${id}」`);
                expect(mockContainer.querySelector('.example-word').textContent).not.toContain(id);
                expect(window.speakJapanese).toHaveBeenLastCalledWith(window.getExampleWord(id).speech);
                const labels = [...mockContainer.querySelectorAll('.choice-button')].map(b => b.textContent);
                expect(labels).toContain(id);
                expect(labels.every(l => /^[ぁ-ん]$/.test(l))).toBe(true);
            }
        });

        test('5-6歳では、似ている文字が選択肢に入る', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer);
            const target = game.characters.find(c => c.id === 'ぬ');
            expect(game.generateChoices(target).map(c => c.id)).toContain('め');
        });

        test('同じ音の「お」と「を」は、いっしょに出ない', () => {
            const game = new HiraganaLearningGame('5-6', mockContainer);
            const target = game.characters.find(c => c.id === 'を');
            for (let i = 0; i < 100; i++) {
                expect(game.generateChoices(target).map(c => c.id)).not.toContain('お');
            }
        });

        test('重点練習で 1 文字だけでも、選択肢が足りる', () => {
            const game = new HiraganaLearningGame('3-4', mockContainer, {
                focusedPractice: true, focusedCharacters: [{ character: 'あ', romaji: 'a' }],
            });
            game.startNewRound();
            expect(game.choices).toHaveLength(3);
        });
    });
});
