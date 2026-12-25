import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {join} from 'node:path'

export async function interfacce(base,versione){
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const p=await browser.newPage({viewport:{width:1060,height:760},reducedMotion:'reduce'})
    const errori=[]
    p.setDefaultTimeout(5000)
    p.on('response',r=>{if(r.status()>=400)errori.push(r.status()+' '+new URL(r.url()).pathname)})
    p.on('console',m=>{if(m.type()==='error')errori.push(m.text().slice(0,200))})
    p.on('pageerror',e=>errori.push(e.message))
    await p.route('**/*',r=>{
      if(new URL(r.request().url()).origin===base)return r.continue()
      errori.push(r.request().url())
      return r.abort()
    })
    for(const modo of ['razor','blazor']){
      await p.goto(base+(modo==='razor'?'/':'/blazor'))
      const pulsante=p.getByRole('button',{name:'Cerca'})
      await p.waitForSelector('button[type=submit]:enabled')
      await p.getByText('12,40 EUR',{exact:true}).waitFor()
      assert.equal(await p.locator('tbody tr').count(),3)
      assert.equal(await p.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(242, 246, 251)')
      if(versione==='net10.0')await p.screenshot({path:join('verifiche','schermate','net-'+modo+'.png')})
      const campo=p.getByLabel('Nome prodotto')
      await campo.fill('PEN')
      await campo.press('Enter')
      await p.getByText('2,40 EUR',{exact:true}).waitFor()
      assert.equal(await p.locator('tbody th').innerText(),'Penna')
      if(modo==='razor'){
        await p.reload()
        await p.getByText('2,40 EUR',{exact:true}).waitFor()
      }
      await campo.fill('Gomma')
      await p.getByLabel('Solo disponibili').check()
      await pulsante.click()
      await p.getByText('Nessun prodotto trovato.').waitFor()
      await p.getByText('Azzera',{exact:true}).click()
      await p.getByText('12,40 EUR',{exact:true}).waitFor()
      for(const width of [320,390,768,1060]){
        await p.setViewportSize({width,height:750})
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),modo+width)
      }
      console.log(modo,'invio, filtro, disponibilità, azzeramento e 4 larghezze OK')
    }
    assert.deepEqual(errori,[])
  }finally{await browser.close()}
}
