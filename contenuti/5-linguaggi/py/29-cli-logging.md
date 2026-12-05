---
argomento: cli-logging
titolo: Riga di comando, log, avvisi e configurazione
intro: argparse a fondo, logging con più destinazioni, avvisi, colori nel terminale, variabili d’ambiente, TOML e INI.
---

## Descrivere il programma e la sua guida {#argparse-help}
sintassi: ArgumentParser(prog='nome', description='…', epilog='…')
cosa: `description` ed `epilog` compaiono nell’aiuto generato da `-h`; `help` di ogni argomento diventa la sua riga di spiegazione.
cerca: argparse help usage prog description epilog format_help guida aiuto
livello: base
vedi: py.argparse-base

I messaggi automatici di `argparse` sono in inglese («options», «usage»).

```python
import argparse

parser = argparse.ArgumentParser(prog='rubrica', description='Gestisce la rubrica',
                                 epilog='Esempio: rubrica Anna')
parser.add_argument('nome', help='nome da cercare')
print(parser.format_help(), end='')
```

```uscita
usage: rubrica [-h] nome

Gestisce la rubrica

positional arguments:
  nome        nome da cercare

options:
  -h, --help  show this help message and exit

Esempio: rubrica Anna
```

## Rendere facoltativo un argomento posizionale {#argparse-facoltativo}
sintassi: add_argument('nome', nargs='?', default=valore)
cosa: Con `nargs='?'` l’argomento può mancare: in quel caso vale `default`.
cerca: argparse nargs opzionale posizionale default facoltativo punto interrogativo
livello: base
vedi: py.argparse-tipi

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('nome')
parser.add_argument('citta', nargs='?', default='Roma')
print(parser.parse_args(['Anna']))
print(parser.parse_args(['Anna', 'Milano']))
```

```uscita
Namespace(nome='Anna', citta='Roma')
Namespace(nome='Anna', citta='Milano')
```

## Attivare e disattivare un’opzione con --x e --no-x {#argparse-booleano}
sintassi: add_argument('--colore', action=argparse.BooleanOptionalAction)
cosa: `BooleanOptionalAction` crea in un colpo solo `--colore` e `--no-colore`, utili quando il valore predefinito è «acceso».
cerca: argparse flag booleano no- negazione store_true store_false BooleanOptionalAction 3.9
livello: medio
da: Python 3.9

`store_true` non permette di spegnere un’opzione che di base è accesa.

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--colore', action=argparse.BooleanOptionalAction, default=True)
print(parser.parse_args([]).colore)
print(parser.parse_args(['--no-colore']).colore)
```

```uscita
True
False
```

## Contare le ripetizioni di un’opzione {#argparse-conta}
sintassi: add_argument('-v', action='count', default=0)
cosa: Con `action='count'` ogni `-v` in più aumenta il numero: `-vvv` vale 3. È il modo classico per scegliere quanto essere «verboso».
cerca: argparse count verbose verboso -vvv ripetuto livello log
livello: medio
vedi: py.logging-base

```python
import argparse
import logging

parser = argparse.ArgumentParser()
parser.add_argument('-v', '--verboso', action='count', default=0)
livelli = [logging.WARNING, logging.INFO, logging.DEBUG]
for argv in ([], ['-v'], ['-vv'], ['-vvv']):
    n = parser.parse_args(argv).verboso
    print(n, logging.getLevelName(livelli[min(n, 2)]))
```

```uscita
0 WARNING
1 INFO
2 DEBUG
3 DEBUG
```

## Ripetere un’opzione più volte {#argparse-append}
sintassi: add_argument('--gruppo', action='append')
cosa: Con `action='append'` ogni occorrenza dell’opzione aggiunge un valore a una lista.
cerca: argparse append ripetere opzione lista più valori multipli -x a -x b
livello: medio
vedi: py.argparse-tipi

