import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { preview } from 'vite';
import { chromium, firefox, webkit } from 'playwright';

// Exercise the actual build (including public/ copy) at both a domain root and a subpath.
const engines = { chromium, firefox, webkit };
const files = [
  ...((await readdir('public/pet')).filter(name => /\.(?:png|gif|webp)$/i.test(name))),
  ...((await readdir('public/pet/characters')).filter(name => /\.(?:png|gif|webp)$/i.test(name)).map(name => `characters/${name}`))
];
assert.ok(files.length >= 16, 'pet artwork is present in the source tree');
for (const prefix of ['/', '/course/']) {
  const server = await preview({ base: prefix, preview: { host: '127.0.0.1', port: 0, strictPort: false }, logLevel: 'error' });
  const base = `http://127.0.0.1:${server.httpServer.address().port}${prefix}`;
  try {
    for (const name of (process.env.BROWSERS || 'chromium,firefox,webkit').split(',')) {
      assert.ok(engines[name], `Unknown browser: ${name}`);
      const options = name === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {};
      const browser = await engines[name].launch(options);
      try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        await page.goto(base, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => { const art = document.querySelector('#petArt'); return art?.complete && art.naturalWidth > 0; });
        assert.equal(await page.locator('#petImageFallback').isHidden(), true);
        for (const file of files) {
          const response = await page.request.get(new URL(`pet/${file}`, base).href);
          assert.equal(response.status(), 200, `${prefix}${file} HTTP status`);
          assert.match(response.headers()['content-type'] || '', /^image\//, `${prefix}${file} must not be a fallback HTML page`);
          const decoded = await page.evaluate(src => new Promise(resolve => { const image = new Image(); image.onload = () => resolve(image.naturalWidth > 0 && image.naturalHeight > 0); image.onerror = () => resolve(false); image.src = src; }), new URL(`pet/${file}`, base).href);
          assert.equal(decoded, true, `${prefix}${file} should decode`);
        }
        // Missing assets must show a usable fallback and recover on character change.
        await page.route('**/pet/**', route => route.fulfill({ status: 404, body: 'Not found' }));
        await page.reload({ waitUntil: 'networkidle' });
        await page.waitForSelector('#petImageFallback:not([hidden])');
        assert.equal(await page.locator('#petArt').isHidden(), true);
        await page.locator('#petCharacter').click({ force: true });
        assert.equal(await page.locator('#petBubble').isVisible(), true);
        await page.unroute('**/pet/**');
        await page.evaluate(() => { const select = document.querySelector('#petSelect'); select.value = 'miku'; select.dispatchEvent(new Event('change')); });
        await page.waitForFunction(() => { const art = document.querySelector('#petArt'); return art.complete && art.naturalWidth > 0 && !art.hidden; });
        assert.equal(await page.locator('#petImageFallback').isHidden(), true);
        await page.close();
        console.log(`PASS ${name} built assets at ${prefix}`);
      } finally { await browser.close(); }
    }
  } finally { await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve())); }
}
