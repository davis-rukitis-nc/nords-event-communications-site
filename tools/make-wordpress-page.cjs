// Makes two whole pages for rimirigamarathon.com, one block per language: the Elektrum training plans and the group runs.
//   node tools/make-wordpress-page.cjs <folder>
// The training plans page introduces the app and hands over to it: the finder first, then the distances, group runs and tips.
// That site takes no scripts or <style> tags, so each file is one line with inline styles.
'use strict';
const fs = require('fs'), out = process.argv[2], APP = 'https://www.necom.lv/rrm-training';
fs.mkdirSync(out, {recursive: true});
const INK = 'color:#080808', FONT = 'font-family:inherit', RADIUS = 'border-radius:16px';
const H2 = `margin:0 0 10px;padding:0;border:0;${FONT};font-size:32px;font-size:clamp(27px,3.6vw,38px);line-height:1.1;${INK}`;
const H3 = `margin:0;padding:0;border:0;${FONT};font-size:24px;font-size:clamp(21px,2.2vw,25px);line-height:1.15;${INK}`;
const P = `margin:0;padding:0;${FONT};font-size:17px;font-size:clamp(16px,1.4vw,18px);line-height:1.55;${INK}`;
const GAP = 'padding:56px 0 0;padding:clamp(44px,6vw,64px) 0 0';
const PHOTO = 'https://rimirigamarathon.com/wp-content/uploads/2023/03/LV1_6397-scaled-aspect-ratio-1920-1011-1440x756.jpg';
const T = {
  lv: {
    find: ['Atrodi savu plānu', 'Atbildi uz trim jautājumiem, atver savu plānu un pievieno treniņus kalendāram.', 'Atrodi savu treniņu plānu'],
    know: 'Jau zini savu distanci?', open: 'Skatīt plānus',
    distances: [
      [6, 'Elektrum 6 km', '8 nedēļas, sākums 22.&nbsp;martā', 'Arī iesācējiem'],
      [10, '10 km', '8 vai 12 nedēļas, sākums no 22.&nbsp;februāra', 'Arī iesācējiem'],
      [21, 'Pusmaratons', '20 nedēļas, sākums 28.&nbsp;decembrī', 'Ja nedēļā jau noskrien vismaz 20&nbsp;km'],
      [42, 'Maratons', '20 nedēļas, sākums 28.&nbsp;decembrī', 'Ja nedēļā jau noskrien vismaz 40&nbsp;km']],
    group: ['Elektrum enerģiskie treniņi', 'Skrien kopā ar mums! Bezmaksas koptreniņi Mežaparkā notiek katru svētdienu plkst.&nbsp;10.00, no 28.&nbsp;februāra līdz Rimi Rīgas maratonam. Gaidīti arī iesācēji.', 'Vairāk par koptreniņiem', 'https://rimirigamarathon.com/lv/elektrum-energiskie-trenini/', 'Skrējēji koptreniņā Mežaparkā'],
    before: 'Pirms sāc trenēties',
    tips: [
      ['Ja ārā ir sals, slidens vai daudz sniega', 'Paātrinājumus vai tempa skrējienus nav ieteicams skriet tad, ja temperatūra ir zem nulles grādiem un ir slidens vai sasnidzis daudz sniega. Ja laika apstākļi nav piemēroti, tad paātrinājumus vai tempa treniņu aizvieto ar vieglu skrējienu.'],
      ['Pielāgo plānu sev', 'Ir teiciens, ka tas, kas der visiem, neder nevienam. Katrs skrējējs ir atšķirīgs, ar savu skriešanas pieredzi, izpratni un pieeju, tāpēc treniņu plāna uzdevumus nedrīkst uztvert dogmatiski.'],
      ['Sāc ar to, kad un ko skriet', 'Vispirms pievērs uzmanību tam, kad ir paredzēts tempa treniņš un kad garais treniņš, un tikai pēc tam kilometru skaitam. Plāns dod ieskatu nepieciešamajā treniņu pieejā un kalpo kā atskaites punkts. Tas nenozīmē, ka noteikts kilometru skaits dos noteiktu rezultātu.'],
      ['Seko līdzi pašsajūtai', 'Vēro nogurumu, enerģijas līmeni (cik produktīvi vari aizvadīt dienu), miegu un ēstgribu. Ja nogurums kļūst pastāvīgs, samazini slodzi. Iesakām veidot treniņu pierakstus, lai pierastu izvērtēt treniņu gaitu un pašsajūtu.'],
      ['Atrodi treniņam vietu ikdienā', 'Treniņam ir viegli jāiekļaujas ikdienas ritmā. Jo biežāk nāksies cīnīties ar laiku, lai “iespiestu” attiecīgās dienas treniņu, jo ātrāk zudīs motivācija turpināt plānu.'],
      ['Konsultējies', 'Par saviem treniņiem konsultējies ar speciālistiem, treneriem un pieredzējušiem skrējējiem, lai gatavošanās startam būtu patīkama un ar pēc iespējas mazāku traumu risku.']]
  },
  en: {
    find: ['Find your plan', 'Answer three questions, open your plan and add the sessions to your calendar.', 'Find your training plan'],
    know: 'Already know your distance?', open: 'See the plans',
    distances: [
      [6, 'Elektrum 6 km', '8 weeks, starting 22&nbsp;March', 'Beginners welcome'],
      [10, '10 km', '8 or 12 weeks, starting from 22&nbsp;February', 'Beginners welcome'],
      [21, 'Half marathon', '20 weeks, starting 28&nbsp;December', 'If you already run at least 20&nbsp;km a week'],
      [42, 'Marathon', '20 weeks, starting 28&nbsp;December', 'If you already run at least 40&nbsp;km a week']],
    group: ['Elektrum Energetic Training Sessions', 'Run with us! Free group sessions take place in Mežaparks every Sunday at 10&nbsp;am, from 28&nbsp;February until the Rimi Riga Marathon. Beginners are welcome too.', 'More about the group runs', 'https://rimirigamarathon.com/en/elektrum-energetic-training-sessions/', 'Runners at a group session in Mežaparks'],
    before: 'Before you start',
    tips: [
      ['If it is freezing, slippery or snowy', 'It is not recommended to run accelerations or tempo runs if the temperature is below zero, if it is slippery, or if there is a lot of snow. If the weather is not appropriate, accelerations or tempo runs should be replaced with an easy run.'],
      ['Make the plan your own', 'There’s a saying that what suits everyone suits no one. Every runner is different, with their own experience, understanding and approach, so don’t treat the training plan as a set of fixed rules.'],
      ['When and what to run', 'Look first at when the tempo run and the long run are planned, and only then at the number of kilometres. The plan shows you how to approach your training and gives you a point of reference. It doesn’t mean that a certain number of kilometres will bring a certain result.'],
      ['Pay attention to how you feel', 'Keep an eye on your tiredness, energy levels (how productive you are during the day), sleep and appetite. If you feel tired all the time, reduce the load. We recommend keeping a training log to get used to reviewing your training and how you feel.'],
      ['Make room for training', 'Training should fit easily into your daily routine. The more often you have to fight the clock to squeeze in a session, the sooner you’ll lose the motivation to continue the plan.'],
      ['Ask for advice', 'Talk to specialists, coaches and experienced runners about your training, so that preparing for the race is enjoyable and the risk of injury is as low as possible.']]
  }
};
for (const lang in T) {
  const t = T[lang], id = x => `elektrum-${x}-${lang}`;
  const section = (name, title, body, pad = GAP) => `<section aria-labelledby="${id(name)}" style="${pad}"><h2 id="${id(name)}" style="${H2}">${title}</h2>${body}</section>`;
  const find = section('atrodi', t.find[0], `<p style="${P}">${t.find[1]}</p><div style="margin:22px 0 0"><iframe src="${APP}/embed?lang=${lang}" title="${t.find[2]}" style="display:block;box-sizing:border-box;width:100%;height:700px;height:clamp(640px,calc(790px - 15vw),730px);margin:0;border:0;${RADIUS}"></iframe></div>`, 'padding:0');
  const tile = ([d, name, when, who]) => `<a href="${APP}?lang=${lang}#plans/${d}" style="box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:18px;padding:22px 24px;${RADIUS};background:#f5f5f5;${INK};text-decoration:none"><span style="display:block"><strong style="display:block;${H3};font-weight:700;font-variation-settings:'ital' 0, 'wdth' 100, 'wght' 700">${name}</strong><span style="display:block;${P};margin:8px 0 0">${when}</span><span style="display:block;${P}">${who}</span></span><strong style="display:block;${FONT};font-size:16px;line-height:1.4;font-weight:700;color:#cc2128">${t.open}&nbsp;→</strong></a>`;
  const know = section('distance', t.know, `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin:20px 0 0">${t.distances.map(tile).join('')}</div>`);
  const [gTitle, gText, gButton, gLink, gAlt] = t.group;
  const group = `<section aria-labelledby="${id('koptrenini')}" style="${GAP}"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));overflow:hidden;${RADIUS};background:#ff7b00"><div style="box-sizing:border-box;padding:28px 24px;padding:clamp(24px,3vw,32px) 24px"><h2 id="${id('koptrenini')}" style="${H2};font-size:27px;font-size:clamp(24px,2.7vw,30px)">${gTitle}</h2><p style="${P}">${gText}</p><div style="margin:22px 0 0"><a href="${gLink}" style="box-sizing:border-box;display:inline-block;min-height:48px;margin:0;padding:13px 22px;border-radius:8px;background:#080808;color:#ffffff;${FONT};font-size:16px;font-weight:700;line-height:22px;text-align:center;text-decoration:none">${gButton}</a></div></div><div style="min-height:220px"><img src="${PHOTO}" alt="${gAlt}" loading="lazy" style="display:block;width:100%;height:100%;min-height:220px;max-width:none;margin:0;border:0;border-radius:0;object-fit:cover;object-position:62% 50%"></div></div></section>`;
  const tip = ([name, text]) => `<details style="margin:0 0 8px;padding:0;border-radius:12px;background:#f5f5f5"><summary style="box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:15px 24px;cursor:pointer;list-style:none;${FONT};font-size:17px;font-size:clamp(16px,1.5vw,18px);line-height:1.35;font-weight:700;${INK}"><strong style="font-weight:700">${name}</strong><span aria-hidden="true" style="flex:none;font-size:26px;line-height:1;font-weight:400;color:#cc2128">+</span></summary><p style="${P};padding:0 24px 20px">${text}</p></details>`;
  const before = section('ieteikumi', t.before, `<div style="margin:20px 0 0">${t.tips.map(tip).join('')}</div>`);
  const page = `<div lang="${lang}">${find}${know}${group}${before}</div>`;
  if (/\n|<script|<style/.test(page)) throw new Error('The page must be one line without scripts or style tags');
  fs.writeFileSync(`${out}/elektrum-page-${lang}.html`, page);
}