Per un’opzione con più valori in fila (`--gruppo Amici Lavoro`) usa invece `nargs='+'`.

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--gruppo', action='append', default=[])
argomenti = parser.parse_args(['--gruppo', 'Amici', '--gruppo', 'Lavoro'])
print(argomenti.gruppo)
```

```uscita
['Amici', 'Lavoro']
```

## Rendere obbligatoria un’opzione {#argparse-obbligatoria}
sintassi: add_argument('--db', required=True)
cosa: Con `required=True` l’opzione diventa obbligatoria: se manca il programma stampa l’errore sull’errore standard e termina con codice 2.
cerca: argparse required obbligatorio errore mancante SystemExit codice 2 stderr
concetto: processo.opzione-obbligatoria
livello: base

Qui l’errore è catturato per mostrarlo; nel programma vero lascia che `argparse` chiuda il programma.

```python
import argparse
import contextlib
import io

parser = argparse.ArgumentParser(prog='rubrica')
parser.add_argument('--db', required=True)
errore = io.StringIO()
try:
    with contextlib.redirect_stderr(errore):
        parser.parse_args([])
except SystemExit as uscita:
    print('codice', uscita.code)
print(errore.getvalue().splitlines()[-1])
```

```uscita
codice 2
rubrica: error: the following arguments are required: --db
```

## Vietare opzioni incompatibili {#argparse-esclusive}
sintassi: gruppo = parser.add_mutually_exclusive_group()
cosa: Le opzioni aggiunte a un gruppo mutuamente esclusivo non possono comparire insieme: `argparse` rifiuta la combinazione.
cerca: argparse mutually exclusive incompatibili gruppo not allowed con scelta formato
livello: medio

```python
import argparse
import contextlib
import io

parser = argparse.ArgumentParser(prog='rubrica')
gruppo = parser.add_mutually_exclusive_group()
gruppo.add_argument('--json', action='store_true')
gruppo.add_argument('--csv', action='store_true')
print(parser.parse_args(['--csv']))
errore = io.StringIO()
with contextlib.redirect_stderr(errore), contextlib.suppress(SystemExit):
    parser.parse_args(['--json', '--csv'])
print(errore.getvalue().splitlines()[-1])
```

```uscita
Namespace(json=False, csv=True)
rubrica: error: argument --csv: not allowed with argument --json
```

## Creare sottocomandi come git {#argparse-sottocomandi}
sintassi: sub = parser.add_subparsers(dest='comando'); sub.add_parser('nome')
cosa: Ogni sottocomando ha il suo parser con argomenti propri; `dest` salva in `args.comando` quale è stato scelto.
cerca: argparse subparsers add_parser sottocomando comando git subcommand required dest
concetto: processo.sottocomandi
livello: medio
vedi: py.argparse-sottocomando-funzione

`required=True` obbliga a scegliere un sottocomando.

```python
import argparse

parser = argparse.ArgumentParser(prog='rubrica')
sub = parser.add_subparsers(dest='comando', required=True)
aggiungi = sub.add_parser('aggiungi', help='aggiunge un contatto')
aggiungi.add_argument('nome')
cerca = sub.add_parser('cerca', help='cerca un contatto')
cerca.add_argument('testo')
cerca.add_argument('--citta')
print(parser.parse_args(['aggiungi', 'Anna']))
print(parser.parse_args(['cerca', 'Bi', '--citta', 'Roma']))
```

```uscita
Namespace(comando='aggiungi', nome='Anna')
Namespace(comando='cerca', testo='Bi', citta='Roma')
```

## Collegare una funzione a ogni sottocomando {#argparse-sottocomando-funzione}
sintassi: sottoparser.set_defaults(func=funzione)  ·  args.func(args)
cosa: `set_defaults` salva una funzione nel risultato: dopo `parse_args` si chiama `args.func(args)` senza un lungo `if` sul nome del comando. Ogni sottocomando ha la sua funzione.
cerca: argparse set_defaults func dispatch sottocomandi funzione gestore comando
livello: avanzato
vedi: py.argparse-sottocomandi

```python
import argparse

