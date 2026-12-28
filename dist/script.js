/* =========================================================
   Капитал Без Суеты — script.js
   ========================================================= */
"use strict";

/* ---------- Отзывы: общее хранилище (Supabase) ----------
   Чтобы отзывы видели все посетители, впишите сюда адрес проекта и публичный ключ
   (anon / publishable key) — пошаговая инструкция в README, раздел «Отзывы».
   Пока поля пустые, раздел работает в демо-режиме: отзывы хранятся только в этом браузере. */
const REVIEWS_CFG = { url: "https://eyrtigxbehaoycyqvqbz.supabase.co", key: "sb_publishable_QV0jCSBgmcE6fQ8-0syhkA_DKfAvSrZ" };

/* ===== Утилиты ===== */
const $ = id => document.getElementById(id);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const root = document.documentElement;
const mq = q => !!(window.matchMedia && window.matchMedia(q).matches);
const RM = mq("(prefers-reduced-motion: reduce)");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let store = {};
try { const s = JSON.parse(localStorage.getItem("kbs") || "{}"); if (s && typeof s === "object" && !Array.isArray(s)) store = s; } catch (e) {}
let saveT = 0;
const flush = () => { clearTimeout(saveT); try { localStorage.setItem("kbs", JSON.stringify(store)); } catch (e) {} };
const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 200); };
window.addEventListener("pagehide", flush);

let lang = ["ru", "en", "uz"].includes(store.lang) ? store.lang : "ru";
let cur = store.cur === "USD" ? "USD" : "UZS";

