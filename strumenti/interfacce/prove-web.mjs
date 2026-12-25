// Driver isolato. Esercita i componenti Razor dopo l'attivazione del circuito.
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { casi } from './azioni.mjs'

async function indirizzo(server){
  return new Promise((ok,no)=>{
    let testo=''
    const timer=setTimeout(()=>no(Error('Avvio Blazor scaduto')),25000)
    server.once('error',e=>{clearTimeout(timer);no(e)})
    server.once('exit',()=>{clearTimeout(timer);no(Error(testo.slice(-600)))})
    const leggi=data=>{
      testo+=data.toString()
      const m=testo.match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/)
      if(m){clearTimeout(timer);ok(m[1])}
      testo=testo.slice(-4000)
    }
    server.stdout.on('data',leggi)
    server.stderr.on('data',leggi)
  })
}
async function caso(p,base,el){
  const k=el.id.split('.')[1]
  await p.goto(base+'/'+k,{waitUntil:'domcontentloaded'})
  await p.locator('main[data-caso="'+k+'"]').waitFor()
  const output=p.locator('main output')
  const esiti=[],attesi=el.uscita.trim().split('\n')
  for(const [op,id,valore] of casi[k].web){
    const campo=p.locator('main #'+id)
    if(op==='clic')await campo.click()
    else if(op==='testo')await campo.fill(valore)
    else if(op==='scegli')await campo.selectOption(valore)
    else if(op==='invio')await campo.press('Enter')
    else if(op==='leggi'){
      await p.waitForFunction(t=>document.querySelector('main output')?.textContent.trim()===t,attesi[esiti.length],{timeout:3200})
      esiti.push((await output.textContent()).trim())
    }else throw Error('Azione non prevista: '+op)
  }
  return esiti.join('\n')
}
export async function verificaWeb(dir,env,elementi){
  const server=spawn('dotnet',['AtlanteBlazor.dll','--urls','http://127.0.0.1:0'],
    {cwd:join(dir,'pubblicato'),env,windowsHide:true,stdio:['ignore','pipe','pipe']})
  let browser
  try{
    const base=await indirizzo(server)
    browser=await chromium.launch({channel:process.env.PP_BROWSER||undefined})
    const p=await browser.newPage({viewport:{width:930,height:760}})
    const errori=[]
    p.setDefaultTimeout(5000)
    p.on('pageerror',err=>errori.push(err.message))
    p.on('console',m=>{if(m.type()==='error')errori.push(m.text())})
    await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort())
    p.on('response',r=>{if(r.status()>=400)errori.push(r.status()+' '+r.url().slice(base.length))})
    await p.goto(base)
    try {await p.locator('ol a').first().waitFor()}
    catch {throw Error(errori.join(' ').slice(0,440)+' '+(await p.locator('body').innerText()).slice(0,120))}
    if(await p.locator('ol a').count()!==elementi.length)throw Error('Indice Razor incompleto')
    const risultati=[]
    for(const el of elementi){
      try{
        const uscita=await caso(p,base,el)
        if(errori.length)throw Error(errori.splice(0).join(' ').slice(0,320))
        risultati.push({ok:true,livello:'eseguito',uscita,strumento:'Blazor Server · .NET 11 · Chromium'})
      }catch(err){
        const dato=await p.locator('main output').first().textContent({timeout:300}).catch(()=>'nessuna uscita')
        risultati.push({ok:false,livello:'eseguito',errore:el.id+' — '+dato+' — '+err.message.slice(0,280)})
        errori.length=0
      }
    }
    return risultati
  }finally{
    await browser?.close()
    if(server.exitCode===null&&server.pid){
      const chiuso=once(server,'exit')
      server.kill()
      await chiuso
    }
  }
}
