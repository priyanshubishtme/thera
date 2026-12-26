const assert = require('node:assert/strict');
const port = Number(process.env.THERA_TEST_PORT || 5198);
assert.ok(Number.isInteger(port) && port>0 && port<65536);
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
          await p.goto('http://127.0.0.1:' + port + path);
          await p.locator('h1').first().waitFor();
        };
        await go('/');
        await button('I am 18 or older').click();
        await p.getByRole('link', { name: 'My history' }).first().waitFor();
        for (let path of [
          '/',
          '/lessons',
          '/history',
          '/journal',
          '/community',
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
          if (path.endsWith('/why')) {
            await button('Watch film').click();
            await button('Pause film').click();
            await p.locator('fieldset button').first().click();
            await p.locator('fieldset button[aria-pressed="true"]').waitFor();
          }
          if (path.endsWith('/exercise')) {
            await p.getByRole('button',{name:/Little time/}).click();
            await p.getByRole('checkbox').first().check();
            await p.getByRole('button',{name:/No speaking/}).click();
            assert.equal(await p.getByRole('checkbox').first().isChecked(), false);
          }
          if (path.endsWith('/write')) {
            await button('Write without saving').click();
            await p.locator('#main aside button').first().click();
            assert.ok(await p.getByRole('textbox').inputValue());
            await button('Return to saved note').click();
            assert.equal(await p.getByRole('textbox').inputValue(), '');
          }
          if (path.endsWith('/story')) {
            assert.equal(await p.getByLabel('Playback speed').inputValue(), '1');
            await button('Bright').click();
            await p.locator('[data-tone="bright"]').waitFor();
            await button('Soft').click();
            await p.locator('[data-tone="settle"]').waitFor();
            await button('Play film').click();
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
              await p.waitForFunction(()=>{
              const film=document.querySelector('video');
              return film && !film.paused && Math.abs(film.currentTime-document.querySelector('audio').currentTime)<0.55;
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
        const missing='**/lessons/female/exam-pressure.mp3';
        await p.route(missing,route=>route.abort());
        await go('/lessons/exam-pressure');
        await button('Play film').click();
        await button('Retry audio').waitFor();
        await p.waitForFunction(()=>Number(document.querySelector('input[type=range]').value)>.2);
        await button('Pause film').click();
        await p.unroute(missing);
        await button('Retry audio').click();
        await p.waitForFunction(()=>!document.querySelector('audio').paused);
        if(width<500){
          await button('Go to the question and exercise').click();
          assert.ok(await p.locator('audio').first().evaluate(el=>el.paused));
          assert.equal(await p.evaluate(()=>document.activeElement.id),'lesson-question');
        }else await button('Pause lesson').click();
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
        assert.equal(await p.locator('article').count(), 9);
        await p.getByRole('link',{name:'Watch film'}).first().click();
        await button('Pause film').click();
        await button('Back').click();
        for (let i = 0; i < 9; i++) {
          await p.getByRole('link',{name:'Listen to lesson'}).nth(i).click();
          await p.waitForURL('**/lessons/*');
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
          for (const voice of ['female','male']) {
            if(voice==='male') {
              await p.getByLabel('Lesson voice').selectOption(voice);
              await button('Listen to lesson').click();
            }
            await p.waitForFunction(()=>{
              const el=document.querySelector('audio');
              return el.currentTime>0.15 && !el.muted && !el.paused;
            });
            await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0.04);
            await button('Pause lesson').click();
            const chapters=p.getByRole('navigation',{name:'Film chapters'}).getByRole('button');
            assert.equal(await chapters.count(),3);
            await chapters.last().click();
            await p.waitForFunction(()=> {
              const video=document.querySelector('video');
              return !video.seeking && video.currentTime>14 && video.currentTime<video.duration &&
                document.querySelector('.film-subtitle')?.textContent.includes('?');
            });
            await chapters.first().click();
            await p.waitForFunction(()=>document.querySelector('video').currentTime<.1);
            for(const option of [0,1]){
              await p.locator('fieldset button').nth(option).click();
              await p.waitForFunction(index=>{
                const el=document.querySelectorAll('audio')[1];
                return el.src.endsWith('-'+index+'.mp3') && el.currentTime>0.08 && !el.paused;
              },option);
              if(i===0 && option===0){
                await button('Pause feedback').click();
                const feedback=p.locator('audio').nth(1);
                const paused=await feedback.evaluate(el=>el.currentTime);
                await button('Resume feedback').click();
                await p.waitForFunction(time=>{
                  const el=document.querySelectorAll('audio')[1];
                  return !el.paused && el.currentTime>time;
                },paused);
                await button('Pause film').click();
                assert.ok(await feedback.evaluate(el=>el.paused));
              }
              await button('Try again').click();
            }
          }
          if(i===0){
            const url=p.url();
            await button('Try a guided exercise').click();
            await button('Next step').click();
            await button('Next step').click();
            await button('Finish exercise').click();
            await p.getByText('Exercise complete',{exact:true}).waitFor();
            assert.equal(p.url(),url);
            await button('Close exercise').click();
            assert.ok(await p.locator('audio').first().evaluate(el=>el.paused));
          }
          await button('Back').click();
        }
        await p.getByRole('link',{name:'Read and try'}).first().click();
        await p
          .getByRole('link', { name: 'Home', exact: true })
          .first()
          .click();
        await p.getByRole('link', { name: 'My history' }).first().click();
        await p.getByRole('link', { name: 'Exam pressure', exact: true }).waitFor();
        await p.getByText('Keep this history on this browser').click();
        await p.reload();
        await p.getByText(/Lesson audio played ·/).first().waitFor();
        await p.getByText('Keep this history on this browser').click();
        await p.reload();
        await p.getByText(/Play a story, explore/).waitFor();
        await p.emulateMedia({reducedMotion:'reduce'});
        await go('/path/stage/story');
        const frame=p.locator('.cinema [data-shot]');
        await frame.waitFor();
        assert.equal(await frame.getAttribute('data-shot'),'0');
        for(let i=1;i<=5;i++){
          await button('Next scene').click();
          assert.equal(await frame.getAttribute('data-shot'),String(2*i));
        }
        assert.equal(await p.locator('.cinema video').count(),0);
        await go('/lessons/request');
        await button('Forward 5 seconds').click();
        await p.getByText('2x = 12   →   x = 6').waitFor();
        await p.waitForFunction(()=>document.querySelector('.cinema [data-shot] img')?.naturalWidth>0);
        assert.deepEqual(errors, []);
        console.log(width, '41 pages passed');
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
