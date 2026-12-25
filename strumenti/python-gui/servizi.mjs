// I laboratori per API e dati sono indipendenti dai toolkit grafici.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { readFileSync,writeFileSync } from 'node:fs'
import { daProvare,libro } from '../schede.mjs'
import { pagine } from './pagine.mjs'

export async function pacchettoServizi(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  const file=(nome,corpo)=>zip.file(nome,corpo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  const estrai=cat=>dati.voci.filter(v=>v.catalogo===cat&&!v.id.includes('.net-')&&!v.id.includes('.arch-')&&!v.id.startsWith('fastapi.crud-'))
  const indice=['# Prove dei servizi e dei dati']
  for(const [path,s] of pagine(estrai('razor').map(v=>({...daProvare(v)[0],titolo:v.titolo}))))
    file('razor/'+path,s)
  file('fastapi/requirements.txt','fastapi==0.168.4\nuvicorn==0.58.0\nhttpx==0.29.0\n')
  for(const cat of ['fastapi','razor','sqlserver']){
    indice.push('## '+cat)
    for(const v of estrai(cat)){
      const nome=v.id.split('.')[1]
      indice.push('### '+nome+' · '+v.titolo,v.cosa,v.nota||'',v.uscita.split('\n').map(l=>'    '+l).join('\n'))
      if(cat==='sqlserver')file('sqlserver/'+nome+'.sql','SET NOCOUNT ON;\n'+v.codice.testo+'\n')
      if(cat!=='fastapi')continue
      file('fastapi/'+nome+'/server.py',v.codice.testo+'\n')
      file('fastapi/'+nome+'/verifica.py',`import asyncio
import httpx
from server import app

async def main():
    trasporto = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=trasporto, base_url="http://esempio") as client:
${v.prepara[0].testo.split('\n').map(l=>'        '+l).join('\n')}

if __name__ == "__main__":
    asyncio.run(main())
`)
    }
  }
  file('ESEMPI.md',indice.join('\n\n')+'\n')
  file('LEGGIMI.md',readFileSync(new URL('./SERVIZI.md',import.meta.url)))
  file('LICENSE',readFileSync(join(libro,'LICENSE')))
  writeFileSync(join(libro,'moduli','laboratori-servizi.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
