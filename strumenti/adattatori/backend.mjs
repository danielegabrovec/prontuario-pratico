import {verifica,controlla} from '../backend/progetto.mjs'
import {firma,sorgenti} from '../backend/manifesto.mjs'
export default {
  nome:'backendLab',versione:'1-'+firma().slice(0,20),
  async strumento(){return 'Backend · contratto, client e prove di concorrenza'},
  async prova(elementi){
    verifica()
    const files=sorgenti()
    return elementi.map(el=>{
      controlla(el.id,el.testo,files)
      return {ok:true,livello:'eseguito'}
    })
  }
}
