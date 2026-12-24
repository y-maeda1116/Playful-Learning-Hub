const { speakJapanese } = require('./speech.js');

describe('speakJapanese', () => {
    afterEach(() => {
        delete window.speechSynthesis;
        delete window.SpeechSynthesisUtterance;
    });

    test('読み上げが使えない環境では false を返す', () => {
        expect(speakJapanese('いぬ')).toBe(false);
    });

    test('前の読み上げを止めてから、日本語で読み上げる', () => {
        const calls = [];
        window.SpeechSynthesisUtterance = function (text) { this.text = text; };
        window.speechSynthesis = {
            cancel: () => calls.push('cancel'),
            speak: (u) => calls.push(`${u.lang}:${u.text}`),
        };
        expect(speakJapanese('いぬ')).toBe(true);
        expect(calls).toEqual(['cancel', 'ja-JP:いぬ']);
        speakJapanese('dog', { lang: 'en-US' });
        expect(calls.at(-1)).toBe('en-US:dog');
    });

    test('読み上げに失敗しても例外を投げない', () => {
        window.SpeechSynthesisUtterance = function () { throw new Error('failed'); };
        window.speechSynthesis = { cancel() {}, speak() {} };
        expect(speakJapanese('いぬ')).toBe(false);
    });
});
