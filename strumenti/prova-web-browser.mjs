// Lettore estratto dallo ZIP, senza rete. Nessun programma nativo eseguito dalla pagina.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import fonti from '../registro/laboratorio-web.json' with {type:'json'}


const dir=resolve(process.argv[2]||'.')
const file=join(dir,'manuale.html'),url=pathToFileURL(file).href
const blob=JSON.parse(gunzipSync(Buffer.from(readFileSync(file,'utf8').match(/<script id="dati"[^>]*>([^<]+)/)[1],'base64')))
const voci=new Map(blob.voci.map(v=>[v.id,v]))
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try{
  const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
  const errori=[],visti=new Set()
  p.setDefaultTimeout(5000)
  p.on('pageerror',err=>errori.push(err.message))
  await p.route(/^https?:/,r=>{errori.push(r.request().url());r.abort()})
  await p.goto(url+'#/')
  await p.locator('.home a[href="#confronta/webreact.react.scorta-stato"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-web a[download][href*="laboratori-web"]').click()])
  assert.ok(readFileSync(await download.path()).equals(readFileSync(join(dir,'moduli','laboratori-web.zip'))))
  for(const [via,n] of Object.entries({webcoppie:20,weblayout:21,webdom:10,webreact:12,webnext:10,webnode:19,webrest:10,webelectron:11})){
    await p.locator(`.lab-web nav a[href^="#confronta/${via}."]`).first().click()
    const menu=p.locator(`#caso-desktop[data-via-lab="${via}"]`)
    await menu.waitFor()
    const ids=await menu.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
    assert.equal(ids.length,n)
    for(const id of ids){
      await menu.selectOption(id)
      const elenco=via==='webcoppie'?['js.scorta-'+id,'ts.scorta-'+id]:[id]
      for(const voce of elenco){
        const k=voce.split('.')[0]
        const box=p.locator(`.lab-web [data-catalogo="${k}"]`)
        await box.locator(`a[href="#v/${voce}"]`).waitFor()
        assert.equal(await box.locator('figure').last().locator('pre code').textContent(),voci.get(voce).k.t,voce)
        visti.add(voce)
      }
      if(via==='webrest'){
        await p.locator('.net-contratto a').click()
        await p.locator('.lab-net').waitFor()
        await p.locator('.net-contratto a').click()
        await menu.waitFor()
        assert.equal(await menu.inputValue(),id)
      }
    }
    if(via!=='webcoppie'){
      const input=p.locator('.web-campi input')
      await input.fill('PEN')
      assert.equal(await p.locator('.web-riepilogo b').last().textContent(),'2,40 EUR')
      await p.locator('.web-campi select[name=stato]').selectOption('esauriti')
      await p.getByText('Nessun prodotto trovato.',{exact:true}).waitFor()
      await p.locator('[data-web-reset]').click()
      assert.ok(await input.evaluate(x=>x===document.activeElement))
      await p.locator('.web-campi select[name=ordine]').selectOption('nome')
      const r=p.locator('[data-web-riga]').first()
      assert.equal(await r.getAttribute('data-web-riga'),'3')
      await r.press('Enter')
      assert.equal(await r.getAttribute('aria-pressed'),'true')
      assert.ok(await r.evaluate(x=>x===document.activeElement))
    }
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:830})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),via+' '+width)
    }
    console.log(via,n,'selezioni verificate')
  }
  assert.equal(visti.size,Object.keys(fonti).length)
  for(const id of ['js.scorta-filtra','ts.scorta-copia','html.scorta-riga','dom.scorta-scarica','css.scorta-pannelli','react.scorta-memo','next.scorta-assente','node.scorta-inserisci','electron.scorta-ponte']){
    await p.goto(url+'#v/'+id)
    const a=p.locator('.vista-voce .modi a[href^="#cerca/"]').first()
    await a.click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(fonti[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(visti.size,'sorgenti, 20 confronti JS/TS, 10 richieste e filtri, ZIP e riferimenti API verificati')
}finally{await browser.close()}
