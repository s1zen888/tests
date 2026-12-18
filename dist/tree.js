/* Капитал Без Суеты — страница «Дерево капитала»: тексты, счётчики, калькулятор.
   Формулы и перевод валют — только из finance.js (window.FIN). Внутри все суммы в сумах,
   доллары — только для показа, по курсу из общего хранилища (kbs.rate). */
{
const FIN = window.FIN;

/* ================= i18n ================= */
const T={
ru:{loading:"3D-дерево загружается",nogl:"3D не поддерживается этим браузером",
brand:"Капитал без суеты",bp_btn:"Blueprint / Под капотом",bp_title:"Под капотом",bp_close:"Закрыть режим «Под капотом»",bp_mode:"Режим рендера",bp_eng:"Гравюра",bp_wire:"Каркас",bp_heat:"Тепловая карта",bp_heat_lo:"ствол и ранний рост",bp_heat_hi:"поздние ветви — рост от процентов",bp_err:"Шейдер этого режима не собрался в вашем браузере. Вернул гравюру.",bp_nogl:"3D-сцена недоступна в этом браузере.",bp_wait:"3D-сцена ещё загружается — попробуйте через секунду.",bp_fps:"Кадров в секунду",bp_idle:"сцена стоит, кадры не рисуются",bp_buf:"Буфер WebGL",bp_inst:"Инстансы",bp_inst_v:(s,l,f)=>`ветви ${s} · листья ${l} · плоды ${f}`,bp_state:"Рост",bp_orbit:"Камера",bp_prm:"Параметры дерева",bp_formula:"Формула расчёта на этой странице",bp_arch:"Как устроено",bp_arch_t:"3D — Three.js r170 из папки vendor/, без CDN и сторонних серверов. Отладочные шейдеры написаны на GLSL ES 3.00 и собираются только при первом выборе режима. Все формулы — в finance.js, общем для обеих страниц. После первого визита страница открывается офлайн через service worker.",a_home:"Капитал без суеты — на главную",back:"Вернуться к расчёту",a_lang:"Язык",a_theme:"Тема оформления",a_th_auto:"Как в системе",a_th_light:"Светлая тема",a_th_dark:"Тёмная тема",a_cur:"Валюта",a_set:"Настройки: тема и валюта",a_story:"Как растёт капитал",a_chart:"Капитал по годам: ваши взносы и доход от процентов",copy:"© Капитал без суеты",
sum:"сум",sep:" ",mln:"млн",bln:"млрд",trn:"трлн",
heroSf:(m,s)=>`Листайте — и смотрите, как ${m} в месяц${s?` и стартовые ${s}`:''} превращаются в капитал, если не торопиться.`,c1sf:m=>`${m} в месяц. Не героизм, а привычка: отложить в день стипендии или зарплаты.`,c5tf:y=>`Год ${y}: дерево плодоносит само`,c5sf:(i,c,d)=>`Вложено ${i}, капитал — ${c}. Ещё ${d} вырастил процент.`,notef:(m,r,s)=>`Пример: ${s?`${s} на старте и `:''}${m} в месяц, ${r}% годовых (условно), без инфляции и налогов.`,
tpR0f:m=>`Вернуть пример (${m} в месяц, 10%)`,cmNotef:m=>`${m} в месяц, 10% годовых, капитализация раз в месяц.`,a1f:m=>`Хоть ${m} в месяц. Важна регулярность, а не размер первого взноса: привычка вырастает раньше капитала.`,
tlA:"Этапы роста дерева",tl1:"Росток",tl1y:"старт",tl2:"Корни",tl3:"Ствол",tl4:"Ветви",tl5:"Крона",tl6:"Капитал",
tpT:"Ваше дерево",tpSub:"меняется вместе с расчётом",cS:"Стартовая сумма",cM:"Взнос в месяц",cR:"Доходность",cY:"Срок",mp1:"Толщина ствола",mp1v:"стартовая сумма",mp2:"Густота листвы",mp2v:"взнос в месяц",mp3:"Размер кроны",mp3v:"итоговый капитал",mp4:"Плоды-монеты",mp4v:"доля процентов в итоге",mp5:"Свечение",mp5v:"ставка",
ttA:"Управление 3D-сценой",tZin:"Приблизить",tZout:"Отдалить",tRst:"Вернуть вид",thint:"Тяните, чтобы вращать · Ctrl + колесо — приблизить",qA:"Качество графики",qauto:"Авто",qhigh:"HD",qlow:"Эконом",
heroEb:"Сложный процент — наглядно",heroT:"Десять лет за одну прокрутку",cue:"Листайте вниз",
c1e:"01 · Старт",c1t:"Всё начинается с одной монеты",
c2e:"02 · Корни",c2t:"Первые годы рост почти не виден",c2s:"Зато крепнут корни: подушка, дисциплина, понимание. Большинство бросает именно здесь.",
c3e:"03 · Ствол",c3t:"Процент начинает работать на процент",c3s:"Доход начисляется уже не только на ваши взносы, но и на прошлый доход. Кривая выгибается вверх.",
c4e:"04 · Крона",c4t:"Самый быстрый рост — в последние годы",c4s:"За последние три года капитал прибавляет больше, чем за первые пять. Поэтому так важно начать рано.",
c5e:"05 · Плоды",
mY:"Год",mIn:"Вложено",mCap:"Капитал",lgIn:"Ваши взносы",lgPct:"Доход от процентов",
hbEb:"Как вырастить своё",hbT:"Три привычки, на которых держится дерево",hbS:"Не нужно много денег. Нужна система, которая работает без силы воли.",
h1t:"Сначала заплатите себе",h1s:"Откладывайте в день стипендии или зарплаты — а не то, что останется в конце месяца.",
h2t:"Подушка безопасности",h2s:"3–6 месяцев обязательных расходов на отдельном счёте. Тогда неприятность не заставит забирать вложения.",
h3t:"Регулярность важнее суммы",h3s:"Небольшой взнос каждый месяц обгоняет крупную сумму «когда-нибудь потом».",
cmEb:"Цена ожидания",cmT:"Время — самый дорогой ресурс в этой формуле",cmS:"Тот же взнос, та же доходность. Разница только в том, когда вы начали и сколько лет дерево успело расти.",
cmA:"Начать сейчас · 10 лет",cmB:"Через 3 года · 7 лет",cmC:"Через 5 лет · 5 лет",cmLoss:"Отложить старт на 3 года стоит",
clEb:"Калькулятор",clT:"Посчитайте своё дерево",clS:"Подставьте свои цифры: двигайте ползунки или впишите точное число.",
fS:"Стартовая сумма",fM:"Взнос в месяц",fY:"Срок",fR:"Доходность в год",rTot:"Итого",rIn:"Ваши вложения",rPct:"Доход от процентов",
clNote:"Проценты начисляются раз в месяц, взнос — в конце месяца, инфляция и налоги не учтены. Это учебный пример, а не обещание дохода.",
fqEb:"Вопросы",fqT:"Частые вопросы",
q1:"Сколько нужно, чтобы начать?",
q2:"Откуда 10% годовых?",a2:"Это условная цифра для наглядности. Реальная доходность зависит от инструмента и может быть выше или ниже.",
q3:"Где получить такую доходность?",a3:"Вклады, облигации, фонды — у каждого свой риск и своя ставка. Сравнивайте условия и помните: реальная доходность — это ставка минус инфляция.",
q4:"Это инвестиционный совет?",a4:"Нет. Это учебный материал о том, как работает сложный процент. Решения принимайте сами и проверяйте условия банка или брокера.",
ctT:"Посадите первую монету сегодня",ctS:"Калькуляторы, уроки и квиз о деньгах — на основном сайте «Капитал без суеты».",ctB:"На главную",
foot:"Материалы созданы для обучения и не являются инвестиционной рекомендацией.",
yrs:"лет",loc:"ru-RU",title:"Капитал без суеты — дерево капитала"},
uz:{loading:"3D daraxt yuklanmoqda",nogl:"Bu brauzer 3D ni qo‘llab-quvvatlamaydi",
brand:"Shoshmasdan Kapital",bp_btn:"Blueprint / Ichki tuzilish",bp_title:"Ichki tuzilish",bp_close:"«Ichki tuzilish» rejimini yopish",bp_mode:"Render rejimi",bp_eng:"Gravyura",bp_wire:"Karkas",bp_heat:"Issiqlik xaritasi",bp_heat_lo:"tana va erta o‘sish",bp_heat_hi:"kech shoxlar — foizdan o‘sish",bp_err:"Bu rejim sheyderi brauzeringizda yig‘ilmadi. Gravyura qaytarildi.",bp_nogl:"Bu brauzerda 3D sahna mavjud emas.",bp_wait:"3D sahna hali yuklanmoqda — bir soniyadan keyin urinib ko‘ring.",bp_fps:"Soniyasiga kadr",bp_idle:"sahna to‘xtagan, kadr chizilmayapti",bp_buf:"WebGL bufer",bp_inst:"Instanslar",bp_inst_v:(s,l,f)=>`shoxlar ${s} · barglar ${l} · mevalar ${f}`,bp_state:"O‘sish",bp_orbit:"Kamera",bp_prm:"Daraxt parametrlari",bp_formula:"Bu sahifadagi hisob formulasi",bp_arch:"Qanday tuzilgan",bp_arch_t:"3D — vendor/ papkasidagi Three.js r170, CDN va begona serverlarsiz. Sozlash sheyderlari GLSL ES 3.00 da yozilgan va rejim birinchi marta tanlanganda yig‘iladi. Barcha formulalar ikkala sahifa uchun umumiy finance.js faylida. Birinchi tashrifdan keyin sahifa service worker orqali oflayn ochiladi.",a_home:"Shoshmasdan Kapital — bosh sahifa",back:"Hisobga qaytish",a_lang:"Til",a_theme:"Mavzu",a_th_auto:"Tizimdagidek",a_th_light:"Yorug‘ mavzu",a_th_dark:"Qorong‘i mavzu",a_cur:"Valyuta",a_set:"Sozlamalar: mavzu va valyuta",a_story:"Kapital qanday o‘sadi",a_chart:"Yillar bo‘yicha kapital: badallaringiz va foizdan daromad",copy:"© Shoshmasdan Kapital",
sum:"so‘m",sep:" ",mln:"mln",bln:"mlrd",trn:"trln",
heroSf:(m,s)=>`Aylantiring va ${s?`boshlang‘ich ${s} hamda `:''}oyiga ${m} shoshilmasdan qanday kapitalga aylanishini ko‘ring.`,c1sf:m=>`Oyiga ${m}. Qahramonlik emas, odat: stipendiya yoki maosh kunida chetga qo‘yish.`,c5tf:y=>`${y}-yil: daraxt o‘zi meva beradi`,c5sf:(i,c,d)=>`${i} qo‘yildi, kapital — ${c}. Yana ${d} ni foiz o‘stirdi.`,notef:(m,r,s)=>`Misol: ${s?`boshida ${s}, `:''}oyiga ${m}, shartli yillik ${r}%, inflyatsiya va soliqlarsiz.`,
tpR0f:m=>`Misolni qaytarish (oyiga ${m}, 10%)`,cmNotef:m=>`Oyiga ${m}, yillik 10%, oylik kapitallashuv.`,a1f:m=>`Oyiga ${m} ham yetadi. Muhimi — muntazamlik: odat kapitaldan oldin o‘sadi.`,
tlA:"Daraxt o‘sish bosqichlari",tl1:"Nihol",tl1y:"boshlanish",tl2:"Ildiz",tl3:"Tana",tl4:"Shoxlar",tl5:"Shox-barg",tl6:"Kapital",
tpT:"Sizning daraxtingiz",tpSub:"hisob bilan birga o‘zgaradi",cS:"Boshlang‘ich summa",cM:"Oylik badal",cR:"Daromadlilik",cY:"Muddat",mp1:"Tana yo‘g‘onligi",mp1v:"boshlang‘ich summa",mp2:"Barglar zichligi",mp2v:"oylik badal",mp3:"Shox-barg hajmi",mp3v:"yakuniy kapital",mp4:"Tanga-mevalar",mp4v:"yakunda foizlar ulushi",mp5:"Yorqinlik",mp5v:"stavka",
ttA:"3D sahnani boshqarish",tZin:"Yaqinlashtirish",tZout:"Uzoqlashtirish",tRst:"Ko‘rinishni qaytarish",thint:"Aylantirish uchun torting · Ctrl + g‘ildirak — yaqinlashtirish",qA:"Grafika sifati",qauto:"Avto",qhigh:"HD",qlow:"Tejam",
heroEb:"Murakkab foiz — ko‘rgazmali",heroT:"O‘n yil — bitta aylantirishda",cue:"Pastga aylantiring",
c1e:"01 · Boshlanish",c1t:"Hammasi bitta tangadan boshlanadi",
c2e:"02 · Ildizlar",c2t:"Dastlabki yillarda o‘sish deyarli sezilmaydi",c2s:"Lekin ildizlar mustahkamlanadi: zaxira, intizom, tushunish. Ko‘pchilik aynan shu yerda to‘xtaydi.",
c3e:"03 · Tana",c3t:"Foiz foiz uchun ishlay boshlaydi",c3s:"Daromad endi faqat badallaringizga emas, oldingi daromadga ham hisoblanadi. Egri chiziq yuqoriga egiladi.",
c4e:"04 · Shox-shabba",c4t:"Eng tez o‘sish — so‘nggi yillarda",c4s:"So‘nggi uch yilda kapital dastlabki besh yildagidan ko‘proq o‘sadi. Shuning uchun erta boshlash muhim.",
c5e:"05 · Mevalar",
mY:"Yil",mIn:"Qo‘yildi",mCap:"Kapital",lgIn:"Badallaringiz",lgPct:"Foizdan daromad",
hbEb:"O‘zingiznikini qanday o‘stirish",hbT:"Daraxt tayanadigan uchta odat",hbS:"Ko‘p pul kerak emas. Iroda kuchisiz ishlaydigan tizim kerak.",
h1t:"Avval o‘zingizga to‘lang",h1s:"Stipendiya yoki maosh kunida chetga qo‘ying — oy oxirida qolganini emas.",
h2t:"Xavfsizlik yostig‘i",h2s:"Alohida hisobda 3–6 oylik majburiy xarajat. Shunda kutilmagan holat sarmoyani olishga majbur qilmaydi.",
h3t:"Muntazamlik summadan muhimroq",h3s:"Har oy kichik badal «keyinroq»gi katta summadan o‘zib ketadi.",
cmEb:"Kutishning narxi",cmT:"Vaqt — bu formuladagi eng qimmat resurs",cmS:"Badal bir xil, daromadlilik bir xil. Farq faqat qachon boshlaganingiz va daraxt necha yil o‘sganida.",
cmA:"Hozir boshlash · 10 yil",cmB:"3 yildan keyin · 7 yil",cmC:"5 yildan keyin · 5 yil",cmLoss:"Boshlashni 3 yilga kechiktirish narxi",
clEb:"Kalkulyator",clT:"O‘z daraxtingizni hisoblang",clS:"O‘z raqamlaringizni kiriting: slayderlarni suring yoki aniq sonni yozing.",
fS:"Boshlang‘ich summa",fM:"Oylik badal",fY:"Muddat",fR:"Yillik daromadlilik",rTot:"Jami",rIn:"Sizning badallaringiz",rPct:"Foizdan daromad",
clNote:"Foiz oyiga bir marta hisoblanadi, badal oy oxirida qo‘shiladi, inflyatsiya va soliqlar hisobga olinmagan. Bu o‘quv misoli, daromad va’dasi emas.",
fqEb:"Savollar",fqT:"Ko‘p beriladigan savollar",
q1:"Boshlash uchun qancha kerak?",
q2:"Yillik 10% qayerdan?",a2:"Bu ko‘rgazmalilik uchun shartli raqam. Haqiqiy daromad vositaga bog‘liq, yuqori yoki past bo‘lishi mumkin.",
q3:"Bunday daromadni qayerdan olish mumkin?",a3:"Omonatlar, obligatsiyalar, fondlar — har birining o‘z xavfi va stavkasi bor. Shartlarni solishtiring: real daromad — stavka minus inflyatsiya.",
q4:"Bu investitsiya maslahatimi?",a4:"Yo‘q. Bu murakkab foiz haqidagi o‘quv materiali. Qarorlarni o‘zingiz qabul qiling va bank yoki broker shartlarini tekshiring.",
ctT:"Birinchi tangani bugun eking",ctS:"Pul haqida kalkulyatorlar, darslar va kviz — «Shoshmasdan Kapital» asosiy saytida.",ctB:"Bosh sahifa",
foot:"Materiallar o‘quv maqsadida yaratilgan va investitsiya tavsiyasi emas.",
yrs:"yil",loc:"ru-RU",title:"Shoshmasdan Kapital — kapital daraxti"},
en:{loading:"Loading the 3D tree",nogl:"This browser doesn’t support 3D",
brand:"Calm Capital",bp_btn:"Blueprint / Under the hood",bp_title:"Under the hood",bp_close:"Close Under the hood",bp_mode:"Render mode",bp_eng:"Engraving",bp_wire:"Wireframe",bp_heat:"Heatmap",bp_heat_lo:"trunk and early growth",bp_heat_hi:"late branches — growth from interest",bp_err:"This mode's shader failed to compile in your browser. Switched back to Engraving.",bp_nogl:"The 3D scene isn't available in this browser.",bp_wait:"The 3D scene is still loading — try again in a second.",bp_fps:"Frames per second",bp_idle:"scene is idle, no frames drawn",bp_buf:"WebGL buffer",bp_inst:"Instances",bp_inst_v:(s,l,f)=>`branches ${s} · leaves ${l} · fruits ${f}`,bp_state:"Growth",bp_orbit:"Camera",bp_prm:"Tree parameters",bp_formula:"The formula on this page",bp_arch:"How it's built",bp_arch_t:"3D is Three.js r170 from the vendor/ folder, with no CDN or third-party servers. The debug shaders are GLSL ES 3.00 and compile only when a mode is first picked. All formulas live in finance.js, shared by both pages. After the first visit the page opens offline through the service worker.",a_home:"Calm Capital — home page",back:"Back to the calculation",a_lang:"Language",a_theme:"Theme",a_th_auto:"Match system",a_th_light:"Light theme",a_th_dark:"Dark theme",a_cur:"Currency",a_set:"Settings: theme and currency",a_story:"How capital grows",a_chart:"Capital by year: your deposits and interest earned",copy:"© Calm Capital",
sum:"UZS",sep:"",mln:"M",bln:"B",trn:"T",
heroSf:(m,s)=>`Scroll and watch ${m} a month${s?` plus ${s} to start`:''} grow into capital when you don’t rush it.`,c1sf:m=>`${m} a month. Not heroics, a habit: set it aside on payday.`,c5tf:y=>`Year ${y}: the tree bears fruit on its own`,c5sf:(i,c,d)=>`${i} put in, ${c} in capital. Interest grew the other ${d}.`,notef:(m,r,s)=>`Example: ${s?`${s} to start and `:''}${m} a month at an assumed ${r}% a year, before inflation and taxes.`,
tpR0f:m=>`Back to the example (${m} a month, 10%)`,cmNotef:m=>`${m} a month, 10% a year, compounded monthly.`,a1f:m=>`Even ${m} a month. Consistency matters more than the first deposit: the habit grows before the capital does.`,
tlA:"Tree growth stages",tl1:"Sprout",tl1y:"start",tl2:"Roots",tl3:"Trunk",tl4:"Branches",tl5:"Crown",tl6:"Capital",
tpT:"Your tree",tpSub:"changes with your numbers",cS:"Starting amount",cM:"Monthly deposit",cR:"Return",cY:"Term",mp1:"Trunk thickness",mp1v:"starting amount",mp2:"Leaf density",mp2v:"monthly deposit",mp3:"Crown size",mp3v:"final capital",mp4:"Coin fruits",mp4v:"interest share of the total",mp5:"Glow",mp5v:"rate",
ttA:"3D scene controls",tZin:"Zoom in",tZout:"Zoom out",tRst:"Reset view",thint:"Drag to rotate · Ctrl + wheel to zoom",qA:"Graphics quality",qauto:"Auto",qhigh:"HD",qlow:"Lite",
heroEb:"Compound interest, visualised",heroT:"Ten years in a single scroll",cue:"Scroll down",
c1e:"01 · Start",c1t:"It all starts with a single coin",
c2e:"02 · Roots",c2t:"In the first years growth is barely visible",c2s:"But the roots get stronger: a safety net, discipline, understanding. Most people quit right here.",
c3e:"03 · Trunk",c3t:"Interest starts earning interest",c3s:"Returns now accrue not only on your deposits but on past returns too. The curve bends upward.",
c4e:"04 · Crown",c4t:"The fastest growth comes last",c4s:"In the final three years capital adds more than in the first five. That’s why starting early matters.",
c5e:"05 · Fruit",
mY:"Year",mIn:"Put in",mCap:"Capital",lgIn:"Your deposits",lgPct:"Interest earned",
hbEb:"Grow your own",hbT:"Three habits the tree stands on",hbS:"You don’t need much money. You need a system that works without willpower.",
h1t:"Pay yourself first",h1s:"Save on payday, not whatever is left at the end of the month.",
h2t:"Emergency fund",h2s:"3–6 months of essential expenses in a separate account, so a bad surprise never forces you to cash out.",
h3t:"Consistency beats size",h3s:"A small deposit every month beats a big sum “someday”.",
cmEb:"The cost of waiting",cmT:"Time is the most expensive input in this formula",cmS:"Same deposit, same return. The only difference is when you start and how long the tree gets to grow.",
cmA:"Start now · 10 years",cmB:"In 3 years · 7 years",cmC:"In 5 years · 5 years",cmLoss:"Starting 3 years later costs",
clEb:"Calculator",clT:"Calculate your tree",clS:"Plug in your numbers: drag the sliders or type an exact value.",
fS:"Starting amount",fM:"Monthly deposit",fY:"Term",fR:"Return per year",rTot:"Total",rIn:"Your deposits",rPct:"Interest earned",
clNote:"Compounded monthly, deposits at the end of each month; inflation and taxes not included. A learning example, not a promise of returns.",
fqEb:"Questions",fqT:"FAQ",
q1:"How much do I need to start?",
q2:"Why 10% a year?",a2:"It’s an assumed figure for illustration. Real returns depend on the instrument and can be higher or lower.",
q3:"Where can I get such a return?",a3:"Deposits, bonds, funds — each has its own risk and rate. Compare terms and remember: real return is the rate minus inflation.",
q4:"Is this investment advice?",a4:"No. It’s learning material about how compound interest works. Make your own decisions and check your bank’s or broker’s terms.",
ctT:"Plant your first coin today",ctS:"Money calculators, lessons and a quiz on the Calm Capital main site.",ctB:"Home page",
foot:"Educational material, not investment advice.",
yrs:"yrs",loc:"en-US",title:"Calm Capital — the capital tree"}};

const $=id=>document.getElementById(id);
const root=document.documentElement;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= общее хранилище kbs (то же, что на основном сайте) ================= */
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const readStore=()=>{try{const s=JSON.parse(localStorage.getItem('kbs')||'{}');return isObj(s)?s:{}}catch(e){return {}}};
const saveStore=s=>{try{localStorage.setItem('kbs',JSON.stringify(s))}catch(e){}};
const writeStore=(k,v)=>{const s=readStore();s[k]=v;saveStore(s)};

let lang='ru';
let bp=null,bpLoad=null;   // режим «Под капотом»: модуль blueprint.js грузится при первом включении
{const s=readStore().lang;if(T[s])lang=s}
let cur=readStore().cur==='USD'?'USD':'UZS';
let RATE=FIN.parseRate(readStore().rate);

/* ================= значения калькулятора: ссылка → kbs.v → по умолчанию ================= */
const LIM={nS:[0,1e10],nM:[0,1e9],nY:[1,50],nR:[0,100]};
const KEY={nS:'s',nM:'m',nY:'y',nR:'r'};
const fixVal=(n,x)=>{x=clamp(x,LIM[n][0],LIM[n][1]);return n==='nY'?Math.round(x):x};
const EX={nS:0,nM:300000,nY:10,nR:10};
let vals={nS:5e6,nM:1e6,nY:10,nR:14};
{const v=readStore().v;if(isObj(v))for(const n in KEY){const x=v[KEY[n]];if(typeof x==='number'&&Number.isFinite(x))vals[n]=fixVal(n,x)}}
// ?s=…&m=…&y=…&r=…&cur=…&rate=… — ссылка «Открыть 3D-дерево» с основного сайта; важнее сохранённого
(function fromLink(){
  let q;try{q=new URLSearchParams(location.search)}catch(e){return}
  let hit=false,vhit=false;
  for(const n in KEY){const k=KEY[n];if(!q.has(k))continue;const x=parseFloat(q.get(k));if(Number.isFinite(x)){vals[n]=fixVal(n,x);hit=vhit=true}}
  const c=q.get('cur');const st=readStore();
  if(c==='UZS'||c==='USD'){if(c!==cur)st.vz={};cur=c;st.cur=c;hit=true}
  const r=parseFloat(q.get('rate'));
  if(Number.isFinite(r)){RATE=Math.round(clamp(r,FIN.RATE_MIN,FIN.RATE_MAX));st.rate=String(RATE);hit=true}
  if(!hit)return;
  if(vhit)st.v=Object.assign({},isObj(st.v)?st.v:{},{s:vals.nS,m:vals.nM,y:vals.nY,r:vals.nR});
  saveStore(st);
  try{history.replaceState(history.state,'',location.pathname+location.hash)}catch(e){}
})();

/* ================= деньги ================= */
const units=()=>{const d=T[lang];return {cur,rate:RATE,loc:d.loc,sum:d.sum,sep:d.sep,mln:d.mln,bln:d.bln,trn:d.trn}};
const money=u=>FIN.formatMoney(u,units());
const axisMoney=u=>FIN.formatMoney(u,Object.assign(units(),{sum:''})).trim();
// капитал через n месяцев (n может быть дробным — для плавной анимации); при целом n совпадает с FIN.compound
const fvm=(S,M,rate,n)=>{const i=rate/100/12;if(!(i>0))return S+M*n;const g=Math.pow(1+i,n);return S*g+M*(g-1)/i};
const pct=v=>(Math.round(v*100)/100).toLocaleString(T[lang].loc,{maximumFractionDigits:2});

/* ================= язык ================= */
function splitWords(el){
  const words=el.textContent.trim().split(/\s+/);
  el.innerHTML=words.map((w,i)=>`<span class="wm"><span class="w" style="--i:${i}">${w.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</span></span>`).join(' ');
}
function applyLang(l){
  lang=T[l]?l:'ru';const d=T[lang];
  root.lang=lang;document.title=d.title;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const v=d[el.dataset.i18n];if(typeof v==='string')el.textContent=v});
  document.querySelectorAll('[data-i18n-aria]').forEach(el=>{const v=d[el.dataset.i18nAria];if(typeof v==='string'){el.setAttribute('aria-label',v);if(el.tagName==='BUTTON'||el.tagName==='A')el.title=v}});
  $('sceneBox').dataset.nogl=d.nogl;
  document.querySelectorAll('[data-split]').forEach(splitWords);
  document.querySelectorAll('#lang [data-l]').forEach(b=>{const on=b.dataset.l===lang;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  writeStore('lang',lang);
  qLabel();renderMoney();allSegs();
  if(bp)bp.relabel();
}
document.querySelectorAll('#lang [data-l]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.l!==lang)applyLang(b.dataset.l)}));

/* ================= тема (как на основном сайте: по умолчанию светлая) ================= */
const THEMES=['auto','light','dark'];
const darkQ=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>{const t=root.getAttribute('data-theme');return t==='dark'||(!t&&darkQ.matches)};
let theme=THEMES.includes(readStore().theme)?readStore().theme:'light';
function applyTheme(t){
  theme=THEMES.includes(t)?t:'light';
  if(theme==='auto')root.removeAttribute('data-theme');else root.setAttribute('data-theme',theme);
  root.classList.toggle('night',isDark());
  document.querySelectorAll('#theme [data-t]').forEach(b=>{const on=b.dataset.t===theme;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',isDark()?'#132019':'#fbe9c3'));
  segThumb($('theme'));
}
document.querySelectorAll('#theme [data-t]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.t===theme)return;writeStore('theme',b.dataset.t);applyTheme(b.dataset.t)}));
{const f=()=>applyTheme(theme);if(darkQ.addEventListener)darkQ.addEventListener('change',f);else if(darkQ.addListener)darkQ.addListener(f)}

/* ================= валюта ================= */
function setCur(c){
  if(c!==cur&&(c==='UZS'||c==='USD')){
    const st=readStore();
    // вернулись к сумам после долларов на основном сайте — восстановить точные суммы, если их не меняли
    if(c==='UZS'&&isObj(st.vz))for(const n of ['nS','nM']){const m=st.vz[KEY[n]];if(Array.isArray(m)&&Number.isFinite(m[0])&&Math.abs(m[1]-vals[n])<1e-6)vals[n]=fixVal(n,m[0])}
    cur=c;st.cur=c;st.vz={};st.v=Object.assign({},isObj(st.v)?st.v:{},{s:vals.nS,m:vals.nM,y:vals.nY,r:vals.nR});saveStore(st);
  }
  document.querySelectorAll('#cur [data-c]').forEach(b=>{const on=b.dataset.c===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  segThumb($('cur'));
  renderMoney();
}
document.querySelectorAll('#cur [data-c]').forEach(b=>b.addEventListener('click',()=>setCur(b.dataset.c)));

/* переключатели-«ползунки»: подложка под выбранной кнопкой */
function segThumb(sg){
  if(!sg)return;const th=sg.querySelector('.seg-th'),b=sg.querySelector('button.on');if(!th)return;
  if(!b||!b.offsetWidth){th.style.width='0px';return}
  th.style.width=b.offsetWidth+'px';th.style.transform=`translateX(${b.offsetLeft}px)`;
}
const allSegs=()=>document.querySelectorAll('.seg').forEach(segThumb);

/* настройки в шапке: на узких экранах — выпадающая панель */
const hctl=$('hctl'),hset=$('hset');
function setPanel(open){hctl.classList.toggle('open',open);hset.setAttribute('aria-expanded',open);if(open)allSegs()}
hset.addEventListener('click',()=>setPanel(!hctl.classList.contains('open')));
document.addEventListener('click',e=>{if(hctl.classList.contains('open')&&!hctl.contains(e.target))setPanel(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hctl.classList.contains('open')){setPanel(false);hset.focus()}});

/* высота шапки — для липкой сцены и прокрутки к якорям */
const hdr=$('hdr');let HH=64;
function measureHeader(){HH=hdr.offsetHeight||64;root.style.setProperty('--hh',HH+'px')}
new ResizeObserver(()=>{measureHeader();allSegs();kick()}).observe(hdr);

/* ================= мини-график в счётчике ================= */
let spW=300,spH=58;
function layout(){
  const sp=$('spark'),b=sp.getBoundingClientRect();
  if(b.width){sp.setAttribute('viewBox',`0 0 ${b.width.toFixed(0)} ${b.height.toFixed(0)}`);spW=b.width;spH=b.height}
  last=-1;
}

/* ================= покадровое обновление по прокрутке ================= */
const caps=[...document.querySelectorAll('.cap')],steps=[...document.querySelectorAll('.steps i')];
const meter=$('meter'),story=$('story');
let target=0,curP=0,last=-1,running=false;
let VMAX=66e6,YT=10;
const f1=n=>n.toFixed(1);

function render(p){
  window.treeProgress=p;
  const S0=vals.nS,M0=vals.nM,R0=vals.nR,yrs=seg(p,.08,.92)*YT,m=yrs*12,inv=S0+M0*m,cap=fvm(S0,M0,R0,m);
  $('mY').textContent=yrs.toLocaleString(T[lang].loc,{minimumFractionDigits:1,maximumFractionDigits:1});
  $('mIn').textContent=money(inv);$('mCap').textContent=money(cap);
  const share=cap>0?clamp((cap-inv)/cap)*100:0;$('sI').style.width=(100-share).toFixed(1)+'%';$('sP').style.width=share.toFixed(1)+'%';
  const X=y=>4+(spW-8)*y/YT,Y=v=>spH-3-(spH-8)*Math.min(v,VMAX)/VMAX;
  let c='',iv='',back='';const N=Math.max(1,Math.ceil(m)),st=Math.max(1,Math.ceil(N/240));
  for(let k=0;k<=N+st;k+=st){const mm=Math.min(k,m),x=f1(X(mm/12)),yv=f1(Y(fvm(S0,M0,R0,mm))),yi=f1(Y(S0+M0*mm));
    c+=(k?'L':'M')+x+' '+yv;iv+=(k?'L':'M')+x+' '+yi;back='L'+x+' '+yi+back}
  const sh=m>.01;
  $('spC').setAttribute('d',sh?c:'');$('spI').setAttribute('d',sh?iv:'');$('spA').setAttribute('d',sh?c+back+'Z':'');
  const bl=$('spB');bl.setAttribute('x1',4);bl.setAttribute('x2',spW-4);bl.setAttribute('y1',spH-3);bl.setAttribute('y2',spH-3);
  const d=$('spD');d.setAttribute('cx',f1(X(yrs)));d.setAttribute('cy',f1(Y(cap)));d.setAttribute('opacity',sh?1:0);
  for(const el of caps)el.classList.toggle('on',p>=+el.dataset.from&&p<+el.dataset.to);
  meter.classList.toggle('off',p<.06);
  tlUpdate(p);
  steps.forEach((s,i)=>s.style.setProperty('--f',seg(p,[.075,.2,.38,.56,.78][i],[.2,.38,.56,.78,.97][i]).toFixed(3)));
}
// сцена прилипает под шапкой: прогресс 0…1 на всю высоту истории минус видимую часть
const span=()=>Math.max(1,story.offsetHeight-(innerHeight-HH));
function measure(){const r=story.getBoundingClientRect();target=clamp((HH-r.top)/span())}
function tick(){
  curP=reduce?target:curP+(target-curP)*.14;
  if(Math.abs(target-curP)<.0003)curP=target;
  if(curP!==last){render(curP);last=curP}
  if(curP!==target)requestAnimationFrame(tick);else running=false;
}
function kick(){measure();if(!running){running=true;requestAnimationFrame(tick)}}
const prog=$('prog');
function onScroll(){kick();const h=root.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?clamp(scrollY/h).toFixed(4):0})`}
addEventListener('scroll',onScroll,{passive:true});
new ResizeObserver(()=>{layout();kick();drawChart()}).observe(meter);

/* ================= «цена ожидания»: 300 000 сум в месяц, 10% ================= */
const CM=300000;
let cmpSeen=false;
function buildCmp(){
  const d=T[lang],tot=y=>FIN.compound(0,CM,y,10,0).total,max=tot(10);
  $('cmpRows').innerHTML=[[d.cmA,10],[d.cmB,7],[d.cmC,5]].map(([l,y])=>{const t=tot(y),inv=CM*12*y;
    return `<div><div class="row-h"><span>${l}</span><b>${money(t)}</b></div><div class="track" aria-hidden="true"><i class="ti" data-w="${(inv/max*100).toFixed(1)}" style="width:${cmpSeen?(inv/max*100).toFixed(1):0}%"></i><i class="tp" data-w="${((t-inv)/max*100).toFixed(1)}" style="width:${cmpSeen?((t-inv)/max*100).toFixed(1):0}%"></i></div></div>`}).join('');
  $('lossV').textContent='−'+money(max-tot(7));
  $('cmNote').textContent=d.cmNotef(money(CM));
}
function fillCmp(){cmpSeen=true;requestAnimationFrame(()=>document.querySelectorAll('#cmpRows i').forEach(i=>i.style.width=i.dataset.w+'%'))}

/* ================= калькулятор и «Ваше дерево» ================= */
// поля и ползунки показывают выбранную валюту; внутри — сумы
const PAIRS=[['nS','rS','s'],['nM','rM','m'],['nY','rY',null],['nR','rR',null]];
const TPS=[['tpS','nS','s'],['tpM','nM','m'],['tpR','nR',null],['tpY','nY',null]];
const BASE={nY:{min:1,max:40,step:1},nR:{min:0,max:30,step:.5}};
const isMoney=n=>n==='nS'||n==='nM';
const disp=n=>isMoney(n)?FIN.toDisplay(vals[n],cur,RATE):vals[n];
const scaleOf=(n,key)=>key?FIN.scale(key,cur):BASE[n];
function parseNum(str){
  let s=String(str).replace(/[\s\u00a0\u202f'_]/g,'').replace(/[^\d.,]/g,'');
  if(lang==='en')s=s.replace(/,/g,'');
  else{const c=(s.match(/,/g)||[]).length,d=(s.match(/\./g)||[]).length;
    if(c&&d){const l=Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));s=s.slice(0,l).replace(/[.,]/g,'')+'.'+s.slice(l+1)}
    else if(c>1||d>1)s=s.replace(/[.,]/g,'');else s=s.replace(',','.')}
  return /\d/.test(s)?parseFloat(s):NaN;
}
function fmtIn(n){
  const v=disp(n),loc=T[lang].loc;
  if(n==='nY')return String(Math.round(v));
  if(n==='nR')return pct(v);
  const usd=cur==='USD',fd=usd&&Math.abs(v)<1000?2:0;
  return (fd?Math.round(v*100)/100:Math.round(v)).toLocaleString(loc,{maximumFractionDigits:fd});
}
function paintRange(r){const mn=+r.min,mx=+r.max,v=clamp(+r.value,mn,mx);r.style.setProperty('--p',(mx>mn?(v-mn)/(mx-mn)*100:0)+'%')}
// шкала ползунка; если значение больше максимума шкалы — шкала расширяется, чтобы движение ползунка не сбросило введённое число
function setRange(ri,n,key){
  const sc=scaleOf(n,key),v=disp(n);
  ri.min=sc.min;ri.step=sc.step;ri.max=Math.max(sc.max,Math.ceil(v/sc.step-1e-9)*sc.step);
  ri.value=v;paintRange(ri);
}
const fromRange=(ri,n,key)=>{const sc=scaleOf(n,key),x=FIN.snap(+ri.value,sc.step);return isMoney(n)?FIN.fromDisplay(x,cur,RATE):x};
function syncInputs(skip){
  PAIRS.forEach(([n,r,key])=>{if(n!==skip&&document.activeElement!==$(n))$(n).value=fmtIn(n);if(r!==skip)setRange($(r),n,key)});
  TPS.forEach(([t,n,key])=>{if(t!==skip)setRange($(t),n,key)});
  document.querySelectorAll('[data-unit]').forEach(u=>u.textContent=cur==='USD'?'$':T[lang].sum);
}
PAIRS.forEach(([n,r,key])=>{
  const ni=$(n),ri=$(r);
  ri.addEventListener('input',()=>{vals[n]=fixVal(n,fromRange(ri,n,key));paintRange(ri);ni.value=fmtIn(n);update(r)});
  ni.addEventListener('input',()=>{const x=parseNum(ni.value);if(Number.isFinite(x)){vals[n]=fixVal(n,isMoney(n)?FIN.fromDisplay(x,cur,RATE):x);update(n)}});
  ni.addEventListener('blur',()=>{ni.value=fmtIn(n)});
  ni.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ni.blur()}});
});
TPS.forEach(([t,n,key])=>{const ri=$(t);ri.addEventListener('input',()=>{vals[n]=fixVal(n,fromRange(ri,n,key));paintRange(ri);update(t)})});
$('cf').addEventListener('submit',e=>e.preventDefault());
$('tpReset').addEventListener('click',()=>{vals=Object.assign({},EX);update()});
function update(skip){syncInputs(skip);calc();persist()}

let persistT=0;
// изменения на этой странице видны и на основном сайте (тот же калькулятор)
function persist(){clearTimeout(persistT);persistT=setTimeout(()=>{const st=readStore();st.v=Object.assign({},isObj(st.v)?st.v:{},{s:vals.nS,m:vals.nM,y:vals.nY,r:vals.nR});saveStore(st)},300)}

// ссылка обратно в калькулятор основного сайта с текущими числами (в сумах, как ждёт script.js)
function backHref(){
  const p=new URLSearchParams({s:String(Math.round(vals.nS)),m:String(Math.round(vals.nM)),y:String(vals.nY),r:String(Math.round(vals.nR*100)/100),cur,rate:String(Math.round(RATE)),tab:'comp'});
  return 'index.html?'+p.toString()+'#calc';
}

const tpLabel={nS:v=>money(v),nM:v=>money(v),nR:v=>pct(v)+'%',nY:v=>v+' '+T[lang].yrs};
function storyText(res){
  const d=T[lang],q=k=>document.querySelector(`[data-i18n="${k}"]`)||$(k),m=money(vals.nM),s=vals.nS>0?money(vals.nS):'',Yr=vals.nY;
  YT=Yr;VMAX=Math.max(1,res.total)*1.04;
  q('heroS').textContent=d.heroSf(m,s);q('c1s').textContent=d.c1sf(m);q('c5s').textContent=d.c5sf(money(res.own),money(res.total),money(res.interest));
  q('note').textContent=d.notef(m,pct(vals.nR),s);
  const h=q('c5t');h.textContent=d.c5tf(Yr);splitWords(h);
  $('tpReset').textContent=d.tpR0f(money(EX.nM));
  $('a1').textContent=d.a1f(money(50000));
  // подписи этапов — годы из вашего срока
  const yw=n=>{if(lang==='en')return n===1?'year':'years';if(lang==='uz')return 'yil';const a=n%100,b=n%10;return a>10&&a<20?'лет':b===1?'год':b>1&&b<5?'года':'лет'};
  document.querySelectorAll('#tline button').forEach((b,i)=>{const sm=b.querySelector('small');if(!i){sm.textContent=d.tl1y;return}const n=Math.max(1,Math.round(seg(+b.dataset.p,.08,.92)*Yr));sm.textContent=lang==='en'?`year ${n}`:`${n} ${yw(n)}`});
  last=-1;kick();
}
function syncTree(res){
  storyText(res);
  TPS.forEach(([t,n])=>{$(t+'v').textContent=tpLabel[n](vals[n])});
  if(window.tree3d)window.tree3d.setParams(FIN.treeParams(vals.nS,vals.nM,vals.nY,vals.nR));
}
addEventListener('tree3d:ready',()=>{calc();qLabel()});

/* ================= этапы роста ================= */
const tl=[...document.querySelectorAll('#tline button')];
tl.forEach(b=>b.addEventListener('click',()=>{
  const top=story.offsetTop-HH+(+b.dataset.p)*span();
  scrollTo({top,behavior:reduce?'auto':'smooth'});
}));
function tlUpdate(p){let a=-1;tl.forEach((b,i)=>{if(p>=+b.dataset.p-.07)a=i});tl.forEach((b,i)=>{b.classList.toggle('on',i===a);b.classList.toggle('done',i<a);if(i===a)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}

/* ================= инструменты сцены ================= */
const Q=['auto','high','low'];
function qLabel(){const q=window.tree3d?window.tree3d.quality:'auto',d=T[lang],b=$('tQ');b.textContent=d['q'+q];b.setAttribute('aria-label',d.qA+': '+d['q'+q]);b.title=d.qA}
$('tZin').addEventListener('click',()=>window.tree3d&&window.tree3d.zoomBy(.85));
$('tZout').addEventListener('click',()=>window.tree3d&&window.tree3d.zoomBy(1.18));
$('tRst').addEventListener('click',()=>window.tree3d&&window.tree3d.resetView());
$('tQ').addEventListener('click',()=>{if(!window.tree3d)return;const q=Q[(Q.indexOf(window.tree3d.quality)+1)%Q.length];window.tree3d.setQuality(q);qLabel()});

/* ================= расчёт и график ================= */
let calcRes=null;
function calc(){
  const res=FIN.compound(vals.nS,vals.nM,vals.nY,vals.nR,0);
  $('oT').textContent=money(res.total);$('oI').textContent=money(res.own);$('oP').textContent=money(res.interest);
  calcRes=res;drawChart();syncTree(res);
  const href=backHref();$('backLink').href=href;$('ctaCalc').href=href;
}
// все денежные тексты заново: смена языка, валюты
function renderMoney(){syncInputs();calc();buildCmp()}
function nice(v){if(v<=0)return 1;const e=10**Math.floor(Math.log10(v)),f=v/e;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e}
function drawChart(){
  const s=$('cs');if(!calcRes||!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const pad={l:W<420?50:62,r:6,t:10,b:24},iw=W-pad.l-pad.r,ih=H-pad.t-pad.b;
  const data=calcRes.points.map(p=>[p.year,p.own,p.tot-p.own]);
  // шкала — в единицах показа, чтобы подписи были круглыми и в сумах, и в долларах
  const D=u=>FIN.toDisplay(u,cur,RATE);
  const top=Math.max(1e-9,...data.map(d=>D(d[1]+d[2]))),stp=nice(top/3),gN=Math.max(1,Math.ceil(top/stp)),mxV=stp*gN;
  const bw=iw/data.length,gap=Math.min(6,bw*.25),k=v=>ih*D(v)/mxV;
  let h=`<defs><pattern id="tcAm" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:var(--am);stroke-width:1.1"/></pattern></defs>`;
  for(let g=0;g<=gN;g++){const v=stp*g,y=pad.t+ih*(1-v/mxV);h+=`<line class="${g?'gr':'base'}" x1="${pad.l}" x2="${W-pad.r}" y1="${f1(y)}" y2="${f1(y)}"/><text class="ax" x="${pad.l-8}" y="${f1(y+4)}" text-anchor="end">${v===0?'0':axisMoney(FIN.fromDisplay(v,cur,RATE))}</text>`}
  const step=Math.ceil(data.length/(W<520?6:12));
  data.forEach(([y,i,pc],j)=>{const x=pad.l+j*bw+gap/2,w=Math.max(1,bw-gap),hi=k(i),hp=k(pc),b=pad.t+ih;
    h+=`<rect x="${f1(x)}" y="${f1(b-hi)}" width="${f1(w)}" height="${f1(Math.max(0,hi))}" style="fill:var(--em)"/>`;
    if(hp>=1.5)h+=`<rect x="${f1(x+.5)}" y="${f1(b-hi-hp+.5)}" width="${f1(Math.max(0,w-1))}" height="${f1(hp-1)}" style="fill:url(#tcAm);stroke:var(--am);stroke-width:1"/>`;
    if((j+1)%step===0||j===0)h+=`<text class="ax" x="${f1(x+w/2)}" y="${H-6}" text-anchor="middle">${y}</text>`});
  s.innerHTML=h;
}
new ResizeObserver(drawChart).observe($('fig'));

/* ================= появление при прокрутке ================= */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');if(e.target.id==='cmpCard')fillCmp();io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* ================= запуск ================= */
measureHeader();
applyTheme(theme);
setCur(cur);
layout();applyLang(lang);onScroll();
root.classList.add('ready');
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{allSegs();layout();drawChart()});
addEventListener('resize',allSegs);

/* ---------- режим «Под капотом» (Blueprint): Shift+G или кнопка в подвале ---------- */
const bpBtn=$('bpBtn');
const bpCtx={
  t:k=>T[lang][k],loc:()=>T[lang].loc,button:bpBtn,
  onState:on=>{if(bpBtn)bpBtn.setAttribute('aria-pressed',on?'true':'false')},
  calc:()=>{
    const S=vals.nS,M=vals.nM,r=vals.nR,n=vals.nY*12;
    return {S:money(S),M:money(M),r:pct(r),n,fv:money(FIN.compound(S,M,vals.nY,r,0,'month').total)};
  }
};
function blueprint(){
  if(bp){bp.toggle();return}
  if(bpLoad)return;
  bpLoad=import('./blueprint.js?v=1').then(m=>{bp=m.create(bpCtx);bp.toggle()}).catch(()=>{}).finally(()=>{bpLoad=null});
}
if(bpBtn)bpBtn.addEventListener('click',blueprint);
document.addEventListener('keydown',e=>{
  // по физической клавише: работает и в русской, и в узбекской раскладке
  if(e.code!=='KeyG'||!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const a=document.activeElement;
  if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;
  e.preventDefault();blueprint();
});
}
