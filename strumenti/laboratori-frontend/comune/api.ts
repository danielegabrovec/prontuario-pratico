import type {Prodotto} from './dominio'

export class ErroreHttp extends Error {
  constructor(public stato:number,testo:string){super(testo)}
}

const spiegazioni:Record<number,string>={
  400:'Codice e percorso non corrispondono.',
  401:'Accesso negato. Verifica il servizio di esercizio.',
  404:'Il prodotto non esiste più. Aggiorna la lista.',
  409:'Codice già in uso. Scegline uno diverso.',
  412:'Versione superata. La bozza resta visibile. Rileggi per caricare la modifica esterna.',
  422:'Il servizio ha rifiutato i valori inviati.',
  428:'Rileggi il prodotto per recuperare la versione.'
}

export async function invia<T=Prodotto>(metodo:string,path:string,corpo?:unknown,etag?:string){
  const headers:Record<string,string>={'X-Vista':'scorte','Content-Type':'application/json'}
  if(etag)headers['If-Match']=etag
  const r=await fetch(path,{method:metodo,headers,body:JSON.stringify(corpo),
    redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw new ErroreHttp(r.status,spiegazioni[r.status]??'Operazione non confermata. Rileggi i dati.')
  const dati:T|null=r.status===204?null:await r.json()
  return {dati,etag:r.headers.get('etag')??'',stato:r.status}
}
