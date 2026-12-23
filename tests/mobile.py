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
    assert p.locator('.row').count() == 0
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
    stats = p.locator('.stats strong')
    assert stats.all_text_contents() == ['0', '0', '—']
    assert advance.is_disabled()
    p.get_by_text('Две', exact=True).click()
    p.get_by_text('Четыре', exact=True).click()
    assert p.locator(':checked').count() == 1
    advance.click()
    assert stats.all_text_contents() == ['1', '0', '100%']
    assert 'Верно!' in p.inner_text('article')
    advance.click()
    assert p.locator('input[type=checkbox]').count() == 4
    p.get_by_text('Лучевая', exact=True).click()
    saved = p.evaluate('localStorage.medtest')
    p.evaluate('localStorage.medtest = JSON.stringify([...decks, {demo:true, name:"Анатомия человека"}])')
    p.reload()
    assert p.locator('.row').count() == 1
    assert p.evaluate('localStorage.medtest') == saved
    p.locator('.row button').first.click()
    assert p.locator(':checked').count() == 1
    advance.click()
    assert stats.all_text_contents() == ['1', '1', '50%']
    assert 'Проверено 2 из 2' in p.inner_text('article')
    assert 'Ошибка' in p.inner_text('article')
    assert p.locator('.good').count() == 2
    advance.click()
    assert p.inner_text('h1') == '50%'
    p.click('#retry')
    assert stats.all_text_contents() == ['0', '0', '—']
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
    for line in ['Первый вопрос', '- А', '\u200b＋ Б', 'Второй вопрос', '+ В', '- Г', '+ Д']:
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
    p.click('#back')
    p.set_input_files('#file', dict(name='bad.docx',mimeType='application/octet-stream',buffer=b'bad'))
    p.wait_for_selector('[role=alert]')
    assert p.locator('#load').is_visible()
    p.set_input_files('#file', 'example.docx')
    p.wait_for_selector('form')
    print('Import recovery PASS')
    p.set_viewport_size({'width': 360, 'height': 480})
    p.set_input_files('#file', 'example.txt')
    p.uncheck('input[name=mix]')
    advance.click()
    def button_position():
        box = advance.bounding_box()
        assert 0 < box['y'] <= 480 - box['height']
        return box['y']
    bottom = button_position()
    p.locator('.answer').first.click()
    advance.click()
    assert button_position() == bottom and p.evaluate('scrollY') == 0
    advance.click()
    assert button_position() == bottom and p.evaluate('scrollY') == 0
    p.click('#back')
    long_test = 'Вопрос\n+ Верно\n' + '- Длинный вариант ответа\n' * 12
    p.set_input_files('#file', dict(name='long.txt',mimeType='text/plain',buffer=long_test.encode()))
    advance.click()
    assert button_position() == bottom
    p.evaluate('window.scrollTo(0, document.body.scrollHeight)')
    offset = p.evaluate('scrollY')
    assert offset > 0
    p.locator('.answer').last.click()
    assert p.evaluate('scrollY') == offset
    advance.click()
    assert p.evaluate('scrollY') == offset and button_position() == bottom
    assert p.locator('.answer').last.evaluate('el => el.getBoundingClientRect().bottom <= document.querySelector(".quiz-actions").getBoundingClientRect().top')
    print('Fixed quiz controls PASS')
