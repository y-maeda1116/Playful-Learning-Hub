// @ts-check
// スマホ（Pixel 7 の画面サイズ・タッチ操作）で遊べることを確かめる
const { test, expect, AGE_PAGES } = require('./helpers');

for (const href of ['index.html', 'school.html#math-11/vector', 'school.html#physics-11/nami', 'school.html#civics-11/senkyo', 'school.html#japanese-11/shimen', 'school.html#english-11/kateiho', 'school.html#math-12/niji-kyokusen', 'school.html#physics-12/hikari', 'school.html#chemistry-12/kessho', 'school.html#geography-12/kogyo', 'school.html#japan-12/kaikoku', 'school.html#world-12/daikokai', 'school.html#politics-12/shijo', 'school.html#japanese-12/shiryo', 'school.html#english-12/survey', 'school.html#biology-12/kodo', 'school.html', 'school.html#math-1', 'school.html#math-1/tokei', 'school.html#japanese-1/chiisai', 'school.html#life-1/gyouji', 'school.html#math-2/kasa', 'school.html#math-10/sankakuhi', 'school.html#math-10/joken', 'school.html#chemistry-10/chuwa', 'school.html#biology-10/biome', 'school.html#info-10/program', 'school.html#japanese-10/kunten', 'school.html#geography-10/kiko', 'school.html#history-10/kaikoku', 'school.html#english-10/kankei-1', 'school.html#japanese-2/katakana-kotoba', 'school.html#life-2/ikimono', 'school.html#math-4', 'school.html#math-3/ookiikazu', 'school.html#science-4/tenki', 'school.html#japanese-3/yomitoru', 'school.html#social-4/todofuken-1', 'school.html#social-4/denki', 'school.html#english-3/hello', 'school.html#math-5/baisu', 'school.html#math-6/hirei-hanpirei', 'school.html#science-6/teko', 'school.html#japanese-6/yomitoru', 'school.html#social-6/seiji', 'school.html#english-6/town', ...AGE_PAGES]) {
  test(`${href}: スマホ幅で横にはみ出さない`, async ({ page, pageErrors }) => {
    await page.goto(`/${href}`);
    const { overflow, culprits } = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      // はみ出している要素（失敗したときに原因が分かるように）
      const culprits = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > width + 1)
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${el.className}`);
      return { overflow: document.documentElement.scrollWidth - width, culprits };
    });
    expect(overflow, `横スクロールが出ない（はみ出し: ${culprits.join(', ')}）`).toBeLessThanOrEqual(0);
    expect(pageErrors).toEqual([]);
  });
}

for (const href of AGE_PAGES) {
  test(`${href}: 幅360pxのスマホでも横にはみ出さない`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/${href}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('タップでゲームを切り替えて、どうぶつクイズとひらがな学習を遊べる', async ({
  page,
  pageErrors,
}) => {
  await page.goto('/ages-1-2.html');
  const choices = page.locator('#animal-sounds-quiz .animal-choice');
  const message = page.locator('#result-message');
  await choices.nth(0).tap();
  if (!(await message.textContent())?.startsWith('せいかい！')) await choices.nth(1).tap();
  await expect(message).toContainText('せいかい！');

  await page.goto('/ages-3-4.html');
  await page.locator('#hiragana-game-btn').tap();
  const game = page.locator('#hiragana-game-container');
  await game.locator('.start-button').tap();
  const char = await game.locator('.character-display').getAttribute('data-character-id');
  await game.locator(`.choice-button[data-character-id="${char}"]`).tap();
  await expect(game.locator('.score-value')).toHaveText('1');
  expect(pageErrors).toEqual([]);
});

test('なぞりあそびを指でなぞれる', async ({ page, pageErrors }) => {
  await page.goto('/ages-3-4.html');
  await page.locator('#tracing-game-btn').tap();
  const canvas = page.locator('#tracing-game .tracing-canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('キャンバスが見えない');
  // キャンバスがスマホの幅に収まっている
  expect(box.width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);

  // 指の操作（pointerType: touch）で、まる（中心 150,150 半径 100）を 1 周なぞる
  const size = Math.min(box.width, box.height);
  const toClient = (x, y) => ({
    clientX: box.x + (box.width - size) / 2 + (x / 300) * size,
    clientY: box.y + (box.height - size) / 2 + (y / 300) * size,
  });
  const touch = { pointerType: 'touch', pointerId: 1, isPrimary: true, bubbles: true };
  await canvas.dispatchEvent('pointerdown', { ...touch, ...toClient(250, 150) });
  for (let i = 1; i <= 60; i++) {
    const a = (2 * Math.PI * i) / 60;
    await canvas.dispatchEvent('pointermove', {
      ...touch,
      ...toClient(150 + 100 * Math.cos(a), 150 + 100 * Math.sin(a)),
    });
  }
  await canvas.dispatchEvent('pointerup', { ...touch, ...toClient(250, 150) });
  await expect(page.locator('#tracing-game .tracing-feedback')).toHaveText(/^よくできました！/);
  // なぞっている間にページがスクロールしないよう、キャンバスの枠で touch-action を止めてある
  const wrap = page.locator('#tracing-game .tracing-canvas-wrap');
  expect(await wrap.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');
  expect(pageErrors).toEqual([]);
});
