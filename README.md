# Капитал Без Суеты (Calm Capital / Shoshmasdan Kapital)

Образовательный сайт о личных финансах для студентов и молодых специалистов Узбекистана. Три языка (RU / UZ / EN), работает без интернета как приложение (PWA).

Это статический сайт на чистом HTML, CSS и JavaScript. Фреймворков и транспиляции нет: браузер получает те же файлы, что лежат в репозитории. Node.js нужен только для проверок и сборки `dist/`.

## Что на сайте

**Главная (`index.html`)** — одна длинная страница с разделами:
- первый экран с гравюрой сада и прикидкой накоплений: взнос и срок меняются ползунками, плоды на дереве показывают долю процентов;
- «С чего начать?» — два вопроса, после них сайт предлагает инструмент и урок;
- калькуляторы на вкладках: сложный процент (график по годам, инфляция, капитализация, три сценария), бюджет и подушка безопасности, цель, кредит (аннуитет и дифференцированный, ПСК, досрочное погашение);
- «Поделиться расчётом» (ссылка с теми же цифрами) и «Мой финансовый план» для печати и PDF;
- «Источники и методика»: формулы, ссылки на официальные источники, дата проверки;
- 8 уроков с чек-листами и подсказками терминов, достижения;
- квиз из 10 ситуаций, глоссарий из 18 терминов с поиском и фильтром;
- команда проекта и отзывы.

**Дерево капитала (`tree.html`)** — история на прокрутке с 3D-деревом (Three.js): шесть этапов роста, панель «Ваше дерево» с теми же расчётами, вращение и выбор качества графики. `Shift+G` или кнопка в подвале включают режим «Под капотом» (Blueprint): каркас, тепловая карта и диагностика сцены.

**Настройки:** язык, тема (авто / светлая / тёмная), валюта (UZS / USD) и курс. Всё хранится в `localStorage` под ключом `kbs`.

## Требования

- Node.js 20 или новее (проверено на 22) и npm.
- Для `npm run test:e2e` и `npm run lighthouse`: установленный Chrome, Edge или Chromium. Отдельный браузер скачивать не нужно. Если он стоит в нестандартном месте, укажите путь в переменной `CHROME`.

## Установка и запуск

```bash
npm ci          # зависимости для проверок (линтер, браузерные тесты, Lighthouse)
npm start       # сайт из исходников: http://127.0.0.1:8765/tests/
```

Порт и адрес меняются переменными `PORT` и `HOST`. Путь `/tests/` повторяет адрес сайта на GitHub Pages; его задаёт `<base>` в `404.html` (или переменная `BASE_PATH`). Сайт можно открыть и любым статическим сервером из корня репозитория, например `python -m http.server`. Двойной клик по `index.html` не подойдёт: service worker и модули работают только по `http(s)`.

## Команды

| Команда | Что делает |
|---|---|
| `npm start` | локальный сервер из исходников (с теми же заголовками безопасности и сжатием, что на хостинге) |
| `npm run build` | production-сборка в `dist/` (см. ниже) |
| `npm run serve:dist` | локальный сервер из `dist/` |
| `npm run lint` | ESLint по всему коду, кроме `vendor/` |
| `npm test` | юнит-тесты: финансовые формулы, список файлов офлайн-режима, сборка |
| `npm run test:e2e` | сценарии в браузере: калькуляторы, валюты, квиз, глоссарий, уроки, языки, отзывы, мобильное меню, Blueprint, 404, проверка доступности axe-core (WCAG 2.1 AA). `npm run test:e2e -- dist` проверяет сборку |
| `npm run lighthouse` | Lighthouse по главной и дереву (мобильный и настольный профиль) на сборке `dist/`; отчёты в `.lighthouse/` |
| `npm run check` | линтер, юнит-тесты и сборка одной командой |

Форматтера в проекте нет намеренно: прогон Prettier переписал бы почти каждую строку и спрятал бы настоящие изменения в истории. Единые отступы и переводы строк задаёт `.editorconfig`, ошибки ловит ESLint.

## Сборка