def cerca(args):
    print('cerco', args.testo)

parser = argparse.ArgumentParser()
sub = parser.add_subparsers(required=True)
p = sub.add_parser('cerca')
p.add_argument('testo')
p.set_defaults(func=cerca)
args = parser.parse_args(['cerca', 'Bi'])
args.func(args)
```

```uscita
cerco Bi
```

## Aggiungere --version {#argparse-versione}
sintassi: add_argument('--version', action='version', version='%(prog)s 1.2')
cosa: L’azione `version` stampa il testo indicato sull’output standard e termina il programma con codice 0.
cerca: argparse version --version numero versione programma action
livello: medio

Il segnaposto `%(prog)s` diventa il nome del programma.

```python
import argparse

parser = argparse.ArgumentParser(prog='rubrica')
parser.add_argument('--version', action='version', version='%(prog)s 1.2')
try:
    parser.parse_args(['--version'])
except SystemExit as uscita:
    print('codice', uscita.code)
```

```uscita
rubrica 1.2
codice 0
```

## Validare un argomento con una funzione tua {#argparse-tipo-funzione}
sintassi: add_argument('--porta', type=funzione)  ·  raise argparse.ArgumentTypeError(messaggio)
cosa: `type` accetta qualunque funzione che riceve il testo e restituisce il valore; per rifiutarlo solleva `ArgumentTypeError`, che `argparse` trasforma in un errore d’uso.
cerca: argparse type funzione ArgumentTypeError validazione intervallo porta personalizzato
livello: medio
vedi: py.argparse-tipi

```python
import argparse

def porta(testo):
    valore = int(testo)
    if not 1 <= valore <= 65535:
        raise argparse.ArgumentTypeError(f'{valore} non è una porta valida')
    return valore

parser = argparse.ArgumentParser()
parser.add_argument('--porta', type=porta, default=8000)
print(parser.parse_args(['--porta', '8080']).porta)
try:
    porta('70000')
except argparse.ArgumentTypeError as errore:
    print(errore)
```

```uscita
8080
70000 non è una porta valida
```

## Ignorare gli argomenti sconosciuti {#argparse-sconosciuti}
sintassi: noti, altri = parser.parse_known_args(lista)
cosa: `parse_known_args` non protesta per gli argomenti che non conosce: li restituisce a parte, per passarli a un altro programma.
cerca: argparse parse_known_args sconosciuti extra resto argomenti inoltrare wrapper
livello: medio

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--db')
noti, altri = parser.parse_known_args(['--db', 'a.db', '--extra', 'x', 'file'])
print(noti)
print(altri)
```

```uscita
Namespace(db='a.db')
['--extra', 'x', 'file']
```

## Segnalare un errore d’uso con parser.error {#argparse-errore}
sintassi: parser.error('messaggio')
cosa: Stampa l’uso e il messaggio sull’errore standard e termina con codice 2, come gli errori di `argparse`: serve per controlli tra più argomenti.
cerca: argparse error controllo incrociato validazione uscita 2 usage messaggio
livello: medio
atteso: errore

Per controlli su un singolo argomento è meglio una funzione passata a `type`.

```python
import argparse

parser = argparse.ArgumentParser(prog='chiamate')
parser.add_argument('--da', type=int)
parser.add_argument('--a', type=int)
args = parser.parse_args(['--da', '5', '--a', '2'])
if args.da > args.a:
    parser.error('--da deve essere minore di --a')
```

## Restituire un codice di uscita da main {#cli-codice-uscita}
sintassi: sys.exit(main(sys.argv[1:]))
cosa: `main` restituisce 0 se va tutto bene e un numero diverso in caso di errore; `sys.exit` lo passa al sistema, dove script e CI leggono l’esito.
cerca: exit code sys.exit main codice uscita errore stderr SystemExit shell script
livello: base
vedi: py.avvio-esci, py.avvio-main

`sys.exit('testo')` stampa il testo sull’errore standard ed esce con codice 1.

