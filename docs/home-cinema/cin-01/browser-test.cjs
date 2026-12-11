const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch(process.env.CIN_CHROME_CHANNEL ? {channel: process.env.CIN_CHROME_CHANNEL} : {});
  try {
    for (const [label, options] of [
      ['desktop', {viewport: {width: 1440, height: 900}}],
      ['mobile', {viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}],
      ['reduced', {reducedMotion: 'reduce'}]
    ]) {
      const page = await browser.newPage(options);
      await page.goto('http://127.0.0.1:8080/docs/home-cinema/cin-01/');
      const picture = page.getByRole('img');
      await picture.evaluate(img => img.decode());
      assert.equal(await picture.evaluate(img => img.naturalWidth), 250);
      assert.equal((await picture.boundingBox()).width, 250);
      await page.getByLabel("Inspecionar a 200%").check();
      const zoomWidth = (await picture.boundingBox()).width;
      if (label === "mobile") assert.ok(zoomWidth > 250 && zoomWidth < 500);
      else assert.equal(zoomWidth, 500);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const frame = await picture.getAttribute('src');
      if (label === 'reduced') {
        await page.waitForTimeout(350);
        assert.equal(frame, 'evidence/frame-01.png');
        assert.equal(await picture.getAttribute('src'), frame);
      } else {
        await page.waitForFunction(previous => document.querySelector('img').getAttribute('src') !== previous, frame);
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForFunction(() => document.querySelector('img').getAttribute('src') === 'evidence/frame-01.png');
      }
      await page.getByRole('link', {name:'Voltar à abertura'}).click();
      await page.locator('#inicio').waitFor({state:'visible'});
      await page.close();
      console.log(label + ' passed');
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
