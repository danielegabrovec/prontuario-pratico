import {chromium} from 'playwright'
import {randomBytes} from 'node:crypto'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync} from 'node:fs'
import assert from 'node:assert/strict'
import {avvia,crea,varianti} from '../laboratori-backend/strumenti.mjs'
import {interfaccia} from '../laboratori-backend/web/ponte.mjs'

const browser=await chromium.launch({channel:process.env.PP_BROWSER||'msedge'})
// I frontend successivi riusano lo stesso percorso di collaudo senza cambiare il server.
const frontali=process.argv.includes('--frontend')
const viste=['vue','angular','svelte','lts']
async function prova(nome,vista){
  const interfacciaAttiva=vista?(await import('../laboratori-frontend/dist/'+vista+'/ponte.mjs')).interfaccia:interfaccia
  const dir=mkdtempSync(join(tmpdir(),'prove-web-'))
  const chiave=randomBytes(32).toString('hex')
  const file=join(dir,'inventario.sqlite')
  console.log('Collaudo',vista||'base',nome)
  const ctx=await browser.newContext({viewport:{width:1250,height:850}})
  let servizio,web
  const errori=[]
  try{
    crea(file)
    servizio=await avvia(nome,file,chiave)
    web=await interfacciaAttiva(servizio,chiave,nome)
    for(const headers of [{},{'X-Vista':'scorte',Origin:'http://example.invalid'}]){
      assert.equal((await fetch(web.url+'/articoli',{headers})).status,403)
    }
    await ctx.route('**/*',r=>{
      if(!r.request().url().startsWith(web.url+'/')){errori.push('rete esterna');return r.abort()}
      return r.continue()
    })
    async function apri(){
      const p=await ctx.newPage()
      p.setDefaultTimeout(9000)
      p.on('pageerror',e=>{errori.push(e.message);console.error(e.message)})
      p.on('request',r=>{if(JSON.stringify(r.headers()).includes(chiave))errori.push('chiave nel browser')})
      await p.goto(web.url)
      await pronto(p,'Articolo 1 caricato.')
      return p
    }
    const pronto=async(p,valore)=>{
      await p.waitForFunction(t=>!document.querySelector('#comandi').disabled&&
        (!t||document.querySelector('#stato').textContent.includes(t)),valore)
    }
    const a=await apri(),b=await apri()
    await a.bringToFront()
    if(vista){
      assert.match(await a.locator('#totale').innerText(),/12,40/)
      await a.fill('#pezzi','22')
      await a.click('#annulla')
      await pronto(a,'Bozza annullata')
      assert.equal(await a.inputValue('#pezzi'),'4')
      await a.fill('[name=q]','assente')
      await a.click('#filtri button[type=submit]')
      await pronto(a,'Nessun risultato')
      await a.click('#tutti')
      await pronto(a,'Articolo 1')
    }
    await a.fill('#pezzi','8')
    await a.click('#salva')
    await pronto(a,'salvato')
    await b.bringToFront()
    await b.fill('#pezzi','9')
    await b.click('#salva')
    await pronto(b,vista?'HTTP 412':'altra finestra')
    assert.equal(await b.inputValue('#pezzi'),'9')
    b.once('dialog',d=>d.accept())
    await b.click('#rileggi')
    await pronto(b,'caricato')
    assert.equal(await b.inputValue('#pezzi'),'8')
    await a.bringToFront()
    await a.fill('[name=q]','PEN')
    await a.press('[name=q]','Enter')
    await pronto(a,'Articolo 2')
    assert.equal(await a.locator('#elenco tr').count(),1)
    for(let i=4;i<=6;i++){
      await a.click('#nuovo')
      if(vista)await pronto(a,'codice libero')
      await a.fill('#id',String(i))
      await a.fill('#nome',i===4?'Caffè 50%_':'Agenda '+i)
      await a.fill('#pezzi','12')
      await a.fill('#euro','1,009')
      await a.click('#salva')
      await pronto(a,'due decimali')
      await a.fill('#euro','1,09')
      await a.click('#salva')
      await pronto(a,'Articolo '+i+' salvato')
    }
    await a.click('#avanti')
    await pronto(a,'Articolo 6 caricato')
    assert.equal(await a.locator('#elenco tr').count(),1)
    await a.click('#prima')
    await pronto(a,'Articolo 1 caricato')
    if(vista){
      await a.click('#avanti')
      await pronto(a,'Articolo 6 caricato')
      await a.click('#indietro')
      await pronto(a,'Articolo 1 caricato')
      await a.screenshot({path:'verifiche/schermate/frontend-'+vista+'.png',fullPage:true})
    }
    if(!vista&&nome==='django')await a.screenshot({path:'verifiche/schermate/backend-web.png',fullPage:true})
    await a.selectOption('[name=modo]','contiene')
    await a.fill('[name=q]','50%_')
    await a.click('#filtri button:first-of-type')
    await pronto(a,'Articolo 4 caricato')
    assert.equal(await a.inputValue('#nome'),'Caffè 50%_')
    a.once('dialog',d=>d.dismiss())
    await a.click('#elimina')
    assert.equal(await a.inputValue('#id'),'4')
    a.once('dialog',d=>d.accept())
    await a.click('#elimina')
    await pronto(a,'eliminato')
    assert.equal(await a.locator('#elenco tr').count(),5)
    assert.equal(await a.locator('#elenco').getByText('Caffè 50%_').count(),0)
    await a.reload()
    await pronto(a,'Articolo 1 caricato')
    assert.equal(await a.inputValue('#pezzi'),'8')
    for(const width of [320,390,768,1024,1360]){
      await a.setViewportSize({width,height:840})
      assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nome+' '+width)
      if(width===390&&vista)await a.screenshot({path:'verifiche/schermate/frontend-'+vista+'-mobile.png',fullPage:true})
      if(width===390&&!vista&&nome==='django')await a.screenshot({path:'verifiche/schermate/backend-telefono.png',fullPage:true})
    }
    assert.deepEqual(errori,[])
    console.log(vista?vista+' '+nome:nome,'CRUD, filtri, cursore, conflitto e riapertura OK')
  }finally{
    await ctx.close()
    await web?.chiudi()
    await servizio?.chiudi()
    rmSync(dir,{recursive:true,force:true,maxRetries:4})
  }
}
try{
  if(frontali){
    const selezione=process.argv.slice(3)
    const abbinamenti={vue:'django',angular:'spring',svelte:'laravel',lts:'flask'}
    for(const v of viste)if(!selezione.length||selezione.includes(v))await prova(abbinamenti[v],v)
  }else for(const n of process.argv.length>2?process.argv.slice(2):varianti)await prova(n)
}finally{await browser.close()}
