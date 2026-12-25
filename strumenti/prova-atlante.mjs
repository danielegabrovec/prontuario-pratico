// Prove senza rete sul pacchetto estratto. Non tocca le impostazioni del profilo reale.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'
const manuale=pathToFileURL(resolve(process.argv[2]||'manuale.html')).href
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
let rete=0
const errori=[]
async function pagina(larghezza=1330){
  const p=await browser.newPage({viewport:{width:larghezza,height:840},reducedMotion:'reduce'})
  await p.route(/^https?:/,r=>{rete++;return r.abort()})
  p.setDefaultTimeout(6500)
  p.on('pageerror',err=>errori.push(err.message))
  p.on('dialog',d=>d.accept(d.message().includes('ricerca')?'Conteggio':'Rubrica desktop'))
  return p
}
const avvia=(p,hash)=>p.goto(manuale+hash)
const az=(p,id)=>p.locator(`[data-lavoro="${id}"]:visible`).first().click()
async function quadro(p){
  await p.waitForTimeout(100)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Scorrimento laterale '+p.url())
}
try{
  const p=await pagina()
  await avvia(p,'#/')
  for(const modo of ['1','2']){
    await p.locator('[data-via="'+modo+'"]').click()
    // La posizione del gruppo nella home cambia con i nuovi percorsi.
    const ramo=p.locator('#altri-indici details').filter({has:p.locator('a[href="#v/pyside.ric-rubrica-sqlite"]')}).first()
    await ramo.locator('summary').click()
    await p.locator('#altri-indici a[href="#v/pyside.ric-rubrica-sqlite"]').first().click()
    await p.waitForSelector('.vista-voce[data-id="pyside.ric-rubrica-sqlite"]')
    await p.goBack()
    await p.waitForSelector('.cambia-via')
  }
  await p.locator('[data-via="0"]').click()
  await avvia(p,'#a/py.collezioni')
  await p.locator('.modi a[href="#a/py.tuple"]').click()
  const t=p.locator('tr[data-id="py.tupla-count"] .apri')
  await t.click()
  await p.locator('#posizione').click()
  await p.locator('#laterale').waitFor()
  await p.locator('#larghezza').fill('42')
  await p.locator('#laterale a[href*="tuple.count"]').click()
  await p.waitForSelector('.firma')
  await p.goBack()
  await p.locator('#laterale').waitFor()
  assert.equal(await p.locator('#larghezza').inputValue(),'42')
  assert.equal(await t.getAttribute('aria-expanded'),'true')
  await az(p,'apri')
  await az(p,'nuovo')
  await az(p,'esci')
  await p.locator('#laterale .stella').click()
  await az(p,'scheda')
  await az(p,'scheda')
  assert.equal(await p.locator('#schede a').count(),1)
  await az(p,'nota')
  await p.fill('#nota-voce','<b>nota di prova</b>')
  await az(p,'copia-esempio')
  await az(p,'registra')
  await avvia(p,'#v/py.tupla-index')
  await p.waitForSelector('.vista-voce')
  await az(p,'scheda')
  await az(p,'apri')
  await az(p,'fissa')
  await az(p,'confronto')
  assert.equal(await p.locator('.affianca section').count(),2)
  await az(p,'esci')
  await avvia(p,'#cerca/tuple.count?cat=py&modo=api')
  await p.waitForSelector('.firma')
  await az(p,'salva')
  await az(p,'apri')
  const download=p.waitForEvent('download')
  await az(p,'export')
  const dati=await readFile(await (await download).path())
  const backup=JSON.parse(dati)
  const progetto=backup.spazio.progetti.find(x=>x.nome==='Rubrica desktop')
  assert.equal(progetto.schede.length,2)
  assert.deepEqual(progetto.raccolte.raccolte[0].voci,['py.tupla-count'])
  assert.deepEqual(backup.spazio.progetti[0].raccolte.raccolte[0].voci,[])
  assert.equal(progetto.appunti[0].nota,'<b>nota di prova</b>')
  assert.ok(progetto.appunti[0].codice.includes('count'))
  assert.ok(progetto.ricerche[0].hash.includes('cat=py'))
  console.log('Schede, confronto, pannello, nota, codice e backup corretti')
  const q=await pagina()
  await avvia(q,'#/')
  await q.waitForSelector('.home')
  await az(q,'apri')
  for(let i=0;i<2;i++){
    await q.setInputFiles('#file-spazio',{name:'backup.json',mimeType:'application/json',buffer:dati})
    await q.waitForFunction(()=>document.querySelector('#file-spazio').files.length===0)
  }
  assert.equal(await q.locator('#progetto option').count(),2)
  await q.selectOption('#progetto',{label:'Rubrica desktop'})
  await az(q,'nota')
  assert.equal(await q.inputValue('#nota-voce'),'<b>nota di prova</b>')
  await az(q,'esci')
  await q.reload()
  await q.waitForSelector('#schede a')
  assert.equal(await q.locator('#schede a').count(),2)
  console.log('Importazione ripetuta, riapertura e isolamento dei profili corretti')
  for(const [termine,atteso] of [['QPushButton.clicked','QAbstractButton.clicked'],['tuple.count','tuple.count'],['Vec::push','Vec::push'],['ButtonBase.Click','ButtonBase.Click']]){
    await avvia(q,'#cerca/'+encodeURIComponent(termine)+'?modo=api')
    await q.waitForFunction(t=>document.querySelector('.firma summary')?.textContent.includes(t),atteso)
    await quadro(q)
  }
  await avvia(q,'#cerca/QPushButton.clicked?modo=api')
  await q.waitForFunction(()=>document.querySelectorAll('.firma summary').length>=2)
  for(const i of [0,1]){
    await q.locator('.firma summary').nth(i).click()
    await q.locator('.firma .confronta-firma').nth(i).click()
  }
  assert.equal(await q.locator('.coppia>div').count(),2)
  for(const w of [320,390,768,1360]){
    await q.setViewportSize({width:w,height:820})
    await q.evaluate(()=>{document.querySelector('.pannello-filtri').open=true})
    await quadro(q)
  }
  console.log('Firme, eredità, filtri e larghezze verificati')
  const z=await pagina()
  await z.route('**/moduli/pyside-*.js',r=>r.abort())
  await avvia(z,'#cerca/QPushButton.clicked?cat=pyside&modo=api')
  await z.waitForSelector('#schede-api [role=alert]')
  await avvia(z,'#cerca/tuple.count?cat=py&modo=api')
  await z.waitForSelector('.firma')
  assert.equal(rete,0)
  assert.deepEqual(errori,[])
  console.log('Guasto isolato, nessuna richiesta remota, nessun errore JavaScript')
}finally{await browser.close()}
