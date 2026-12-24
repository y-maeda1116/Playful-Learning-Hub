import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
const { initQuizGame, QUIZ_ANIMALS } = require('./quiz.js');

const html = fs.readFileSync(path.resolve(__dirname, '../../ages-1-2.html'), 'utf8');

describe('どうぶつのなきごえクイズ', () => {
  const choices = () => [...document.querySelectorAll('#animal-choices .animal-choice')];
  const message = () => document.getElementById('result-message').textContent;
  /** 画面に出ている鳴き声から正解を割り出す */
  const correctName = () => {
    const cry = document.getElementById('cry-text').textContent.slice(1, -1);
    return QUIZ_ANIMALS.find(a => a.cry === cry).name;
  };
  const clickCorrect = () => choices().find(c => c.dataset.name === correctName()).click();
  const clickWrong = () => choices().find(c => c.dataset.name !== correctName()).click();

  beforeEach(() => {
    vi.useFakeTimers();
    window.speakJapanese = vi.fn();
    document.body.innerHTML = html;
    initQuizGame();
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.speakJapanese;
  });

  test('動物の名前と鳴き声は重複しない（答えが 1 つに決まる）', () => {
    expect(QUIZ_ANIMALS.length).toBeGreaterThanOrEqual(16);
    for (const key of ['name', 'emoji', 'cry']) {
      expect(new Set(QUIZ_ANIMALS.map(a => a[key])).size).toBe(QUIZ_ANIMALS.length);
    }
  });

  test('はじめは 2 択で、正解がかならず入っている', () => {
    expect(choices()).toHaveLength(2);
    expect(choices().map(c => c.dataset.name)).toContain(correctName());
  });

  test('音のボタンで鳴き声を読み上げる', () => {
    const cry = document.getElementById('cry-text').textContent.slice(1, -1);
    document.getElementById('play-sound-button').click();
    expect(window.speakJapanese).toHaveBeenCalledWith(expect.stringContaining(cry));
  });

  test('まちがえると、その動物の鳴き声を教えてもう一度選べる', () => {
    clickWrong();
    expect(message()).toContain('もういっかい！');
    clickCorrect();
    expect(message()).toContain('せいかい！');
  });

  test('正解すると次の問題に進み、同じ動物は続けて出ない', () => {
    for (let i = 0; i < 20; i++) {
      const before = correctName();
      clickCorrect();
      vi.advanceTimersByTime(3500);
      expect(message()).toBe('');
      expect(correctName()).not.toBe(before);
    }
  });

  test('1 回で正解し続けると 4 択まで増える', () => {
    const counts = [];
    for (let i = 0; i < 12; i++) {
      counts.push(choices().length);
      clickCorrect();
      vi.advanceTimersByTime(3500);
    }
    expect(counts).toEqual([2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4]);
  });

  test('まちがえながらの正解では増えない', () => {
    for (let i = 0; i < 6; i++) {
      clickWrong();
      clickCorrect();
      vi.advanceTimersByTime(3500);
    }
    expect(choices()).toHaveLength(2);
  });

  test('正解の連打で次の問題が二重に始まらない', () => {
    clickCorrect();
    clickCorrect();
    vi.advanceTimersByTime(3500);
    const next = correctName();
    vi.advanceTimersByTime(10000);
    expect(correctName()).toBe(next);
  });

  test('ほかのゲームに切り替えたあとは読み上げない', () => {
    clickCorrect();
    window.speakJapanese.mockClear();
    document.getElementById('quiz-game-section').classList.remove('active');
    vi.advanceTimersByTime(3500);
    expect(window.speakJapanese).not.toHaveBeenCalled();
  });
});
