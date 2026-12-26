const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    await Promise.all(
      [320, 390, 1366].map(async (width) => {
        const p = await browser.newPage({
          viewport: { width, height: 800 },
          hasTouch: width < 500,
        });
        p.setDefaultTimeout(10000);
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        const button = (name) => p.getByRole('button', { name, exact: true });
        const go = async (path) => {
          await p.goto('http://127.0.0.1:5198' + path);
          await p.locator('h1').first().waitFor();
        };
        await go('/');
        await button('I am 18 or older').click();
        await p.getByRole('link', { name: 'My history' }).first().waitFor();
        for (let path of [
          '/',
          '/lessons',
          '/history',
          '/search',
          '/surveys',
          '/sources',
          '/settings',
          '/privacy',
          '/about',
          ...['stage', 'ask', 'overthinking'].flatMap((id) =>
            [
              '',
              '/story',
              '/exercise',
              '/practice',
              '/why',
              '/write',
              '/done',
            ].map((s) => '/path/' + id + s),
          ),
        ]) {
          await go(path);
          await p.evaluate(() => document.fonts.ready);
          const extra = await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          );
          assert.equal(extra, 0, `Overflow at ${width} on ${path}`);
          if (path.endsWith('/story')) {
            await button('Play illustrated scene').click();
            await button('Turn sound on').click();
            for (const voice of ['male', 'female']) {
              if (voice === 'female') {
                await p.getByLabel('Narration voice').selectOption(voice);
                await button('Play story').click();
              }
              await p.waitForFunction(() => {
                let a = document.querySelector('audio');
                return !a.paused && !a.muted && a.currentTime > 0.3;
              });
              await button('Pause story').click();
              await button('Next scene').click();
            }
            await button('Previous scene').click();
            await p.getByLabel('Playback speed').selectOption('1.25');
            await button('Captions').click();
            await button('Captions').click();
            await p
              .getByRole('link', { name: 'Go to exercise', exact: true })
              .click();
            await p.waitForURL('**/exercise');
            await button('Back').click();
            await p.waitForURL('**/story');
          }
        }
        await go('/search');
        const search = p.getByRole('searchbox');
        await search.fill('Toronto');
        await button('Save resource').click();
        await p.getByRole('link', { name: /Toronto/ }).click();
        await button('Back').click();
        assert.equal(await search.inputValue(), 'Toronto');
        await p.reload();
        await button('Saved only (1)').click();
        await button('Remove bookmark').click();
        await go('/lessons');
        await p.locator('summary').filter({ hasText: 'Read and try' }).first().click();
        await p
          .getByRole('link', { name: 'Home', exact: true })
          .first()
          .click();
        await p.getByRole('link', { name: 'My history' }).first().click();
        await p.getByRole('link', { name: 'Exam pressure' }).waitFor();
        assert.deepEqual(errors, []);
        console.log(width, '30 pages passed');
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
