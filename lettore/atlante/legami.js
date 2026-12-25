// I collegamenti sono bidirezionali. Le firme senza esempio restano consultabili.
import { e } from '../util.js'
import { hashDi } from '../stato.js'

import frontendLab from '../../registro/frontend.json' with {type:'json'}
import backendLab from '../../registro/backend.json' with {type:'json'}
import scorte from '../../registro/scorte.json' with {type:'json'}
import avanzati from '../../registro/avanzati.json' with {type:'json'}
import archivioDati from '../../registro/laboratorio-dati.json' with {type:'json'}
import magazzinoWeb from '../../registro/laboratorio-web.json' with {type:'json'}
import magazzinoNet from '../../registro/laboratorio-net.json' with {type:'json'}
import banco from '../../registro/banco-qt.json' with {type:'json'}
import magazzino from '../../registro/magazzino.json' with {type:'json'}
import { legamiPython } from '../../registro/laboratori-python.mjs'
import { apiInterfacce } from '../../registro/interfacce.mjs'
import { apiDesktop } from '../../registro/desktop.mjs'

const dati={
  ...Object.fromEntries(Object.entries({...magazzino,...banco,...magazzinoNet,...magazzinoWeb,...archivioDati,...avanzati,...scorte,...backendLab,...frontendLab}).filter(([,v])=>v.api).map(([id,v])=>[id,v.api])),
  ...apiDesktop, ...apiInterfacce, ...legamiPython,
  'py.tupla-count':'tuple.count','py.tupla-index':'tuple.index',
  'py.tupla-len':'len','py.lista-len':'len','py.dizionario-len':'len',
  'py.dizionario-rimuovi':'dict.pop','py.dizionario-chiavi':'dict.keys',
  'py.dizionario-valori':'dict.values','py.ordina-sul-posto':'list.sort',
  'py.ordina-copia':'sorted','py.lista-copia':'list.copy',
  'py.insieme-unione':'set.union','py.insieme-intersezione':'set.intersection',
  'py.insieme-differenza':'set.difference','py.frozenset-crea':'frozenset',
  'py.frozenset-unione':'frozenset.union',
  'py.insieme-simmetrica':'set.symmetric_difference',
  'py.insieme-intersection-update':'set.intersection_update',
  'py.insieme-difference-update':'set.difference_update',
  'py.insieme-symmetric-update':'set.symmetric_difference_update',
  'pyside.pulsante':'QtWidgets.QAbstractButton.clicked',
  'pyside.ric-rubrica-sqlite':'QtSql.QSqlTableModel',
  'pyqt.esempio':'QtWidgets.QAbstractButton.clicked',
  'wpf.esempio':'System.Windows.Controls.Primitives.ButtonBase.Click',
  'avalonia.esempio':'Avalonia.Controls.Button','rust.vec-push':'std::vec::Vec::push',
  'django.esempio':'django.http.JsonResponse','playwright.esempio':'Page.getByRole',
  'sklearn.esempio':'sklearn.linear_model.LinearRegression','selenium.esempio':'selenium.webdriver.chrome.webdriver.WebDriver.find_element',
  'aws.esempio':'S3.Client.list_objects_v2','sqlalchemy.esempio':'sqlalchemy.sql.expression.select',
  'grpc.esempio':'grpc.channel_ready_future','esp32.esempio':'esp_timer_get_time'
}
for(const [tipo,prefisso,metodi] of [
  ['frozenset','frozenset','copy intersection difference symmetric_difference isdisjoint issubset issuperset'],
  ['list','lista','append clear count extend index insert pop remove reverse'],
  ['dict','dizionario','clear copy fromkeys get items popitem setdefault update'],
  ['set','insieme','add clear copy discard isdisjoint issubset issuperset pop remove update']
])for(const nome of metodi.split(' '))dati['py.'+prefisso+'-'+nome.replaceAll('_','-')]=tipo+'.'+nome

export function linkApi(v){
  const nome=dati[v.id]
  if(!nome)return ''
  const hash=hashDi({vista:'cerca',testo:nome,filtri:{modo:'api',cat:v.cat}})
  return `<a href="${e(hash)}">API · ${e(nome)}</a>`
}
// Uno stesso metodo può essere illustrato da più schede.
const perSimbolo = new Map()
for(const [id,nome] of Object.entries(dati)){
  const key=id.split('.')[0]+':'+nome
  if(!perSimbolo.has(key))perSimbolo.set(key,[])
  perSimbolo.get(key).push(id)
}
export function esempioApi(cat,nome,tutti=false){
  const ids=perSimbolo.get(cat+':'+nome)||[]
  return tutti ? ids : ids[0]
}
