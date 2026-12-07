import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium, firefox, webkit } from 'playwright';

// Run in CI with all three engines; local environments may select installed engines.
const engines = { chromium, firefox, webkit };
const requested = (process.env.BROWSERS || 'chromium,firefox,webkit').split(',');
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
try {
  for (const name of requested) {
    assert.ok(engines[name], `Unknown browser: ${name}`);
    const options = name === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {};
    const browser = await engines[name].launch(options);
    try {
      for (const viewport of [{ width: 320, height: 700 }, { width: 390, height: 844 }, { width: 1280, height: 900 }]) {
        const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(() => {
          const NativeWorker = window.Worker; window.activeTestWorkers = 0;
          window.Worker = class extends NativeWorker {
            constructor(...args) { super(...args); window.activeTestWorkers++; this.testTerminated = false; }
            terminate() { if (!this.testTerminated) { this.testTerminated = true; window.activeTestWorkers--; } return super.terminate(); }
          };
        });
        await page.goto(base, { waitUntil: 'networkidle' });
        await page.waitForSelector('#petCharacter');
        await page.waitForFunction(() => { const art = document.querySelector('#petArt'); return art.complete && art.naturalWidth > 0; });
        for (const view of ['home', 'learn', 'codelib', 'cheatsheet', 'translator', 'playground', 'roadmap', 'guides', 'about']) {
          await page.evaluate(view => document.querySelector(`#navRail [data-view="${view}"]`).click(), view);
          const overflow = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, elements: [...document.querySelectorAll('body *')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right).slice(0, 12).map(el => ({ tag: el.tagName, class: el.className?.baseVal ?? el.className, id: el.id, right: el.getBoundingClientRect().right })) }));
          assert.ok(overflow.scroll <= overflow.width + 1, `${name} ${viewport.width} ${view} overflow: ${JSON.stringify(overflow)}`);
        }
        if (viewport.width === 1280) {
          for (let i = 0; i < 3; i++) {
            await page.evaluate(() => document.querySelector('#navRail [data-view="playground"]').click());
            await page.waitForSelector('#editorMount .cm-editor');
            await page.waitForFunction(() => !document.querySelector('#view-playground').classList.contains('workspace-busy'));
            // 离开发生在预览保存、文件读取或动态加载的异步间隙。
            await page.evaluate(() => { document.querySelector('#previewRun').click(); document.querySelector('#navRail [data-view="home"]').click(); });
            await page.waitForFunction(() => document.querySelector('#view-playground').children.length === 0);
          }
          await page.evaluate(() => document.querySelector('#navRail [data-view="playground"]').click());
          await page.waitForSelector('#editorMount .cm-editor');
          await page.waitForFunction(() => !document.querySelector('#view-playground').classList.contains('workspace-busy'));
          await page.evaluate(() => document.querySelector('#previewRun').click());
          await page.waitForFunction(() => document.querySelector('#runStatus').textContent === '预览已更新', null, { timeout: 30000 });
          assert.ok(await page.evaluate(() => window.activeTestWorkers > 0), '预览编译器启动 worker');
          await page.evaluate(() => document.querySelector('#navRail [data-view="home"]').click());
          await page.waitForFunction(() => document.querySelector('#view-playground').children.length === 0 && window.activeTestWorkers === 0, null, { timeout: 30000 });
        }
        assert.equal(await page.locator('#lettersTab').isVisible(), true, `${name} ${viewport.width} paper entry`);
        if (viewport.width > 860) {
          await page.locator('#lettersNav').click();
          assert.equal(await page.locator('#lettersDrawer').isVisible(), true);
          await page.locator('#lettersClose').click();
        }
        await page.locator('#lettersTab').click();
        assert.equal(await page.locator('.letter-paper').count(), 18);
        assert.equal(await page.locator('#lettersDrawer').isVisible(), true);
        const rect = await page.locator('#lettersDrawer').boundingBox();
        assert.ok(rect.x >= 0 && rect.x + rect.width <= viewport.width + 1, `${name} drawer overflow`);
        const headerBefore = await page.locator('.letters-top').boundingBox();
        await page.locator('.letters-scroll').evaluate(element => { element.scrollTop = 800; });
        assert.ok(await page.locator('.letters-scroll').evaluate(element => element.scrollTop > 0), '信纸内容可滚动');
        const headerAfter = await page.locator('.letters-top').boundingBox();
        assert.ok(Math.abs(headerBefore.y - headerAfter.y) < 1, '滚动时标题位置保持不变');
        assert.equal(await page.evaluate(() => {
          const top = document.querySelector('.letters-top').getBoundingClientRect();
          return !!document.elementFromPoint(top.left + 5, top.top + 5)?.closest('.letters-top');
        }), true, '标题上方没有露出滚动内容');

        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#lettersOverlay').isHidden(), true);
        await page.locator('#petCharacter').click({ button: 'right', force: true });
        await page.locator('#petHide').click();
        assert.equal(await page.locator('#lettersDrawer').isVisible(), true);
        assert.equal(await page.locator('#petRestore').isVisible(), true);
        await page.locator('#petRestore').click();
        assert.equal(await page.locator('#lettersOverlay').isHidden(), true);
        assert.equal(await page.locator('#petCharacter').isVisible(), true);
        await page.locator('#petBubbleClose').click();
        await page.evaluate(() => document.querySelector('#navRail [data-view="guides"]').click());
        await page.locator('.guide-panel').nth(5).locator('summary').evaluate(element => element.scrollIntoView({ block: 'center' }));
        await page.locator('.guide-panel').nth(5).locator('summary').click({ position: { x: 25, y: 20 } });
        assert.ok((await page.locator('#view-guides').innerText()).includes('东北、西北'));
        await page.locator('#languageToggle').click();
        await page.waitForFunction(() => document.documentElement.lang === 'zh-Hant-TW');
        await page.locator('#lettersTab').click();
        await page.waitForFunction(() => document.querySelector('#lettersTitle').textContent.includes('給你的一封信'));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
        assert.deepEqual(errors, []);
        await page.close();
        console.log(`PASS ${name} ${viewport.width}x${viewport.height}`);
      }
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