```python
import sys

def main(argv):
    if not argv:
        print('manca il nome', file=sys.stderr)
        return 2
    print('ciao', argv[0])
    return 0

print(main(['Anna']))
print(main([]))
# nel programma vero: sys.exit(main(sys.argv[1:]))
```

```uscita
ciao Anna
0
2
```

## Aggiungere data e ora ai messaggi {#logging-formato}
sintassi: basicConfig(format='%(asctime)s %(levelname)s %(message)s', datefmt='…')
cosa: Nel `format` i segnaposto `%(asctime)s`, `%(name)s`, `%(funcName)s` e `%(lineno)d` aggiungono ora, logger, funzione e riga; `datefmt` sceglie il formato dell’ora.
cerca: logging format asctime datefmt data ora formatter levelname funcName lineno timestamp
livello: medio
uscita: varia
vedi: py.logging-base

`%(levelname)-8s` allinea i livelli su 8 caratteri.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format='%(asctime)s %(levelname)-8s %(name)s: %(message)s',
                    datefmt='%d/%m/%Y %H:%M:%S')
logging.getLogger('rubrica').info('contatto salvato')
```

## Scrivere su console e su file insieme {#logging-console-file}
sintassi: logger.addHandler(StreamHandler())  ·  logger.addHandler(FileHandler(nome))
cosa: Un logger può avere più handler, ciascuno con il suo livello: la console mostra solo `INFO` e oltre, il file registra anche `DEBUG`.
cerca: logging handler StreamHandler FileHandler più destinazioni console file setLevel doppio
livello: medio
vedi: py.logging-file

Il livello del logger deve essere il più basso tra quelli che vuoi ottenere.

```python
import logging
import sys
from pathlib import Path

logger = logging.getLogger('rubrica')
logger.setLevel(logging.DEBUG)
console = logging.StreamHandler(sys.stdout)
console.setLevel(logging.INFO)
su_file = logging.FileHandler('rubrica.log', encoding='utf-8')
logger.addHandler(console)
logger.addHandler(su_file)
logger.debug('solo nel file')
logger.info('ovunque')
su_file.close()
print(Path('rubrica.log').read_text(encoding='utf-8'), end='')
```

```uscita
ovunque
solo nel file
ovunque
```

## Ruotare i file di log {#logging-rotazione}
sintassi: RotatingFileHandler(nome, maxBytes=n, backupCount=k)
cosa: Quando il file supera `maxBytes` viene rinominato in `.1`, `.2`… e ne parte uno nuovo; ne restano al massimo `backupCount`, così il disco non si riempie.
cerca: logging RotatingFileHandler TimedRotatingFileHandler rotazione log dimensione backupCount giornaliero
concetto: debug.log-rotazione
livello: medio

Per ruotare a orari fissi usa `TimedRotatingFileHandler(nome, when='midnight', backupCount=7)`.

```python
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path

logger = logging.getLogger('rubrica')
logger.setLevel(logging.INFO)
gestore = RotatingFileHandler('app.log', maxBytes=200, backupCount=2, encoding='utf-8')
logger.addHandler(gestore)
for i in range(30):
    logger.info('messaggio numero %d', i)
gestore.close()
print(sorted(p.name for p in Path('.').glob('app.log*')))
```

```uscita
['app.log', 'app.log.1', 'app.log.2']
```

## Inserire valori nel messaggio senza f-string {#logging-argomenti}
sintassi: logger.info('testo %s %d', valore1, valore2)
cosa: Passando i valori come argomenti, `logging` costruisce il testo solo se il messaggio verrà davvero scritto: con il livello spento non si spreca tempo.
cerca: logging lazy formatting %s argomenti f-string prestazioni percentuale messaggio
livello: medio

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO, format='%(message)s')
logger = logging.getLogger('rubrica')

class Costoso:
    def __str__(self):
        print('formatto…')
        return 'valore'

logger.info('chiamata di %s per %d minuti', 'Anna', 12)
logger.debug('dato: %s', Costoso())
logger.info('dato: %s', Costoso())
```

