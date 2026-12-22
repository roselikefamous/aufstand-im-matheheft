#!/usr/bin/env python3
"""Baut aus src/ eine einzige docs/index.html (GitHub Pages, Apache) und matheheft.war (Tomcat)."""
import base64, re, zipfile
from pathlib import Path

R = Path(__file__).resolve().parent
S = {n: (R / 'src' / n).read_text('utf-8') for n in ('head.html', 'logic.js', 'bot.js', 'view.js')}
view = '\n'.join(l for l in S['view.js'].split('\n') if 'window.__t = ' not in l)  # Testzugang entfernen
html = S['head.html'] + S['logic.js'] + S['bot.js'] + '</script>\n<script>\n' + view

fonts = ''.join(
    '@font-face{font-family:"%s";font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}'
    % (name, base64.b64encode((R / 'fonts' / file).read_bytes()).decode())
    for name, file in (('Caveat Brush', 'caveat-brush-latin-400-normal.woff2'), ('Patrick Hand', 'patrick-hand-latin-400-normal.woff2')))
html = re.sub(r'<link[^>]*googleapis[^>]*>\n?', '', html).replace('<style>', '<style>' + fonts + '</style>\n<style>', 1)

(R / 'docs').mkdir(exist_ok=True)
(R / 'docs' / 'index.html').write_text(html, 'utf-8')
with zipfile.ZipFile(R / 'matheheft.war', 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(R / 'docs' / 'index.html', 'index.html')
    z.write(R / 'WEB-INF' / 'web.xml', 'WEB-INF/web.xml')
print('Fertig: docs/index.html und matheheft.war')
