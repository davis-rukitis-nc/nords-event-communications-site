'use strict';
// Elektrum Energetic Training Plans: plan list, finder, calendar view and PDF viewer. No personal data is stored or sent.
// Anonymous counts for the report to Elektrum: Vercel Web Analytics, without cookies, on the live site only.
// At most two details per event, always in English: what was chosen, never who chose it.
const counting = location.hostname==='www.necom.lv';
if(counting){
 window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
 const script=document.createElement('script');script.src='/_vercel/insights/script.js';script.defer=true;document.head.append(script);
}
const count = (name,data) => {if(counting)window.va('event',{name,data})};
const app = document.querySelector('#app');
const distances = [6, 10, 21, 42];
const levels = ['easy','medium','advanced'];
const schedules = window.SCHEDULES;
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'lv';
let distance = 6, week = 0, rest = false, method = 'subscribe', provider = '';
let finder = {answers:[],choice:null,pick:''};
const t = (lv,en) => lang === 'lv' ? lv : en;
const names = () => [t('Iesācējiem','Easy'),t('Vidēja slodze','Intermediate'),t('Augsta slodze','Advanced')];
const longName = d => ({6:'Elektrum 6 km',10:'10 km',21:t('Pusmaratons','Half marathon'),42:t('Maratons','Marathon')})[d];
const thresholds = {6:['1–1,5','2–2,5'],10:['10–15','20–25'],21:['20–30','40–50'],42:['40–50','60–70']};
const title = () => t('Elektrum enerģiskie treniņu plāni','Elektrum Energetic Training Plans');
const race = Date.UTC(2027,4,16), day = 86400000, year = new Date(race).getUTCFullYear();
// Distances whose 2027 PDFs are in assets/plans/. The others open as a table only, marked "PDF available soon".
const pdfReady = [21,42];
// embed/index.html runs only the finder, for an iframe on rimirigamarathon.com.
const embed = document.documentElement.hasAttribute('data-embed');
// "solo" is the PDF viewer opened from the embed: its back arrow leads to the marathon site, not to this page.
const solo = new URLSearchParams(location.search).has('solo');
const marathonSite = page => 'https://rimirigamarathon.com/'+({plans:t('lv/elektrum-energiskie-treninu-plani/','en/elektrum-energetic-training-plans/'),group:t('lv/elektrum-energiskie-trenini/','en/elektrum-energetic-training-sessions/')})[page];
const id = key => Object.hasOwn(schedules,key);
const keyFor = (d,n) => d+'-'+levels[n];
const date = (ms,full=false) => new Date(ms).toLocaleDateString(t('lv-LV','en-GB'),{day:'numeric', month:full?'long':'short',timeZone:'UTC'});
const getRoute = () => embed ? ['finder'] : location.hash.slice(1).split('/');
const I = {
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18m-9 3v5m-2.5-2.5h5"/>',
  date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="M5 12l4 4L19 6"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>',
  next:'<path d="M9 5l7 7-7 7"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
  link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.6 1.6M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.6-1.6"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  flag:'<path d="M5 21V4m0 1c6-5 9 4 15-1v10c-6 5-9-4-15 1"/>',
  repeat:'<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4m14-1v1a4 4 0 0 1-4 4H3"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.4"/>',
  shoe:'<path d="m3 13 3-9 4 1c0 3 1 5 4 5l1-1 3 4 3 1c1 1 1 4-1 4h-7l-4-2-5-1zM4 18l4 1 4 2h8m-7-8 2-2m0 4 2-2"/>'
};
const icon = (k,w=20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const finderName = () => t('Atrast savu plānu','Find my plan');
const choose = () => t('Izvēlies distanci','Choose your distance');
const groupName = () => t('Koptreniņi','Group training');
function header(){
 const links=[['plans',t('Plāni','Plans')],['finder',t('Atrast plānu','Find a plan')],['guide',t('Noderīgi','Guide')],['group',t('Koptreniņi','Group runs')]];
 return `<header class="top" id="top"><div class="wrap top-inner">
   <a class="wordmark" href="#top"><img src="assets/brand/rrm-white.svg" alt="Rimi Riga Marathon"></a>
   <div class="languages" role="group" aria-label="${t('Valoda','Language')}">${['lv','en'].map(l=>`<button data-lang="${l}" lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</button>`).join('')}</div>
 </div></header>
 <nav class="subnav" aria-label="${t('Lapas sadaļas','Page sections')}"><div class="wrap">${links.map(([h,x])=>`<a href="#${h}">${x}</a>`).join('')}</div></nav>`;
}
function hero(){
 return `<section class="hero" aria-labelledby="heading"><div class="hero-image"></div>
 <div class="wrap hero-copy">
  <h1 id="heading"><img src="assets/brand/elektrum-white.svg" alt="Elektrum"> ${t('Enerģiskie<br>treniņu plāni','Energetic<br>Training Plans')}</h1>
  <p>${t('Gatavojies Rimi Rīgas maratonam ar Jeļenas Prokopčukas un Anitas Siliņas veidotajiem treniņu plāniem.','Get ready for the Rimi Riga Marathon with training plans by Jeļena Prokopčuka and Anita Siliņa.')}</p>
 </div></section>`;
}
// The most common run / walk / rest pattern across the plan's weeks.
function typicalWeek(weeks){
 const seen={};
 weeks.forEach(w=>{const k=w.map(x=>!x?'rest':/^\S+ (aktīva )?(pastaiga|(active )?walk)$/.test(x)?'walk':'run').join();seen[k]=(seen[k]||0)+1});
 return Object.keys(seen).sort((a,b)=>seen[b]-seen[a])[0].split(',');
}
function finderBlock(){
 return `<section class="wrap find-cta" aria-labelledby="find-cta"><img class="aplis" src="assets/brand/elektrum-aplis.webp" alt="">
 <div class="cta-copy"><h2 id="find-cta">${t('Nezini, kuru plānu izvēlēties?','Not sure which plan to choose?')}</h2>
 <p>${t('Atbildi uz trim jautājumiem un uzzini, kurš plāns atbilst tavam skriešanas apjomam un brīvajām dienām.','Answer three questions to see which plan matches your current running and the days you have.')}</p>
 <a class="button dark" href="#finder">${finderName()} ${icon('right',18)}</a></div>
 <img class="cta-photo" src="assets/finder/cta.webp" alt=""></section>`;
}
function plan(key) {
 const [dist,level]=key.split('-'), d=Number(dist), n=levels.indexOf(level), weeks=schedules[key][lang];
 const days=weeks.map(w=>w.filter(Boolean).length), max=Math.max(...days), min=Math.min(...days);
 const daysText=min===max?max:min+'–'+max;
 const total=weeks.length, from = race-(total*7-1)*day;
 const label=names()[n], short=longName(d), count=weeks.flat().filter(Boolean).length;
 return {key,d,n,label,weeks,total,from,min,max,count,daysText,rhythm:typicalWeek(weeks), description:short+(lang==='lv'&&!n?' ':', ')+label.toLowerCase(), pdf:'assets/plans/'+key+'-'+lang+'.pdf'};
}
function difficulty(n){
 return `<span class="effort" aria-hidden="true">${[0,1,2].map(j=>`<i class="${j<=n?'on':''}"></i>`).join('')}</span>`;
}
function commitment(p){
 const a=thresholds[p.d][p.n-1];
 if(!p.n)return t('Ja tikai sāc skriet un gatavojies savām pirmajām sacensībām.','For new runners preparing for their first race.');
 if(p.d===6)return t('Ja šobrīd skrien '+a+' stundas nedēļā.','If you already run '+a.replace(',','.')+' hours a week.');
 return t('Ja šobrīd noskrien '+a+' km nedēļā.','If you already run '+a+' km a week.');
}
const fileName = p => 'Elektrum-'+p.key+'-'+lang+'.pdf';
function actions(p){
 const pdf=pdfReady.includes(p.d);
 return `<div class="plan-actions"><div class="open-plan ${pdf?'':'no-pdf'}"><a class="button red" href="${embed?'?lang='+lang+'&solo':''}#view/${p.key}" ${embed?'target="_top"':''} aria-label="${t('Atvērt plānu','Open plan')}: ${p.description}">${t('Atvērt plānu','Open plan')}</a>
 ${pdf?`<a class="button red save" href="${p.pdf}" download="${fileName(p)}" aria-label="${t('Lejupielādēt PDF','Download PDF')}: ${p.description}" title="${t('Lejupielādēt PDF','Download PDF')}">${icon('download',20)}</a>`:''}</div>
 ${embed?'':`<a class="button subtle" href="#calendar/${p.key}" aria-label="${t('Pievienot kalendāram','Add to calendar')}: ${p.description}">${icon('calendar',19)}${t('Pievienot kalendāram','Add to calendar')}</a>`}
 ${pdf?'':`<p class="pdf-soon">${t('PDF būs pieejams drīzumā','PDF available soon')}</p>`}</div>`;
}
function stats(p) {
 const range=p.daysText+t(' dienas nedēļā',' days a week');
 return `<ul class="stats"><li>${icon('date',18)} ${t('Sākums','Starts')} <b>${date(p.from,true)}</b></li>
 <li>${icon('time',18)} ${t('Ilgums','Duration')} <b>${p.total} ${t('nedēļas','weeks')}</b></li>
 <li>${icon('shoe',18)} ${t('Treniņi','Training')} <b>${range}</b></li></ul>`;
}
function card(p) {
 return `<article class="card" id="plan-${p.key}"><h3>${difficulty(p.n)}${p.label}</h3>
 <p>${commitment(p)}</p>${stats(p)}${actions(p)}</article>`;
}
function catalogue(){
 const coach=distance<=10?'Anita Siliņa':'Jeļena Prokopčuka';
 return `<section class="catalogue wrap" id="plans" aria-labelledby="choose">
 <div class="plans-top"><h2 id="choose">${choose()}</h2></div>
 <div class="distance" role="group" aria-label="${choose()}">${distances.map(d=>`<button type="button" aria-pressed="${d===distance}" data-distance="${d}">${d===6?'<small class="before">Elektrum</small>':''}${d}<span> km</span>${d>10?`<small>${longName(d)}</small>`:''}</button>`).join('')}</div>
 <div class="plan-list" aria-live="polite"><div class="metadata"><span>${distance===6?t('Elektrum 6 km (5,7 km)','Elektrum 6 km (5.7 km)'):longName(distance)}</span>${t('Trenere','Coach')} ${coach}</div>
 <div class="cards ${distance>10?'pair':''}">${levels.map(l=>distance+'-'+l).filter(id).map(k=>card(plan(k))).join('')}</div></div></section>`;
}
// With a plan, lists only the abbreviations that plan uses.
function glossary(p){
 const items=[['VS','EASY','Viegls skrējiens','Easy run'],['ĻVS','V EASY','Ļoti viegls skrējiens','Very easy run'],['W','W','Iešana','Walk'],['5T / 6T / 10T','5T / 6T / 10T','5, 6 vai 10 km sacensību temps','5, 6 or 10 km race pace'],['PT / MT','HT / MT','Pusmaratona vai maratona temps','Half marathon or marathon pace'],['!','!','Paātrinājumi','Accelerations'],['K!','H!','Paātrinājumi pret kāpumu','Uphill accelerations'],['TS / T','T','Tempa skrējiens','Tempo run'],['SVK','SE','Spēka vingrinājumu komplekss. Vingrinājumi skriešanā iesaistīto muskuļu grupu stiprināšanai un ķermeņa stabilitātes uzlabošanai, piemēram, pietupieni, izklupieni, pacelšanās pirkstgalos, gurnu pacelšana guļus un balsts uz apakšdelmiem. Vingrinājumus izpilda ar sava ķermeņa svaru vai nelielu papildu pretestību.','Strength exercise routine. Exercises designed to strengthen the muscle groups involved in running and improve body stability, such as squats, lunges, calf raises, glute bridges and forearm planks. Exercises are performed using bodyweight or light additional resistance.'],['AT','DAY OFF','Atpūta','Rest day']];
 const text=p?p.weeks.flat().filter(Boolean).join(' '):'', used=code=>code.split(' / ').some(x=>new RegExp('(^|[^A-ZĻ])'+x.replace('!','\\s?!')+'(?![A-Z])').test(text));
 return `<details class="faq" ${p?'open':''}><summary>${icon('plus')}${t('Treniņu plānos iekļautie saīsinājumi','Abbreviations in the training plans')}</summary><dl>${items.filter(([a,b])=>!p||used(t(a,b))).map(([a,b,c,d])=>`<dt>${t(a,b)}</dt><dd>${t(c,d)}</dd>`).join('')}</dl></details>`;
}
function more(){
 return `<section class="guide" id="guide"><div class="wrap guide-in"><img src="assets/coaches-${lang}.jpg" alt="${title()}. Anita Siliņa, Jeļena Prokopčuka" loading="lazy"><div><h2>${t('Pirms sāc trenēties','Before you start')}</h2>${glossary()}
 <details class="faq"><summary>${icon('plus')}${t('Kā izvēlēties grūtības pakāpi?','How do I choose a level?')}</summary><p>${t('Izvērtē, cik daudz jau tagad skrien ik nedēļu un cik dienas vari veltīt treniņiem. Aktīvajās dienās ieskaitītas arī pastaigas.','Compare your current weekly running with the plan’s requirements and check how many days you can train. Scheduled walks count as active days.')}</p><a class="inline" href="#finder">${finderName()} ${icon('right',16)}</a></details>
 <details class="faq"><summary>${icon('plus')}${t('Kā plānu pievienot kalendāram?','How do I add a plan to my calendar?')}</summary><p>${t('Pie izvēlētā plāna atver kalendāru. Izvēlies, vai iekļaut atpūtas dienas un vai vēlies abonēt kalendāru vai lejupielādēt failu.','Open the calendar for your chosen plan. Choose whether to include rest days, then select a subscription or a one-time download.')}</p></details></div></div></section>
 <section class="group wrap" id="group">
 <div><h2>${t('Elektrum enerģiskie treniņi','Elektrum Energetic Training Sessions')}</h2>
 <p>${t('Pievienojies Elektrum enerģiskajiem bezmaksas skriešanas treniņiem Mežaparkā katru svētdienas rītu no 28. februāra līdz pat Rimi Rīgas maratonam, lai izkustētos un kopīgi sagatavotos savai distancei.','Join free running training sessions in Mežaparks every Sunday morning from 28 February until the Rimi Riga Marathon to stay active and prepare for your distance together!')}</p>
 <dl class="facts"><div><dt>${t('Vieta','Where')}</dt><dd>Mežaparks</dd></div><div><dt>${t('Laiks','When')}</dt><dd>${t('Svētdienās plkst. 10.00','Sundays at 10 am')}</dd></div><div><dt>${t('Ilgums','Duration')}</dt><dd>${t('Aptuveni viena stunda','About one hour')}</dd></div><div><dt>${t('Iesācējiem','Beginners')}</dt><dd>${t('Pieejama iesācēju grupa','Beginner group available')}</dd></div></dl></div>
 <img src="assets/group.jpg" loading="lazy" alt="${t('Skrējēji Mežaparkā','Runners in Mežaparks')}"></section>`;
}
// Each logo once per screen: the marathon's is in the header, Elektrum's is in the finder when that is open.
function footer(inFinder){
 return `<footer><div class="wrap"><a href="https://rimirigamarathon.com/${lang}/">rimirigamarathon.com</a>${inFinder?'':'<img src="assets/brand/elektrum-white.svg" alt="Elektrum">'}</div></footer>`;
}
// What each finder answer and each plan stands for. Hours a week for 6 km, km a week for the rest.
// "Up to 20 km" for the marathon counts as 10, like "10–20 km" does for the half marathon.
const volume = {6:[0,0,1,2],10:[0,0,10,20],21:[0,10,20,40],42:[10,20,40,60]};
const required = {6:[0,1,2],10:[0,10,20],21:[0,20,40],42:[0,40,60]};
const plansFor = d => levels.map((_,n)=>keyFor(d,n)).filter(id).map(plan);
function volumeAnswers(d){
 const [,,a,b]=volume[d], first=t('Tikai sāku skriet','Just starting out');
 if(d===6)return [first,t('Mazāk par stundu','Less than 1 hour'),t('1–2 stundas','1–2 hours'),t('Vairāk par 2 stundām','More than 2 hours')];
 const top=[a+'–'+b+' km',t('Vairāk par '+b+' km','More than '+b+' km')];
 if(d===10)return [first,t('Līdz 10 km','Up to 10 km'),...top];
 const low=volume[d][1];
 return [t('Līdz '+low+' km','Up to '+low+' km'),low+'–'+a+' km',...top];
}
function question(a){
 const d=distances[a[0]];
 if(!a.length)return {title:t('Kurai distancei gatavojies?','Which distance are you training for?'),values:distances.map(x=>x===6?longName(x):x+' km')};
 if(a.length===1)return {title:d===6?t('Cik ilgi nedēļā parasti skrien?','How long do you run each week?'):t('Cik kilometru nedēļā parasti noskrien?','How far do you run each week?'),values:volumeAnswers(d)};
 const all=plansFor(d), low=Math.min(...all.map(p=>p.min)), high=Math.max(...all.map(p=>p.max)), walks=all.some(p=>p.rhythm.includes('walk'));
 const name=t({21:'Pusmaratona',42:'Maratona'}[d]||longName(d),longName(d));
 return {title:t('Cik dienas nedēļā vari trenēties?','How many days a week can you train?'),values:['1–2','3','4','5','6','7'],
  hint:t(name+' plāniem vajag '+low+'–'+high+' dienas nedēļā'+(walks?', ieskaitot pastaigas.':'.'),name+' plans use '+low+'–'+high+' days a week'+(walks?', walks included.':'.'))};
}
// The chosen distance always comes first. If the runner is short of its lightest plan, the finder still shows
// that plan, says what it takes, and offers shorter distances that are closer to the current running.
function match(a){
 const goal=distances[a[0]], runs=volume[goal][a[1]], days=a[2]+2, shorter=distances.slice(0,a[0]).reverse();
 const ready=d=>plansFor(d).filter(p=>required[d][p.n]<=runs);
 const best=list=>{const least=Math.min(...list.map(p=>p.max));return list.filter(p=>p.max<=days).at(-1)||list.filter(p=>p.max===least).at(-1)};
 const able=ready(goal), short=!able.length, level=able.at(-1);
 const main=short?plansFor(goal)[0]:best(able);
 const fits=!short&&main.max<=days, exact=fits&&main===level;
 // Close: at least half of the running the plan needs, and 16 weeks or more left to build up.
 const close=short&&runs*2>=required[goal][main.n]&&race-today()>=16*7*day;
 let others=[];
 if(short){
  const d=shorter.find(x=>ready(x).length);
  others=[best(ready(d)),...shorter.filter(x=>x>d).map(x=>plansFor(x)[0])];
 }else if(!fits)others=[goal,...shorter.slice(0,1)].flatMap(plansFor).filter(p=>p.max<main.max&&p.n<=main.n);
 else if(!exact)others=plansFor(goal).filter(p=>Math.abs(p.n-main.n)===1);
 return {goal,days,main,level,exact,fits,short,close,keys:exact?[]:[main.key,...others.map(p=>p.key).slice(0,2)]};
}
const daysNeeded = p => t('Lai programmu izpildītu pilnībā, vajag '+p.daysText+' dienas nedēļā.','To follow the full programme you need '+p.daysText+' days a week.')
 +(p.rhythm.filter(x=>x==='walk').length===1?t(' Viena no tām ir pastaiga.',' One of them is a walk.'):'');
function rhythm(p){
 const short=t(['P','O','T','C','Pk','S','Sv'],['M','T','W','T','F','S','S']), kinds={run:t('skrējiens','run'),walk:t('pastaiga','walk'),rest:t('atpūta','rest')};
 const long=t(['Pirmdiena','Otrdiena','Trešdiena','Ceturtdiena','Piektdiena','Sestdiena','Svētdiena'],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
 return `<div class="rhythm"><b>${t('Parasta nedēļa šajā plānā','A typical week in this plan')}</b><ol>${p.rhythm.map((k,i)=>`<li class="${k}"><span aria-hidden="true">${short[i]}</span><span class="sr">${long[i]}: ${kinds[k]}</span></li>`).join('')}</ol>
 <div class="legend" aria-hidden="true"><span class="run">${t('Skrējiens','Run')}</span>${p.rhythm.includes('walk')?`<span class="walk">${t('Pastaiga','Walk')}</span>`:''}<span class="rest">${t('Atpūta','Rest')}</span></div></div>`;
}
function result(a){
 const m=match(a), swapped=m.keys.includes(finder.pick)&&finder.pick!==m.main.key, p=swapped?plan(finder.pick):m.main;
 const from=required[m.goal][1], text=[];
 if(swapped)text.push(commitment(p),daysNeeded(p));
 else if(m.exact)text.push(t('Atbilst tavam skriešanas apjomam un pieejamajām treniņu dienām.','Matches your current running volume and available training days.'));
 else{
  if(m.short)text.push(t('Šis plāns domāts tiem, kas jau noskrien vismaz '+from+' km nedēļā.','This plan is for runners who already cover at least '+from+' km a week.'),
   m.close?t('Vēl vari paspēt, ja apjomu palielini pakāpeniski un seko līdzi pašsajūtai. Lēmums ir tavs.','There’s still time if you build up gradually and pay attention to how you feel. The decision is yours.')
   :t('Tev tas būtu liels solis. Atbildīgāk ir sākt ar īsāku distanci, bet lēmums ir tavs.','For you it would be a big step. Starting with a shorter distance is more responsible, but the decision is yours.'));
  if(p.max>m.days)text.push(daysNeeded(p));
  else if(m.fits&&p!==m.level)text.push(t('Šis plāns iekļaujas tavās '+m.days+' dienās. Plānam “'+m.level.label+'” vajag līdz '+m.level.max+'.','This one fits your '+m.days+' days. The '+m.level.label+' plan needs up to '+m.level.max+'.'));
 }
 const label=swapped?t('Cits variants','Another option'):m.exact?t('Tavs plāns','Your plan'):!m.fits?t('Tuvākais plāns','Closest plan'):t('Piemērots tavām dienām','Fits your days');
 const others=m.keys.filter(k=>k!==p.key).map(plan).slice(0,embed?1:2);
 return `<div class="matched"><span class="overline">${label}</span>
 <h2 tabindex="-1">${p.description}</h2>
 <p>${text.join(' ')}</p>
 ${rhythm(p)}${actions(p)}
 ${others.length?`<div class="others"><b>${m.short&&!swapped?t('Tuvāk tavam pašreizējam apjomam','Closer to your current running'):t('Citi varianti','Other options')}</b>${others.map(o=>`<button data-pick="${o.key}"><span><strong>${o.description}</strong><small>${commitment(o)}</small></span><em>${o.daysText} ${t('dienas','days')}</em></button>`).join('')}</div>`:''}
 ${a[2]===0?`<p class="one-day">${t('Ja sanāk tikai viena diena, pievienojies','Only have one day? Join the')} <a href="${embed?marathonSite('group'):'#group'}" ${embed?'target="_blank" rel="noopener"':''}>${t('svētdienas koptreniņam Mežaparkā','Sunday group session in Mežaparks')}</a>.</p>`:''}
 <div class="match-links">${embed?'':`<a class="inline" href="#plans/${p.d}">${t('Salīdzināt plānus','Compare plans')} ${icon('right',16)}</a>`}
 <button class="inline" data-action="restart">${t('Sākt no jauna','Start over')}</button></div></div>`;
}
const photos=['1-start','2-running','3-days','4-result'];
function finderPanel(){
 const a=finder.answers, step=a.length, q=step<3&&question(a);
 return `<div class="find-panel">
 ${embed&&!step?'':`<div class="find-nav"><button data-action="back" class="inline">${icon('left',17)} ${step?t('Atpakaļ','Back'):t('Visi plāni','All plans')}</button>
 ${embed?'':`<button class="icon-btn" data-action="close" aria-label="${t('Aizvērt','Close')}">${icon('close')}</button>`}</div>`}
 ${step===3?result(a):`<div class="progress-label">${t('Jautājums','Question')} ${step+1} / 3</div>
 <div class="progress">${[0,1,2].map(n=>`<i class="${step>=n?'active':''}"></i>`).join('')}</div>
 <h2 tabindex="-1">${q.title}</h2>
 <div class="answers ${step===2?'days':''}" role="group" aria-label="${q.title}">${q.values.map((v,i)=>`<button data-index="${i}" aria-pressed="${finder.choice===i}">${v} ${step!==2?`<span>${finder.choice===i?icon('check',15):''}</span>`:''}</button>`).join('')}</div>
 <div class="continue"><span>${q.hint||''}</span><button class="red button" data-action="next" ${finder.choice===null?'disabled':''}>${step===2?t('Skatīt rezultātu','See result'):t('Tālāk','Continue')} ${icon('right',18)}</button></div>`}
 </div>`;
}
function finderView(){
 return `<section class="finder" id="finder"><div class="wrap find-in">
 <div class="find-photo">${photos.map((f,i)=>`<img src="assets/finder/${f}.webp" alt="" class="${i===finder.answers.length?'on':''}">`).join('')}<span>${icon('compass',32)}${t('Plāna izvēle','Plan finder')}</span><div class="find-brand"><img class="brand" src="assets/brand/elektrum.svg" alt="Elektrum"><b>${t('Enerģiskie treniņu plāni','Energetic Training Plans')}</b></div></div>
 ${finderPanel()}</div></section>`;
}
const providers=['Google Calendar','Apple Calendar','Outlook',''];
// Files made by tools/make-calendars.js from the same sessions as the plan table.
const calendarFile = p => new URL('calendars/'+p.key+'-'+lang+(rest?'-rest':'')+'.ics',document.baseURI).href;
const brands=[
 '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="#4185f4" rx="3"/><path d="M2 18h16v4H5a3 3 0 0 1-3-3z" fill="#34a853"/><path d="M18 6h4v12h-4z" fill="#fbbc04"/><path d="M18 18h4l-4 4z" fill="#ea4335"/><path fill="white" d="M6 6h12v12H6z"/><text x="12" y="15.3" font-size="9" font-weight="800" text-anchor="middle" fill="#3676dd">31</text></svg>',
 '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#fff" stroke="#ddd"/><path d="M2 7V6a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v1" fill="#e4373a"/><text x="12" y="18.5" fill="#141414" font-size="12" font-weight="600" text-anchor="middle">17</text></svg>',
 '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="16" height="20" rx="2" fill="#1682dc"/><path d="M6 10l8 5 9-5v10a2 2 0 0 1-2 2H6z" fill="#50b5ef"/><rect x="1" y="6" width="13" height="13" fill="#0956a9" rx="1"/><circle cx="7.5" cy="12.5" r="3.3" stroke="white" stroke-width="1.6" fill="none"/></svg>',
 icon('link',22)

];
// One line per part, as in the PDFs. In "16x: a · b" the whole set repeats, so it stays together as a + b.
function sessionLines(s){
 const parts=s.split(' · ');
 if(!/^\d+x: /.test(s))return parts;
 const end=/^(Treniņš|End)/.test(parts.at(-1))?[parts.pop()]:[];
 return [parts.join(' + '),...end];
}
function weekView(p){
 const start=p.from+7*day*week, weekdays=t(['Pirmd.','Otrd.','Trešd.','Ceturtd.','Piektd.','Sestd.','Svētd.'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
 return `<section class="weeks" aria-labelledby="week-name"><div class="weeks-top">
 <div><h2 id="week-name">${t((week+1)+'. nedēļa','Week '+(week+1))} <small>/ ${p.weeks.length}</small></h2>
 <p>${date(start)} – ${date(start+day*6)} ${year}</p></div>
 <div class="arrows"><button data-week="-1" class="icon-btn" aria-label="${t('Iepriekšējā nedēļa','Previous week')}" ${week===0?'disabled':''}>${icon('prev',17)}</button><button data-week="1" class="icon-btn" aria-label="${t('Nākamā nedēļa','Next week')}" ${week===p.weeks.length-1?'disabled':''}>${icon('next',17)}</button></div></div>
 <ol class="schedule">${p.weeks[week].map((s,i)=>`<li class="${!s?(rest?'rest included':'rest'):s==='RACE'?'race':''}"><time>${weekdays[i]} <b>${new Date(start+i*day).getUTCDate()}</b></time><span>${s==='RACE'?t('Sacensību diena','Race day')+', '+longName(p.d):s?sessionLines(s).map(x=>'<span>'+x+'</span>').join(''):t('Atpūta','Rest day')}</span>${!s&&rest?icon('check',16):''}</li>`).join('')}</ol>
 ${glossary()}</section>`;
}
function calendarSettings(p){
 const sub=method==='subscribe', count=rest?p.weeks.length*7:p.count, file=calendarFile(p), feed=file.replace(/^https?:/,'webcal:');
 const name=encodeURIComponent(t('Elektrum enerģiskais treniņu plāns: ','Elektrum Energetic Training Plan: ')+p.description), web=encodeURIComponent(file);
 const add=(href,text)=>`<a class="button red" href="${href}" ${href.startsWith('webcal')?'':'target="_blank" rel="noopener"'}>${text}</a>`;
 const steps=[
  `<p>${t('Atver šo lapu datorā, jo Google Calendar lietotnē tālrunī kalendāru abonēt nevar. Pēc pievienošanas treniņi būs redzami arī tālrunī.','Open this page on a computer, because the Google Calendar phone app can’t subscribe to a calendar. Once added, the sessions also show on your phone.')}</p>${add('https://calendar.google.com/calendar/render?cid='+encodeURIComponent(feed),t('Pievienot Google Calendar','Add to Google Calendar'))}`,
  `<p>${t('Tavs iPhone, iPad vai Mac piedāvās abonēt kalendāru. Apstiprini, un treniņi parādīsies kalendārā.','Your iPhone, iPad or Mac will offer to subscribe. Confirm, and the sessions appear in your calendar.')}</p>${add(feed,t('Pievienot Apple Calendar','Add to Apple Calendar'))}`,
  `<p>${t('Atvērsies Outlook tīmeklī, kur jāapstiprina kalendāra pievienošana.','Outlook opens in your browser, where you confirm the calendar.')}</p>${add('https://outlook.live.com/calendar/0/addfromweb?url='+web+'&name='+name,t('Pievienot Outlook','Add to Outlook'))}<a class="inline" href="https://outlook.office.com/calendar/0/addfromweb?url=${web}&name=${name}" target="_blank" rel="noopener">${t('Man ir darba vai skolas konts','I have a work or school account')}</a>`,
  `<p>${t('Nokopē adresi un pievieno to kalendāram kā abonementu no tīmekļa (URL).','Copy the address and add it to your calendar as a subscription from the web (URL).')}</p><code>${file}</code><button class="button red" data-action="copy">${t('Kopēt adresi','Copy address')}</button>`
 ];
 return `<section class="settings" aria-labelledby="setup">
 <h2 id="setup">${t('Pievienot kalendāram','Add to calendar')}</h2>
 <div class="rest-toggle"><div><b>${t('Iekļaut atpūtas dienas','Include rest days')}</b><small aria-live="polite">${t('Ieraksti kalendārā:','Calendar entries:')} ${count}</small></div>
 <button type="button" class="toggle" role="switch" aria-checked="${rest}" data-action="rest" aria-label="${t('Iekļaut atpūtas dienas','Include rest days')}"><span></span></button></div>
 <div class="methods" role="group" aria-label="${t('Pievienošanas veids','Calendar method')}"><button data-method="subscribe" aria-pressed="${sub}">${icon('repeat',17)}${t('Abonēt','Subscribe')}</button><button data-method="file" aria-pressed="${!sub}">${icon('download',17)}${t('Lejupielādēt','Download')} .ics</button></div>
 <p class="helper">${sub?t('Ja treniņu plāns mainīsies, izmaiņas parādīsies arī tavā kalendārā. Abonementu jebkurā brīdī vari noņemt kalendāra iestatījumos.','If the training plan changes, your calendar updates too. You can remove the subscription at any time in your calendar settings.'):t('Vienreizēja kopija bez automātiskiem atjauninājumiem. Ja jau abonē šo plānu, nepievieno to atkārtoti.','A one-time copy without updates. If you already subscribe to this plan, don’t add it again.')}</p>
 ${sub?`<div class="providers">${providers.map((o,i)=>`<div class="provider"><button data-provider="${i}" aria-expanded="${provider===i}">${brands[i]} ${o||t('Cits kalendārs','Another calendar')} ${icon('down',18)}</button>${provider===i?`<div class="provider-steps">${steps[i]}</div>`:''}</div>`).join('')}</div>`:
 `<a class="button red" href="${file}" download="Elektrum-${p.key}-${lang}.ics">${icon('download',18)} ${t('Lejupielādēt','Download')} .ics</a>`}
 </section>`;
}
function calendar(key) {
 const p=plan(key);
 return `<main class="calendar-page"><div class="wrap"><a class="inline back" href="${solo?'#view/'+key:'#plans/'+p.d}">${icon('left',18)} ${solo?t('Atpakaļ pie plāna','Back to the plan'):t('Atpakaļ pie plāniem','Back to plans')}</a>
 <div class="cal-intro"><div><h1>${p.description}</h1>
 <p><span>${date(p.from)} – ${date(race)} ${year}</span><span>${p.weeks.length} ${t('nedēļas','weeks')}</span><span>${p.daysText} ${t('dienas nedēļā','days a week')}</span></p></div>
 ${solo?'':`<a class="inline" href="#view/${key}">${t('Atvērt plānu','Open plan')} ${icon('right',16)}</a>`}</div>
 <div class="cal-grid">${calendarSettings(p)}${weekView(p)}</div></div></main>`;
}
// Today as a UTC date, and which week of the plan it falls in (negative before the start).
const today = () => {const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
const weekNow = p => Math.floor((today()-p.from)/(7*day));
// The whole plan as a table.
// Top bar of a plan. With a PDF there, it switches between the table and the PDF.
function planBar(p,mode){
 // Opened from a finder result, the arrow leads back to that result.
 const found=finder.answers.length===3, back=found&&!solo?t('Atpakaļ','Back'):t('Visi plāni','All plans');
 const pdf=pdfReady.includes(p.d), tab=(m,x)=>`<a href="#view/${p.key}/${m}" ${mode===m?'aria-current="page"':''}>${x}</a>`;
 return `<header class="view-bar">
 <a class="icon-btn" href="${solo?marathonSite('plans'):found?'#finder':'#plans/'+p.d}" aria-label="${back}" title="${back}">${icon('left',18)}</a>
 <div class="view-title"><h1>${p.description}</h1><p>${p.total} ${t('nedēļas','weeks')}, ${date(p.from)} – ${date(race)}</p></div>
 ${pdf?`<nav class="view-tabs" aria-label="${t('Plāna skats','Plan view')}">${tab('table',t('Tabula','Table'))}${tab('pdf','PDF')}</nav>`:`<span class="pdf-soon">${t('PDF drīzumā','PDF coming soon')}</span>`}
 <a class="cal-link" href="#calendar/${p.key}" title="${t('Pievienot kalendāram','Add to calendar')}">${icon('calendar',19)}<span>${t('Pievienot kalendāram','Add to calendar')}</span></a>
 ${pdf?`<a class="button red" href="${p.pdf}" download="${fileName(p)}" aria-label="${t('Lejupielādēt PDF','Download PDF')}">${icon('download',18)}<span>${t('Lejupielādēt PDF','Download PDF')}</span></a>`:''}</header>`;
}
function planSheet(p){
 const long=t(['Pirmdiena','Otrdiena','Trešdiena','Ceturtdiena','Piektdiena','Sestdiena','Svētdiena'],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
 const now=weekNow(p);
 // Keeps "3 km VS" and "10x (" together when a line wraps.
 const tidy=x=>x.replace(/ · ((24 h|Treniņš|End) .*)$/,'. $1').split(' · ').join(' + ').replace(/(\d) (km|min|m|h)(?=\W|$)/g,'$1\u00a0$2').replace(/(km|min|m) (VS|ĻVS|EASY|V EASY|MT|PT|HT|T|TS|5T|10T)(?=\W|$)/g,'$1\u00a0$2').replace(/! (\d)/g,'!\u00a0$1').replace(/(\d+x) \(/g,'$1\u00a0(');
 const cell=(x,i,d)=>{
  const at=p.from+(i*7+d)*day, label=`<span class="day">${long[d]}, ${date(at)}</span>`;
  return `<td class="${!x?'rest':x==='RACE'?'race':''} ${at===today()?'today':''}">${label}<span>${!x?t('Atpūta','Rest'):x==='RACE'?t('Sacensību diena','Race day'):tidy(x)}</span></td>`;
 };
 const narrow=[0,1,2,3,4,5,6].map(d=>p.weeks.every(w=>!w[d]));
 return `<main class="sheet-page">${planBar(p,'table')}
 <div class="wrap sheet"><table><caption class="sr">${p.description}</caption><colgroup><col class="week">${narrow.map(x=>`<col ${x?'class="narrow"':''}>`).join('')}</colgroup>
 <thead><tr><th scope="col">${t('Nedēļa','Week')}</th>${long.map((x,d)=>`<th scope="col">${narrow[d]?`<abbr title="${x}">${x.slice(0,t(5,3))}${t('.','')}</abbr>`:x}</th>`).join('')}</tr></thead>
 <tbody>${p.weeks.map((w,i)=>`<tr class="${i===now?'now':''}"><th scope="row"><b>${t((i+1)+'. nedēļa','Week '+(i+1))}</b><small>${date(p.from+i*7*day)} – ${date(p.from+(i*7+6)*day)}</small>${i===now?`<em>${t('Šonedēļ','This week')}</em>`:''}</th>${w.map((x,d)=>cell(x,i,d)).join('')}</tr>`).join('')}</tbody></table>
 <p class="rest-note">${t('Pārējās dienās atpūta.','All other days are rest days.')}${pdfReady.includes(p.d)?'':t(' Plāna PDF būs pieejams drīzumā.',' A PDF of the plan is coming soon.')}</p>
 <div class="sheet-notes"><div>${glossary(p)}</div><div class="keep"><h2>${t('Ievēro!','Keep in mind!')}</h2><p>${t('Paātrinājumus vai tempa skrējienus nav ieteicams skriet tad, ja temperatūra ir zem nulles grādiem un ir slidens vai sasnidzis daudz sniega. Ja laika apstākļi nav piemēroti, tad paātrinājumus vai tempa treniņu aizvieto ar vieglu skrējienu.','It is not recommended to run accelerations or tempo runs if the temperature is below zero, if it is slippery, or if there is a lot of snow. If the weather is not appropriate, accelerations or tempo runs should be replaced with an easy run.')}</p></div></div></div></main>`;
}
// PDF viewer: draws the plan with PDF.js so it looks the same in every browser.
let zoom=1, drawing=0;
function viewer(p){
 return `<main class="viewer">${planBar(p,'pdf')}
 <div class="view-zoom" role="group" aria-label="${t('Tālummaiņa','Zoom')}"><button class="icon-btn" data-zoom="0.8" aria-label="${t('Samazināt','Zoom out')}">${icon('minus',17)}</button><button class="icon-btn" data-zoom="1.25" aria-label="${t('Palielināt','Zoom in')}">${icon('plus',17)}</button></div>
 <div class="view-stage" tabindex="0" role="region" aria-label="${t('Treniņu plāns','Training plan')}"><div class="view-pages"><p class="view-note" role="status">${t('Atver plānu…','Opening the plan…')}</p></div></div></main>`;
}
async function showPdf(p){
 const turn=++drawing, stage=app.querySelector('.view-stage'), pages=app.querySelector('.view-pages');
 zoom=1;
 try{
  const lib=await import('./assets/pdfjs/pdf.min.js');
  lib.GlobalWorkerOptions.workerSrc=new URL('assets/pdfjs/pdf.worker.min.js',document.baseURI).href;
  const task=lib.getDocument({url:new URL(p.pdf,document.baseURI).href}), doc=await task.promise, sheets=[];
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n), size=page.getViewport({scale:1}), viewport=page.getViewport({scale:3400/Math.max(size.width,size.height)});
   const canvas=document.createElement('canvas');
   canvas.width=Math.round(viewport.width);canvas.height=Math.round(viewport.height);
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',p.description+(doc.numPages>1?', '+n+' / '+doc.numPages:''));
   await page.render({canvas,viewport}).promise;
   sheets.push(canvas);
  }
  task.destroy();
  if(turn!==drawing)return;
  pages.replaceChildren(...sheets);fitPages();panAndZoom(stage);
  // On a phone the whole page is too small to read, so start at full height, from the left edge.
  if(innerWidth<=720){zoom=Math.min(6,Math.max(1,(stage.clientHeight-20)/sheets[0].getBoundingClientRect().height));fitPages();stage.scrollLeft=0}
 }catch(error){
  if(turn!==drawing)return;
  console.error(error);
  pages.innerHTML=`<p class="view-note">${t('Plānu neizdevās parādīt.','The plan could not be shown.')} <a href="${p.pdf}">${t('Atvērt PDF failu','Open the PDF file')}</a></p>`;
 }
}
// At zoom 1 the whole page fits the window.
function fitPages(){
 const stage=app.querySelector('.view-stage'), first=stage?.querySelector('canvas');
 if(!first)return;
 const pad=innerWidth>720?48:20, ratio=first.width/first.height;
 const width=Math.min(stage.clientWidth-pad,(stage.clientHeight-pad)*ratio)*zoom;
 stage.querySelectorAll('canvas').forEach(c=>{c.style.width=Math.max(width,200)+'px'});
 app.querySelector('[data-zoom="0.8"]').disabled=zoom<=1;
 app.querySelector('[data-zoom="1.25"]').disabled=zoom>=6;
}
function zoomTo(next,x,y){
 const stage=app.querySelector('.view-stage'), box=stage.getBoundingClientRect();
 x??=box.left+box.width/2;y??=box.top+box.height/2;
 const pages=stage.querySelector('.view-pages'), before=pages.getBoundingClientRect(), fx=(x-before.left)/before.width, fy=(y-before.top)/before.height;
 zoom=Math.min(6,Math.max(1,next));fitPages();
 const after=pages.getBoundingClientRect();
 stage.scrollLeft+=after.left+fx*after.width-x;stage.scrollTop+=after.top+fy*after.height-y;
}
function panAndZoom(stage){
 let pinch=null, drag=null, moved=false;
 const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 stage.addEventListener('touchstart',e=>{pinch=e.touches.length===2?{gap:gap(e),zoom}:null},{passive:true});
 stage.addEventListener('touchmove',e=>{
  if(!pinch||e.touches.length!==2)return;
  e.preventDefault();moved=true;
  zoomTo(pinch.zoom*gap(e)/pinch.gap,(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2);
 },{passive:false});
 stage.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoomTo(zoom*Math.exp(-e.deltaY/200),e.clientX,e.clientY)}},{passive:false});
 stage.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};addEventListener('pointerup',()=>{drag=null},{once:true})});
 stage.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)moved=true;
  if(moved){stage.scrollLeft=drag.left-e.clientX+drag.x;stage.scrollTop=drag.top-e.clientY+drag.y}
 });
 stage.addEventListener('click',e=>{if(!moved&&e.target.tagName==='CANVAS')zoomTo(zoom>1.05?1:innerWidth>720?2:2.8,e.clientX,e.clientY)});
}
addEventListener('resize',fitPages);
function jump(what){
 if(!what||what==='top'){window.scrollTo(0,0);return}
 // The plan table opens at the current week.
 const node=what==='view'?app.querySelector('tr.now:not(:first-child)'):document.getElementById(what);
 if(node)node.scrollIntoView({block:'start'});else scrollTo(0,0);
}
function display(move=true){
 const [route,slug,mode]=getRoute(), view=route==='view'&&id(slug), cal=route==='calendar'&&id(slug), find=route==='finder';
 if(route==='plans' && distances.includes(+slug))distance=+slug;
 // A phone starts with the table, a larger screen with the PDF, unless the address says which.
 const asPdf=view&&pdfReady.includes(plan(slug).d)&&(mode==='pdf'||mode!=='table'&&innerWidth>720);
 document.documentElement.lang=lang;
 // "#view/..." links resolve against <base>, not the address bar, so it carries the language and "solo".
 document.querySelector('base').href='/rrm-training/?lang='+lang+(solo?'&solo':'');
 if(cal&&move)week=Math.min(Math.max(weekNow(plan(slug)),0),plan(slug).total-1);
 document.title=(view||cal?plan(slug).description:find?finderName():title())+' | '+t('Rimi Rīgas maratons','Rimi Riga Marathon');
 if(embed){app.innerHTML=`<main>${finderView()}</main>`;return}
 app.innerHTML=view?(asPdf?viewer:planSheet)(plan(slug)):solo&&cal?calendar(slug):header()+(cal?calendar(slug):find?`<main class="finder-page">${finderView()}</main>`:`<main>${hero()}${finderBlock()}${catalogue()}${more()}</main>`)+footer(find);
 if(asPdf)showPdf(plan(slug));
 if(move)jump(cal||find?'top':route);
}
function respond(focus) {
 const [route,key]=getRoute();
 if(route==='calendar'&&id(key)){
  const p=plan(key);
  app.querySelector('.settings').outerHTML=calendarSettings(p);
  app.querySelector('.weeks').outerHTML=weekView(p);
 }else if(route==='finder'){
  app.querySelector('.find-panel').outerHTML=finderPanel();
  app.querySelectorAll('.find-photo img:not(.brand)').forEach((img,i)=>img.classList.toggle('on',i===finder.answers.length));
 }
 if(focus)app.querySelector(focus)?.focus({preventScroll:true});
}
// The three answers in English, whatever language the visitor uses.
function answersInEnglish(a){
 const was=lang;lang='en';
 const text=[distances[a[0]]+' km',volumeAnswers(distances[a[0]])[a[1]],['1–2','3','4','5','6','7'][a[2]]+' days'].join(', ');
 lang=was;return text;
}
// Counts a plan once when it is opened, not again when switching between the table and the PDF.
let counted='';
function countPlan(){
 const [route,key,mode]=getRoute(), now=route==='view'&&id(key)?key:'';
 if(now&&now!==counted)count('Plan opened',{plan:key+'-'+lang,from:solo?'marathon site':'app'});
 counted=now;
}
let at=getRoute()[0];
function navigate(){
 countPlan();
 const from=at, planPage=x=>x==='view'||x==='calendar';
 at=getRoute()[0];
 week=0;rest=false;method='subscribe';provider='';
 // The finder keeps its answers while a plan is open, so going back shows the result again.
 if(!planPage(at)&&!planPage(from)||at==='plans')finder={answers:[],choice:null,pick:''};
 display();
}
// Bring the finder back into view only when the runner has scrolled past its top.
function showFinder(){
 if(embed){app.querySelector('.find-panel').scrollTop=0;return}
 if(app.querySelector('.finder').getBoundingClientRect().top<0)jump('finder');
}
function go(hash){
 if(location.hash===hash)navigate();
 else location.hash=hash;
}
window.addEventListener('hashchange',navigate);
// PDF downloads and calendar buttons.
function countLink(a){
 const pdf=a.hasAttribute('download')&&a.href.match(/(\d+-\w+-\w\w)\.pdf$/), key=getRoute()[1]+'-'+lang;
 if(pdf)count('PDF downloaded',{plan:pdf[1]});
 else if(a.closest('.settings')&&/\.ics$/.test(a.pathname))count('Calendar added',{plan:key,to:a.hasAttribute('download')?'File':providers[provider]||'Other'});
 else if(a.closest('.provider-steps')&&/calendar\.google|outlook\./.test(a.host))count('Calendar added',{plan:key,to:providers[provider]});
}
// Puts the chosen distance in the address, so going back or reloading shows the same plans.
function rememberDistance(){
 const url=new URL(location.href);url.hash='plans/'+distance;history.replaceState(null,'',url);
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a');
 if(!target)return;
 if(target.tagName==='A'){
  countLink(target);
  if(target.target)return;
  if(target.hash && !e.metaKey && !e.ctrlKey && !e.shiftKey){e.preventDefault();if(target.closest('.catalogue'))rememberDistance();go(target.hash)}
  return;
 }
 const data=target.dataset,action=data.action;
 if(data.lang){
  const was=getRoute()[0];
  const old=app.querySelector(was==='finder'?'.finder':'.catalogue')?.getBoundingClientRect().top;
  lang=data.lang;const url=new URL(location.href);url.searchParams.set('lang',lang);
  if(location.protocol!=='file:')history.replaceState(null,'',url);
  display(false);
  if(old!==undefined&&old<30)scrollBy(0,app.querySelector(was==='finder'?'.finder':'.catalogue').getBoundingClientRect().top-old);
  return;
 }
 if(data.distance){
  distance=+data.distance;
  rememberDistance();
  const old=app.querySelector('.catalogue').getBoundingClientRect().top;
  app.querySelector('.catalogue').outerHTML=catalogue();
  app.querySelector('[data-distance="'+distance+'"]').focus({preventScroll:true});
  if(old<1 || old>window.innerHeight*0.3)jump('plans');
  return;
 }
 if(action==='close'||(action==='back'&&!finder.answers.length)){go('#plans/'+distance);return}
 if(data.index!==undefined){
  finder.choice=+data.index;finder.pick='';
  respond('[data-index="'+finder.choice+'"]');return;
 }
 if(action==='next' || action==='back'|| action==='restart'){
  if(action==='next' && finder.choice!==null){finder.answers.push(finder.choice);finder.choice=null;
   const a=finder.answers;
   if(a.length===1)count('Finder started',{distance:distances[a[0]]+' km'});
   if(a.length===3)count('Finder result',{answers:answersInEnglish(a),plan:match(a).main.key+'-'+lang});
   if(finder.answers.length===1){distance=distances[finder.answers[0]];}
  }
  if(action==='back')finder.choice=finder.answers.pop();
  if(action==='restart')finder={answers:[],choice:null,pick:''};
  respond('.find-panel h2');showFinder();return;
 }
 if(data.zoom){zoomTo(zoom*data.zoom);return}
 if(data.pick){finder.pick=data.pick;respond('.find-panel h2');showFinder();return}
 if(data.week){
  week+=+data.week;respond('[data-week="'+data.week+'"]:not(:disabled)');
  if(window.innerWidth<=820&&app.querySelector('.weeks').getBoundingClientRect().top<0)jump('week-name');
  return;
 }
 if(action==='copy'){
  count('Calendar added',{plan:getRoute()[1]+'-'+lang,to:'Copied address'});
  const code=app.querySelector('.provider-steps code'), done=()=>{target.textContent=t('Adrese nokopēta','Address copied')};
  // Without clipboard access, select the address so it can be copied by hand.
  const select=()=>getSelection().selectAllChildren(code);
  if(navigator.clipboard)navigator.clipboard.writeText(code.textContent).then(done,select);else select();
  return;
 }
 if(action==='rest'){rest=!rest;respond('[data-action="rest"]');return}
 if(data.method){method=data.method;provider='';respond('[data-method="'+method+'"]');return}
 if(data.provider!==undefined){
  provider=provider===+data.provider?'':+data.provider;
  respond('[data-provider="'+data.provider+'"]');
  if(provider!=='')app.querySelector('.provider-steps').scrollIntoView({block:'nearest'});
  return;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||embed)return;
 if(getRoute()[0]==='finder')go('#plans');
 if(getRoute()[0]==='view'&&zoom>1)zoomTo(1);
 if(getRoute()[0]==='calendar')app.querySelector('.back').click();
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
display();
countPlan();
// The finder page starts at its top, also when it is opened straight from the marathon site.
document.fonts.ready.then(()=>{const [route]=getRoute();if(location.hash)jump(route==='finder'?'top':route)});
