// Makes the calendar files in public/rrm-training/calendars/ from assets/schedules.js.
// Run after every change to schedules.js:  node tools/make-calendars.cjs
// Subscribed calendars pick up the new files by themselves, so keep file names and UIDs as they are.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public/rrm-training/'), out = root + 'calendars/';
global.window = {};
require(root + 'assets/schedules.js');
const RACE = Date.UTC(2027, 4, 16), DAY = 86400000;
const text = {
  lv: {
    level: {easy: 'iesācējiem', medium: 'vidēja slodze', advanced: 'augsta slodze'}, dist: {6: 'Elektrum 6 km', 10: '10 km', 21: 'Pusmaratons', 42: 'Maratons'},
    name: 'Elektrum enerģiskais treniņu plāns', week: (n, all) => `${n}. nedēļa no ${all}`, rest: 'Atpūta', race: 'Sacensību diena', marathon: 'Rimi Rīgas maratons',
    page: 'https://rimirigamarathon.com/lv/elektrum-energiskie-treninu-plani/',
    codes: [['VS', 'viegls skrējiens'], ['ĻVS', 'ļoti viegls skrējiens'], ['W', 'iešana'], ['5T', '5 km sacensību temps'], ['6T', '6 km sacensību temps'], ['10T', '10 km sacensību temps'], ['PT', 'pusmaratona temps'], ['MT', 'maratona temps'], ['K!', 'paātrinājumi pret kāpumu'], ['!', 'paātrinājums'], ['TS', 'tempa skrējiens'], ['T', 'tempa skrējiens'], ['SVK', 'spēka vingrinājumu komplekss. Vingrinājumi skriešanā iesaistīto muskuļu grupu stiprināšanai un ķermeņa stabilitātes uzlabošanai, piemēram, pietupieni, izklupieni, pacelšanās pirkstgalos, gurnu pacelšana guļus un balsts uz apakšdelmiem. Vingrinājumus izpilda ar sava ķermeņa svaru vai nelielu papildu pretestību.']]
  },
  en: {
    level: {easy: 'easy', medium: 'intermediate', advanced: 'advanced'}, dist: {6: 'Elektrum 6 km', 10: '10 km', 21: 'Half marathon', 42: 'Marathon'},
    name: 'Elektrum Energetic Training Plan', week: (n, all) => `Week ${n} of ${all}`, rest: 'Rest day', race: 'Race day', marathon: 'Rimi Riga Marathon',
    page: 'https://rimirigamarathon.com/en/elektrum-energetic-training-plans/',
    codes: [['V EASY', 'very easy run'], ['EASY', 'easy run'], ['W', 'walk'], ['5T', '5 km race pace'], ['6T', '6 km race pace'], ['10T', '10 km race pace'], ['HT', 'half marathon pace'], ['MT', 'marathon pace'], ['H!', 'uphill accelerations'], ['!', 'acceleration'], ['T', 'tempo run'], ['SE', 'strength exercise routine. Exercises designed to strengthen the muscle groups involved in running and improve body stability, such as squats, lunges, calf raises, glute bridges and forearm planks. Exercises are performed using bodyweight or light additional resistance.']]
  }
};
const escape = s => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\n/g, '\\n');
// Lines may be at most 75 bytes; longer ones continue on the next line after a space.
function fold(line) {
  const parts = ['']; let size = 0;
  for (const ch of line) {
    const bytes = Buffer.byteLength(ch);
    if (size + bytes > 74) { parts.push(' '); size = 1; }
    parts[parts.length - 1] += ch; size += bytes;
  }
  return parts.join('\r\n');
}
const ymd = ms => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
const title = s => s.replace(/ · ((24 h|Treniņš|End) .*)$/, '. $1').split(' · ').join(' + ');
const uses = (s, code) => new RegExp('(^|[^A-ZĻ])' + (code === '!' ? '(?<!K|H)\\s?!' : code.replace('!', '\\s?!')) + '(?![A-Z])').test(s.replace(/V EASY/g, code === 'EASY' ? '' : 'V EASY'));
function calendar(key, lang, withRest) {
  const [d, level] = key.split('-'), t = text[lang], weeks = window.SCHEDULES[key][lang];
  const plan = t.dist[d] + (lang === 'lv' && level === 'easy' ? ' ' : ', ') + t.level[level], from = RACE - (weeks.length * 7 - 1) * DAY;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//Rimi Riga Marathon//Elektrum Energetic Training Plans 2027//${lang.toUpperCase()}`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'NAME:' + escape(`${t.name}: ${plan}`), 'X-WR-CALNAME:' + escape(`${t.name}: ${plan}`), 'X-WR-TIMEZONE:Europe/Riga', 'REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D'];
  let count = 0;
  weeks.forEach((week, w) => week.forEach((s, i) => {
    if (!s && !withRest) return;
    const at = from + (w * 7 + i) * DAY, codes = s && s !== 'RACE' ? t.codes.filter(([c]) => uses(s, c)) : [];
    const about = [`${plan}. ${t.week(w + 1, weeks.length)}`, ...codes.map(([c, x]) => `${c}: ${x}`), '', t.page].join('\n');
    lines.push('BEGIN:VEVENT', `UID:2027-${key}-${lang}-w${w + 1}d${i + 1}@elektrum-plans.rimirigamarathon`, 'DTSTAMP:20261229T000000Z', 'DTSTART;VALUE=DATE:' + ymd(at), 'DTEND;VALUE=DATE:' + ymd(at + DAY),
      'SUMMARY:' + escape(!s ? t.rest : s === 'RACE' ? `${t.race}: ${t.marathon}` : title(s)), 'DESCRIPTION:' + escape(about), 'TRANSP:TRANSPARENT', 'END:VEVENT');
    count++;
  }));
  lines.push('END:VCALENDAR');
  fs.writeFileSync(`${out}${key}-${lang}${withRest ? '-rest' : ''}.ics`, lines.map(fold).join('\r\n') + '\r\n');
  return count;
}
fs.mkdirSync(out, {recursive: true});
let files = 0;
for (const key in window.SCHEDULES) for (const lang of ['lv', 'en']) for (const rest of [false, true]) { calendar(key, lang, rest); files++; }
// The free Sunday group runs in Mežaparks, linked from the marathon website. A cancelled Sunday goes in `cancelled`, e.g. '20270328'.
const group = {first: '20270228', until: '20270515T205959Z', cancelled: [], text: {
  lv: {name: 'Elektrum enerģiskie treniņi', title: 'Elektrum enerģiskais koptreniņš Mežaparkā', place: 'Mežaparks, laukums pie ieejas blakus Rīgas Zoodārzam', about: 'Bezmaksas koptreniņš, aptuveni viena stunda. Gaidīti arī iesācēji.', page: 'https://rimirigamarathon.com/lv/elektrum-energiskie-trenini/'},
  en: {name: 'Elektrum Energetic Training Sessions', title: 'Elektrum Energetic Training Session in Mežaparks', place: 'Mežaparks, square by the entrance next to Riga Zoo', about: 'Free group session, about one hour. Beginners are welcome.', page: 'https://rimirigamarathon.com/en/elektrum-energetic-training-sessions/'}
}};
const zone = ['BEGIN:VTIMEZONE', 'TZID:Europe/Riga', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0300', 'TZNAME:EEST', 'DTSTART:19700329T030000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0200', 'TZNAME:EET', 'DTSTART:19701025T040000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
for (const lang of ['lv', 'en']) {
  const g = group.text[lang], at = (day, time) => `;TZID=Europe/Riga:${day}T${time}00`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//Rimi Riga Marathon//Elektrum group training 2027//${lang.toUpperCase()}`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'NAME:' + escape(g.name), 'X-WR-CALNAME:' + escape(g.name),
    'X-WR-TIMEZONE:Europe/Riga', 'REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D', ...zone, 'BEGIN:VEVENT', `UID:2027-group-training-${lang}@elektrum-plans.rimirigamarathon`, 'DTSTAMP:20261230T000000Z',
    'DTSTART' + at(group.first, '1000'), 'DTEND' + at(group.first, '1100'), `RRULE:FREQ=WEEKLY;WKST=MO;UNTIL=${group.until};BYDAY=SU`, ...group.cancelled.map(day => 'EXDATE' + at(day, '1000')),
    'SUMMARY:' + escape(g.title), 'LOCATION:' + escape(g.place), 'DESCRIPTION:' + escape(g.about + '\n\n' + g.page), 'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR'];
  fs.writeFileSync(`${out}group-${lang}.ics`, lines.map(fold).join('\r\n') + '\r\n');
  files++;
}
console.log(files + ' calendars');
