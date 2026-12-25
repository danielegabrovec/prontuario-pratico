// Richieste ASGI via trasporto HTTPX in memoria, senza bind su porte locali.
import { join } from 'node:path'
import { esegui,normalizza,nuovaCartella } from './comune.mjs'
import { libro } from '../schede.mjs'
import { writeFileSync } from 'node:fs'

export default {
  nome:'fastapi', versione:'1',
  async strumento(){return 'FastAPI 0.168.4 · HTTPX ASGI'},
  async prova(elementi){
    const dir=nuovaCartella('fastapi')
    const file=join(dir,'verifica.py')
    writeFileSync(file,`import asyncio, json, sys, contextlib, io
sys.path.insert(0, sys.argv[1])
import fastapi, httpx
assert fastapi.__version__ == "0.168.4"
async def prova(caso):
    namespace = {"__name__": "server"}
    esito = io.StringIO()
    with contextlib.redirect_stdout(esito):
        exec(caso["server"], namespace)
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=namespace["app"]), base_url="http://esempio") as client:
            exec("async def verifica(client):\\n" + "\\n".join("    "+s for s in caso["richiesta"].splitlines()),namespace)
            await namespace["verifica"](client)
    return esito.getvalue().strip()
for caso in json.load(sys.stdin):
    try:
        print(json.dumps({"ok":True,"uscita":asyncio.run(prova(caso))}))
    except Exception as errore:
        print(json.dumps({"ok":False,"errore":str(errore)}))
`)
    const input=JSON.stringify(elementi.map(x=>({server:x.testo,richiesta:x.prepara[0].testo})))
    const r=await esegui('python',['-IB','-X','utf8',file,join(libro,'.cache','fastapi-lab')],{input,cwd:dir,timeout:45000})
    if(r.codice!==0)throw Error(normalizza(r.stderr,[dir]))
    const esiti=r.stdout.trim().split(/\r?\n/).map(x=>({...JSON.parse(x),livello:'eseguito'}))
    if(esiti.length!==elementi.length)throw Error('Mancano esiti HTTP')
    return esiti
  }
}
