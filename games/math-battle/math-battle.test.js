import { describe, test, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
const { initMathBattleGame, createMathProblem, MATH_STORIES } = require('./math-battle.js');
const { GameProgress } = require('../../shared/game-progress/game-progress.js');

const html = fs.readFileSync(path.resolve(__dirname, '../../ages-7-8.html'), 'utf8');

describe('createMathProblem', () => {
  const evaluate = (a, op, b) => (op === '+' ? a + b : a - b);

  test.each([[1, 20], [2, 100]])('レベル %i: 式と答えが合い、%i までの数で、答えはマイナスにならない', (level, max) => {
    for (let i = 0; i < 500; i++) {
      const { text, answer } = createMathProblem(level);
      const [, a, op, b] = text.match(/^(\d+) ([+-]) (\d+) = \?$/);
      expect(evaluate(Number(a), op, Number(b)), text).toBe(answer);
      expect(Math.max(Number(a), Number(b), answer)).toBeLessThanOrEqual(max);
      expect(answer).toBeGreaterThan(0);
    }
  });

  test('レベル 3: □ に答えを入れると、式が正しくなる', () => {
    for (let i = 0; i < 500; i++) {
      const { text, answer } = createMathProblem(3);
      expect(text.split('□')).toHaveLength(2);
      const [, a, op, b, c] = text.replace('□', answer).match(/^(\d+) ([+-]) (\d+) = (\d+)$/);
      expect(evaluate(Number(a), op, Number(b)), text).toBe(Number(c));
    }
  });

  test('レベル 4: どのおはなしも、答えは 1 以上の整数で、説明の中に出てくる', () => {
    const int = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
    for (const make of MATH_STORIES) {
      for (let i = 0; i < 100; i++) {
        const { text, answer, why } = make(int);
        expect(Number.isInteger(answer) && answer > 0, text).toBe(true);
        expect(why).toContain(String(answer));
        expect(text).not.toMatch(/undefined|NaN/);
      }
    }
  });
});

describe('Math Battle Game', () => {
  beforeEach(() => {
    document.body.innerHTML = html;
    initMathBattleGame();
  });

  test('should display a monster and a problem on start', () => {
    const monsterEmoji = document.getElementById('monster-emoji');
    const problemText = document.getElementById('problem-text');

    expect(monsterEmoji).not.toBeNull();
    expect(problemText).not.toBeNull();

    // Monster should be one of the possible emojis
    const monsters = ['👹', '👻', '👾', '👽', '💀', '👺'];
    expect(monsters).toContain(monsterEmoji.textContent);

    // Problem text should contain a math expression
    expect(problemText.textContent).toMatch(/.+ [+-] .+ = \?/);
  });

  test('should show a feedback message when an answer is submitted', () => {
    const answerInput = document.getElementById('answer-input');
    const submitButton = document.getElementById('submit-answer-btn');
    const battleMessageEl = document.getElementById('battle-message');

    // Enter a dummy answer
    answerInput.value = '10';
    submitButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const message = battleMessageEl.textContent;
    expect([
      'せいかい！モンスターに１のダメージ！',
      'ざんねん、こうげきがはずれた！もういちど！'
    ]).toContain(message);
  });
});

describe('Math Battle Game: 学習きろく', () => {
  let progress;

  const solveCurrentProblem = () => {
    const [a, op, b] = document.getElementById('problem-text').textContent.match(/(\d+) ([+-]) (\d+)/).slice(1);
    return op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);
  };

  const submit = (value) => {
    document.getElementById('answer-input').value = String(value);
    document.getElementById('submit-answer-btn').click();
  };

  const monsterHp = () => Number(document.getElementById('hp-text').textContent.match(/HP: (\d+)/)[1]);

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    progress = new GameProgress();
    globalThis.gameProgress = progress;
    document.body.innerHTML = html;
    initMathBattleGame();
  });

  afterEach(() => {
    // 前のテストのセッションが pagehide で別テストの記録に混ざらないよう、先に吐き出す
    window.dispatchEvent(new Event('pagehide'));
    vi.clearAllTimers();
    vi.useRealTimers();
    delete globalThis.gameProgress;
  });

  test('モンスターをやっつけると、その戦いの正答数・回答数が 1 セッションとして保存される', () => {
    const hp = monsterHp();
    submit(solveCurrentProblem() + 100); // まちがい 1 回
    for (let i = 0; i < hp; i++) {
      submit(solveCurrentProblem());
      vi.advanceTimersByTime(1500); // 次の問題が出るまで待つ
    }

    expect(progress.getStats('math-battle')).toMatchObject({ plays: 1, correct: hp, total: hp + 1 });
    expect(JSON.parse(localStorage.getItem('playful-learning-game-progress')).games['math-battle'].plays).toBe(1);
  });

  test('せいかい後、次の問題が出る前の連続送信は 1 回しか記録されない', () => {
    submit(solveCurrentProblem());
    submit(solveCurrentProblem());
    submit(solveCurrentProblem());
    vi.advanceTimersByTime(1500);
    window.dispatchEvent(new Event('pagehide'));
    const stats = progress.getStats('math-battle');
    expect(stats).toMatchObject({ plays: 1, total: 1 });
  });

  test('モンスターをやっつけた後、次のモンスターが出る前の送信は記録されない', () => {
    const hp = monsterHp();
    for (let i = 0; i < hp; i++) {
      submit(solveCurrentProblem());
      if (i < hp - 1) vi.advanceTimersByTime(1500);
    }
    submit(solveCurrentProblem()); // 倒した直後（出現待ち）の送信
    expect(progress.getStats('math-battle')).toMatchObject({ plays: 1, correct: hp, total: hp });
    vi.advanceTimersByTime(2000);
    expect(progress.getStats('math-battle')).toMatchObject({ plays: 1 });
  });

  test('倒す前や、数字が空の送信では保存されない', () => {
    submit('');
    submit(solveCurrentProblem());
    if (monsterHp() > 0) {
      expect(progress.getStats('math-battle')).toBeNull();
    }
  });

  test('レベルを変えると、すぐにそのレベルの問題になる', () => {
    document.querySelector('#math-battle-game [data-level="3"]').click();
    expect(document.getElementById('problem-text').textContent).toContain('□');
    expect(document.getElementById('math-speak-btn').hidden).toBe(true);
    document.querySelector('#math-battle-game [data-level="4"]').click();
    expect(document.getElementById('problem-text').textContent).toMatch(/？$/);
    expect(document.getElementById('math-speak-btn').hidden).toBe(false);
  });

  test('3 回まちがえると答えを教える', () => {
    const answer = solveCurrentProblem();
    for (let i = 0; i < 3; i++) submit(answer + 50);
    expect(document.getElementById('battle-message').textContent).toContain(`こたえは ${answer} だよ`);
  });

  test('gameProgress が読み込まれていないページでもゲームは動く', () => {
    delete globalThis.gameProgress;
    document.body.innerHTML = html;
    initMathBattleGame();
    expect(() => submit(solveCurrentProblem())).not.toThrow();
  });
});
