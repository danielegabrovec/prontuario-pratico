// Lettore estratto dallo ZIP, senza rete. Nessun programma nativo eseguito dalla pagina.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import fonti from '../registro/laboratorio-net.json' with {type:'json'}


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
  await p.locator('.home a[href="#confronta/netapi.lista"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-net a[download][href*="laboratori-net"]').click()])
  assert.ok(readFileSync(await download.path()).equals(readFileSync(join(dir,'moduli','laboratori-net.zip'))))
  for(const [via,n] of Object.entries({netapi:10,csharp:40,netef:20,netserver:14,netweb:12,netclient:6,netviste:3})){
    await p.locator(`.lab-net nav a[href^="#confronta/${via}."]`).first().click()
    const menu=p.locator(`#caso-desktop[data-via-lab="${via}"]`)
    await menu.waitFor()
    const ids=await menu.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
    assert.equal(ids.length,n)
    for(const id of ids){
      await menu.selectOption(id)
      const elenco=via==='netapi'?['aspnet.net-'+id,'fastapi.net-'+id,'axum.mag-'+id]:
        via==='netviste'?['wpf.net-'+id,'avalonia.net-'+id,'maui.net-'+id]:[id]
      for(const voce of elenco){
        const k=voce.split('.')[0]
        const box=p.locator(`.lab-net [data-catalogo="${k}"]`)
        await box.locator(`a[href="#v/${voce}"]`).waitFor()
        assert.equal(await box.locator('figure').last().locator('pre code').textContent(),voci.get(voce).k.t,voce)
        if(k!=='axum')visti.add(voce)
      }
      if(via==='netapi'){
        await p.locator('.lab-net .testata summary').click()
        assert.equal(await p.locator('.net-contratto code').textContent(),fonti['aspnet.net-'+id].rich)
        assert.equal(await p.locator('.net-contratto span').textContent(),fonti['aspnet.net-'+id].esito)
      }
    }
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:830})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),via+' '+width)
    }
    console.log(via,n,'selezioni verificate')
  }
  assert.equal(visti.size,Object.keys(fonti).length)
  for(const id of ['efcore.net-preleva','cs.net-join','aspnet.net-lista','fastapi.net-prelievo','blazor.net-stato','wpf.net-campo']){
    await p.goto(url+'#v/'+id)
    const a=p.locator('.vista-voce .modi a[href^="#cerca/"]').first()
    await a.click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(fonti[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(visti.size,'sorgenti, 10 confronti, ZIP e riferimenti API verificati')
}finally{await browser.close()}
