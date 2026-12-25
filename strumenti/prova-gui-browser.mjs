// Lettore estratto dallo ZIP. Controllo dei sorgenti e delle interazioni senza rete.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import registro from '../registro/scorte.json' with {type:'json'}

const dir=resolve(process.argv[2]||'.')
const url=pathToFileURL(join(dir,'manuale.html')).href
const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try{
  const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
  const errori=[],viste=new Set()
  p.setDefaultTimeout(5000)
  p.on('pageerror',err=>errori.push(err.message))
  await p.route(/^https?:/,r=>{errori.push(r.request().url());r.abort()})
  await p.goto(url+'#/')
  await p.locator('.home a[href="#confronta/gui.elenco.tkinter.pyside"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.gui-lab nav a[download]').click()])
  const archivio=readFileSync(await download.path())
  assert.ok(archivio.equals(readFileSync(join(dir,'moduli','laboratori-gui.zip'))))
  const zip=await JSZip.loadAsync(archivio,{checkCRC32:true})
  const files=new Map()
  for(const [k,f] of Object.entries(zip.files)){
    assert.ok(!k.includes('..')&&!k.startsWith('/')&&!/(\.env|\.sqlite|\.dll|\.exe|\.pyc|\.temp|node_modules)/.test(k),k)
    const s=await f.async('string')
    assert.ok(!s.includes('C:\\Users\\')&&!/sb_secret_|sbp_[a-z0-9]{20,}/.test(s),k)
    files.set(k,s)
  }
  for(const file of ['LEGGIMI.md','ALGORITMI.md','AVVIO.md','INDICE.html'])assert.ok(files.get(file)?.length>1000)
  async function verifica(id){
    const f=registro[id]
    const box=p.locator('.gui-lab [data-fonte="'+id+'"]')
    await box.waitFor()
    const parte=files.get(f.file).split('\n').slice(f.da-1,f.a)
    const n=Math.min(...parte.filter(x=>x.trim()).map(x=>x.length-x.trimStart().length))
    assert.equal(await box.locator('figure').last().locator('pre code').textContent(),parte.map(x=>x.slice(n)).join('\n'),id)
    viste.add(id)
  }
  const scegli=async (k,v)=>{
    await p.locator('[data-dati-vai="'+k+'"]').selectOption(v)
    await p.waitForURL(url+v)
  }

  const percorso=(k,a,b)=>'#confronta/gui.'+[k,a,b].join('.')
  const id=(n,k)=>n==='quick'?'qt.scorte-quick-'+k:n+'.scorte-'+k
  const visteGui=await p.locator('[data-dati-vai=primo] option').allTextContents()
  assert.equal(visteGui.length,15)
  for(const [a,b] of [['tkinter','pyside'],['qml','quick'],['qt','slint'],['gpui','egui'],
                      ['iced','avalonia'],['wpf','winui'],['maui','electron'],['tauri','pyside']]){
    await p.goto(url+percorso('elenco',a,b))
    await p.locator('[data-fonte="'+id(a,'elenco')+'"]').waitFor()
    for(const k of ['avvio','cerca','elenco','editor','azioni','attesa','test']){
      await scegli('passo',percorso(k,a,b))
      await verifica(id(a,k))
      await verifica(id(b,k))
    }
  }
  await scegli('primo',percorso('test','pyside','tauri'))
  await scegli('secondo',percorso('test','pyside','qt'))
  await verifica('qt.scorte-test')
  await p.waitForFunction(()=>document.activeElement?.dataset.datiVai==='secondo')
  await p.locator('.gui-lab nav a[href^="#confronta/gui.base."]').first().click()
  for(const n of ['py','cs','rust','dbcodice']){
    const ids=Object.keys(registro).filter(id=>registro[id].db===n)
    const rotta=id=>'#confronta/gui.base.'+n+'.'+registro[id].k
    await scegli('modulo',rotta(ids[0]))
    for(const chiave of ids){
      await scegli('funzione',rotta(chiave))
      await verifica(chiave)
    }
  }
  assert.equal(viste.size,Object.keys(registro).length)
  await p.locator('.gui-lab nav a[href="#confronta/gui.prova.1"]').click()
  const traccia=JSON.parse(readFileSync(new URL('../registro/gesti-gui.json',import.meta.url)))
  assert.equal(traccia.length,24)
  for(const [i,s] of traccia.entries()){
    await scegli('gesto','#confronta/gui.prova.'+(i+1))
    assert.equal(await p.locator('.gui-traccia h2').first().textContent(),s.totale)
    assert.equal(await p.locator('.gui-traccia .nota').textContent(),s.messaggio)
    assert.equal(await p.locator('.gui-attiva').count(),s.id?1:0)
    const regola=await p.getByRole('link',{name:'Vedi la regola nel codice'}).getAttribute('href')
    const [cat,k]=regola.split('.').slice(2)
    assert.ok(viste.has(cat+'.scorte-'+k))
    assert.ok((await p.locator('.gui-traccia .nota + p').innerText()).length>20)
  }
  await p.getByRole('link',{name:'Avanti',exact:true}).click()
  await p.waitForURL(url+'#confronta/gui.prova.1')
  for(const hash of ['prova.10','editor.iced.qml','avvio.qt.quick','base.dbcodice.versione','azioni.winui.electron']){
    await p.goto(url+'#confronta/gui.'+hash)
    await p.locator('.gui-lab h1').waitFor()
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' '+width)
    }
  }
  for(const id of ['egui.scorte-editor','iced.scorte-attesa','pyside.scorte-avvio','winui.scorte-editor','tauri.scorte-attesa']){
    await p.goto(url+'#v/'+id)
    await p.locator('.vista-voce .modi a[href^="#cerca/"]').first().click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(registro[id].api),id)
  }
  await p.setContent(files.get('INDICE.html'))
  assert.equal(await p.locator('details').count(),133)
  await p.selectOption('#db','winui')
  assert.equal(await p.locator('details:visible').count(),7)
  await p.fill('#testo','DataContext')
  assert.equal(await p.locator('details:visible').count(),1)
  await p.locator('button[type=reset]').click()
  await p.waitForFunction(()=>document.querySelectorAll('details:not([hidden])').length===133)
  assert.deepEqual(errori,[])
  console.log(viste.size,'sorgenti, 24 stati, 5 larghezze, 5 riferimenti, filtri e ZIP verificati')
}finally{await browser.close()}
