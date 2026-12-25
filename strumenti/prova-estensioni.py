"""Prove aggiuntive sui frammenti della nuova edizione. Usa solo dati di prova."""
from pathlib import Path
import tempfile
import subprocess
import os
import ast
import re
import sys
import json

root=Path(__file__).resolve().parents[1]
env={k:v for k,v in os.environ.items() if k.upper() in {
    'PATH','SYSTEMROOT','WINDIR','PATHEXT','TEMP','TMP','PROGRAMFILES','COMSPEC','SYSTEMDRIVE'}}
env.update(DOTNET_CLI_TELEMETRY_OPTOUT='1',DOTNET_NOLOGO='1',QT_QPA_PLATFORM='offscreen')
def sorgente(id):
    f,=(root/'contenuti').glob('*/'+id+'/01-avvio.md')
    return re.search(r'```\w+\n(.*?)\n```',f.read_text(encoding='utf8'),re.S)[1]
def esegui(args):
    p=subprocess.run(args,env=env,cwd=cartella,capture_output=True,timeout=35)
    if p.returncode:raise RuntimeError((p.stdout+p.stderr).decode(errors='replace')[-1500:])
    return p.stdout.decode(errors='replace').strip()
def compila(nome,base,cartelle):
    refs={f.name:f for d in cartelle for f in d.glob('*.dll')}
    assert refs
    codice='public class Finestra : '+base+' { public Finestra(){\n'+sorgente(nome)+'\n}}'
    f=cartella/(nome+'.cs')
    f.write_text(codice,encoding='utf-8')
    args=['-nologo','-target:library','-nostdlib','-out:'+nome+'.dll']
    args+=['-r:"'+str(ref)+'"' for ref in refs.values()]
    (cartella/'build.rsp').write_text('\n'.join(args+[f.name]),encoding='utf-8')
    esegui(['dotnet',str(dotnet/'sdk/10.0.404/Roslyn/bincore/csc.dll'),'@build.rsp'])
    print(nome,'compilato in una classe di prova')

(root/'tmp').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=root/'tmp') as tmp:
    cartella=Path(tmp)
    env.update(HOME=tmp,USERPROFILE=tmp,DOTNET_CLI_HOME=tmp)
    dotnet=Path(os.environ['ProgramFiles'])/'dotnet'
    core=dotnet/'packs/Microsoft.NETCore.App.Ref/10.0.16/ref/net10.0'
    win=dotnet/'packs/Microsoft.WindowsDesktop.App.Ref/10.0.16/ref/net10.0'
    av=Path.home()/'.nuget/packages/avalonia/12.2.2/ref/net10.0'
    compila('wpf','System.Windows.Window',[core,win])
    compila('avalonia','Avalonia.Controls.Window',[core,av])
    for id in ['pyqt','django','flask','fastapi','sqlalchemy','pygame','blender','opencv','sklearn','tensorflow','keras','selenium','socket','grpc','mqtt','aws','azure','gcloud','micropython']:
        ast.parse(sorgente(id))
    print('19 frammenti Python analizzati sintatticamente')
    qt=sorgente('pyqt').replace('app.exec()', 'from PyQt6.QtCore import QTimer\nQTimer.singleShot(10, pulsante.click)\nQTimer.singleShot(1000, app.quit)\napp.exec()\nassert not pulsante.isVisible()')
    esegui([sys.executable,'-IB','-c',qt])
    print('PyQt6 · pulsante premuto fuori schermo, finestra chiusa')
    fake="""from types import SimpleNamespace
class Simulato:
    def list_blobs(self,*args,**kwargs):
        prefisso=kwargs.get('prefix') or kwargs.get('name_starts_with')
        return [SimpleNamespace(name=x) for x in ('documenti/a.txt','copie/b.txt','foto/c.jpg') if x.startswith(prefisso)]
assert documenti(Simulato()) == ['documenti/a.txt']
assert copie(Simulato(),'esempio') == ['copie/b.txt']"""
    esegui([sys.executable,'-IB','-c',sorgente('azure')+'\n'+sorgente('gcloud')+'\n'+fake])
    print('Azure e Google Cloud · client locali simulati')
    esegui(['ffmpeg','-n','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t','1','prova.wav'])
    info=json.loads(esegui(['ffprobe','-v','error','-show_entries','stream=channels,duration','-of','json','prova.wav']))
    s=info['streams'][0]
    assert s['channels']==1 and float(s['duration'])==1.0
    print('FFmpeg · file WAV mono di un secondo verificato')
