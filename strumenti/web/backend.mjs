// I backend vengono avviati e arrestati dal collaudo del laboratorio .NET.
import {chromium} from 'playwright'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {creaServer} from '../laboratori-web/server/avvio.mjs'

export async function confronta(base){
  const porta=new URL(base).port
  const server=creaServer(':memory:',{},porta)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  try {
    const browser=await chromium.launch({channel:'msedge'})
    try{
      const p=await browser.newPage()
      p.setDefaultTimeout(7500)
      for(const path of ['/','/react']){
        await p.goto('http://127.0.0.1:'+server.address().port+path)
        await p.locator('#valore').getByText('12,40 EUR',{exact:true}).waitFor()
        await p.locator('#testo').fill('PEN')
        await p.locator('.prodotto').first().click()
        assert.equal(await p.locator('#nome').innerText(),'Penna')
        assert.equal(await p.locator('#valore').innerText(),'2,40 EUR')
        await p.locator('#aggiorna').click()
        await p.getByText('Dati aggiornati',{exact:true}).waitFor()
      }
      console.log('Interfacce JS e React · filtro e dettaglio OK')
    } finally {await browser.close()}
  } finally {server.close()}
}