`npm run build` ничего не транспилирует. Он:
1. копирует в `dist/` только файлы сайта, без тестов, скриптов, `node_modules` и заметок;
2. подставляет адрес сайта (`SITE_URL`) в `canonical`, `og:url`, `og:image`, `robots.txt`, `sitemap.xml` и в `<base>` страницы 404;
3. при заданных переменных подставляет подключение к отзывам и не пропускает секретный ключ Supabase;
4. проверяет, что каждый файл, на который ссылаются страницы, манифест и service worker, есть в сборке. Если какого-то нет, сборка падает.

## Переменные окружения

Задаются в окружении или в файле `.env` в корне (шаблон — `.env.example`; `.env` в git не попадает). Все необязательные.

| Переменная | Значение по умолчанию | Назначение |
|---|---|---|
| `SITE_URL` | `https://s1zen888.github.io/tests/` | публичный адрес сайта, `https://…/` |
| `SITE_LASTMOD` | дата сборки | `<lastmod>` в `sitemap.xml`, формат `ГГГГ-ММ-ДД` |
| `REVIEWS_URL` | из `script.js` | адрес проекта Supabase `https://<проект>.supabase.co`; `off` — демо-режим |
| `REVIEWS_KEY` | из `script.js` | публичный ключ Supabase (`sb_publishable_…` или `anon`) |
| `PORT`, `HOST` | `8765`, `127.0.0.1` | для `npm start` |
| `CHROME` | ищется сам | путь к Chrome/Edge для e2e и Lighthouse |

## Деплой

### Как сейчас: GitHub Pages из ветки

Сайт https://s1zen888.github.io/tests/ публикуется прямо из ветки `main` (Settings → Pages → Deploy from a branch → `main` / root). Исходники уже настроены на этот адрес, сборка не нужна. `.github/workflows/ci.yml` на каждый push и pull request запускает линтер, юнит-тесты, сборку, e2e и `npm audit`.

### GitHub Pages через Actions

`.github/workflows/deploy.yml` собирает `dist/`, проверяет его в браузере и публикует на Pages. Пока он запускается только вручную (Actions → Deploy → Run workflow), чтобы не конфликтовать с публикацией из ветки. Чтобы перейти на него:
1. **Settings → Pages → Source: GitHub Actions**, затем в `deploy.yml` добавьте `push: branches: [main]` в `on:`.
2. **Settings → Secrets and variables → Actions → Variables:** при необходимости добавьте `SITE_URL`. Без неё берётся адрес Pages этого репозитория. Там же задаются `REVIEWS_URL` и `REVIEWS_KEY`. Это переменные, а не секреты: публичный ключ всё равно виден в коде сайта.

### Любой другой статический хостинг

Выполните `npm run build` с нужным `SITE_URL` и выложите содержимое `dist/`. Страница `404.html` должна отдаваться на несуществующие адреса (на Netlify, Cloudflare Pages и Vercel это работает само).

### Заголовки безопасности

Политика безопасности контента (CSP) задана в `<meta>` каждой страницы. Скрипты загружаются только с самого сайта, сетевые запросы идут только к `*.supabase.co`. GitHub Pages не даёт настраивать HTTP-заголовки. На хостинге, где это можно, добавьте:

```
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Strict-Transport-Security: max-age=31536000
```

Локальный сервер `npm start` уже отдаёт первые четыре.

## Отзывы (Supabase)

GitHub Pages только раздаёт файлы, поэтому общие отзывы хранятся в Supabase. Без подключения раздел работает в демо-режиме: отзывы сохраняются только в браузере посетителя, и сайт честно об этом пишет. Если база недоступна, сайт показывает сообщение и кнопку «Повторить».

### Подключение

