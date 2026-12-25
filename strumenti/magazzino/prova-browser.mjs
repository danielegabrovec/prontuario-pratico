// Ispeziona le tre sezioni dell'edizione offline, inclusi codice e stati intermedi.
import { chromium } from 'playwright'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import fonti from '../../registro/magazzino.json' with {type:'json'}
import registrazione from '../../verifiche/magazzino.json' with {type:'json'}

const cartella=resolve(process.argv[2]||'.')
const file=join(cartella,'manuale.html')
const blob=JSON.parse(gunzipSync(Buffer.from(readFileSync(file,'utf8').match(/<script id="dati"[^>]*>([^<]+)/)[1],'base64')))
const voci=new Map(blob.voci.map(v=>[v.id,v]))
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try{
  const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
  const errori=[]
  p.setDefaultTimeout(4800)
  p.on('pageerror',err=>errori.push(err.message))
  await p.route(/^https?:/,r=>{errori.push(r.request().url());r.abort()})
  await p.goto(pathToFileURL(file).href+'#/')
  await p.locator('.home a[href="#confronta/rust.scarico"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-rust a[download]').click()])
  assert.ok(readFileSync(await download.path()).equals(readFileSync(join(cartella,'moduli','laboratori-rust.zip'))))
  const visti=new Set()
  for(const [via,totale] of [['rust',40],['viste',20],['servizio',36]]){
    await p.locator(`.lab-rust a[href^="#confronta/${via}."]`).first().click()
    await p.waitForSelector(`[data-via-lab="${via}"]`)
    const scelta=p.locator('#caso-desktop')
    const ids=await scelta.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
    assert.equal(ids.length,totale)
    for(const id of ids){
      await scelta.selectOption(id)
      const elenco=via==='rust'?['rust.mag-'+id]:via==='viste'?['gpui.mag-'+id,'slint.mag-'+id]:[id]
      for(const chiave of elenco){
        const v=voci.get(chiave)
        const box=p.locator(`.lab-col[data-catalogo="${v.cat}"]`)
        await box.locator(`a[href="#v/${chiave}"]`).waitFor()
        assert.equal(await box.locator('figure').last().locator('pre code').textContent(),v.k.t,chiave)
        assert.ok(await box.locator('a[href^="#cerca/"]').count(),chiave)
        visti.add(chiave)
      }
      if(via==='rust'){
        for(const [i,s] of registrazione.tracce[id].entries()){
          await p.locator(`button[data-passo-rust="${i}"]`).click()
          assert.equal(await p.locator('.mag-esito b').textContent(),s.testo,id)
          const celle=await p.locator('.mag-righe tbody tr').evaluateAll(rows=>rows.filter(r=>r.cells.length===3).map(r=>[r.cells[0].textContent,Number(r.cells[1].textContent)]))
          assert.deepEqual(celle,s.righe.map(r=>[r.nome,r.pezzi]))
        }
      }
    }
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:830})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),via+' '+width)
    }
    console.log(via,totale,'selezioni verificate')
  }
  assert.equal(visti.size,Object.keys(fonti).length)
  for(const id of ['rust.mag-separa','slint.mag-aggiorna','gpui.mag-eventi','tokio.mag-coda','axum.mag-prelievo','dbcodice.mag-scorta']){
    await p.goto(pathToFileURL(file).href+'#v/'+id)
    const a=p.locator('.vista-voce .modi a[href^="#cerca/"]').first()
    await a.click()
    await p.waitForSelector('.firma')
    const risultati=await p.locator('.firma summary code').allTextContents()
    assert.ok(risultati.includes(fonti[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(visti.size,'sorgenti, 160 stati, ZIP e riferimenti API verificati')
}finally{await browser.close()}
