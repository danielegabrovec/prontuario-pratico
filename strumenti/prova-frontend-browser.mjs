// Lettore estratto dallo ZIP. Controllo dei sorgenti e delle interazioni senza rete.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import registro from '../registro/frontend.json' with {type:'json'}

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
  await p.locator('.home a[href="#confronta/client.righe.vue.angular"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.frontend-lab nav a[href="moduli/laboratori-frontend.zip"]').click()])
  const archivio=readFileSync(await download.path())
  assert.ok(archivio.equals(readFileSync(join(dir,'moduli','laboratori-frontend.zip'))))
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
    const box=p.locator('.frontend-lab [data-fonte="'+id+'"]')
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



  const percorso=(k,a,b)=>'#confronta/client.'+[k,a,b].join('.')
  for(const [a,b] of [['vue','angular'],['svelte','vue']]){
    await p.goto(url+percorso('righe',a,b))
    await p.locator('[data-fonte="'+a+'.vista-righe"]').waitFor()
    const opzioni=await p.locator('[data-dati-vai=passo] option').evaluateAll(opts=>opts.map(x=>x.value))
    assert.equal(opzioni.length,12)
    for(const v of opzioni){
      await scegli('passo',v)
      const k=v.split('.')[1]
      await verifica(a+'.vista-'+k)
      await verifica(b+'.vista-'+k)
      const link=await p.getByRole('link',{name:'Logica TypeScript'}).getAttribute('href')
      assert.ok(registro['ts.vista-'+link.split('.').at(-1)])
    }
  }
  await scegli('primo',percorso('esito','vue','svelte'))
  await scegli('secondo',percorso('esito','vue','angular'))
  await verifica('angular.vista-esito')
  await p.waitForFunction(()=>document.activeElement?.dataset.datiVai==='secondo')
  await p.getByRole('link',{name:'Logica TypeScript'}).click()
  await verifica('ts.vista-attesa')
  const ids=Object.keys(registro).filter(id=>registro[id].via==='logica')
  for(const chiave of ids){
    await scegli('passo','#confronta/client.ts.'+registro[chiave].k)
    await verifica(chiave)
  }
  assert.equal(viste.size,Object.keys(registro).length)
  for(const hash of ['azioni.vue.angular','righe.svelte.angular','ts.cronologia','stato.angular.vue']){
    await p.goto(url+'#confronta/client.'+hash)
    await p.locator('.frontend-lab h1').waitFor()
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' '+width)
    }
  }
  for(const id of ['vue.vista-stato','angular.vista-stato','svelte.vista-stato']){
    await p.goto(url+'#v/'+id)
    await p.locator('.vista-voce .modi a[href^="#cerca/"]').first().click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(registro[id].api),id)
  }
  await p.setContent(files.get('INDICE.html'))
  assert.equal(await p.locator('details').count(),53)
  await p.selectOption('#db','vue')
  assert.equal(await p.locator('details:visible').count(),12)
  await p.fill('#testo','shallowRef')
  assert.equal(await p.locator('details:visible').count(),1)
  await p.locator('button[type=reset]').click()
  await p.waitForFunction(()=>document.querySelectorAll('details:not([hidden])').length===53)
  assert.deepEqual(errori,[])
  console.log(viste.size,'sorgenti, logica, 5 larghezze, 3 riferimenti, filtri e ZIP verificati')
}finally{await browser.close()}