/* ===== Тексты (RU / EN / UZ) ===== */
const I18N = {
ru: {
  page_title: "Капитал Без Суеты — Финансовая грамотность для молодых",
  meta_desc: "Платформа для студентов и молодых специалистов: калькуляторы накоплений, бюджета, целей и кредитов, короткие уроки, квиз и глоссарий.",
  brand: "Капитал без суеты",
  nav_calc: "Калькуляторы", nav_learn: "Уроки", nav_quiz: "Квиз", nav_gloss: "Глоссарий", nav_team: "Создатели", nav_reviews: "Отзывы",
  a_home: "На главную", a_nav: "Разделы сайта", a_lang: "Язык", a_theme: "Тема оформления", a_th_auto: "Как в системе", a_th_light: "Светлая тема", a_th_dark: "Тёмная тема",
  a_cur: "Валюта", a_rate: "Курс: сколько сумов стоит 1 доллар", a_chart: "График накоплений по годам. Стрелки влево и вправо — выбор года", a_search: "Поиск по глоссарию", a_down: "Листать вниз", a_top: "Наверх", a_close: "Закрыть",
  home_label: "Сложный процент",
  home_title: ["Как растут", "ваши деньги?"],
  hc_aria: "Ваш расчёт накоплений",
  basis: (s, r) => `Пример расчёта · на старте ${s} · ${r}% годовых`,
  harvest: (amount, part) => `Из них ${amount} — проценты (${part}%)`,
  menu: "Меню", a_menu: "Открыть меню разделов и настроек",
  a_ctabs: "Калькуляторы", ct_comp: "Сложный процент", ct_bud: "Бюджет и подушка", st_time: "Влияние времени", st_real: "С учётом инфляции", st_total: y => `Итого через ${y}`,
  st_cmp: "Сравните сценарии", st_cmp_h: "тот же взнос — другая ставка или старт позже", scn_you: "Ваш план", scn_low: r => `Ставка ${r}%`, scn_late: y => `Старт через ${y}`, scn_int: x => `+${x} процентов`, scn_lr: x => `−${x} из-за ставки`, scn_ld: x => `−${x} из-за ожидания`, scn_tag: "ваш",
  tip_yr: y => y, tip_own: x => `вложено ${x}`, tip_real: x => `по ценам сегодня: ${x}`,
  home_lead: "Меняйте взнос и срок. Чем больше доля процентов в накоплениях, тем больше гранатов на дереве.",
  home_btn1: "Подробный расчёт", home_tree: "История в 3D", c1_tree: "Посмотреть, как растёт капитал, — 3D-дерево",
  p1_t: "Подушка безопасности", p1_d: "Запас на 3–6 месяцев обязательных расходов спасает от паники, если пропал доход или случились внезапные траты.",
  p2_t: "Учёт без самокритики", p2_d: "Цифры нужны, чтобы видеть картину, а не чтобы себя ругать. Хватит пяти минут в неделю.",
  p3_t: "Сложный процент", p3_d: "Время работает на вас: если начать рано с небольших сумм, часто выйдет больше, чем если начать поздно с крупных.",
  p4_t: "Защита от импульсивных покупок", p4_d: "Пауза в 48 часов перед покупкой и отписка от рекламы помогают меньше тратить — без силы воли.",
  calc_title: "Финансовые калькуляторы",
  c1_title: "Сложный процент и накопления", c1_hint: "Например: откладывать 1 млн сум в месяц с первой зарплаты на вклад.",
  c1_s: "Стартовая сумма", c1_m: "Взнос каждый месяц", c1_y: "Срок", c1_r: "Доходность в год", c1_inf: "Инфляция в год",
  c1_out_t: "Итого", c1_out_o: "Ваши вложения", c1_out_i: "Доход от процентов",
  c1_disc: "Допущения: ставка постоянна весь срок, проценты начисляются и капитализируются раз в месяц, взнос — в конце месяца, налоги и комиссии не учтены. Это учебный пример, а не обещание дохода.",
  goal_empty: "Укажите сумму цели, чтобы увидеть расчёт.",
  c1_huge: "Число получилось слишком большим — уменьшите срок или доходность.",
  c2_title: "Бюджет и подушка безопасности", c2_hint: "Например: стипендия и подработка или первая зарплата.",
  c2_inc: "Доход в месяц", c2_ess: "Обязательные траты (жильё, еда, проезд, связь)", c2_pct: "Откладывать на цели",
  c2_leg_e: "Обязательное", c2_leg_g: "Цели", c2_leg_f: "Свободное",
  c2_c3: "Подушка на 3 месяца", c2_c6: "Подушка на 6 месяцев",
  ct_goal: "Цель", ct_loan: "Кредит и рассрочка", cg_title: "Накопить на цель", cl_title: "Кредит и рассрочка",
  calc_lead: "Двигайте ползунки или впишите точное число — результат пересчитается сразу.",
  a_settings: "Настройки: тема, валюта, курс", rate_l: "Курс доллара", rate_u: "сум за $1", rate_hint: "от 1 000 до 100 000 сумов",
  cap_l: "Капитализация", cap_m: "Ежемесячно", cap_y: "Раз в год", cap_e: "В конце срока",
  cap_gain: x => `+${x} за счёт капитализации`, cap_none: "Без капитализации доход начисляется только на вложенные деньги.",
  pre_l: "Примеры", pre_student: x => `Студент: ${x}/мес`, pre_first: x => `Первый старт: ${x}/мес`, pre_mort: "Ипотечный горизонт: 15 лет",
  g_inf: "Рост цены в год (инфляция)", g_inf_h: "0% — цена не меняется. Поставьте ожидаемую инфляцию, чтобы увидеть цену к моменту покупки.",
  g_out_tr: "Цена к моменту покупки", goal_inf: (t0, t, n) => ` Сегодня цель стоит ${t0}, через ${n} — около ${t}.`,
  l_type: "Схема платежей", l_ann: "Аннуитетная", l_diff: "Дифференцированная", l_range: (lo, hi) => `от ${lo} в последний месяц до ${hi} в первый`,
  l_fees: "Комиссии и страховка", l_fee1: "Разовая комиссия или страховка", l_feem: "Комиссия каждый месяц",
  l_early: "Что если гасить досрочно?", l_extra: "Сверх платежа каждый месяц", l_x10: "+10% к платежу",
  l_early_out: (m, x) => `Кредит закроется на ${m} раньше, процентов уйдёт на ${x} меньше.`,
  l_early_none: "Впишите сумму сверх платежа — покажем, сколько месяцев и процентов это сэкономит.",
  l_apr: "ПСК", l_apr_t: "Полная стоимость кредита: ставка, комиссии и страховка одним процентом годовых", l_apr_v: x => `${x}% годовых`, l_apr_na: "не считается",
  l_body: "Тело кредита", l_cost: "Проценты и комиссии",
  l_cmp_ann: (x, d) => `При дифференцированной схеме переплата была бы ${x} — на ${d} меньше, но первые платежи выше.`,
  l_cmp_diff: (x, d) => `При аннуитете переплата была бы ${x} — на ${d} больше, зато платёж одинаковый весь срок.`,
  l_lesson: "Урок 8: как читать условия вклада и рассрочки",
  fr_ripe: (x, n) => `Созрело плодов: ${x} из ${n}`, a_est: "Изменить стартовую сумму и доходность", est_done: "Готово",
  goal_hint: "Узнайте, сколько откладывать каждый месяц, чтобы накопить нужную сумму к сроку.",
  g_t: "Сколько нужно накопить", g_n: "Срок", g_s: "Уже накоплено",
  g_out_p: "Откладывать в месяц", g_out_o: "Всего внесёте",
  goal_done: "Цель уже достигнута: текущих накоплений с процентами хватит к сроку.",
  goal_msg: (p, n, t) => `Если откладывать <b>${p}</b> в месяц, через ${n} у вас будет <b>${t}</b>.`,
  goal_share: p => ` Это <b>${p}%</b> дохода из вкладки «Бюджет и подушка».`,
  loan_hint: "Посчитайте платёж и переплату по кредиту или рассрочке. Долговая нагрузка считается от дохода из вкладки «Бюджет и подушка». Ставка постоянна весь срок; комиссии и страховку можно добавить ниже.",
  l_s: "Сумма кредита", l_r: "Ставка в год",
  l_out_p: "Платёж в месяц", l_out_o: "Переплата", l_out_t: "Всего заплатите",
  loan_load: p => `Платёж — <b>${p}%</b> дохода.`,
  loan_ok: " Это комфортная нагрузка (до 20%).", loan_mid: " Допустимо, но запас небольшой (20–30%).", loan_bad: " Опасная нагрузка (больше 30%): уменьшите сумму или увеличьте срок.",
  loan_noinc: "Укажите доход на вкладке «Бюджет и подушка», чтобы увидеть долговую нагрузку.",
  loan_zero: " При ставке 0% переплаты нет — но это всё равно долг.",
  unit_trn: "трлн", unit_bln: "млрд", unit_mln: "млн", unit_k: "тыс.", unit_sum: "сум", unit_sep: " ", unit_mo: "мес.",
  chart_tip: (yr, tot, own, intr) => `${yr}: всего <strong>${tot}</strong> (вложено ${own}, проценты ${intr})`,
  inf_msg: (rate, yStr, real) => `С учётом инфляции ${rate}% в год через ${yStr} эта сумма будет стоить примерно <b>${real}</b> в сегодняшних ценах.`,
  save_in: m => `накопится за ${m} мес.`, save_need: "укажите долю на цели",
  b_warn: "Обязательные траты и цели вместе больше дохода. На время уменьшите долю накоплений или пересмотрите крупную статью — чаще всего это жильё или подписки.",
  b_high: "Обязательные траты занимают больше 60% дохода — запас небольшой. Начните хотя бы с 5–10% на подушку и поищите, где снизить постоянные платежи.",
  b_low_free: "Свободных денег мало, и легко сорваться. Оставьте себе «карманные» деньги, за которые не надо отчитываться, — так план продержится дольше.",
  b_good: "Хорошая структура: обязательное оплачено, на цели откладывается, и на жизнь остаётся достаточно. Удобный ориентир — правило 50/20/30.",
  b_noinc: "Укажите доход, чтобы увидеть расчёт.",
  learn_title: "Восемь коротких уроков", learn_lead: "В каждом — пример из жизни и чек-лист действий. Прогресс сохраняется в браузере.",
  l_min: "мин", l_chk: "чек-лист", l_done: "Изучено", l_todo: "Не начато", l_steps: (a, b) => `Шаги: ${a}/${b}`, l_open: "Открыть урок",
  l_prog: (a, b) => `Изучено ${a} из ${b}`,
  l_read: "мин чтения", l_ex: "Пример из жизни.", l_chk_h: (a, b) => `Чек-лист действий (${a} из ${b})`,
  l_btn_unmark: "Снять отметку «Изучено»", l_btn_mark: "Отметить как изученное", l_btn_close: "Закрыть",
  quiz_title: "Проверьте свои привычки", quiz_lead: "Десять жизненных ситуаций в случайном порядке. Здесь нет плохих оценок — только разбор.",
  q_step: (a, b) => `Ситуация ${a} из ${b}`, q_restart: "Начать заново", q_next: "Дальше", q_res: "Показать результат",
  q_prof_eyebrow: "Ваш профиль", q_score: (a, b) => `Результат: ${a} из ${b}`,
  q_rec: (t, tag, m) => `<b>С чего начать:</b> откройте урок «${t}» (${tag} · ${m} мин).`,
  q_go_lesson: "Открыть этот урок", q_again: "Пройти ещё раз",
  gloss_title: "Термины простыми словами", gloss_lead: "Коротко и без сложных слов.", gloss_ph: "Поиск, например: инфляция", gloss_empty: "Ничего не найдено. Попробуйте другое слово.",
  gl_cat: { all: "Все", save: "Накопления", debt: "Кредиты и долги", grow: "Рост и инфляция", safe: "Безопасность и налоги" }, a_glcat: "Фильтр по теме",
  gloss_count: (a, b) => a === b ? `${b} терминов` : `Найдено: ${a} из ${b}`, gloss_new: "новое",
  team_eyebrow: "Команда проекта", team_title: "Создатели платформы",
  team_lead: "Люди, которые придумали, нарисовали, просчитали и собрали «Капитал Без Суеты».",
  role_lead_sub: "Руководство и идея", role_lead_desc: "Координирует команду, продумывает структуру уроков, редактирует тексты и определяет, как будет развиваться платформа.",
  role_dev_sub: "Разработка", role_dev_desc: "Калькуляторы, графики, переводы, интерфейс и вся техническая часть сайта.",
  role_des_sub: "Дизайн и удобство", role_des_desc: "Спокойные цвета, шрифты, расположение блоков и чистый вид без лишнего.",
  role_ana_sub: "Финансовая модель", role_ana_desc: "Формулы сложного процента и кредитов, структура бюджета, жизненные примеры для студентов и проверка расчётов.",
  tech_badge: "Техническая поддержка", tech_title: "Вопросы, ошибки и идеи",
  tech_desc: "Нашли ошибку в расчётах или в работе сайта? Есть идея для нового урока? Напишите нам в Telegram.",
  tech_contact_label: "Связаться",
  rv_title: "Оцените платформу", rv_lead: "Поставьте оценку и поделитесь мнением — отзывы видят все посетители.",
  rv_rate: "Ваша оценка", rv_name: "Имя (необязательно)", rv_name_ph: "Как вас зовут?", rv_text: "Комментарий", rv_text_ph: "Что понравилось, что стоит улучшить?",
  rv_send: "Отправить", rv_sending: "Отправляем…", rv_more: "Показать ещё", rv_guest: "Гость",
  rv_count: n => n ? `${n} ${ruPl(n, "отзыв", "отзыва", "отзывов")}` : "Пока нет оценок",
  rv_empty: "Пока нет отзывов — будьте первым!", rv_loading: "Загружаем отзывы…", rv_retry: "Повторить", rv_load_err: "Не удалось загрузить отзывы. Проверьте интернет и попробуйте ещё раз.",
  rv_need: "Выберите оценку от 1 до 5 звёзд.", rv_sent: "Спасибо! Ваш отзыв опубликован.", rv_wait: s => `Подождите ${s} сек. перед следующим отзывом.`,
  rv_err: "Не удалось отправить. Проверьте интернет и попробуйте ещё раз.",
  rv_demo: "Демо-режим: общее хранилище ещё не подключено, поэтому отзывы сохраняются только в этом браузере. Как подключить — в файле README.",
  share: "Поделиться расчётом", share_copied: "Ссылка на расчёт скопирована — отправьте её другу", share_text: "Мой расчёт в «Капитал Без Суеты»", share_fail: "Не удалось скопировать ссылку",
  st_title: "С чего начать?", st_hint: "Ответьте на два вопроса — подскажем маршрут по сайту.", st_q1: "Сейчас вы", st_q2: "Что для вас важнее?",
  st_study: "Учусь", st_work: "Работаю", st_job: "Ищу работу",
  st_money: "Денег не хватает до зарплаты", st_debt: "Есть долги или рассрочки", st_save: "Хочу копить", st_scam: "Боюсь мошенников",
  st_res_money: "Начните с бюджета: посмотрите, куда уходят деньги, и отложите немного на подушку.",
  st_res_job: "Начните с урока о первой работе: узнаете, сколько придёт «на руки», и сразу составите бюджет.",
  st_res_debt: "Сначала посчитайте долговую нагрузку — станет ясно, сколько можно безопасно платить каждый месяц.",
  st_res_save: "Поставьте цель и узнайте, сколько откладывать в месяц, чтобы успеть к сроку.",
  st_res_scam: "Проверьте себя в квизе и прочитайте урок о том, как распознать обман.",
  st_tool_budget: "Открыть бюджет", st_tool_loan: "Посчитать кредит", st_tool_goal: "Поставить цель", st_tool_quiz: "Пройти квиз",
  st_step1: "Шаг 1 · инструмент", st_step2: "Шаг 2 · урок",
  term_go: "Открыть в глоссарии",
  ach_title: "Достижения", ach_count: (a, b) => `${a} из ${b}`, ach_new: "Новое достижение",
  ach_first: ["Первый шаг", "Изучен первый урок"], ach_all: ["Отличник", "Изучены все уроки"], ach_quiz: ["Самопроверка", "Квиз пройден до конца"], ach_pro: ["Спокойный стратег", "80% и больше в квизе"],
  ach_goal: ["Есть цель", "Цель рассчитана в калькуляторе"], ach_share: ["Делюсь знанием", "Вы поделились расчётом"], ach_review: ["Голос", "Вы оставили отзыв"], ach_tour: ["Исследователь", "Вы заглянули во все разделы"],
  ach_locked: "Пока не открыто",
  rv_reply: "Ответ команды", install: "Установить приложение",
  inst_ios: "На iPhone и iPad: нажмите «Поделиться» внизу экрана, затем «На экран „Домой“». Сайт появится среди приложений.",
  inst_tg: "Встроенный браузер Telegram не умеет устанавливать сайты. Нажмите ⋮ → «Открыть в браузере» и установите приложение оттуда.",
  inst_ff: "Firefox на компьютере не устанавливает сайты как приложения. Откройте сайт в Chrome, Edge или Яндекс Браузере.",
  inst_ffa: "В Firefox: меню ⋮ → «Установить» или «Добавить на главный экран».",
  inst_safari: "В Safari на Mac: меню «Файл» → «Добавить в Dock».",
  inst_gen: "Откройте меню браузера (⋮ или …) и выберите «Установить приложение» или «Добавить на главный экран». В Chrome и Edge на компьютере есть ещё значок установки справа в адресной строке. Если такого пункта нет, приложение уже установлено.",
  gloss_tap: "Нажмите, чтобы увидеть значение", gloss_in_def: "найдено в описании", gl_prev: "Предыдущий", gl_next: "Следующий",
  a_skip: "Перейти к содержанию", p_title: "Четыре принципа",
  src_title: "Источники и методика", src_checked: "Проверено: декабрь 2026", src_link: "источники",
  src_m_h: "Как мы считаем", src_s_h: "Источники", src_note: "Ориентиры 50/20/30, подушка на 3–6 месяцев и долговая нагрузка до 30% — общепринятые правила личных финансов, а не требования закона. Налоги, комиссии и изменения ставок в калькуляторах не учитываются.",
  src_m: ["Сложный процент: каждый месяц к сумме добавляются проценты (годовая ставка ÷ 12) и ваш взнос. С учётом инфляции итог делится на (1 + инфляция) в степени числа лет.", "Цель: взнос в месяц = (цель − накопленное × (1 + i)ⁿ) × i ÷ ((1 + i)ⁿ − 1), где i — ставка в месяц, n — число месяцев.", "Кредит: аннуитетный платёж = сумма × i ÷ (1 − (1 + i)⁻ⁿ). Переплата = платёж × n − сумма кредита."],
  src_s: [["Налог на доходы физических лиц — портал госуслуг gov.uz", "https://gov.uz/en/advice/70/document/1320"], ["Ставка налога на доходы физических лиц — 12% (advice.uz)", "https://advice.uz/ru/documents/1325"], ["Лицензирование банков — Центральный банк Республики Узбекистан", "https://cbu.uz/ru/credit-organizations/licensing/721690/"], ["Обзор рынка банковских вкладов — Центральный банк", "https://cbu.uz/upload/iblock/41b/49r5pkklew1nqdkzkzy8buu28xo9uvip/rus.pdf"], ["Реформы лицензирования в 2025 году: слово «банк» в интернете — только для зарегистрированных организаций (ЦБ)", "https://cbu.uz/en/press_center/releases/3269111/"]],
  plan_btn: "Мой финансовый план", plan_title: "Мой финансовый план", plan_date: d => `Составлено ${d} на сайте «Капитал Без Суеты»`,
  plan_s_budget: "Бюджет на месяц", plan_income: "Доход", plan_ess: "Обязательные траты", plan_goals: "На цели", plan_free: "Свободные деньги",
  plan_s_cushion: "Подушка безопасности", plan_c3: "На 3 месяца", plan_c6: "На 6 месяцев", plan_c_time: m => `при текущей доле на цели — за ${m} мес.`, plan_c_none: "пока нет отчислений на цели",
  plan_s_save: "Накопления", plan_save_line: (m, y, r) => `Взнос ${m} в месяц, срок ${y}, доходность ${r}% в год`, plan_total: "Итог", plan_real: "В сегодняшних ценах",
  plan_s_goal: "Цель", plan_goal_line: (t, n) => `Накопить ${t} за ${n}`, plan_goal_pm: "Откладывать в месяц", plan_goal_done: "Цель уже достигнута с текущими накоплениями",
  plan_s_loan: "Кредит или рассрочка", plan_loan_line: (s, r, n) => `${s} под ${r}% на ${n}`, plan_pay: "Платёж в месяц", plan_over: "Переплата", plan_load: "Долговая нагрузка",
  plan_s_recs: "Что сделать в первую очередь",
  rec_over: "Обязательные траты и цели больше дохода. Временно уменьшите долю на цели и пересмотрите самую крупную статью расходов.",
  rec_ess: "Обязательные траты занимают больше 60% дохода. Поищите, какой постоянный платёж можно снизить: связь, подписки, жильё.",
  rec_cushion: v => `Первая цель — подушка на 3 месяца: ${v}. Держите её на отдельном счёте с быстрым доступом.`,
  rec_start: "Начните откладывать хотя бы 5–10% дохода в день зарплаты — так появится подушка.",
  rec_loan_bad: "Платёж по кредиту больше 30% дохода — это опасно. Уменьшите сумму или выберите срок подлиннее.",
  rec_loan_mid: "Платёж по кредиту — 20–30% дохода. Не берите новых долгов, пока этот не станет меньше.",
  rec_goal_hard: "Цель забирает больше половины дохода. Продлите срок или уменьшите сумму, чтобы план был реальным.",
  rec_goal_ok: "Цель выглядит реальной. Настройте автоматический перевод нужной суммы в день зарплаты.",
  rec_invest: "Когда подушка собрана, вкладывайте понемногу, но регулярно: время работает на вас.",
  plan_note: "Это учебный расчёт по цифрам, которые вы ввели на сайте, а не финансовая рекомендация.",
  plan_print: "Сохранить в PDF / распечатать", plan_hint: "В окне печати выберите «Сохранить как PDF».",
  footer: "Материалы созданы для обучения и не являются инвестиционной рекомендацией. Курсы и ставки в примерах условные."
},
en: {
  page_title: "Calm Capital — Financial Literacy for Young Adults",
  meta_desc: "A platform for students and young professionals: savings, budget, goal and loan calculators, short lessons, a quiz and a glossary.",
  brand: "Calm Capital",
  nav_calc: "Calculators", nav_learn: "Lessons", nav_quiz: "Quiz", nav_gloss: "Glossary", nav_team: "Creators", nav_reviews: "Reviews",
  a_home: "Back to top", a_nav: "Site sections", a_lang: "Language", a_theme: "Theme", a_th_auto: "Match system", a_th_light: "Light theme", a_th_dark: "Dark theme",
  a_cur: "Currency", a_rate: "Exchange rate: UZS per 1 US dollar", a_chart: "Savings chart by year. Use left and right arrows to pick a year", a_search: "Search the glossary", a_down: "Scroll down", a_top: "Back to top", a_close: "Close",
  home_label: "Compound interest",
  home_title: ["How does", "money grow?"],
  hc_aria: "Your savings estimate",
  basis: (s, r) => `Example · initial deposit ${s} · ${r}% a year`,
  harvest: (amount, part) => `Includes ${amount} in interest (${part}%)`,
  menu: "Menu", a_menu: "Open sections and settings",
  a_ctabs: "Calculators", ct_comp: "Compound interest", ct_bud: "Budget & cushion", st_time: "The power of time", st_real: "Adjusted for inflation", st_total: y => `Total in ${y}`,
  st_cmp: "Compare scenarios", st_cmp_h: "same contribution — a lower rate or a later start", scn_you: "Your plan", scn_low: r => `${r}% rate`, scn_late: y => `Start ${y} later`, scn_int: x => `+${x} interest`, scn_lr: x => `−${x} from the lower rate`, scn_ld: x => `−${x} from waiting`, scn_tag: "yours",
  tip_yr: y => y, tip_own: x => `deposited ${x}`, tip_real: x => `in today's prices: ${x}`,
  home_lead: "Adjust the deposit and the term. As interest makes up more of your savings, more pomegranates appear on the tree.",
  home_btn1: "Full calculation", home_tree: "3D story", c1_tree: "See how capital grows — 3D tree",
  p1_t: "Emergency Fund", p1_d: "Savings for 3–6 months of essential costs keep you calm if your income stops or a sudden expense hits.",
  p2_t: "Guilt-Free Tracking", p2_d: "Numbers are there to show you the picture, not to make you feel bad. Five minutes a week is enough.",
  p3_t: "Compound Interest", p3_d: "Time is on your side: starting early with small amounts often beats starting late with big ones.",
  p4_t: "Protection from Impulse Buys", p4_d: "A 48-hour pause before buying and unsubscribing from ads help you spend less — no willpower needed.",
  calc_title: "Run the numbers",
  c1_title: "Compound Interest & Savings", c1_hint: "Example: putting 1M UZS a month from your first paycheck into a deposit.",
  c1_s: "Starting amount", c1_m: "Monthly contribution", c1_y: "Period", c1_r: "Annual return", c1_inf: "Annual inflation",
  c1_out_t: "Total", c1_out_o: "Your contributions", c1_out_i: "Interest earned",
  c1_disc: "Assumptions: the rate stays the same, interest is added and compounded monthly, contributions are made at the end of each month, taxes and fees are not included. This is a learning example, not a promise of returns.",
  goal_empty: "Enter your goal amount to see the result.",
  c1_huge: "The number is too large — shorten the period or lower the return.",
  c2_title: "Budget & Emergency Fund", c2_hint: "Example: a stipend plus a side job, or your first salary.",
  c2_inc: "Monthly income", c2_ess: "Essential costs (housing, food, transport, phone)", c2_pct: "Save for goals",
  c2_leg_e: "Essentials", c2_leg_g: "Goals", c2_leg_f: "Free to spend",
  c2_c3: "3-month cushion", c2_c6: "6-month cushion",
  ct_goal: "Goal", ct_loan: "Loans & installments", cg_title: "Save for a goal", cl_title: "Loans & installments",
  calc_lead: "Move the sliders or type an exact number — the result updates right away.",
  a_settings: "Settings: theme, currency, rate", rate_l: "Dollar rate", rate_u: "UZS per $1", rate_hint: "from 1,000 to 100,000 UZS",
  cap_l: "Compounding", cap_m: "Monthly", cap_y: "Yearly", cap_e: "At the end",
  cap_gain: x => `+${x} thanks to compounding`, cap_none: "Without compounding, interest is earned only on the money you put in.",
  pre_l: "Examples", pre_student: x => `Student: ${x}/mo`, pre_first: x => `First start: ${x}/mo`, pre_mort: "Mortgage horizon: 15 years",
  g_inf: "Price growth per year (inflation)", g_inf_h: "0% means the price stays the same. Enter expected inflation to see the price at the time of purchase.",
  g_out_tr: "Price at purchase", goal_inf: (t0, t, n) => ` Today the goal costs ${t0}; in ${n} it will be about ${t}.`,
  l_type: "Payment schedule", l_ann: "Annuity", l_diff: "Differentiated", l_range: (lo, hi) => `from ${lo} in the last month to ${hi} in the first`,
  l_fees: "Fees & insurance", l_fee1: "One-off fee or insurance", l_feem: "Monthly fee",
  l_early: "What if I repay early?", l_extra: "Extra on top of each payment", l_x10: "+10% to the payment",
  l_early_out: (m, x) => `The loan closes ${m} earlier, and you pay ${x} less interest.`,
  l_early_none: "Enter an extra amount to see how many months and how much interest it saves.",
  l_apr: "APR", l_apr_t: "Full cost of credit: rate, fees and insurance as one annual percentage", l_apr_v: x => `${x}% a year`, l_apr_na: "n/a",
  l_body: "Principal", l_cost: "Interest & fees",
  l_cmp_ann: (x, d) => `With a differentiated schedule you would overpay ${x} — ${d} less, but the first payments are higher.`,
  l_cmp_diff: (x, d) => `With an annuity you would overpay ${x} — ${d} more, but the payment stays the same.`,
  l_lesson: "Lesson 8: how to read deposit and installment terms",
  fr_ripe: (x, n) => `Fruits ripened: ${x} of ${n}`, a_est: "Change the starting amount and return", est_done: "Done",
  goal_hint: "Find out how much to save each month to reach the amount you need on time.",
  g_t: "Amount to save", g_n: "Period", g_s: "Already saved",
  g_out_p: "Save per month", g_out_o: "Total you put in",
  goal_done: "Goal already reached: your current savings plus interest will be enough in time.",
  goal_msg: (p, n, t) => `If you save <b>${p}</b> a month, in ${n} you will have <b>${t}</b>.`,
  goal_share: p => ` That is <b>${p}%</b> of the income in the Budget & cushion tab.`,
  loan_hint: "Work out the monthly payment and total interest on a loan or installment plan. Debt load is based on the income in the Budget & cushion tab. The rate is fixed for the whole term; you can add fees and insurance below.",
  l_s: "Loan amount", l_r: "Annual rate",
  l_out_p: "Monthly payment", l_out_o: "Total interest", l_out_t: "Total you pay",
  loan_load: p => `The payment is <b>${p}%</b> of your income.`,
  loan_ok: " That is a comfortable load (up to 20%).", loan_mid: " Acceptable, but the margin is thin (20–30%).", loan_bad: " Risky load (over 30%): borrow less or choose a longer period.",
  loan_noinc: "Enter your income in the Budget & cushion tab to see your debt load.",
  loan_zero: " At 0% there is no interest — but it is still debt.",
  unit_trn: "T", unit_bln: "B", unit_mln: "M", unit_k: "K", unit_sum: "UZS", unit_sep: "", unit_mo: "mo.",
  chart_tip: (yr, tot, own, intr) => `${yr}: total <strong>${tot}</strong> (invested ${own}, interest ${intr})`,
  inf_msg: (rate, yStr, real) => `With ${rate}% annual inflation, after ${yStr} this amount will be worth about <b>${real}</b> in today's prices.`,
  save_in: m => `ready in ${m} mo.`, save_need: "set a share for goals",
  b_warn: "Essentials and goals together are more than your income. Lower your savings share for a while or review a big cost — most often housing or subscriptions.",
  b_high: "Essentials take more than 60% of your income — your margin is small. Start with even 5–10% for your cushion and look for fixed costs you can cut.",
  b_low_free: "Very little free money left, so it's easy to slip. Keep some pocket money you don't have to track — the plan will last longer.",
  b_good: "Good structure: essentials are covered, goals are funded and there's enough left to enjoy life. A handy guide is the 50/20/30 rule.",
  b_noinc: "Enter your income to see the breakdown.",
  learn_title: "Eight short lessons", learn_lead: "Each has a real-life example and an action checklist. Your progress is saved in the browser.",
  l_min: "min", l_chk: "checklist", l_done: "Completed", l_todo: "Not started", l_steps: (a, b) => `Steps: ${a}/${b}`, l_open: "Open lesson",
  l_prog: (a, b) => `${a} of ${b} completed`,
  l_read: "min read", l_ex: "Real-life example.", l_chk_h: (a, b) => `Action checklist (${a} of ${b})`,
  l_btn_unmark: "Unmark as completed", l_btn_mark: "Mark as completed", l_btn_close: "Close",
  quiz_title: "Check your money habits", quiz_lead: "Ten everyday situations in random order. No bad grades — just helpful feedback.",
  q_step: (a, b) => `Situation ${a} of ${b}`, q_restart: "Start over", q_next: "Next", q_res: "See results",
  q_prof_eyebrow: "Your profile", q_score: (a, b) => `Score: ${a} of ${b}`,
  q_rec: (t, tag, m) => `<b>Where to start:</b> open the lesson “${t}” (${tag} · ${m} min).`,
  q_go_lesson: "Open this lesson", q_again: "Take the quiz again",
  gloss_title: "Terms in plain words", gloss_lead: "Short and simple.", gloss_ph: "Search, e.g. inflation", gloss_empty: "Nothing found. Try another word.",
  gl_cat: { all: "All", save: "Saving", debt: "Loans & debt", grow: "Growth & inflation", safe: "Safety & tax" }, a_glcat: "Filter by topic",
  gloss_count: (a, b) => a === b ? `${b} terms` : `Found ${a} of ${b}`, gloss_new: "new",
  team_eyebrow: "Project team", team_title: "Platform creators",
  team_lead: "The people who came up with, designed, calculated and built Calm Capital.",
  role_lead_sub: "Leadership & idea", role_lead_desc: "Coordinates the team, plans the lesson structure, edits the texts and decides where the platform goes next.",
  role_dev_sub: "Development", role_dev_desc: "Calculators, charts, translations, the interface and the whole technical side of the site.",
  role_des_sub: "Design & usability", role_des_desc: "Calm colours, fonts, block layout and a clean look with nothing extra.",
  role_ana_sub: "Financial model", role_ana_desc: "Compound interest and loan formulas, budget structure, real-life examples for students and checking the calculations.",
  tech_badge: "Tech support", tech_title: "Questions, bugs and ideas",
  tech_desc: "Found a mistake in the numbers or a bug on the site? Have an idea for a new lesson? Message us on Telegram.",
  tech_contact_label: "Contact us",
  rv_title: "Rate the platform", rv_lead: "Leave a rating and share your thoughts — every visitor can see the reviews.",
  rv_rate: "Your rating", rv_name: "Name (optional)", rv_name_ph: "What's your name?", rv_text: "Comment", rv_text_ph: "What did you like, what could be better?",
  rv_send: "Send", rv_sending: "Sending…", rv_more: "Show more", rv_guest: "Guest",
  rv_count: n => n ? `${n} ${n === 1 ? "review" : "reviews"}` : "No ratings yet",
  rv_empty: "No reviews yet — be the first!", rv_loading: "Loading reviews…", rv_retry: "Try again", rv_load_err: "Couldn't load reviews. Check your connection and try again.",
  rv_need: "Pick a rating from 1 to 5 stars.", rv_sent: "Thank you! Your review is published.", rv_wait: s => `Please wait ${s} s before your next review.`,
  rv_err: "Couldn't send. Check your connection and try again.",
  rv_demo: "Demo mode: shared storage isn't connected yet, so reviews are saved only in this browser. See README for how to connect it.",
  share: "Share calculation", share_copied: "Link copied — send it to a friend", share_text: "My calculation on Calm Capital", share_fail: "Couldn't copy the link",
  st_title: "Where to start?", st_hint: "Answer two questions and we'll suggest a route through the site.", st_q1: "Right now you", st_q2: "What matters most?",
  st_study: "Study", st_work: "Work", st_job: "Am looking for a job",
  st_money: "Money runs out before payday", st_debt: "I have debts or installments", st_save: "I want to save", st_scam: "I'm worried about scams",
  st_res_money: "Start with your budget: see where the money goes and set a little aside for a cushion.",
  st_res_job: "Start with the lesson on your first job: you'll see how much you'll take home and build a budget right away.",
  st_res_debt: "First work out your debt load — you'll see how much you can safely pay each month.",
  st_res_save: "Set a goal and find out how much to save each month to reach it on time.",
  st_res_scam: "Test yourself in the quiz and read the lesson on how to spot a scam.",
  st_tool_budget: "Open budget", st_tool_loan: "Calculate a loan", st_tool_goal: "Set a goal", st_tool_quiz: "Take the quiz",
  st_step1: "Step 1 · tool", st_step2: "Step 2 · lesson",
  term_go: "Open in glossary",
  ach_title: "Achievements", ach_count: (a, b) => `${a} of ${b}`, ach_new: "New achievement",
  ach_first: ["First step", "Completed your first lesson"], ach_all: ["Top student", "Completed all lessons"], ach_quiz: ["Self-check", "Finished the quiz"], ach_pro: ["Calm strategist", "80% or more in the quiz"],
  ach_goal: ["Got a goal", "Calculated a goal"], ach_share: ["Sharing knowledge", "Shared a calculation"], ach_review: ["Your voice", "Left a review"], ach_tour: ["Explorer", "Visited every section"],
  ach_locked: "Not unlocked yet",
  rv_reply: "Team reply", install: "Install app",
  inst_ios: "On iPhone and iPad: tap Share at the bottom of the screen, then “Add to Home Screen”. The site will appear with your apps.",
  inst_tg: "Telegram's built-in browser can't install sites. Tap ⋮ → “Open in browser” and install the app from there.",
  inst_ff: "Firefox on desktop can't install sites as apps. Open the site in Chrome, Edge or Yandex Browser.",
  inst_ffa: "In Firefox: menu ⋮ → “Install” or “Add to Home screen”.",
  inst_safari: "In Safari on Mac: File menu → “Add to Dock”.",
  inst_gen: "Open the browser menu (⋮ or …) and choose “Install app” or “Add to Home screen”. Chrome and Edge on desktop also show an install icon on the right of the address bar. If there's no such option, the app is already installed.",
  gloss_tap: "Tap to see the meaning", gloss_in_def: "found in the meaning", gl_prev: "Previous", gl_next: "Next",
  a_skip: "Skip to content", p_title: "Four principles",
  src_title: "Sources & methodology", src_checked: "Checked: December 2026", src_link: "sources",
  src_m_h: "How we calculate", src_s_h: "Sources", src_note: "The 50/20/30 split, a 3–6 month cushion and a debt load under 30% are common personal-finance rules of thumb, not legal requirements. The calculators don't include taxes, fees or rate changes.",
  src_m: ["Compound interest: each month, interest (annual rate ÷ 12) and your contribution are added. With inflation, the total is divided by (1 + inflation) to the power of the number of years.", "Goal: monthly saving = (goal − savings × (1 + i)ⁿ) × i ÷ ((1 + i)ⁿ − 1), where i is the monthly rate and n the number of months.", "Loan: annuity payment = amount × i ÷ (1 − (1 + i)⁻ⁿ). Total interest = payment × n − loan amount."],
  src_s: [["Personal income tax — gov.uz public services portal", "https://gov.uz/en/advice/70/document/1320"], ["Personal income tax rate — 12% (advice.uz)", "https://advice.uz/ru/documents/1325"], ["Bank licensing — Central Bank of the Republic of Uzbekistan", "https://cbu.uz/ru/credit-organizations/licensing/721690/"], ["Bank deposit market review — Central Bank", "https://cbu.uz/upload/iblock/41b/49r5pkklew1nqdkzkzy8buu28xo9uvip/rus.pdf"], ["Licensing reforms in 2025: only registered entities may use the word “bank” online (Central Bank)", "https://cbu.uz/en/press_center/releases/3269111/"]],
  plan_btn: "My financial plan", plan_title: "My financial plan", plan_date: d => `Made on ${d} with Calm Capital`,
  plan_s_budget: "Monthly budget", plan_income: "Income", plan_ess: "Essential costs", plan_goals: "For goals", plan_free: "Free to spend",
  plan_s_cushion: "Emergency fund", plan_c3: "For 3 months", plan_c6: "For 6 months", plan_c_time: m => `at your current goals share — in ${m} mo.`, plan_c_none: "no goals share set yet",
  plan_s_save: "Savings", plan_save_line: (m, y, r) => `${m} a month for ${y} at ${r}% a year`, plan_total: "Total", plan_real: "In today's prices",
  plan_s_goal: "Goal", plan_goal_line: (t, n) => `Save ${t} in ${n}`, plan_goal_pm: "Save per month", plan_goal_done: "Already reached with your current savings",
  plan_s_loan: "Loan or installments", plan_loan_line: (s, r, n) => `${s} at ${r}% for ${n}`, plan_pay: "Monthly payment", plan_over: "Total interest", plan_load: "Debt load",
  plan_s_recs: "What to do first",
  rec_over: "Essentials and goals exceed your income. Lower your goals share for now and review your biggest expense.",
  rec_ess: "Essentials take over 60% of your income. Look for a fixed cost you can cut: phone, subscriptions, housing.",
  rec_cushion: v => `First goal — a 3-month cushion: ${v}. Keep it in a separate account you can reach quickly.`,
  rec_start: "Start saving at least 5–10% of income on payday — that's how a cushion appears.",
  rec_loan_bad: "Your loan payment is over 30% of income — that's risky. Borrow less or choose a longer term.",
  rec_loan_mid: "Your loan payment is 20–30% of income. Avoid new debt until this one gets smaller.",
  rec_goal_hard: "The goal takes more than half your income. Extend the deadline or lower the amount to make it realistic.",
  rec_goal_ok: "The goal looks realistic. Set up an automatic transfer of that amount on payday.",
  rec_invest: "Once your cushion is ready, invest small amounts regularly — time works for you.",
  plan_note: "This is a learning estimate based on the numbers you entered, not financial advice.",
  plan_print: "Save as PDF / print", plan_hint: "In the print window, choose “Save as PDF”.",
  footer: "Educational content only; not investment advice. Exchange rates and returns in the examples are illustrative."
},
uz: {
  page_title: "Shoshmasdan Kapital — Yoshlar uchun moliyaviy savodxonlik",
  meta_desc: "Talabalar va yosh mutaxassislar uchun platforma: jamg‘arma, byudjet, maqsad va kredit kalkulyatorlari, qisqa darslar, test va lug‘at.",
  brand: "Shoshmasdan Kapital",
  nav_calc: "Kalkulyatorlar", nav_learn: "Darslar", nav_quiz: "Test", nav_gloss: "Lug‘at", nav_team: "Mualliflar", nav_reviews: "Fikrlar",
  a_home: "Bosh sahifa", a_nav: "Sayt bo‘limlari", a_lang: "Til", a_theme: "Mavzu", a_th_auto: "Tizimdagidek", a_th_light: "Yorug‘ mavzu", a_th_dark: "Qorong‘i mavzu",
  a_cur: "Valyuta", a_rate: "Kurs: 1 dollar necha so‘m", a_chart: "Yillar bo‘yicha jamg‘arma grafigi. Yilni tanlash uchun chap va o‘ng tugmalar", a_search: "Lug‘atdan qidirish", a_down: "Pastga", a_top: "Yuqoriga", a_close: "Yopish",
  home_label: "Murakkab foiz",
  home_title: ["Pulingiz", "qanday o‘sadi?"],
  hc_aria: "Jamg‘armangiz hisobi",
  basis: (s, r) => `Misol · boshida ${s} · yillik ${r}%`,
  harvest: (amount, part) => `Shundan ${amount} foiz daromadi (${part}%)`,
  menu: "Menyu", a_menu: "Bo‘limlar va sozlamalar menyusini ochish",
  a_ctabs: "Kalkulyatorlar", ct_comp: "Murakkab foiz", ct_bud: "Byudjet va yostiqcha", st_time: "Vaqtning kuchi", st_real: "Inflyatsiyani hisobga olib", st_total: y => `${y}dan keyin jami`,
  st_cmp: "Ssenariylarni solishtiring", st_cmp_h: "badal o‘sha — stavka boshqa yoki kechroq boshlash", scn_you: "Sizning rejangiz", scn_low: r => `Stavka ${r}%`, scn_late: y => `${y} kechroq boshlash`, scn_int: x => `+${x} foiz`, scn_lr: x => `stavka tufayli −${x}`, scn_ld: x => `kutish tufayli −${x}`, scn_tag: "siz",
  tip_yr: y => y, tip_own: x => `qo‘yildi ${x}`, tip_real: x => `bugungi narxlarda: ${x}`,
  home_lead: "Badal va muddatni o‘zgartiring. Jamg‘armadagi foiz ulushi oshgan sari daraxtda anorlar ko‘payadi.",
  home_btn1: "Batafsil hisob", home_tree: "3D hikoya", c1_tree: "Kapital qanday o‘sishini ko‘ring — 3D daraxt",
  p1_t: "Xavfsizlik yostiqchasi", p1_d: "3–6 oylik majburiy xarajatlarga yetadigan zaxira daromad to‘xtab qolganda yoki kutilmagan xarajat chiqqanda vahimadan saqlaydi.",
  p2_t: "O‘zini ayblamasdan hisob yuritish", p2_d: "Raqamlar o‘zingizni koyish uchun emas, vaziyatni ko‘rish uchun kerak. Haftasiga besh daqiqa yetarli.",
  p3_t: "Murakkab foiz", p3_d: "Vaqt siz tomonda: kichik summa bilan erta boshlash ko‘pincha katta summa bilan kech boshlashdan foydaliroq.",
  p4_t: "O‘ylamay xarid qilishdan himoya", p4_d: "Xariddan oldin 48 soat kutish va reklamalardan obunani bekor qilish iroda kuchisiz ham kamroq sarflashga yordam beradi.",
  calc_title: "Pulingizni hisoblang",
  c1_title: "Murakkab foiz va jamg‘arma", c1_hint: "Masalan: birinchi maoshdan har oy 1 mln so‘mni omonatga qo‘yish.",
  c1_s: "Boshlang‘ich summa", c1_m: "Har oylik badal", c1_y: "Muddat", c1_r: "Yillik daromadlilik", c1_inf: "Yillik inflyatsiya",
  c1_out_t: "Jami", c1_out_o: "O‘z mablag‘ingiz", c1_out_i: "Foizlardan daromad",
  c1_disc: "Taxminlar: stavka butun muddat o‘zgarmaydi, foizlar har oy qo‘shiladi va kapitallashtiriladi, badal oy oxirida qo‘yiladi, soliq va komissiyalar hisobga olinmagan. Bu o‘quv misoli, daromad kafolati emas.",
  goal_empty: "Hisobni ko‘rish uchun maqsad summasini kiriting.",
  c1_huge: "Son juda katta chiqdi — muddat yoki daromadlilikni kamaytiring.",
  c2_title: "Byudjet va xavfsizlik yostiqchasi", c2_hint: "Masalan: stipendiya va qo‘shimcha ish yoki birinchi maosh.",
  c2_inc: "Oylik daromad", c2_ess: "Majburiy xarajatlar (uy-joy, ovqat, yo‘l, aloqa)", c2_pct: "Maqsadlar uchun ajratish",
  c2_leg_e: "Majburiy", c2_leg_g: "Maqsadlar", c2_leg_f: "Erkin",
  c2_c3: "3 oylik yostiqcha", c2_c6: "6 oylik yostiqcha",
  ct_goal: "Maqsad", ct_loan: "Kredit va muddatli to‘lov", cg_title: "Maqsad uchun jamg‘arish", cl_title: "Kredit va muddatli to‘lov",
  calc_lead: "Slayderlarni suring yoki aniq sonni yozing — natija darhol qayta hisoblanadi.",
  a_settings: "Sozlamalar: mavzu, valyuta, kurs", rate_l: "Dollar kursi", rate_u: "so‘m = $1", rate_hint: "1 000 dan 100 000 so‘mgacha",
  cap_l: "Kapitallashtirish", cap_m: "Har oy", cap_y: "Yilda bir marta", cap_e: "Muddat oxirida",
  cap_gain: x => `kapitallashtirish hisobiga +${x}`, cap_none: "Kapitallashtirishsiz daromad faqat qo‘yilgan pulga hisoblanadi.",
  pre_l: "Misollar", pre_student: x => `Talaba: oyiga ${x}`, pre_first: x => `Birinchi qadam: oyiga ${x}`, pre_mort: "Ipoteka ufqi: 15 yil",
  g_inf: "Narxning yillik o‘sishi (inflyatsiya)", g_inf_h: "0% — narx o‘zgarmaydi. Xarid paytidagi narxni ko‘rish uchun kutilayotgan inflyatsiyani kiriting.",
  g_out_tr: "Xarid paytidagi narx", goal_inf: (t0, t, n) => ` Bugun maqsad ${t0} turadi, ${n}dan keyin — taxminan ${t}.`,
  l_type: "To‘lov sxemasi", l_ann: "Annuitet", l_diff: "Differensial", l_range: (lo, hi) => `oxirgi oyda ${lo} dan birinchi oyda ${hi} gacha`,
  l_fees: "Komissiya va sug‘urta", l_fee1: "Bir martalik komissiya yoki sug‘urta", l_feem: "Har oylik komissiya",
  l_early: "Muddatidan oldin to‘lansa-chi?", l_extra: "Har oy to‘lovdan tashqari", l_x10: "To‘lovga +10%",
  l_early_out: (m, x) => `Kredit ${m} oldin yopiladi, foizlarga ${x} kam ketadi.`,
  l_early_none: "To‘lovdan tashqari summani kiriting — necha oy va qancha foiz tejalishini ko‘rsatamiz.",
  l_apr: "To‘liq qiymat", l_apr_t: "Kreditning to‘liq qiymati: stavka, komissiya va sug‘urta yillik bitta foizda", l_apr_v: x => `yillik ${x}%`, l_apr_na: "hisoblanmaydi",
  l_body: "Asosiy qarz", l_cost: "Foizlar va komissiyalar",
  l_cmp_ann: (x, d) => `Differensial sxemada ortiqcha to‘lov ${x} bo‘lardi — ${d} kam, lekin birinchi to‘lovlar yuqoriroq.`,
  l_cmp_diff: (x, d) => `Annuitetda ortiqcha to‘lov ${x} bo‘lardi — ${d} ko‘p, lekin to‘lov butun muddat bir xil.`,
  l_lesson: "8-dars: omonat va muddatli to‘lov shartlarini qanday o‘qish kerak",
  fr_ripe: (x, n) => `Pishgan mevalar: ${n} tadan ${x} ta`, a_est: "Boshlang‘ich summa va daromadlilikni o‘zgartirish", est_done: "Tayyor",
  goal_hint: "Kerakli summani muddatida yig‘ish uchun har oy qancha ajratish kerakligini bilib oling.",
  g_t: "Qancha yig‘ish kerak", g_n: "Muddat", g_s: "Hozir bor",
  g_out_p: "Oyiga ajratish", g_out_o: "Jami kiritasiz",
  goal_done: "Maqsadga erishilgan: hozirgi jamg‘arma foizlari bilan muddatga yetadi.",
  goal_msg: (p, n, t) => `Har oy <b>${p}</b> ajratsangiz, ${n}dan keyin sizda <b>${t}</b> bo‘ladi.`,
  goal_share: p => ` Bu «Byudjet va yostiqcha» bo‘limidagi daromadning <b>${p}%</b>i.`,
  loan_hint: "Kredit yoki muddatli to‘lov bo‘yicha oylik to‘lov va ortiqcha to‘lovni hisoblang. Qarz yuki «Byudjet va yostiqcha» bo‘limidagi daromaddan hisoblanadi. Stavka butun muddat o‘zgarmaydi; komissiya va sug‘urtani pastda qo‘shish mumkin.",
  l_s: "Kredit summasi", l_r: "Yillik stavka",
  l_out_p: "Oylik to‘lov", l_out_o: "Ortiqcha to‘lov", l_out_t: "Jami to‘laysiz",
  loan_load: p => `To‘lov daromadingizning <b>${p}%</b>ini tashkil qiladi.`,
  loan_ok: " Bu qulay yuk (20% gacha).", loan_mid: " Maqbul, lekin zaxira kam (20–30%).", loan_bad: " Xavfli yuk (30% dan ko‘p): summani kamaytiring yoki muddatni uzaytiring.",
  loan_noinc: "Qarz yukini ko‘rish uchun «Byudjet va yostiqcha» bo‘limida daromadni kiriting.",
  loan_zero: " 0% stavkada ortiqcha to‘lov yo‘q — lekin bu baribir qarz.",
  unit_trn: "trln", unit_bln: "mlrd", unit_mln: "mln", unit_k: "ming", unit_sum: "so‘m", unit_sep: " ", unit_mo: "oy",
  chart_tip: (yr, tot, own, intr) => `${yr}: jami <strong>${tot}</strong> (kiritilgan ${own}, foizlar ${intr})`,
  inf_msg: (rate, yStr, real) => `Yillik ${rate}% inflyatsiyada ${yStr}dan keyin bu summa bugungi narxlarda taxminan <b>${real}</b>ga teng bo‘ladi.`,
  save_in: m => `${m} oyda yig‘iladi`, save_need: "maqsadlar uchun ulush belgilang",
  b_warn: "Majburiy xarajatlar va maqsadlar birgalikda daromaddan ko‘p. Vaqtincha jamg‘arma ulushini kamaytiring yoki katta xarajatni qayta ko‘rib chiqing — ko‘pincha bu ijara yoki obunalar.",
  b_high: "Majburiy xarajatlar daromadning 60% idan ko‘p — zaxira kichik. Yostiqcha uchun kamida 5–10% dan boshlang va doimiy to‘lovlarni qayerda kamaytirish mumkinligini qidiring.",
  b_low_free: "Erkin pul juda kam, rejadan chiqib ketish oson. O‘zingizga hisobot talab qilmaydigan «cho‘ntak puli» qoldiring — shunda reja uzoqroq yashaydi.",
  b_good: "Yaxshi tuzilma: majburiy xarajatlar yopilgan, maqsadlarga pul ajratilmoqda va hayot uchun ham yetarli qoladi. Qulay mo‘ljal — 50/20/30 qoidasi.",
  b_noinc: "Hisobni ko‘rish uchun daromadni kiriting.",
  learn_title: "Sakkizta qisqa dars", learn_lead: "Har birida hayotiy misol va harakatlar ro‘yxati bor. Natijangiz brauzerda saqlanadi.",
  l_min: "daq", l_chk: "ro‘yxat", l_done: "O‘rganildi", l_todo: "Boshlanmagan", l_steps: (a, b) => `Qadamlar: ${a}/${b}`, l_open: "Darsni ochish",
  l_prog: (a, b) => `${b} tadan ${a} tasi o‘rganildi`,
  l_read: "daqiqa o‘qish", l_ex: "Hayotiy misol.", l_chk_h: (a, b) => `Harakatlar ro‘yxati (${b} tadan ${a} tasi)`,
  l_btn_unmark: "Belgini olib tashlash", l_btn_mark: "O‘rganildi deb belgilash", l_btn_close: "Yopish",
  quiz_title: "Odatlaringizni tekshiring", quiz_lead: "O‘nta hayotiy vaziyat, tasodifiy tartibda. Bu yerda yomon baho yo‘q — faqat tahlil.",
  q_step: (a, b) => `${a}-vaziyat (${b} tadan)`, q_restart: "Qaytadan boshlash", q_next: "Keyingisi", q_res: "Natijani ko‘rish",
  q_prof_eyebrow: "Sizning profilingiz", q_score: (a, b) => `Natija: ${b} balldan ${a}`,
  q_rec: (t, tag, m) => `<b>Nimadan boshlash kerak:</b> «${t}» darsini oching (${tag} · ${m} daq).`,
  q_go_lesson: "Darsni ochish", q_again: "Qayta topshirish",
  gloss_title: "Atamalar oddiy tilda", gloss_lead: "Qisqa va murakkab so‘zlarsiz.", gloss_ph: "Qidiruv, masalan: inflyatsiya", gloss_empty: "Hech narsa topilmadi. Boshqa so‘zni sinab ko‘ring.",
  gl_cat: { all: "Hammasi", save: "Jamg‘arma", debt: "Kredit va qarz", grow: "O‘sish va inflyatsiya", safe: "Xavfsizlik va soliq" }, a_glcat: "Mavzu bo‘yicha filtr",
  gloss_count: (a, b) => a === b ? `${b} ta atama` : `${b} tadan ${a} tasi topildi`, gloss_new: "yangi",
  team_eyebrow: "Loyiha jamoasi", team_title: "Platforma yaratuvchilari",
  team_lead: "«Shoshmasdan Kapital»ni o‘ylab topgan, chizgan, hisoblagan va yaratgan insonlar.",
  role_lead_sub: "Boshqaruv va g‘oya", role_lead_desc: "Jamoani muvofiqlashtiradi, darslar tuzilishini o‘ylaydi, matnlarni tahrir qiladi va platforma qanday rivojlanishini belgilaydi.",
  role_dev_sub: "Dasturlash", role_dev_desc: "Kalkulyatorlar, grafiklar, tarjimalar, interfeys va saytning butun texnik qismi.",
  role_des_sub: "Dizayn va qulaylik", role_des_desc: "Xotirjam ranglar, shriftlar, bloklar joylashuvi va ortiqcha narsalarsiz toza ko‘rinish.",
  role_ana_sub: "Moliyaviy model", role_ana_desc: "Murakkab foiz va kredit formulalari, byudjet tuzilmasi, talabalar uchun hayotiy misollar va hisob-kitoblarni tekshirish.",
  tech_badge: "Texnik yordam", tech_title: "Savollar, xatolar va g‘oyalar",
  tech_desc: "Hisob-kitobda yoki sayt ishida xato topdingizmi? Yangi dars uchun g‘oya bormi? Telegram orqali yozing.",
  tech_contact_label: "Bog‘lanish",
  rv_title: "Platformani baholang", rv_lead: "Baho qo‘ying va fikringizni yozing — sharhlarni barcha tashrif buyuruvchilar ko‘radi.",
  rv_rate: "Bahoingiz", rv_name: "Ismingiz (ixtiyoriy)", rv_name_ph: "Ismingiz nima?", rv_text: "Izoh", rv_text_ph: "Nima yoqdi, nimani yaxshilash kerak?",
  rv_send: "Yuborish", rv_sending: "Yuborilmoqda…", rv_more: "Yana ko‘rsatish", rv_guest: "Mehmon",
  rv_count: n => n ? `${n} ta sharh` : "Hozircha baho yo‘q",
  rv_empty: "Hozircha sharhlar yo‘q — birinchi bo‘ling!", rv_loading: "Sharhlar yuklanmoqda…", rv_retry: "Qayta urinish", rv_load_err: "Sharhlarni yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.",
  rv_need: "1 dan 5 gacha yulduzcha tanlang.", rv_sent: "Rahmat! Sharhingiz e’lon qilindi.", rv_wait: s => `Keyingi sharhdan oldin ${s} soniya kuting.`,
  rv_err: "Yuborib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.",
  rv_demo: "Demo rejim: umumiy ombor hali ulanmagan, shuning uchun sharhlar faqat shu brauzerda saqlanadi. Ulash yo‘riqnomasi README faylida.",
  share: "Hisobni ulashish", share_copied: "Havola nusxalandi — uni do‘stingizga yuboring", share_text: "«Shoshmasdan Kapital»dagi hisobim", share_fail: "Havolani nusxalab bo‘lmadi",
  st_title: "Nimadan boshlash kerak?", st_hint: "Ikki savolga javob bering — sayt bo‘ylab yo‘lni taklif qilamiz.", st_q1: "Hozir siz", st_q2: "Siz uchun nima muhimroq?",
  st_study: "O‘qiyman", st_work: "Ishlayman", st_job: "Ish qidiryapman",
  st_money: "Maoshgacha pul yetmaydi", st_debt: "Qarz yoki muddatli to‘lovlarim bor", st_save: "Jamg‘armoqchiman", st_scam: "Firibgarlardan qo‘rqaman",
  st_res_money: "Byudjetdan boshlang: pul qayerga ketayotganini ko‘ring va yostiqcha uchun ozgina ajrating.",
  st_res_job: "Birinchi ish haqidagi darsdan boshlang: qo‘lga qancha tegishini bilib, darhol byudjet tuzasiz.",
  st_res_debt: "Avval qarz yukini hisoblang — har oy qancha to‘lash xavfsiz ekani ayon bo‘ladi.",
  st_res_save: "Maqsad qo‘ying va muddatga ulgurish uchun oyiga qancha ajratish kerakligini bilib oling.",
  st_res_scam: "Testda o‘zingizni sinang va aldovni qanday tanish haqidagi darsni o‘qing.",
  st_tool_budget: "Byudjetni ochish", st_tool_loan: "Kreditni hisoblash", st_tool_goal: "Maqsad qo‘yish", st_tool_quiz: "Testni topshirish",
  st_step1: "1-qadam · vosita", st_step2: "2-qadam · dars",
  term_go: "Lug‘atda ochish",
  ach_title: "Yutuqlar", ach_count: (a, b) => `${b} tadan ${a}`, ach_new: "Yangi yutuq",
  ach_first: ["Birinchi qadam", "Birinchi dars o‘rganildi"], ach_all: ["A’lochi", "Barcha darslar o‘rganildi"], ach_quiz: ["O‘zini tekshirish", "Test oxirigacha topshirildi"], ach_pro: ["Xotirjam strateg", "Testda 80% va undan ko‘p"],
  ach_goal: ["Maqsad bor", "Kalkulyatorda maqsad hisoblandi"], ach_share: ["Bilim ulashish", "Hisob-kitob ulashildi"], ach_review: ["Fikr egasi", "Sharh qoldirildi"], ach_tour: ["Tadqiqotchi", "Barcha bo‘limlar ko‘rib chiqildi"],
  ach_locked: "Hali ochilmagan",
  rv_reply: "Jamoa javobi", install: "Ilovani o‘rnatish",
  inst_ios: "iPhone va iPad’da: ekran pastidagi «Ulashish» tugmasini, so‘ng «Bosh ekranga qo‘shish» (Add to Home Screen) bandini bosing. Sayt ilovalar qatorida paydo bo‘ladi.",
  inst_tg: "Telegramning ichki brauzeri saytlarni o‘rnata olmaydi. ⋮ → «Brauzerda ochish» ni bosing va ilovani o‘sha yerdan o‘rnating.",
  inst_ff: "Kompyuterdagi Firefox saytlarni ilova sifatida o‘rnatmaydi. Saytni Chrome, Edge yoki Yandex Brauzerda oching.",
  inst_ffa: "Firefox’da: ⋮ menyusi → «O‘rnatish» yoki «Bosh ekranga qo‘shish».",
  inst_safari: "Mac’dagi Safari’da: «Fayl» menyusi → «Dock’ga qo‘shish».",
  inst_gen: "Brauzer menyusini (⋮ yoki …) oching va «Ilovani o‘rnatish» yoki «Bosh ekranga qo‘shish» bandini tanlang. Kompyuterdagi Chrome va Edge’da manzil satrining o‘ng tomonida o‘rnatish belgisi ham bor. Bunday band bo‘lmasa, ilova allaqachon o‘rnatilgan.",
  gloss_tap: "Ma’nosini ko‘rish uchun bosing", gloss_in_def: "izohda topildi", gl_prev: "Oldingisi", gl_next: "Keyingisi",
  a_skip: "Mazmunga o‘tish", p_title: "To‘rtta tamoyil",
  src_title: "Manbalar va hisoblash usuli", src_checked: "Tekshirildi: 2026-yil dekabr", src_link: "manbalar",
  src_m_h: "Qanday hisoblaymiz", src_s_h: "Manbalar", src_note: "50/20/30 nisbati, 3–6 oylik yostiqcha va 30% gacha qarz yuki — shaxsiy moliyaning umumqabul qilingan qoidalari, qonun talabi emas. Kalkulyatorlarda soliqlar, komissiyalar va stavka o‘zgarishlari hisobga olinmaydi.",
  src_m: ["Murakkab foiz: har oy summaga foiz (yillik stavka ÷ 12) va badalingiz qo‘shiladi. Inflyatsiya hisobga olinganda natija (1 + inflyatsiya) ning yillar soni darajasiga bo‘linadi.", "Maqsad: oylik badal = (maqsad − jamg‘arma × (1 + i)ⁿ) × i ÷ ((1 + i)ⁿ − 1), bunda i — oylik stavka, n — oylar soni.", "Kredit: annuitet to‘lov = summa × i ÷ (1 − (1 + i)⁻ⁿ). Ortiqcha to‘lov = to‘lov × n − kredit summasi."],
  src_s: [["Jismoniy shaxslardan olinadigan daromad solig‘i — gov.uz davlat xizmatlari portali", "https://gov.uz/en/advice/70/document/1320"], ["Daromad solig‘i stavkasi — 12% (advice.uz)", "https://advice.uz/ru/documents/1325"], ["Banklarni litsenziyalash — O‘zbekiston Respublikasi Markaziy banki", "https://cbu.uz/ru/credit-organizations/licensing/721690/"], ["Bank omonatlari bozori sharhi — Markaziy bank", "https://cbu.uz/upload/iblock/41b/49r5pkklew1nqdkzkzy8buu28xo9uvip/rus.pdf"], ["2025-yildagi litsenziyalash islohotlari: internetda «bank» so‘zini faqat ro‘yxatdan o‘tgan tashkilotlar ishlata oladi (Markaziy bank)", "https://cbu.uz/en/press_center/releases/3269111/"]],
  plan_btn: "Moliyaviy rejam", plan_title: "Moliyaviy rejam", plan_date: d => `${d} da «Shoshmasdan Kapital» saytida tuzildi`,
  plan_s_budget: "Oylik byudjet", plan_income: "Daromad", plan_ess: "Majburiy xarajatlar", plan_goals: "Maqsadlarga", plan_free: "Erkin pul",
  plan_s_cushion: "Xavfsizlik yostiqchasi", plan_c3: "3 oyga", plan_c6: "6 oyga", plan_c_time: m => `maqsadlarga hozirgi ulush bilan — ${m} oyda`, plan_c_none: "maqsadlarga hali ulush ajratilmagan",
  plan_s_save: "Jamg‘arma", plan_save_line: (m, y, r) => `Oyiga ${m}, muddat ${y}, yillik ${r}%`, plan_total: "Jami", plan_real: "Bugungi narxlarda",
  plan_s_goal: "Maqsad", plan_goal_line: (t, n) => `${n} ichida ${t} yig‘ish`, plan_goal_pm: "Oyiga ajratish", plan_goal_done: "Hozirgi jamg‘arma bilan maqsadga erishilgan",
  plan_s_loan: "Kredit yoki muddatli to‘lov", plan_loan_line: (s, r, n) => `${s}, yillik ${r}%, ${n}`, plan_pay: "Oylik to‘lov", plan_over: "Ortiqcha to‘lov", plan_load: "Qarz yuki",
  plan_s_recs: "Birinchi navbatda nima qilish kerak",
  rec_over: "Majburiy xarajatlar va maqsadlar daromaddan ko‘p. Vaqtincha maqsadlar ulushini kamaytiring va eng katta xarajatni qayta ko‘rib chiqing.",
  rec_ess: "Majburiy xarajatlar daromadning 60% idan ko‘p. Qaysi doimiy to‘lovni kamaytirish mumkinligini qidiring: aloqa, obunalar, uy-joy.",
  rec_cushion: v => `Birinchi maqsad — 3 oylik yostiqcha: ${v}. Uni tez foydalanish mumkin bo‘lgan alohida hisobda saqlang.`,
  rec_start: "Maosh kuni daromadning kamida 5–10% ini ajratishni boshlang — shunda yostiqcha paydo bo‘ladi.",
  rec_loan_bad: "Kredit to‘lovi daromadning 30% idan ko‘p — bu xavfli. Summani kamaytiring yoki uzoqroq muddat tanlang.",
  rec_loan_mid: "Kredit to‘lovi daromadning 20–30% i. Bu qarz kamaymaguncha yangi qarz olmang.",
  rec_goal_hard: "Maqsad daromadning yarmidan ko‘pini oladi. Reja real bo‘lishi uchun muddatni uzaytiring yoki summani kamaytiring.",
  rec_goal_ok: "Maqsad real ko‘rinadi. Maosh kuni kerakli summani avtomatik o‘tkazishni sozlang.",
  rec_invest: "Yostiqcha yig‘ilgach, oz-ozdan, lekin muntazam investitsiya qiling — vaqt siz tomonda.",
  plan_note: "Bu saytga kiritgan raqamlaringiz asosidagi o‘quv hisobi, moliyaviy tavsiya emas.",
  plan_print: "PDF qilib saqlash / chop etish", plan_hint: "Chop etish oynasida «PDF sifatida saqlash» ni tanlang.",
  footer: "Materiallar o‘quv maqsadida tayyorlangan va investitsiya tavsiyasi emas. Misollardagi kurs va stavkalar shartli."
}
};

