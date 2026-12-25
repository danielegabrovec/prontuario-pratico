import {bozza,articolo,cambiata,dimensione,filtri,percorso,totale} from './dominio'
import type {Bozza,Campo,Prodotto,Ricerca} from './dominio'
import {invia,ErroreHttp} from './api'

export type Stato={
  righe:Prodotto[]; corrente?:Prodotto; bozza:Bozza; etag:string
  filtri:Ricerca; applicati:Ricerca; cursori:number[]; avanti:boolean
  attesa:boolean; errore:boolean; messaggio:string; stato:number; totale:string
}
export function iniziale():Stato{
  return {righe:[],bozza:bozza(),etag:'',filtri:filtri(),applicati:filtri(),cursori:[0],
    avanti:false,attesa:false,errore:false,messaggio:'Apertura…',stato:0,totale:totale([])}
}

// La vista riceve un nuovo oggetto a ogni modifica. Il dominio non conosce il framework.
export class Sessione {
  private s=iniziale()
  constructor(private pubblica:(s:Stato)=>void,private conferma:(testo:string)=>boolean){}
  private mostra(p:Partial<Stato>){
    this.s={...this.s,...p}
    this.pubblica(this.s)
  }

  campo(k:Campo,valore:string){
    if(!this.s.attesa)this.mostra({bozza:{...this.s.bozza,[k]:valore}})
  }
  filtro(k:keyof Ricerca,valore:string){
    if(!this.s.attesa)this.mostra({filtri:{...this.s.filtri,[k]:valore}})
  }

  private async azione(f:()=>Promise<void>){
    if(this.s.attesa)return
    this.mostra({attesa:true,errore:false,messaggio:'Operazione in corso…',stato:0})
    try{await f()}
    catch(e){
      const stato=e instanceof ErroreHttp?e.stato:0
      const testo=e instanceof Error&&e.name==='Error'?e.message:'Risposta mancante. Rileggi prima di riprovare.'
      this.mostra({messaggio:testo,errore:true,stato})
    }finally{this.mostra({attesa:false})}
  }

  private lascia(){
    return !this.s.attesa&&(!cambiata(this.s.bozza,this.s.corrente)||this.conferma('Scartare la bozza non salvata?'))
  }
  private seleziona(p?:Prodotto,etag=''){
    this.mostra({corrente:p,etag,bozza:bozza(p)})
  }
  nuovo(){
    if(!this.lascia())return
    this.seleziona()
    this.mostra({messaggio:'Inserisci un codice libero.',errore:false,stato:0})
  }
  annulla(){
    if(this.s.attesa)return
    this.mostra({bozza:bozza(this.s.corrente),messaggio:'Bozza annullata.',errore:false,stato:0})
  }

  private async leggi(id:number){
    const r=await invia('GET','/articoli/'+id)
    if(!r.dati||!r.etag)throw Error('Riga priva di versione.')
    return {p:r.dati,etag:r.etag}
  }
  apri(id:number){
    if(!this.lascia())return
    return this.azione(async()=>{
      const {p,etag}=await this.leggi(id)
      this.seleziona(p,etag)
      this.mostra({messaggio:'Articolo '+id+' caricato.',stato:200})
    })
  }

  private async elenco(f:Ricerca,cursori:number[]){
    const r=await invia<Prodotto[]>('GET',percorso(f,cursori[cursori.length-1]))
    if(!Array.isArray(r.dati))throw Error('Elenco non valido.')
    const righe=r.dati.slice(0,dimensione)
    return {righe,totale:totale(righe),avanti:r.dati.length>dimensione,cursori,applicati:f,filtri:f}
  }

  pagina(modo:'cerca'|'tutti'|'prima'|'avanti'|'indietro'='cerca'){
    if(!this.lascia())return
    const f=modo==='tutti'?filtri():modo==='cerca'?this.s.filtri:this.s.applicati
    const c=this.s.cursori
    const cursori=modo==='avanti'&&this.s.avanti?[...c,this.s.righe[dimensione-1].id]:
      modo==='indietro'&&c.length>1?c.slice(0,-1):[0]
    return this.azione(async()=>{
      const lista=await this.elenco(f,cursori)
      const prima=lista.righe[0]
      const r=prima?await this.leggi(prima.id):null
      this.mostra({...lista,stato:200,messaggio:prima?'Articolo '+prima.id+' caricato.':'Nessun risultato.'})
      this.seleziona(r?.p,r?.etag)
    })
  }

  rileggi(){
    const id=this.s.corrente?.id
    if(!id)return this.pagina('prima')
    if(!this.lascia())return
    return this.azione(async()=>{
      const lista=await this.elenco(this.s.applicati,this.s.cursori)
      const r=await this.leggi(id)
      this.mostra({...lista,stato:200,messaggio:'Articolo '+id+' caricato.'})
      this.seleziona(r.p,r.etag)
    })
  }

  private async confermata(stato:number,messaggio:string){
    try{
      const lista=await this.elenco(filtri(),[0])
      this.mostra({...lista,messaggio,stato})
    }catch{
      this.mostra({stato,messaggio:messaggio+' Elenco da aggiornare.',errore:true})
    }
  }
  salva(){
    return this.azione(async()=>{
      const p=articolo(this.s.bozza)
      const id=this.s.corrente?.id
      const r=await invia(id?'PUT':'POST',id?'/articoli/'+id:'/articoli',p,this.s.etag)
      if(!r.dati||!r.etag)throw Error('Risposta senza versione. Rileggi prima di riprovare.')
      this.seleziona(r.dati,r.etag)
      await this.confermata(r.stato,'Articolo '+p.id+' salvato.')
    })
  }
  elimina(){
    const p=this.s.corrente
    if(!p||this.s.attesa||!this.conferma('Eliminare '+p.nome+' e la relativa bozza?'))return
    return this.azione(async()=>{
      const r=await invia('DELETE','/articoli/'+p.id,undefined,this.s.etag)
      this.seleziona()
      await this.confermata(r.stato,'Articolo eliminato.')
    })
  }
}
