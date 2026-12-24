import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
const {
  initClassificationGame,
  CLASSIFICATION_CATEGORIES,
  CLASSIFICATION_RIDDLES,
} = require('./classification-game.js');

const html = fs.readFileSync(path.resolve(__dirname, '../../ages-3-4.html'), 'utf8');

describe('なかまさがしゲーム', () => {
  const choices = () => [...document.querySelectorAll('#item-choices .item-choice')];
  const question = () => document.getElementById('game-question').textContent;
  const result = () => document.getElementById('game-result').textContent;
  const setLevel = n => document.querySelector(`.level-btn[data-level="${n}"]`).click();
  const click = correct => choices().find(c => c.dataset.correct === String(correct)).click();
  const categoryOf = emoji => Object.keys(CLASSIFICATION_CATEGORIES)
    .find(k => CLASSIFICATION_CATEGORIES[k].items.some(([e]) => e === emoji));

  beforeEach(() => {
    vi.useFakeTimers();
    window.speakJapanese = vi.fn();
    document.body.innerHTML = html;
    initClassificationGame();
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.speakJapanese;
  });

  test('同じ絵が 2 つの仲間に入っていない（答えが 1 つに決まる）', () => {
    const emojis = Object.values(CLASSIFICATION_CATEGORIES).flatMap(c => c.items.map(([e]) => e));
    expect(new Set(emojis).size).toBe(emojis.length);
    for (const r of CLASSIFICATION_RIDDLES) {
      const all = [...r.yes, ...r.no].map(([e]) => e);
      expect(new Set(all).size).toBe(all.length);
      expect(r.no.length).toBeGreaterThanOrEqual(3);
    }
  });

  test.each([1, 2, 3])('レベル %i: いつも 4 択で正解は 1 つ、同じ絵は並ばない', level => {
    setLevel(level);
    for (let i = 0; i < 50; i++) {
      expect(choices()).toHaveLength(4);
      expect(choices().filter(c => c.dataset.correct === 'true')).toHaveLength(1);
      expect(new Set(choices().map(c => c.textContent)).size).toBe(4);
      click(true);
      vi.advanceTimersByTime(3500);
    }
  });

  test('レベル 1: 正解の絵は、問題の仲間に入っている', () => {
    expect(question()).toContain('はどれかな？');
    const correct = choices().find(c => c.dataset.correct === 'true');
    expect(question()).toContain(CLASSIFICATION_CATEGORIES[categoryOf(correct.textContent)].label);
  });

  test('レベル 2: 3 つは同じ仲間で、正解だけが違う', () => {
    setLevel(2);
    const same = choices().filter(c => c.dataset.correct === 'false').map(c => categoryOf(c.textContent));
    const odd = categoryOf(choices().find(c => c.dataset.correct === 'true').textContent);
    expect(new Set(same).size).toBe(1);
    expect(same).not.toContain(odd);
  });

  test('まちがえても、もう一度選べる', () => {
    click(false);
    expect(result()).toContain('もういちど');
    click(true);
    expect(result()).toContain('せいかい！');
  });

  test('問題を読み上げるボタンがある', () => {
    document.getElementById('game-speak-btn').click();
    expect(window.speakJapanese).toHaveBeenCalledWith(question());
  });

  test('正解のあとすぐレベルを変えても、問題が途中で入れ替わらない', () => {
    click(true);
    setLevel(3);
    const before = question();
    vi.advanceTimersByTime(10000);
    expect(question()).toBe(before);
  });
});