const tr = k => { const d = I18N[lang]; return d[k] !== undefined ? d[k] : (I18N.ru[k] !== undefined ? I18N.ru[k] : k); };
const LOC = () => lang === "en" ? "en-US" : "ru-RU";
function ruPl(n, a, b, c) { n = Math.abs(n) % 100; const n1 = n % 10; if (n > 10 && n < 20) return c; if (n1 > 1 && n1 < 5) return b; if (n1 === 1) return a; return c; }
function yrWord(y) { if (lang === "en") return y === 1 ? "year" : "years"; if (lang === "uz") return "yil"; return ruPl(y, "год", "года", "лет"); }
const yrStr = y => y + " " + yrWord(y);
const moStr = m => m + " " + tr("unit_mo");

/* ===== Числа и валюта ===== */
const nf = (n, d) => Number(n).toLocaleString(LOC(), { maximumFractionDigits: d || 0 });
/* Курс и формат денег — общие для обеих страниц, живут в finance.js */
const rate = () => FIN.parseRate(store.rate);
const unitsFor = () => ({ cur, rate: rate(), loc: LOC(), sum: tr("unit_sum"), sep: tr("unit_sep"), mln: tr("unit_mln"), bln: tr("unit_bln"), trn: tr("unit_trn") });
const fmt = u => FIN.formatMoney(u, unitsFor());
function fmtAxis(u) {
  const v = cur === "USD" ? u / rate() : u; const p = cur === "USD" ? "$" : "", s = tr("unit_sep");
  if (v >= 1e12) return p + nf(v / 1e12, 1) + s + tr("unit_trn");
  if (v >= 1e9) return p + nf(v / 1e9, 1) + s + tr("unit_bln");
  if (v >= 1e6) return p + nf(v / 1e6, 1) + s + tr("unit_mln");
  if (v >= 1e3) return p + nf(v / 1e3, 0) + s + tr("unit_k");
  return p + nf(v, v < 10 && v > 0 ? 1 : 0);
}
const pctStr = x => nf(x, 2);
const money = t => t.replace(/\[\[(\d+)\]\]/g, (_, n) => "<b>" + esc(fmt(+n)) + "</b>");
const moneyPlain = t => t.replace(/\[\[(\d+)\]\]/g, (_, n) => fmt(+n));

/* ===== Плавный счётчик чисел (обратная связь) ===== */
function put(el, to) {
  if (typeof el === "string") el = $(el);
  cancelAnimationFrame(el._raf || 0);
  const from = el._v; el._v = to;
  if (RM || from === undefined || !Number.isFinite(from) || !Number.isFinite(to) || from === to || document.hidden) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), D = 450;
  const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}

/* ===== Тема ===== */
const THEMES = ["auto", "light", "dark"];
const DEF_THEME = "light";
function isDark() { const t = root.getAttribute("data-theme"); return t === "dark" || (!t && mq("(prefers-color-scheme: dark)")); }
function applyTheme(t) {
  const th = THEMES.includes(t) ? t : DEF_THEME;
  if (th === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", th);
  root.classList.toggle("night", isDark());
  $$("#theme button").forEach(b => { const on = b.dataset.t === th; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  $$('meta[name="theme-color"]').forEach(m => m.setAttribute("content", "#091915"));
  segThumb($("theme"));
}
function withVT(cls, fn, origin) {
  if (RM || typeof document.startViewTransition !== "function") { fn(); return; }
  const add = () => { if (cls) root.classList.add(cls); }, rem = () => { if (cls) root.classList.remove(cls); };
  add();
  let vt;
  try { vt = document.startViewTransition(fn); } catch (e) { rem(); fn(); return; }
  vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {});
  if (origin) vt.ready.then(() => {
    const x = origin.x, y = origin.y, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 700, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => {});
  vt.finished.then(rem, rem);
}
function evOrigin(e, el) {
  if (e && e.clientX) return { x: e.clientX, y: e.clientY };
  const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
$$("#theme button").forEach(b => b.addEventListener("click", e => {
  const t = b.dataset.t; if ((store.theme || DEF_THEME) === t) return;
  const before = isDark();
  store.theme = t; save();
  const apply = () => applyTheme(t);
  // круговое «раскрытие» новой темы от точки клика — только если цвет реально меняется
  const willDark = t === "dark" || (t === "auto" && mq("(prefers-color-scheme: dark)"));
  if (willDark === before) apply(); else withVT("vt-theme", apply, evOrigin(e, b));
}));
if (window.matchMedia) { const m = matchMedia("(prefers-color-scheme: dark)"); const f = () => applyTheme(store.theme || DEF_THEME); if (m.addEventListener) m.addEventListener("change", f); else if (m.addListener) m.addListener(f); }

/* ===== Переключатели-«ползунки» в шапке ===== */
function segThumb(seg) {
  if (!seg) return;
  const th = seg.querySelector(".seg-th"), b = seg.querySelector("button.on");
  if (!th) return;
  if (!b || !b.offsetWidth) { th.style.width = "0px"; return; }
  th.style.width = b.offsetWidth + "px";
  th.style.transform = `translateX(${b.offsetLeft}px)`;
}
const allSegs = () => $$(".seg").forEach(segThumb);

/* ===== Язык ===== */
function applyLang() {
  root.lang = lang;
  document.title = tr("page_title");
  const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", tr("meta_desc"));
  $$("[data-i18n]").forEach(el => { el.textContent = tr(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach(el => { el.placeholder = tr(el.dataset.i18nPh); });
  $$("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", tr(el.dataset.i18nAria)); });
  // подпись-подсказка; имя для скринридера даём только кнопкам-иконкам, чтобы не спорить с видимым текстом (WCAG 2.5.3)
  $$("[data-i18n-title]").forEach(el => { const v = tr(el.dataset.i18nTitle); el.title = v; if (el.textContent.trim()) el.removeAttribute("aria-label"); else el.setAttribute("aria-label", v); });
  Object.keys(FIELDS).forEach(k => { const lb = document.querySelector(`label[for="${k}_in"]`); if (lb) $(k).setAttribute("aria-label", lb.textContent); });
  const [first, second] = tr("home_title");
  const accent = document.createElement("em");
  accent.textContent = second;
  $("homeTitle").replaceChildren(first, document.createElement("br"), accent);
  $$("[data-n]").forEach(el => { const n = NAMES[el.dataset.n]; if (n) el.textContent = lang === "ru" ? n[0] : n[1]; });
  $$("#lang button").forEach(b => { const on = b.dataset.l === lang; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
}
const NAMES = { lead: ["Хусаинова Сафина", "Khusainova Safina"], dev: ["Кари-Якубов Амир", "Kari-Yakubov Amir"], des: ["Ирисбекова Самина", "Irisbekova Samina"], ana: ["Максудов Умар", "Maksudov Umar"] };
$$("#lang button").forEach(b => b.addEventListener("click", () => {
  menu(false);
  if (b.dataset.l === lang) return;
  withVT("", () => { lang = b.dataset.l; store.lang = lang; save(); applyLang(); renderAll(); });
}));

/* ===== Поля калькуляторов: ползунок + ввод числа ===== */
const MONEY_MAX = 1e15;
const FIELDS = {
  s: { k: "money", d: 5e6 }, m: { k: "money", d: 1e6 }, y: { k: "yr", d: 10, min: 1, max: 100, int: 1 },
  r: { k: "pct", d: 14, max: 1000 }, inf: { k: "pct", d: 0, max: 1000 },
  inc: { k: "money", d: 6e6 }, ess: { k: "money", d: 3.3e6 }, pct: { k: "pct", d: 20, max: 100 },
  gT: { k: "money", d: 24e6 }, gN: { k: "mo", d: 24, min: 1, max: 1200, int: 1 }, gS: { k: "money", d: 2e6 }, gR: { k: "pct", d: 12, max: 1000 },
  gF: { k: "pct", d: 0, max: 1000 },
  lS: { k: "money", d: 9e6 }, lR: { k: "pct", d: 24, max: 1000 }, lN: { k: "mo", d: 12, min: 1, max: 1200, int: 1 },
  lF: { k: "money", d: 0 }, lM: { k: "money", d: 0 }, lX: { k: "money", d: 0 }
};
const FREQS = ["month", "year", "end"];
const freq = () => (FREQS.includes(store.freq) ? store.freq : "month");
const ltype = () => (store.lt === "diff" ? "diff" : "ann");
const CTABS = ["comp", "bud", "goal", "loan"];
const clampF = (f, x) => { x = Math.min(Math.max(x, f.min || 0), f.max || MONEY_MAX); return f.int ? Math.round(x) : x; };
const V = {};
const DEFAULTED = new Set(); // поля, взятые из значений по умолчанию (в сумах)
Object.keys(FIELDS).forEach(k => { const sv = store.v && store.v[k]; if (typeof sv === "number" && Number.isFinite(sv)) V[k] = clampF(FIELDS[k], sv); else { V[k] = FIELDS[k].d; DEFAULTED.add(k); } });

/* Открытие по ссылке: ?s=…&m=…&cur=…&rate=…&tab=…#calc.
   Параметры ссылки важнее сохранённого расчёта; числа проверяются и ограничиваются. Суммы в ссылке — в сумах. */
(function applyShared() {
  let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  let hit = false, vals = false;
  Object.keys(FIELDS).forEach(k => { if (!q.has(k)) return; const x = parseFloat(q.get(k)); if (Number.isFinite(x)) { V[k] = clampF(FIELDS[k], x); DEFAULTED.delete(k); vals = hit = true; } });
  const c = q.get("cur"); if (c === "USD" || c === "UZS") { cur = c; store.cur = c; store.vz = {}; hit = true; }
  const r = parseFloat(q.get("rate")); if (r >= FIN.RATE_MIN && r <= FIN.RATE_MAX) { store.rate = String(Math.round(r)); hit = true; }
  const tb = q.get("tab"); if (CTABS.includes(tb)) { store.ctab = tb; hit = true; }
  const fq = q.get("cap"); if (FREQS.includes(fq)) { store.freq = fq; hit = true; }
  const lt = q.get("lt"); if (lt === "ann" || lt === "diff") { store.lt = lt; hit = true; }
  if (!hit) return;
  if (vals) store.v = Object.assign({}, V);
  try { history.replaceState(null, "", location.pathname + (location.hash || "#calc")); } catch (e) {}
})();

function parseNum(str) {
  let s = String(str).replace(/[\s\u00A0\u202F'_]/g, "").replace(/[^\d.,]/g, "");
  if (lang === "en") s = s.replace(/,/g, "");
  else {
    const c = (s.match(/,/g) || []).length, d = (s.match(/\./g) || []).length;
    if (c && d) { const last = Math.max(s.lastIndexOf(","), s.lastIndexOf(".")); s = s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1); }
    else if (c > 1 || d > 1) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
  }
  if (!/\d/.test(s)) return NaN;
  return parseFloat(s);
}
const isMoney = k => FIELDS[k].k === "money";
/* Значения по умолчанию заданы в сумах. Если сайт сразу открыт в долларах, ставим их на шаг ползунка
   (1 000 000 сум → $80, а не $78,13), как при ручном переключении валюты. */
if (cur === "USD") DEFAULTED.forEach(k => { if (isMoney(k) && V[k]) V[k] = clampF(FIELDS[k], FIN.snap(V[k] / rate(), FIN.scale(k, "USD").step) * rate()); });
// внутри всегда сумы; ползунки и поля показывают единицы выбранной валюты
const toDisp = k => (isMoney(k) ? FIN.toDisplay(V[k], cur, rate()) : V[k]);
const fromDisp = (k, x) => (isMoney(k) ? FIN.fromDisplay(x, cur, rate()) : x);
const fracFor = k => FIELDS[k].int ? 0 : isMoney(k) ? (cur === "USD" ? 2 : 0) : 2;
const unitWord = k => cur === "USD" ? "$" : tr("unit_sum");
function setIn(k, force) { const el = $(k + "_in"); if (!force && document.activeElement === el) return; el.value = nf(toDisp(k), fracFor(k)); }
function setUnit(k) {
  const f = FIELDS[k], u = $(k + "_u");
  u.textContent = f.k === "money" ? unitWord(k) : f.k === "pct" ? "%" : f.k === "yr" ? yrWord(V[k]) : tr("unit_mo");
}
function paintRange(r) { const mn = +r.min, mx = +r.max, v = Math.min(Math.max(+r.value, mn), mx); r.style.setProperty("--p", (mx > mn ? (v - mn) / (mx - mn) * 100 : 0) + "%"); }
/* Шкала ползунка в единицах показа: для денег — таблица шагов из finance.js, для остального — из разметки. */
function scaleOf(k, r) {
  if (isMoney(k)) return FIN.scale(k, cur);
  if (!r.dataset.max0) r.dataset.max0 = r.max;
  return { min: +r.min, max: +r.dataset.max0, step: +r.step || 1 };
}
/* Число больше шкалы, но в допустимых пределах: шкала расширяется, чтобы следующее движение ползунка не сбросило введённое значение. */
function fitRange(r, sc, d) { r.min = sc.min; r.step = sc.step; r.max = Math.max(sc.max, Math.ceil(d / sc.step) * sc.step); r.value = d; paintRange(r); }
function setRange(k) { const r = $(k); fitRange(r, scaleOf(k, r), toDisp(k)); }
function refreshFields() { Object.keys(FIELDS).forEach(k => { setIn(k); setUnit(k); setRange(k); }); }
/* Шаг стрелок ↑/↓ в поле: тот же, что у ползунка ($10, $50, $100 …); значение встаёт на сетку шага. */
function stepField(k, dir) {
  const st = scaleOf(k, $(k)).step;
  const nd = isMoney(k) ? FIN.snap(toDisp(k) + dir * st, st) : toDisp(k) + dir * st;
  V[k] = clampF(FIELDS[k], fromDisp(k, Math.max(0, nd)));
}

const GROUPS = { s: [calc1], m: [calc1], y: [calc1], r: [calc1], inf: [calc1], inc: [calc2, calcGoal, calcLoan], ess: [calc2], pct: [calc2],
  gT: [calcGoal], gN: [calcGoal], gS: [calcGoal], gR: [calcGoal], gF: [calcGoal],
  lS: [calcLoan], lR: [calcLoan], lN: [calcLoan], lF: [calcLoan], lM: [calcLoan], lX: [calcLoan] };
const pending = new Set(); let pendRaf = 0;
function changed(k) {
  GROUPS[k].forEach(f => pending.add(f));
  if (k.charAt(0) === "g") unlock("goal");
  store.v = Object.assign({}, V); save();
  if (!pendRaf) pendRaf = requestAnimationFrame(() => { pendRaf = 0; pending.forEach(f => f()); pending.clear(); });
}
function bindFields() {
  Object.keys(FIELDS).forEach(k => {
    const f = FIELDS[k], r = $(k), inp = $(k + "_in"), box = inp.parentNode;
    r.addEventListener("input", () => { V[k] = clampF(f, fromDisp(k, +r.value)); paintRange(r); setIn(k, true); setUnit(k); changed(k); });
    inp.addEventListener("input", () => {
      const x = parseNum(inp.value);
      if (Number.isNaN(x)) { box.classList.add("bad"); return; }
      box.classList.remove("bad");
      const raw = fromDisp(k, x), nv = clampF(f, raw);
      if (nv !== raw && !box.classList.contains("lim")) { box.classList.add("lim"); setTimeout(() => box.classList.remove("lim"), 420); }
      V[k] = nv; setRange(k); setUnit(k); changed(k);
    });
    inp.addEventListener("blur", () => { box.classList.remove("bad"); setIn(k, true); });
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); inp.blur(); return; }
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault(); stepField(k, e.key === "ArrowUp" ? 1 : -1); setRange(k); setIn(k, true); setUnit(k); changed(k);
      }
    });
    box.addEventListener("click", e => { if (e.target !== inp) inp.focus(); });
  });
  /* Курс доллара — в настройках. Неверное значение подсвечивается и не сохраняется. */
  const rt = $("rate"), rtBox = rt.parentNode;
  rt.value = nf(rate());
  rt.addEventListener("input", () => {
    const d = rt.value.replace(/\D/g, "").slice(0, 6), x = +d, ok = x >= FIN.RATE_MIN && x <= FIN.RATE_MAX;
    rtBox.classList.toggle("bad", !ok); rt.setAttribute("aria-invalid", ok ? "false" : "true");
    if (ok) setRate(x);
  });
  rt.addEventListener("blur", () => { rtBox.classList.remove("bad"); rt.removeAttribute("aria-invalid"); rt.value = nf(rate()); });
  rt.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); rt.blur(); } });
}
/* Новый курс. В режиме долларов суммы в долларах остаются прежними, меняется их цена в сумах. */
function setRate(x) {
  const old = rate(); if (x === old) return;
  if (cur === "USD") Object.keys(FIELDS).forEach(k => { if (isMoney(k)) V[k] = clampF(FIELDS[k], V[k] / old * x); });
  store.rate = String(x); store.vz = {}; store.v = Object.assign({}, V); save();
  if (cur === "USD") renderMoney();
}
/* Смена валюты. В долларах суммы встают на шаг ползунка; исходные суммы в сумах запоминаются,
   и при возврате в сумы без правок восстанавливаются точно — без дрейфа UZS → USD → UZS. */
