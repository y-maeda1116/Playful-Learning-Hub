// @ts-check
const { test: base, expect } = require('@playwright/test');

/**
 * 共通の準備
 * - ページで例外が出たら記録する（テストの最後に空であることを確かめる）
 * - 効果音・音声のファイルは置いていないので、取りに行かずに空で返す
 * 出題はランダムのまま。正解は画面に出た問題から割り出す
 */
const test = base.extend({
  pageErrors: async ({ page }, use) => {
    /** @type {string[]} */
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/\.(mp3|wav|ogg)$/, (r) => r.fulfill({ status: 404, body: '' }));
    await use(errors);
    expect(errors, 'ページで例外が出ていない').toEqual([]);
  },
});

/** 年齢ページの一覧（トップのリンクの順） */
const AGE_PAGES = [
  'ages-1-2.html',
  'ages-3-4.html',
  'ages-5-6.html',
  'ages-7-8.html',
  'ages-9-10.html',
  'ages-11-12.html',
  'all-ages.html',
];

module.exports = { test, expect, AGE_PAGES };
