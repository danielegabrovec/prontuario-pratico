// Confronto di controlli reali, compreso l'eseguibile Windows preparato da Electron Packager.
import {chromium,_electron} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as pausa} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {ambienteFigli,nuovaCartella,pulisciGiro} from '../adattatori/comune.mjs'

const dir=resolve(process.argv[2]||'strumenti/laboratori-web')
const {creaServer}=await import(pathToFileURL(join(dir,'server/avvio.mjs')))
const foto=nome=>join('verifiche','schermate','web-'+nome+'.png')
const errori=[]
function controlla(p) {
  p.setDefaultTimeout(7500)
  p.on('pageerror',e=>errori.push(e.message))
  p.on('request',r=>{
    const u=new URL(r.url())
    if(u.protocol.startsWith('http') && u.hostname!=='127.0.0.1')errori.push(u.origin)
  })
}
async function prova(p,tipo) {
  const desktop=tipo==='electron'
  await p.getByText('Dati aggiornati',{exact:true}).waitFor()
  await p.locator('#valore').getByText('12,40 EUR',{exact:true}).waitFor()
  assert.equal(await p.locator('.prodotto').count(),3)
  const testo=p.locator('#testo')
  await testo.fill('PEN')
  await testo.press('Enter')
  assert.equal(await p.locator('#valore').innerText(),'2,40 EUR')
  const riga=p.locator('.prodotto').first()
  await riga.focus()
  await riga.press('Enter')
  await p.locator('#nome').getByText('Penna',{exact:true}).waitFor()
  assert.equal(await riga.getAttribute('aria-pressed'),'true')
  await p.locator('#stato').selectOption('esauriti')
  await p.getByText('Nessun prodotto trovato.',{exact:true}).waitFor()
  assert.equal(await p.locator('#dettaglio').isVisible(),false)
  await p.getByRole('button',{name:'Azzera'}).click()
  assert.ok(await testo.evaluate(el=>document.activeElement===el))
  await p.locator('#ordine').selectOption('nome')
  assert.equal(await riga.locator('.nome').innerText(),'Gomma')
  await p.locator('#ordine').selectOption('valore')
  assert.equal(await riga.locator('.nome').innerText(),'Quaderno')
  await p.locator('#stato').selectOption('presenti')
  assert.equal(await p.locator('.prodotto').count(),2)
  await p.getByRole('button',{name:'Azzera'}).click()
  const richiesta=!desktop?p.waitForResponse(r=>tipo==='next'?r.request().method()==='POST':r.url().endsWith('/dati')):null
  await p.locator('#aggiorna').click()
  if(richiesta)assert.ok((await richiesta).ok())
  await p.getByText('Dati aggiornati',{exact:true}).waitFor()
  await p.locator('.prodotto').nth(1).click()
  if(!desktop)await p.screenshot({path:foto(tipo)})
  if(!desktop){
    for(const width of [320,390,768,1024,1360]){
      await p.setViewportSize({width,height:840})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tipo+' '+width)
      if(width===390&&tipo==='next')await p.screenshot({path:foto('telefono'),fullPage:true})
    }
  }
  if(tipo==='next'){
    await p.getByRole('link',{name:'Apri scheda'}).click()
    await p.getByRole('heading',{name:'Penna'}).waitFor()
    await p.goto(new URL('/articoli/999',p.url()).href)
    await p.getByRole('heading',{name:'Prodotto assente'}).waitFor()
  } else if(!desktop){
    await p.route('**/dati',r=>r.fulfill({status:503,body:'{}'}))
    await p.locator('#aggiorna').click()
    await p.getByText(/Servizio non disponibile/).waitFor()
    assert.equal(await p.locator('#valore').innerText(),'12,40 EUR')
    await p.unroute('**/dati')
    await p.locator('#aggiorna').click()
    await p.getByText('Dati aggiornati',{exact:true}).waitFor()
  }
  console.log(tipo,'filtri, ordine, tastiera, dettaglio, aggiornamento OK')
}

