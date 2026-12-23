"""Run from the repository root with a local server on port 8071."""
import io
from docx import Document
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = browser.new_page(viewport={'width': 360, 'height': 750})
    p.set_default_timeout(4000)
    p.on('pageerror', lambda e: print(e))
    p.goto('http://127.0.0.1:8071/')
    p.wait_for_selector('.ready')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.context.set_offline(True)
    p.reload()
    assert p.locator('.row + .install').count() == 1
    for guide in p.locator('.install details').all():
        guide.locator('summary').click()
        assert guide.locator('ol').is_visible()
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert p.locator('.install details[open]').count() == 2
    p.set_input_files('#file', 'example.docx')
    p.uncheck('input[name=mix]')
    advance = p.locator('.primary')
    advance.click()
    assert p.locator('input[type=radio]').count() == 3
    assert advance.is_disabled()
    p.get_by_text('Две', exact=True).click()
    p.get_by_text('Четыре', exact=True).click()
    assert p.locator(':checked').count() == 1
    advance.click()
    assert 'Верно!' in p.inner_text('article')
    advance.click()
    assert p.locator('input[type=checkbox]').count() == 4
    p.get_by_text('Лучевая', exact=True).click()
    p.reload()
    p.locator('.row button').first.click()
    assert p.locator(':checked').count() == 1
    advance.click()
    assert 'Ошибка' in p.inner_text('article')
    assert p.locator('.good').count() == 2
    advance.click()
    assert p.inner_text('h1') == '50%'
    p.click('#retry')
    for text in ['Локтевая', 'Лучевая']:
        p.get_by_text(text, exact=True).click()
    advance.click()
    advance.click()
    assert p.inner_text('h1') == '100%'
    p.click('#back')
    doc = Document()
    doc.add_paragraph('Выберите два слова', style='List Number')
    for word in ('одно','два','три','четыре','пять','шесть'):
        doc.add_paragraph(word, style='List Number')
    para = doc.add_paragraph('Ответ')
    para.add_run(': «одно»; «шесть»').bold = True
    buf = io.BytesIO()
    doc.save(buf)
    p.set_input_files('#file', dict(name='auto.docx',mimeType='application/octet-stream',buffer=buf.getvalue()))
    advance.click()
    assert p.locator('input[type=checkbox]').count() == 6
    for text in ['одно','шесть','два']:
        p.get_by_text(text,exact=True).click()
    advance.click()
    assert 'Ошибка' in p.inner_text('article')
    p.click('#back')
    p.set_input_files('#file','example.txt')
    advance.click()
    assert p.locator('input[type=radio]').count() == 3
    print('PASS')
    p.click('#back')
    marked = Document()
    for line in ['Первый вопрос', '- А', '+ Б', 'Второй вопрос', '+ В', '- Г', '+ Д']:
        marked.add_paragraph(line)
    buf = io.BytesIO()
    marked.save(buf)
    p.set_input_files('#file', dict(name='marked.docx',mimeType='application/octet-stream',buffer=buf.getvalue()))
    p.uncheck('input[name=mix]')
    advance.click()
    assert p.locator('input[type=radio]').count() == 2
    p.get_by_text('Б', exact=True).click()
    advance.click()
    advance.click()
    assert p.locator('input[type=checkbox]').count() == 3
    for text in ['В', 'Д']:
        p.get_by_text(text, exact=True).click()
    advance.click()
    advance.click()
    assert p.inner_text('h1') == '100%'
    print('Marked DOCX PASS')
