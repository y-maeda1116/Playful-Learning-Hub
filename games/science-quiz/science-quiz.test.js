const { initScienceQuiz, SCIENCE_TOPICS } = require('./science-quiz.js');

describe('SCIENCE_TOPICS', () => {
    test('どのテーマにも 12 問あり、選択肢は 4 つで重複せず、理由がある', () => {
        const questions = SCIENCE_TOPICS.flatMap(t => t.questions);
        SCIENCE_TOPICS.forEach(t => expect(t.questions).toHaveLength(12));
        expect(new Set(questions.map(q => q.question)).size).toBe(questions.length);
        questions.forEach(q => {
            expect(new Set([q.answer, ...q.wrongs]).size, q.question).toBe(4);
            expect(q.why.length).toBeGreaterThan(5);
        });
    });

    test('漢字を使わない（ひらがなが読めれば遊べる）', () => {
        SCIENCE_TOPICS.flatMap(t => t.questions).forEach(q => {
            expect([q.question, q.answer, ...q.wrongs, q.why].join('')).not.toMatch(/\p{Script=Han}/u);
        });
    });
});

describe('initScienceQuiz', () => {
    let container;
    const answers = [];
    const text = selector => container.querySelector(selector).textContent;
    const current = () => SCIENCE_TOPICS.flatMap(t => t.questions).find(q => q.question === text('.science-question'));
    const choose = (isCorrect) => {
        const { answer } = current();
        [...container.querySelectorAll('.science-choice')]
            .find(b => (b.textContent === answer) === isCorrect).click();
    };
    const next = () => container.querySelector('.science-next').click();

    beforeEach(() => {
        answers.length = 0;
        window.gameProgress = { createSession: () => ({ answer: a => answers.push(a) }) };
        document.body.innerHTML = '<div id="science-quiz"></div>';
        container = document.getElementById('science-quiz');
        initScienceQuiz();
    });

    afterEach(() => {
        delete window.gameProgress;
        delete window.createReviewQueue;
    });

    test('答えると理由と「つぎへ」が出る。2 回目からの回答は記録しない', () => {
        expect(container.querySelector('.science-next').hidden).toBe(true);
        const { answer, why } = current();
        choose(false);
        choose(true);
        expect(answers).toEqual([false]);
        expect(text('.science-feedback')).toContain(answer);
        expect(text('.science-feedback')).toContain(why);
        expect(text('.science-choice.correct')).toBe(answer);
        next();
        expect(text('.science-feedback')).toBe('');
    });

    test('12 問を 1 回ずつ出してから、くりかえす', () => {
        const seen = [];
        for (let i = 0; i < 12; i++) {
            seen.push(text('.science-question'));
            choose(true);
            next();
        }
        expect(new Set(seen).size).toBe(12);
        expect(text('.science-question')).not.toBe(seen[11]);
    });

    test('テーマを選ぶと、そのテーマの問題になる', () => {
        container.querySelector('[data-topic="space"]').click();
        const space = SCIENCE_TOPICS.find(t => t.id === 'space');
        expect(space.questions).toContain(current());
        expect(container.querySelector('[data-topic="space"]').getAttribute('aria-pressed')).toBe('true');
    });

    test('まちがえた問題を、あとでもう一度出す', () => {
        localStorage.clear();
        require('../../shared/review-queue/review-queue.js');
        initScienceQuiz();
        const missed = text('.science-question');
        choose(false);
        next();
        const shown = [];
        for (let i = 0; i < 3; i++) {
            shown.push(text('.science-question'));
            choose(true);
            next();
        }
        expect(shown).toContain(missed);
    });
});
