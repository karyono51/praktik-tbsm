#!/usr/bin/env python3
"""Uji browser: Penguji Internal UKK dapat mengobservasi 2 siswa dan 2 lembar sekaligus (js/observasi-ukk.js asli, tanpa jaringan).
Butuh Playwright. Jalankan: python3 tools/uji-observasi-ganda.py"""
import sys,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent/'js'
rd=lambda f:(R/f).read_text(encoding='utf-8')
gagal=0
def T(n,c):
    global gagal
    if not c: gagal+=1;print('  GAGAL',n)
STUB="""(peran)=>{window.S={user:{id:'u1',nama:'Pak Guru',peran:peran},act:peran,tab:'observasi-ukk',users:[{id:'s1',nama:'Andi',kelas:'XII',peran:'siswa'},{id:'s2',nama:'Budi',kelas:'XII',peran:'siswa'}],observasi:[],results:[]};
 window.actRole=()=>S.act;window.can=()=>true;window.ICO={};window.svg=()=>'';
 window.esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 window.$=(q,r)=>(r||document).querySelector(q);window.$$=(q,r)=>[].slice.call((r||document).querySelectorAll(q));
 window.toast=m=>{window.__t=m};window.uiOk=()=>true;window.persist=()=>{};window.uid=()=>'id'+Math.random().toString(36).slice(2);window.ymd=()=>'2026-12-05';
 window.KELAS={X:1,XI:1,XII:1};window.obsBoleh=()=>true;window.slug=x=>x;window.needX=()=>true;window.needP=()=>true;window.Cloud={on:false};window.obsOrang=r=>S.users.filter(u=>u.peran===r);window.akNis=()=>'';window.obsPay=r=>{try{return JSON.parse(r.payload)}catch(e){return {}}};window.viewKatalog=()=>'';window.schKode=()=>'x';window.schNama=()=>'SMK Uji';window.schSatuan=()=>'SMK Uji';window.schObsList=()=>S.observasi;window.FORM_UKK={paket:'1',tahun:'2026/2027',tempat:'Bandung'};
 window.render=()=>{document.getElementById('app').innerHTML=(OU.mode==='form'&&OU.d)?obuFormView():'<p id=daftar>daftar</p>'};}"""
def jalan(peran):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.set_content('<body><div id=app></div></body>')
        pg.evaluate(STUB,peran)
        for f in ['ukk-observasi.js','observasi-ukk.js']:pg.add_script_tag(content=rd(f))
        pg.evaluate("()=>{OU.rb='x';window.obuRbPilih=()=>({key:'x'});}")
        pg.evaluate("()=>{OU.d=obuBaru();OU.ds=[OU.d,null];OU.mode='form';render()}")
        o={'bar':pg.evaluate("()=>!!document.querySelector('.obu-slot')"),'lembarSel':pg.evaluate("()=>!!document.querySelector('select[data-obu=lembar]')")}
        if peran=='pengujiin':
            # draf A: Andi, lembar pertama; isi satu aspek dan simpan nama
            pg.evaluate("()=>{OU.d.sel='s1';OU.d.nis='111';render()}")
            lb0=pg.evaluate("()=>OU.d.lembar")
            # tambah draf B (lembar lain), pilih Budi
            pg.evaluate("()=>document.querySelector('.obu-slot button[data-v=\"1\"]').click()")
            pg.evaluate("()=>{OU.d.sel='s2';render()}")
            o['lembarB']=pg.evaluate("()=>OU.d.lembar");o['lembarA']=lb0
            o['dua']=pg.evaluate("()=>OU.ds[0]&&OU.ds[1]&&OU.ds[0]!==OU.ds[1]")
            # ganti lembar draf B lewat select
            lain=pg.evaluate("()=>obuLembarTampil().map(x=>x.k).filter(k=>k!==OU.ds[0].lembar&&k!==OU.d.lembar)[0]||''")
            if lain:
                pg.evaluate("(k)=>{var s=document.querySelector('select[data-obu=lembar]');s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}))}",lain)
                o['gantiLembar']=pg.evaluate("()=>OU.d.lembar")==lain
            # kembali ke A: data A utuh
            pg.evaluate("()=>document.querySelector('.obu-slot button[data-v=\"0\"]').click()")
            o['aUtuh']=pg.evaluate("()=>OU.d.sel==='s1'&&OU.d.nis==='111'&&OU.d===OU.ds[0]")
            # simpan lengkap draf A: isi semua aspek
            pg.evaluate("()=>{var LB=obuLb(OU.d.lembar);LB.flat.forEach(function(i){OU.d.lvl[i.id]=3;OU.d.nilai[i.id]=80});obuSave()}")
            o['setelahSimpanA']=pg.evaluate("()=>({mode:OU.mode,sel:OU.d&&OU.d.sel,n:S.observasi.length,aktifB:OU.d===OU.ds[1]})")
            # simpan B
            pg.evaluate("()=>{var LB=obuLb(OU.d.lembar);LB.flat.forEach(function(i){OU.d.lvl[i.id]=4;OU.d.nilai[i.id]=95});obuSave()}")
            o['akhir']=pg.evaluate("()=>({mode:OU.mode,n:S.observasi.length,nama:S.observasi.map(r=>r.guru),lb:S.observasi.map(r=>JSON.parse(r.payload).lembar),pr:S.observasi.map(r=>JSON.parse(r.payload).pr)})")
        b.close();return o,errs
o,e=jalan('pengujiin');print('internal',o,e)
T('tanpa galat JS',not e)
T('bilah dua observasi + pilih lembar tampil',o['bar'] and o['lembarSel'])
T('dua draf terpisah dengan lembar berbeda',o.get('dua') and o['lembarA']!=o['lembarB'])
T('ganti lembar draf B',o.get('gantiLembar',True))
T('draf A tetap utuh saat pindah tab',o['aUtuh'])
T('simpan A lanjut ke B',o['setelahSimpanA']=={'mode':'form','sel':'s2','n':1,'aktifB':True})
a=o['akhir']
T('simpan B kembali ke daftar; dua observasi tersimpan, siswa dan lembar berbeda',a['mode']=='list' and a['n']==2 and sorted(a['nama'])==['Andi','Budi'] and a['lb'][0]!=a['lb'][1] and a['pr']==['internal','internal'])
o2,e2=jalan('guru');print('guru',o2,e2)
T('guru: tanpa bilah dan tanpa pilih lembar (tetap satu observasi)',not o2['bar'] and not o2['lembarSel'] and not e2)
print('Uji observasi ganda:','gagal' if gagal else 'lulus');sys.exit(1 if gagal else 0)
