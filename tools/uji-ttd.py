#!/usr/bin/env python3
"""Uji browser js/ttd-ukk.js: gambar di layar, foto berlatar abu, kanvas kosong (butuh Playwright)."""
import sys,pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
JS=(root/'js/ttd-ukk.js').read_text()
gagal=0
def T(n,c):
    global gagal
    if not c: gagal+=1;print('  GAGAL',n)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800})
    pg.route('http://t.test/',lambda r:r.fulfill(body='<body><div id=ttdkartu></div></body>',content_type='text/html'))
    pg.goto('http://t.test/')
    pg.evaluate("window.S={user:{id:'u1'},observasi:[]};window.toast=function(m){window.__t=m}")
    pg.add_script_tag(content=JS)
    pg.evaluate("ttdBuka()")
    bx=pg.locator('#ttdcv').bounding_box()
    pg.mouse.move(bx['x']+40,bx['y']+150);pg.mouse.down()
    for i in range(30):pg.mouse.move(bx['x']+40+i*8,bx['y']+150+(30 if i%2 else -30))
    pg.mouse.up();pg.click('[data-act=ttd-ok]')
    d=pg.evaluate("ttdSaya()")
    T('gambar tersimpan sebagai PNG kecil',d.startswith('data:image/png;base64,') and len(d)<=9000)
    T('kotak gambar tertutup',pg.evaluate("!document.getElementById('ttdovl')"))
    T('kartu menampilkan pratinjau',pg.evaluate("ttdKartu().indexOf('ttd-prev')>-1"))
    n=pg.evaluate("""()=>{const c=document.createElement('canvas');c.width=800;c.height=500;const g=c.getContext('2d');g.fillStyle='#e8e6e0';g.fillRect(0,0,800,500);g.strokeStyle='#1a2a6a';g.lineWidth=6;g.beginPath();g.moveTo(100,300);g.bezierCurveTo(200,100,300,450,420,250);g.lineTo(600,320);g.stroke();return ttdNormal(c,800,500).length}""")
    T('foto berlatar abu menjadi PNG transparan <= 9000',0<n<=9000)
    T('kanvas kosong ditolak',pg.evaluate("""()=>{const c=document.createElement('canvas');c.width=400;c.height=200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,400,200);return ttdNormal(c,400,200)}""")=='')
    b.close()
print('Uji ttd:', 'gagal' if gagal else 'lulus');sys.exit(1 if gagal else 0)
