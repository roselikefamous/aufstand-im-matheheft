#!/usr/bin/env python3
"""Baut aus src/ eine einzige Spielseite: docs/index.html und docs/spiel.html (gleicher Inhalt, spiel.html
lädt der Zwei-Spieler-Modus) sowie matheheft.war für Tomcat."""
import base64, zipfile
from pathlib import Path

R = Path(__file__).resolve().parent
S = {n: (R / 'src' / n).read_text('utf-8') for n in ('head.html', 'logic.js', 'bot.js', 'view.js')}
FONTS = (('Caveat Brush', 'caveat-brush-latin-400-normal.woff2'), ('Patrick Hand', 'patrick-hand-latin-400-normal.woff2'), ('Caveat Kyr', 'caveat-kyr.woff2'))
fonts = '<style>' + ''.join(
    '@font-face{font-family:"%s";font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}'
    % (name, base64.b64encode((R / 'fonts' / file).read_bytes()).decode()) for name, file in FONTS) + '</style>'
html = S['head.html'].replace('<!--FONTS-->', fonts, 1) + S['logic.js'] + S['bot.js'] + '</script>\n<script>\n' + S['view.js']

(R / 'docs').mkdir(exist_ok=True)
for name in ('index.html', 'spiel.html'):
    (R / 'docs' / name).write_text(html, 'utf-8')
with zipfile.ZipFile(R / 'matheheft.war', 'w', zipfile.ZIP_DEFLATED) as z:
    for name in ('index.html', 'spiel.html'):
        z.write(R / 'docs' / name, name)
    z.write(R / 'WEB-INF' / 'web.xml', 'WEB-INF/web.xml')
print('Fertig: docs/index.html, docs/spiel.html und matheheft.war')