async function eseguiNext(browser,porta){
  const s=createServer().listen(0,'127.0.0.1')
  await once(s,'listening')
  const libera=String(s.address().port)
  s.close()
  const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',libera],
    {cwd:dir,windowsHide:true,env:ambienteFigli({NEXT_TELEMETRY_DISABLED:'1',LETTURA_PORTA:porta})})
  let log=''
  for(const flusso of [child.stdout,child.stderr])flusso.on('data',t=>log+=t)
  try {
    for(let i=0;i<180&&!log.includes('Ready')&&child.exitCode===null;i++)await pausa(100)
    const p=await browser.newPage({viewport:{width:1080,height:800}})
    controlla(p)
    await p.goto('http://127.0.0.1:'+libera+'/')
    await prova(p,'next')
  }catch(e){console.error(log.slice(-550));throw e}
  finally{
    if(child.pid && child.exitCode===null){const fine=once(child,'exit');child.kill();await fine}
  }
}

async function electron(porta){
  const profilo=nuovaCartella('electron')
  for(const giro of [1,2]){
    const app=await _electron.launch({
      executablePath:join(dir,'pacchetti/MagazzinoAtlante-win32-x64/MagazzinoAtlante.exe'),
      cwd:dir,args:['--user-data-dir='+profilo],timeout:18000,
      env:ambienteFigli({LETTURA_PORTA:porta,ATLANTE_PROVA:'1'})
    })
    try{
      const p=await app.firstWindow()
      // Permette al compositore di aggiornare anche la finestra invisibile di collaudo.
      await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.setBackgroundThrottling(false))
      controlla(p)
      await p.getByText('Dati aggiornati',{exact:true}).waitFor()
      assert.deepEqual(await p.evaluate(()=>[typeof window.require,typeof window.process,Object.keys(window.atlante).sort()]),
        ['undefined','undefined',['elenco','preferenze','salva']])
      if(giro===1){
        await prova(p,'electron')
        await p.locator('#nome').getByText('Penna',{exact:true}).waitFor()
        await pausa(450)
        const immagine=await app.evaluate(async ({BrowserWindow})=>{
          const finestra=BrowserWindow.getAllWindows()[0]
          finestra.webContents.invalidate()
          await new Promise(ok=>setTimeout(ok,200))
          const png=await finestra.webContents.capturePage(undefined,{stayHidden:true,stayAwake:true})
          return png.toPNG().toString('base64')
        })
        assert.ok(immagine.length>1000,'Cattura della finestra vuota')
        const {writeFile}=await import('node:fs/promises')
        await writeFile(foto('electron'),Buffer.from(immagine,'base64'))
        await p.locator('#testo').fill('PEN')
        await p.locator('#ordine').selectOption('nome')
        assert.equal((await p.evaluate(()=>window.atlante.preferenze())).testo,'PEN')
      }else{
        assert.equal(await p.locator('#testo').inputValue(),'PEN')
        assert.equal(await p.locator('#ordine').inputValue(),'nome')
        assert.equal(await p.locator('#valore').innerText(),'2,40 EUR')
        console.log('Electron · preferenze dopo riapertura e isolamento OK')
      }
    }finally{await app.close()}
  }
}

const server=creaServer(':memory:')
server.listen(0,'127.0.0.1')
await once(server,'listening')
const porta=server.address().port
try{
  if(process.argv[3]!=='desktop'){
    const browser=await chromium.launch({channel:'msedge'})
    try{
      for(const tipo of ['js','react']){
        const p=await browser.newPage({viewport:{width:1080,height:800}})
        controlla(p)
        await p.goto('http://127.0.0.1:'+porta+'/'+(tipo==='react'?'react':''))
        await prova(p,tipo)
        await p.close()
      }
      await eseguiNext(browser,porta)
    }finally{await browser.close()}
  }
  if(process.argv[3]!=='browser')await electron(String(porta))
  assert.deepEqual(errori,[])
}finally{
  server.close()
  pulisciGiro()
}