1. Создайте проект на [supabase.com](https://supabase.com) (тариф Free).
2. В **SQL Editor** выполните:

```sql
create table public.reviews (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null default '' check (char_length(name) <= 40),
  rating     smallint not null check (rating between 1 and 5),
  text       text not null default '' check (char_length(text) <= 500),
  lang       text not null default 'ru' check (lang in ('ru','en','uz')),
  reply      text check (char_length(reply) <= 1000)
);

-- читать могут все, добавлять — только новые записи; менять и удалять посетители не могут
alter table public.reviews enable row level security;
create policy "reviews_read"   on public.reviews for select to anon using (true);
create policy "reviews_insert" on public.reviews for insert to anon with check (true);
revoke all on public.reviews from anon;
grant select on public.reviews to anon;
grant insert (name, rating, text, lang) on public.reviews to anon;

-- не больше 20 отзывов в минуту на весь сайт
create or replace function public.reviews_rate_limit() returns trigger
language plpgsql as $$
begin
  if (select count(*) from public.reviews where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'rate limit';
  end if;
  return new;
end $$;
create trigger reviews_rate_limit before insert on public.reviews
  for each row execute function public.reviews_rate_limit();
```

3. **Project Settings → API:** скопируйте Project URL и публичный ключ (`anon` или `publishable`). Секретный ключ (`service_role` / `secret`) на сайт не ставьте никогда: сборка его не пропустит.
4. Передайте их сборке через `REVIEWS_URL` и `REVIEWS_KEY` (переменные репозитория или `.env`). Можно и вписать прямо в `REVIEWS_CFG` в начале `script.js`.

Ответ команды на отзыв пишется в колонку `reply` в **Table Editor → reviews**. Посетители эту колонку заполнить не могут. Там же удаляются неподходящие отзывы.

Публичный ключ виден в коде сайта, так и задумано. Защиту обеспечивают правила доступа (RLS) выше.

## Безопасность

- Пользовательский текст выводится как текст, а не HTML. Отзывы очищаются от управляющих и скрытых символов, длина ограничена и на сайте, и в базе.
- От спама защищают поле-ловушка для ботов, пауза 60 секунд между отзывами и ограничение частоты в базе.
- Данные из ссылок и `localStorage` проверяются и ограничиваются. Испорченные значения не ломают страницу (это покрыто e2e-тестом).
- Внешние ссылки открываются с `rel="noopener noreferrer"`. Запросы к Supabase идут без cookies и без `Referer`.
- Секретов в репозитории нет. `npm audit` проверяется в CI.

## Офлайн-режим

`sw.js` кэширует файлы из списка `CORE`. Страницы всегда сначала запрашиваются из сети, копия используется только без интернета. Если меняете CSS или JS:
1. увеличьте `?v=N` у файла в HTML;
2. обновите запись в `CORE`;
3. поднимите `CACHE = "kbs-vN"`.

Тест `tests/sw.test.mjs` упадёт, если версии в HTML и `CORE` разойдутся.

## Структура

| Путь | Назначение |
|---|---|
| `index.html`, `script.js`, `style.css`, `init.js` | главная: разметка, логика, стили, тема и язык до первой отрисовки |
| `finance.js` | финансовые формулы, общие для обеих страниц; покрыты юнит-тестами |
| `tree.html`, `tree.js`, `tree3d.js`, `tree.css`, `tree-init.js` | страница «Дерево капитала» и 3D-сцена |
| `blueprint.js` | режим «Под капотом», грузится по требованию |
| `404.html` | страница «не найдено» |
| `sw.js`, `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`, `seed.svg` | PWA и иконки |
| `og.png`, `robots.txt`, `sitemap.xml` | превью ссылок и поисковики |
| `valley.webp`, `valley-small.webp`, `orchard.webp` | панорама главной и фон квиза |
| `fonts/` | Onest и Source Serif 4 (OFL, тексты лицензий рядом) |
| `vendor/` | Three.js r170 (MIT, `vendor/three-LICENSE.txt`) |
| `scripts/` | сервер, сборка, Lighthouse |
| `tests/` | юнит- и e2e-тесты |

## Как обновлять даты проверки

Перепроверив цифры в уроках, поменяйте строку `src_checked` («Проверено: декабрь 2026») в `script.js` на всех трёх языках. Дата в `sitemap.xml` ставится при сборке сама.

## Команда

- **Teamlead:** Хусаинова Сафина
- **Dev:** Кари-Якубов Амир
- **Designer:** Ирисбекова Самина
- **Analyst:** Максудов Умар

Техподдержка: [@ss1zenxxx](https://t.me/ss1zenxxx) в Telegram.
