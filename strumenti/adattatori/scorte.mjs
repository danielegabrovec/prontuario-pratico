import registro from '../../registro/scorte.json' with {type:'json'}
import {verifica,controlla} from '../gui/progetto.mjs'
import {firma,sorgenti} from '../gui/manifesto.mjs'
export default {
  nome:'scorte',versione:'1-'+firma().slice(0,20),
  async strumento(){return 'Scorte · viste, comandi e modello su archivi temporanei'},
  async prova(elementi){
    verifica()
    const files=sorgenti()
    return elementi.map(el=>{
      controlla(el.id,el.testo,files)
      return {ok:true,livello:registro[el.id].compila?'compilato':'eseguito'}
    })
  }
}
