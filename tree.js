/* Капитал Без Суеты — страница «Дерево капитала»: тексты, счётчики, калькулятор. */
{
/* ================= i18n ================= */
const T={
ru:{loading:"3D-дерево загружается",
heroSf:(m,s)=>`Листайте — и смотрите, как ${m} в месяц${s?` и стартовые ${s}`:''} превращаются в капитал, если не торопиться.`,c1sf:m=>`${m} в месяц. Не героизм, а привычка: отложить в день стипендии или зарплаты.`,c5tf:y=>`Год ${y}: дерево плодоносит само`,c5sf:(i,c,d)=>`Вложено ${i}, капитал — ${c}. Ещё ${d} вырастил процент.`,notef:(m,r,s)=>`Пример: ${s?`${s} на старте и `:''}${m} в месяц, ${r}% годовых (условно), без инфляции и налогов.`,
tlA:"Этапы роста дерева",tl1:"Росток",tl1y:"старт",tl2:"Корни",tl2y:"1–2 года",tl3:"Ствол",tl3y:"3–4 года",tl4:"Ветви",tl4y:"5–6 лет",tl5:"Крона",tl5y:"7–8 лет",tl6:"Капитал",tl6y:"10 лет",
tpT:"Ваше дерево",tpSub:"меняется вместе с расчётом",mp1:"Толщина ствола",mp1v:"стартовая сумма",mp2:"Густота листвы",mp2v:"взнос в месяц",mp3:"Размер кроны",mp3v:"итоговый капитал",mp4:"Плоды-монеты",mp4v:"доля процентов в итоге",mp5:"Свечение",mp5v:"ставка",tpR0:"Вернуть пример (300 000 в месяц, 10%)",
ttA:"Управление 3D-сценой",tZin:"Приблизить",tZout:"Отдалить",tRst:"Вернуть вид",thint:"Тяните, чтобы вращать · Ctrl + колесо — приблизить",qA:"Качество графики",qauto:"Авто",qhigh:"HD",qlow:"Эконом",brand:"Капитал Без Суеты",hdrLink:"Основной сайт",
heroEb:"Сложный процент — наглядно",heroT:"Десять лет за одну прокрутку",heroS:"Листайте — и смотрите, как 300 000 сум в месяц превращаются в капитал, если не торопиться.",cue:"Листайте вниз",
c1e:"01 · Старт",c1t:"Всё начинается с одной монеты",c1s:"300 000 сум в месяц. Не героизм, а привычка: отложить в день стипендии или зарплаты.",
c2e:"02 · Корни",c2t:"Первые годы рост почти не виден",c2s:"Зато крепнут корни: подушка, дисциплина, понимание. Большинство бросает именно здесь.",
c3e:"03 · Ствол",c3t:"Процент начинает работать на процент",c3s:"Доход начисляется уже не только на ваши взносы, но и на прошлый доход. Кривая выгибается вверх.",
c4e:"04 · Крона",c4t:"Самый быстрый рост — в последние годы",c4s:"За последние три года капитал прибавляет больше, чем за первые пять. Поэтому так важно начать рано.",
c5e:"05 · Плоды",c5t:"Год 10: дерево плодоносит само",c5s:"Вложено 36 млн сум, капитал — 61,5 млн. Ещё 25,5 млн вырастил процент.",
mY:"Год",mIn:"Вложено",mCap:"Капитал",lgIn:"Ваши взносы",lgPct:"Доход от процентов",
note:"Пример: 300 000 сум в месяц, условно 10% годовых, без инфляции и налогов. Не инвестиционная рекомендация.",
hbEb:"Как вырастить своё",hbT:"Три привычки, на которых держится дерево",hbS:"Не нужно много денег. Нужна система, которая работает без силы воли.",
h1t:"Сначала заплатите себе",h1s:"Откладывайте в день стипендии или зарплаты — а не то, что останется в конце месяца.",
h2t:"Подушка безопасности",h2s:"3–6 месяцев обязательных расходов на отдельном счёте. Тогда неприятность не заставит забирать вложения.",
h3t:"Регулярность важнее суммы",h3s:"Небольшой взнос каждый месяц обгоняет крупную сумму «когда-нибудь потом».",
cmEb:"Цена ожидания",cmT:"Время — самый дорогой ресурс в этой формуле",cmS:"Тот же взнос, та же доходность. Разница только в том, когда вы начали и сколько лет дерево успело расти.",
cmA:"Начать сейчас · 10 лет",cmB:"Через 3 года · 7 лет",cmC:"Через 5 лет · 5 лет",cmLoss:"Отложить старт на 3 года стоит",cmNote:"300 000 сум в месяц, 10% годовых, капитализация раз в месяц.",
clEb:"Калькулятор",clT:"Посчитайте своё дерево",clS:"Подставьте свои цифры: двигайте ползунки или впишите точное число.",
fS:"Стартовая сумма",fM:"Взнос в месяц",fY:"Срок",fR:"Доходность в год",rTot:"Итого",rIn:"Ваши вложения",rPct:"Доход от процентов",
clNote:"Проценты начисляются раз в месяц, инфляция и налоги не учтены. Это учебный пример, а не обещание дохода.",
fqEb:"Вопросы",fqT:"Частые вопросы",
q1:"Сколько нужно, чтобы начать?",a1:"Хоть 50 000 сум в месяц. Важна регулярность, а не размер первого взноса: привычка вырастает раньше капитала.",
q2:"Откуда 10% годовых?",a2:"Это условная цифра для наглядности. Реальная доходность зависит от инструмента и может быть выше или ниже.",
q3:"Где получить такую доходность?",a3:"Вклады, облигации, фонды — у каждого свой риск и своя ставка. Сравнивайте условия и помните: реальная доходность — это ставка минус инфляция.",
q4:"Это инвестиционный совет?",a4:"Нет. Это учебный материал о том, как работает сложный процент. Решения принимайте сами и проверяйте условия банка или брокера.",
ctT:"Посадите первую монету сегодня",ctS:"Калькуляторы, уроки и квиз о деньгах — на основном сайте «Капитал Без Суеты».",ctB:"Перейти на сайт",
foot:"Материалы созданы для обучения и не являются инвестиционной рекомендацией.",
cur:"сум",yrs:"лет",M:"млн",loc:"ru-RU",title:"Капитал Без Суеты — дерево капитала"},
uz:{loading:"3D daraxt yuklanmoqda",
heroSf:(m,s)=>`Aylantiring va ${s?`boshlang‘ich ${s} hamda `:''}oyiga ${m} shoshilmasdan qanday kapitalga aylanishini ko‘ring.`,c1sf:m=>`Oyiga ${m}. Qahramonlik emas, odat: stipendiya yoki maosh kunida chetga qo‘yish.`,c5tf:y=>`${y}-yil: daraxt o‘zi meva beradi`,c5sf:(i,c,d)=>`${i} qo‘yildi, kapital — ${c}. Yana ${d} ni foiz o‘stirdi.`,notef:(m,r,s)=>`Misol: ${s?`boshida ${s}, `:''}oyiga ${m}, shartli yillik ${r}%, inflyatsiya va soliqlarsiz.`,
tlA:"Daraxt o‘sish bosqichlari",tl1:"Nihol",tl1y:"boshlanish",tl2:"Ildiz",tl2y:"1–2 yil",tl3:"Tana",tl3y:"3–4 yil",tl4:"Shoxlar",tl4y:"5–6 yil",tl5:"Shox-barg",tl5y:"7–8 yil",tl6:"Kapital",tl6y:"10 yil",
tpT:"Sizning daraxtingiz",tpSub:"hisob bilan birga o‘zgaradi",mp1:"Tana yo‘g‘onligi",mp1v:"boshlang‘ich summa",mp2:"Barglar zichligi",mp2v:"oylik badal",mp3:"Shox-barg hajmi",mp3v:"yakuniy kapital",mp4:"Tanga-mevalar",mp4v:"yakunda foizlar ulushi",mp5:"Yorqinlik",mp5v:"stavka",tpR0:"Misolni qaytarish (oyiga 300 000, 10%)",
ttA:"3D sahnani boshqarish",tZin:"Yaqinlashtirish",tZout:"Uzoqlashtirish",tRst:"Ko‘rinishni qaytarish",thint:"Aylantirish uchun torting · Ctrl + g‘ildirak — yaqinlashtirish",qA:"Grafika sifati",qauto:"Avto",qhigh:"HD",qlow:"Tejam",brand:"Shoshmasdan Kapital",hdrLink:"Asosiy sayt",
heroEb:"Murakkab foiz — ko‘rgazmali",heroT:"O‘n yil — bitta aylantirishda",heroS:"Aylantiring va oyiga 300 000 so‘m shoshilmasdan qanday kapitalga aylanishini ko‘ring.",cue:"Pastga aylantiring",
c1e:"01 · Boshlanish",c1t:"Hammasi bitta tangadan boshlanadi",c1s:"Oyiga 300 000 so‘m. Qahramonlik emas, odat: stipendiya yoki maosh kunida chetga qo‘yish.",
c2e:"02 · Ildizlar",c2t:"Dastlabki yillarda o‘sish deyarli sezilmaydi",c2s:"Lekin ildizlar mustahkamlanadi: zaxira, intizom, tushunish. Ko‘pchilik aynan shu yerda to‘xtaydi.",
c3e:"03 · Tana",c3t:"Foiz foiz uchun ishlay boshlaydi",c3s:"Daromad endi faqat badallaringizga emas, oldingi daromadga ham hisoblanadi. Egri chiziq yuqoriga egiladi.",
c4e:"04 · Shox-shabba",c4t:"Eng tez o‘sish — so‘nggi yillarda",c4s:"So‘nggi uch yilda kapital dastlabki besh yildagidan ko‘proq o‘sadi. Shuning uchun erta boshlash muhim.",
c5e:"05 · Mevalar",c5t:"10-yil: daraxt o‘zi meva beradi",c5s:"36 mln so‘m qo‘yildi, kapital — 61,5 mln. Yana 25,5 mln ni foiz o‘stirdi.",
mY:"Yil",mIn:"Qo‘yildi",mCap:"Kapital",lgIn:"Badallaringiz",lgPct:"Foizdan daromad",
note:"Misol: oyiga 300 000 so‘m, shartli yillik 10%, inflyatsiya va soliqlarsiz. Investitsiya tavsiyasi emas.",
hbEb:"O‘zingiznikini qanday o‘stirish",hbT:"Daraxt tayanadigan uchta odat",hbS:"Ko‘p pul kerak emas. Iroda kuchisiz ishlaydigan tizim kerak.",
h1t:"Avval o‘zingizga to‘lang",h1s:"Stipendiya yoki maosh kunida chetga qo‘ying — oy oxirida qolganini emas.",
h2t:"Xavfsizlik yostig‘i",h2s:"Alohida hisobda 3–6 oylik majburiy xarajat. Shunda kutilmagan holat sarmoyani olishga majbur qilmaydi.",
h3t:"Muntazamlik summadan muhimroq",h3s:"Har oy kichik badal «keyinroq»gi katta summadan o‘zib ketadi.",
cmEb:"Kutishning narxi",cmT:"Vaqt — bu formuladagi eng qimmat resurs",cmS:"Badal bir xil, daromadlilik bir xil. Farq faqat qachon boshlaganingiz va daraxt necha yil o‘sganida.",
cmA:"Hozir boshlash · 10 yil",cmB:"3 yildan keyin · 7 yil",cmC:"5 yildan keyin · 5 yil",cmLoss:"Boshlashni 3 yilga kechiktirish narxi",cmNote:"Oyiga 300 000 so‘m, yillik 10%, oylik kapitallashuv.",
clEb:"Kalkulyator",clT:"O‘z daraxtingizni hisoblang",clS:"O‘z raqamlaringizni kiriting: slayderlarni suring yoki aniq sonni yozing.",
fS:"Boshlang‘ich summa",fM:"Oylik badal",fY:"Muddat",fR:"Yillik daromadlilik",rTot:"Jami",rIn:"Sizning badallaringiz",rPct:"Foizdan daromad",
clNote:"Foiz oyiga bir marta hisoblanadi, inflyatsiya va soliqlar hisobga olinmagan. Bu o‘quv misoli, daromad va’dasi emas.",
fqEb:"Savollar",fqT:"Ko‘p beriladigan savollar",
q1:"Boshlash uchun qancha kerak?",a1:"Oyiga 50 000 so‘m ham yetadi. Muhimi — muntazamlik: odat kapitaldan oldin o‘sadi.",
q2:"Yillik 10% qayerdan?",a2:"Bu ko‘rgazmalilik uchun shartli raqam. Haqiqiy daromad vositaga bog‘liq, yuqori yoki past bo‘lishi mumkin.",
q3:"Bunday daromadni qayerdan olish mumkin?",a3:"Omonatlar, obligatsiyalar, fondlar — har birining o‘z xavfi va stavkasi bor. Shartlarni solishtiring: real daromad — stavka minus inflyatsiya.",
q4:"Bu investitsiya maslahatimi?",a4:"Yo‘q. Bu murakkab foiz haqidagi o‘quv materiali. Qarorlarni o‘zingiz qabul qiling va bank yoki broker shartlarini tekshiring.",
ctT:"Birinchi tangani bugun eking",ctS:"Pul haqida kalkulyatorlar, darslar va kviz — «Shoshmasdan Kapital» asosiy saytida.",ctB:"Saytga o‘tish",
foot:"Materiallar o‘quv maqsadida yaratilgan va investitsiya tavsiyasi emas.",
cur:"so‘m",yrs:"yil",M:"mln",loc:"uz-UZ",title:"Shoshmasdan Kapital — kapital daraxti"},
en:{loading:"Loading the 3D tree",
heroSf:(m,s)=>`Scroll and watch ${m} a month${s?` plus ${s} to start`:''} grow into capital when you don’t rush it.`,c1sf:m=>`${m} a month. Not heroics, a habit: set it aside on payday.`,c5tf:y=>`Year ${y}: the tree bears fruit on its own`,c5sf:(i,c,d)=>`${i} put in, ${c} in capital. Interest grew the other ${d}.`,notef:(m,r,s)=>`Example: ${s?`${s} to start and `:''}${m} a month at an assumed ${r}% a year, before inflation and taxes.`,
tlA:"Tree growth stages",tl1:"Sprout",tl1y:"start",tl2:"Roots",tl2y:"years 1–2",tl3:"Trunk",tl3y:"years 3–4",tl4:"Branches",tl4y:"years 5–6",tl5:"Crown",tl5y:"years 7–8",tl6:"Capital",tl6y:"year 10",
tpT:"Your tree",tpSub:"changes with your numbers",mp1:"Trunk thickness",mp1v:"starting amount",mp2:"Leaf density",mp2v:"monthly deposit",mp3:"Crown size",mp3v:"final capital",mp4:"Coin fruits",mp4v:"interest share of the total",mp5:"Glow",mp5v:"rate",tpR0:"Back to the example (300,000 a month, 10%)",
ttA:"3D scene controls",tZin:"Zoom in",tZout:"Zoom out",tRst:"Reset view",thint:"Drag to rotate · Ctrl + wheel to zoom",qA:"Graphics quality",qauto:"Auto",qhigh:"HD",qlow:"Lite",brand:"Calm Capital",hdrLink:"Main site",
heroEb:"Compound interest, visualised",heroT:"Ten years in a single scroll",heroS:"Scroll and watch 300,000 UZS a month grow into capital when you don’t rush it.",cue:"Scroll down",
c1e:"01 · Start",c1t:"It all starts with a single coin",c1s:"300,000 UZS a month. Not heroics, a habit: set it aside on payday.",
c2e:"02 · Roots",c2t:"In the first years growth is barely visible",c2s:"But the roots get stronger: a safety net, discipline, understanding. Most people quit right here.",
c3e:"03 · Trunk",c3t:"Interest starts earning interest",c3s:"Returns now accrue not only on your deposits but on past returns too. The curve bends upward.",
c4e:"04 · Crown",c4t:"The fastest growth comes last",c4s:"In the final three years capital adds more than in the first five. That’s why starting early matters.",
c5e:"05 · Fruit",c5t:"Year 10: the tree bears fruit on its own",c5s:"36M UZS put in, 61.5M in capital. Interest grew the other 25.5M.",
mY:"Year",mIn:"Put in",mCap:"Capital",lgIn:"Your deposits",lgPct:"Interest earned",
note:"Example: 300,000 UZS a month at an assumed 10% a year, before inflation and taxes. Not investment advice.",
hbEb:"Grow your own",hbT:"Three habits the tree stands on",hbS:"You don’t need much money. You need a system that works without willpower.",
h1t:"Pay yourself first",h1s:"Save on payday, not whatever is left at the end of the month.",
h2t:"Emergency fund",h2s:"3–6 months of essential expenses in a separate account, so a bad surprise never forces you to cash out.",
h3t:"Consistency beats size",h3s:"A small deposit every month beats a big sum “someday”.",
cmEb:"The cost of waiting",cmT:"Time is the most expensive input in this formula",cmS:"Same deposit, same return. The only difference is when you start and how long the tree gets to grow.",
cmA:"Start now · 10 years",cmB:"In 3 years · 7 years",cmC:"In 5 years · 5 years",cmLoss:"Starting 3 years later costs",cmNote:"300,000 UZS a month, 10% a year, compounded monthly.",
clEb:"Calculator",clT:"Calculate your tree",clS:"Plug in your numbers: drag the sliders or type an exact value.",
fS:"Starting amount",fM:"Monthly deposit",fY:"Term",fR:"Return per year",rTot:"Total",rIn:"Your deposits",rPct:"Interest earned",
clNote:"Compounded monthly; inflation and taxes not included. A learning example, not a promise of returns.",
fqEb:"Questions",fqT:"FAQ",
q1:"How much do I need to start?",a1:"Even 50,000 UZS a month. Consistency matters more than the first deposit: the habit grows before the capital does.",
q2:"Why 10% a year?",a2:"It’s an assumed figure for illustration. Real returns depend on the instrument and can be higher or lower.",
q3:"Where can I get such a return?",a3:"Deposits, bonds, funds — each has its own risk and rate. Compare terms and remember: real return is the rate minus inflation.",
q4:"Is this investment advice?",a4:"No. It’s learning material about how compound interest works. Make your own decisions and check your bank’s or broker’s terms.",
ctT:"Plant your first coin today",ctS:"Money calculators, lessons and a quiz on the Calm Capital main site.",ctB:"Go to the site",
foot:"Educational material, not investment advice.",
cur:"UZS",yrs:"yrs",M:"M",loc:"en-US",title:"Calm Capital — the capital tree"}};

const $=id=>document.getElementById(id);
let lang='ru';
const readStore=()=>{try{return JSON.parse(localStorage.getItem('kbs')||'{}')||{}}catch(e){return {}}};
const writeStore=(k,v)=>{try{const s=readStore();s[k]=v;localStorage.setItem('kbs',JSON.stringify(s))}catch(e){}};
{const s=readStore().lang;if(T[s])lang=s}

function splitWords(el){
  const words=el.textContent.trim().split(/\s+/);
  el.innerHTML=words.map((w,i)=>`<span class="wm"><span class="w" style="--i:${i}">${w.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</span></span>`).join(' ');
}
function applyLang(l){
  lang=l;const d=T[l];
  document.documentElement.lang=l;document.title=d.title;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const v=d[el.dataset.i18n];if(v!=null)el.textContent=v});
  document.querySelectorAll('[data-i18n-aria]').forEach(el=>{const v=d[el.dataset.i18nAria];if(v!=null){el.setAttribute('aria-label',v);if(el.tagName==='BUTTON')el.title=v}});
  if(typeof qLabel==='function')qLabel();
  document.querySelectorAll('[data-split]').forEach(splitWords);
  document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
  writeStore('lang',l);
  last=-1;kick();calc();buildCmp();
}
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>applyLang(b.dataset.l)));

