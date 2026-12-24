// @ts-check
const { test, expect } = require('./helpers');

test('どうぶつのなきごえクイズ: まちがいと正解でメッセージが変わり、次の問題に進む', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-1-2.html');
  const quiz = page.locator('#animal-sounds-quiz');
  const choices = quiz.locator('.animal-choice');
  const message = quiz.locator('#result-message');
  // はじめは 2 択
  await expect(choices).toHaveCount(2);
  await quiz.locator('#play-sound-button').click();

  // 正解は出題ごとにランダムなので、順に押して確かめる
  await choices.nth(0).click();
  if (!(await message.textContent())?.startsWith('せいかい！')) {
    await expect(message).toContainText('もういっかい！');
    await choices.nth(1).click();
  }
  await expect(message).toContainText('せいかい！');
  // 少しすると次の問題になり、メッセージが消える
  await expect(message).toHaveText('', { timeout: 6000 });
  await expect(choices).toHaveCount(2);
  expect(pageErrors).toEqual([]);
});

test('ひらがな学習: 絵とことばから文字を選ぶ。正解するとスコアが増え、まちがえると答えを教えてくれる', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#hiragana-game-btn').click();
  const game = page.locator('#hiragana-game-container');
  const score = game.locator('.score-value');
  const display = game.locator('.character-display');
  const feedback = game.locator('.feedback-message');
  const next = game.locator('.next-button');
  await game.locator('.start-button').click();

  // 正解: 表示された文字と同じ文字の選択肢
  const char = await display.getAttribute('data-character-id');
  expect(char).toMatch(/^[ぁ-ん]$/);
  await expect(game.locator('.choice-button')).toHaveCount(3);
  // 答えの文字は「○」で隠れている
  await expect(game.locator('.example-word')).toContainText('○');
  await game.locator(`.choice-button[data-character-id="${char}"]`).click();
  await expect(score).toHaveText('1');
  await expect(feedback).toBeVisible();
  // 押したあとは選び直せない
  await expect(game.locator('.choice-button').first()).toBeDisabled();

  // 次の問題へ（ボタンは脈打つアニメーションで止まらないので、クリックを直接送る）
  await expect(next).toBeEnabled();
  await next.dispatchEvent('click');
  await expect(feedback).toBeHidden();

  // まちがい: 表示された文字と違う選択肢
  const char2 = await display.getAttribute('data-character-id');
  await game.locator(`.choice-button:not([data-character-id="${char2}"])`).first().click();
  await expect(feedback).toContainText(`「${char2}」は`);
  await expect(score).toHaveText('1');
  expect(pageErrors).toEqual([]);
});

/** なぞりあそびのキャンバス（viewBox 300×300）上の点を、画面の座標に直す */
async function canvasPoint(page, x, y) {
  const box = await page.locator('#tracing-game .tracing-canvas').boundingBox();
  if (!box) throw new Error('キャンバスが見えない');
  const size = Math.min(box.width, box.height);
  const left = box.x + (box.width - size) / 2;
  const top = box.y + (box.height - size) / 2;
  return { x: left + (x / 300) * size, y: top + (y / 300) * size };
}

test('なぞりあそび: 点線をなぞると「よくできました」、はずれると「もういっかい」', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#tracing-game-btn').click();
  const game = page.locator('#tracing-game');
  const feedback = game.locator('.tracing-feedback');
  await expect(game.locator('.tracing-shape-name')).toHaveText('まる');
  // キャンバスは画面の下のほうにあるので、見える位置までスクロールしてから座標を取る
  await game.locator('.tracing-canvas').scrollIntoViewIfNeeded();

  // まる（中心 150,150 半径 100）を 1 周なぞる
  const start = await canvasPoint(page, 250, 150);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (let i = 1; i <= 60; i++) {
    const a = (2 * Math.PI * i) / 60;
    const p = await canvasPoint(page, 150 + 100 * Math.cos(a), 150 + 100 * Math.sin(a));
    await page.mouse.move(p.x, p.y);
  }
  await page.mouse.up();
  await expect(feedback).toHaveText(/^よくできました！ \(\d+%\)$/);

  // やりなおして、まんなかに小さく描く
  await game.getByRole('button', { name: 'やりなおし' }).click();
  await expect(feedback).not.toHaveText(/よくできました/);
  const a = await canvasPoint(page, 140, 140);
  const b = await canvasPoint(page, 160, 160);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 5 });
  await page.mouse.up();
  await expect(feedback).toHaveText(/^もういっかい！ \(\d+%\)$/);

  // つぎの形へ
  await game.getByRole('button', { name: 'つぎ' }).click();
  await expect(game.locator('.tracing-shape-name')).toHaveText('まっすぐ');
  expect(pageErrors).toEqual([]);
});

