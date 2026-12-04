# Uji laci menu Penguji Eksternal UKK di DOM sungguhan (butuh: pip install playwright; playwright install chromium).
# Gagal bila ada grup menu kosong atau hitungan lama. Jalankan: python3 tools/uji-peran-ukk-laci.py
import sys
from playwright.sync_api import sync_playwright
ROOT='js/'
def rd(f): return open(ROOT+f,encoding='utf-8').read()
ROWS=[('beranda','Beranda'),('lkpd:X','LKPD Kelas X'),('lkpd:XI','LKPD Kelas XI'),('lkpd:XII','LKPD Kelas XII'),('rekap','Rekap nilai'),
 ('banksoal','Bank soal'),('cbtonline','CBT Online'),('riwayatlatihan','Riwayat latihan'),('kelas:X','UKK X'),('kelas:XI','UKK XI'),('kelas:XII','UKK XII'),
 ('observasi-ukk','Observasi UKK'),('nilai-akhir-ukk','Nilai Akhir UKK'),('pkl','PKL'),('acuan','Acuan'),('akun','Akun')]
def jalan(peran,peranan_js):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.set_content('<body><div id="app"></div></body>')
        rows=','.join("['%s','%s']"%r for r in ROWS)
        pg.evaluate("""()=>{window.S={user:{id:'u1',peran:'%s'},tab:'beranda',act:'%s'};window.ICO={};window.svg=function(){return ''};window.isStaff=function(){return true};
        window.PERAN={};window.PERM={};window.URUT=['guru'];window.actRole=function(){return S.act};window.esc=function(x){return x};
        window.render=function(){var h='<div id="drawer"><div class="sbody"><div class="sbrand"></div><div class="sprofile"></div>';
         [%s].forEach(function(r){h+='<button class="srow" data-act="menu" data-v="'+r[0]+'"><span class="st"><b>'+r[1]+'</b></span></button>'});
         h+='</div></div>';document.getElementById('app').innerHTML=h}}"""%(peran,peran,rows))
        for f in ['menu-peta.js','menu-dasbor.js']: pg.add_script_tag(content=rd(f))
        pg.add_script_tag(content=rd('peran-ukk.js'))
        pg.evaluate("()=>render()")
        out=pg.evaluate("""()=>({heads:[].map.call(document.querySelectorAll('#drawer .chip.grp'),function(h){var n=h.querySelector('.gn');return h.querySelector('.gl')?h.querySelector('.gl').textContent+'='+(n?n.textContent:'?'):'(rec)'}),
         rows:[].map.call(document.querySelectorAll('#drawer .srow'),function(r){return r.dataset.v}),
         kosong:[].filter.call(document.querySelectorAll('#drawer .grpbox'),function(b){return !b.querySelector('.srow')}).length,
         cari:document.querySelectorAll('#drawer .mn-cari,#drawer .mn-semua').length})""")
        b.close(); return out,errs
o,e=jalan('penguji',None); print(o,e)
assert o['kosong']==0 and o['cari']==0 and not e,'laci penguji masih memuat grup kosong'
assert o['heads']==['Uji Kompetensi (UKK)=2','Sistem dan acuan=1'],o['heads']
print('OK')

