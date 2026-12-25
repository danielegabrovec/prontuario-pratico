// Solo un'istanza nuova, privata del collaudo. Nessun accesso alle istanze di lavoro.
import { randomUUID } from 'node:crypto'
import { esegui, normalizza, nuovaCartella } from './comune.mjs'

export default {
  nome:'localdb',versione:'2',
  async strumento(){ return 'SQL Server 2025 LocalDB · T-SQL' },
  async prova(elementi){
    const nome='PP_'+randomUUID().replaceAll('-','').slice(0,16)
    const cwd=nuovaCartella('localdb')
    const istanza=async (...args)=>{
      const r=await esegui('sqllocaldb.exe',args,{cwd,timeout:60000})
      if(r.codice!==0)throw Error(normalizza(r.stderr||r.stdout).slice(0,390))
    }
    await istanza('create',nome,'17.0')
    try{
      await istanza('start',nome)
      const risultati=[]
      for(const x of elementi){
        // Una query autonoma per sessione, senza comandi del client o riferimenti esterni.
        if(x.prepara.length || !/^(SELECT|WITH|DECLARE)\b/i.test(x.testo.trim()) || /(?:^|\n)\s*[:!]|(?:\b(?:exec(?:ute)?|use|openrowset|openquery|bulk|backup|restore|alter|create|drop|shutdown)\b)/i.test(x.testo))
          throw Error('Sono ammesse solo le interrogazioni locali del laboratorio')
        const r=await esegui('sqlcmd.exe',['-S','(localdb)\\'+nome,'-E','-d','tempdb','-b','-X','-l','10','-t','10',
          '-W','-h','-1','-s','|','-f','65001'],{cwd,input:'SET NOCOUNT ON;\n'+x.testo+'\nGO\n',timeout:30000})
        risultati.push({livello:'eseguito',ok:r.codice===0,uscita:normalizza(r.stdout),
          errore:r.codice===0?undefined:normalizza(r.stderr||r.stdout).slice(0,390)})
      }
      return risultati
    }finally{
      await istanza('stop',nome)
      await istanza('delete',nome)
    }
  }
}
