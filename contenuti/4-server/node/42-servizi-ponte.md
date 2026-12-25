---
argomento: servizi-ponte
titolo: API · Dal browser al servizio
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs django e apri il collegamento locale mostrato nella console.
---

## Creare un nuovo archivio di esercizio {#servizi-archivio}
sintassi: execFileSync
cosa: Richiama lo script di manutenzione con il percorso come argomento distinto.
cerca: dal browser al servizio js api backend execfilesync archivio sqlite crud database
livello: medio
prova: esegui

Il comando crea interrompe l’esecuzione se il file esiste già.

```js
export function crea(file){
  execFileSync(python,['-B',join(comune,'python/manutenzione.py'),'crea',file],{cwd:base,windowsHide:true})
}
```

## Configurare il processo del backend {#servizi-ambiente}
sintassi: process.env
cosa: Passa al servizio soltanto le variabili necessarie.
cerca: dal browser al servizio js api backend process env ambiente sqlite crud
livello: medio
prova: esegui

Il percorso assoluto identifica lo stesso file anche quando il figlio lavora da un’altra directory.

```js
export async function avvia(nome,file,chiave){
  if(!varianti.includes(nome)||chiave.length<32||!existsSync(file))throw Error('Verifica variante, file e chiave')
  const porta=await portaLibera()
  const url='http://127.0.0.1:'+porta
  const ambiente=Object.fromEntries(Object.entries(process.env).filter(([k])=>
    /^(Path|SystemRoot|WINDIR|TEMP|TMP|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|JAVA_HOME|LANG|TZ|COMSPEC|PATHEXT)$/i.test(k)))
  const env={...ambiente,ATLANTE_FILE:resolve(file),ATLANTE_HTTP:String(porta),
    ATLANTE_API_KEY:chiave,PYTHONUTF8:'1',APP_ENV:'local',APP_DEBUG:'false'}
```

## Avviare il server selezionato da Node {#servizi-processo}
sintassi: spawn
cosa: Scegli fra cinque configurazioni note e passa gli argomenti senza una shell.
cerca: dal browser al servizio js api backend spawn processo sqlite crud database
livello: medio
prova: esegui

La variante lts cambia l’interprete, mantenendo lo stesso servizio Django.

```js
const programmi={
  django:[py('stabile'),'-B','python/avvia.py','django'],
  lts:[py('lts'),'-B','python/avvia.py','django'],
  flask:[py('stabile'),'-B','python/avvia.py','flask'],
  spring:['java','-jar','spring/target/inventario-1.0.0.jar'],
  laravel:[process.env.SCORTE_PHP||'php','-S','127.0.0.1:'+porta,'-t','laravel/public','laravel/public/index.php']
}
const [cmd,...args]=programmi[nome]
const p=spawn(cmd,args,{cwd:base,env,windowsHide:true,stdio:['ignore','pipe','pipe']})
```

## Aspettare che il backend richieda la chiave {#servizi-pronto}
sintassi: fetch
cosa: Invia una richiesta senza credenziale e attendi 401.
cerca: dal browser al servizio js api backend fetch pronto sqlite crud database
livello: medio
prova: esegui

Solo dopo questo riscontro il programma considera il servizio pronto per la prova autenticata.

```js
for(let i=0;i<180&&p.pid&&p.exitCode===null;i++){
  try{
    const r=await fetch(url+'/articoli',{redirect:'error',signal:AbortSignal.timeout(1600)})
    await r.arrayBuffer()
    if(r.status===401)return {url,porta,chiudi}
    if(r.status>=400)break
  }catch{}
  await pausa(120)
}
```

## Tenere la chiave di servizio fuori dal browser {#servizi-origine}
sintassi: X-Vista
cosa: Limita i percorsi e verifica host e origine prima dell’inoltro.
cerca: dal browser al servizio js api backend x vista origine sqlite crud
livello: medio
prova: esegui

Il ponte aggiunge la chiave sul server e usa X-Vista come vincolo del client locale.

```js
if(req.headers.host!==host || req.headers.origin && req.headers.origin!==url)return rifiuta(403)
if(req.method==='GET' && file.has(req.url)){
  const [percorso,tipo]=file.get(req.url)
  res.setHeader('Content-Type',tipo+'; charset=utf-8')
  return res.end(readFileSync(new URL(percorso,import.meta.url),'utf8').replace('__SERVIZIO__',nome))
}
if(req.headers['x-vista']!=='scorte'||!/^\/articoli(?:\/\d+)?(?:\?[^#]*)?$/.test(req.url))return rifiuta(403)
if(!['GET','POST','PUT','DELETE'].includes(req.method))return rifiuta(405)
const headers={'X-Laboratorio':chiave,'Content-Type':'application/json'}
if(req.headers['if-match'])headers['If-Match']=req.headers['if-match']
```

## Limitare il corpo di una richiesta HTTP {#servizi-dimensione}
sintassi: for await
cosa: Conta i byte mentre leggi i blocchi della richiesta.
cerca: dal browser al servizio js api backend for await dimensione sqlite crud
livello: medio
prova: esegui

Oltre 16 KiB il ponte risponde 413 prima di inoltrare il dato.

```js
const parti=[]
let n=0
for await(const pezzo of req){
  n+=pezzo.length
  if(n>16384)return rifiuta(413)
  parti.push(pezzo)
}
```

## Trasmettere ETag senza inoltrare gli errori {#servizi-inoltro}
sintassi: Headers.get
cosa: Copia dal servizio l’intestazione di versione e conserva il codice HTTP.
cerca: dal browser al servizio js api backend headers get inoltro sqlite crud
livello: medio
prova: esegui

I dettagli interni degli errori del framework restano fuori dalla pagina.

```js
  const r=await fetch(servizio.url+req.url,{method:req.method,headers,redirect:'error',
    body:n?Buffer.concat(parti):undefined,signal:AbortSignal.timeout(8000)})
  if(r.headers.has('etag'))res.setHeader('ETag',r.headers.get('etag'))
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const dati=r.ok?await r.text():JSON.stringify({errore:r.status})
  res.writeHead(r.status)
  res.end(dati)
}catch{rifiuta(502)}
```