```uscita
chiamata di Anna per 12 minuti
formatto…
dato: valore
```

## Aggiungere campi ai messaggi con extra {#logging-extra}
sintassi: logger.info('testo', extra={'campo': valore})
cosa: I valori di `extra` diventano attributi del messaggio e si usano nel formato come `%(campo)s`.
cerca: logging extra campo personalizzato contesto utente request id formato attributo record
livello: avanzato

Non usare nomi già occupati (`name`, `message`, `args`…): `logging` solleva un errore.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format='%(levelname)s [%(utente)s] %(message)s')
logger = logging.getLogger('rubrica')
logger.info('accesso eseguito', extra={'utente': 'anna'})
```

```uscita
INFO [anna] accesso eseguito
```

## Filtrare i messaggi con un filtro {#logging-filtro}
sintassi: handler.addFilter(funzione)
cosa: Un filtro è una funzione che riceve il messaggio e restituisce vero per tenerlo, falso per scartarlo: permette regole più fini del solo livello.
cerca: logging filter addFilter scartare filtrare messaggi record getMessage condizione
livello: avanzato
vedi: py.logging-logger

Per un filtro con stato scrivi una sottoclasse di `logging.Filter` con il metodo `filter`.

```python
import logging
import sys

gestore = logging.StreamHandler(sys.stdout)
gestore.addFilter(lambda record: 'contatto' in record.getMessage())
logger = logging.getLogger('rubrica')
logger.setLevel(logging.INFO)
logger.addHandler(gestore)
logger.info('contatto creato')
logger.info('disco quasi pieno')
```

```uscita
contatto creato
```

## Evitare i messaggi duplicati {#logging-duplicati}
sintassi: logger.propagate = False
cosa: I messaggi di un logger salgono anche agli handler dei logger «genitori», radice compresa: se hai un handler su entrambi li vedi due volte.
cerca: logging propagate duplicati doppi messaggi due volte handler radice root gerarchia
livello: medio

Evita anche di richiamare `addHandler` più volte sullo stesso logger.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, format='radice: %(message)s')
logger = logging.getLogger('rubrica')
logger.addHandler(logging.StreamHandler(sys.stdout))
logger.warning('due righe')
logger.propagate = False
logger.warning('una riga')
```

```uscita
due righe
radice: due righe
una riga
```

## Abbassare il rumore di un modulo {#logging-silenzia}
sintassi: logging.getLogger('nome').setLevel(logging.WARNING)
cosa: Ogni libreria ha il suo logger con il nome del modulo: alzandone il livello zittisci i suoi messaggi di dettaglio senza toccare i tuoi.
cerca: logging silenziare zittire libreria urllib3 requests rumore setLevel NullHandler librerie
livello: medio

Se scrivi una libreria, aggiungi `getLogger('mialibreria').addHandler(logging.NullHandler())`: decide l’applicazione dove scrivere.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.DEBUG,
                    format='%(name)s %(levelname)s')
logging.getLogger('urllib3').setLevel(logging.WARNING)
logging.getLogger('urllib3').debug('rumore')
logging.getLogger('rubrica').debug('utile')
```

```uscita
rubrica DEBUG
```

## Configurare il log con un dizionario {#logging-dictconfig}
sintassi: logging.config.dictConfig({'version': 1, …})
cosa: `dictConfig` descrive formati, handler e logger in un solo dizionario, facile da leggere da un file JSON, YAML o TOML.
cerca: logging dictConfig configurazione dizionario handlers formatters loggers disable_existing_loggers config
livello: avanzato

Con `disable_existing_loggers` a `False` i logger già creati restano attivi: il valore predefinito `True` li spegne.

```python
import logging
import logging.config

