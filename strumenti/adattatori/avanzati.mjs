import {verifica,controlla} from '../avanzati/progetto.mjs'
import {firma,sorgenti} from '../avanzati/manifesto.mjs'
export default {
  nome:'avanzati',versione:'1-'+firma().slice(0,20),
  async strumento(){return 'CRUD · prova integrata su motori temporanei e sorgenti verificati'},
  async prova(elementi){
    verifica()
    const files=sorgenti()
    return elementi.map(el=>{
      controlla(el.id,el.testo,files)
      return {ok:true,livello:'eseguito'}
    })
  }
}
