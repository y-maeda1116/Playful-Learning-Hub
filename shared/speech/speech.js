/**
 * にほんごの読み上げ
 * Japanese text-to-speech for children who cannot read yet
 *
 * 端末に入っている音声（Web Speech API）を使うので、音声ファイルは要らない。
 * 使えない環境では何もせず false を返す。
 */
function speakJapanese(text, options = {}) {
    if (typeof window === 'undefined' || !window.speechSynthesis ||
        typeof window.SpeechSynthesisUtterance !== 'function') {
        return false;
    }
    try {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = options.lang || 'ja-JP';
        utterance.rate = options.rate || 0.9;
        utterance.pitch = options.pitch || 1.2;
        // 前の読み上げが残っていると重なって待たされるので止める
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
        return true;
    } catch {
        return false;
    }
}

if (typeof window !== 'undefined') {
    window.speakJapanese = speakJapanese;
}

if (typeof module !== 'undefined') {
    module.exports = { speakJapanese };
}
