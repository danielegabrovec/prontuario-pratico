import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { esegui, ambienteFigli, nuovaCartella, normalizza } from './comune.mjs'
import { scriviProve } from '../python-gui/progetti.mjs'
const hash=createHash('sha256')
for(const nome of ['../python-gui/avvia.py','../python-gui/progetti.mjs','../python-gui/passi.json','python-gui.mjs'])
  hash.update(readFileSync(new URL(nome,import.meta.url)))
export default {
  nome:'python-gui',versione:hash.digest('hex').slice(0,12),
  async strumento(){ return 'Python · controlli in memoria' },
  async prova(elementi){
    const output=new Map()
    for(const cat of new Set(elementi.map(x=>x.catalogo))){
      const dir=nuovaCartella(cat),lotto=elementi.filter(x=>x.catalogo===cat)
      scriviProve(dir,lotto)
      const r=await esegui('python',['-IB',join(dir,'avvia.py'),cat,'--verifica'],{cwd:dir,env:ambienteFigli(),timeout:100000})
      const righe=r.stdout.split(/\r?\n/).filter(l=>l.startsWith('{"id":')).map(l=>JSON.parse(l))
      const motivo=normalizza(r.stderr,[dir]).trim()
      for(const el of lotto){
        const x=righe.find(y=>cat+'.lab-'+y.id===el.id)
        const errore=x?.errore||(!x||r.scaduto||r.troppo||r.codice!==0&&!righe.some(z=>z.errore)||motivo.includes('Traceback')?motivo||'Verifica interrotta':'')
        output.set(el.id,{ok:!errore,livello:'eseguito',uscita:x?.uscita,errore:errore.slice(0,500)||undefined,strumento:'Python · '+cat+' · controlli reali'})
      }
    }
    return elementi.map(x=>output.get(x.id))
  }
}
