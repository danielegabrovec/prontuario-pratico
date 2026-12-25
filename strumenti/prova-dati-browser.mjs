// Confronta tutte le schede del laboratorio con i file scaricati dal manuale offline.
import {chromium} from 'playwright'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import fonti from '../registro/laboratorio-dati.json' with {type:'json'}
import info from './laboratori-dati/percorsi.json' with {type:'json'}

const dir=resolve(process.argv[2]||'.')
const url=pathToFileURL(join(dir,'manuale.html')).href
const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
const browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
try {
  const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
  const errori=[],viste=new Set()
  p.setDefaultTimeout(4500)
  p.on('pageerror',err=>errori.push(err.message))
  await p.route(/^https?:/,r=>{errori.push(r.request().url());r.abort()})
  await p.goto(url+'#/')
  await p.locator('.home a[href="#confronta/dati.connessioni.sqlite.py"]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.lab-dati nav a[download]').click()])
  const archivio=readFileSync(await download.path())
  assert.ok(archivio.equals(readFileSync(join(dir,'moduli','laboratori-dati.zip'))))
  const zip=await JSZip.loadAsync(archivio,{checkCRC32:true})
  const files=new Map()
  for(const [k,f] of Object.entries(zip.files)){
    assert.ok(!k.includes('..')&&!k.startsWith('/')&&!/(\.env|\.sqlite|\.dll|\.exe|\.pyc|\.temp|node_modules)/.test(k),k)
    const s=await f.async('string')
    assert.ok(!s.includes('C:\\Users\\')&&!/sb_secret_|sbp_[a-z0-9]{20,}/.test(s),k)
    files.set(k,s)
  }
  for(const file of ['LEGGIMI.md','ALGORITMI.md','CONNESSIONI.md'])assert.ok(files.get(file)?.length>1000)
  async function verifica(id){
    const f=fonti[id]
    const box=p.locator('.lab-dati [data-fonte="'+id+'"]')
    await box.waitFor()
    const righe=files.get(f.file).split('\n')
    const blocchi=await box.locator('figure pre code').allTextContents()
    const intervalli=[[f.da,f.a],...(f.extra||[])]
    assert.equal(blocchi.length,intervalli.length,id)
    for(const [da,a] of intervalli){
      const parte=righe.slice(da-1,a)
      const n=Math.min(...parte.filter(x=>x.trim()).map(x=>x.length-x.trimStart().length))
      assert.ok(blocchi.includes(parte.map(x=>x.slice(n)).join('\n')),id+' '+da)
    }
    viste.add(id)
  }
  async function seleziona(tipo,via){
    const s=p.locator('[data-dati-vai="'+tipo+'"]')
    await s.selectOption('#confronta/dati.'+via)
    await p.waitForURL(url+'#confronta/dati.'+via)
  }
  const motori=Object.keys(info.motori)
  let lingua='py'
  for(const db of motori){
    await seleziona('motore','connessioni.'+db+'.'+lingua)
    for(const l of Object.keys(info.lingue)){
      await seleziona('client','connessioni.'+db+'.'+l)
      await verifica('dbcodice.arch-'+l+'-'+db)
      assert.ok((await p.locator('.guida-dati').textContent()).includes('node percorso.mjs '+db+' '+l))
      lingua=l
    }
  }
  for(const db of motori){
    await p.goto(url+'#confronta/dati.algoritmi.'+db+'.crea')
    await verifica(db+'.arch-crea')
    for(const [id,f] of Object.entries(fonti).filter(([,f])=>f.via==='algoritmi'&&f.db===db)){
      await seleziona('algoritmo','algoritmi.'+db+'.'+f.k)
      await verifica(id)
    }
  }
  await p.goto(url+'#confronta/dati.algoritmi.sqlite.prefisso')
  await seleziona('confronto','algoritmi.sqlite.prefisso.mongo')
  await verifica('mongo.arch-prefisso')
  await verifica('sqlite.arch-prefisso')
  for(const db of motori){
    for(const [s,k] of Object.entries({fastapi:'lettura',node:'node',aspnet:'aspnet',axum:'axum'})){
      await p.goto(url+'#confronta/dati.backend.'+db+'.'+s+'.'+k)
      await verifica('dbcodice.arch-'+k)
      assert.ok((await p.locator('.guida-dati').textContent()).includes('node percorso.mjs '+db+' '+s))
      if(db==='sqlite'||(['mongo','redis','supabase'].includes(db)&&s==='fastapi')){
        const op=p.locator('[data-dati-vai="operazione"]')
        const opzioni=await op.locator('option').evaluateAll(a=>a.map(x=>x.value))
        for(const v of opzioni){
          const chiave='dbcodice.arch-'+v.split('.').at(-1)
          if(viste.has(chiave))continue
          await op.selectOption(v)
          await verifica('dbcodice.arch-'+v.split('.').at(-1))
        }
      }
    }
  }
  assert.equal(viste.size,Object.keys(fonti).length)
  for(const db of motori.slice(0,4)){
    await p.goto(url+'#confronta/dati.misure.'+db)
    assert.equal(await p.locator('.lab-dati meter').count(),2)
  }
  for(const hash of ['connessioni.sqlserver.cpp','algoritmi.sqlite.prefisso.mongo','backend.pg.fastapi.pyside','misure.sqlite']){
    await p.goto(url+'#confronta/dati.'+hash)
    await p.locator('.lab-dati h1').waitFor()
    if(await p.locator('.guida-dati').count())await p.locator('.guida-dati summary').first().click()
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' '+width)
    }
  }
  for(const id of ['sqlserver.arch-crea','mongo.arch-cerca','supabase.arch-eventi','redis.arch-preleva']){
    await p.goto(url+'#v/'+id)
    const link=p.locator('.vista-voce .modi a[href^="#cerca/"]').first()
    await link.click()
    await p.waitForSelector('.firma')
    assert.ok((await p.locator('.firma summary code').allTextContents()).includes(fonti[id].api),id)
  }
  assert.deepEqual(errori,[])
  console.log(viste.size,'schede, 42 connessioni, 28 configurazioni HTTP, 4 misure, API e ZIP verificati')
}finally{await browser.close()}
