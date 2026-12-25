// Confronto tra ZIP, codice presentato e clipboard nel browser isolato.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { percorsiPrincipali } from '../registro/priorita.mjs'
const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
const root=resolve(process.argv[2]||'.')
const url=pathToFileURL(join(root,'manuale.html')).href
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try{
  const c=await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:1540,height:910},reducedMotion:'reduce'})
  const p=await c.newPage(),errori=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',err=>errori.push(err.message))
  await p.route(/^https?:/,r=>{errori.push(r.request().url());r.abort()})
  await p.goto(url+'#/')
  for(const g of percorsiPrincipali){
    await p.locator('[data-gruppo="'+g.id+'"]').click()
    const ids=await p.locator('.collegamenti-gruppo a[href^="#c/"]').evaluateAll(links=>links.map(a=>a.hash.slice(3)))
    assert.deepEqual(ids,g.cataloghi)
  }
  await p.locator('.cerca-gruppo').click()
  await p.waitForSelector('.vista-cerca')
  assert.equal(await p.locator('[data-chiave=gruppo]').inputValue(),'dati')
  await p.fill('#q','join')
  await p.waitForSelector('.vista-cerca .riga')
  const ids=await p.evaluate(()=>window.__prontuario.classifica())
  assert.ok(ids.length&&ids.every(id=>percorsiPrincipali.find(g=>g.id==='dati').cataloghi.includes(id.split('.')[0])))
  await p.locator('.azzera').click()
  await p.waitForFunction(()=>!location.hash.includes('gruppo='))
  await p.goto(url+'#/')
  await p.waitForSelector('.scorciatoie')
  assert.equal(await p.locator('.piste [aria-pressed=true]').getAttribute('data-gruppo'),'dati')
  await p.locator('a[href="#confronta/python.saluto"]').first().click()
  await p.waitForSelector('.lab-python')
  assert.equal(await p.locator('.lab-col').count(),3)
  await p.locator('[data-python="qml"]').click()
  assert.equal(await p.locator('.lab-col').count(),4)
  async function verificaZip(nome){
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#principale a[download]').first().click()])
    const file=readFileSync(await download.path())
    assert.ok(file.equals(readFileSync(join(root,'moduli',nome))))
    return JSZip.loadAsync(file,{checkCRC32:true})
  }
  const archivio=await verificaZip('laboratori-python.zip')
  const elenco=JSON.parse(await archivio.file('casi.json').async('string'))
  const chiavi=Object.keys(elenco.tkinter)
  assert.equal(chiavi.length,40)
  for(const k of chiavi){
    await p.selectOption('#caso-desktop',k)
    await p.waitForSelector(`[data-id="qml.lab-${k}"]`)
    const colonne=await p.locator('.lab-col').evaluateAll(cols=>cols.map(x=>({
      cat:x.dataset.catalogo,uscita:x.querySelector('samp')?.textContent,
      blocchi:[...x.querySelectorAll('figure')].map(fig=>[fig.querySelector('.lingua').textContent,fig.querySelector('code').textContent])
    })))
    assert.equal(colonne.length,4)
    for(const {cat,uscita,blocchi} of colonne){
      assert.equal(uscita,elenco[cat][k].atteso)
      assert.ok(blocchi.some(([nome])=>nome==='logica.py'))
      for(const [nome,codice] of blocchi){
        if(nome==='Esegui'){assert.equal(codice,`python avvia.py ${cat} ${k}`);continue}
        const sorgente=await archivio.file(`${cat}/${k}/${nome}`).async('string')
        assert.equal(codice.trim(),sorgente.trim())
      }
    }
  }
  console.log('Sei gruppi di ricerca, 40 operazioni e 160 varianti corrette')
  const col=p.locator('.lab-col[data-catalogo=qml]')
  await col.locator('summary').click()
  for(const fig of await col.locator('figure').all()){
    await fig.locator('[data-fa="copia"]').click()
    const t=await fig.locator('code').textContent()
    await p.waitForFunction(async testo=>(await navigator.clipboard.readText())===testo,t)
  }
  for(const width of [320,390,768,1024,1360,1550]){
    await p.setViewportSize({width,height:800})
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'layout '+width)
  }
  await p.goto(url+'#v/fastapi.sqlite')
  await p.waitForSelector('.vista-voce[data-id="fastapi.sqlite"]')
  await verificaZip('laboratori-servizi.zip')
  for(const [domanda,id] of [['sql server top','sqlserver.prime'],['qml filtro live','qml.lab-filtro'],['fastapi put','fastapi.sostituisci'],['razor pages handler','razor.handler']]){
    await p.goto(url+'#cerca/'+encodeURIComponent(domanda))
    await p.waitForFunction(x=>document.querySelector('.vista-cerca .riga')?.dataset.id===x,id)
  }
  await p.goto(url+'#cerca/TextField.text?modo=api&cat=qml')
  await p.waitForSelector('.firma')
  assert.match(await p.locator('.firma summary').first().innerText(),/TextField\.text/)
  assert.deepEqual(errori,[])
  console.log('ZIP dei servizi, 6 larghezze, copia dei sorgenti, API e prime voci verificati')
}finally{await browser.close()}
