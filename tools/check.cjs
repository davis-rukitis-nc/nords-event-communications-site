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
    'finder: every combination keeps the chosen distance and says what the plan takes': async () => {
      const page = await open(1280, '');
      const bad = await page.evaluate(() => {
        const out = [];
        for (const l of ['lv', 'en']) { lang = l; for (let d = 0; d < 4; d++) for (let v = 0; v < 4; v++) for (let k = 0; k < 6; k++) {
          finder = {answers: [d, v, k], choice: null, pick: ''};
          const m = match([d, v, k]), h = result([d, v, k]), goal = distances[d], needs = required[goal][m.main.n], runs = volume[goal][v], say = x => out.push(`finder ${l} ${goal} km, answer ${v + 1}, ${k + 2} days: ${x}`);
          if (m.main.d !== goal) say('gives ' + m.main.key);
          if (/undefined|NaN/.test(h)) say('broken text');
          if (m.fits !== (needs <= runs && m.main.max <= k + 2)) say(`calls ${m.main.key} ${m.fits ? '' : 'not '}a fit`);
          if (needs > runs && !h.includes(needs + ' km')) say('does not say how much running it takes');
          if (m.main.max > k + 2 && !h.includes(m.main.daysText + (l === 'lv' ? ' dien' : ' days'))) say('does not say how many days it takes');
          if (m.keys.some(x => distances.indexOf(plan(x).d) < d - 1 && needs <= runs)) say('offers a much shorter distance: ' + m.keys);
        } }
        return out;
      });
      problems.push(...bad.slice(0, 6), ...(bad.length > 6 ? [`and ${bad.length - 6} more finder results`] : []));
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
      await page.click('.find-cta .button'); await answer(page, [2, 0, 0]); await page.click('[data-pick]'); await page.click('.match-links a'); await page.waitForSelector('.catalogue'); await page.click('[data-distance="21"]');
      await page.click('.open-plan .red');
      await page.waitForSelector('.view-pages canvas'); await page.click('.view-tabs a:first-child'); await page.waitForSelector('.sheet table'); await page.click('.cal-link'); await page.waitForSelector('.settings');
      await page.click('[data-method=file]'); const [file] = await Promise.all([page.waitForEvent('download'), page.click('.settings>.button')]);
      if (!/BEGIN:VEVENT/.test(fs.readFileSync(await file.path(), 'utf8'))) problems.push('calendar download is empty');
    },
    'plans open in the same tab and language, and the finder keeps its answers': async () => {
      for (const l of ['lv', 'en']) {
        const page = await open(1280, '?lang=' + l, 700), tabs = () => page.context().pages().length;
        const opened = async from => { await page.waitForSelector('.view-bar'); const now = await page.evaluate(() => document.documentElement.lang); if (now !== l || !page.url().includes('lang=' + l) || tabs() > 1) problems.push(`plan from ${from}: wanted ${l} in the same tab, got ${now} in ${tabs()} tab(s), ${page.url()}`); };
        await page.click('[data-distance="42"]'); if (!page.url().includes('lang=' + l)) problems.push('choosing a distance drops the language: ' + page.url());
        const links = await page.$$eval('a[href^="#"]', all => all.map(a => a.href)); for (const x of links) if (!x.includes('lang=' + l)) problems.push(`link loses the language in a new tab: ${x}`);
        await page.click('.card .open-plan .red'); await opened('the list'); await page.click('.view-bar .icon-btn'); await page.waitForSelector('.catalogue');
        await page.click('.find-cta .button'); await answer(page, [3, 2, 2]); await page.click('.open-plan .red'); await opened('the finder');
        await page.click('.view-bar .icon-btn'); await page.waitForSelector('.matched');
        await page.click('.open-plan .red'); await opened('the finder again'); await page.goBack(); await page.waitForSelector('.matched');
        await page.goto('about:blank'); await page.goto(`${base}?lang=${l}#finder`, {waitUntil: 'networkidle'}); await page.waitForTimeout(300);
        const down = await page.evaluate(() => scrollY); if (down) problems.push(`finder opens ${down}px down the page`);
        await page.goto('about:blank'); await page.goto(`${base}?lang=${l}#calendar/42-medium`); await page.click('.cal-intro .inline'); await opened('the calendar page');
      }
    },
    'visit on a phone, coming from the marathon site': async () => {
      const page = await open(390, '?lang=en&solo#view/42-medium');
      await page.waitForSelector('.sheet table'); await page.click('.view-tabs a:last-child'); await page.waitForSelector('.view-pages canvas');
      const back = await page.getAttribute('.view-bar .icon-btn', 'href'); if (!back.startsWith('https://rimirigamarathon.com/en/')) problems.push('back arrow leads to ' + back);
    },
    'embed': async () => {
      const page = await open(789, 'embed/?lang=lv', 640); await answer(page, [3, 2, 2]);
      const target = await page.getAttribute('.open-plan .red', 'target'); if (target !== '_top') problems.push('embed opens plans in ' + target);
      await page.click('.open-plan .red'); await page.waitForSelector('.sheet table,.view-pages canvas'); if (!page.url().includes('solo')) problems.push('embed opens ' + page.url());
      const head = (await page.request.get(base + 'embed/')).headers(), csp = head['content-security-policy'] || '';
      log.push('embed allowed on: ' + ((csp.match(/frame-ancestors ([^;]*)/) || [])[1] || 'ANY SITE (no frame-ancestors header)'));
    },
    'counting: only on the live address, two details at most, nothing personal': async () => {
      // Shows this copy under the live address and catches what would be sent, so the real numbers stay clean.
      const quiet = await open(1280, '?lang=lv'); if (await quiet.evaluate(() => 'va' in window)) { if (!base.includes('//www.necom.lv/')) problems.push('counting is on outside the live address'); }
      const context = await browser.newContext({viewport: {width: 1280, height: 850}}), page = await context.newPage(); page.setDefaultTimeout(15000);
      await context.route('https://www.necom.lv/**', async route => {
        const url = new URL(route.request().url()); if (url.pathname.startsWith('/_vercel/')) return route.fulfill({contentType: 'text/javascript', body: ''});
        const answer = await context.request.get(new URL(base).origin + url.pathname + url.search); return route.fulfill({status: answer.status(), headers: {'content-type': answer.headers()['content-type'] || ''}, body: await answer.body()});
      });
      const sent = async () => page.evaluate(() => (window.vaq || []).map(x => x[1]));
      await page.goto('https://www.necom.lv/rrm-training?lang=lv#finder'); await answer(page, [3, 1, 1]); await page.click('.open-plan .red'); await page.waitForSelector('.view-bar'); await page.click('.view-tabs a:first-child'); await page.waitForSelector('.sheet table');
      await page.click('.cal-link'); await page.waitForSelector('.settings'); await page.click('[data-method=file]'); const [file] = await Promise.all([page.waitForEvent('download'), page.click('.settings>.button')]); await file.cancel();
      const events = await sent(), want = ['Finder started {"distance":"42 km"}', 'Finder result {"answers":"42 km, 20–40 km, 3 days","plan":"42-medium-lv"}', 'Plan opened {"plan":"42-medium-lv","from":"app"}', 'Calendar added {"plan":"42-medium-lv","to":"File"}'];
      const got = events.map(e => e.name + ' ' + JSON.stringify(e.data));
      if (got.join('|') !== want.join('|')) problems.push('counts are off: ' + got.join(' | '));
      if (events.some(e => Object.keys(e.data).length > 2)) problems.push('an event has more than two details');
      if ((await context.cookies()).length || await page.evaluate(() => localStorage.length + sessionStorage.length)) problems.push('something is stored in the browser');
      log.push('counted: ' + got.join(' | ')); await context.close();
    },
    'the longest result fits the frame on the marathon site': async () => {
      // Sizes of the iframe there on phones from 320 to 390 px and on a computer.
      for (const [w, h] of [[280, 730], [335, 730], [350, 730], [788, 640]]) for (const l of ['lv', 'en']) for (const v of [0, 1]) {
        const page = await open(w, 'embed/?lang=' + l, h); await answer(page, [3, v, 1]);
        const over = await page.$eval('.find-panel', e => e.scrollHeight - e.clientHeight); if (over > 0) problems.push(`embed result is ${over}px too tall at ${w}x${h} ${l}, answer ${v + 1}`);
        await page.context().close();
      }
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
