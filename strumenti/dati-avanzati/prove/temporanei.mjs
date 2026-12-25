// Solo istanze locali nuove. I segreti di prova restano nella memoria dei processi.
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {setTimeout as pausa} from 'node:timers/promises'
import assert from 'node:assert/strict'
import pg from 'pg'
import {SignJWT} from 'jose'

const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>
  /^(PATH|SystemRoot|windir|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|TEMP|TMP)$/i.test(k)))
const segreto=()=>randomUUID().replaceAll('-','')+randomUUID().replaceAll('-','')
function docker(args,variabili={}){
  return execFileSync('docker',args,{env:{...env,...variabili},windowsHide:true,encoding:'utf8',
    stdio:['ignore','pipe','pipe'],timeout:60000}).trim()
}
export async function contenitore(immagine,porta,opzioni,variabili,azione){
  const nome='atlante-crud-'+randomUUID().slice(0,12)
  const id=docker(['run','--rm','-d','--name',nome,'-p','127.0.0.1::'+porta,...opzioni,
    ...Object.keys(variabili).flatMap(k=>['-e',k]),immagine],variabili)
  if(!/^[a-f0-9]{64}$/.test(id))throw Error('Avvio non riuscito')
  try{
    const rete=docker(['port',id,porta+'/tcp'])
    assert.match(rete,/^127\.0\.0\.1:\d+$/)
    await azione(rete.split(':')[1],nome)
  }finally{docker(['stop','--timeout','10',id])}
}

export async function supabase(verifica){
  const rete='atlante-crud-'+randomUUID().slice(0,10)
  const password=segreto(),utente=segreto(),firma=segreto()
  docker(['network','create',rete])
  try{
    await contenitore('supabase/postgres:17.6.1.172','5432',['--network',rete],{POSTGRES_PASSWORD:password},async (porta,host)=>{
      let client
      for(let tentativo=0;tentativo<90;tentativo++){
        const c=new pg.Client({host:'127.0.0.1',port:Number(porta),user:'postgres',password,database:'postgres',connectionTimeoutMillis:1500})
        try{await c.connect();client=c;break}catch{await c.end().catch(()=>{});await pausa(500)}
      }
      if(!client)throw Error('PostgreSQL di prova non pronto')
      try{
        const q=await client.query("select to_regnamespace('magazzino') as presente")
        assert.equal(q.rows[0].presente,null)
        await client.query(readFileSync('schema/postgrest.sql','utf8'))
        const testo=await client.query("SELECT format('ALTER ROLE accesso_atlante PASSWORD %L',$1::text) as istruzione",[utente])
        await client.query(testo.rows[0].istruzione)
      }finally{await client.end()}
      const jwt=()=>new SignJWT({role:'utente_atlante'}).setSubject(randomUUID()).setIssuedAt()
        .setExpirationTime('10m').setProtectedHeader({alg:'HS256'}).sign(new TextEncoder().encode(firma))
      await contenitore('public.ecr.aws/supabase/postgrest:v14.10','3000',['--network',rete],{
        PGRST_DB_URI:'postgres://accesso_atlante:'+utente+'@'+host+':5432/postgres',
        PGRST_DB_SCHEMAS:'magazzino',PGRST_JWT_SECRET:firma
      },async portaApi=>{
        const url='http://127.0.0.1:'+portaApi+'/articoli'
        const token=await jwt()
        const leggi=t=>fetch(url,{headers:{Authorization:'Bearer '+t},redirect:'error',signal:AbortSignal.timeout(3000)})
        for(let i=0;i<60;i++){
          if(await leggi(token).then(r=>r.ok,()=>false))break
          await pausa(500)
        }
        assert.equal((await leggi(token)).status,200)
        await verifica('supabase',{ATLANTE_PORTA:portaApi,ATLANTE_SESSIONE:token})
        assert.equal((await (await leggi(token)).json()).length,3)
        assert.deepEqual(await (await leggi(await jwt())).json(),[])
        assert.equal((await fetch(url)).status,401)
        const modifica=await fetch(url+'?id=eq.2',{
          method:'PATCH',headers:{Authorization:'Bearer '+await jwt(),Prefer:'return=representation','Content-Type':'application/json'},
          body:JSON.stringify({pezzi:999}),redirect:'error',signal:AbortSignal.timeout(3000)
        })
        assert.equal(modifica.status,200)
        assert.deepEqual(await modifica.json(),[])
        assert.equal((await (await leggi(token)).json()).find(p=>p.id===2).pezzi,2)
        console.log('Isolamento · seconda identità e accesso anonimo verificati')
      })
    })
  }finally{docker(['network','rm',rete])}
}