/* ================= тема ================= */
function setTheme(t){
  if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  writeStore('theme',t);
  drawChart();if(typeof layout==='function'){layout();kick()}
}
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.t)));
document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===(document.documentElement.dataset.theme||'auto')));

/* ================= деньги ================= */
const fv=(S,P,annual,months)=>{const r=annual/12,g=(1+r)**months;return S*g+(r===0?P*months:P*(g-1)/r)};
const mln=v=>{const d=T[lang];return (v/1e6).toLocaleString(d.loc,{minimumFractionDigits:1,maximumFractionDigits:1})+' '+d.M};
const f1=n=>n.toFixed(1);
const full=v=>Math.round(v).toLocaleString(T[lang].loc)+' '+T[lang].cur;

/* ================= размеры мини-графика ================= */
const sceneBox=$('sceneBox');
let spW=300,spH=58;
function layout(){
  const sp=$('spark'),b=sp.getBoundingClientRect();
  if(b.width){sp.setAttribute('viewBox',`0 0 ${b.width.toFixed(0)} ${b.height.toFixed(0)}`);spW=b.width;spH=b.height}
  last=-1;
}

/* ================= покадровое обновление ================= */
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const caps=[...document.querySelectorAll('.cap')],steps=[...document.querySelectorAll('.steps i')];
const meter=$('meter'),story=$('story');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let target=0,cur=0,last=-1,running=false;
let VMAX=66e6,YT=10;

