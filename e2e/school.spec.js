// @ts-check
const { test, expect } = require('./helpers');

test('がっこうコース: トップから学年と教科を選び、かいせつを動かして、れんしゅうまで進める', async ({ page, pageErrors }) => {
  await page.goto('/');
  await page.locator('a[href="school.html"]').click();
  await page.locator('.level-btn[data-grade="3"]').click();
  await page.locator('a[href="#math-3"]').click();
  await page.locator('a[href="#math-3/warizan"]').click();
  await expect(page.locator('#school h2')).toContainText('わり算');
  await page.locator('.school-next').click();
  // スライダーを動かすと、図と式が変わる
  await page.locator('.school-slider input').fill('6');
  await expect(page.locator('.school-lab-text')).toContainText('12÷12=1');
  await page.locator('.school-next').click();
  await page.locator('.school-next').click();
  // さいごは問題。キーボードで答える（28÷7）
  await page.keyboard.type('4');
  await page.keyboard.press('Enter');
  await expect(page.locator('.school-feedback')).toContainText('せいかい');
  await page.keyboard.press('Enter');
  await expect(page.locator('.school-count')).toContainText('れんしゅう 1 / 5');
  // ブラウザの「もどる」でユニットの一覧に戻る
  await page.goBack();
  await expect(page.locator('.school-unit')).toHaveCount(17);
  expect(pageErrors).toEqual([]);
});

test('がっこうコース: バトルに勝つと星が付き、開き直しても残る', async ({ page, pageErrors }) => {
  await page.goto('/school.html#science-3/denki');
  await page.locator('.school-step', { hasText: 'バトル' }).click();
  // 正解は画面の問題から探す
  for (let i = 0; i < 8; i++) {
    const text = await page.locator('.school-question > .school-text').innerText();
    const value = await page.evaluate((shown) => {
      const kit = /** @type {any} */ (window).SchoolKit;
      const plain = (/** @type {string} */ s) => s.replace(/\s/g, '');
      const unit = kit.getCourse('science-3').units.find((/** @type {any} */ u) => u.id === 'denki');
      const holder = document.createElement('p');
      const found = unit.questions.filter((/** @type {any} */ q) => {
        kit.fill(holder, q.text);
        return plain(holder.textContent ?? '') === plain(shown);
      });
      // 「この回路で豆電球はつく？」は 2 問あるので、図の線が切れているかで見分ける
      if (found.length > 1) return document.querySelector('.school-question svg line[stroke="#f5a300"]') ? 'つく' : 'つかない';
      return found[0].answer;
    }, text);
    await page.locator(`.school-choice[data-value="${value}"]`).click();
    await expect(page.locator('.school-feedback')).toContainText('せいかい');
    await page.locator('.school-next').click();
    if (await page.locator('.win').isVisible()) break;
  }
  await expect(page.locator('.win')).toContainText('なかまになったよ');
  await page.goto('/school.html#science-3');
  await expect(page.locator('a[href="#science-3/denki"] .school-stars')).toHaveText('★★★');
  expect(pageErrors).toEqual([]);
});

test('がっこうコース: 中学の数学では、マイナスのキーで負の数を答えられる', async ({ page, pageErrors }) => {
  await page.goto('/school.html');
  await page.locator('.level-btn[data-grade="7"]').click();
  await page.locator('a[href="#math-7"]').click();
  await page.locator('a[href="#math-7/kagen"]').click();
  await expect(page.locator('.school-lab-text')).toContainText('2+(−3)=−1');
  await page.locator('.school-next').click();
  // (−6)+(−5)
  for (const key of ['マイナスを付ける、はずす', '1', '1']) await page.locator('.school-keypad').getByRole('button', { name: key, exact: true }).click();
  await page.locator('.school-ok').click();
  await expect(page.locator('.school-feedback')).toContainText('せいかい');
  expect(pageErrors).toEqual([]);
});

test('がっこうコース: 小1では画面の文章を自動で読み上げ、止めることもできる', async ({ page, pageErrors }) => {
  await page.goto('/school.html');
  await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    w.spoken = [];
    w.speakJapanese = (/** @type {string} */ text) => w.spoken.push(text);
  });
  const spoken = () => page.evaluate(() => /** @type {any} */ (window).spoken);
  await page.locator('.level-btn[data-grade="1"]').click();
  await page.locator('a[href="#math-1"]').click();
  await page.locator('a[href="#math-1/tashizan"]').click();
  await expect(page.locator('#school h2')).toContainText('たしざん');
  expect((await spoken()).pop()).toContain('あわせて');
  await page.locator('.auto-read-toggle').click();
  const before = (await spoken()).length;
  await page.locator('.school-next').click();
  await expect(page.locator('.school-count')).toContainText('2 / 4');
  expect((await spoken()).length).toBe(before);
  expect(pageErrors).toEqual([]);
});
