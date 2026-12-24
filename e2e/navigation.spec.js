// @ts-check
const { test, expect, AGE_PAGES } = require('./helpers');

test('トップから各年齢のページに行けて、トップにもどれる', async ({ page, pageErrors }) => {
  await page.goto('/');
  for (const href of AGE_PAGES) {
    await page.locator(`a[href="${href}"]`).click();
    await expect(page).toHaveURL((url) => url.pathname.endsWith(`/${href}`));
    await expect(page.locator('header h1')).toBeVisible();
    await page.locator('a.back-link').click();
    await expect(page).toHaveURL(/\/(index\.html)?$/);
  }
  expect(pageErrors).toEqual([]);
});

for (const href of AGE_PAGES) {
  test(`${href}: ゲームのボタンで、表示するゲームを切り替えられる`, async ({ page, pageErrors }) => {
    await page.goto(`/${href}`);
    // element-symbol-puzzle は別ページへのリンク（a.game-nav-button）なので除く
    const buttons = page.locator('button.game-nav-button');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(1);
    // 後ろから順に押して、最後に先頭へ戻る
    const order = [...Array(count).keys()].reverse().concat(0);
    for (const i of order) {
      const button = buttons.nth(i);
      await button.click();
      // aria-selected の更新はページによってまちまちなので、見た目（active）で確かめる
      await expect(button).toHaveClass(/\bactive\b/);
      await expect(page.locator('button.game-nav-button.active')).toHaveCount(1);
      const sectionId = await button.getAttribute('aria-controls');
      const section = page.locator(`#${sectionId}`);
      await expect(section).toBeVisible();
      // 見えているゲームが、読み上げソフトから隠れたままになっていない
      await expect(section).not.toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('.game-section.active')).toHaveCount(1);
    }
    expect(pageErrors).toEqual([]);
  });
}