function switchCur(next) {
  if (next === cur) return;
  const R = rate(), memo = {}, old = store.vz && typeof store.vz === "object" ? store.vz : {};
  Object.keys(FIELDS).forEach(k => {
    if (!isMoney(k)) return;
    if (next === "USD") {
      const nv = clampF(FIELDS[k], FIN.snap(V[k] / R, FIN.scale(k, "USD").step) * R);
      if (nv !== V[k]) memo[k] = [V[k], nv];
      V[k] = nv;
    } else {
      const m = old[k];
      if (Array.isArray(m) && Number.isFinite(m[0]) && Math.abs(m[1] - V[k]) < 1e-6) V[k] = clampF(FIELDS[k], m[0]);
    }
  });
  store.vz = memo; cur = next; store.cur = cur; store.v = Object.assign({}, V); save();
  renderAll();
}

/* ===== Калькулятор сложного процента ===== */
let lastPts = [], selIdx = -1;
function calc1() {
  const y = V.y, R = FIN.compound(V.s, V.m, y, V.r, V.inf, freq()), pts = R.points, huge = !R.finite;
  lastPts = pts;
  put("oT", R.total); put("oO", R.own); put("oI", R.interest);
  $("oTk").textContent = tr("st_total")(yrStr(y));
  const share = R.finite && R.total > 0 ? Math.max(0, Math.min(1, R.own / R.total)) : 1;
  $("oSo").style.flexGrow = share.toFixed(4); $("oSi").style.flexGrow = (1 - share).toFixed(4);
  scenariosRender();
  $("oCap").textContent = huge ? "" : freq() === "end" ? tr("cap_none") : tr("cap_gain")(fmt(R.capGain));
  $("treeLink").href = treeHref(); $("heroTree").href = treeHref();
  presetsRender();
  const rb = $("oReal");
  if (V.inf > 0 && !huge) { rb.hidden = false; rb.innerHTML = tr("inf_msg")(esc(pctStr(V.inf)), esc(yrStr(y)), esc(fmt(R.real))); }
  else rb.hidden = true;
  drawChart(pts, huge);
  renderGarden(R, 1 - share);
}

/* Ссылка на 3D-дерево с текущим расчётом: валюта, курс, срок, старт, взнос и ставка */
function treeHref() {
  const p = new URLSearchParams({ s: String(Math.round(V.s)), m: String(Math.round(V.m)), y: String(V.y), r: String(V.r), cur, rate: String(rate()) });
  return "tree.html?" + p.toString();
}

/* Переключатели-радиогруппы (капитализация, схема кредита): стрелки, Home/End, aria-checked */
function radioGroup(box, attr, get, set) {
  const btns = $$("button", box);
  const paint = () => { const v = get(); btns.forEach(b => { const on = b.dataset[attr] === v; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; }); segThumb(box); };
  btns.forEach((b, i) => {
    b.addEventListener("click", () => { set(b.dataset[attr]); paint(); });
    b.addEventListener("keydown", e => {
      const k = e.key, n = btns.length;
      const j = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % n : k === "ArrowLeft" || k === "ArrowUp" ? (i + n - 1) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); set(btns[j].dataset[attr]); paint(); btns[j].focus();
    });
  });
  paint();
  return paint;
}
const paintCap = radioGroup($("capSeg"), "f", freq, v => { store.freq = v; save(); calc1(); });
const paintLType = radioGroup($("lType"), "lt", ltype, v => { store.lt = v; save(); calcLoan(); });

/* Примеры расчёта. В долларах сумма переводится по курсу и встаёт на шаг ползунка. */
const presetVal = (k, uzs) => isMoney(k) && cur === "USD" ? FIN.snap(uzs / rate(), FIN.scale(k, "USD").step) * rate() : uzs;
const PRESETS = [
  { set: { m: 300e3 }, label: () => tr("pre_student")(fmtAxis(presetVal("m", 300e3))) },
  { set: { m: 1e6 }, label: () => tr("pre_first")(fmtAxis(presetVal("m", 1e6))) },
  { set: { y: 15 }, label: () => tr("pre_mort") }
];
function presetsRender() {
  const box = $("presets");
  if (!box.children.length) PRESETS.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.dataset.p = i;
    b.addEventListener("click", () => { Object.entries(p.set).forEach(([k, v]) => { V[k] = clampF(FIELDS[k], presetVal(k, v)); setIn(k, true); setRange(k); setUnit(k); changed(k); }); });
    box.appendChild(b);
  });
  $$("button", box).forEach(b => {
    const p = PRESETS[+b.dataset.p], on = Object.entries(p.set).every(([k, v]) => Math.abs(V[k] - presetVal(k, v)) < 1e-6);
    b.textContent = p.label(); b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

/* Плоды размещены в развилках ветвей, в координатах иллюстрации.
   Рисуем их один раз. При изменении вклада обновляется только видимость. */
const branches = [
  [1064,348], [1512,312], [1280,231], [1720,407], [1423,166], [1180,294],
  [1680,236], [955,359], [1570,188], [1814,305], [1096,221], [1344,268],
  [1619,395], [1000,304], [1781,191], [1257,422], [1464,303], [1223,196],
  [922,440], [1530,141], [1768,467], [1110,311], [1361,167], [1652,303]
];
const fruits = branches.map(([x, y], i) => {
  const fruit = document.createElementNS("http://www.w3.org/2000/svg", "use");
  fruit.setAttribute("href", "#fruit");
  const branch = document.createElementNS(fruit.namespaceURI, "g");
  branch.setAttribute("transform", `translate(${x} ${y}) rotate(${i % 2 ? 12 : -9}) scale(${0.64 + (i % 4) * .06})`);
  branch.appendChild(fruit);
  $("harvest").appendChild(branch);
  return fruit;
});
const gardenInputs = { m: $("gardenM"), y: $("gardenY") };
Object.entries(gardenInputs).forEach(([key, slider]) => {
  slider.addEventListener("input", () => {
    V[key] = clampF(FIELDS[key], fromDisp(key, +slider.value));
    setRange(key); setUnit(key); setIn(key, true);
    changed(key);
  });
});
function renderGarden(result, share) {
  const d = toDisp("m"), monthly = cur === "USD" ? "$" + nf(d, d < 100 ? 2 : 0) : nf(V.m) + " " + tr("unit_sum");
  $("monthly").textContent = monthly;
  $("duration").textContent = yrStr(V.y);
  fitRange(gardenInputs.m, FIN.scale("gm", cur), d);
  gardenInputs.y.value = V.y; paintRange(gardenInputs.y);
  gardenInputs.m.setAttribute("aria-valuetext", monthly);
  gardenInputs.y.setAttribute("aria-valuetext", yrStr(V.y));
  $("basis").textContent = tr("basis")(fmt(V.s), pctStr(V.r));
  $("hcK").textContent = tr("st_total")(yrStr(V.y));
  $("hcT").textContent = fmt(result.total);
  $("hcI").textContent = result.finite ? tr("harvest")(fmt(result.interest), nf(share * 100, 1)) : tr("c1_huge");
  const count = FIN.ripeFruits(result.finite ? share : 0, fruits.length);
  fruits.forEach((fruit, i) => fruit.classList.toggle("ripe", i < count));
  $("hcF").textContent = tr("fr_ripe")(count, fruits.length);
  if (!estPop.hidden) estFill(false);
}

/* Быстрая правка стартовой суммы и доходности прямо на первом экране — общие значения с калькулятором */
const estPop = $("estPop"), condBtn = $("conditions");
function estFill(force) {
  const s = $("es_in"), r = $("er_in");
  if (force || document.activeElement !== s) s.value = nf(toDisp("s"), fracFor("s"));
  if (force || document.activeElement !== r) r.value = nf(V.r, 2);
  $("es_u").textContent = unitWord("s");
}
function estOpen(open) {
  if (estPop.hidden === !open) return;
  estPop.hidden = !open; condBtn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) { estFill(true); const i = $("es_in"); i.focus(); i.select(); }
}
[["es_in", "s"], ["er_in", "r"]].forEach(([id, k]) => {
  const inp = $(id), box = inp.parentNode;
  const apply = () => { setIn(k, true); setRange(k); setUnit(k); changed(k); };
  inp.addEventListener("input", () => {
    const x = parseNum(inp.value);
    if (Number.isNaN(x)) { box.classList.add("bad"); return; }
    box.classList.remove("bad"); V[k] = clampF(FIELDS[k], fromDisp(k, x)); apply();
  });
  inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); estOpen(false); condBtn.focus(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); stepField(k, e.key === "ArrowUp" ? 1 : -1); apply(); estFill(true); }
  });
  inp.addEventListener("blur", () => { box.classList.remove("bad"); estFill(true); });
});
condBtn.addEventListener("click", () => estOpen(estPop.hidden));
$("estDone").addEventListener("click", () => { estOpen(false); condBtn.focus(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !estPop.hidden) { estOpen(false); condBtn.focus(); } });
document.addEventListener("click", e => { if (!estPop.hidden && !estPop.contains(e.target) && !condBtn.contains(e.target)) estOpen(false); });
function openEstimate() {
  menu(false);
  setCTab("comp");
  userScrolled = true;
  goTo("calc", true);
  $("ctComp").focus({preventScroll: true});
}
$("explore").addEventListener("click", openEstimate);
/* График «Влияние времени»: вложения (снизу), доход от процентов (сверху), пунктир — с учётом инфляции */
let chartGeo = null;
function drawChart(pts, huge) {
  const svg = $("chart");
  if (huge) { svg.innerHTML = ""; chartGeo = null; $("chartTip").textContent = tr("c1_huge"); $("chartTip").style.transform = ""; $("chartTip").classList.add("on", "static"); return; }
  $("chartTip").classList.remove("static");
  const cw = Math.round(svg.getBoundingClientRect().width) || 640, W = Math.max(280, Math.min(820, cw)), H = W < 480 ? 220 : 270;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const px = W < 480 ? 50 : 60, pr = 12, pb = 28, pt = 14, n = pts.length, ch = H - pb - pt, cwid = W - px - pr;
  const inf = V.inf / 100, all = [{ year: 0, own: V.s, tot: V.s }].concat(pts);
  const max = Math.max(all[all.length - 1].tot, all[all.length - 1].own, 1);
  const X = i => px + cwid * i / n, Y = v => pt + ch * (1 - Math.max(0, v) / max);
  // Как на дереве и в полосках выше: вложения — сплошная заливка, проценты — штриховка гравюры
  let g = `<defs><pattern id="cgAm" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><line x1="0" y1="0" x2="0" y2="5" style="stroke:var(--am);stroke-width:1.1"/></pattern></defs>`;
  for (let k = 0; k <= 3; k++) { const yy = pt + ch * (1 - k / 3); g += `<line class="grid-l" x1="${px}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${px - 8}" y="${yy + 4}" text-anchor="end">${esc(fmtAxis(max * k / 3))}</text>`; }
  const line = key => all.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[key]).toFixed(1)}`).join("");
  const tot = line("tot"), own = line("own"), base = `L${X(n).toFixed(1)} ${Y(0).toFixed(1)}L${X(0).toFixed(1)} ${Y(0).toFixed(1)}Z`;
  const ownBack = all.slice().reverse().map((p, j) => `L${X(n - j).toFixed(1)} ${Y(p.own).toFixed(1)}`).join("");
  g += `<path class="ar ar-i" d="${tot}${ownBack}Z" fill="url(#cgAm)"/><path class="ar ar-o" d="${own}${base}" style="fill:var(--em);fill-opacity:.2"/>`;
  g += `<path class="ln ln-i" d="${tot}"/><path class="ln ln-o" d="${own}"/>`;
  if (inf > 0) g += `<path class="ln ln-r" d="${all.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p.tot / Math.pow(1 + inf, p.year)).toFixed(1)}`).join("")}"/>`;
  const every = n <= (W < 480 ? 8 : 12) ? 1 : n <= 40 ? 5 : 10;
  for (let i = 0; i <= n; i++) if (i === 0 || i === n || i % every === 0) g += `<text x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : i === n ? "end" : "middle"}">${i}</text>`;
  g += `<g class="cross" id="cross"><line id="crossL" y1="${pt}" y2="${H - pb}"/><circle id="crossD" r="5.5"/></g><rect class="hit" x="${px}" y="${pt}" width="${cwid}" height="${ch}" fill="transparent"/>`;
  svg.innerHTML = g;
  $$(".lg-real-w").forEach(e => { e.hidden = !(inf > 0); });
  chartGeo = { X, Y, W, n, px, cwid };
  if (selIdx >= n) selIdx = -1;
  markBar(selIdx);
}
function markBar(i) {
  const tip = $("chartTip"), svg = $("chart"), k = i >= 0 ? i : lastPts.length - 1, p = lastPts[k];
  if (!chartGeo || !p) return;
  const x = chartGeo.X(k + 1), y = chartGeo.Y(p.tot), cr = $("cross");
  $("crossL").setAttribute("x1", x); $("crossL").setAttribute("x2", x);
  $("crossD").setAttribute("cx", x); $("crossD").setAttribute("cy", y);
  cr.classList.toggle("on", i >= 0 || svg.matches(":hover"));
  const inf = V.inf / 100;
  tip.innerHTML = `<span class="k">${esc(yrStr(k + 1))}</span><b>${esc(fmt(p.tot))}</b><span>${esc(tr("tip_own")(fmt(p.own)))}</span>${inf > 0 ? `<span>${esc(tr("tip_real")(fmt(p.tot / Math.pow(1 + inf, k + 1))))}</span>` : ""}`;
  const bw = svg.getBoundingClientRect().width || chartGeo.W, sx = bw / chartGeo.W;
  const left = Math.max(4, Math.min(bw - 170, x * sx + 14 - (x > chartGeo.W * .62 ? 190 : 0)));
  tip.style.transform = `translate(${left.toFixed(0)}px, ${Math.max(0, y * sx - 70).toFixed(0)}px)`;
  tip.classList.toggle("on", cr.classList.contains("on"));
}
(function bindChart() {
  const svg = $("chart");
  const idxAt = e => { if (!chartGeo) return -1; const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * chartGeo.W / r.width; return Math.max(0, Math.min(chartGeo.n - 1, Math.round((x - chartGeo.px) / chartGeo.cwid * chartGeo.n) - 1)); };
  svg.addEventListener("pointermove", e => { if (selIdx < 0) { const i = idxAt(e); $("cross").classList.add("on"); markBar(i); $("cross").classList.add("on"); $("chartTip").classList.add("on"); } });
  svg.addEventListener("pointerleave", () => { $("cross").classList.toggle("on", selIdx >= 0); markBar(selIdx); });
  svg.addEventListener("click", e => { const i = idxAt(e); selIdx = selIdx === i ? -1 : i; markBar(selIdx >= 0 ? selIdx : i); });
  svg.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault(); const n = lastPts.length; let i = selIdx < 0 ? n - 1 : selIdx;
    i = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.min(n - 1, Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1)));
    selIdx = i; markBar(i);
  });
  svg.addEventListener("blur", () => { if (selIdx >= 0) { selIdx = -1; markBar(-1); } });
})();
/* Сравнение сценариев: ставка ниже на 6 п. п. и старт на 3 года позже — те же формулы finance.js */
function scenariosRender() {
  const box = $("scn"), S = FIN.scenarios(V.s, V.m, V.y, V.r, freq()), b = S.base;
  if (!b.finite) { box.innerHTML = ""; return; }
  const rows = [];
  if (V.r > 0) rows.push({ n: tr("scn_low")(pctStr(S.low.rate)), v: S.low.total, d: tr("scn_lr")(fmt(b.total - S.low.total)) });
  rows.push({ n: tr("scn_you") + " · " + pctStr(V.r) + "%", v: b.total, d: tr("scn_int")(fmt(b.interest)), on: true });
  if (S.late) rows.push({ n: tr("scn_late")(yrStr(S.late.delay)), v: S.late.total, d: tr("scn_ld")(fmt(b.total - S.late.total)) });
  const max = Math.max(...rows.map(r => r.v), 1);
  box.innerHTML = rows.map(r => `<div class="scn-i${r.on ? " on" : ""}">${r.on ? `<span class="tag">${esc(tr("scn_tag"))}</span>` : ""}<span class="k">${esc(r.n)}</span><b>${esc(fmt(r.v))}</b><span class="d">${esc(r.d)}</span><span class="scn-bar"><i style="width:${(r.v / max * 100).toFixed(1)}%"></i></span></div>`).join("");
}
function growChart() { const c = $("chart"); if (RM) return; c.classList.add("grow"); setTimeout(() => c.classList.remove("grow"), 1600); }

/* ===== Бюджет ===== */
function calc2() {
  const B = FIN.budget(V.inc, V.ess, V.pct), inc = B.income, ess = B.essentials, goal = B.goal, free = B.free;
  // при дефиците показываем отрицательное «Свободное», а не 0 — чтобы не скрывать проблему
  put("bE", ess); put("bG", goal); put("bF", free);
  $("bF").classList.toggle("neg", free < 0);
  const sh = x => inc > 0 ? Math.max(0, Math.min(100, x / inc * 100)) + "%" : "0%";
  $("a1").style.width = sh(ess); $("a2").style.width = sh(Math.min(goal, Math.max(inc - ess, 0))); $("a3").style.width = sh(Math.max(free, 0));
  [[3, B.cushion3], [6, B.cushion6]].forEach(([k, c]) => { put("c" + k, c.target); $("t" + k).textContent = c.months != null ? tr("save_in")(c.months) : tr("save_need"); });
  const n = $("bn"), cls = inc <= 0 ? "" : free < 0 ? "warn" : ess / inc > .6 ? "" : free / inc < .15 ? "" : "ok";
  const txt = inc <= 0 ? tr("b_noinc") : free < 0 ? tr("b_warn") : ess / inc > .6 ? tr("b_high") : free / inc < .15 ? tr("b_low_free") : tr("b_good");
  setNote(n, txt, cls, false);
}
function setNote(el, content, cls, html) {
  const key = cls + "|" + content;
  if (el._k === key) return;
  const restart = el._k !== undefined && el._k.split("|")[0] !== cls;
  el._k = key; el.className = "note" + (cls ? " " + cls : "");
  if (html) el.innerHTML = content; else el.textContent = content;
  if (restart && !RM) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
}

/* ===== Цель ===== */
function calcGoal() {
  const G = FIN.goal(V.gT, V.gN, V.gS, V.gR, V.gF), n = V.gN, T = G.target, pmt = G.pmt;
  put("gP", pmt); put("gO", G.own); put("gI", G.interest);
  const infOn = V.gF > 0 && G.status !== "empty";
  $("gTrRow").hidden = !infOn; if (infOn) put("gTr", T);
  if (G.status === "empty") setNote($("gNote"), tr("goal_empty"), "", false);
  else if (G.status === "done") setNote($("gNote"), tr("goal_done"), "ok", false);
  else {
    let t = tr("goal_msg")(esc(fmt(pmt)), esc(moStr(n)), esc(fmt(T)));
    if (infOn) t += esc(tr("goal_inf")(fmt(G.today), fmt(T), moStr(n)));
    if (V.inc > 0) t += tr("goal_share")(esc(pctStr(pmt / V.inc * 100)));
    setNote($("gNote"), t, pmt / Math.max(V.inc, 1) > .5 && V.inc > 0 ? "warn" : "", true);
  }
}

/* ===== Кредит ===== */
const loanOpt = (type, extra) => ({ type, feeOnce: V.lF, feeMonthly: V.lM, extra });
let lastLoan = null;
function calcLoan() {
  const S = V.lS, t = ltype(), L = FIN.loan(S, V.lR, V.lN, loanOpt(t, V.lX)), alt = FIN.loan(S, V.lR, V.lN, loanOpt(t === "diff" ? "ann" : "diff", 0));
  lastLoan = L;
  put("lP", L.first); put("lO", L.over); put("lT", L.total);
  const pr = $("lPr");
  pr.hidden = !(t === "diff" && S > 0); if (!pr.hidden) pr.textContent = tr("l_range")(fmt(L.last), fmt(L.first));
  $("lApr").textContent = L.apr === null ? tr("l_apr_na") : tr("l_apr_v")(pctStr(L.apr));
  // тело кредита — сплошной заливкой, проценты и комиссии — штриховкой
  const tot = S + L.over, bs = tot > 0 ? S / tot : 1;
  $("lSb").style.flexGrow = bs.toFixed(4); $("lSi").style.flexGrow = (1 - bs).toFixed(4);
  $("lSbv").textContent = fmt(S); $("lSiv").textContent = fmt(L.over);
  const d = Math.abs(alt.over - L.over);
  $("lCmp").textContent = S > 0 && d > 0.5 ? tr(t === "ann" ? "l_cmp_ann" : "l_cmp_diff")(fmt(alt.over), fmt(d)) : "";
  $("lEarly").textContent = L.early ? tr("l_early_out")(moStr(L.early.monthsSaved), fmt(L.early.interestSaved)) : tr("l_early_none");
  const bar = $("lBar"), A = L.first + L.feeMonthly;
  if (V.inc > 0 && S > 0) {
    const D = FIN.debtLoad(A, V.inc), p = D.pct, lvl = D.level === "ok" ? "" : D.level;
    bar.style.width = Math.min(100, p / 50 * 100) + "%"; bar.className = lvl;
    let tx = tr("loan_load")(esc(pctStr(p))) + (lvl === "" ? tr("loan_ok") : lvl === "mid" ? tr("loan_mid") : tr("loan_bad"));
    if (V.lR === 0) tx += tr("loan_zero");
    setNote($("lNote"), tx, lvl === "bad" ? "warn" : lvl === "" ? "ok" : "", true);
  } else {
    bar.style.width = "0%"; bar.className = "";
    setNote($("lNote"), tr("loan_noinc"), "", false);
  }
}
/* «+10% к платежу»: досрочный взнос на шаге ползунка */
$("lX10").addEventListener("click", () => {
  if (!lastLoan) return;
  const st = FIN.scale("lX", cur).step, x = Math.max(st, FIN.snap(FIN.toDisplay(lastLoan.first * .1, cur, rate()), st));
  V.lX = clampF(FIELDS.lX, fromDisp("lX", x)); setIn("lX", true); setRange("lX"); setUnit("lX"); changed("lX");
});
$("lLesson").addEventListener("click", () => openLessonAt(7));

