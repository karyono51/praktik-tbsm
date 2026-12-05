# Uji peran Penguji Eksternal UKK di DOM sungguhan (butuh: pip install playwright; playwright install chromium).
# Memeriksa: laci menu tanpa grup kosong, Rombel/Kelas awal XII, mendarat di Observasi UKK, tombol Beranda berfungsi
# (isi: pintasan saja), tab terlarang dialihkan. Jalankan: python3 tools/uji-peran-ukk-laci.py
from playwright.sync_api import sync_playwright
ROOT='js/'
def rd(f): return open(ROOT+f,encoding='utf-8').read()
ROWS=[('beranda','Beranda'),('lkpd:X','LKPD Kelas X'),('lkpd:XI','LKPD Kelas XI'),('lkpd:XII','LKPD Kelas XII'),('rekap','Rekap nilai'),
 ('banksoal','Bank soal'),('cbtonline','CBT Online'),('riwayatlatihan','Riwayat latihan'),('kelas:X','UKK X'),('kelas:XI','UKK XI'),('kelas:XII','UKK XII'),
 ('observasi-ukk','Observasi UKK'),('nilai-akhir-ukk','Nilai Akhir UKK'),('pkl','PKL'),('acuan','Acuan'),('akun','Akun')]
STUB="""()=>{window.S={user:{id:'u1',peran:'%s'},tab:'beranda',act:'%s'};window.ICO={};window.svg=function(){return ''};window.isStaff=function(){return true};
 window.PERAN={};window.PERM={};window.URUT=['guru'];window.actRole=function(){return S.act};window.esc=function(x){return x};
 window.secHead=function(ic,t){return '<div class="sechead"><h2>'+t+'</h2></div>'};
 window.viewBeranda=function(){return '<div id="bawaan">RINGKASAN NILAI + Rekap nilai</div>'};
 window.enter=function(u){S.user=u;S.tab='beranda'};
 window.KELAS={X:1,XI:1,XII:1};window.OU={rb:''};window.UA={kel:''};
 window.obuRbOpsi=function(){return [{key:'rb1',nama:'X TBSM 1',tingkat:'X',kelas:'X'},{key:'rb2',nama:'XI TBSM 1',tingkat:'XI',kelas:'XI'},{key:'rb3',nama:'XII TBSM 1',tingkat:'XII',kelas:'XII'},{key:'rb4',nama:'XII TBSM 2',tingkat:'XII',kelas:'XII'}]};
 window.obuTingkat=function(o){var t=o&&(o.kelas||o.tingkat);return t&&KELAS[t]?t:''};
 window.render=function(){var body=S.tab==='beranda'?viewBeranda():'<div id="halaman">'+S.tab+'</div>';
  var h='<main id="isi">'+body+'</main><div id="drawer"><div class="sbody"><div class="sbrand"></div><div class="sprofile"></div>';
  [%s].forEach(function(r){h+='<button class="srow" data-act="menu" data-v="'+r[0]+'"><span class="st"><b>'+r[1]+'</b></span></button>'});
  h+='</div></div>';document.getElementById('app').innerHTML=h};
 /* meniru penangan klik menu di ui.js */
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="menu"]');if(b){S.tab=b.dataset.v;render()}});}"""
def jalan(peran):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.set_content('<body><div id="app"></div></body>')
        rows=','.join("['%s','%s']"%r for r in ROWS)
        pg.evaluate(STUB%(peran,peran,rows))
        for f in ['menu-peta.js','menu-dasbor.js','peran-ukk.js']: pg.add_script_tag(content=rd(f))
        o={}
        pg.evaluate("()=>{enter(S.user);render()}")   # seperti setelah masuk: tab awal beranda
        pg.wait_for_timeout(80)
        o['tabMasuk']=pg.evaluate("()=>S.tab"); o['rb']=pg.evaluate("()=>OU.rb"); o['ua']=pg.evaluate("()=>UA.kel")
        o['heads']=pg.evaluate("""()=>[].map.call(document.querySelectorAll('#drawer .chip.grp'),function(h){var n=h.querySelector('.gn');return h.querySelector('.gl').textContent+'='+n.textContent})""")
        o['rows']=pg.evaluate("()=>[].map.call(document.querySelectorAll('#drawer .srow'),function(r){return r.dataset.v})")
        o['kosong']=pg.evaluate("()=>[].filter.call(document.querySelectorAll('#drawer .grpbox:not(.mn-hasil)'),function(b){return !b.querySelector('.srow')}).length")
        o['cari']=pg.evaluate("()=>document.querySelectorAll('#drawer .mn-cari,#drawer .mn-semua').length")
        # klik Beranda (di laci) seperti pengguna
        pg.evaluate("()=>document.querySelector('#drawer .srow[data-v=\"beranda\"]').click()")
        pg.wait_for_timeout(80)
        o['tabBeranda']=pg.evaluate("()=>S.tab")
        o['bawaan']=pg.evaluate("()=>!!document.getElementById('bawaan')")
        o['tile']=pg.evaluate("()=>[].map.call(document.querySelectorAll('#isi .tile'),function(t){return t.dataset.v})")
        o['teksBeranda']=pg.evaluate("()=>document.getElementById('isi').textContent")
        # dari Beranda klik pintasan, lalu paksa tab terlarang
        if peran=='penguji':
            pg.evaluate("()=>document.querySelector('#isi .tile[data-v=\"nilai-akhir-ukk\"]').click()"); o['tabTile']=pg.evaluate("()=>S.tab")
            pg.evaluate("()=>{S.tab='rekap';render()}"); o['tabTerlarang']=pg.evaluate("()=>S.tab")
            pg.evaluate("()=>{UA.kel='';render()}"); o['uaSemua']=pg.evaluate("()=>UA.kel")  # penguji memilih Semua kelas: tidak dipaksa lagi
            pg.evaluate("()=>{enter(S.user);render()}"); o['tabMasukLagi']=pg.evaluate("()=>S.tab")
        b.close(); return o,errs

