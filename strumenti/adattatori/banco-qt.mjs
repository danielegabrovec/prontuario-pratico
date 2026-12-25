import {join} from 'node:path'
import {ambienteFigli,esegui,libro} from './comune.mjs'
import {QT,MINGW} from './qt.mjs'
import {base,controlla,firma,files} from '../banco-qt.mjs'

const build=join(libro,'tmp','qt-build')
const python=join(base,'python','magazzino.py')
async function collauda(){
  const env=ambienteFigli({PATH:[QT+'/bin',MINGW+'/bin','C:/Qt/Tools/Ninja',process.env.PATH].join(';'),
    QT_QPA_PLATFORM:'offscreen',QT_QUICK_BACKEND:'software',QT_QUICK_CONTROLS_STYLE:'Basic'})
  async function lancia(exe,args,ambiente=env){
    const r=await esegui(exe,args,{cwd:base,env:ambiente,timeout:240000})
    if(r.codice!==0||r.scaduto||r.troppo)throw Error(exe+' '+(r.stderr+'\n'+r.stdout).slice(-600))
    return r.stdout.trim()
  }
  await lancia('cmake',['-S',base,'-B',build,'-G','Ninja','-DCMAKE_BUILD_TYPE=Release',
    '-DCMAKE_PREFIX_PATH='+QT,'-DCMAKE_CXX_COMPILER='+MINGW+'/bin/g++.exe'])
  await lancia('cmake',['--build',build,'-j','4'])
  await lancia('ctest',['--test-dir',build,'--output-on-failure','--no-tests=error'])
  const risultati=new Map((await lancia(join(build,'esercizi.exe'),[])).split(/\r?\n/).map(x=>x.split('\t')))
  if(risultati.size!==40)throw Error('Mancano esercizi C++')
  const attesi=JSON.parse(files.get('prove/casi.json')).map(c=>c.id+'\t'+c.attesi.esito).join('\n')
  for(const flag of [[],['--pyqt']]){
    const righe=await lancia('python',['-B',python,...flag,'--verifica'],ambienteFigli({QT_QPA_PLATFORM:'offscreen'}))
    if(righe.replaceAll('\r','')!==attesi)throw Error('Scarto nella prova Python')
  }
  return risultati
}
let verifica
export default {
  nome:'bancoQt',versione:'1-'+firma,
  async strumento(){return 'C++20 · CMake e Qt 6 · controlli offscreen'},
  async prova(elementi){
    for(const el of elementi)controlla(el.id,el.testo)
    const risultati=await (verifica??=collauda())
    return elementi.map(el=>el.prova==='compila'?{ok:true,livello:'compilato'}:
      {ok:true,livello:'eseguito',uscita:risultati.get(el.id.split('.banco-')[1])})
  }
}
