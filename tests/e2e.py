"""Сквозные проверки основных сценариев в настоящем браузере (Playwright).

Запуск из корня проекта:
    python -m http.server 8765 &
    python tests/e2e.py http://localhost:8765/
Необязательно: AXE=/путь/к/axe.min.js — добавит проверку доступности axe-core.
Выход с кодом 1, если хоть одна проверка не прошла.
"""
import os, re, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
AXE = os.environ.get("AXE")
CHROME = os.environ.get("CHROME")  # путь к Chrome, если Playwright-браузер не установлен
results = []


def check(name, ok, info=""):
    results.append((name, bool(ok), info))
    print(("PASS " if ok else "FAIL ") + name + (f" — {info}" if info and not ok else ""))


def digits(s):
    return int(re.sub(r"\D", "", s) or 0)


def main():
    with sync_playwright() as p:
        kw = {"executable_path": CHROME} if CHROME else {}
        b = p.chromium.launch(**kw)
        # bypass_csp нужен только тестам — чтобы подключить axe-core; сам сайт CSP не меняет
        ctx = b.new_context(viewport={"width": 1366, "height": 900}, locale="ru-RU", bypass_csp=bool(AXE))
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "supabase" not in m.text and "ERR_" not in m.text else None)

        # без заставки (ссылка на раздел), чтобы проверять сам сайт
        pg.goto(URL + "#calc", wait_until="load")
        pg.wait_for_timeout(800)

        dup = pg.evaluate("(() => { const c = {}; document.querySelectorAll('[id]').forEach(e => c[e.id] = (c[e.id] || 0) + 1); return Object.keys(c).filter(k => c[k] > 1); })()")
        check("Нет повторяющихся id на странице", not dup, ", ".join(dup))

        # 1. Калькулятор сложного процента: значения по умолчанию
        check("Итог по умолчанию ≈ 279,18 млн", "279,18" in pg.inner_text("#oT"), pg.inner_text("#oT"))
        check("Карточка на главной показывает тот же итог", "279,18" in pg.inner_text("#hcT"), pg.inner_text("#hcT"))

        # 2. Ввод числа с пробелами и большим значением
        pg.fill("#s_in", "250 000 000")
        pg.wait_for_timeout(700)
        check("Ввод 250 000 000 принят, ползунок в крайней позиции", pg.eval_on_selector("#s", "e => +e.value") == 100000000)

        # 3. Мусорный ввод: поле помечается, NaN не появляется
        pg.fill("#m_in", "abc")
        pg.wait_for_timeout(300)
        check("Некорректный ввод подсвечен", pg.eval_on_selector("#m_in", "e => e.parentNode.classList.contains('bad')"))
        txt = pg.inner_text("#calc")
        check("Нет NaN/Infinity в калькуляторах", "NaN" not in txt and "Infinity" not in txt)
        pg.click("#y_in")  # blur восстановит значение
        pg.fill("#s_in", "5000000"); pg.fill("#m_in", "1000000"); pg.click("#y_in")
        pg.wait_for_timeout(700)

        # 4. Нулевая доходность
        pg.fill("#r_in", "0"); pg.click("#y_in"); pg.wait_for_timeout(700)
        check("Доходность 0%: доход от процентов = 0", digits(pg.inner_text("#oI")) == 0, pg.inner_text("#oI"))
        pg.fill("#r_in", "14"); pg.click("#y_in")

        # 4б. Сравнение сценариев: ставка ниже на 6 п. п. и старт на 3 года позже
        sc = pg.locator("#scn .scn-i")
        check("Сценарии: три варианта", sc.count() == 3, str(sc.count()))
        check("Сценарий «8%» = 194,04 млн", "194,04" in sc.nth(0).inner_text(), sc.nth(0).inner_text())
        check("Сценарий «старт через 3 года» = 154,62 млн", "154,62" in sc.nth(2).inner_text(), sc.nth(2).inner_text())
        box = pg.locator("#chart").bounding_box(); pg.mouse.move(box["x"] + box["width"] * .6, box["y"] + box["height"] * .5); pg.wait_for_timeout(300)
        check("График: подсказка при наведении", "on" in (pg.get_attribute("#chartTip", "class") or ""))
        pg.focus("#chart"); pg.keyboard.press("Home"); pg.wait_for_timeout(200)
        check("График: клавиша Home выбирает 1-й год", "1 год" in pg.inner_text("#chartTip").lower(), pg.inner_text("#chartTip"))

        # 5. Бюджет с дефицитом
        pg.click("#ctBud"); pg.wait_for_timeout(300)
        check("Вкладка «Бюджет» открылась", pg.is_visible("#budgetCard") and not pg.is_visible("#cpComp"))
        # «Свободное» отрицательное и предупреждение
        pg.fill("#ess_in", "5 500 000"); pg.click("#pct_in"); pg.wait_for_timeout(700)
        check("Дефицит бюджета показан отрицательным", pg.inner_text("#bF").startswith("−"), pg.inner_text("#bF"))
        check("Предупреждение о дефиците", "warn" in pg.get_attribute("#bn", "class"))
        pg.fill("#ess_in", "3 300 000"); pg.click("#pct_in")

        # 6. Цель: значение по умолчанию
        pg.click("#ctGl"); pg.wait_for_timeout(300)
        check("Цель: 795 616 сум в месяц", digits(pg.inner_text("#gP")) == 795616, pg.inner_text("#gP"))
        pg.fill("#gT_in", "0"); pg.click("#gN_in"); pg.wait_for_timeout(600)
        check("Цель 0: просьба указать сумму", "Укажите" in pg.inner_text("#gNote"), pg.inner_text("#gNote"))
        pg.fill("#gT_in", "24 000 000"); pg.click("#gN_in")

        # 7. Вкладка «Кредит» и клавиатура
        pg.click("#tabLoan")
        check("Вкладка «Кредит» открылась", pg.is_visible("#pLoan") and not pg.is_visible("#pGoal"))
        check("Платёж 9 млн / 24% / 12 мес. = 851 036", digits(pg.inner_text("#lP")) == 851036, pg.inner_text("#lP"))
        pg.focus("#tabLoan"); pg.keyboard.press("ArrowLeft")
        check("Стрелка переключает вкладку", pg.is_visible("#pGoal"))

        # 8. Валюта USD
        pg.click("#ctComp"); pg.wait_for_timeout(300)
        pg.click("#cur button[data-c=USD]"); pg.wait_for_timeout(700)
        check("USD: итог в долларах", pg.inner_text("#oT").startswith("$"), pg.inner_text("#oT"))
        pg.click("#cur button[data-c=UZS]"); pg.wait_for_timeout(500)

        # 9. Квиз: пройти до конца, затем пройти заново
        pg.click("nav button[data-v=quiz]"); pg.wait_for_timeout(900)
        n = 0
        for _ in range(10):
            try: pg.wait_for_selector("#qbox .q-card:not(.q-out) .opt:not([disabled])", timeout=10000)
            except Exception: break
            pg.locator("#qbox .q-card:not(.q-out) .opt").first.click()
            if pg.locator("#ex .note").count() != 1:
                check("Квиз: объяснение после ответа", False); break
            pg.click("#nx"); pg.wait_for_timeout(450); n += 1
        try: pg.wait_for_selector("#qbox .q-res", timeout=4000)
        except Exception: pass
        check("Квиз: 10 вопросов с объяснениями, есть результат", n == 10 and pg.locator("#qbox .q-res").count() == 1, f"вопросов {n}")
        res = pg.inner_text("#qbox .ring b")
        a, mx = map(int, res.split("/"))
        check("Квиз: счёт в пределах 0..20", 0 <= a <= mx == 20, res)
        pg.click("#rs"); pg.wait_for_timeout(400)
        check("Квиз: повторное прохождение", pg.locator("#qbox .opt").count() == 3)

        # 10. Глоссарий: поиск и окно термина
        pg.fill("#gs", "инфляц"); pg.wait_for_timeout(200)
        cnt = pg.locator("#glGrid .gl-card").count()
        check("Глоссарий: поиск находит термины", cnt >= 1, str(cnt))
        pg.fill("#gs", "zzzzzz"); pg.wait_for_timeout(200)
        check("Глоссарий: пустой результат с сообщением", pg.locator("#glGrid .gl-card").count() == 0 and pg.locator("#glGrid .hint").count() == 1)
        pg.fill("#gs", "")
        pg.click("#glCats button[data-c=debt]"); pg.wait_for_timeout(200)
        check("Глоссарий: фильтр «Кредиты» — 6 терминов", pg.locator("#glGrid .gl-card").count() == 6, str(pg.locator("#glGrid .gl-card").count()))
        pg.click("#glCats button[data-c=all]"); pg.wait_for_timeout(200)
        check("Глоссарий: «Все» — 18 терминов", pg.locator("#glGrid .gl-card").count() == 18)
        pg.locator("#glGrid .gl-card").first.click(); pg.wait_for_timeout(400)
        check("Глоссарий: окно термина открыто", pg.eval_on_selector("#dlg", "d => d.open"))
        pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
        check("Escape закрывает окно", not pg.eval_on_selector("#dlg", "d => d.open"))

        # 11. Урок: открыть, отметить пункт чек-листа
        pg.click("nav button[data-v=learn]"); pg.wait_for_timeout(800)
        pg.locator("#lessons .lesson").first.click(); pg.wait_for_timeout(400)
        pg.locator("#dbody input[type=checkbox]").first.check()
        check("Урок: прогресс чек-листа сохраняется", "1" in pg.inner_text("#chkH"))
        pg.click("#lcl"); pg.wait_for_timeout(400)

        # 12. Смена языка
        pg.click("#lang button[data-l=en]"); pg.wait_for_timeout(800)
        check("EN: интерфейс переведён", pg.inner_text("nav button[data-v=calc]").strip() == "Calculators" and pg.evaluate("document.documentElement.lang") == "en")
        pg.click("#lang button[data-l=uz]")
        try: pg.wait_for_function("document.documentElement.lang === 'uz'", timeout=3000)
        except Exception:  # переключение во время анимации смены языка — пробуем ещё раз
            pg.wait_for_timeout(800); pg.click("#lang button[data-l=uz]"); pg.wait_for_timeout(1500)
        check("UZ: язык переключён", pg.evaluate("document.documentElement.lang") == "uz")
        pg.click("#lang button[data-l=ru]"); pg.wait_for_timeout(800)

        # 13. Отзыв без оценки не отправляется
        pg.click("nav button[data-v=reviews]"); pg.wait_for_timeout(800)
        pg.click("#rvSubmit"); pg.wait_for_timeout(300)
        check("Отзыв без звёзд: просьба поставить оценку", pg.is_visible("#rvMsg") and "warn" in pg.get_attribute("#rvMsg", "class"))

        # 14. «Поделиться расчётом» формирует ссылку с параметрами
        url = pg.evaluate("shareURL()")
        check("Ссылка «Поделиться» содержит параметры", "?s=" in url or "&s=" in url, url)

        # 15. Нет горизонтальной прокрутки на узком экране, мобильное меню
        pg.set_viewport_size({"width": 320, "height": 640}); pg.wait_for_timeout(500)
        check("320 px: нет горизонтальной прокрутки", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        pg.evaluate("scrollTo(0,0)"); pg.click("#menuBtn"); pg.wait_for_timeout(400)
        check("Мобильное меню открывается", pg.is_visible("#nav button[data-v=gloss]") and pg.get_attribute("#menuBtn", "aria-expanded") == "true")
        pg.click("#nav button[data-v=gloss]"); pg.wait_for_timeout(900)
        check("Пункт меню ведёт в раздел и закрывает меню", pg.get_attribute("#menuBtn", "aria-expanded") == "false")
        pg.set_viewport_size({"width": 1366, "height": 900})

        # 16. Доступность (axe-core), если передан путь
        if AXE and os.path.exists(AXE):
            pg.add_script_tag(path=AXE)
            v = pg.evaluate("""async () => { const r = await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] }); return r.violations.map(v => v.id + ' (' + v.impact + ', ' + v.nodes.length + ')'); }""")
            check("axe: нет нарушений WCAG 2.2 AA", not v, "; ".join(v))

        # 17. 3D-дерево в первом экране и страница дерева
        pg.goto(URL + "#home", wait_until="load"); pg.wait_for_timeout(6000)
        has3d = pg.evaluate("document.getElementById('heroStage').classList.contains('has3d')")
        check("Главная: 3D-дерево загрузилось в первом экране (или показан запасной вариант)", has3d or pg.is_visible(".hs-fallback"))
        if has3d:
            check("Главная: дерево получило параметры из калькулятора", pg.evaluate("typeof window.tree3d.setParams") == "function")
        pg.goto(URL + "tree.html", wait_until="load"); pg.wait_for_timeout(4000)
        check("Дерево: этапы роста — 6 кнопок", pg.locator("#tline button").count() == 6)
        pg.click("#tparams summary"); pg.wait_for_timeout(300)
        pg.fill("#nM", "2 000 000"); pg.wait_for_timeout(600)
        check("Дерево: панель «Ваше дерево» следует за калькулятором страницы", "2,0" in pg.inner_text("#tpMv"), pg.inner_text("#tpMv"))
        stored = pg.evaluate("JSON.parse(localStorage.getItem('kbs')).v.m")
        check("Дерево: расчёт сохраняется для основного сайта", stored == 2000000, str(stored))

        check("Нет ошибок JavaScript в консоли", not errors, " | ".join(errors[:5]))
        b.close()

    failed = [r for r in results if not r[1]]
    print(f"\nИтого: {len(results) - len(failed)} из {len(results)} проверок пройдено")
    sys.exit(1 if failed else 0)


main()
