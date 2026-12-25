import {verifica,controlla} from '../frontend/progetto.mjs'
import {firma,sorgenti} from '../frontend/manifesto.mjs'
export default {
  nome:'frontendLab',versione:'1-'+firma().slice(0,20),
  async strumento(){return 'Frontend · quattro build, dominio e browser'},
  async prova(elementi){
    verifica()
    const files=sorgenti()
    return elementi.map(el=>{
      controlla(el.id,el.testo,files)
      return {ok:true,livello:'eseguito'}
    })
  }
}
