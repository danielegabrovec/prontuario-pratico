"""Nomi e firme dalle installazioni effettive. Non include testi di manuali esterni."""
import inspect
import json
import os
from pathlib import Path
import runpy
import sys
ROOT=Path(__file__).resolve().parents[2]

def qt_quick(scrivi):
    os.environ.update(QT_QPA_PLATFORM='offscreen', QSG_RHI_BACKEND='software', QML_DISABLE_DISK_CACHE='1')
    from PySide6.QtCore import QMetaMethod, QUrl, qVersion
    from PySide6.QtGui import QGuiApplication
    from PySide6.QtQml import QQmlEngine, QQmlComponent
    app=QGuiApplication.instance() or QGuiApplication([])
    engine=QQmlEngine()
    righe=set()
    tipi={
        'QtQuick':'Item Rectangle Text TextInput TextEdit Image Column Row Grid Flow MouseArea ListView GridView Flickable Repeater Loader Canvas Timer',
        'QtQuick.Controls':'ApplicationWindow Label Button TextField TextArea CheckBox RadioButton Switch Slider SpinBox ProgressBar ComboBox Frame Pane ScrollView TabBar TabButton ToolBar ToolButton Menu Dialog Popup BusyIndicator GroupBox SplitView StackView SwipeView',
        'QtQuick.Layouts':'ColumnLayout RowLayout GridLayout StackLayout'
    }
    for modulo,lista in tipi.items():
        for nome in lista.split():
            componente=QQmlComponent(engine)
            markup='import QtQuick\nimport QtQuick.Controls\nimport QtQuick.Layouts\n'+nome+' {}'
            componente.setData(markup.encode(),QUrl())
            if not componente.isReady():raise RuntimeError(componente.errorString())
            oggetto=componente.create()
            meta=oggetto.metaObject()
            base=modulo+'.'+nome
            righe.add((base,'tipo',''))
            for i in range(meta.propertyCount()):
                prop=meta.property(i)
                if prop.isScriptable() and prop.isReadable():
                    righe.add((base+'.'+prop.name(),'proprietà',prop.typeName() or ''))
            for i in range(meta.methodCount()):
                m=meta.method(i)
                fn=bytes(m.name()).decode()
                if m.access()!=QMetaMethod.Access.Public or fn.startswith('_'):continue
                firma=bytes(m.methodSignature()).decode()
                tipo='segnale' if m.methodType()==QMetaMethod.MethodType.Signal else 'metodo'
                righe.add((base+'.'+fn,tipo,firma[len(fn):]))
            oggetto.deleteLater()
    scrivi('qml','Qt Quick · controlli in esecuzione',qVersion(),'QML','https://doc.qt.io/qt-6/qtquick-index.html',righe)

def fastapi(scrivi):
    sys.path.insert(0,str(ROOT/'.cache/fastapi-lab'))
    import fastapi
    from fastapi import routing,responses,security
    righe=set()
    def firma(o):
        try:
            s=inspect.signature(o)
            return str(s.replace(parameters=[p.replace(annotation=inspect.Parameter.empty) for p in s.parameters.values()],
                                 return_annotation=inspect.Signature.empty))
        except (ValueError,TypeError):
            return ''
    for modulo in [fastapi,routing,responses,security]:
        for k,obj in vars(modulo).items():
            if k.startswith('_') or not (inspect.isclass(obj) or inspect.isfunction(obj)):continue
            if not obj.__module__.startswith(('fastapi','starlette')):continue
            n=modulo.__name__+'.'+k
            righe.add((n,'classe' if inspect.isclass(obj) else 'funzione',firma(obj)))
            if inspect.isclass(obj):
                for key,metodo in inspect.getmembers_static(obj):
                    if not key.startswith('_') and inspect.isfunction(metodo):
                        righe.add((n+'.'+key,'metodo',firma(metodo)))
    import re
    righe={(n,t,re.sub(r' at 0x[0-9a-fA-F]+','',s)) for n,t,s in righe if len(s)<2000}
    scrivi('fastapi','FastAPI',fastapi.__version__,'Python','https://fastapi.tiangolo.com/reference/',righe)

def estrai(scrivi,dotnet):
    qt_quick(scrivi)
    fastapi(scrivi)
    for ver in ['8.0.34','10.0.16','11.0.1']:
        base=Path(os.environ['ProgramFiles'])/'dotnet/packs/Microsoft.AspNetCore.App.Ref'/ver/'ref'/('net'+ver.split('.')[0]+'.0')
        dotnet('razor','Razor Pages',ver,base.glob('Microsoft.AspNetCore.*Razor*.xml'),'https://learn.microsoft.com/aspnet/core/razor-pages/')

if __name__=='__main__':
    funzioni=runpy.run_path(str(ROOT/'strumenti/indici-api.py'))
    estrai(funzioni['scrivi'],funzioni['dotnet'])
    f=ROOT/'registro/api.json'
    prima=json.loads(f.read_text(encoding='utf8'))
    id_nuovi={p['id'] for p in funzioni['indici']}
    record=[p for p in prima if p['id'] not in id_nuovi]+funzioni['indici']
    f.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
