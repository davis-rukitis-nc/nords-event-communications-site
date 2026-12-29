// Checks a running copy of the training pages: node tools/check.cjs http://localhost:8787/rrm-training/
// Needs Playwright (pnpm exec playwright install chromium). Run it before every release and after moving to another site.
'use strict';
const {chromium} = require('@playwright/test'), fs = require('fs');
const base = (process.argv[2] || 'http://localhost:8787/rrm-training/').replace(/\/?$/, '/');
(async () => {
  const proxy = process.env.HTTPS_PROXY && base.startsWith('https') ? {server: process.env.HTTPS_PROXY} : undefined;
  const browser = await chromium.launch({proxy}), problems = [], log = [];
  const open = async (width, address, height = 850) => {
    const context = await browser.newContext({viewport: {width, height}});
    context.on('response', r => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', x => problems.push(`${address}: ${x.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${address}: ${m.text().slice(0, 200)}`); });
    await page.goto(base + address, {waitUntil: 'networkidle'});
    return page;
  };
  const answer = async (page, answers) => { for (const a of answers) { await page.click(`[data-index="${a}"]`); await page.click('[data-action=next]'); } };
  const jobs = {
    'finder: every combination ends in a suitable plan': async () => {
      const page = await open(1280, '');
      const bad = await page.evaluate(() => { let n = 0; for (const l of ['lv', 'en']) { lang = l; for (let d = 0; d < 4; d++) for (let v = 0; v < 4; v++) for (let k = 0; k < 6; k++) { const m = match([d, v, k]), h = result([d, v, k]); if (!m.main || required[m.main.d][m.main.n] > volume[distances[d]][v] || m.fits !== (m.main.max <= k + 2) || /undefined|NaN/.test(h)) n++; } } return n; });
      if (bad) problems.push(bad + ' finder results are wrong');
    },
    'plan tables and calendar files match schedules.js': async () => {
      const page = await open(1280, '');
      const bad = await page.evaluate(async () => {
        const out = [], strip = s => s.replace(/[\s+.·\\,\u00a0]/g, '');
        for (const l of ['lv', 'en']) { lang = l; for (const k in schedules) {
          const p = plan(k), all = schedules[k][l].flat(), box = document.createElement('div'); box.innerHTML = planSheet(p);
          const cells = [...box.querySelectorAll('tbody td>span:last-child')].map(x => strip(x.textContent));
          all.forEach((s, i) => { if (s && s !== 'RACE' && cells[i] !== strip(s)) out.push(`table ${k} ${l} ${i}`); });
          for (const r of [false, true]) { rest = r; const res = await fetch(calendarFile(p)), text = (await res.text()).replace(/\r\n /g, ''), titles = [...text.matchAll(/^SUMMARY:(.*)$/gm)].map(x => strip(x[1])), want = all.filter(s => s || r);
            if (!res.ok || titles.length !== want.length || want.some((s, i) => s && s !== 'RACE' && titles[i] !== strip(s))) out.push(`calendar ${k} ${l} ${r}`); }
        } } return out; });
      problems.push(...bad);
    },
    'all PDFs draw in the viewer': async () => {
      const page = await open(1280, '');
      const keys = await page.evaluate(() => Object.keys(schedules).filter(k => pdfReady.includes(+k.split('-')[0])));
      for (const k of keys) for (const l of ['lv', 'en']) {
        await page.goto('about:blank'); await page.goto(`${base}?lang=${l}#view/${k}/pdf`); await page.waitForSelector('.view-pages canvas');
        const ink = await page.evaluate(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i + 2] < 200) n++; return n / (d.length / 4000); });
        if (ink < .1) problems.push(`PDF ${k} ${l} is blank`);
      }
      log.push(keys.length * 2 + ' PDFs drawn');
    },
    'visit on a computer': async () => {
      const page = await open(1280, '?lang=lv');
      await page.click('.find-cta .button'); await answer(page, [2, 0, 0]); await page.click('[data-pick]'); await page.click('.match-links a'); await page.waitForSelector('.catalogue');
      const [plan] = await Promise.all([page.context().waitForEvent('page'), page.click('.open-plan .red')]);
      await plan.waitForSelector('.view-pages canvas'); await plan.click('.view-tabs a:first-child'); await plan.waitForSelector('.sheet table'); await plan.click('.cal-link'); await plan.waitForSelector('.settings');
      await plan.click('[data-method=file]'); const [file] = await Promise.all([plan.waitForEvent('download'), plan.click('.settings>.button')]);
      if (!/BEGIN:VEVENT/.test(fs.readFileSync(await file.path(), 'utf8'))) problems.push('calendar download is empty');
    },
    'visit on a phone, coming from the marathon site': async () => {
      const page = await open(390, '?lang=en&solo#view/42-medium');
      await page.waitForSelector('.sheet table'); await page.click('.view-tabs a:last-child'); await page.waitForSelector('.view-pages canvas');
      const back = await page.getAttribute('.view-bar .icon-btn', 'href'); if (!back.startsWith('https://rimirigamarathon.com/en/')) problems.push('back arrow leads to ' + back);
    },
    'embed': async () => {
      const page = await open(789, 'embed/?lang=lv', 640); await answer(page, [3, 2, 2]);
      const [plan] = await Promise.all([page.context().waitForEvent('page'), page.click('.open-plan .red')]);
      await plan.waitForSelector('.sheet table,.view-pages canvas'); if (!plan.url().includes('solo')) problems.push('embed opens ' + plan.url());
      const head = (await page.request.get(base + 'embed/')).headers(), csp = head['content-security-policy'] || '';
      log.push('embed allowed on: ' + ((csp.match(/frame-ancestors ([^;]*)/) || [])[1] || 'ANY SITE (no frame-ancestors header)'));
    },
    'nothing wider than the screen': async () => {
      const page = await open(1280, '');
      for (const w of [320, 390, 721, 768, 899, 1100, 1440]) for (const h of ['', '#plans/21', '#finder', '#view/42-advanced/table', '#view/42-advanced/pdf', '#calendar/10-easy']) {
        await page.setViewportSize({width: w, height: 800}); await page.goto('about:blank'); await page.goto(`${base}?lang=${w % 20 ? 'en' : 'lv'}${h}`); await page.waitForSelector('main');
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) problems.push(`${over}px too wide at ${w} ${h}`);
      }
    }
  };
  await Promise.all(Object.entries(jobs).map(([name, run]) => run().then(() => log.push('done: ' + name), x => problems.push(`${name}: ${x.message.slice(0, 300)}`))));
  console.log(log.join('\n')); console.log(problems.length ? 'PROBLEMS\n' + [...new Set(problems)].join('\n') : 'No problems found.');
  await browser.close(); process.exit(problems.length ? 1 : 0);
})();
