// Lettore estratto dallo ZIP. Controllo dei sorgenti e delle interazioni senza rete.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import registro from '../registro/backend.json' with {type:'json'}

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
  await p.locator('.home a[href="#confronta/server.modifica.django.flask"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.backend-lab nav a[download]').click()])
  const archivio=readFileSync(await download.path())
  assert.ok(archivio.equals(readFileSync(join(dir,'moduli','laboratori-backend.zip'))))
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
    const box=p.locator('.backend-lab [data-fonte="'+id+'"]')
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


  const percorso=(k,a,b)=>'#confronta/server.'+[k,a,b].join('.')
  for(const [a,b] of [['django','flask'],['spring','laravel']]){
    await p.goto(url+percorso('modifica',a,b))
    await p.locator('[data-fonte="'+a+'.servizi-modifica"]').waitFor()
    const opzioni=await p.locator('[data-dati-vai=passo] option').evaluateAll(opts=>opts.map(x=>x.value))
    assert.equal(opzioni.length,10)
    for(const v of opzioni){
      await scegli('passo',v)
      const k=v.split('.')[1]
      await verifica(a+'.servizi-'+k)
      await verifica(b+'.servizi-'+k)
      const atteso={connessione:200,modello:422,rotte:404,accesso:401,filtro:200,lettura:200,
        creazione:201,modifica:412,elimina:204,risposta:428}[k]
      assert.deepEqual((await p.locator('.caso-api span').innerText()).match(/[0-9]{3}/g),[String(atteso),String(atteso)])
    }
  }
  await scegli('primo',percorso('risposta','laravel','spring'))
  await scegli('secondo',percorso('risposta','laravel','django'))
  await verifica('django.servizi-risposta')
  await p.waitForFunction(()=>document.activeElement?.dataset.datiVai==='secondo')
  await p.locator('.caso-api a').click()
  await verifica('http.servizi-contratto')
  for(const via of ['regole','browser','ponte','prove']){
    await p.locator('.backend-lab nav a[href^="#confronta/server.'+via+'."]').first().click()
    await p.waitForURL(new RegExp('server[.]'+via+'[.]'))
    const ids=Object.keys(registro).filter(id=>registro[id].via===via)
    for(const chiave of ids){
      await scegli('funzione','#confronta/server.'+via+'.'+registro[chiave].k)
      await verifica(chiave)
    }
  }
  assert.equal(viste.size,Object.keys(registro).length)
  for(const hash of ['accesso.django.spring','lettura.flask.laravel','regole.distanza-java','browser.fetch','ponte.archivio','prove.conflitto']){
    await p.goto(url+'#confronta/server.'+hash)
    await p.locator('.backend-lab h1').waitFor()
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' '+width)
    }
  }
  for(const id of ['django.servizi-modifica','flask.servizi-risposta','spring.servizi-filtro','laravel.servizi-lettura']){
    await p.goto(url+'#v/'+id)
    await p.locator('.vista-voce .modi a[href^="#cerca/"]').first().click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(registro[id].api),id)
  }
  await p.setContent(files.get('INDICE.html'))
  assert.equal(await p.locator('details').count(),82)
  await p.selectOption('#db','laravel')
  assert.equal(await p.locator('details:visible').count(),15)
  await p.fill('#testo','findOrFail')
  assert.equal(await p.locator('details:visible').count(),1)
  await p.locator('button[type=reset]').click()
  await p.waitForFunction(()=>document.querySelectorAll('details:not([hidden])').length===82)
  assert.deepEqual(errori,[])
  console.log(viste.size,'sorgenti, esiti HTTP, 5 larghezze, 4 riferimenti, filtri e ZIP verificati')
}finally{await browser.close()}
