import { describe, test, expect, beforeEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
const { initShoppingGame } = require('./shopping-game.js');

const html = fs.readFileSync(path.resolve(__dirname, '../../ages-5-6.html'), 'utf8');

describe('Shopping Game', () => {
  beforeEach(() => {
    document.body.innerHTML = html;
    initShoppingGame();
  });

  test('should display target amount and shop items', () => {
    const targetAmountEl = document.getElementById('target-amount');
    const itemShelfEl = document.getElementById('item-shelf');

    expect(targetAmountEl).not.toBeNull();
    expect(itemShelfEl).not.toBeNull();

    // Target amount should be a number ending with "円"
    expect(targetAmountEl.textContent).toMatch(/\d+円/);
    // There should be 6 items on the shelf
    expect(itemShelfEl.children.length).toBe(6);
  });

  test('should update cart and total when an item is clicked', () => {
    const firstItem = document.getElementById('item-shelf').children[0];
    const cartItemsEl = document.getElementById('cart-items');
    const currentTotalEl = document.getElementById('current-total');

    // Price of the first item is 1 at the first level
    const itemPrice = 1;

    firstItem.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    // Cart should have one item
    expect(cartItemsEl.children.length).toBe(1);
    // Total should be the price of the first item
    expect(currentTotalEl.textContent).toBe(String(itemPrice));
  });

  test('should show a feedback message when checking the answer', () => {
    const checkButton = document.getElementById('check-answer-btn');
    const gameMessageEl = document.getElementById('game-message');

    checkButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    // A message should appear (it will likely be the "wrong" message initially)
    expect(gameMessageEl.textContent).not.toBe('');
  });

  /** いちばん安い品物だけで、ぴったりの金額にする */
  const buyExact = () => {
    const target = parseInt(document.getElementById('target-amount').textContent, 10);
    const price = parseInt(document.querySelector('#item-shelf .item-price').textContent, 10);
    for (let i = 0; i < target / price; i++) document.getElementById('item-shelf').children[0].click();
  };
  const message = () => document.getElementById('game-message').textContent;

  test('何問続けても、「やりなおし」や「できた！」が二重に動かない', () => {
    vi.useFakeTimers();
    for (let i = 0; i < 5; i++) {
      buyExact();
      document.getElementById('check-answer-btn').click();
      expect(message()).toContain('せいかい');
      vi.advanceTimersByTime(2500);
      expect(vi.getTimerCount()).toBe(0);
      expect(document.getElementById('current-total').textContent).toBe('0');
    }
    vi.useRealTimers();
  });

  test('足りない金額を教えてくれる', () => {
    const target = document.getElementById('target-amount').textContent;
    document.getElementById('check-answer-btn').click();
    expect(message()).toContain(`あと ${target} たりない`);
  });

  test('レベルを変えると、10 円きざみになる', () => {
    document.querySelectorAll('#shopping-game .level-btn')[1].click();
    expect(document.querySelector('#item-shelf .item-price').textContent).toBe('10円');
    expect(parseInt(document.getElementById('target-amount').textContent, 10) % 10).toBe(0);
  });
});
