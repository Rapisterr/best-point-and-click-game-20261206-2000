// take-shots.mjs — open game/ in headless Chrome at 1280x480, wait for the
// staged scene to paint (window.__shotReady), save a JPEG per shots.json.
// Usage: node take-shots.mjs <port> — serve.ts must be running on that port.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// playwright-core lives in the shared shot tooling, not in this repo:
// PLAYWRIGHT_CORE names its package dir (default: the bare package name).
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');

const ENTRY = resolve(fileURLToPath(new URL('.', import.meta.url)));
const port = process.argv[2] ?? '8080';
const shots = JSON.parse(readFileSync(join(ENTRY, 'shots.json'), 'utf8'));
const executablePath = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';

const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
  page.on('console', (message) => {
    if (message.type() === 'error') console.log('CONSOLE ERROR:', message.text());
  });
  page.on('pageerror', (error) => console.log('PAGE ERROR:', String(error)));
  await page.goto(`http://localhost:${port}/${shot.query}`, { waitUntil: 'load' });
  try {
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  } catch {
    console.log(`${shot.name}: __shotReady never set — saving what is there`);
  }
  await page.waitForTimeout(300);
  const out = join(ENTRY, 'screenshots', shot.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
  console.log(`${shot.name}: saved -> ${out}`);
  await page.close();
}
await browser.close();
console.log('done');