logging.config.dictConfig({
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {'breve': {'format': '%(levelname)s %(name)s: %(message)s'}},
    'handlers': {'console': {'class': 'logging.StreamHandler',
                             'stream': 'ext://sys.stdout', 'formatter': 'breve'}},
    'loggers': {'rubrica': {'handlers': ['console'], 'level': 'INFO'}},
})
logging.getLogger('rubrica').info('configurato')
```

```uscita
INFO rubrica: configurato
```

## Scrivere log in formato JSON {#logging-json}
sintassi: class Formato(logging.Formatter): def format(self, record): …
cosa: Una sottoclasse di `Formatter` che restituisce `json.dumps(…)` produce un log leggibile dalle macchine, una riga JSON per messaggio.
cerca: logging json formatter strutturato structured log custom format righe ELK
concetto: debug.log-json
livello: avanzato
vedi: py.json-file-scrivi

```python
import json
import logging
import sys

class FormatoJson(logging.Formatter):
    def format(self, record):
        return json.dumps({'livello': record.levelname, 'logger': record.name,
                           'messaggio': record.getMessage()}, ensure_ascii=False)

gestore = logging.StreamHandler(sys.stdout)
gestore.setFormatter(FormatoJson())
logger = logging.getLogger('rubrica')
logger.addHandler(gestore)
logger.warning('città non trovata')
```

```uscita
{"livello": "WARNING", "logger": "rubrica", "messaggio": "città non trovata"}
```

## Allegare la traccia a un messaggio qualsiasi {#logging-exc-info}
sintassi: logger.warning('testo', exc_info=True)
cosa: `exc_info=True` dentro un `except` aggiunge la traccia dell’errore a un messaggio di qualunque livello, non solo `ERROR` come fa `logging.exception`.
cerca: logging exc_info traceback livello warning info eccezione traccia stack_info
livello: medio
vedi: py.logging-eccezione

Qui il log va in un buffer di testo per mostrarne la prima e l’ultima riga.

```python
import io
import logging

flusso = io.StringIO()
logging.basicConfig(stream=flusso, format='%(levelname)s %(message)s')
try:
    int('abc')
except ValueError as errore:
    logging.warning('numero non valido: %s', errore, exc_info=True)
righe = flusso.getvalue().splitlines()
print(righe[0])
print(righe[-1])
```

```uscita
WARNING numero non valido: invalid literal for int() with base 10: 'abc'
ValueError: invalid literal for int() with base 10: 'abc'
```

## Ignorare un avviso o farlo diventare un errore {#warnings-filtro}
sintassi: warnings.simplefilter('ignore' | 'error' | 'always')  ·  warnings.filterwarnings(…)
cosa: Un filtro decide che cosa fare di un avviso: `ignore` lo nasconde, `error` lo trasforma in eccezione, `always` lo mostra sempre.
cerca: warnings filtro simplefilter filterwarnings ignore error catch_warnings -W silenziare
livello: avanzato
vedi: py.debug-avvisi

`filterwarnings('ignore', category=DeprecationWarning, module='libreria')` mira a un solo modulo.

```python
import warnings

with warnings.catch_warnings():
    warnings.simplefilter('ignore')
    warnings.warn('rumore', UserWarning)
    print('ignorato')

with warnings.catch_warnings():
    warnings.simplefilter('error')
    try:
        warnings.warn('attenzione', UserWarning)
    except UserWarning as errore:
        print('diventato errore:', errore)
```

```uscita
ignorato
diventato errore: attenzione
```

## Avvisare che una funzione è obsoleta {#warnings-obsoleto}
sintassi: warnings.warn('messaggio', DeprecationWarning, stacklevel=2)
cosa: `stacklevel=2` fa puntare l’avviso alla riga di chi chiama la funzione, non a quella dentro la funzione: così chi la usa sa dove intervenire.
cerca: warnings warn DeprecationWarning stacklevel obsoleto deprecata funzione avviso chiamante
livello: medio

```python
import warnings

def vecchia():
    warnings.warn('vecchia() è obsoleta, usa nuova()', DeprecationWarning, stacklevel=2)
    return 1

