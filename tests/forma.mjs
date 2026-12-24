import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright'

test('Forma keeps the print with its link across navigation and layout changes', async t => {
  const { outputFiles } = await build({
    entryPoints: ['examples/forma/base.jsx'], bundle: true, write: false,
    outfile: 'forma.js', jsx: 'automatic',
  })
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  const html = '<!doctype html><meta charset="utf-8"><style>' +
    outputFiles.find(f => f.path.endsWith('.css')).text +
    '</style><div id="root"></div><script>' +
    outputFiles.find(f => f.path.endsWith('.js')).text.replaceAll('</script', '<\\/script') + '</script>'
  await page.route('https://forma.test/**', route => route.fulfill({ contentType: 'text/html', body: html }))

  async function check(index) {
    await page.waitForFunction(i => {
      const link = document.getElementById('edition-' + i)
      if (!link || document.activeElement !== link) return false
      const card = link.closest('article').getBoundingClientRect()
      const frame = document.querySelector('#window').getBoundingClientRect()
      const top = document.querySelector('header').getBoundingClientRect().bottom
      const visible = b => b.left >= frame.left - 1 && b.right <= frame.right + 1 &&
        b.top >= top - 1 && b.bottom <= innerHeight + 1
      return visible(link.getBoundingClientRect()) && (card.height > innerHeight - top || visible(card))
    }, index, { timeout: 2500 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }

  for (const [width, height] of [[760, 620], [390, 844], [390, 195], [1280, 800]]) {
    await page.setViewportSize({ width, height })
    await page.goto('https://forma.test/' + width + '-' + height + '#edition-3')
    await check(3)
  }
  await page.keyboard.press('Shift+Tab')
  await check(2)
  await page.keyboard.press('Tab')
  await check(3)
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion })
    await page.waitForFunction(reduced => (getComputedStyle(document.querySelector('#stage')).position === 'sticky') !== reduced,
      reducedMotion === 'reduce', { timeout: 2500 })
    await check(3)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await check(3)
})