/* Вкладки калькуляторов: выбранная запоминается, открывается по ссылке ?tab=…#calc */
const CT = { comp: "cpComp", bud: "budgetCard", goal: "goalCard", loan: "loanCard" };
function setCTab(t, focus) {
  if (t === "gl") t = store.tab === "loan" ? "loan" : "goal";   // старое сохранение: общая вкладка «Цель и кредит»
  if (!CT[t]) t = "comp";
  Object.keys(CT).forEach(k => { $(CT[k]).hidden = k !== t; });
  $$("#calcTabs button").forEach(b => { const on = b.dataset.ct === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  store.ctab = t; save();
  segThumb($("calcTabs"));
  if (t === "comp") { calc1(); growChart(); paintCap(); } else if (t === "loan") paintLType();
}
$$("#calcTabs button").forEach((b, i, all) => {
  b.addEventListener("click", () => setCTab(b.dataset.ct));
  b.addEventListener("keydown", e => {
    const k = e.key, n = all.length;
    const j = k === "ArrowRight" ? (i + 1) % n : k === "ArrowLeft" ? (i + n - 1) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault(); setCTab(all[j].dataset.ct, true);
  });
});

/* ===== Уроки ===== */
const LESSONS = {
ru: [
{ t: "Первая зарплата и бюджет без стресса", tag: "Бюджет", min: 6,
  intro: "С первой зарплатой легко ошибиться: можно потратить всё за две недели или начать жёстко экономить и быстро устать. Лучший вариант — простое правило распределения.",
  ex: "Дилноза, 22 года, младший аналитик, получает на руки [[6000000]]. Она делит доход по правилу «50/20/30»: [[3000000]] — на обязательное (аренда комнаты, еда, проезд), [[1200000]] — на подушку и цели, [[1800000]] — на жизнь без чувства вины. Через три месяца у неё уже есть первый запас.",
  ch: ["В день зарплаты сразу переводите долю на цели на отдельный счёт", "Запишите 5–7 обязательных платежей — только их, без мелочей", "Оставьте «карманные» деньги, за которые не нужно отчитываться", "Раз в неделю тратьте 5 минут, чтобы сверить траты с планом"] },
{ t: "Подушка безопасности: сколько нужно и где хранить", tag: "Накопления", min: 7,
  intro: "Подушка — это не инвестиция, а страховка. Она должна быть под рукой и не терять в цене слишком быстро. Её размер считают от обязательных расходов, а не от дохода.",
  ex: "Жасур, 24 года, тратит на обязательное [[3500000]] в месяц. Подушка на 3 месяца — [[10500000]], на 6 месяцев — [[21000000]]. Он хранит деньги на вкладе, который можно пополнять и снимать без потери процентов: доход чуть ниже, зато деньги доступны в тот же день.",
  ch: ["Посчитайте обязательные расходы за месяц и умножьте на 3", "Откройте отдельный счёт, не связанный с повседневной картой", "Выберите вклад или счёт, с которого деньги можно снять за 1–2 дня", "Сначала соберите подушку и только потом инвестируйте", "Если вы студент без дохода — начните с запаса на один месяц"] },
{ t: "Кредиты, рассрочки и ловушка «купи сейчас — плати потом»", tag: "Долги", min: 7,
  intro: "Рассрочка «без переплат» кажется удобной, но незаметно забирает будущий доход. Главное — долговая нагрузка: какая часть дохода уходит на платежи по долгам. До 30% считается допустимым, до 15–20% — комфортным. Платёж можно посчитать на вкладке «Кредит и рассрочка».",
  ex: "Мадина, 21 год, студентка, купила смартфон за [[9000000]] в рассрочку на 12 месяцев — по [[750000]] в месяц. Потом добавила наушники и ноутбук. При доходе [[4000000]] платежи выросли до [[1900000]] в месяц — почти половина дохода. Теперь ей нечем пополнять подушку.",
  ch: ["Складывайте все ежемесячные платежи, а не только крупные", "Следите, чтобы платежи по долгам были не больше 30% дохода", "Смотрите на итоговую стоимость и штрафы за просрочку", "Спросите себя: купил(а) бы я это, если бы платил(а) всю сумму сразу?", "Не берите новую рассрочку, пока не закрыли прошлую"] },
{ t: "Инвестиции и инфляция простыми словами", tag: "Инвестиции", min: 8,
  intro: "Инфляция — это рост цен: со временем на те же деньги можно купить меньше. Если сбережения просто лежат, они тихо теряют ценность. Инвестиции помогают с этим бороться, но доход по ним не гарантирован — всегда есть риск.",
  ex: "Камола откладывает [[1000000]] в месяц. Если цены растут на 8% в год, а деньги лежат без дохода, через 5 лет на них можно купить заметно меньше. Поэтому она делит деньги: подушка лежит на вкладе, а долгосрочные накопления — в разных инструментах, а не в одной «модной» идее.",
  ch: ["Сначала подушка, потом инвестиции", "Не вкладывайте деньги, которые понадобятся в ближайшие 2–3 года", "Распределяйте деньги между разными активами, а не вкладывайте всё в один", "Не верьте обещаниям вроде «гарантированно +50% в месяц»", "Регулярно вкладывать понемногу лучше, чем пытаться угадать удачный момент"] },
{ t: "Психология трат: импульсивные покупки и соцсети", tag: "Привычки", min: 6,
  intro: "Импульсивные покупки — это не слабый характер, а результат продуманных уловок: скидки с таймером, «осталось 2 штуки», красивые блогеры. Проще убрать то, что подталкивает к покупке, чем бороться с собой.",
  ex: "Тимур, 25 лет, заметил, что тратит [[1500000]] в месяц на доставку еды и маркетплейсы — обычно после вечернего листания ленты. Он удалил приложения с телефона и ввёл правило 48 часов: товар двое суток лежит в корзине. За это время две трети желаний просто прошли.",
  ch: ["Отпишитесь от рассылок и блогеров, после которых хочется что-то купить", "Введите паузу: 48 часов перед покупкой дороже выбранной суммы", "Удалите сохранённые карты из маркетплейсов", "Выделите небольшой бюджет на приятные мелочи — тогда срывов меньше", "Разбирайте покупки спокойно, не ругая себя"] },
{ t: "Первая работа и зарплата «на руки»", tag: "Работа", min: 6,
  intro: "В объявлениях о работе часто пишут сумму до вычета налога. Работодатель удерживает из неё налог на доходы — сейчас в Узбекистане это 12%, — и на карту приходит меньше. Официальное оформление по договору важно: от него зависят будущая пенсия, оплата больничных и одобрение кредита.",
  ex: "Азиз, 21 год, получил предложение: [[7000000]] в месяц. Он уточнил, что это сумма до налога. 12% от неё — это [[840000]], значит, на руки он будет получать [[6160000]]. Бюджет он сразу строит от этой суммы, а не от цифры из объявления.",
  ch: ["Уточняйте, какая сумма в предложении: до налога или «на руки»", "Работайте по трудовому договору и читайте его до подписи", "Проверьте испытательный срок, даты выплат и условия отпуска", "Никому не передавайте данные зарплатной карты и коды из SMS", "Стройте бюджет от суммы «на руки», а не от суммы в объявлении"] },
{ t: "Мошенники: как не потерять деньги", tag: "Безопасность", min: 7,
  intro: "Мошенники давят на эмоции: торопят, пугают или обещают лёгкие деньги. Чаще всего они просят код из SMS, обещают «гарантированный доход» в Telegram, пишут о выигрыше или предлагают «подработку» — принимать чужие переводы на свою карту. Последнее не подработка, а участие в преступлении.",
  ex: "Сардору, 19 лет, написали в Telegram: «Я сотрудник банка. С вашей карты пытаются списать деньги — продиктуйте код из SMS, чтобы отменить операцию». Он не стал отвечать, сам позвонил в банк по номеру с обратной стороны карты и узнал, что никаких списаний не было. Код из SMS — это ключ от его денег.",
  ch: ["Никому не сообщайте коды из SMS, PIN и CVV — даже «сотруднику банка»", "Перезванивайте в банк сами — по номеру с карты или из приложения", "Не переходите по ссылкам о «выигрышах» и «компенсациях»", "Не принимайте чужие переводы на свою карту за вознаграждение", "Включите в банковском приложении вход по коду и уведомления о каждой операции"] },
{ t: "Как читать условия вклада и рассрочки", tag: "Договоры", min: 7,
  intro: "В рекламе пишут самую привлекательную цифру, а главное прячется в условиях. У вклада смотрите ставку, капитализацию и что будет при досрочном снятии. У рассрочки и кредита — сумму всех платежей, комиссии и штрафы; сравнивайте предложения по эффективной ставке. Работайте только с банками и компаниями, у которых есть лицензия Центрального банка.",
  ex: "Нигора, 23 года, выбирала между двумя вкладами. В первом ставка выше, но при досрочном снятии проценты пересчитываются почти до нуля. Во втором ставка чуть ниже, зато капитализация каждый месяц и часть денег можно снять. Для подушки она выбрала второй. А в рассрочке на телефон за [[6000000]] она сложила все платежи и получила [[6900000]]: «без переплаты» оказалось наценкой в цене.",
  ch: ["Сравнивайте сумму всех платежей, а не размер одного платежа", "Ищите в договоре комиссии, страховки и штрафы за просрочку", "Проверьте, что будет с процентами при досрочном снятии вклада", "Убедитесь, что у банка или компании есть лицензия Центрального банка", "Берите копию договора и не подписывайте то, что не понимаете"] }
],
en: [
{ t: "First Paycheck & Stress-Free Budgeting", tag: "Budget", min: 6,
  intro: "It's easy to slip with your first paycheck: you can spend it all in two weeks, or start saving so hard that you burn out. The best option is a simple split rule.",
  ex: "Dilnoza, 22, a junior analyst, takes home [[6000000]]. She splits it 50/20/30: [[3000000]] for essentials (room rent, food, transport), [[1200000]] for her cushion and goals, and [[1800000]] for guilt-free living. Three months later she already has her first reserve.",
  ch: ["On payday, move your goals share to a separate account right away", "List 5–7 essential bills — only those, skip small things", "Keep some pocket money you don't have to track", "Once a week, spend 5 minutes comparing spending with your plan"] },
{ t: "Emergency Fund: How Much and Where to Keep It", tag: "Savings", min: 7,
  intro: "An emergency fund is insurance, not an investment. It should be easy to reach and not lose value too fast. Its size is based on essential costs, not on income.",
  ex: "Jasur, 24, spends [[3500000]] a month on essentials. A 3-month cushion is [[10500000]], a 6-month one is [[21000000]]. He keeps it in a deposit he can top up and withdraw from without losing interest: a slightly lower return, but the money is available the same day.",
  ch: ["Add up a month of essential costs and multiply by 3", "Open a separate account not linked to your everyday card", "Choose a deposit or account you can withdraw from in 1–2 days", "Build the cushion first, then invest", "If you're a student without income, start with one month of costs"] },
{ t: "Loans, Installments & the “Buy Now, Pay Later” Trap", tag: "Debt", min: 7,
  intro: "A “0% interest” installment plan feels easy, but it quietly takes away future income. What matters is your debt load — the share of income that goes to debt payments. Up to 30% is acceptable, up to 15–20% is comfortable. You can work out the payment on the Loans & Installments tab.",
  ex: "Madina, 21, a student, bought a phone for [[9000000]] on a 12-month plan — [[750000]] a month. Then she added headphones and a laptop. On a [[4000000]] income, her payments grew to [[1900000]] a month — almost half. Now she has nothing left for her cushion.",
  ch: ["Add up all monthly payments, not just the big ones", "Keep debt payments at no more than 30% of your income", "Check the total price and late-payment fees", "Ask yourself: would I buy this if I had to pay the full price now?", "Don't take a new installment plan until the last one is paid off"] },
{ t: "Investing & Inflation in Plain Words", tag: "Investing", min: 8,
  intro: "Inflation means rising prices: over time the same money buys less. Savings that just sit there slowly lose value. Investing helps fight this, but returns are not guaranteed — there is always risk.",
  ex: "Kamola saves [[1000000]] a month. If prices rise 8% a year and her money earns nothing, after 5 years it buys noticeably less. So she splits it: her cushion stays in a deposit, and long-term savings go into different assets, not one “trendy” idea.",
  ch: ["Cushion first, investing second", "Don't invest money you'll need in the next 2–3 years", "Spread your money across different assets instead of putting it all in one", "Don't trust promises like “guaranteed +50% a month”", "Investing small amounts regularly beats trying to guess the perfect moment"] },
{ t: "Spending Psychology: Impulse Buys & Social Media", tag: "Habits", min: 6,
  intro: "Impulse buying isn't a weak character — it's the result of clever tricks: countdown timers, “only 2 left”, attractive influencers. It's easier to remove what pushes you to buy than to fight yourself.",
  ex: "Timur, 25, noticed he spent [[1500000]] a month on food delivery and online shops — usually after scrolling his feed at night. He deleted the apps and set a 48-hour rule: an item stays in the cart for two days. In that time, two thirds of his urges simply passed.",
  ch: ["Unsubscribe from emails and influencers that make you want to buy", "Pause for 48 hours before any purchase above a set amount", "Remove saved cards from online shops", "Set a small budget for little treats — you'll slip less often", "Review your purchases calmly, without blaming yourself"] },
{ t: "First Job & Take-Home Pay", tag: "Work", min: 6,
  intro: "Job ads often show the salary before tax. Your employer withholds income tax from it — currently 12% in Uzbekistan — so less arrives on your card. Being officially employed under a contract matters: your future pension, paid sick leave and loan approvals depend on it.",
  ex: "Aziz, 21, got an offer of [[7000000]] a month. He checked that this was before tax. 12% of it is [[840000]], so he'll take home [[6160000]]. He builds his budget on that amount, not on the number in the ad.",
  ch: ["Ask whether the offer is before tax or take-home", "Work under an employment contract and read it before signing", "Check the probation period, pay dates and holiday terms", "Never share your salary card details or SMS codes", "Base your budget on take-home pay, not on the number in the ad"] },
{ t: "Scams: How Not to Lose Your Money", tag: "Safety", min: 7,
  intro: "Scammers play on emotions: they rush you, scare you or promise easy money. Most often they ask for an SMS code, promise “guaranteed income” on Telegram, say you've won a prize or offer a “side job” receiving other people's transfers on your card. That last one isn't a job — it's taking part in a crime.",
  ex: "Sardor, 19, got a Telegram message: “I'm from the bank. Someone is trying to take money from your card — tell me the SMS code to cancel it.” He didn't reply, called the bank himself using the number on the back of his card and found out nothing had happened. The SMS code is the key to his money.",
  ch: ["Never share SMS codes, your PIN or CVV — not even with a “bank employee”", "Call the bank back yourself, using the number on your card or in the app", "Don't open links about “prizes” or “compensation”", "Don't accept other people's transfers on your card for a fee", "Turn on a login code and alerts for every transaction in your banking app"] },
{ t: "How to Read Deposit & Installment Terms", tag: "Contracts", min: 7,
  intro: "Ads show the most attractive number; the important part is in the terms. For a deposit, check the rate, how interest is capitalized and what happens if you withdraw early. For an installment plan or loan, check the total of all payments, fees and penalties, and compare offers by the effective rate. Only deal with banks and companies licensed by the Central Bank.",
  ex: "Nigora, 23, was choosing between two deposits. The first had a higher rate, but early withdrawal cut the interest almost to zero. The second paid a bit less but capitalized monthly and allowed partial withdrawals. For her cushion she chose the second. And for a phone costing [[6000000]] on installments, she added up all the payments and got [[6900000]]: “0% interest” turned out to be a markup built into the price.",
  ch: ["Compare the total of all payments, not the size of one payment", "Look for fees, insurance and late-payment penalties in the contract", "Check what happens to interest if you close a deposit early", "Make sure the bank or company has a Central Bank license", "Keep a copy of the contract and don't sign what you don't understand"] }
],
uz: [
{ t: "Birinchi maosh va stresssiz byudjet", tag: "Byudjet", min: 6,
  intro: "Birinchi maosh bilan xato qilish oson: hammasini ikki haftada sarflab qo‘yish yoki qattiq tejab, tez charchab qolish mumkin. Eng yaxshi yo‘l — pulni taqsimlashning oddiy qoidasi.",
  ex: "22 yoshli kichik tahlilchi Dilnoza qo‘liga [[6000000]] oladi. U daromadni «50/20/30» qoidasi bo‘yicha bo‘ladi: [[3000000]] — majburiy xarajatlarga (xona ijarasi, ovqat, yo‘l), [[1200000]] — yostiqcha va maqsadlarga, [[1800000]] — o‘zini ayblamasdan yashashga. Uch oydan keyin unda ilk zaxira paydo bo‘ldi.",
  ch: ["Maosh tushgan kuni maqsadlar ulushini darhol alohida hisobga o‘tkazing", "Faqat 5–7 ta majburiy to‘lovni yozing — mayda xarajatlarsiz", "Hisobot berish shart bo‘lmagan «cho‘ntak puli» qoldiring", "Haftada bir marta 5 daqiqa ajratib, xarajatlarni reja bilan solishtiring"] },
{ t: "Xavfsizlik yostiqchasi: qancha kerak va qayerda saqlash", tag: "Jamg‘arma", min: 7,
  intro: "Yostiqcha — investitsiya emas, sug‘urta. U doim qo‘l ostida bo‘lishi va tez qadrsizlanmasligi kerak. Uning miqdori daromaddan emas, majburiy xarajatlardan hisoblanadi.",
  ex: "24 yoshli Jasur har oy majburiy xarajatlarga [[3500000]] sarflaydi. 3 oylik yostiqcha — [[10500000]], 6 oylik — [[21000000]]. U pulni foizini yo‘qotmasdan to‘ldirish va yechib olish mumkin bo‘lgan omonatda saqlaydi: daromadi biroz past, lekin pul o‘sha kuniyoq qo‘lida bo‘ladi.",
  ch: ["Bir oylik majburiy xarajatlarni hisoblang va 3 ga ko‘paytiring", "Kundalik kartaga bog‘lanmagan alohida hisob oching", "Pulni 1–2 kunda yechib olish mumkin bo‘lgan omonat yoki hisobni tanlang", "Avval yostiqchani yig‘ing, keyin investitsiya qiling", "Daromadsiz talaba bo‘lsangiz — bir oylik zaxiradan boshlang"] },
{ t: "Kreditlar, muddatli to‘lovlar va «hozir ol — keyin to‘la» tuzog‘i", tag: "Qarzlar", min: 7,
  intro: "«Ortiqcha to‘lovsiz» muddatli to‘lov qulay ko‘rinadi, lekin kelajakdagi daromadni sezdirmay olib qo‘yadi. Eng muhimi — qarz yuki: daromadning qancha qismi qarz to‘lovlariga ketishi. 30% gacha — maqbul, 15–20% gacha — qulay. To‘lovni «Kredit va muddatli to‘lov» bo‘limida hisoblash mumkin.",
  ex: "21 yoshli talaba Madina narxi [[9000000]] bo‘lgan smartfonni 12 oyga muddatli to‘lovga oldi — oyiga [[750000]] dan. Keyin quloqchin va noutbuk ham qo‘shildi. [[4000000]] daromadda oylik to‘lovlar [[1900000]] ga yetdi — deyarli yarmi. Endi yostiqchaga pul qolmayapti.",
  ch: ["Faqat kattalarini emas, barcha oylik to‘lovlarni qo‘shib hisoblang", "Qarz to‘lovlari daromadning 30% idan oshmasin", "Yakuniy narx va kechiktirish jarimalarini tekshiring", "O‘zingizdan so‘rang: butun summani hozir to‘lashim kerak bo‘lsa, buni olarmidim?", "Avvalgisini yopmaguncha yangi muddatli to‘lov olmang"] },
{ t: "Investitsiya va inflyatsiya oddiy tilda", tag: "Investitsiya", min: 8,
  intro: "Inflyatsiya — narxlarning o‘sishi: vaqt o‘tib, o‘sha pulga kamroq narsa olish mumkin bo‘ladi. Jamg‘arma shunchaki yotsa, asta-sekin qadrsizlanadi. Investitsiya bunga qarshi yordam beradi, lekin daromad kafolatlanmagan — doim xavf bor.",
  ex: "Kamola har oy [[1000000]] jamg‘aradi. Agar narxlar yiliga 8% oshsa-yu, pul daromadsiz yotsa, 5 yildan keyin unga ancha kam narsa olish mumkin bo‘ladi. Shuning uchun u pulni bo‘ladi: yostiqcha omonatda, uzoq muddatli jamg‘arma esa bitta «moda» g‘oyada emas, turli vositalarda.",
  ch: ["Avval yostiqcha, keyin investitsiya", "Yaqin 2–3 yilda kerak bo‘ladigan pulni investitsiya qilmang", "Hamma pulni bitta aktivga emas, turli aktivlarga taqsimlang", "«Oyiga kafolatlangan +50%» kabi va’dalarga ishonmang", "Muntazam ravishda oz-ozdan qo‘yish qulay paytni topishga urinishdan yaxshiroq"] },
{ t: "Xarajatlar psixologiyasi: o‘ylamay qilingan xaridlar va ijtimoiy tarmoqlar", tag: "Odatlar", min: 6,
  intro: "O‘ylamay qilingan xaridlar — zaif iroda emas, puxta o‘ylangan hiylalar natijasi: taymerli chegirmalar, «2 dona qoldi», chiroyli blogerlar. O‘zingiz bilan kurashgandan ko‘ra, xaridga undaydigan narsalarni olib tashlash osonroq.",
  ex: "25 yoshli Temur kechqurun lentani varaqlagandan keyin ovqat yetkazib berish va marketpleyslarga oyiga [[1500000]] sarflayotganini payqadi. U ilovalarni telefondan o‘chirdi va 48 soat qoidasini joriy qildi: tovar ikki kun savatda turadi. Shu vaqt ichida istaklarning uchdan ikki qismi o‘z-o‘zidan o‘tib ketdi.",
  ch: ["Xarid qilishga undaydigan reklama va blogerlardan obunani bekor qiling", "Belgilangan summadan qimmat xarid oldidan 48 soat kuting", "Marketpleyslarda saqlangan kartalarni o‘chiring", "Yoqimli mayda xaridlar uchun kichik byudjet ajrating — shunda reja kamroq buziladi", "Xaridlarni o‘zingizni ayblamasdan, xotirjam tahlil qiling"] },
{ t: "Birinchi ish va «qo‘lga» tegadigan maosh", tag: "Ish", min: 6,
  intro: "Ish e’lonlarida ko‘pincha soliq ushlanmagan summa yoziladi. Ish beruvchi undan daromad solig‘ini ushlab qoladi — hozir O‘zbekistonda bu 12% — va kartaga kamroq pul tushadi. Shartnoma bilan rasmiy ishlash muhim: kelajakdagi pensiya, kasallik varaqasi to‘lovi va kredit berilishi shunga bog‘liq.",
  ex: "21 yoshli Azizga oyiga [[7000000]] taklif qilishdi. U bu soliqdan oldingi summa ekanini aniqladi. Uning 12% i — [[840000]], demak, qo‘liga [[6160000]] tegadi. U byudjetni e’londagi raqamdan emas, shu summadan tuzadi.",
  ch: ["Taklifdagi summa soliqdan oldinmi yoki «qo‘lga»mi — aniqlang", "Mehnat shartnomasi bilan ishlang va uni imzolashdan oldin o‘qing", "Sinov muddati, maosh kunlari va ta’til shartlarini tekshiring", "Maosh kartasi ma’lumotlari va SMS-kodlarni hech kimga bermang", "Byudjetni e’londagi summadan emas, «qo‘lga» tegadigan summadan tuzing"] },
{ t: "Firibgarlar: pulni qanday yo‘qotmaslik kerak", tag: "Xavfsizlik", min: 7,
  intro: "Firibgarlar hissiyotga ta’sir qiladi: shoshiltiradi, qo‘rqitadi yoki oson pul va’da qiladi. Ko‘pincha ular SMS-kodni so‘raydi, Telegramda «kafolatlangan daromad» va’da qiladi, yutuq haqida yozadi yoki «qo‘shimcha ish» taklif qiladi — kartangizga begona o‘tkazmalarni qabul qilish. Oxirgisi ish emas, jinoyatda ishtirok etishdir.",
  ex: "19 yoshli Sardorga Telegramda yozishdi: «Men bank xodimiman. Kartangizdan pul yechmoqchi bo‘lishyapti — operatsiyani bekor qilish uchun SMS-kodni ayting». U javob bermadi, kartaning orqasidagi raqam orqali bankka o‘zi qo‘ng‘iroq qildi va hech narsa bo‘lmaganini bildi. SMS-kod — uning puli kaliti.",
  ch: ["SMS-kod, PIN va CVV ni hech kimga aytmang — hatto «bank xodimi»ga ham", "Bankka o‘zingiz qo‘ng‘iroq qiling — kartadagi yoki ilovadagi raqam orqali", "«Yutuq» va «kompensatsiya» haqidagi havolalarga o‘tmang", "Haq evaziga kartangizga begona o‘tkazmalarni qabul qilmang", "Bank ilovasida kod bilan kirish va har bir operatsiya haqida xabarnomani yoqing"] },
{ t: "Omonat va muddatli to‘lov shartlarini qanday o‘qish kerak", tag: "Shartnomalar", min: 7,
  intro: "Reklamada eng jozibali raqam yoziladi, eng muhimi esa shartlarda. Omonatda stavka, kapitallashtirish va muddatidan oldin yechilganda nima bo‘lishini ko‘ring. Muddatli to‘lov va kreditda — barcha to‘lovlar summasi, komissiya va jarimalarni; takliflarni samarali stavka bo‘yicha solishtiring. Faqat Markaziy bank litsenziyasiga ega bank va kompaniyalar bilan ishlang.",
  ex: "23 yoshli Nigora ikki omonat orasidan tanladi. Birinchisida stavka yuqori, lekin muddatidan oldin yechilsa, foizlar deyarli nolgacha qayta hisoblanadi. Ikkinchisida stavka biroz past, lekin har oy kapitallashtiriladi va pulning bir qismini yechish mumkin. Yostiqcha uchun u ikkinchisini tanladi. Narxi [[6000000]] bo‘lgan telefon uchun muddatli to‘lovda esa u barcha to‘lovlarni qo‘shib, [[6900000]] chiqqanini ko‘rdi: «ortiqcha to‘lovsiz» narxga qo‘shilgan ustama bo‘lib chiqdi.",
  ch: ["Bitta to‘lovni emas, barcha to‘lovlar summasini solishtiring", "Shartnomadan komissiya, sug‘urta va kechiktirish jarimalarini qidiring", "Omonat muddatidan oldin yopilsa, foizlar bilan nima bo‘lishini tekshiring", "Bank yoki kompaniyada Markaziy bank litsenziyasi borligiga ishonch hosil qiling", "Shartnoma nusxasini oling va tushunmagan narsani imzolamang"] }
]
};

function chkArr(i) { return Array.isArray(store["c" + i]) ? store["c" + i] : []; }
function chkDone(i) { const a = chkArr(i); return LESSONS[lang][i].ch.filter((_, j) => a[j]).length; }
function lessons() {
  const list = LESSONS[lang];
  $("lessons").innerHTML = list.map((l, i) => {
    const done = !!store["l" + i], cD = chkDone(i), cT = l.ch.length;
    const badge = done ? `<svg class="ic"><use href="#i-check"/></svg>${esc(tr("l_done"))}` : esc(cD > 0 ? tr("l_steps")(cD, cT) : tr("l_todo"));
    return `<div class="lesson" tabindex="0" role="button" data-i="${i}">
      <span class="lesson-index">${String(i + 1).padStart(2, "0")}</span>
      <h3>${esc(l.t)}</h3>
      <span class="lesson-meta">${esc(l.tag)} · ${l.min} ${esc(tr("l_min"))}</span>
      <span class="lesson-state">${cD || done ? badge : ""}</span>
      <svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>
    </div>`;
  }).join("");
  $$("#lessons .lesson").forEach(c => { const f = () => openL(+c.dataset.i); c.addEventListener("click", f); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
  const d = list.filter((_, i) => store["l" + i]).length;
  $("pb").style.width = d / list.length * 100 + "%";
  $("pbT").textContent = tr("l_prog")(d, list.length);
  if (d >= 1) unlock("first", initing);
  if (d === list.length) unlock("all", initing);
}

/* Окно урока */
const dlg = $("dlg");
let openIdx = -1;
function showDlg() {
  const h2 = $("dbody").querySelector("h2"); if (h2) dlg.setAttribute("aria-label", h2.textContent);
  if (dlg.open) return;
  if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  root.classList.add("modal-open");
}
function closeDlg() {
  if (!dlg.open) return;
  const done = () => { dlg.classList.remove("closing"); if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); root.classList.remove("modal-open"); openIdx = -1; openGl = -1; };
  if (RM) { done(); return; }
  dlg.classList.add("closing"); setTimeout(done, 210);
}
dlg.addEventListener("cancel", e => { e.preventDefault(); if (openTermBtn) { const b = openTermBtn; closeTerm(); b.focus(); } else closeDlg(); });
dlg.addEventListener("click", e => { if (e.target === dlg) closeDlg(); });
dlg.addEventListener("close", () => { root.classList.remove("modal-open"); openIdx = -1; openGl = -1; });

function openL(i) {
  openIdx = i; openGl = -1; closeTerm();
  const l = LESSONS[lang][i], d = !!store["l" + i], chk = chkArr(i), used = new Set();
  $("dbody").innerHTML = `<button type="button" class="dl-x" id="dx" aria-label="${esc(tr("a_close"))}"><svg class="ic"><use href="#i-x"/></svg></button><div class="hint">${esc(l.tag)} · ${l.min} ${esc(tr("l_read"))}${SRC_LESSONS.includes(i) ? ` · <button type="button" class="src-link" id="srcLink">${esc(tr("src_checked"))}, ${esc(tr("src_link"))}</button>` : ""}</div><h2>${esc(l.t)}</h2><p>${money(linkTerms(l.intro, used))}</p><div class="ex"><b>${esc(tr("l_ex"))}</b> ${money(linkTerms(l.ex, used))}</div><h3 id="chkH">${esc(tr("l_chk_h")(chkDone(i), l.ch.length))}</h3><div class="checklist">${l.ch.map((c, j) => `<label class="chk-item ${chk[j] ? "done" : ""}"><input type="checkbox" data-ci="${j}" ${chk[j] ? "checked" : ""}><span>${esc(c)}</span></label>`).join("")}</div><div class="row" style="margin:20px 0 0"><button type="button" class="btn" id="ldone"><svg class="ic"><use href="#i-check"/></svg><span>${esc(d ? tr("l_btn_unmark") : tr("l_btn_mark"))}</span></button><button type="button" class="btn ghost" id="lcl">${esc(tr("l_btn_close"))}</button></div>`;
  $$("#dbody input[type=checkbox]").forEach(cb => cb.addEventListener("change", () => {
    const a = chkArr(i).slice(); a[+cb.dataset.ci] = cb.checked; store["c" + i] = a;
    cb.parentNode.classList.toggle("done", cb.checked);
    const cD = chkDone(i);
    $("chkH").textContent = tr("l_chk_h")(cD, l.ch.length);
    if (cD === l.ch.length && !store["l" + i]) { store["l" + i] = true; $("ldone").lastChild.textContent = tr("l_btn_unmark"); celebrate($("ldone")); }
    save(); lessons();
  }));
  $("ldone").addEventListener("click", () => { store["l" + i] = !store["l" + i]; save(); lessons(); $("ldone").lastChild.textContent = store["l" + i] ? tr("l_btn_unmark") : tr("l_btn_mark"); if (store["l" + i]) celebrate($("ldone")); });
  $("lcl").addEventListener("click", closeDlg);
  $("dx").addEventListener("click", closeDlg);
  if ($("srcLink")) $("srcLink").addEventListener("click", openSources);
  $$("#dbody .term").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); if (openTermBtn === b) closeTerm(); else showTerm(b); }));
  showDlg();
}

