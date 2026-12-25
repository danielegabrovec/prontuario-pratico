import {spawn,execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {createServer} from 'node:net'
import {join,resolve} from 'node:path'
import {once} from 'node:events'
import {setTimeout as pausa} from 'node:timers/promises'

export const base=import.meta.dirname
export const comune=existsSync(join(base,'comune'))?join(base,'comune'):resolve(base,'../dati-avanzati')
const exe=process.platform==='win32'?'Scripts/python.exe':'bin/python'
const py=n=>join(base,'.venv-'+n,exe)
export const python=process.env.SCORTE_PYTHON||'python'
export const varianti=['django','lts','flask','spring','laravel']

export function crea(file){
  execFileSync(python,['-B',join(comune,'python/manutenzione.py'),'crea',file],{cwd:base,windowsHide:true})
}

async function portaLibera(){
  const s=createServer()
  s.listen(0,'127.0.0.1')
  await once(s,'listening')
  const porta=s.address().port
  await new Promise(ok=>s.close(ok))
  return porta
}

export async function avvia(nome,file,chiave){
  if(!varianti.includes(nome)||chiave.length<32||!existsSync(file))throw Error('Verifica variante, file e chiave')
  const porta=await portaLibera()
  const url='http://127.0.0.1:'+porta
  const ambiente=Object.fromEntries(Object.entries(process.env).filter(([k])=>
    /^(Path|SystemRoot|WINDIR|TEMP|TMP|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|JAVA_HOME|LANG|TZ|COMSPEC|PATHEXT)$/i.test(k)))
  const env={...ambiente,ATLANTE_FILE:resolve(file),ATLANTE_HTTP:String(porta),
    ATLANTE_API_KEY:chiave,PYTHONUTF8:'1',APP_ENV:'local',APP_DEBUG:'false'}
  const programmi={
    django:[py('stabile'),'-B','python/avvia.py','django'],
    lts:[py('lts'),'-B','python/avvia.py','django'],
    flask:[py('stabile'),'-B','python/avvia.py','flask'],
    spring:['java','-jar','spring/target/inventario-1.0.0.jar'],
    laravel:[process.env.SCORTE_PHP||'php','-S','127.0.0.1:'+porta,'-t','laravel/public','laravel/public/index.php']
  }
  const [cmd,...args]=programmi[nome]
  const p=spawn(cmd,args,{cwd:base,env,windowsHide:true,stdio:['ignore','pipe','pipe']})
  let log=''
  p.on('error',e=>log+=e.code)
  for(const s of [p.stdout,p.stderr])s.on('data',t=>log=(log+t).slice(-6000))
  const chiudi=async()=>{
    if(p.pid&&p.exitCode===null&&p.signalCode===null){
      const attesa=once(p,'exit')
      p.kill()
      await attesa
    }
  }
  for(let i=0;i<180&&p.pid&&p.exitCode===null;i++){
    try{
      const r=await fetch(url+'/articoli',{redirect:'error',signal:AbortSignal.timeout(1600)})
      await r.arrayBuffer()
      if(r.status===401)return {url,porta,chiudi}
      if(r.status>=400)break
    }catch{}
    await pausa(120)
  }
  await chiudi()
  throw Error(nome+' non avviato. '+log.replaceAll(chiave,'[omessa]').slice(-1600))
}
