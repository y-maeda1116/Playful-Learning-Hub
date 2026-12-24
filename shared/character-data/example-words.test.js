const { getExampleWord, getLookAlikes } = require('./example-words.js');
const { fullHiraganaData, katakanaData } = require('./character-data.js');

describe('例のことば', () => {
    test('出題するすべての文字にあり、文字はことばの中に 1 回だけ出る', () => {
        for (const { id } of [...fullHiraganaData, ...katakanaData]) {
            const example = getExampleWord(id);
            expect(example, id).not.toBeNull();
            expect(example.word.split(id), id).toHaveLength(2);
            expect(example.masked, id).not.toContain(id);
            expect(example.masked, id).toContain('○');
            expect(example.emoji, id).toBeTruthy();
        }
    });

    test('カタカナの文字には、カタカナのことばを返す', () => {
        expect(getExampleWord('ア')).toEqual({ word: 'アリ', emoji: '🐜', masked: '○リ', speech: 'ア。ありの、ア。' });
    });

    test('知らない文字は null', () => {
        expect(getExampleWord('漢')).toBeNull();
    });

    test('似ている文字は、同じ種類の文字だけを返す', () => {
        expect(getLookAlikes('ぬ')).toEqual(['め']);
        expect(getLookAlikes('シ')).toEqual(['ツ']);
        expect(getLookAlikes('の')).toEqual([]);
    });
});
