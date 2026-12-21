// Run from the repository root with the optional browser dependencies in README.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import assert from 'node:assert/strict';

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import './tests/fixture';
      import { gsap } from './skills/domo/templates/gsap';
      import { MOTION_TOKENS } from './skills/domo/templates/motion-tokens';
      window.setupComparison = () => {
        const hero = document.querySelector('[data-hero-section]');
        const direct = hero.querySelector('[data-hero-copy]');
        const control = document.createElement('div');
        hero.append(control);
        const distance = MOTION_TOKENS.parallax.heroCopyY;
        gsap.to(control, {
          y: distance, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
        window.readSample = () => {
          const target = distance * Math.min(1, scrollY / hero.offsetHeight);
          const gap = el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42 - target);
          return [scrollY, gap(direct), gap(control)];
        };
      };
    `,
  },
  bundle: true, write: false, jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"development"' },
});
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
try {
  console.log('Browser', browser.version());
  const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
  await page.setContent('<style>body{margin:0}</style><div id="root"></div>');
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.waitForSelector('html.smooth-scroll-active');
  await page.evaluate(() => window.setupComparison());
  await page.mouse.move(200, 200);
  // ScrollTrigger bypasses numeric scrub during its first 500 ms.
  await page.waitForTimeout(750);
  const results = [];
  for (let trial = 1; trial <= 5; trial++) {
    await page.evaluate(() => {
      window.samples = [];
      const read = () => {
        window.samples.push(window.readSample());
        window.frame = requestAnimationFrame(read);
      };
      read();
    });
    await page.mouse.wheel(0, 480);
    await page.waitForFunction(() => scrollY >= 240);
    await page.mouse.wheel(0, -480);
    await page.waitForFunction(() => scrollY === 0 && !document.documentElement.classList.contains('lenis-scrolling'));
    const samples = await page.evaluate(() => {
      cancelAnimationFrame(window.frame);
      return window.samples;
    });
    const peak = i => Math.max(...samples.map(row => row[i]));
    assert.ok(peak(0) >= 240 && samples.at(-1)[0] === 0);
    results.push({ trial, samples: samples.length, peakScroll: peak(0),
      directGapPx: +peak(1).toFixed(3), numericGapPx: +peak(2).toFixed(3) });
    // Let the numeric tween settle before the next trial.
    await page.waitForFunction(() => window.readSample()[2] < 0.001);
  }
  console.table(results);
  assert.ok(results.every(r => r.numericGapPx > r.directGapPx),
    'Numeric scrub should trail direct scrub after ScrollTrigger startup');
} finally {
  await browser.close();
}