function render(p){
  window.treeProgress=p;
  const S0=vals.nS,M0=vals.nM,A0=vals.nR/100,yrs=seg(p,.08,.92)*YT,m=yrs*12,inv=S0+M0*m,cap=fv(S0,M0,A0,m);
  $('mY').textContent=yrs.toLocaleString(T[lang].loc,{minimumFractionDigits:1,maximumFractionDigits:1});
  $('mIn').textContent=mln(inv);$('mCap').textContent=mln(cap);
  const share=cap>0?(cap-inv)/cap*100:0;$('sI').style.width=(100-share).toFixed(1)+'%';$('sP').style.width=share.toFixed(1)+'%';
  // мини-график
  const X=y=>4+(spW-8)*y/YT,Y=v=>spH-3-(spH-8)*Math.min(v,VMAX)/VMAX;
  let c='',iv='',back='';const N=Math.max(1,Math.ceil(m));
  const st=Math.max(1,Math.ceil(N/240));
  for(let k=0;k<=N+st;k+=st){const mm=Math.min(k,m),x=X(mm/12).toFixed(1),yv=Y(fv(S0,M0,A0,mm)).toFixed(1),yi=Y(S0+M0*mm).toFixed(1);
    c+=(k?'L':'M')+x+' '+yv;iv+=(k?'L':'M')+x+' '+yi;back='L'+x+' '+yi+back}
  const sh=m>.01;
  $('spC').setAttribute('d',sh?c:'');$('spI').setAttribute('d',sh?iv:'');$('spA').setAttribute('d',sh?c+back+'Z':'');
  const bl=$('spB');bl.setAttribute('x1',4);bl.setAttribute('x2',spW-4);bl.setAttribute('y1',spH-3);bl.setAttribute('y2',spH-3);
  const d=$('spD');d.setAttribute('cx',X(yrs).toFixed(1));d.setAttribute('cy',Y(cap).toFixed(1));d.setAttribute('opacity',sh?1:0);
  for(const el of caps)el.classList.toggle('on',p>=+el.dataset.from&&p<+el.dataset.to);
  meter.classList.toggle('off',p<.06);
  tlUpdate(p);
  steps.forEach((s,i)=>s.style.setProperty('--f',seg(p,[.075,.2,.38,.56,.78][i],[.2,.38,.56,.78,.97][i]).toFixed(3)));
}
function measure(){const r=story.getBoundingClientRect();target=clamp(-r.top/Math.max(1,r.height-innerHeight))}
function tick(){
  cur=reduce?target:cur+(target-cur)*.14;
  if(Math.abs(target-cur)<.0003)cur=target;
  if(cur!==last){render(cur);last=cur}
  if(cur!==target)requestAnimationFrame(tick);else running=false;
}
function kick(){measure();if(!running){running=true;requestAnimationFrame(tick)}}
const prog=$('prog');
function onScroll(){kick();const h=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?(scrollY/h).toFixed(4):0})`}
addEventListener('scroll',onScroll,{passive:true});
const ro=new ResizeObserver(()=>{layout();kick();drawChart()});ro.observe($('meter'));

/* ================= «цена ожидания» ================= */
function buildCmp(){
  const d=T[lang],rows=[[d.cmA,120],[d.cmB,84],[d.cmC,60]],max=fv(0,300000,.1,120);
  $('cmpRows').innerHTML=rows.map(([l,n])=>{const tot=fv(0,300000,.1,n),inv=300000*n;
    return `<div><div class="row-h"><span>${l}</span><b>${mln(tot)}</b></div><div class="track"><i class="ti" data-w="${(inv/max*100).toFixed(1)}" style="width:0"></i><i class="tp" data-w="${((tot-inv)/max*100).toFixed(1)}" style="width:0"></i></div></div>`}).join('');
  $('lossV').textContent='−'+mln(max-fv(0,300000,.1,84));
  if(cmpSeen)fillCmp();
}
let cmpSeen=false;
function fillCmp(){cmpSeen=true;requestAnimationFrame(()=>document.querySelectorAll('#cmpRows i').forEach(i=>i.style.width=i.dataset.w+'%'))}

/* ================= калькулятор ================= */
const pairs=[['nS','rS',0,1e10],['nM','rM',0,1e9],['nY','rY',1,50],['nR','rR',0,100]];
const parse=s=>Number(String(s).replace(/\s| /g,'').replace(',','.'));
const fmtIn=(v,id)=>id==='nR'?String(v).replace('.',T[lang].loc==='en-US'?'.':','):Math.round(v).toLocaleString('ru-RU');
function paintRange(r){const p=(r.value-r.min)/(r.max-r.min)*100;r.style.setProperty('--p',clamp(p,0,100)+'%')}
const EX={nS:0,nM:300000,nY:10,nR:10};
let vals={nS:5000000,nM:1000000,nY:10,nR:14};
// если на основном сайте уже есть расчёт — дерево и калькулятор начинают с него
{const v=readStore().v;if(v&&typeof v==='object'){const ok=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
  if(ok(v.s))vals.nS=Math.min(v.s,1e10);if(ok(v.m))vals.nM=Math.min(v.m,1e9);if(ok(v.y)&&v.y>=1)vals.nY=Math.min(Math.round(v.y),50);if(ok(v.r))vals.nR=Math.min(v.r,100)}}
pairs.forEach(([n,r,min,max])=>{
  const ni=$(n),ri=$(r);
  ri.addEventListener('input',()=>{vals[n]=+ri.value;ni.value=fmtIn(vals[n],n);paintRange(ri);calc()});
  ni.addEventListener('input',()=>{const v=parse(ni.value);if(Number.isFinite(v)){vals[n]=clamp(v,min,max);ri.value=vals[n];paintRange(ri);calc()}});
  ni.addEventListener('blur',()=>{ni.value=fmtIn(vals[n],n)});
  paintRange(ri);
});
$('cf').addEventListener('submit',e=>e.preventDefault());
function setPair(n,v){const pr=pairs.find(p=>p[0]===n);vals[n]=clamp(v,pr[2],pr[3]);$(n).value=fmtIn(vals[n],n);const ri=$(pr[1]);ri.value=vals[n];paintRange(ri)}
Object.keys(vals).forEach(k=>setPair(k,vals[k]));

/* ================= «Ваше дерево»: параметры 3D-дерева из расчёта ================= */
const TP=[['tpS','nS'],['tpM','nM'],['tpR','nR'],['tpY','nY']];
const short=v=>v>=1e6?mln(v):Math.round(v).toLocaleString(T[lang].loc)+' '+T[lang].cur;
const tpLabel={nS:short,nM:short,nR:v=>String(v).replace('.',T[lang].loc==='en-US'?'.':',')+'%',nY:v=>Math.round(v)+' '+T[lang].yrs};
function storyText(){
  const d=T[lang],q=k=>document.querySelector(`[data-i18n="${k}"]`),m=full(vals.nM),s=vals.nS>0?full(vals.nS):'',Yr=Math.round(vals.nY);
  const tot=fv(vals.nS,vals.nM,vals.nR/100,Yr*12),inv=vals.nS+vals.nM*Yr*12,r=String(vals.nR).replace('.',d.loc==='en-US'?'.':',');
  YT=Yr;VMAX=Math.max(1,tot)*1.04;
  q('heroS').textContent=d.heroSf(m,s);q('c1s').textContent=d.c1sf(m);q('c5s').textContent=d.c5sf(mln(inv),mln(tot),mln(tot-inv));q('note').textContent=d.notef(m,r,s);
  const h=q('c5t');h.textContent=d.c5tf(Yr);splitWords(h);last=-1;kick();
  // подписи этапов — годы из вашего срока
  const yw=n=>{if(lang==='en')return n===1?'year':'years';if(lang==='uz')return 'yil';const a=n%100,b=n%10;return a>10&&a<20?'лет':b===1?'год':b>1&&b<5?'года':'лет'};
  document.querySelectorAll('#tline button').forEach((b,i)=>{const sm=b.querySelector('small');if(!i){sm.textContent=d.tl1y;return}const n=Math.max(1,Math.round(seg(+b.dataset.p,.08,.92)*Yr));sm.textContent=lang==='en'?`year ${n}`:`${n} ${yw(n)}`});
}
function syncTree(){
  storyText();
  TP.forEach(([t,n])=>{const r=$(t);r.value=Math.min(vals[n],+r.max);paintRange(r);$(t+'v').textContent=tpLabel[n](vals[n])});
  if(window.tree3d&&window.FIN)window.tree3d.setParams(window.FIN.treeParams(vals.nS,vals.nM,Math.round(vals.nY),vals.nR));
}
let persistT=0;
// изменения на этой странице видны и на основном сайте (тот же калькулятор)
function persist(){clearTimeout(persistT);persistT=setTimeout(()=>{try{const st=readStore();st.v=Object.assign({},st.v||{},{s:vals.nS,m:vals.nM,y:Math.round(vals.nY),r:vals.nR});localStorage.setItem('kbs',JSON.stringify(st))}catch(e){}},300)}
TP.forEach(([t,n])=>$(t).addEventListener('input',()=>{setPair(n,+$(t).value);calc();persist()}));
$('cf').addEventListener('input',persist);
$('tpReset').addEventListener('click',()=>{Object.keys(EX).forEach(k=>setPair(k,EX[k]));calc();persist()});
addEventListener('tree3d:ready',()=>{syncTree();qLabel()});
const tparams=$('tparams');

/* ================= этапы роста ================= */
const tl=[...document.querySelectorAll('#tline button')];
tl.forEach(b=>b.addEventListener('click',()=>{
  const p=+b.dataset.p,top=story.offsetTop+p*(story.offsetHeight-innerHeight);
  scrollTo({top,behavior:reduce?'auto':'smooth'});
}));
function tlUpdate(p){let a=-1;tl.forEach((b,i)=>{if(p>=+b.dataset.p-.07)a=i});tl.forEach((b,i)=>{b.classList.toggle('on',i===a);b.classList.toggle('done',i<a);if(i===a)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}

/* ================= инструменты сцены ================= */
const Q=['auto','high','low'];
function qLabel(){const q=window.tree3d?window.tree3d.quality:'auto',d=T[lang];$('tQ').textContent=d['q'+q];$('tQ').setAttribute('aria-label',d.qA+': '+d['q'+q]);$('tQ').title=d.qA}
$('tZin').addEventListener('click',()=>window.tree3d&&window.tree3d.zoomBy(.85));
$('tZout').addEventListener('click',()=>window.tree3d&&window.tree3d.zoomBy(1.18));
$('tRst').addEventListener('click',()=>window.tree3d&&window.tree3d.resetView());
$('tQ').addEventListener('click',()=>{if(!window.tree3d)return;const q=Q[(Q.indexOf(window.tree3d.quality)+1)%Q.length];window.tree3d.setQuality(q);qLabel()});
let calcRes=null;
function calc(){
  const S=vals.nS,P=vals.nM,Yr=Math.round(vals.nY),A=vals.nR/100,n=Yr*12;
  const tot=fv(S,P,A,n),inv=S+P*n;
  $('oT').textContent=full(tot);$('oI').textContent=full(inv);$('oP').textContent=full(tot-inv);
  calcRes={S,P,A,Yr};drawChart();syncTree();
}
function nice(v){if(v<=0)return 1;const e=10**Math.floor(Math.log10(v)),f=v/e;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function drawChart(){
  const s=$('cs');if(!calcRes||!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const {S,P,A,Yr}=calcRes,pad={l:52,r:6,t:10,b:24},iw=W-pad.l-pad.r,ih=H-pad.t-pad.b;
  const data=[];for(let y=1;y<=Yr;y++){const t=fv(S,P,A,y*12),i=S+P*y*12;data.push([y,i,t-i])}
  const top=Math.max(1,...data.map(d=>d[1]+d[2])),stp=nice(top/3),gN=Math.max(1,Math.ceil(top/stp)),mxV=stp*gN;
  const bw=iw/data.length,gap=Math.min(6,bw*.25),k=v=>ih*v/mxV;
  let h='';
  for(let g=0;g<=gN;g++){const v=stp*g,y=pad.t+ih-k(v);h+=`<line class="gr" x1="${pad.l}" x2="${W-pad.r}" y1="${f1(y)}" y2="${f1(y)}"/><text class="ax" x="${pad.l-8}" y="${f1(y+4)}" text-anchor="end">${v===0?'0':mln(v)}</text>`}
  const step=Math.ceil(data.length/(W<520?6:12));
  data.forEach(([y,i,pc],j)=>{const x=pad.l+j*bw+gap/2,w=Math.max(1,bw-gap),hi=k(i),hp=k(pc),b=pad.t+ih;
    h+=`<rect x="${f1(x)}" y="${f1(b-hi)}" width="${f1(w)}" height="${f1(hi)}" rx="${Math.min(3,w/3).toFixed(1)}" fill="var(--em)"/>`;
    if(hp>.5)h+=`<rect x="${f1(x)}" y="${f1(b-hi-hp)}" width="${f1(w)}" height="${f1(hp)}" rx="${Math.min(3,w/3).toFixed(1)}" fill="var(--am)"/>`;
    if((j+1)%step===0||j===0)h+=`<text class="ax" x="${f1(x+w/2)}" y="${H-6}" text-anchor="middle">${y}</text>`});
  s.innerHTML=h;
}
new ResizeObserver(drawChart).observe($('fig'));

/* ================= появление при прокрутке, подсветка карточек ================= */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');if(e.target.querySelector&&e.target.querySelector('#cmpRows'))fillCmp();io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('.card').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

layout();applyLang(lang);onScroll();
}
