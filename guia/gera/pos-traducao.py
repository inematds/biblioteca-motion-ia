#!/usr/bin/env python3
"""Ajustes nas cópias EN/ES depois de cada rodada do traduz-pagina-codex.py (que não traduz <pre> nem <script>).
Uso: python3 guia/gera/pos-traducao.py   (na raiz do repo). Idempotente."""
import html, re
from pathlib import Path

G = Path(__file__).resolve().parent.parent
T = {
    'en': {
        'js': {"'Tema claro'": "'Light theme'", "'Tema escuro'": "'Dark theme'", "'Copiado'": "'Copied'",
               "'Pedido copiado.'": "'Prompt copied.'", "'Selecione o texto e copie'": "'Select the text and copy it'"},
        'troca': [
            ('Open the <a', 'Open <a'), ('</a> or the <a', '</a> or <a'),
            ('"Copy my style".', '"Copiar meu estilo" ("Copy my style"; the styles tab is in Portuguese).'),
            ('The styles tab works right in the browser: ', 'The styles tab works right in the browser (its labels are in Portuguese): '),
            ('biblioteca-motion-ia#readme', 'biblioteca-motion-ia/blob/main/README.en.md'),
        ],
        'sempre': [('For each client, it builds', 'For each client, you build'),
                   ('The cutter test: the sentence with "I messed up, again"', 'The cutter test (recorded in Portuguese): the sentence with "errei, de novo" ("I messed up, again")'),
                   ('In the cutter\'s controlled test, the sentence "I messed up, again"', 'In the cutter\'s controlled test (recorded in Portuguese), the sentence "errei, de novo" ("I messed up, again")')],
    },
    'es': {
        'js': {"'Tema claro'": "'Tema claro'", "'Tema escuro'": "'Tema oscuro'", "'Copiado'": "'Copiado'",
               "'Pedido copiado.'": "'Pedido copiado.'", "'Selecione o texto e copie'": "'Selecciona el texto y cópialo'"},
        'troca': [
            ('Abre el <a', 'Abre <a'), ('</a> o el <a', '</a> o <a'),
            ('"Copiar mi estilo".', '"Copiar meu estilo" (la pestaña de estilos está en portugués: "Copiar mi estilo").'),
            ('La pestaña de estilos funciona directo en el navegador: ', 'La pestaña de estilos funciona directo en el navegador (sus textos están en portugués): '),
            ('biblioteca-motion-ia#readme', 'biblioteca-motion-ia/blob/main/README.es.md'),
        ],
        'sempre': [('un pedido lista', 'un pedido listo'), ('Arma para cada cliente', 'Armas para cada cliente'),
                   ('La prueba del cortador: la frase con "me equivoqué, otra vez"', 'La prueba del cortador (grabada en portugués): la frase con "errei, de novo" ("me equivoqué, otra vez")'),
                   ('se quitaron la frase "me equivoqué, otra vez"', 'se quitaron la frase "errei, de novo" ("me equivoqué, otra vez", grabada en portugués)'),
                   ('Copiar la instrucción', 'Copiar el pedido'), ('una instrucción', 'un pedido'), ('una solicitud', 'un pedido'),
                   ('esta solicitud', 'este pedido'), ('esta instrucción', 'este pedido'), ('la instrucción', 'el pedido'),
                   ('la solicitud', 'el pedido'), ('La instrucción', 'El pedido'), ('La solicitud', 'El pedido')],
    },
}
for l, t in T.items():
    f = G / l / 'index.html'; s = f.read_text()
    s = s.replace('../assets/banner.jpg', f'../assets/banner-{l}.jpg').replace('../assets/banner-grade.jpg', f'../assets/banner-grade-{l}.jpg')
    for a, b in t['troca']:
        if b not in s: s = s.replace(a, b)
    for a, b in t.get('sempre', []): s = s.replace(a, b)
    for a, b in t['js'].items(): s = s.replace(a, b)
    ped = (G / 'gera' / f'pedido-{l}.txt').read_text().strip()
    s = re.sub(r'(<pre id="pedidoTxt">).*?(</pre>)', lambda m: m.group(1) + html.escape(ped, quote=False) + m.group(2), s, flags=re.S)
    nota = ' (in Portuguese)' if l == 'en' else ' (en portugués)'
    s = re.sub(r'(PLAYBOOK\.md"[^>]*>[^<]*</a>)(?! \()', lambda m: m.group(1) + nota, s)
    f.write_text(s); print(l, 'ok')