o,e=jalan('penguji'); print('penguji',o,e)
assert not e,e
assert o['tabMasuk']=='observasi-ukk','setelah masuk penguji mendarat di Observasi UKK: '+o['tabMasuk']
assert o['rb']=='rb3','Rombel/Kelas awal = rombel tingkat XII pertama: '+str(o['rb'])
assert o['ua']=='XII','Rekap Nilai Akhir UKK: kelas awal XII: '+str(o['ua'])
assert o['uaSemua']=='','pilihan Semua kelas oleh penguji tidak boleh dipaksa kembali ke XII'
assert o['kosong']==0 and o['cari']==0,'laci penguji masih memuat grup kosong/kotak cari'
assert o['heads']==['Uji Kompetensi (UKK)=2','Sistem dan acuan=1'],o['heads']
assert o['rows']==['beranda','observasi-ukk','nilai-akhir-ukk','acuan'],o['rows']
assert o['tabBeranda']=='beranda' and not o['bawaan'],'tombol Beranda harus berfungsi dan memakai Beranda khusus penguji'
assert o['tile']==['observasi-ukk','nilai-akhir-ukk','acuan'],o['tile']
assert 'Rekap' not in o['teksBeranda'] and 'RINGKASAN' not in o['teksBeranda'],'Beranda penguji tidak boleh memuat ringkasan nilai/Rekap'
assert o['tabTile']=='nilai-akhir-ukk','pintasan di Beranda harus berfungsi'
assert o['tabTerlarang']=='observasi-ukk','tab terlarang tetap dialihkan'
assert o['tabMasukLagi']=='observasi-ukk','masuk ulang: mendarat di Observasi UKK lagi'
g,e2=jalan('guru'); print('guru',g,e2)
assert not e2 and g['tabMasuk']=='beranda','guru tetap mendarat di Beranda'
assert g['ua']=='' and g['rb']=='' and g['bawaan'],'guru memakai Beranda bawaan dan tanpa rombel default'
assert len(g['heads'])==6 and g['cari']==2,'laci guru tidak berubah'
print('OK')

# Rombel awal XII untuk penguji eksternal DAN internal, termasuk bila data rombel baru dimuat sesudah render pertama
def balapan(peran):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.set_content('<body><div id="app"></div></body>')
        rows=','.join("['%s','%s']"%r for r in ROWS)
        pg.evaluate(STUB%(peran,peran,rows))
        for f in ['menu-peta.js','menu-dasbor.js','peran-ukk.js']: pg.add_script_tag(content=rd(f))
        # render pertama: data rombel belum dimuat, pilihan masih berupa Kelas (kunci kXII)
        pg.evaluate("""()=>{window.__awal=window.obuRbOpsi;window.AKD={loaded:false};window.akLoad=function(){};
          window.obuRbOpsi=function(){return [{key:'kX',nama:'Kelas X',tingkat:'X',kelas:'X'},{key:'kXII',nama:'Kelas XII',tingkat:'XII',kelas:'XII'}]};
          window.obuRbPilih=function(){return obuRbOpsi().filter(function(x){return x.key===OU.rb})[0]||null};}""")
        pg.evaluate("()=>{enter(S.user);render()}")
        a=pg.evaluate("()=>OU.rb")
        # data rombel selesai dimuat: kunci berganti menjadi rombel sungguhan
        pg.evaluate("()=>{AKD.loaded=true;window.obuRbOpsi=window.__awal;render()}")
        c=pg.evaluate("()=>OU.rb")
        # pilihan manual penguji (rombel lain) tidak ditimpa
        pg.evaluate("()=>{OU.rb='rb4';render()}"); d=pg.evaluate("()=>OU.rb")
        b.close(); return a,c,d,errs
for pr in ('penguji','pengujiin'):
    a,c,d,e=balapan(pr); print(pr,'balapan',a,c,d,e)
    assert not e,e
    assert a=='kXII','render pertama memilih Kelas XII: '+str(a)
    assert c=='rb3','setelah data rombel dimuat, pilihan otomatis diganti ke rombel XII pertama: '+str(c)
    assert d=='rb4','pilihan manual tidak ditimpa: '+str(d)
print('OK balapan')
