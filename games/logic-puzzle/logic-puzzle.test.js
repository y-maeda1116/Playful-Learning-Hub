const { initLogicPuzzle, createLogicRound } = require('./logic-puzzle.js');

const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const repeat = (level, check) => {
    for (let n = 0; n < 300; n++) check(createLogicRound(level));
};

describe('createLogicRound: ヒントだけから、答えが 1 つに決まる', () => {
    test.each([1, 2, 3, 4])('レベル %i: 選択肢は 3 つで重複せず、答えを含む', (level) => {
        repeat(level, ({ choices, answer }) => {
            expect(new Set(choices.map(c => c[0])).size).toBe(3);
            expect(choices.filter(c => c[0] === answer[0])).toHaveLength(1);
        });
    });

    test('レベル 1: ヒントを満たす順番は 1 通りで、その順位が答え', () => {
        repeat(1, ({ clues, question, choices, answer }) => {
            const names = choices.map(c => c[1]);
            const pairs = clues.map(text => {
                const [, a, b, word] = text.match(/^(.+)は (.+)より (さきに|あとに|おもい|かるい)/);
                return ['さきに', 'おもい'].includes(word) ? [a, b] : [b, a];
            });
            const fits = ORDERS.map(o => o.map(i => names[i]))
                .filter(o => pairs.every(([front, back]) => o.indexOf(front) < o.indexOf(back)));
            expect(fits).toHaveLength(1);
            let rank = 0;
            if (question.includes('2ばん')) rank = 1;
            else if (question.includes('3ばん') || question.includes('かるい')) rank = 2;
            expect(fits[0][rank]).toBe(answer[1]);
        });
    });

    test('レベル 2: ヒントを満たす組み合わせは 1 通り', () => {
        repeat(2, ({ clues, question, choices, answer }) => {
            const items = choices.map(c => c[1]);
            const nots = clues.map(text => text.match(/^(.+)の ものは、(.+)じゃないよ/).slice(1));
            const target = question.match(/^(.+)の ものは/)[1];
            const animals = [...new Set([target, ...nots.map(n => n[0])])];
            // ヒントに出てこない動物がいてもよいように、3 びきにそろえる
            while (animals.length < 3) animals.push(`ほか${animals.length}`);
            const fits = ORDERS.filter(o => nots.every(([a, i]) => items[o[animals.indexOf(a)]] !== i));
            expect(fits).toHaveLength(1);
            expect(items[fits[0][0]]).toBe(answer[1]);
        });
    });

    test('レベル 3: 本当のことを言うのが 1 ぴきだけになる犯人は、1 ぴきだけ', () => {
        repeat(3, ({ clues, answer }) => {
            const said = clues.map(text => text.match(/^\S+ (.+)「(.+)」$/).slice(1));
            const names = said.map(s => s[0]);
            const isTrue = ([speaker, words], culprit) => {
                if (words === 'わたしじゃないよ') return speaker !== culprit;
                if (words.endsWith('が たべたよ')) return words === `${culprit}が たべたよ`;
                return words !== `${culprit}じゃないよ`;
            };
            const culprits = names.filter(c => said.filter(s => isTrue(s, c)).length === 1);
            expect(culprits).toEqual([answer[1]]);
        });
    });

    test('レベル 4: 計算した答えと合う', () => {
        repeat(4, ({ clues, answer }) => {
            const numbers = clues.map(text => Number(text.match(/(\d+)(?:こは|$)/)[1]));
            const expected = clues[0].includes('おなじ')
                ? `${numbers[0] * numbers[1]}こ`
                : String(numbers[1] - numbers[0] / 2);
            expect(answer[0]).toBe(expected);
        });
    });
});

describe('initLogicPuzzle', () => {
    let container;
    const answers = [];
    const choices = () => [...container.querySelectorAll('.logic-choice')];
    const text = selector => container.querySelector(selector).textContent;
    /** 正解するまで順に押す。押した回数を返す */
    const solve = () => {
        let count = 0;
        for (const button of choices()) {
            count++;
            button.click();
            if (text('.logic-result').startsWith('せいかい')) break;
        }
        return count;
    };

    beforeEach(() => {
        answers.length = 0;
        window.gameProgress = { createSession: () => ({ answer: a => answers.push(a) }) };
        window.speakJapanese = vi.fn();
        document.body.innerHTML = '<div id="logic-puzzle" data-start-level="2"></div>';
        container = document.getElementById('logic-puzzle');
        initLogicPuzzle();
    });

    afterEach(() => {
        delete window.gameProgress;
        delete window.speakJapanese;
    });

    test('data-start-level のレベルから始まり、ボタンで変えられる', () => {
        expect(container.querySelector('[data-level="2"]').getAttribute('aria-pressed')).toBe('true');
        container.querySelector('[data-level="3"]').click();
        expect(text('.logic-question')).toContain('ケーキ');
    });

    test('まちがえても考え直せる。記録は最初の回答だけ。正解すると理由と「つぎへ」が出る', () => {
        for (let i = 0; i < 20; i++) {
            const count = solve();
            expect(answers).toHaveLength(i + 1);
            expect(answers[i]).toBe(count === 1);
            expect(container.querySelector('.logic-next').hidden).toBe(false);
            choices().forEach(b => b.click());
            expect(answers).toHaveLength(i + 1);
            container.querySelector('.logic-next').click();
            expect(text('.logic-result')).toBe('');
        }
    });

    test('読み上げは、絵文字を名前にして読む', () => {
        container.querySelector('[data-level="4"]').click();
        container.querySelector('.logic-speak').click();
        expect(window.speakJapanese.mock.calls[0][0]).not.toMatch(/\p{Extended_Pictographic}/u);
    });
});