test('九九バトル: 正解でモンスターの HP が減り、やっつけると次のモンスターが出る', async ({
  page,
  pageErrors,
}) => {
  // 正解のあと、次の問題は 1.5 秒後・次のモンスターは 2 秒後に出る。時計を進めて待つ
  await page.clock.install();
  await page.goto('/ages-7-8.html');
  await page.locator('#kuku-battle-btn').click();
  const game = page.locator('#multiplication-battle-game');
  const problem = game.locator('#kuku-problem-text');
  const input = game.locator('#kuku-answer-input');
  const message = game.locator('#kuku-battle-message');
  const hp = game.locator('#kuku-hp-text');
  await expect(game.locator('#kuku-stage')).toHaveText('ステージ: にさんぐく');
  await expect(hp).toHaveText('HP: 2 / 2');

  /** 画面の問題「a × b = ?」の答え */
  const answer = async () => {
    const m = (await problem.textContent())?.match(/^(\d) × (\d) = \?$/);
    if (!m) throw new Error(`問題の形がちがう: ${await problem.textContent()}`);
    return Number(m[1]) * Number(m[2]);
  };

  // からのまま → すうじを入れてね
  // このページはゲームを切り替えても aria-hidden="true" が外れず、getByRole では見つからない
  const attack = game.locator('button', { hasText: 'こうげき！' });
  await attack.click();
  await expect(message).toHaveText('すうじをいれてね！');

  // まちがい → HP は減らない
  await input.fill(String((await answer()) + 1));
  await input.press('Enter');
  await expect(message).toHaveText('ざんねん、こうげきがはずれた！もういちど！');
  await expect(hp).toHaveText('HP: 2 / 2');

  // 正解 → HP が 1 減り、次の問題になる
  const before = await problem.textContent();
  await input.fill(String(await answer()));
  await input.press('Enter');
  await expect(message).toHaveText('せいかい！モンスターに１のダメージ！ ⚔️');
  await expect(hp).toHaveText('HP: 1 / 2');
  expect(before).toBeTruthy();
  await page.clock.runFor(1500);

  // もう一度正解 → やっつけて、次のモンスターが出る
  await input.fill(String(await answer()));
  await attack.click();
  await expect(message).toContainText('をやっつけた！ 🎉');
  await page.clock.runFor(2000);
  await expect(message).toContainText('があらわれた！');
  await expect(hp).toHaveText('HP: 2 / 2');
  expect(pageErrors).toEqual([]);
});

test('なかまさがし: 3 つのレベルのどれでも、正解すると次の問題に進む', async ({ page, pageErrors }) => {
  await page.goto('/ages-3-4.html');
  const game = page.locator('#classification-game');
  for (const level of [1, 2, 3]) {
    await game.locator(`.level-btn[data-level="${level}"]`).click();
    await expect(game.locator('.item-choice')).toHaveCount(4);
    await game.locator('.item-choice[data-correct="false"]').first().click();
    await expect(game.locator('#game-result')).toContainText('もういちど');
    await game.locator('.item-choice[data-correct="true"]').click();
    await expect(game.locator('#game-result')).toContainText('せいかい！');
  }
  await expect(game.locator('#game-result')).toHaveText('', { timeout: 6000 });
  expect(pageErrors).toEqual([]);
});

test('せいぶつクイズ: くらしの問題に答えると理由が出て、「つぎへ」で進む', async ({ page, pageErrors }) => {
  await page.goto('/ages-5-6.html');
  await page.locator('#biology-quiz-btn').click();
  const game = page.locator('#biology-quiz');
  await game.locator('.level-btn[data-level="2"]').click();
  const before = await game.locator('#biology-question').textContent();
  await game.locator('.biology-choice-btn').first().click();
  await expect(game.locator('#biology-feedback')).toContainText('。');
  await game.locator('#biology-next-btn').click();
  await expect(game.locator('#biology-question')).not.toHaveText(before ?? '');
  await expect(game.locator('#biology-next-btn')).toBeHidden();
  expect(pageErrors).toEqual([]);
});