/* Термины глоссария внутри уроков: подчёркнуты, по нажатию — короткое определение */
const TERM_SRC = {
  ru: [["инфляци", 0], ["сложн\\p{L}*\\s+процент", 1], ["ликвидн", 2], ["диверсифиц", 3], ["кэшбэк", 4], ["долгов\\p{L}*\\s+нагрузк", 5], ["подушк", 6], ["вклад(?!ыв)", 7], ["BNPL", 8], ["капитализац", 10], ["реальн\\p{L}*\\s+доходност", 11], ["аннуитет", 12], ["переплат", 13], ["эффективн\\p{L}*\\s+ставк", 14], ["налог\\p{L}*\\s+на\\s+доход", 15], ["код\\p{L}*\\s+из\\s+SMS", 16], ["чуж\\p{L}*\\s+перевод", 17]],
  en: [["inflation", 0], ["compound interest", 1], ["liquid", 2], ["diversif", 3], ["cashback", 4], ["debt load", 5], ["cushion|emergency fund", 6], ["deposit", 7], ["BNPL", 8], ["capitaliz", 10], ["real return", 11], ["annuit", 12], ["total interest|overpay", 13], ["effective rate", 14], ["income tax", 15], ["SMS code", 16], ["other people's transfers", 17]],
  uz: [["inflyatsiya", 0], ["murakkab foiz", 1], ["likvid", 2], ["diversifik", 3], ["keshbek", 4], ["qarz yuki", 5], ["yostiqcha", 6], ["omonat", 7], ["BNPL", 8], ["kapitallash", 10], ["real daromad", 11], ["annuitet", 12], ["ortiqcha to‘lov", 13], ["samarali stavka", 14], ["daromad solig‘i", 15], ["SMS-kod", 16], ["begona o‘tkazma", 17]]
};
function linkTerms(text, used) {
  const hits = [];
  (TERM_SRC[lang] || []).forEach(([src, gi]) => {
    if (used.has(gi)) return;
    let re; try { re = new RegExp("(^|[^\\p{L}])((?:" + src + ")\\p{L}*)", "iu"); } catch (e) { return; }
    const m = re.exec(text); if (!m) return;
    const st = m.index + m[1].length, en = st + m[2].length;
    if (hits.some(h => st < h.en && en > h.st)) return;
    hits.push({ st, en, gi }); used.add(gi);
  });
  hits.sort((a, b) => a.st - b.st);
  let out = "", i = 0;
  hits.forEach(h => { out += esc(text.slice(i, h.st)) + `<button type="button" class="term" data-g="${h.gi}" aria-expanded="false">${esc(text.slice(h.st, h.en))}</button>`; i = h.en; });
  return out + esc(text.slice(i));
}
let openTermBtn = null;
function closeTerm() { const p = $("termPop"); if (p) p.remove(); if (openTermBtn) { openTermBtn.setAttribute("aria-expanded", "false"); openTermBtn = null; } }
function showTerm(b) {
  closeTerm();
  const g = GLOSS_DATA[lang][+b.dataset.g]; if (!g) return;
  const box = $("dbody"), p = document.createElement("div"), t = document.createElement("b"), d = document.createElement("p"), go = document.createElement("button");
  p.className = "term-pop"; p.id = "termPop"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", g[0]);
  t.textContent = g[0]; d.textContent = moneyPlain(g[1]);
  go.type = "button"; go.className = "btn ghost sm"; go.textContent = tr("term_go");
  go.addEventListener("click", () => { const term = g[0]; closeTerm(); closeDlg(); setTimeout(() => { $("gs").value = term; gloss(); goTo("gloss", true); }, RM ? 0 : 240); });
  p.append(t, d, go); box.appendChild(p);
  const maxL = box.clientWidth - p.offsetWidth - 16;
  p.style.top = (b.offsetTop + b.offsetHeight + 8) + "px";
  p.style.left = Math.max(16, Math.min(b.offsetLeft, maxL)) + "px";
  b.setAttribute("aria-expanded", "true"); openTermBtn = b;
}
$("dbody").addEventListener("click", e => { if (openTermBtn && !(e.target.closest && e.target.closest(".term-pop"))) closeTerm(); });
function celebrate(el) {
  if (RM || !el.animate) return;
  el.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 450, easing: "cubic-bezier(.34,1.56,.64,1)" });
  const r = el.getBoundingClientRect(), box = dlg.getBoundingClientRect();
  for (let k = 0; k < 14; k++) {
    const s = document.createElement("span"), a = Math.PI * 2 * k / 14, dist = 40 + Math.random() * 40;
    s.style.cssText = `position:absolute;left:${r.left + r.width / 2 - box.left}px;top:${r.top + r.height / 2 - box.top}px;width:7px;height:7px;border-radius:2px;pointer-events:none;background:${k % 2 ? "var(--am)" : "var(--em)"};z-index:5`;
    dlg.appendChild(s);
    s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) rotate(${180 + k * 20}deg) scale(.4)`, opacity: 0 }], { duration: 750, easing: "cubic-bezier(.2,.7,.2,1)" }).onfinish = () => s.remove();
  }
}

/* ===== Квиз ===== */
const QUIZ_DATA = {
ru: {
  profiles: {
    high: ["Спокойный стратег", "У вас уже есть здоровые привычки: сначала думаете, потом платите. Следующий шаг — довести подушку до 6 месяцев и начать понемногу инвестировать."],
    mid: ["Осторожный экспериментатор", "Основа верная, но иногда вы поддаётесь эмоциям или слишком себя ограничиваете. Начните с автоматического перевода части дохода и паузы перед покупками."],
    low: ["Живу сегодняшним днём", "Для начала пути это нормально. Сделайте один шаг: откройте отдельный счёт и переводите туда 10% в день зарплаты. Через пару месяцев почувствуете разницу."]
  },
  items: [
    { lesson: 0, q: "Пришла первая зарплата. Что сделаете в первую очередь?", o: [["Куплю то, о чём давно мечтал(а), остальное — потом", 0, "Мечты важны, но без плана деньги закончатся раньше, чем придёт следующая зарплата."], ["Сразу отложу часть на отдельный счёт, остальное распределю", 2, "Принцип «сначала заплати себе» работает: накопления не зависят от силы воли."], ["Отложу почти всё и буду жить на минимуме", 1, "Дисциплина — это хорошо, но слишком жёсткая экономия быстро приводит к срыву."]] },
    { lesson: 0, q: "Друзья зовут в дорогое кафе, а денег на развлечения осталось мало.", o: [["Пойду и не буду думать о цене", 0, "Один раз — не страшно, но если так делать постоянно, бюджет развалится."], ["Предложу место попроще или пойду, но закажу что-то недорогое", 2, "Так вы сохраните и общение, и план."], ["Откажусь и останусь дома", 1, "Если всё время отказываться от встреч ради экономии, можно быстро устать."]] },
    { lesson: 2, q: "Магазин предлагает телефон в рассрочку на 24 месяца «без переплат».", o: [["Возьму: платёж ведь небольшой", 0, "Маленький платёж — ещё не повод брать. Посчитайте все свои долги и подумайте, нужна ли покупка."], ["Посчитаю, какую часть дохода займёт платёж и есть ли у меня подушка", 2, "Верно: рассрочка — это тоже долг, и он должен помещаться в бюджет."], ["Возьму кредит побольше, чтобы купить модель получше", 0, "Покупка в долг на эмоциях — самая дорогая ловушка."]] },
    { lesson: 1, q: "Вам срочно нужно [[3000000]] на поездку.", o: [["Займу или возьму кредит", 0, "Без подушки любая неожиданность превращается в долг."], ["Возьму из подушки безопасности, а потом восполню", 2, "Именно для этого подушка и нужна."], ["Продам вещи или откажусь от всех планов", 1, "Выход есть, но подушка избавила бы от лишнего стресса."]] },
    { lesson: 6, q: "Вы увидели рекламу: «Вложи [[5000000]] — получай +30% в месяц».", o: [["Вложу: такой шанс нельзя упускать", 0, "Обещание гарантированного высокого дохода — главный признак мошенничества."], ["Проверю лицензию и условия — скорее всего, откажусь", 2, "Здоровое недоверие — лучшая защита ваших денег."], ["Спрошу друзей и почитаю отзывы в соцсетях", 1, "Отзывы легко подделать. Проверяйте официальные источники."]] },
    { lesson: 4, q: "Вечером в соцсетях вы видите вещь со скидкой «только сегодня».", o: [["Куплю сразу, пока не закончилась", 0, "Таймер и «осталось мало» — уловки, которые подталкивают к импульсивной покупке."], ["Отложу решение на 48 часов", 2, "За два дня большинство таких желаний проходит."], ["Не обращу внимания и удалю приложение", 1, "Радикально, но кому-то это помогает."]] },
    { lesson: 5, q: "Вам предлагают работу: «зарплата [[7000000]]». Как будете планировать бюджет?", o: [["Сразу рассчитываю на [[7000000]] в месяц", 0, "В объявлениях часто пишут сумму до налога. После налога 12% на руки придёт около [[6160000]]."], ["Уточню, это сумма до налога или «на руки», и посчитаю бюджет от суммы на руки", 2, "Верно: планировать стоит от того, что реально придёт на карту."], ["Не буду спрашивать — неудобно говорить о деньгах", 0, "Спрашивать о деньгах нормально — это обычная часть договорённости с работодателем."]] },
    { lesson: 6, q: "Вам звонят «из банка» и просят назвать код из SMS, чтобы «отменить подозрительный перевод».", o: [["Назову код — это же банк", 0, "Банк никогда не просит коды из SMS. Код — это ключ к вашим деньгам."], ["Положу трубку и сам(а) позвоню в банк по номеру с карты", 2, "Правильно: так вы точно говорите с настоящим банком."], ["Спрошу имя сотрудника и тогда назову код", 0, "Мошенники легко называют любое имя и даже номер вашей карты."]] },
    { lesson: 7, q: "Рассрочка на телефон: «0%, всего [[500000]] в месяц на 12 месяцев». В магазине он стоит [[5000000]].", o: [["Возьму — переплаты ведь нет", 0, "12 × [[500000]] = [[6000000]], то есть на [[1000000]] больше цены в магазине. «0%» оказался наценкой."], ["Посчитаю сумму всех платежей и сравню с ценой без рассрочки", 2, "Верно: сравнивать нужно итоговую сумму, а не размер одного платежа."], ["Посмотрю только, хватит ли денег на платёж в этом месяце", 1, "Важно, чтобы платёж помещался в бюджет, но переплату тоже стоит посчитать."]] },
    { lesson: 3, q: "Вклад приносит 14% в год, а цены растут на 9% в год. Насколько на самом деле растут ваши деньги?", o: [["На 14%", 0, "14% — это номинальная ставка. Часть дохода «съедает» рост цен."], ["Примерно на 5% (точнее — около 4,6%)", 2, "Верно: это реальная доходность — доход за вычетом инфляции."], ["Совсем не растут — вклады не работают", 1, "Вклад всё же защищает от инфляции и даёт небольшой реальный доход."]] }
  ]
},
en: {
  profiles: {
    high: ["Calm Strategist", "You already have healthy habits: you think first and pay second. Next step — grow your cushion to 6 months and start investing small amounts."],
    mid: ["Careful Experimenter", "Your basics are right, but sometimes emotions win or you limit yourself too much. Start with an automatic payday transfer and a pause before buying."],
    low: ["Living for Today", "That's normal at the start. Take one step: open a separate account and move 10% there on payday. You'll feel the difference in a couple of months."]
  },
  items: [
    { lesson: 0, q: "Your first paycheck just arrived. What do you do first?", o: [["Buy what I've wanted for a long time, deal with the rest later", 0, "Dreams matter, but without a plan the money runs out before the next paycheck."], ["Move part of it to a separate account right away, then plan the rest", 2, "“Pay yourself first” works: your savings don't depend on willpower."], ["Save almost everything and live on the bare minimum", 1, "Discipline is good, but saving too hard quickly leads to a breakdown."]] },
    { lesson: 0, q: "Friends invite you to an expensive café, but your fun money is almost gone.", o: [["Go and not think about the price", 0, "Once is fine, but if it happens all the time, your budget falls apart."], ["Suggest a cheaper place, or go and order something inexpensive", 2, "You keep both your friends and your plan."], ["Say no and stay home", 1, "Turning down every meetup to save money wears you out fast."]] },
    { lesson: 2, q: "A store offers a phone on a 24-month “0% interest” plan.", o: [["Take it — the payment is small", 0, "A small payment isn't a reason to buy. Add up all your debts and ask if you really need it."], ["Work out what share of my income the payment takes and check my cushion", 2, "Right: an installment plan is still debt and has to fit your budget."], ["Take a bigger loan to get a better model", 0, "Buying on emotion with borrowed money is the most expensive trap."]] },
    { lesson: 1, q: "You urgently need [[3000000]] for a trip.", o: [["Borrow or take a loan", 0, "Without a cushion, every surprise turns into debt."], ["Take it from my emergency fund and refill it later", 2, "That's exactly what the cushion is for."], ["Sell some things or cancel all my plans", 1, "It works, but a cushion would have saved you the stress."]] },
    { lesson: 6, q: "You see an ad: “Invest [[5000000]] — get +30% a month”.", o: [["Invest — I can't miss a chance like this", 0, "A promise of guaranteed high returns is the main sign of a scam."], ["Check the license and terms — and most likely say no", 2, "Healthy doubt is the best protection for your money."], ["Ask friends and read comments on social media", 1, "Comments are easy to fake. Check official sources."]] },
    { lesson: 4, q: "At night on social media you see an item on a “today only” sale.", o: [["Buy it now before it's gone", 0, "Timers and “only a few left” are tricks that push you to buy on impulse."], ["Put off the decision for 48 hours", 2, "Most of these urges pass within two days."], ["Ignore it and delete the app", 1, "Drastic, but it works for some people."]] },
    { lesson: 5, q: "You get a job offer: “salary [[7000000]]”. How do you plan your budget?", o: [["Count on [[7000000]] a month right away", 0, "Ads often show the amount before tax. After 12% tax you'll take home about [[6160000]]."], ["Ask whether it's before tax or take-home, and budget from take-home pay", 2, "Right: plan from what actually lands on your card."], ["Don't ask — talking about money feels awkward", 0, "Asking about pay is normal — it's an ordinary part of agreeing on a job."]] },
    { lesson: 6, q: "Someone calls “from the bank” and asks for your SMS code to “cancel a suspicious transfer”.", o: [["Tell them the code — it's the bank", 0, "A bank never asks for SMS codes. The code is the key to your money."], ["Hang up and call the bank yourself using the number on your card", 2, "Right: that way you know you're talking to the real bank."], ["Ask for the employee's name, then give the code", 0, "Scammers can easily give any name — even your card number."]] },
    { lesson: 7, q: "A phone on installments: “0%, only [[500000]] a month for 12 months”. In the store it costs [[5000000]].", o: [["Take it — there's no interest", 0, "12 × [[500000]] = [[6000000]], which is [[1000000]] more than the store price. The “0%” was a markup."], ["Add up all the payments and compare with the price without installments", 2, "Right: compare the total, not the size of one payment."], ["Just check whether I can afford this month's payment", 1, "The payment must fit your budget, but the extra cost is worth working out too."]] },
    { lesson: 3, q: "A deposit pays 14% a year and prices rise 9% a year. How much does your money really grow?", o: [["By 14%", 0, "14% is the nominal rate. Rising prices eat part of that income."], ["By about 5% (more precisely, about 4.6%)", 2, "Right: that's the real return — income minus inflation."], ["Not at all — deposits don't work", 1, "A deposit still protects you from inflation and gives a small real return."]] }
  ]
},
uz: {
  profiles: {
    high: ["Xotirjam strateg", "Sizda sog‘lom odatlar bor: avval o‘ylaysiz, keyin to‘laysiz. Keyingi qadam — yostiqchani 6 oyga yetkazish va oz-ozdan investitsiya qilishni boshlash."],
    mid: ["Ehtiyotkor tajribachi", "Asos to‘g‘ri, lekin ba’zan hissiyotga berilasiz yoki o‘zingizni haddan tashqari cheklaysiz. Maosh kuni pulning bir qismini avtomatik o‘tkazish va xarid oldidan pauzadan boshlang."],
    low: ["Bugun uchun yashovchi", "Yo‘l boshida bu tabiiy. Bitta qadam qiling: alohida hisob oching va har maosh kuni u yerga 10% o‘tkazing. Bir-ikki oydan keyin farqni sezasiz."]
  },
  items: [
    { lesson: 0, q: "Birinchi maosh tushdi. Birinchi navbatda nima qilasiz?", o: [["Ko‘pdan beri orzu qilgan narsamni olaman, qolganini keyin o‘ylayman", 0, "Orzular muhim, lekin rejasiz pul keyingi maoshgacha yetmaydi."], ["Darhol bir qismini alohida hisobga o‘tkazaman, qolganini taqsimlayman", 2, "«Avval o‘zingga to‘la» qoidasi ishlaydi: jamg‘arma iroda kuchiga bog‘liq bo‘lmaydi."], ["Deyarli hammasini yig‘aman va eng kam pulda yashayman", 1, "Intizom yaxshi, lekin haddan tashqari tejash tez charchatadi va rejani buzadi."]] },
    { lesson: 0, q: "Do‘stlar qimmat kafega chaqiryapti, ko‘ngilochar xarajatlar uchun esa pul kam qolgan.", o: [["Boraman va narxga qaramayman", 0, "Bir marta qo‘rqinchli emas, lekin doim shunday qilsangiz, byudjet buziladi."], ["Arzonroq joy taklif qilaman yoki borib, qimmat bo‘lmagan narsa buyurtma qilaman", 2, "Shunda ham do‘stlar bilan vaqt o‘tkazasiz, ham rejani saqlaysiz."], ["Rad etaman va uyda qolaman", 1, "Tejash uchun doim uchrashuvlardan voz kechsangiz, tez charchab qolasiz."]] },
    { lesson: 2, q: "Do‘kon telefonni 24 oyga «ortiqcha to‘lovsiz» muddatli to‘lovga taklif qilyapti.", o: [["Olaman: oylik to‘lov kichkina-ku", 0, "Kichik to‘lov — olish uchun sabab emas. Barcha qarzlaringizni hisoblang va xarid kerakmi, o‘ylab ko‘ring."], ["To‘lov daromadimning qancha qismini olishini va yostiqcham bor-yo‘qligini hisoblayman", 2, "To‘g‘ri: muddatli to‘lov ham qarz, u byudjetga sig‘ishi kerak."], ["Yaxshiroq model olish uchun kattaroq kredit olaman", 0, "Hissiyotga berilib qarzga xarid qilish — eng qimmat tuzoq."]] },
    { lesson: 1, q: "Sizga shoshilinch safar uchun [[3000000]] kerak bo‘lib qoldi.", o: [["Qarz yoki kredit olaman", 0, "Yostiqcha bo‘lmasa, har qanday kutilmagan holat qarzga aylanadi."], ["Yostiqchadan olaman, keyin o‘rnini to‘ldiraman", 2, "Yostiqcha aynan shu uchun kerak."], ["Narsalarimni sotaman yoki barcha rejalardan voz kechaman", 1, "Chiqish yo‘li bor, lekin yostiqcha sizni ortiqcha stressdan saqlardi."]] },
    { lesson: 6, q: "Reklamani ko‘rdingiz: «[[5000000]] qo‘ying — oyiga +30% oling».", o: [["Qo‘yaman: bunday imkoniyatni boy berib bo‘lmaydi", 0, "Kafolatlangan yuqori daromad va’dasi — firibgarlikning asosiy belgisi."], ["Litsenziya va shartlarni tekshiraman — katta ehtimol bilan rad etaman", 2, "Sog‘lom shubha — pulingizning eng yaxshi himoyasi."], ["Do‘stlardan so‘rayman va ijtimoiy tarmoqlardagi izohlarni o‘qiyman", 1, "Izohlarni soxtalashtirish oson. Rasmiy manbalarni tekshiring."]] },
    { lesson: 4, q: "Kechqurun ijtimoiy tarmoqda «faqat bugun» chegirmasidagi narsani ko‘rdingiz.", o: [["Tugab qolmasidan darhol olaman", 0, "Taymer va «oz qoldi» — o‘ylamay xarid qilishga undaydigan hiylalar."], ["Qarorni 48 soatga qoldiraman", 2, "Ikki kun ichida bunday istaklarning aksariyati o‘tib ketadi."], ["E’tibor bermayman va ilovani o‘chirib tashlayman", 1, "Keskin, lekin ba’zilarga yordam beradi."]] },
    { lesson: 5, q: "Sizga ish taklif qilishdi: «maosh [[7000000]]». Byudjetni qanday rejalashtirasiz?", o: [["Darhol oyiga [[7000000]] ga tayanaman", 0, "E’lonlarda ko‘pincha soliqdan oldingi summa yoziladi. 12% soliqdan keyin qo‘lga taxminan [[6160000]] tegadi."], ["Bu soliqdan oldingi summami yoki «qo‘lga»mi — aniqlayman va byudjetni qo‘lga tegadigan summadan tuzaman", 2, "To‘g‘ri: kartaga haqiqatda tushadigan summadan rejalashtirish kerak."], ["So‘ramayman — pul haqida gapirish noqulay", 0, "Maosh haqida so‘rash — ish beruvchi bilan kelishuvning oddiy qismi."]] },
    { lesson: 6, q: "Sizga «bankdan» qo‘ng‘iroq qilib, «shubhali o‘tkazmani bekor qilish» uchun SMS-kodni so‘rashyapti.", o: [["Kodni aytaman — axir bu bank", 0, "Bank hech qachon SMS-kodni so‘ramaydi. Kod — pulingiz kaliti."], ["Go‘shakni qo‘yaman va kartadagi raqam orqali bankka o‘zim qo‘ng‘iroq qilaman", 2, "To‘g‘ri: shunda haqiqiy bank bilan gaplashayotganingizga ishonasiz."], ["Xodimning ismini so‘rab, keyin kodni aytaman", 0, "Firibgarlar istalgan ismni, hatto kartangiz raqamini ham osongina aytadi."]] },
    { lesson: 7, q: "Telefonga muddatli to‘lov: «0%, 12 oy davomida oyiga atigi [[500000]]». Do‘kondagi narxi — [[5000000]].", o: [["Olaman — ortiqcha to‘lov yo‘q-ku", 0, "12 × [[500000]] = [[6000000]], ya’ni do‘kondagi narxdan [[1000000]] ko‘p. «0%» narxga qo‘shilgan ustama bo‘lib chiqdi."], ["Barcha to‘lovlar summasini hisoblab, muddatli to‘lovsiz narx bilan solishtiraman", 2, "To‘g‘ri: bitta to‘lovni emas, yakuniy summani solishtirish kerak."], ["Faqat shu oydagi to‘lovga pul yetadimi — shuni qarayman", 1, "To‘lov byudjetga sig‘ishi muhim, lekin ortiqcha to‘lovni ham hisoblash kerak."]] },
    { lesson: 3, q: "Omonat yiliga 14% beradi, narxlar esa yiliga 9% oshyapti. Pulingiz aslida qanchaga ko‘payadi?", o: [["14% ga", 0, "14% — nominal stavka. Daromadning bir qismini narxlar o‘sishi «yeb qo‘yadi»."], ["Taxminan 5% ga (aniqrog‘i, 4,6% atrofida)", 2, "To‘g‘ri: bu real daromadlilik — inflyatsiya chegirilgandagi daromad."], ["Umuman ko‘paymaydi — omonatlar ishlamaydi", 1, "Omonat baribir inflyatsiyadan himoya qiladi va kichik real daromad beradi."]] }
  ]
}
};

/* Вопросы и варианты ответов перемешиваются при каждом прохождении (порядок сохраняется при смене языка) */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let qi = 0, qPick = {}, qOrder = [], qOpt = {};
function quizInit() {
  const n = QUIZ_DATA.ru.items.length;
  qOrder = shuffle([...Array(n).keys()]); qOpt = {}; qOrder.forEach(k => { qOpt[k] = shuffle([0, 1, 2]); });
  qi = 0; qPick = {};
}
quizInit();
const qScoreOf = k => qPick[k] == null ? 0 : QUIZ_DATA[lang].items[k].o[qPick[k]][1];
function quiz(anim) {
  const b = $("qbox"), qd = QUIZ_DATA[lang], items = qd.items, N = qOrder.length, cls = anim && !RM ? " q-in" : "";
  if (qi >= N) {
    const mx = N * 2, qs = qOrder.reduce((a, k) => a + qScoreOf(k), 0), p = qs / mx;
    const r = p >= .8 ? qd.profiles.high : p >= .45 ? qd.profiles.mid : qd.profiles.low;
    let weak = -1, ws = 3; qOrder.forEach(k => { const sc = qScoreOf(k); if (sc < 2 && sc < ws) { ws = sc; weak = k; } });
    const recIdx = weak >= 0 ? items[weak].lesson : 3, rec = LESSONS[lang][recIdx];
    b.innerHTML = `<div class="q-card${cls}"><div class="q-res"><div class="ring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle class="bgc" cx="55" cy="55" r="48"/><circle class="fgc" id="ringFg" cx="55" cy="55" r="48"/></svg><b>${qs}/${mx}</b></div><div class="q-res-t"><div class="eyebrow">${esc(tr("q_prof_eyebrow"))}</div><h2>${esc(r[0])}</h2><p>${esc(r[1])}</p><p class="hint">${esc(tr("q_score")(qs, mx))}</p></div></div><div class="rec-box"><div>${tr("q_rec")(esc(rec.t), esc(rec.tag), rec.min)}</div><button type="button" class="btn sm" id="goLesson"><svg class="ic"><use href="#i-book"/></svg><span>${esc(tr("q_go_lesson"))}</span></button></div><div class="q-actions"><button type="button" class="btn ghost" id="rs">${esc(tr("q_again"))}</button></div></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const fg = $("ringFg"); if (fg) fg.style.strokeDashoffset = String(302 * (1 - p)); }));
    unlock("quiz"); if (p >= .8) unlock("pro");
    $("goLesson").addEventListener("click", () => openLessonAt(recIdx));
    $("rs").addEventListener("click", restartQuiz);
    return;
  }
  const k = qOrder[qi], q = items[k];
  b.innerHTML = `<div class="q-card${cls}"><div class="q-head"><div class="qn">${esc(tr("q_step")(qi + 1, N))}</div>${qi > 0 ? `<button type="button" class="btn ghost sm" id="qReset">${esc(tr("q_restart"))}</button>` : ""}</div><div class="q-dots" aria-hidden="true">${qOrder.map((_, i) => `<span class="${i < qi ? "d" : i === qi ? "c" : ""}"></span>`).join("")}</div><h3 class="q-title">${money(esc(q.q))}</h3><div class="q-opts">${qOpt[k].map((oi, pos) => `<button type="button" class="opt" data-i="${oi}"><span class="opt-l">${"ABC"[pos]}</span><span>${money(esc(q.o[oi][0]))}</span></button>`).join("")}</div><div id="ex"></div></div>`;
  if ($("qReset")) $("qReset").addEventListener("click", restartQuiz);
  $$("#qbox .opt").forEach(btn => btn.addEventListener("click", () => { if (qPick[k] != null) return; qPick[k] = +btn.dataset.i; markAnswered(true); }));
  if (qPick[k] != null) markAnswered(false);
}
function markAnswered(animate) {
  const k = qOrder[qi], q = QUIZ_DATA[lang].items[k], pick = qPick[k], o = q.o[pick], last = qi === qOrder.length - 1;
  $$("#qbox .opt").forEach(x => {
    const i = +x.dataset.i, sc = q.o[i][1]; x.disabled = true;
    if (i === pick || sc === 2) x.classList.add(sc === 2 ? "good" : sc === 1 ? "mid" : "bad"); else x.classList.add("dim");
    if (animate && i === pick && !RM) x.classList.add(sc === 2 ? "hit-good" : "hit-bad");
  });
  $("ex").innerHTML = `<div class="note ${o[1] === 2 ? "ok" : o[1] === 0 ? "warn" : ""}">${money(esc(o[2]))}</div><div class="q-actions"><button type="button" class="btn" id="nx"><span>${esc(last ? tr("q_res") : tr("q_next"))}</span><svg class="ic"><use href="#i-up"/></svg></button><button type="button" class="btn ghost" id="qReset2">${esc(tr("q_restart"))}</button></div>`;
  $("nx").querySelector(".ic").style.transform = "rotate(90deg)";
  $("nx").addEventListener("click", nextQ);
  $("qReset2").addEventListener("click", restartQuiz);
  if (animate) $("nx").focus({ preventScroll: true });
}
function nextQ() {
  const c = $("qbox").firstElementChild;
  if (RM || !c) { qi++; quiz(true); return; }
  c.classList.remove("q-in"); c.classList.add("q-out");
  setTimeout(() => { qi++; quiz(true); }, 220);
}
function restartQuiz() { quizInit(); quiz(true); }

