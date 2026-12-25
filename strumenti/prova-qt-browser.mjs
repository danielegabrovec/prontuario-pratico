// Lettore estratto dallo ZIP, senza rete. Nessun programma nativo eseguito dalla pagina.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import fonti from '../registro/banco-qt.json' with {type:'json'}
import casi from './laboratori-qt/prove/casi.json' with {type:'json'}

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
  await p.locator('.home a[href="#confronta/banco.avvio"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-qt a[download]').click()])
  assert.ok(readFileSync(await download.path()).equals(readFileSync(join(dir,'moduli','laboratori-qt.zip'))))
  for(const [via,n,cat] of [['banco',12,['qt','qml','pyqt','pyside']],['qtprove',40,[]],
    ['qtcpp',40,['cpp']],['qtdati',27,['qt']],['qtbuild',6,['cmake']]]){
    await p.locator(`.lab-qt nav a[href^="#confronta/${via}."]`).first().click()
    const menu=p.locator(`#caso-desktop[data-via-lab="${via}"]`)
    await menu.waitFor()
    const ids=await menu.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
    assert.equal(ids.length,n)
    for(const id of ids){
      await menu.selectOption(id)
      if(!cat.length){
        const caso=casi.find(c=>c.id===id)
        const box=p.locator(`[data-prova-qt="${id}"]`)
        await box.waitFor()
        assert.deepEqual(await box.locator('.mag-esito b').allTextContents(),Object.values(caso.attesi).map(s=>s||'Vuoto'))
        assert.equal(await box.locator('li').count(),caso.passi.length||1)
      }
      for(const k of cat){
        const voce=k+'.banco-'+id
        const box=p.locator(`.lab-qt [data-catalogo="${k}"]`)
        await box.locator(`a[href="#v/${voce}"]`).waitFor()
        assert.equal(await box.locator('figure').last().locator('pre code').textContent(),voci.get(voce).k.t,voce)
        visti.add(voce)
      }
    }
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:830})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),via+' '+width)
    }
    console.log(via,n,'selezioni verificate')
  }
  assert.equal(visti.size,Object.keys(fonti).length)
  for(const id of ['qt.banco-rollback','qt.banco-get','qml.banco-ordine','pyside.banco-avvio','pyqt.banco-apertura']){
    await p.goto(url+'#v/'+id)
    const a=p.locator('.vista-voce .modi a[href^="#cerca/"]').first()
    await a.click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(fonti[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(visti.size,'sorgenti, 40 casi, ZIP e riferimenti API verificati')
}finally{await browser.close()}