with warnings.catch_warnings(record=True) as avvisi:
    warnings.simplefilter('always')
    vecchia()
print(avvisi[0].message, avvisi[0].lineno)
```

```uscita
vecchia() è obsoleta, usa nuova() 9
```

## Marcare un’API come obsoleta con @deprecated {#warnings-deprecated}
sintassi: @warnings.deprecated('messaggio')
cosa: Il decoratore emette un `DeprecationWarning` a ogni chiamata e permette ai controllori di tipi di segnare la funzione come obsoleta nell’editor.
cerca: warnings deprecated decoratore obsoleto PEP 702 DeprecationWarning classe funzione 3.13
livello: avanzato
da: Python 3.13

```python
import warnings
from warnings import deprecated

@deprecated('usa nuova()')
def vecchia():
    return 1

with warnings.catch_warnings(record=True) as avvisi:
    warnings.simplefilter('always')
    vecchia()
print(avvisi[0].category.__name__, avvisi[0].message)
```

```uscita
DeprecationWarning usa nuova()
```

## Chiedere una password senza mostrarla {#getpass-password}
sintassi: getpass.getpass('Password: ')
cosa: Legge una riga dal terminale senza fare eco dei caratteri; `getpass.getuser()` restituisce il nome dell’utente di sistema.
cerca: getpass password nascosta input terminale eco segreto getuser
concetto: avvio.leggi-password
livello: base
prova: fermo
vedi: py.avvio-input

Senza un terminale vero (script lanciato da un altro programma) mostra un avviso e può far vedere ciò che scrivi.

```python
import getpass

password = getpass.getpass('Password: ')
print('lunghezza:', len(password))
```

## Scrivere a colori nel terminale {#ansi-colori}
sintassi: '\033[31m' + testo + '\033[0m'
cosa: I codici ANSI cambiano colore e stile del testo: `31` è rosso, `32` verde, `1` grassetto, `0` azzera tutto; vanno sempre chiusi con l’azzeramento.
cerca: ansi colori terminale escape rosso verde grassetto stile console colorare
livello: medio
vedi: py.ansi-terminale

Il terminale di Windows e PowerShell moderni li supportano; sulle console molto vecchie compaiono come simboli strani.

```python
ROSSO = '\033[31m'
VERDE = '\033[32m'
AZZERA = '\033[0m'

def colora(testo, colore):
    return f'{colore}{testo}{AZZERA}'

print(repr(colora('errore', ROSSO)))
print(repr(colora('ok', VERDE)))
```

```uscita
'\x1b[31merrore\x1b[0m'
'\x1b[32mok\x1b[0m'
```

## Colorare solo se il terminale lo permette {#ansi-terminale}
sintassi: sys.stdout.isatty()  ·  'NO_COLOR' in os.environ
cosa: Se l’output va in un file o in una pipe i codici colore sporcano il testo: attivali solo quando `isatty()` è vero e `NO_COLOR` non è impostata.
cerca: isatty NO_COLOR colori terminale pipe reindirizzato tty ansi condizionale
livello: medio
uscita: varia

Nel terminale stampa `True`; con l’output reindirizzato su un file o su una pipe stampa `False`.

```python
import os
import sys

def usa_colori():
    if 'NO_COLOR' in os.environ:
        return False
    return sys.stdout.isatty()

print(usa_colori())
```

## Leggere numeri e booleani da variabili d’ambiente {#env-tipi}
sintassi: int(os.environ.get('PORTA', '8000'))
cosa: Le variabili d’ambiente sono sempre testi: converti tu i numeri e confronta i booleani con un insieme di valori accettati.
cerca: environ int bool convertire tipo porta debug configurazione variabile ambiente numero
livello: base
vedi: py.os-environ-leggi

Non fare `bool(os.environ['DEBUG'])`: il testo `'0'` e `'no'` sarebbe comunque vero.

```python
import os