test('学習きろく: ひらがなの回答が残り、開き直しても表示される', async ({ page, pageErrors }) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#hiragana-game-btn').click();
  const game = page.locator('#hiragana-game-container');
  await game.locator('.start-button').click();
  const char = await game.locator('.character-display').getAttribute('data-character-id');
  await game.locator(`.choice-button[data-character-id="${char}"]`).click();
  await page.reload();
  await expect(page.locator('.game-progress-item[data-game-id="hiragana-learning"]')).toContainText('せいかい 1/1');
  await page.locator('#hiragana-game-btn').click();
  await expect(page.locator('#progress-summary-container')).toContainText('1回');
  expect(pageErrors).toEqual([]);
});

test('いろ・かたち: 読まれた名前のものを選ぶと正解になる', async ({ page, pageErrors }) => {
  await page.goto('/ages-1-2.html');
  await page.locator('#color-shape-game-btn').click();
  const game = page.locator('#color-shape-game');
  const name = (await game.locator('.color-shape-question').textContent())?.replace('は どれかな？', '');
  await game.locator(`.color-shape-choice[data-name="${name}"]`).click();
  await expect(game.locator('.color-shape-result')).toContainText('せいかい！');
  expect(pageErrors).toEqual([]);
});

test('つぎは なに？: くりかえしの続きを選ぶと ？ が埋まる', async ({ page, pageErrors }) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#pattern-game-btn').click();
  const game = page.locator('#pattern-game');
  const cells = await game.locator('.pattern-cell').allTextContents();
  // レベル 1 は 2 つおきに同じ絵
  await game.locator('.pattern-choice', { hasText: cells[cells.length - 3] }).click();
  await expect(game.locator('.pattern-result')).toContainText('せいかい！');
  await expect(game.locator('.pattern-hole')).toHaveText(cells[cells.length - 3]);
  expect(pageErrors).toEqual([]);
});

test('7〜8歳: 算数バトルのレベル、すいりパズル、はかせクイズ、プログラミングを遊べる', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-7-8.html');
  await page.locator('#math-battle-game [data-level="3"]').click();
  await expect(page.locator('#problem-text')).toContainText('□');

  await page.locator('#logic-puzzle-btn').click();
  const logic = page.locator('#logic-puzzle');
  for (const button of await logic.locator('.logic-choice').all()) {
    await button.click();
    if (await logic.locator('.logic-next').isVisible()) break;
  }
  await expect(logic.locator('.logic-result')).toContainText('せいかい！');

  await page.locator('#science-quiz-btn').click();
  const science = page.locator('#science-quiz');
  await science.locator('[data-topic="space"]').click();
  await science.locator('.science-choice').first().click();
  await expect(science.locator('.science-choice.correct')).toHaveCount(1);
  await science.locator('.science-next').click();
  await expect(science.locator('.science-feedback')).toHaveText('');

  await page.locator('#coding-game-btn').click();
  const coding = page.locator('#coding-game');
  await coding.locator('.coding-stage-btn').nth(6).click();
  await coding.locator('[data-type="forward"]').click();
  await coding.locator('[data-repeat="4"]').click();
  await coding.locator('#coding-run-btn').click();
  await expect(coding.locator('#coding-message')).toContainText('クリア', { timeout: 6000 });
  expect(pageErrors).toEqual([]);
});

test('3〜6歳: ひらがなの範囲、しんけいすいじゃく、いくつと いくつを遊べる', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#hiragana-game-btn').click();
  await page.locator('#letter-range [data-range="rest"]').click();
  const hiragana = page.locator('#hiragana-game-container');
  await hiragana.locator('.start-button').click();
  await expect(hiragana.locator('.character-display')).toHaveAttribute('data-character-id', /^[は-ん]$/);
  await expect(hiragana.locator('.choice-button')).toHaveCount(3);

  await page.locator('#memory-game-btn').click();
  const cards = page.locator('#memory-game .memory-card');
  await expect(cards).toHaveCount(6);
  await cards.nth(0).click();
  await cards.nth(1).click();
  await expect(page.locator('#memory-game .memory-message')).toContainText(/そろった|ちがったね/);

  await page.goto('/ages-5-6.html');
  await page.locator('#number-bonds-btn').click();
  const bonds = page.locator('#number-bonds');
  const answer = await bonds.locator('.bond-cell.off').count();
  await bonds.getByRole('button', { name: String(answer), exact: true }).click();
  await expect(bonds.locator('.bond-result')).toContainText('せいかい！');
  expect(pageErrors).toEqual([]);
});
