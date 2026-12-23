"""Run from the repository root with Python and Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree, ignore_patterns
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    root = Path(tmp) / 'Medtest'
    copytree('.', root, ignore=ignore_patterns('.git'))
    server = ThreadingHTTPServer(('127.0.0.1', 0),
                                 partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = browser.new_page(viewport={'width': 360, 'height': 750}, has_touch=True)
    p.set_default_timeout(6000)
    p.goto(f'http://127.0.0.1:{server.server_port}/Medtest/')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.set_input_files('#file', 'example.txt')
    p.click('.primary')
    p.locator('.answer').first.click()
    saved = p.evaluate('localStorage.medtest')

    def taps(x, count):
        for _ in range(count):
            p.touchscreen.tap(x, 735)

    app = root / 'app.js'
    original = app.read_text()
    for version, x in enumerate([345, 15], 1):
        app.write_text(original + f'\nwindow.build = {version};')
        if version == 2:
            sw = root / 'sw.js'
            sw.write_text(sw.read_text().replace('medtest-', 'medtest-next-'))
        taps(x, 4)
        assert not p.locator('.update-notice').count()
        with p.expect_navigation(timeout=8000):
            taps(x, 1)
        assert p.evaluate('window.build') == version
        assert p.evaluate('localStorage.medtest') == saved
    p.context.set_offline(True)
    taps(345, 5)
    p.get_by_text('Обновление не удалось', exact=False).wait_for()
    p.reload()
    assert p.evaluate('window.build') == 2
    assert p.evaluate('localStorage.medtest') == saved
    server.shutdown()
    print('Update PASS')
