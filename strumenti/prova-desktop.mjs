// Confronto delle coppie nell'HTML estratto e verifica dei sorgenti effettivamente scaricati.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { gunzipSync } from 'node:zlib'
const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
const percorso=resolve(process.argv[2]||'manuale.html')
const html=readFileSync(percorso,'utf8')
const d=JSON.parse(gunzipSync(Buffer.from(html.match(/<script id="dati"[^>]*>([^<]+)<\/script>/)[1],'base64')))
const nuova=process.argv.includes('--interfacce')
const famiglia=nuova?'interfacce':'desktop'
const primo=nuova?'maui':'wpf'
const locale=readFileSync(join(dirname(percorso),'moduli',nuova?'laboratori-maui-blazor.zip':'laboratori-desktop.zip'))
const zip=await JSZip.loadAsync(locale,{checkCRC32:true})
const casi=d.voci.filter(v=>v.cat===primo&&!v.id.includes('.net-')&&!v.id.includes('.scorte-')).map(v=>v.id.split('.')[1])
assert.equal(casi.length,40)
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try{
  const pagina=await browser.newPage({viewport:{width:1360,height:840},reducedMotion:'reduce'})
  const errori=[]
  pagina.on('pageerror',err=>errori.push(err.message))
  await pagina.route(/^https?:/,r=>{errori.push('Rete inattesa');r.abort()})
  pagina.setDefaultTimeout(5000)
  await pagina.goto(pathToFileURL(percorso).href+'#/')
  await pagina.locator(`.home a[href="#confronta/${famiglia}.saluto"]`).click()
  assert.equal(await pagina.locator('#caso-desktop option').count(),casi.length)
  const [download]=await Promise.all([pagina.waitForEvent('download'),pagina.locator('.lab-desktop a[download]').click()])
  assert.ok(readFileSync(await download.path()).equals(locale))
  console.log('Archivio scaricato dal lettore identico al pacchetto generato')
  for(const k of casi){
    await pagina.selectOption('#caso-desktop',k)
    await pagina.waitForSelector(`.lab-coppia [data-id="${primo}.${k}"]`)
    const viste=await pagina.locator('.lab-col').evaluateAll(cols=>cols.map(c=>({
      cat:c.dataset.catalogo,
      sorgenti:[...c.querySelectorAll('figure pre code')].map(code=>code.textContent),
      uscita:c.querySelector('samp')?.textContent,
      api:c.querySelector('.modi a[href^="#cerca/"]')?.getAttribute('href')
    })))
    assert.equal(viste.length,2)
    for(const {cat,sorgenti,uscita,api} of viste){
      const v=d.voci.find(x=>x.id===cat+'.'+k)
      const cartella=nuova?(cat==='maui'?'maui/App/Viste':'blazor/Viste'):cat
      const nome=cartella+'/Vista_'+k.replaceAll('-','_')+({wpf:'.xaml',avalonia:'.axaml',maui:'.xaml',blazor:'.razor'})[cat]
      const identico=(file,codice)=>file.includes(codice.split('\n').map(l=>l?(cat==='blazor'?'    ':'        ')+l:'').join('\n'))
      assert.equal(v.st,'E',v.id)
      assert.ok(api?.includes('modo=api'),v.id)
      if(nuova)assert.ok(sorgenti[0].includes(cat==='maui'?'dotnet run --project maui/App':'dotnet publish blazor/'))
      else assert.equal(sorgenti[0],'dotnet run -- apri '+k)
      assert.equal(sorgenti.at(-1),v.k.t)
      assert.equal(uscita,v.u,v.id)
      assert.ok(identico(await zip.file(nome+'.cs').async('string'),v.k.t),v.id)
      if(v.p?.length){
        assert.equal(sorgenti[1],v.p[0].t)
        const testo=await zip.file(nome).async('string')
        assert.ok(cat==='blazor'?testo.includes(v.p[0].t):identico(testo,v.p[0].t),v.id)
      }
    }
  }
  console.log('40 coppie, 80 esiti e sorgenti confrontati')
  const esempio=nuova?'blazor.saluto':'avalonia.seleziona'
  await pagina.selectOption('#caso-desktop',esempio.split('.')[1])
  await pagina.waitForSelector(`[data-id="${esempio}"]`)
  await pagina.locator('.lab-col .guida-desktop summary').first().click()
  for(const width of [320,390,768,1024,1360]){
    await pagina.setViewportSize({width,height:840})
    const esito=await pagina.evaluate(()=>{
      const [a,b]=[...document.querySelectorAll('.lab-col')].map(x=>x.getBoundingClientRect())
      return {fianco:Math.abs(a.top-b.top)<2,larghezza:document.documentElement.scrollWidth}
    })
    assert.equal(esito.fianco,width>900)
    assert.ok(esito.larghezza<=width+1,JSON.stringify(esito))
  }
  await pagina.locator('.lab-col [href^="#cerca/"]').last().click()
  await pagina.waitForSelector('.firma')
  await pagina.goBack()
  await pagina.waitForSelector(`[data-id="${esempio}"]`)
  assert.deepEqual(errori,[])
  console.log('Ritorno dalle API, 5 larghezze e assenza di rete verificati')
}finally{await browser.close()}
