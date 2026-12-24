/**
 * 文字ごとの、例のことばと絵
 * Example word and picture for each letter, so a child can answer by sound
 *
 * - ことばの中に、その文字はちょうど 1 回だけ出る（1 文字を隠して問題にするため）
 * - カタカナは、同じことばをカタカナにして使う
 */
const EXAMPLE_WORDS = new Map(Object.entries({
    あ: ['あり', '🐜'], い: ['いぬ', '🐶'], う: ['うさぎ', '🐰'], え: ['えび', '🦐'], お: ['おにぎり', '🍙'],
    か: ['かさ', '☂️'], き: ['きりん', '🦒'], く: ['くるま', '🚗'], け: ['けむし', '🐛'], こ: ['こおり', '🧊'],
    さ: ['さる', '🐵'], し: ['しか', '🦌'], す: ['すいか', '🍉'], せ: ['せっけん', '🧼'], そ: ['そり', '🛷'],
    た: ['たこ', '🐙'], ち: ['ちきゅう', '🌏'], つ: ['つき', '🌙'], て: ['てぶくろ', '🧤'], と: ['とけい', '⏰'],
    な: ['なす', '🍆'], に: ['にわとり', '🐔'], ぬ: ['ぬいぐるみ', '🧸'], ね: ['ねこ', '🐱'], の: ['のこぎり', '🪚'],
    は: ['はさみ', '✂️'], ひ: ['ひこうき', '✈️'], ふ: ['ふね', '🚢'], へ: ['へび', '🐍'], ほ: ['ほし', '⭐'],
    ま: ['まる', '⭕'], み: ['みかん', '🍊'], む: ['むし', '🐞'], め: ['めがね', '👓'], も: ['もみじ', '🍁'],
    や: ['やま', '⛰️'], ゆ: ['ゆきだるま', '⛄'], よ: ['よる', '🌃'],
    ら: ['らくだ', '🐫'], り: ['りんご', '🍎'], る: ['かえる', '🐸'], れ: ['れもん', '🍋'], ろ: ['ろうそく', '🕯️'],
    わ: ['わに', '🐊'], を: ['ほんを よむ', '📖'], ん: ['ぱん', '🍞'],
}));

/** 見た目が似ていて、まちがえやすい文字の組 */
const LOOK_ALIKE_LETTERS = [
    'あお', 'いり', 'きさ', 'さち', 'くへ', 'けは', 'はほ', 'こに', 'たに', 'ぬめ', 'ねれわ', 'まも', 'るろ', 'つう',
    'シツ', 'ソン', 'クワ', 'ウワ', 'コユ', 'スヌ', 'チテ', 'ナメ', 'マム', 'アマ', 'ラヲ',
];

const KANA_OFFSET = 0x60;
const hiraganaToKatakana = text => text.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + KANA_OFFSET));
const katakanaToHiragana = text => text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - KANA_OFFSET));

/**
 * @param {string} letter ひらがな、またはカタカナ 1 文字
 * @returns {{word: string, emoji: string, masked: string, speech: string}|null}
 */
function getExampleWord(letter) {
    const entry = EXAMPLE_WORDS.get(katakanaToHiragana(letter));
    if (!entry) return null;
    const isKatakana = katakanaToHiragana(letter) !== letter;
    const word = isKatakana ? hiraganaToKatakana(entry[0]) : entry[0];
    // 1 文字の「は」「へ」は「ワ」「エ」と読まれることがあるので、読み上げではカタカナにする
    const sound = hiraganaToKatakana(letter);
    return {
        word,
        emoji: entry[1],
        masked: word.replace(letter, '○'),
        speech: `${sound}。${entry[0]}の、${sound}。`,
    };
}

/** letter と見た目が似ている文字の一覧 */
function getLookAlikes(letter) {
    return LOOK_ALIKE_LETTERS.filter(group => group.includes(letter))
        .flatMap(group => [...group]).filter(other => other !== letter);
}

if (typeof window !== 'undefined') {
    window.getExampleWord = getExampleWord;
    window.getLookAlikes = getLookAlikes;
}

if (typeof module !== 'undefined') {
    module.exports = { getExampleWord, getLookAlikes };
}
