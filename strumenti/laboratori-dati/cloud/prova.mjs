import {createClient} from '@supabase/supabase-js'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {setTimeout as pausa} from 'node:timers/promises'

const url = 'http://127.0.0.1:58421'
export function apri() {
  const chiave = process.env.ATLANTE_PUBBLICA
  if (!chiave?.startsWith('sb_publishable_')) throw Error('Serve la chiave pubblicabile locale')
  return createClient(url,chiave,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}
function dati(r) {
  if (r.error) throw Error(r.error.message)
  return r.data
}

export async function account() {
  const client = apri()
  const email = 'prova-'+randomUUID()+'@example.com'
  const password = randomUUID()+'Aa7!'
  const {user} = dati(await client.auth.signUp({email,password}))
  await client.auth.signOut()
  const {session} = dati(await client.auth.signInWithPassword({email,password}))
  assert.equal(session.user.id,user.id)
  await client.realtime.setAuth(session.access_token)
  return {client,utente:user.id,token:session.access_token}
}

export const esempio = [
  {id:1,nome:'Quaderno',pezzi:4,centesimi:250},
  {id:2,nome:'Penna',pezzi:2,centesimi:120},
  {id:3,nome:'Gomma',pezzi:0,centesimi:80}
]
const tabella = 'scorte_atlante'
export async function verifica(a,b) {
  const primo = a.client.from(tabella)
  const secondo = b.client.from(tabella)
  dati(await primo.insert(esempio))
  const righe = dati(await primo.select('id,nome,pezzi').ilike('nome','pen%').order('id'))
  assert.deepEqual(righe,[{id:2,nome:'Penna',pezzi:2}])
  assert.deepEqual(dati(await secondo.select('id')),[])
  assert.deepEqual(dati(await secondo.update({pezzi:90}).eq('id',2).select()),[])
  assert.ok((await secondo.insert({...esempio[0],proprietario:a.utente})).error)
  assert.ok((await primo.update({proprietario:b.utente}).eq('id',1)).error)
  assert.ok((await apri().from(tabella).select()).error)
  console.log('Auth e RLS · lettura, modifica e cambio proprietario verificati')

  let eventi = 0, estranei = 0
  function osserva(client,ricevi) {
    return new Promise((ok,no)=>{
      const timer = setTimeout(()=>no(Error('Attesa Realtime scaduta')),12000)
      client.channel('scorte-'+randomUUID())
        .on('postgres_changes',{event:'UPDATE',schema:'public',table:tabella},ricevi)
        .subscribe(stato=>{
          if (stato==='SUBSCRIBED') {clearTimeout(timer);ok()}
          if (stato==='CHANNEL_ERROR') {clearTimeout(timer);no(Error('Canale non disponibile'))}
        })
    })
  }
  await Promise.all([osserva(a.client,x=>{if(Number(x.new.id)===1)eventi++}),
    osserva(b.client,()=>estranei++)])
  // La sottoscrizione del canale può precedere la partenza del flusso Postgres.
  await pausa(2000)
  const ritira = () => a.client.rpc('preleva_atlante',{codice:1,quantita:3}).then(dati)
  const esiti = await Promise.all([ritira(),ritira()])
  assert.deepEqual(esiti.map(r=>r.length).sort(),[0,1])
  for(let i=0;i<60&&!eventi;i++)await pausa(100)
  await pausa(500)
  assert.equal(eventi,1)
  assert.equal(estranei,0)
  assert.deepEqual(dati(await a.client.rpc('totali_atlante')),{articoli:3,pezzi:3,centesimi:490})
  console.log('Realtime · un evento autorizzato, nessun evento osservato dal secondo utente')

  const percorso = a.utente+'/nota.txt'
  const cartella = a.client.storage.from('inventario-atlante')
  dati(await cartella.upload(percorso,'Quaderno',{contentType:'text/plain'}))
  assert.equal(await dati(await cartella.download(percorso)).text(),'Quaderno')
  assert.ok((await b.client.storage.from('inventario-atlante').download(percorso)).error)
  dati(await cartella.remove([percorso]))
  console.log('Storage privato · caricamento, lettura, rifiuto e cancellazione')

  const totali = dati(await a.client.functions.invoke('riepilogo',{body:{}}))
  assert.deepEqual(totali,{articoli:3,pezzi:3,centesimi:490})
  assert.ok((await apri().functions.invoke('riepilogo',{body:{}})).error)
  console.log('Edge Function · totale 4,90 e chiamata anonima rifiutata')
  dati(await primo.update({pezzi:4}).eq('id',1))
}

export async function chiudi(a) {
  await a.client.removeAllChannels()
  await a.client.auth.signOut()
}
