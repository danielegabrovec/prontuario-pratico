"""Censimento mirato di superfici importabili dalla venv del progetto.
Si considerano soltanto i moduli esplicitamente elencati e le classi esposte.
"""
from importlib import import_module
from importlib.metadata import version
import inspect
import json
import re
import sys

PACCHETTI = [
    ('numpy','numpy','https://numpy.org/doc/stable/','numpy numpy.linalg numpy.fft numpy.random numpy.polynomial'),
    ('pandas','pandas','https://pandas.pydata.org/docs/','pandas pandas.api.types pandas.testing'),
    ('pytorch','torch','https://docs.pytorch.org/docs/stable/','torch torch.nn torch.nn.functional torch.optim torch.linalg torch.utils.data'),
    ('immagini','Pillow','https://pillow.readthedocs.io/en/stable/','PIL.Image PIL.ImageOps PIL.ImageFilter PIL.ImageDraw PIL.ImageFont'),
    ('excel','openpyxl','https://openpyxl.readthedocs.io/en/stable/','openpyxl openpyxl.worksheet.worksheet openpyxl.cell.cell openpyxl.styles'),
    ('pdf','pypdf','https://pypdf.readthedocs.io/en/stable/','pypdf pypdf.generic'),
    ('sqlalchemy','SQLAlchemy','https://docs.sqlalchemy.org/','sqlalchemy sqlalchemy.orm sqlalchemy.engine'),
    ('mongo','pymongo','https://pymongo.readthedocs.io/en/stable/','pymongo pymongo.collection pymongo.database'),
    ('mysql','PyMySQL','https://pymysql.readthedocs.io/en/latest/','pymysql pymysql.cursors pymysql.connections'),
    ('pg','psycopg','https://www.psycopg.org/psycopg3/docs/','psycopg psycopg.sql psycopg.rows'),
    ('redis','redis','https://redis.readthedocs.io/en/stable/','redis redis.asyncio'),
    ('claude','anthropic','https://platform.claude.com/docs/','anthropic anthropic.resources.messages'),
]

def firma(x):
    try:
        s=str(inspect.signature(x,eval_str=False))
    except (ValueError,TypeError):
        return ''
    s=re.sub(r' at 0x[0-9a-fA-F]+','',s)
    return s if len(s)<900 and not re.search(r'[a-zA-Z]:[\\/]|/Users/|/home/',s) else ''

def elenco(moduli):
    for nome in moduli.split():
        mod=import_module(nome)
        esportati=getattr(mod,'__all__',None)
        for k,obj in vars(mod).copy().items():
            if k.startswith('_') or esportati and k not in esportati: continue
            if not callable(obj):continue
            isclasse=inspect.isclass(obj)
            if not isclasse and not inspect.isroutine(obj) and type(obj).__name__!='ufunc':continue
            if isclasse and not getattr(obj,'__module__','').startswith(nome.split('.')[0]):continue
            ident=nome+'.'+k
            yield ident,'classe' if isclasse else 'funzione',firma(obj)
            if not isclasse:continue
            for key,prop in inspect.getmembers_static(obj):
                if key.startswith('_'):continue
                if isinstance(prop,(staticmethod,classmethod)):prop=prop.__func__
                if callable(prop):yield ident+'.'+key,'metodo',firma(prop)
                elif isinstance(prop,property) or inspect.isdatadescriptor(prop):yield ident+'.'+key,'proprietà',''

if __name__=='__main__':
    out=[]
    for cat,pkg,url,moduli in PACCHETTI:
        out.append([cat,pkg+' · moduli Python',version(pkg).split('+')[0],'Python',url,list(elenco(moduli))])
    json.dump(out,sys.stdout)
