// Native baseline for the worked gallery in references/scroll-reasoning.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

test('a wider rail changes clipping into an unreachable alignment', async t => {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await page.setContent(`<style>
    body { margin: 0 }
    main { display: flex; overflow-x: auto; scroll-snap-type: x mandatory }
    article { flex: none; scroll-snap-align: start; height: 100px }
    article:last-child { display: flex; justify-content: space-between; width: 1060px }
    main.adapt article:last-child { width: min(1060px, 100%); margin-right: max(0px, 100% - 1060px) }
  </style>
  <main>
    <article style="width:520px"><button>First</button></article>
    <article style="width:880px"><button>Second</button></article>
    <article><button>Start</button><button>End</button></article>
  </main>`);
  const measure = (offset, adapt = false) => page.locator('main').evaluate((rail, args) => {
    rail.classList.toggle('adapt', args.adapt);
    rail.scrollLeft = args.offset;
    const card = rail.lastElementChild.getBoundingClientRect();
    return [rail.scrollLeft, card.left, card.right - rail.clientWidth];
  }, { offset, adapt });

  // [actual offset, left edge relative to rail, right edge past rail]
  assert.deepEqual(await measure(1400), [1400, 0, 100]);
  assert.deepEqual(await measure(1500), [1500, -100, 0]);
  assert.deepEqual(await measure(1400, true), [1400, 0, 0]);
  await measure(0, true);
  for (const [key, label] of [
    ['Tab', 'First'], ['Tab', 'Second'], ['Tab', 'Start'], ['Tab', 'End'],
    ['Shift+Tab', 'Start'], ['Shift+Tab', 'Second'], ['Shift+Tab', 'First'],
  ]) {
    await page.keyboard.press(key);
    await page.waitForFunction(expected => {
      const focused = document.activeElement;
      const bounds = focused.getBoundingClientRect();
      return focused.textContent === expected && bounds.left >= 0 && bounds.right <= innerWidth;
    }, label, { timeout: 2000 });
  }
  await page.setViewportSize({ width: 1160, height: 600 });
  assert.deepEqual(await measure(1400), [1300, 100, 0]);
  assert.deepEqual(await measure(1400, true), [1400, 0, -100]);
});
