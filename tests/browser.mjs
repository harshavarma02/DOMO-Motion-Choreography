// Optional integration suite. See README for dependencies. No dev server required.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const { outputFiles } = await build({
  entryPoints: ['tests/fixture.tsx'],
  bundle: true,
  jsx: 'automatic',
  write: false,
  define: { 'process.env.NODE_ENV': '"development"' },
});

test('scroll ownership, direct tracking, responsive reveals and cleanup', async (t) => {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(4000);
  await page.setContent(`<style>
    body{margin:0} .lock{overflow:hidden}
    html{scroll-behavior:smooth} html.lenis{scroll-behavior:auto!important}
    #modal{position:fixed;inset:0 auto auto 0;width:200px;height:140px;overflow:auto}
  </style><div id="root"></div><div id="modal" hidden><div style="height:600px"></div></div>`);
  await page.addScriptTag({ content: outputFiles[0].text });
  const active = () => page.waitForSelector('html.smooth-scroll-active');
  const count = () => page.evaluate(() => window.triggerCount());
  const opacity = id => page.locator(id).evaluate(el => getComputedStyle(el).opacity);
  await active();
  await page.waitForFunction(() => window.triggerCount() > 0);
  const behavior = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  assert.equal(await behavior(), 'auto');
  const initial = await count();
  assert.equal(await page.evaluate(() => window.providers()), 1);
  await page.evaluate(() => window.mount('next', false));
  await page.waitForFunction(() => !document.querySelector('#extra'));
  await active();
  assert.equal(await page.evaluate(() => window.providers()), 1);
  assert.equal(await count(), initial);
  assert.equal(await opacity('#outside'), '1');
  assert.equal(await opacity('#edge'), '1');
  assert.equal(await opacity('#row'), '0');
  assert.equal(await opacity('#rail'), '1');
  assert.equal(await opacity('#card'), '0');
  for (const [scroll, y] of [[300, -24], [600, -48], [300, -24], [0, 0]]) {
    assert.equal(await page.evaluate(top => window.sample(top), scroll), y);
  }
  // Drive the real Lenis ticker too, without forcing ScrollTrigger.update().
  await page.mouse.move(200, 200);
  await page.mouse.wheel(0, 360);
  await page.waitForFunction(() => window.scrollY > 80);
  await page.mouse.wheel(0, -360);
  await page.waitForFunction(() => window.scrollY === 0 && !document.documentElement.classList.contains('lenis-scrolling'));
  assert.equal(await page.locator('[data-hero-copy]').evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m42), 0);
  await page.evaluate(() => document.body.classList.add('lock'));
  await page.waitForSelector('html.lenis-stopped');
  // A real wheel event must move the nested scroller, even with Lenis stopped.
  const modal = page.locator('#modal');
  await modal.evaluate(el => { el.hidden = false; });
  await modal.hover();
  await page.mouse.wheel(0, 240);
  await page.waitForFunction(() => document.querySelector('#modal').scrollTop > 0);
  await modal.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await page.mouse.wheel(0, 200);
  await page.mouse.move(450, 300);
  await page.mouse.wheel(0, 200);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await modal.evaluate(el => { el.hidden = true; });
  await page.evaluate(() => document.body.classList.remove('lock'));
  await page.waitForSelector('html.lenis-stopped', { state: 'detached' });
  await page.setViewportSize({ width: 390, height: 600 });
  await page.waitForFunction(() => document.querySelector('#rail').style.opacity === '0');
  assert.equal(await opacity('#card'), '1');
  await page.evaluate(() => document.querySelector('#link').focus({ preventScroll: true }));
  assert.equal(await opacity('#row'), '0.8');
  assert.equal(await page.locator('#row').evaluate(el => el.style.filter), 'contrast(1.1)');
  const word = page.locator('[data-masked-word]').first();
  assert.equal(await word.evaluate(el => getComputedStyle(el).opacity), '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('html.lenis', { state: 'detached' });
  assert.equal(await behavior(), 'smooth');
  assert.equal(await count(), 0);
  assert.equal(await opacity('#rail'), '1');
  assert.equal(await word.evaluate(el => getComputedStyle(el).opacity), '1');
  await page.setViewportSize({ width: 1200, height: 600 });
  assert.equal(await count(), 0);
  assert.equal(await opacity('#card'), '1');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await active();
  assert.equal(await page.evaluate(() => window.providers()), 1);
  assert.equal(await opacity('#row'), '0.8');
  assert.equal(await opacity('#card'), '0');
  await page.evaluate(() => window.sample(1500));
  await page.waitForFunction(() => document.querySelector('#card').style.opacity === '');
  assert.equal(await opacity('#card'), '1');
  await page.evaluate(() => window.unmount());
  assert.equal(await count(), 0);
  assert.equal(await page.evaluate(() => window.providers()), 0);
  assert.deepEqual(errors, []);
});
