// Lettore estratto dallo ZIP. Controllo dei sorgenti e delle interazioni senza rete.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import registro from '../registro/avanzati.json' with {type:'json'}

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
  await p.locator('.home a[href="#confronta/av.api.modifica.fastapi.aspnet"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.av-lab nav a[download]').click()])
  const archivio=readFileSync(await download.path())
  assert.ok(archivio.equals(readFileSync(join(dir,'moduli','dati-avanzati.zip'))))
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
    const box=p.locator('.av-lab [data-fonte="'+id+'"]')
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
  for(const [via,coppie] of Object.entries({api:[['fastapi','node'],['aspnet','axum']],
    orm:[['sqlalchemy','efcore'],['prisma','drizzle'],['diesel','sqlx']]})){
    await p.locator('.av-lab nav a[href^="#confronta/av.'+via+'."]').click()
    for(const [a,b] of coppie){
      const inizio='#confronta/av.'+via+'.modifica.'
      const prima=await p.locator('[data-dati-vai=primo] option').evaluateAll((opts,a)=>opts.find(x=>x.value.split('.').at(-2)===a)?.value,a)
      await scegli('primo',prima)
      await scegli('secondo',inizio+a+'.'+b)
      const opzioni=await p.locator('[data-dati-vai=passo] option').evaluateAll(opts=>opts.map(x=>x.value))
      for(const v of opzioni){
        await scegli('passo',v)
        const k=v.split('.')[2]
        await verifica(a+'.crud-'+k)
        await verifica(b+'.crud-'+k)
      }
      await p.goto(url+inizio+a+'.'+b)
    }
  }
  for(const via of ['schema','client','ricerca','contratto','backup']){
    await p.locator('.av-lab nav a[href^="#confronta/av.'+via+'."]').click()
    await p.waitForURL(new RegExp('av\\.'+via+'\\.'))
    const opzioni=await p.locator('[data-dati-vai=passo] option').evaluateAll(opts=>opts.map(x=>x.value))
    const attesi=Object.keys(registro).filter(id=>registro[id].via===via)
    assert.equal(new Set(opzioni).size,attesi.length)
    for(const [i,v] of opzioni.entries()){
      await scegli('passo',v)
      await verifica(attesi[i])
    }
  }
  assert.equal(viste.size,Object.keys(registro).length)
  await p.goto(url+'#confronta/av.contratto.gara')
  const salva=p.locator('[data-av-salva]')
  await salva.first().click()
  await salva.last().click()
  assert.match(await p.locator('.av-posto p').last().innerText(),/412/)
  assert.equal(await p.locator('.av-gara .mag-esito b').innerText(),'8 pezzi')
  await p.locator('[data-av-leggi]').last().click()
  await salva.last().click()
  assert.equal(await p.locator('.av-gara .mag-esito b').innerText(),'9 pezzi')
  await p.locator('[data-av-riparti]').click()
  assert.equal(await p.locator('.av-gara .mag-esito b').innerText(),'4 pezzi')
  await p.goto(url+'#confronta/av.ricerca.bm25')
  const query=p.locator('.av-ricerca input[name=q]')
  const nomi=p.locator('.av-risultati li b')
  await query.waitFor()
  assert.deepEqual(await nomi.allTextContents(),['Penna'])
  await query.fill('caffe')
  await p.locator('.av-ricerca select').selectOption('prefisso')
  assert.deepEqual(await nomi.allTextContents(),['Caffè nero','Caffè in grani'])
  await p.locator('.av-ricerca input[name=minimo]').fill('2')
  assert.deepEqual(await nomi.allTextContents(),['Caffè nero'])
  await p.locator('[data-av-tutti]').click()
  assert.equal(await nomi.count(),7)
  assert.ok(await query.evaluate(x=>x===document.activeElement))
  for(const hash of ['orm.annulla.prisma.diesel','api.modifica.node.axum','ricerca.dinamica','contratto.gara','backup.ripristina']){
    await p.goto(url+'#confronta/av.'+hash)
    await p.locator('.av-lab h1').waitFor()
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' '+width)
    }
  }
  for(const id of ['prisma.crud-leggi','drizzle.crud-modifica','sqlalchemy.crud-crea','diesel.crud-annulla','sqlx.crud-apri','efcore.crud-modifica']){
    await p.goto(url+'#v/'+id)
    await p.locator('.vista-voce .modi a[href^="#cerca/"]').first().click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(registro[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(viste.size,'sorgenti, conflitto, ricerca, 5 larghezze, 6 riferimenti e ZIP verificati')
}finally{await browser.close()}
