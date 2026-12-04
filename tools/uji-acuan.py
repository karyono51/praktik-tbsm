# Uji halaman Acuan dan aturan (viewAcuan di js/views.js) di browser sungguhan. Butuh: pip install playwright; playwright install chromium.
# Memeriksa: tidak ada kartu Batasan, aturan UKK mengikuti pengaturan aktif, KKM hanya bisa diubah admin, lipatan bisa dibuka.
# Jalankan: python3 tools/uji-acuan.py
import re
from playwright.sync_api import sync_playwright
v=open('js/views.js',encoding='utf-8').read()
acuan=v[v.index('function viewAcuan(){'):v.index('\n\nfunction secHead')]
o=open('js/observasi-ukk.js',encoding='utf-8').read()
cut=lambda a,z:o[o.index(a):o.index(z,o.index(a))]
kri=cut('var OBU_KRI0=','\n'); lvl=cut('var OBU_LVL=','\n'); kt=cut('function obuKriTeks','\n}\n')+'\n}'
html='''<!doctype html><meta charset="utf-8"><div id="m"></div><script>var G=window;function h(x){return String(x)}
function uiLip(o){return '<details class="lip card"><summary>'+o.judul+'</summary><div>'+o.isi+'</div></details>'}
var S={kkm:75},JOBS=[{skkni:1},{}];var BOBOT=40;function uaBobot(){return BOBOT}
%s
%s
%s
%s
window.tampil=function(admin){window.can=function(k){return admin&&k==='kkm'};document.getElementById('m').innerHTML=viewAcuan()};</script>'''%(kri,lvl,kt,acuan)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.set_content(html)
    pg.evaluate('tampil(false)'); t=pg.inner_text('#m')
    assert not errs,errs
    assert 'Batasan' not in t,'kartu Batasan harus dihapus'
    assert pg.query_selector('#kkm') is None and 'KKM unit praktik' in t,'non-admin: KKM hanya tampil sebagai angka'
    assert '40% nilai unit + 60% nilai observasi' in t,'bobot harus mengikuti pengaturan'
    assert '4 Sangat Kompeten (91-100)' in t and 'pasangan di bawah 61' in t,'skala dan batas remedial'
    pg.evaluate('BOBOT=30;tampil(true)'); t=pg.inner_text('#m')
    assert pg.query_selector('#kkm') is not None,'admin: KKM bisa diubah'
    assert '30% nilai unit + 70% nilai observasi' in t,'bobot UKK yang diubah admin harus ikut'
    pg.evaluate('OBU_KRI=[50,70,90];tampil(true)'); t=pg.inner_text('#m')
    assert 'pasangan di bawah 50' in t and '(&lt;50)'.replace('&lt;','<') in t,'batas skala yang diubah admin harus ikut'
    assert pg.evaluate("document.querySelectorAll('#m details').length")==4,'4 bagian rujukan dilipat'
    b.close()
print('Uji Acuan: OK')