os.environ.update({'PORTA': '8080', 'DEBUG': 'si', 'TIMEOUT': '2.5'})
porta = int(os.environ.get('PORTA', '8000'))
debug = os.environ.get('DEBUG', 'no').lower() in {'1', 'true', 'si', 'yes'}
timeout = float(os.environ.get('TIMEOUT', '1'))
print(porta, debug, timeout)
```

```uscita
8080 True 2.5
```

## Leggere TOML da un testo {#tomllib-testo}
sintassi: tomllib.loads(testo)
cosa: `tomllib` (nella libreria standard) trasforma un testo TOML in dizionari annidati; numeri, booleani e date hanno già il tipo giusto.
cerca: tomllib toml loads parse configurazione tabelle dizionario 3.11 pyproject
livello: medio
da: Python 3.11

```python
import tomllib

testo = '''
titolo = "Rubrica"

[database]
file = "rubrica.db"
porta = 5432
'''
dati = tomllib.loads(testo)
print(dati['titolo'], dati['database']['porta'])
print(dati)
```

```uscita
Rubrica 5432
{'titolo': 'Rubrica', 'database': {'file': 'rubrica.db', 'porta': 5432}}
```

## Leggere un file di configurazione TOML {#tomllib-file}
sintassi: with open('config.toml', 'rb') as f: tomllib.load(f)
cosa: `load` vuole un file aperto in modo binario (`'rb'`); le tabelle `[[nome]]` diventano liste di dizionari e le date diventano oggetti `date`.
cerca: tomllib load file toml rb binario config pyproject TOMLDecodeError array di tabelle
concetto: formato.toml-leggi
livello: medio
da: Python 3.11

`tomllib` solo legge: per scrivere TOML serve una libreria esterna come `tomli-w`.

```toml prepara
file: config.toml
[server]
host = "localhost"
porta = 8080

[[contatti]]
nome = "Anna"
nato = 1990-05-12
```

```python
import tomllib

with open('config.toml', 'rb') as f:
    config = tomllib.load(f)
print(config['server']['host'])
nato = config['contatti'][0]['nato']
print(nato, type(nato).__name__)
```

```uscita
localhost
1990-05-12 date
```

## Leggere un file INI con configparser {#configparser-leggi}
sintassi: config = ConfigParser(); config.read('config.ini')
cosa: `configparser` legge file con sezioni `[nome]` e righe `chiave = valore`; `getint`, `getfloat` e `getboolean` convertono i valori e `fallback` copre le chiavi mancanti.
cerca: configparser ini sezioni getint getboolean fallback read_string file configurazione
concetto: formato.ini-leggi
livello: medio

Tutti i valori sono testi finché non li converti; per leggere un file passa il percorso a `config.read`.

```python
import configparser

config = configparser.ConfigParser()
config.read_string('''
[database]
file = rubrica.db
porta = 5432
attivo = yes
''')
db = config['database']
print(db['file'], db.getint('porta'), db.getboolean('attivo'))
print(db.get('timeout', fallback='30'))
```

```uscita
rubrica.db 5432 True
30
```

## Scrivere un file INI con configparser {#configparser-scrivi}
sintassi: config['sezione'] = {'chiave': 'valore'}; config.write(file)
cosa: Il `ConfigParser` si usa come un dizionario di dizionari; `write` salva sezioni e chiavi nel formato INI. I valori devono essere testi.
cerca: configparser write ini salvare sezioni dizionario configurazione scrivere file impostazioni
concetto: formato.ini-scrivi
livello: medio
vedi: py.configparser-leggi

```python
import configparser
from pathlib import Path

config = configparser.ConfigParser()
config['database'] = {'file': 'rubrica.db', 'porta': '5432'}
config['log'] = {'livello': 'INFO'}
with open('config.ini', 'w', encoding='utf-8') as f:
    config.write(f)
print(Path('config.ini').read_text(encoding='utf-8'), end='')
```

```uscita
[database]
file = rubrica.db
porta = 5432

[log]
livello = INFO

```
