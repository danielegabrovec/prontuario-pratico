// Riuso delle esecuzioni del collaudo isolato, solo per gli stessi sorgenti.
import {conferma,controlla,firma,sorgenti} from '../laboratorio-dati.mjs'
import registro from '../../registro/laboratorio-dati.json' with {type:'json'}

export default {
  nome:'laboratorioDati',versione:'1-'+firma().slice(0,20),
  async strumento(){return 'Atlante dati · motori e backend locali'},
  async prova(elementi){
    const files=sorgenti(),esiti=conferma()
    for(const [db,servizi] of Object.entries(esiti.http)){
      if(!servizi.pyside||servizi.py!==11||servizi.ts!==3||servizi.cs!==3||servizi.rust!==3)
        throw Error('Backend da riprovare per '+db)
    }
    return elementi.map(el=>{
      controlla(el.id,el.testo,files)
      const f=registro[el.id]
      if(f.client&&esiti.letture[el.id]!=='Penna')throw Error('Lettura mancante '+el.id)
      return {ok:true,livello:'eseguito',uscita:esiti.letture[el.id]||''}
    })
  }
}