/* ===== Глоссарий ===== */
const GLOSS_NEW_FROM = 10; // термины начиная с этого номера отмечаются бейджем «новое»
const GLOSS_DATA = {
ru: [
  ["Инфляция", "Рост цен со временем. Из-за неё на те же деньги можно купить всё меньше."],
  ["Сложный процент", "Проценты начисляются не только на вложенную сумму, но и на уже полученные проценты. Чем дольше срок, тем сильнее эффект."],
  ["Ликвидность", "Как быстро вещь или вложение можно превратить в деньги без потерь. Наличные и счёт в банке — высоколиквидны, квартира — нет."],
  ["Диверсификация", "Распределение денег между разными вложениями, чтобы падение одного не обрушило всё."],
  ["Кэшбэк", "Возврат части потраченных денег. Выгоден, только если вы и так собирались это купить, — иначе это повод потратить больше."],
  ["Долговая нагрузка", "Доля дохода, которая уходит на платежи по долгам. Больше 30% — тревожный сигнал."],
  ["Подушка безопасности", "Запас денег на 3–6 месяцев обязательных расходов — на случай потери дохода или срочных трат."],
  ["Депозит (вклад)", "Деньги, которые вы кладёте в банк под процент на определённый срок. Надёжно, но доход ограничен."],
  ["BNPL", "«Купи сейчас — плати потом». Рассрочка, которая подталкивает покупать больше, чем позволяет бюджет."],
  ["Финансовая цель", "Конкретная сумма и срок: «накопить [[12000000]] за 12 месяцев». Без суммы и даты цель остаётся мечтой. Посчитать взнос поможет вкладка «Цель»."],
  ["Капитализация процентов", "Начисленные проценты добавляются к вкладу, и дальше проценты считаются уже на бо́льшую сумму. Чем чаще капитализация, тем больше итог."],
  ["Реальная доходность", "Доходность за вычетом инфляции. Если вклад приносит 14% в год, а цены растут на 9%, на самом деле ваши деньги растут примерно на 4,6%."],
  ["Аннуитетный платёж", "Одинаковый ежемесячный платёж по кредиту на весь срок. В начале в нём больше процентов, в конце — больше основного долга."],
  ["Переплата", "Сколько вы отдадите банку сверх взятой суммы. Это и есть настоящая цена кредита."],
  ["Эффективная ставка", "Полная цена кредита или настоящая доходность вклада в процентах за год — с учётом комиссий, страховок и капитализации. Сравнивайте предложения именно по ней."],
  ["НДФЛ", "Налог на доходы физических лиц. В Узбекистане его ставка 12%: работодатель удерживает налог из зарплаты, поэтому на руки приходит меньше суммы до налога."],
  ["Фишинг", "Обман, при котором мошенники выдают себя за банк, магазин или знакомого, чтобы выманить коды, пароли или данные карты."],
  ["Дроп", "Человек, который за плату пропускает через свою карту чужие деньги. Так мошенники прячут украденное, а отвечать по закону приходится владельцу карты."]
],
en: [
  ["Inflation", "Prices rising over time, so the same money buys less and less."],
  ["Compound Interest", "Interest is earned not only on the money you put in, but also on interest you already received. The longer the period, the stronger the effect."],
  ["Liquidity", "How quickly something can be turned into cash without losing value. Cash and a bank account are highly liquid; an apartment is not."],
  ["Diversification", "Spreading money across different investments so that a drop in one doesn't sink everything."],
  ["Cashback", "Getting part of your spending back. Useful only if you were going to buy anyway — otherwise it's an excuse to spend more."],
  ["Debt Load", "The share of your income that goes to debt payments. Over 30% is a warning sign."],
  ["Emergency Fund", "Savings for 3–6 months of essential costs — in case you lose income or face an urgent expense."],
  ["Bank Deposit", "Money you put in a bank at an interest rate for a set period. Safe, but the return is limited."],
  ["BNPL", "“Buy Now, Pay Later”. Installment plans that push you to buy more than your budget allows."],
  ["Financial Goal", "A specific amount and deadline: “save [[12000000]] in 12 months”. Without an amount and a date, a goal is just a dream. The Goal tab will work out the monthly amount."],
  ["Interest Capitalization", "Earned interest is added to the deposit, so next time interest is paid on a bigger amount. The more often it happens, the bigger the result."],
  ["Real Return", "Your return minus inflation. If a deposit pays 14% a year and prices rise 9%, your money really grows by about 4.6%."],
  ["Annuity Payment", "The same monthly loan payment for the whole period. Early payments are mostly interest; later ones are mostly the loan itself."],
  ["Total Interest (Overpayment)", "How much you pay the bank on top of the amount you borrowed. This is the real price of a loan."],
  ["Effective Rate", "The full yearly cost of a loan or the real yearly return on a deposit, including fees, insurance and capitalization. Compare offers by this number."],
  ["Personal Income Tax", "Tax on a person's income. In Uzbekistan the rate is 12%: your employer withholds it from your salary, so you take home less than the pre-tax amount."],
  ["Phishing", "A scam where fraudsters pretend to be a bank, a shop or someone you know to trick you into giving codes, passwords or card details."],
  ["Money Mule", "Someone who lets other people's money pass through their card for a fee. Scammers use this to hide stolen money — and the card owner is the one held responsible by law."]
],
uz: [
  ["Inflyatsiya", "Vaqt o‘tishi bilan narxlarning o‘sishi. Shu sababli o‘sha pulga tobora kamroq narsa olish mumkin."],
  ["Murakkab foiz", "Foiz nafaqat qo‘yilgan summaga, balki avval olingan foizlarga ham hisoblanadi. Muddat qancha uzun bo‘lsa, samara shuncha kuchli."],
  ["Likvidlik", "Narsani yoki mablag‘ni yo‘qotishsiz qanchalik tez pulga aylantirish mumkinligi. Naqd pul va bank hisobi — yuqori likvidli, kvartira — yo‘q."],
  ["Diversifikatsiya", "Bittasi arzonlashsa, hammasi yo‘qolmasligi uchun pulni turli vositalarga taqsimlash."],
  ["Keshbek", "Sarflangan pulning bir qismini qaytarish. Faqat baribir olmoqchi bo‘lgan narsangizda foydali — aks holda ko‘proq sarflashga undaydi."],
  ["Qarz yuki", "Daromadning qarz to‘lovlariga ketadigan qismi. 30% dan ko‘pi — xavotirli belgi."],
  ["Xavfsizlik yostiqchasi", "3–6 oylik majburiy xarajatlarga yetadigan pul zaxirasi — daromad yo‘qolganda yoki shoshilinch xarajat chiqqanda."],
  ["Depozit (omonat)", "Ma’lum muddatga foiz evaziga bankka qo‘yilgan pul. Ishonchli, lekin daromadi cheklangan."],
  ["BNPL", "«Hozir ol — keyin to‘la». Byudjetdan ko‘proq xarid qilishga undaydigan muddatli to‘lov."],
  ["Moliyaviy maqsad", "Aniq summa va muddat: «12 oyda [[12000000]] yig‘ish». Summa va sanasiz maqsad shunchaki orzu bo‘lib qoladi. Oylik badalni «Maqsad» bo‘limi hisoblab beradi."],
  ["Foizlarni kapitallashtirish", "Hisoblangan foizlar omonatga qo‘shiladi va keyingi foizlar kattaroq summaga hisoblanadi. Bu qancha tez-tez bo‘lsa, natija shuncha katta."],
  ["Real daromadlilik", "Inflyatsiya chegirilgandagi daromad. Omonat yiliga 14% bersa-yu, narxlar 9% oshsa, aslida pulingiz taxminan 4,6% ga ko‘payadi."],
  ["Annuitet to‘lov", "Butun muddat davomida bir xil oylik kredit to‘lovi. Boshida unda foiz ko‘proq, oxirida esa asosiy qarz ko‘proq bo‘ladi."],
  ["Ortiqcha to‘lov", "Olingan summadan tashqari bankka qancha to‘lashingiz. Bu kreditning haqiqiy narxi."],
  ["Samarali stavka", "Kreditning to‘liq narxi yoki omonatning haqiqiy yillik daromadi foizda — komissiya, sug‘urta va kapitallashtirishni hisobga olgan holda. Takliflarni aynan shu bo‘yicha solishtiring."],
  ["Daromad solig‘i (JShDS)", "Jismoniy shaxslardan olinadigan daromad solig‘i. O‘zbekistonda stavkasi 12%: ish beruvchi uni maoshdan ushlab qoladi, shuning uchun qo‘lga soliqdan oldingi summadan kamroq tegadi."],
  ["Fishing", "Firibgarlar SMS-kod, parol yoki karta ma’lumotlarini olish uchun o‘zini bank, do‘kon yoki tanish odam qilib ko‘rsatadigan aldov."],
  ["Drop", "Haq evaziga o‘z kartasi orqali begona pullarni o‘tkazib beradigan odam. Firibgarlar o‘g‘irlangan pulni shunday yashiradi, qonun oldida esa karta egasi javob beradi."]
]
};
function hl(text, q) {
  if (!q) return esc(text);
  const lo = text.toLowerCase(); let out = "", i = 0, j;
  while ((j = lo.indexOf(q, i)) >= 0) { out += esc(text.slice(i, j)) + "<mark>" + esc(text.slice(j, j + q.length)) + "</mark>"; i = j + q.length; }
  return out + esc(text.slice(i));
}
let glList = [], openGl = -1;
/* Темы терминов (по номеру в GLOSS_DATA — порядок одинаков во всех языках) */
const GLOSS_CAT = ["grow", "grow", "save", "grow", "debt", "debt", "save", "save", "debt", "save", "save", "grow", "debt", "debt", "debt", "safe", "safe", "safe"];
const GL_CATS = ["all", "save", "debt", "grow", "safe"];
let glCat = "all";
function glChips() {
  const box = $("glCats"); if (!box) return;
  box.innerHTML = GL_CATS.map(c => `<button type="button" aria-pressed="${c === glCat}" data-c="${c}">${esc(tr("gl_cat")[c])}</button>`).join("");
  $$("button", box).forEach(b => b.addEventListener("click", () => { glCat = b.dataset.c; glChips(); gloss(); }));
}
function gloss() {
  const q = $("gs").value.trim().toLowerCase(), list = GLOSS_DATA[lang];
  const items = list.map((g, i) => ({ i, t: g[0], d: moneyPlain(g[1]), n: i >= GLOSS_NEW_FROM }));
  const f = items.filter(g => (glCat === "all" || GLOSS_CAT[g.i] === glCat) && (g.t + " " + g.d).toLowerCase().includes(q));
  glList = f.map(g => g.i);
  $("glGrid").innerHTML = f.length ? f.map(g => `<button type="button" class="card gl-card" data-i="${g.i}"><h3>${hl(g.t, q)}${g.n ? `<span class="new">${esc(tr("gloss_new"))}</span>` : ""}</h3>${q && !g.t.toLowerCase().includes(q) ? `<span class="gl-match">${esc(tr("gloss_in_def"))}</span>` : ""}<span class="gl-prev">${hl(g.d, q)}</span></button>`).join("") : `<p class="hint">${esc(tr("gloss_empty"))}</p>`;
  $$("#glGrid .gl-card").forEach(b => b.addEventListener("click", () => openGloss(+b.dataset.i)));
  $("gCount").textContent = tr("gloss_count")(f.length, list.length);
}
function openGloss(i, swap) {
  const g = GLOSS_DATA[lang][i]; if (!g) return;
  openIdx = -1; openGl = i; closeTerm();
  const pos = glList.indexOf(i), prev = pos > 0 ? glList[pos - 1] : -1, next = pos >= 0 && pos < glList.length - 1 ? glList[pos + 1] : -1;
  const box = $("dbody");
  box.innerHTML = `<button type="button" class="dl-x" id="dx" aria-label="${esc(tr("a_close"))}"><svg class="ic"><use href="#i-x"/></svg></button><div class="eyebrow"><svg class="ic"><use href="#i-gloss"/></svg><span>${esc(tr("nav_gloss"))}</span></div><h2>${esc(g[0])}</h2><p class="gl-def">${money(esc(g[1]))}</p><div class="gl-nav">${prev >= 0 ? `<button type="button" class="btn ghost sm" id="glPrev"><svg class="ic" style="transform:rotate(-90deg)"><use href="#i-up"/></svg><span>${esc(tr("gl_prev"))}</span></button>` : ""}${next >= 0 ? `<button type="button" class="btn sm" id="glNext"><span>${esc(tr("gl_next"))}</span><svg class="ic" style="transform:rotate(90deg)"><use href="#i-up"/></svg></button>` : ""}<button type="button" class="btn ghost sm" id="glClose">${esc(tr("l_btn_close"))}</button></div>`;
  box.classList.remove("sw"); if (swap && !RM) { void box.offsetWidth; box.classList.add("sw"); }
  $("dx").addEventListener("click", closeDlg); $("glClose").addEventListener("click", closeDlg);
  if (prev >= 0) $("glPrev").addEventListener("click", () => openGloss(prev, true));
  if (next >= 0) $("glNext").addEventListener("click", () => openGloss(next, true));
  showDlg();
  if (swap) { const b = $(next >= 0 ? "glNext" : "glClose"); if (b) b.focus({ preventScroll: true }); }
}
$("gs").addEventListener("input", gloss);

/* ===== Отзывы ===== */
const RV = { list: [], shown: 6, remote: false, busy: false, loaded: false, err: false, fresh: "" };
RV.remote = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(REVIEWS_CFG.url || "") && typeof REVIEWS_CFG.key === "string" && REVIEWS_CFG.key.length > 20;
const rvBase = () => REVIEWS_CFG.url.replace(/\/$/, "") + "/rest/v1/reviews";
function rvHeaders(extra) { const h = Object.assign({ apikey: REVIEWS_CFG.key, "Content-Type": "application/json" }, extra || {}); if (/^eyJ/.test(REVIEWS_CFG.key)) h.Authorization = "Bearer " + REVIEWS_CFG.key; return h; }
const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim().slice(0, n); // eslint-disable-line no-control-regex -- вырезаем управляющие символы из отзывов намеренно
function cleanRow(r) {
  if (!r || typeof r !== "object") return null;
  const rating = Math.round(+r.rating); if (!(rating >= 1 && rating <= 5)) return null;
  const at = Date.parse(r.created_at);
  return { id: String(r.id == null ? "" : r.id).slice(0, 40), name: clean(r.name, 40), rating, text: clean(r.text, 500), reply: clean(r.reply, 1000), at: Number.isFinite(at) ? at : Date.now() };
}
function withTimeout(ms) { if (typeof AbortController !== "function") return {}; const c = new AbortController(); setTimeout(() => c.abort(), ms); return { signal: c.signal }; }
async function rvLoad() {
  if (!RV.remote) { RV.list = (Array.isArray(store.reviews) ? store.reviews : []).map(cleanRow).filter(Boolean); RV.loaded = true; rvRender(); return; }
  RV.loaded = false; RV.err = false; rvRender();
  try {
    const get = cols => fetch(rvBase() + "?select=" + cols + "&order=created_at.desc&limit=300", Object.assign({ headers: rvHeaders(), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }, withTimeout(12000)));
    let res = await get("id,name,rating,text,created_at,reply");
    if (res.status === 400) res = await get("id,name,rating,text,created_at"); // колонка reply ещё не создана
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    RV.list = (Array.isArray(data) ? data : []).map(cleanRow).filter(Boolean);
  } catch (e) { RV.err = true; }
  RV.loaded = true; rvRender();
}
function starsHTML(n) { let s = ""; for (let i = 1; i <= 5; i++) s += `<svg class="${i <= n ? "" : "off"}" aria-hidden="true"><use href="#i-star"/></svg>`; return s; }
function rvDate(t) {
  const d = new Date(t);
  try { return lang === "uz" ? d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }) : d.toLocaleDateString(LOC(), { day: "numeric", month: "short", year: "numeric" }); }
  catch (e) { return d.toISOString().slice(0, 10); }
}
function rvRender() {
  const L = RV.list, n = L.length, avg = n ? L.reduce((a, r) => a + r.rating, 0) / n : 0;
  $("rvAvg").textContent = n ? avg.toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "—";
  $("rvAvg").classList.toggle("empty", !n);
  $("rvStarsFill").style.width = (avg / 5 * 100) + "%";
  $("rvCount").textContent = tr("rv_count")(n);
  const dist = [0, 0, 0, 0, 0, 0]; L.forEach(r => dist[r.rating]++);
  $("rvDist").innerHTML = [5, 4, 3, 2, 1].map(k => `<div class="dr"><span>${k}★</span><div class="db"><span style="width:${n ? dist[k] / n * 100 : 0}%"></span></div><span>${dist[k]}</span></div>`).join("");
  $("rvDemo").hidden = RV.remote;
  const box = $("rvList"); box.textContent = "";
  if (!RV.loaded) { for (let i = 0; i < 3; i++) { const s = document.createElement("div"); s.className = "skel"; box.appendChild(s); } $("rvMore").hidden = true; return; }
  if (RV.err || !n) {
    const e = document.createElement("div"), t = document.createElement("span"); e.className = "rv-empty";
    e.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#${RV.err ? "i-alert" : "i-chat"}"/></svg>`; t.textContent = RV.err ? tr("rv_load_err") : tr("rv_empty"); e.appendChild(t);
    if (RV.err) { const rb = document.createElement("button"); rb.type = "button"; rb.className = "btn ghost sm"; rb.textContent = tr("rv_retry"); rb.addEventListener("click", rvLoad); e.appendChild(rb); }
    box.appendChild(e);
    $("rvMore").hidden = true; return;
  }
  L.slice(0, RV.shown).forEach((r, idx) => {
    const it = document.createElement("article"); it.className = "rv-item" + (RV.fresh && r.id === RV.fresh && idx === 0 ? " fresh" : "");
    const name = r.name || tr("rv_guest");
    const av = document.createElement("span"); av.className = "rv-av c" + (Math.abs(hash(name)) % 4); av.textContent = Array.from(name)[0].toUpperCase(); av.setAttribute("aria-hidden", "true");
    const body = document.createElement("div"); body.className = "rv-body";
    const meta = document.createElement("div"); meta.className = "rv-meta";
    const b = document.createElement("b"); b.textContent = name;
    const st = document.createElement("span"); st.className = "rv-st"; st.innerHTML = starsHTML(r.rating); st.setAttribute("aria-label", r.rating + " / 5"); st.setAttribute("role", "img");
    const dt = document.createElement("time"); dt.dateTime = new Date(r.at).toISOString(); dt.textContent = rvDate(r.at);
    meta.append(b, st, dt); body.appendChild(meta);
    if (r.text) { const p = document.createElement("p"); p.className = "rv-txt"; p.textContent = r.text; body.appendChild(p); }
    if (r.reply) { const rp = document.createElement("div"), lb = document.createElement("b"), pp = document.createElement("p"); rp.className = "rv-reply"; lb.textContent = tr("rv_reply"); pp.textContent = r.reply; rp.append(lb, pp); body.appendChild(rp); }
    it.append(av, body); box.appendChild(it);
  });
  RV.fresh = "";
  $("rvMore").hidden = n <= RV.shown;
}
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
$("rvMore").addEventListener("click", () => { RV.shown += 6; rvRender(); });
function rvMsg(t, cls) { const m = $("rvMsg"); m.hidden = false; setNote(m, t, cls, false); clearTimeout(m._t); m._t = setTimeout(() => { m.hidden = true; m._k = undefined; }, 6000); }
function updChars() { $("rvChars").textContent = $("rvText").value.length + " / 500"; }
$("rvText").addEventListener("input", updChars);
$("rvForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (RV.busy) return;
  if ($("rvHp").value) { rvMsg(tr("rv_sent"), "ok"); $("rvForm").reset(); return; } // ловушка для ботов
  const chk = document.querySelector('#rvStars input:checked'), rating = chk ? +chk.value : 0;
  if (!rating) { rvMsg(tr("rv_need"), "warn"); const s = $("rvStars"); s.classList.remove("shake"); void s.offsetWidth; s.classList.add("shake"); return; }
  const wait = 60000 - (Date.now() - (+store.rvLast || 0));
  if (wait > 0) { rvMsg(tr("rv_wait")(Math.ceil(wait / 1000)), "warn"); return; }
  const row = { name: clean($("rvName").value, 40), rating, text: clean($("rvText").value, 500), lang };
  const btn = $("rvSubmit"), lbl = btn.querySelector("span");
  RV.busy = true; btn.disabled = true; lbl.textContent = tr("rv_sending");
  try {
    let added;
    if (RV.remote) {
      const res = await fetch(rvBase(), Object.assign({ method: "POST", headers: rvHeaders({ Prefer: "return=representation" }), body: JSON.stringify(row), credentials: "omit", referrerPolicy: "no-referrer" }, withTimeout(12000)));
      if (!res.ok) throw new Error("HTTP " + res.status);
      const d = await res.json(); added = cleanRow(Array.isArray(d) ? d[0] : d);
    } else {
      const c = Object.assign({ id: "l" + Date.now(), created_at: new Date().toISOString() }, row);
      store.reviews = [c].concat(Array.isArray(store.reviews) ? store.reviews : []).slice(0, 50);
      added = cleanRow(c);
    }
    if (added) { RV.list.unshift(added); RV.fresh = added.id; }
    store.rvLast = Date.now(); save();
    $("rvForm").reset(); updChars(); rvMsg(tr("rv_sent"), "ok"); rvRender(); unlock("review");
  } catch (err) { rvMsg(tr("rv_err"), "warn"); }
  finally { RV.busy = false; btn.disabled = false; lbl.textContent = tr("rv_send"); }
});

