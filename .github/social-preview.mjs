/**
 * Generates .github/social-preview.png — the image GitHub shows when this repo is
 * shared on social, in chat and in search previews.
 *
 * 1280x640 at deviceScaleFactor 1. Do not render at 2x: GitHub caps the upload at
 * 1MB and the extra pixels buy nothing at this display size.
 *
 * There is no API for uploading it. Settings -> General -> Social preview.
 *
 * Playwright is not a dependency of a Shopify theme, so point at an install elsewhere:
 *   PLAYWRIGHT_PATH="/path/to/node_modules/playwright/index.js" node .github/social-preview.mjs
 */

import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const pw = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = pw.chromium ? pw : pw.default;

const hero = readFileSync(join(here, 'screenshots/hero.jpg')).toString('base64');

const html = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@500&display=swap">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1280px; height: 640px; overflow: hidden; background: #eceef2; color: #111418; font-family: Barlow, sans-serif; }
  .card { position: relative; width: 1280px; height: 640px; padding: 56px 0 0 64px; }
  .kicker { font-size: 24px; font-weight: 500; color: #d10024; }
  h1 { margin-top: 6px; font-size: 92px; line-height: 1; font-weight: 600; letter-spacing: -.02em; }
  p { width: 400px; margin-top: 18px; font-size: 27px; line-height: 1.35; }
  dl { display: grid; grid-template-columns: 1fr 1fr; width: 400px; margin-top: 40px; border: 1px solid #c9ced6; background: #fff; }
  dl div { display: flex; flex-direction: column-reverse; padding: 14px 18px; border: 1px solid #c9ced6; margin: -1px 0 0 -1px; }
  dd { font: 500 46px/1 'Barlow Condensed'; }
  dt { font-size: 18px; color: #4b525c; }
  .shot { position: absolute; left: 520px; top: 56px; width: 860px; height: 700px; border: 1px solid #c9ced6; border-radius: 6px;
          background: url(data:image/jpeg;base64,${hero}) no-repeat 0 0 / 1010px auto; }
</style>
<div class="card">
  <div class="kicker">Free Shopify theme</div>
  <h1>Electro</h1>
  <p>For products people compare by the numbers.</p>
  <dl><div><dt>Styles</dt><dd>3</dd></div><div><dt>Theme blocks</dt><dd>18</dd></div><div><dt>Dependencies</dt><dd>0</dd></div><div><dt>Download</dt><dd>125 KB</dd></div></dl>
  <div class="shot"></div>
</div>`;

const tmp = join(here, '.social-preview.tmp.html');
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
await page.goto('file://' + tmp, { waitUntil: 'load' });
await page.evaluate(async () => { await document.fonts.ready; });
await page.waitForTimeout(500);
await page.screenshot({ path: join(here, 'social-preview.png') });
await browser.close();
unlinkSync(tmp);
console.log('wrote .github/social-preview.png (1280x640)');