// The group runs page: when and where, the calendar, how a session goes, the meeting point, and the way to the plans.
const MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2172.6956342194526!2d24.15379207773144!3d57.00539639482307!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x46eecf17fcbc2df9%3A0xb5f0c54bf1148a7e!2sMe%C5%BEaparks%2C%20Northern%20District%2C%20Riga%2C%20LV-1014!5e0!3m2!1sen!2slv!4v1706711106108!5m2!1sen!2slv';
const RUNS = {
  lv: {
    facts: [['Kad', 'Svētdienās plkst.&nbsp;10.00', 'No 28.&nbsp;februāra līdz Rimi Rīgas maratonam'], ['Kur', 'Mežaparkā', 'Laukumā pie ieejas, blakus Rīgas Zoodārzam'], ['Cik ilgi', 'Aptuveni 1&nbsp;stundu', 'Ar iesildīšanos un stiepšanos'], ['Maksa', 'Bez maksas', 'Gaidīti arī iesācēji']],
    calendar: ['Pievieno treniņus kalendāram', 'Visas svētdienas uzreiz. Ja kaut kas mainīsies, izmaiņas parādīsies arī tavā kalendārā.', 'Google Calendar', 'Cits kalendārs (.ics)'],
    how: ['Kā notiek treniņš', [['Tempa grupas', 'Trīs grupas skrien vienmērīgā tempā, no 5.30 līdz 6.30&nbsp;min/km.'], ['Iesācēju grupa', 'Ceturtā grupa ir tiem, kas tikai nesen sākuši skriet. Skrienam intervālos, ar atpūtas un iešanas pauzēm.'], ['Sākums un noslēgums', 'Visi kopā iesildāmies ar dinamiskiem vingrojumiem, bet beigās izstaipāmies katrs savā tempa grupā.'], ['Treneri', 'Treniņus vada Rimi Rīgas maratona un Nike Run Club Riga treneri un tempa turētāji. Īpašajos treniņos pievienojas arī Nike Training Club, Garmin un citi draugi.']]],
    where: ['Kur tiekamies', 'Tikšanās vieta Mežaparkā kartē', [['Tikšanās vietā', 'Varēsi atstāt somu un siltās drēbes. Par ūdeni rūpējas mūsu draugi Mangaļi.'], ['Kā nokļūt', 'Ar 11.&nbsp;tramvaju (Ausekļa iela – Mežaparks) vai 9.&nbsp;autobusu (Abrenes iela – Mežaparks). <a href="https://saraksti.rigassatiksme.lv/" style="color:#cc2128;font-weight:700">Saraksti</a>. Auto bez maksas vari novietot visā Meža prospekta garumā gar Mežaparku.']], 'Rīgas meži aicina: ko mežā ienes, to no meža iznes!'],
    plans: ['Trenējies arī starp svētdienām', 'Atbildi uz trim jautājumiem un atrodi savu Elektrum enerģisko treniņu plānu.', 'Atrast savu plānu', 'https://rimirigamarathon.com/lv/elektrum-energiskie-treninu-plani/', 'Skrējēji Elektrum kreklos sacensību dienā']
  },
  en: {
    facts: [['When', 'Sundays at 10&nbsp;am', 'From 28&nbsp;February until the Rimi Riga Marathon'], ['Where', 'Mežaparks', 'The square by the entrance, next to Riga Zoo'], ['How long', 'About 1&nbsp;hour', 'Warm-up and stretching included'], ['Price', 'Free', 'Beginners are welcome too']],
    calendar: ['Add the sessions to your calendar', 'Every Sunday at once. If anything changes, your calendar updates too.', 'Google Calendar', 'Another calendar (.ics)'],
    how: ['How a session goes', [['Pace groups', 'Three groups run at a steady pace, from 5:30 to 6:30&nbsp;min/km.'], ['Beginners’ group', 'The fourth group is for people who have only recently started running. We run in intervals, with rest and walking breaks.'], ['Start and finish', 'We warm up together with dynamic exercises, and each pace group stretches together at the end.'], ['Coaches', 'Sessions are led by coaches and pacemakers from the Rimi Riga Marathon and Nike Run Club Riga. Nike Training Club, Garmin and other friends join us for special sessions.']]],
    where: ['Where we meet', 'The meeting point in Mežaparks on a map', [['At the meeting point', 'You can leave your bag and warm clothes there. Our friends from Mangaļi take care of the water.'], ['Getting there', 'Take tram 11 (Ausekļa Street – Mežaparks) or bus 9 (Abrenes Street – Mežaparks). <a href="https://saraksti.rigassatiksme.lv/index.html#riga/en/" style="color:#cc2128;font-weight:700">Timetables</a>. There is free parking along the whole of Meža prospekts.']], 'Riga City Forests asks everyone to take home whatever they bring into the forest.'],
    plans: ['Train between Sundays too', 'Answer three questions and find your Elektrum Energetic Training Plan.', 'Find my plan', 'https://rimirigamarathon.com/en/elektrum-energetic-training-plans/', 'Runners in Elektrum shirts on race day']
  }
};
for (const lang in RUNS) {
  const t = RUNS[lang], file = `www.necom.lv/rrm-training/calendars/group-${lang}.ics`, id = x => `koptrenini-${x}-${lang}`;
  const CARD = `box-sizing:border-box;padding:20px 24px;${RADIUS};background:#f5f5f5`, BOLD = `font-weight:700;font-variation-settings:'ital' 0,'wdth' 100,'wght' 700`;
  const grid = (cards, min) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${min}px),1fr));gap:12px">${cards.join('')}</div>`;
  const button = (href, text, colours) => `<a href="${href}" style="box-sizing:border-box;display:inline-block;min-height:48px;margin:0 8px 8px 0;padding:13px 22px;border-radius:8px;${colours};${FONT};font-size:16px;font-weight:700;line-height:22px;text-align:center;text-decoration:none">${text}</a>`;
  const card = ([name, text]) => `<div style="${CARD}"><h3 style="${H3};font-size:19px;margin:0 0 6px">${name}</h3><p style="${P}">${text}</p></div>`;
  const facts = grid(t.facts.map(([label, main, more]) => `<div style="${CARD};padding:18px"><p style="${P};font-size:15px;color:#59544f">${label}</p><p style="${H3};${BOLD};font-size:19px;margin:2px 0 6px">${main}</p><p style="${P};font-size:16px;line-height:1.4">${more}</p></div>`), 150);
  const [cTitle, cText, google, other] = t.calendar;
  const calendar = `<section aria-labelledby="${id('kalendars')}" style="margin:12px 0 0;box-sizing:border-box;padding:26px 24px 18px;${RADIUS};background:#ff7b00"><h2 id="${id('kalendars')}" style="${H2};font-size:27px;font-size:clamp(24px,2.7vw,30px)">${cTitle}</h2><p style="${P}">${cText}</p><div style="margin:18px 0 0">${button('https://calendar.google.com/calendar/render?cid=' + encodeURIComponent('webcal://' + file), google, 'background:#080808;color:#ffffff')}${button('https://' + file, other, 'background:#ffffff;color:#080808')}</div></section>`;
  const how = `<section aria-labelledby="${id('trenins')}" style="${GAP}"><h2 id="${id('trenins')}" style="${H2};margin:0 0 20px">${t.how[0]}</h2>${grid(t.how[1].map(card), 300)}</section>`;
  const [wTitle, wMap, wCards, wForest] = t.where;
  const where = `<section aria-labelledby="${id('vieta')}" style="${GAP}"><h2 id="${id('vieta')}" style="${H2};margin:0 0 20px">${wTitle}</h2><div style="margin:0 0 12px"><iframe src="${MAP}" title="${wMap}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="display:block;box-sizing:border-box;width:100%;height:340px;margin:0;border:0;${RADIUS}"></iframe></div>${grid(wCards.map(card), 300)}<p style="${P};margin:16px 0 0">${wForest}</p></section>`;
  const [pTitle, pText, pButton, pLink, pAlt] = t.plans;
  const plans = `<section aria-labelledby="${id('plani')}" style="${GAP}"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));overflow:hidden;${RADIUS};background:#f5f5f5"><div style="box-sizing:border-box;padding:28px 24px;padding:clamp(24px,3vw,32px) 24px"><h2 id="${id('plani')}" style="${H2};font-size:27px;font-size:clamp(24px,2.7vw,30px)">${pTitle}</h2><p style="${P}">${pText}</p><div style="margin:22px 0 0">${button(pLink, pButton, 'background:#cc2128;color:#ffffff')}</div></div><div style="min-height:220px"><img src="${APP}/assets/finder/cta.webp" alt="${pAlt}" loading="lazy" style="display:block;width:100%;height:100%;min-height:220px;max-width:none;margin:0;border:0;border-radius:0;object-fit:cover;object-position:50% 25%"></div></div></section>`;
  const page = `<div lang="${lang}">${facts}${calendar}${how}${where}${plans}</div>`;
  if (/\n|<script|<style/.test(page)) throw new Error('The page must be one line without scripts or style tags');
  fs.writeFileSync(`${out}/elektrum-sessions-${lang}.html`, page);
}