/* ===== Навигация и прокрутка ===== */
const SECS = ["home", "calc", "learn", "quiz", "gloss", "team", "reviews"];
let active = "", userScrolled = false;
const hh = () => $("hdr").offsetHeight;
function setHash(id) {
  const h = id === "home" ? "" : "#" + id;
  if (location.hash === h || (!h && !location.hash)) return;
  try { history.replaceState(null, "", h || location.pathname + location.search); } catch (e) {}
}
function goTo(id, smooth) {
  const el = $(id); if (!el) return;
  const head = el.querySelector(".sec-head") || el;
  const y = id === "home" ? 0 : Math.max(0, head.getBoundingClientRect().top + window.pageYOffset - hh() - 18);
  try { window.scrollTo({ top: y, behavior: smooth && !RM ? "smooth" : "auto" }); } catch (e) { window.scrollTo(0, y); }
  setHash(id);
}
function moveInd() {
  const ind = $("navInd"), nav = $("nav"), b = $$("#nav button").find(x => x.dataset.v === active);
  $$("#nav button").forEach(x => { const on = x === b; x.classList.toggle("on", on); if (on) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
  if (!b) { ind.style.opacity = "0"; return; }
  ind.style.opacity = "1"; ind.style.width = b.offsetWidth + "px"; ind.style.transform = `translateX(${b.offsetLeft}px)`;
  if (nav.scrollWidth > nav.clientWidth + 2) {
    const l = b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2;
    try { nav.scrollTo({ left: l, behavior: RM ? "auto" : "smooth" }); } catch (e) { nav.scrollLeft = l; }
  }
}
let scRaf = 0;
function onScroll() {
  scRaf = 0;
  const y = window.pageYOffset, dh = document.documentElement.scrollHeight - innerHeight;
  $("prog").style.transform = `scaleX(${dh > 0 ? Math.min(1, y / dh) : 0})`;
  $("hdr").classList.toggle("scrolled", y > 8);
  $("toTop").classList.toggle("show", y > innerHeight * .9);
  const lim = hh() + innerHeight * .35;
  let a = "home";
  SECS.forEach(id => { const el = $(id); if (el && el.getBoundingClientRect().top <= lim) a = id; });
  if (dh > 0 && y >= dh - 4) a = SECS[SECS.length - 1];
  if (a !== active) {
    active = a; moveInd(); if (userScrolled) setHash(a);
    const seen = Array.isArray(store.seen) ? store.seen : [];
    if (!seen.includes(a)) { seen.push(a); store.seen = seen; save(); if (SECS.every(x => seen.includes(x))) unlock("tour"); }
  }
}
window.addEventListener("scroll", () => { if (!scRaf) scRaf = requestAnimationFrame(onScroll); }, { passive: true });
["wheel", "touchstart", "keydown"].forEach(ev => window.addEventListener(ev, () => { userScrolled = true; }, { passive: true, once: true }));
let rzT = 0;
let lastW = innerWidth;
window.addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(() => { root.style.setProperty("--hh", hh() + "px"); moveInd(); allSegs(); onScroll(); if (innerWidth !== lastW) { lastW = innerWidth; calc1(); } buildVine(); }, 120); }, { passive: true });
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (SECS.includes(h)) goTo(h, true); });
$$(".bar button[data-v]").forEach(b => b.addEventListener("click", () => { userScrolled = true; menu(false); goTo(b.dataset.v, true); }));

/* ===== Меню и настройки =====
   Шире 1024px: все разделы в строке, настройки (тема, валюта, курс) — во всплывающей панели.
   До 1024px: одно меню с разделами и настройками; фон не прокручивается, пока оно открыто. */
const bar = document.querySelector("#hdr .bar"), menuBtn = $("menuBtn"), setBtn = $("setBtn");
const NARROW = "(max-width: 1024px)";
function menu(open) {
  if (!bar.classList.contains("open") && !open) return;
  bar.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  root.classList.toggle("menu-lock", open);
  if (open) { allSegs(); $("nav").querySelector("button").focus({ preventScroll: true }); }
}
function settings(open) {
  if (!bar.classList.contains("set-open") && !open) return;
  bar.classList.toggle("set-open", open);
  setBtn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) { allSegs(); $("extraMenu").querySelector("button").focus({ preventScroll: true }); }
}
menuBtn.addEventListener("click", () => menu(!bar.classList.contains("open")));
setBtn.addEventListener("click", () => settings(!bar.classList.contains("set-open")));
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (bar.classList.contains("open")) { menu(false); menuBtn.focus(); }
  else if (bar.classList.contains("set-open")) { settings(false); setBtn.focus(); }
});
document.addEventListener("click", e => { if (!bar.contains(e.target)) { menu(false); settings(false); } });
bar.addEventListener("focusout", e => {
  if (e.relatedTarget && !bar.contains(e.relatedTarget)) { menu(false); settings(false); }
});
matchMedia(NARROW).addEventListener("change", () => { menu(false); settings(false); });

$("logoBtn").addEventListener("click", () => { menu(false); goTo("home", true); });
$("toTop").addEventListener("click", () => { menu(false); goTo("home", true); });

/* ===== Появление блоков при прокрутке ===== */
const ON_IN = { calc: growChart };
function setupReveal() {
  const sh = $$(".sec-head"), rv = $$(".rv"), rg = $$(".rv-g");
  rv.forEach(el => { const sib = $$(":scope > .rv", el.parentNode); const i = sib.indexOf(el); if (i > 0) el.style.setProperty("--d", Math.min(i, 4) * 90 + "ms"); });
  const reveal = t => {
    t.classList.add("in");
    if (t.classList.contains("rv-g")) { Array.prototype.forEach.call(t.children, (c, i) => c.style.setProperty("--i", Math.min(i, 8))); setTimeout(() => t.classList.add("settled"), 1500); }
    if (t.classList.contains("rv")) setTimeout(() => { t.classList.remove("rv", "in"); t.style.removeProperty("--d"); }, 1300);
    if (t.classList.contains("sec-head")) { const s = t.closest(".view"); if (s && ON_IN[s.id]) ON_IN[s.id](); }
  };
  if (RM || !("IntersectionObserver" in window)) { sh.concat(rv, rg).forEach(reveal); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); } }), { threshold: .1, rootMargin: "0px 0px -6% 0px" });
  sh.concat(rv, rg).forEach(el => io.observe(el));
}

/* ===== Уведомления ===== */
let toastT = 0;
function toast(msg, ic) {
  const t = $("toast");
  const host = dlg.open ? dlg : document.body; if (t.parentNode !== host) host.appendChild(t);
  t.innerHTML = `<svg class="ic"><use href="#${ic || "i-check"}"/></svg><span></span>`; t.lastChild.textContent = msg;
  t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3400);
}

/* ===== Достижения ===== */
let initing = true;
const ACH = [["first", "i-book"], ["all", "i-crown"], ["quiz", "i-quiz"], ["pro", "i-star"], ["goal", "i-target"], ["share", "i-share"], ["review", "i-chat"], ["tour", "i-compass"]];
if (!store.ach || typeof store.ach !== "object" || Array.isArray(store.ach)) store.ach = {};
function achRender(newId) {
  const row = $("achRow"); if (!row) return;
  row.innerHTML = ACH.map(([id, ic]) => {
    const on = !!store.ach[id], n = tr("ach_" + id), lbl = n[0] + " — " + n[1] + (on ? "" : " · " + tr("ach_locked"));
    return `<button type="button" class="ach-b${on ? " on" : ""}${id === newId ? " new" : ""}" data-a="${id}" title="${esc(lbl)}" aria-label="${esc(lbl)}"><svg class="ic"><use href="#${ic}"/></svg></button>`;
  }).join("");
  $("achCount").textContent = tr("ach_count")(ACH.filter(a => store.ach[a[0]]).length, ACH.length);
  $$("#achRow .ach-b").forEach(b => b.addEventListener("click", () => { const id = b.dataset.a, n = tr("ach_" + id); toast(n[0] + ": " + n[1] + (store.ach[id] ? "" : " · " + tr("ach_locked")), store.ach[id] ? "i-trophy" : "i-lock"); }));
}
function unlock(id, silent) {
  if (store.ach[id]) return;
  store.ach[id] = Date.now(); save();
  achRender(silent ? null : id);
  if (!silent) { const n = tr("ach_" + id); toast(tr("ach_new") + ": " + n[0], "i-trophy"); }
}

/* ===== «Поделиться расчётом» ===== */
function shareURL() {
  const p = new URLSearchParams();
  Object.keys(FIELDS).forEach(k => p.set(k, String(Math.round(V[k] * 100) / 100)));
  p.set("cur", cur); p.set("rate", String(rate())); p.set("tab", CTABS.includes(store.ctab) ? store.ctab : "comp");
  p.set("cap", freq()); p.set("lt", ltype());
  return location.origin + location.pathname + "?" + p.toString() + "#calc";
}
function copyText(t) {
  const legacy = () => { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); return ok; };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, () => legacy());
  return Promise.resolve(legacy());
}
$("shareBtn").addEventListener("click", () => {
  const url = shareURL(); unlock("share");
  if (navigator.share && mq("(pointer: coarse)")) { navigator.share({ title: tr("share_text"), url }).catch(() => {}); return; }
  copyText(url).then(ok => toast(ok ? tr("share_copied") : tr("share_fail"), ok ? "i-check" : "i-alert"));
});

/* ===== «С чего начать?» ===== */
const START = { status: ["study", "work", "job"].includes(store.stS) ? store.stS : "", goal: ["money", "debt", "save", "scam"].includes(store.stG) ? store.stG : "" };
function flashEl(el) { if (!el || RM) return; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1500); }
function openLessonAt(i) { goTo("learn", true); setTimeout(() => openL(i), RM ? 0 : 650); }
function runTool(tool) {
  if (tool === "quiz") { goTo("quiz", true); return; }
  const t = tool === "budget" ? "bud" : tool === "loan" ? "loan" : "goal";
  setCTab(t);
  goTo("calc", true);
  setTimeout(() => flashEl($(CT[t])), RM ? 0 : 700);
}
function startRender() {
  [["stStatus", "status"], ["stGoal", "goal"]].forEach(([id, key]) => $$("#" + id + " button").forEach(b => b.setAttribute("aria-checked", b.dataset.v === START[key] ? "true" : "false")));
  const box = $("stRes");
  if (!START.status || !START.goal) { box.hidden = true; return; }
  const job = START.status === "job";
  const r = { money: { tool: "budget", lesson: job ? 5 : 0, txt: job ? "st_res_job" : "st_res_money" }, debt: { tool: "loan", lesson: 2, txt: "st_res_debt" },
    save: { tool: "goal", lesson: START.status === "study" ? 1 : 3, txt: "st_res_save" }, scam: { tool: "quiz", lesson: 6, txt: "st_res_scam" } }[START.goal];
  const L = LESSONS[lang][r.lesson];
  box.hidden = false;
  box.innerHTML = `<p>${esc(tr(r.txt))}</p><div class="st-steps"><button type="button" class="st-step" data-act="tool"><span class="st-n">1</span><span><small>${esc(tr("st_step1"))}</small><b>${esc(tr("st_tool_" + r.tool))}</b></span></button><button type="button" class="st-step" data-act="lesson"><span class="st-n">2</span><span><small>${esc(tr("st_step2"))}</small><b>${esc(L.t)}</b></span></button></div>`;
  box.querySelector('[data-act="tool"]').addEventListener("click", () => runTool(r.tool));
  box.querySelector('[data-act="lesson"]').addEventListener("click", () => openLessonAt(r.lesson));
}
[["stStatus", "status", "stS"], ["stGoal", "goal", "stG"]].forEach(([id, key, sk]) => $$("#" + id + " button").forEach(b => b.addEventListener("click", () => {
  START[key] = b.dataset.v; store[sk] = START[key]; save(); startRender();
})));

/* ===== Приложение (PWA) ===== */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    // updateViaCache: "none" — браузер всегда проверяет свежий sw.js, а не копию из кэша
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
  });
  // Новая версия сайта установилась — один раз перезагружаем страницу, чтобы сразу показать обновление
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
}
/* Кнопка «Установить приложение» на главной: видна всегда (кроме уже установленного приложения).
   Если браузер умеет ставить в один клик — открывается системное окно, иначе — подсказка для этого браузера. */
let installEvt = window.__bip || null;
const UA = navigator.userAgent || "";
const IS_STANDALONE = mq("(display-mode: standalone)") || window.navigator.standalone === true;
const IS_IOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installHintKey() {
  if (/Telegram/i.test(UA) || window.TelegramWebviewProxy) return "inst_tg";
  if (IS_IOS) return "inst_ios";
  if (/Firefox|FxiOS/i.test(UA)) return /Android/i.test(UA) ? "inst_ffa" : "inst_ff";
  if (/Macintosh/i.test(UA) && /Safari/i.test(UA) && !/Chrome|Chromium|Edg|OPR|YaBrowser/i.test(UA)) return "inst_safari";
  return "inst_gen";
}
function renderInstallHint() { const k = installHintKey(); $("iosHintT").textContent = tr(k); $("iosHintIc").innerHTML = `<use href="#${k === "inst_ios" ? "i-ios-share" : "i-install"}"/>`; }
if (!IS_STANDALONE) { const b = $("installBtn"); b.hidden = false; }
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
window.addEventListener("appinstalled", () => { $("installBtn").hidden = true; $("iosHint").hidden = true; installEvt = null; });
$("installBtn").addEventListener("click", async () => {
  const ev = installEvt || window.__bip;
  if (ev && typeof ev.prompt === "function") {
    installEvt = null; window.__bip = null;
    try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === "accepted") { $("installBtn").hidden = true; $("iosHint").hidden = true; } return; } catch (e) {}
  }
  renderInstallHint(); $("iosHint").hidden = !$("iosHint").hidden;
});

/* ===== Лоза вокруг команды (строится по реальным размерам карточек) ===== */
const VLEAF = "M0 0 C 9 -8, 24 -9, 34 0 C 24 9, 9 8, 0 0 Z";
function buildVine() {
  const art = $("teamArt"), svg = $("teamVine"); if (!art || !svg) return;
  // offsetLeft/offsetTop не учитывают анимацию появления (transform), поэтому геометрия всегда точная
  const offs = el => { let x = 0, y = 0; while (el && el !== art) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  const box = el => { const o = offs(el); return { l: o.x, t: o.y, r: o.x + el.offsetWidth, b: o.y + el.offsetHeight, w: el.offsetWidth }; };
  const A = { width: art.offsetWidth };
  const C = $$(".team-grid .member-card", art).map(box), leadEl = art.querySelector(".role-lead"), Lr = box(leadEl);
  const lr = leadEl.getBoundingClientRect(), rr = $("leadRose").getBoundingClientRect(), k = leadEl.offsetWidth / (lr.width || 1);
  const Rr = { l: Lr.l + (rr.left - lr.left) * k, w: rr.width * k };
  if (C.length < 3 || Math.abs(C[0].t - C[1].t) > 10 || !A.width) { svg.innerHTML = ""; svg.style.height = "0"; return; }
  const yb = Math.max(...C.map(c => c.b)) + 26, gapY = (Lr.b + Math.min(...C.map(c => c.t))) / 2;
  const rx = Rr.l + Rr.w / 2, xl = C[0].l - 12, xr = C[2].r + 12, H = yb + 40;
  const P = [[xl - 4, C[0].t + 60], [xl, yb - 34], [C[0].l + 70, yb + 8], [(C[0].r + C[1].l) / 2, yb - 6], [(C[1].l + C[1].r) / 2, yb + 10],
    [(C[1].r + C[2].l) / 2, yb - 6], [C[2].l + C[2].w * .62, yb + 8], [xr, yb - 30], [xr + 2, gapY + 30], [xr - 46, gapY + 4], [rx + 56, gapY + 2], [rx + 8, gapY - 2]];
  let d = `M ${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  d += ` C ${(rx + 2).toFixed(1)} ${(gapY - 4).toFixed(1)}, ${rx.toFixed(1)} ${(gapY - 8).toFixed(1)}, ${rx.toFixed(1)} ${(Lr.b - 2).toFixed(1)}`;
  svg.setAttribute("viewBox", `0 0 ${A.width.toFixed(1)} ${H.toFixed(1)}`); svg.style.height = H + "px";
  svg.innerHTML = `<path class="vp" pathLength="1" d="${d}"/><g class="vl"></g>`;
  const path = svg.querySelector(".vp"), len = path.getTotalLength(), vl = svg.querySelector(".vl");
  [.1, .3, .5, .68, .84].forEach((t, k) => {
    const p = path.getPointAtLength(t * len), q = path.getPointAtLength(Math.min(len, t * len + 2));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + (k % 2 ? 48 : -48);
    vl.insertAdjacentHTML("beforeend", `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})"><g style="--d:${(t * 2.4 + .2).toFixed(2)}s"><path d="${VLEAF}"/><path class="h" d="M0 0 C 12 0, 24 0, 34 0"/></g></g>`);
  });
}
$$("#leadRose path").forEach((p, k) => p.style.setProperty("--k", k));
function growVine() {
  const art = $("teamArt"); if (!art || art.classList.contains("grown")) return;
  if (RM) { art.classList.add("grown", "static", "done"); return; }
  void art.offsetWidth; art.classList.add("grown");
  setTimeout(() => art.classList.add("done"), 4800);
}
(function watchVine() {
  const art = $("teamArt"); if (!art) return;
  if (RM || !("IntersectionObserver" in window)) { growVine(); return; }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(growVine, 250); } }, { threshold: .35 });
  io.observe(art);
})();

/* ===== Источники и методика ===== */
const SRC_LESSONS = [1, 2, 3, 5, 6, 7];
function renderSources() {
  const m = tr("src_m"), l = tr("src_s");
  $("srcBody").innerHTML = `<div class="src-grid"><div><h3>${esc(tr("src_m_h"))}</h3><ul>${m.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="hint">${esc(tr("src_note"))}</p></div><div><h3>${esc(tr("src_s_h"))}</h3><ul class="src-links">${l.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a></li>`).join("")}</ul></div></div>`;
}
function openSources() {
  closeDlg();
  setTimeout(() => {
    const d = $("sources"); d.open = true;
    const y = d.getBoundingClientRect().top + window.pageYOffset - hh() - 16;
    try { window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" }); } catch (e) { window.scrollTo(0, y); }
    flashEl(d);
  }, RM ? 0 : 240);
}

/* ===== «Мой финансовый план»: сводка на одной странице, сохраняется в PDF через печать ===== */
function planHTML() {
  const e = x => esc(x), f = x => esc(fmt(x));
  // все расчёты — из finance.js, те же, что в калькуляторах
  const B = FIN.budget(V.inc, V.ess, V.pct), inc = B.income, ess = B.essentials, goal = B.goal, free = B.free;
  const C = FIN.compound(V.s, V.m, V.y, V.r, V.inf, freq()), b = C.total, real = V.inf > 0 && C.finite ? C.real : null;
  const C0 = FIN.compound(V.s, V.m, V.y, V.r, 0, freq());
  const G = FIN.goal(V.gT, V.gN, V.gS, V.gR, V.gF), gp = G.pmt;
  const LN = FIN.loan(V.lS, V.lR, V.lN, loanOpt(ltype(), 0)), lp = LN.first;
  const load = inc > 0 ? FIN.debtLoad(lp + LN.feeMonthly, inc).pct : null;
  const site = ((document.querySelector('link[rel="canonical"]') || {}).href || location.origin + location.pathname).replace(/^https?:\/\//, "").replace(/\/$/, "");
  // рекомендации (до трёх)
  const recs = [];
  if (inc > 0 && free < 0) recs.push(tr("rec_over")); else if (inc > 0 && ess / inc > .6) recs.push(tr("rec_ess"));
  recs.push(goal > 0 ? tr("rec_cushion")(fmt(ess * 3)) : tr("rec_start"));
  if (load !== null && V.lS > 0 && load > 30) recs.push(tr("rec_loan_bad")); else if (load !== null && V.lS > 0 && load > 20) recs.push(tr("rec_loan_mid"));
  if (recs.length < 3 && gp > 0 && inc > 0) recs.push(gp / inc > .5 ? tr("rec_goal_hard") : tr("rec_goal_ok"));
  if (recs.length < 3) recs.push(tr("rec_invest"));
  const row = (k, v, cls) => `<div class="pl-row${cls ? " " + cls : ""}"><span>${e(k)}</span><b>${v}</b></div>`;
  const pct = x => inc > 0 ? ` <small>(${e(pctStr(x / inc * 100))}%)</small>` : "";
  const date = new Date().toLocaleDateString(LOC(), { day: "numeric", month: "long", year: "numeric" });
  return `<div class="plan">
    <div class="pl-head"><img class="pl-logo" src="seed.svg" width="32" height="35" alt=""><div><h2>${e(tr("plan_title"))}</h2><p class="hint">${e(tr("plan_date")(date))}</p></div></div>
    <div class="pl-grid">
      <section><h3>${e(tr("plan_s_budget"))}</h3>${row(tr("plan_income"), f(inc))}${row(tr("plan_ess"), f(ess) + pct(ess))}${row(tr("plan_goals"), f(goal) + pct(goal))}${row(tr("plan_free"), f(free) + pct(free), free < 0 ? "bad" : "")}</section>
      <section><h3>${e(tr("plan_s_cushion"))}</h3>${row(tr("plan_c3"), f(B.cushion3.target))}${row(tr("plan_c6"), f(B.cushion6.target))}<p class="pl-sub">${e(B.cushion3.months != null ? tr("plan_c_time")(B.cushion3.months) : tr("plan_c_none"))}</p></section>
      <section><h3>${e(tr("plan_s_save"))}</h3><p class="pl-sub">${e(tr("plan_save_line")(fmt(V.m), yrStr(V.y), pctStr(V.r)))}</p>${row(tr("plan_total"), f(b), "hl")}${C0.finite && freq() !== "end" ? `<p class="pl-sub">${e(tr("cap_gain")(fmt(C0.capGain)))} · ${e(tr("cap_l"))}: ${e(tr({ month: "cap_m", year: "cap_y", end: "cap_e" }[freq()]))}</p>` : ""}${real !== null ? row(tr("plan_real"), f(real)) : ""}</section>
      <section><h3>${e(tr("plan_s_goal"))}</h3><p class="pl-sub">${e(tr("plan_goal_line")(fmt(V.gT), moStr(V.gN)))}</p>${V.gF > 0 && G.status !== "empty" ? row(tr("g_out_tr") + " (" + pctStr(V.gF) + "%)", f(G.target)) : ""}${gp > 0 ? row(tr("plan_goal_pm"), f(gp), "hl") + (inc > 0 ? `<p class="pl-sub">${tr("goal_share")(e(pctStr(gp / inc * 100)))}</p>` : "") : `<p class="pl-sub">${e(G.status === "empty" ? tr("goal_empty") : tr("plan_goal_done"))}</p>`}</section>
      ${V.lS > 0 ? `<section><h3>${e(tr("plan_s_loan"))}</h3><p class="pl-sub">${e(tr("plan_loan_line")(fmt(V.lS), pctStr(V.lR), moStr(V.lN)))}</p>${row(tr("l_type"), e(tr(LN.type === "diff" ? "l_diff" : "l_ann")))}${row(tr("plan_pay"), f(lp), "hl")}${LN.type === "diff" ? `<p class="pl-sub">${e(tr("l_range")(fmt(LN.last), fmt(LN.first)))}</p>` : ""}${LN.fees > 0 ? row(tr("l_fees"), f(LN.fees)) : ""}${row(tr("plan_over"), f(LN.over))}${row(tr("l_apr"), e(LN.apr === null ? tr("l_apr_na") : tr("l_apr_v")(pctStr(LN.apr))))}${load !== null ? row(tr("plan_load"), e(pctStr(load)) + "%", load > 30 ? "bad" : "") : ""}</section>` : ""}
    </div>
    <section class="pl-recs"><h3>${e(tr("plan_s_recs"))}</h3><ol>${recs.slice(0, 3).map(x => `<li>${e(x)}</li>`).join("")}</ol></section>
    <p class="pl-foot">${e(tr("plan_note"))} · ${e(site)}</p>
  </div>`;
}
function openPlan() {
  openIdx = -1; openGl = -1; closeTerm();
  $("dbody").innerHTML = `<button type="button" class="dl-x" id="dx" aria-label="${esc(tr("a_close"))}"><svg class="ic"><use href="#i-x"/></svg></button>${planHTML()}<div class="gl-nav no-print"><button type="button" class="btn" id="planPrint"><svg class="ic"><use href="#i-doc"/></svg><span>${esc(tr("plan_print"))}</span></button><button type="button" class="btn ghost" id="planClose">${esc(tr("l_btn_close"))}</button></div><p class="hint no-print">${esc(tr("plan_hint"))}</p>`;
  $("dx").addEventListener("click", closeDlg); $("planClose").addEventListener("click", closeDlg);
  $("planPrint").addEventListener("click", printPlan);
  dlg.classList.add("wide-dlg"); showDlg();
}
function printPlan() {
  $("printArea").innerHTML = planHTML();
  root.classList.add("printing");
  const done = () => { root.classList.remove("printing"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(done, 1500); }, 60);
}
$("planBtn").addEventListener("click", openPlan);
dlg.addEventListener("close", () => dlg.classList.remove("wide-dlg"));

/* ===== Общая перерисовка ===== */
function renderMoney() { refreshFields(); $("rate").value = nf(rate()); calc1(); calc2(); calcGoal(); calcLoan(); quiz(false); gloss(); if (openIdx >= 0 && dlg.open) openL(openIdx); else if (openGl >= 0 && dlg.open) openGloss(openGl); }
function renderAll() { glChips();
  curPaint();
  renderMoney(); lessons(); rvRender(); updChars(); startRender(); achRender(); renderSources();
  requestAnimationFrame(() => { allSegs(); moveInd(); buildVine(); });
  if (!$("iosHint").hidden) renderInstallHint();
}
function curPaint() {
  $$("#cur button").forEach(x => { const on = x.dataset.c === cur; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
  $("setCur").textContent = cur;
}
$$("#cur button").forEach(b => b.addEventListener("click", () => switchCur(b.dataset.c)));

/* ===== Запуск =====
   Работа разбита на короткие шаги, чтобы браузер успевал отрисовать страницу и не «подвисал» на слабых телефонах. */
const later = f => setTimeout(f, 0);
applyTheme(store.theme || DEF_THEME);
bindFields();
applyLang();
setCTab(store.ctab);
curPaint();
root.style.setProperty("--hh", hh() + "px");
root.classList.add("ready");
onScroll();
later(() => {
  refreshFields(); calc1(); calc2(); calcGoal(); calcLoan(); startRender(); achRender();
  later(() => {
    lessons(); glChips(); gloss(); quiz(false); rvRender(); updChars(); renderSources();
    initing = false;
    later(() => {
      setupReveal(); onScroll();
      const h = location.hash.slice(1);
      if (SECS.includes(h) && h !== "home") { goTo(h, false); window.addEventListener("load", () => { if (!userScrolled) goTo(h, false); }, { once: true }); }
      requestAnimationFrame(() => { allSegs(); moveInd(); buildVine(); });
      (window.requestIdleCallback || (f => setTimeout(f, 300)))(() => rvLoad());
    });
  });
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { allSegs(); moveInd(); buildVine(); root.style.setProperty("--hh", hh() + "px"); });
window.addEventListener("load", buildVine);
