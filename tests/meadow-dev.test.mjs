// npm test: which screen name the meadow's developer notes file under (js/meadow-dev.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenName, WINDOWS } from '../js/meadow-dev.js';

test('screenName: the open window names the screen, else the meadow', () => {
  assert.equal(screenName([]), '평원');
  assert.equal(screenName(['fortune']), '운세 쪽지');
  assert.equal(screenName(['shop']), '상점');
  assert.equal(screenName(['maps']), '지도');
  assert.equal(screenName(['decor']), '꾸미기');
  assert.equal(screenName(['placeBar']), '꾸미기');
  assert.equal(screenName(['gameLayer']), '간식 캐치');
  assert.equal(screenName(['toast', 'unknown']), '평원', 'ids that are not windows are ignored');
});

test('screenName: two at once picks the one on top (fortune sits above the rest)', () => {
  assert.equal(screenName(['shop', 'fortune']), '운세 쪽지');
  assert.equal(screenName(['decor', 'placeBar']), '꾸미기');
  // placing a decor item, then 간식 캐치: the game layer comes later in the DOM at the same z-index, so it is on top
  assert.equal(screenName(['placeBar', 'gameLayer']), '간식 캐치');
  assert.equal(screenName(['gameLayer', 'placeBar']), '간식 캐치');
});

test('WINDOWS lists ids that exist in index.html', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [id] of WINDOWS) if (id !== 'fortune') assert.match(html, new RegExp(`id="${id}"`), id);
  const ui = readFileSync(new URL('../js/fortune-ui.js', import.meta.url), 'utf8');
  assert.match(ui, /box\.id = 'fortune'/, 'fortune window is built by fortune-ui.js');
});
