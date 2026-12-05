---
argomento: ics
titolo: Calendari iCalendar (.ics)
intro: Leggere e creare file .ics con eventi, ricorrenze e promemoria: icalendar in Python, ical.js in JavaScript, Ical.Net in C#, il crate icalendar in Rust. Sul file `eventi.ics` della rubrica.
---

## Leggere gli eventi di un file .ics con icalendar {#py-ics-leggi}
sintassi: Calendar.from_ical(byte) · calendario.walk('VEVENT') · evento.decoded('DTSTART')
cosa: `from_ical` costruisce il calendario dal contenuto del file; `walk('VEVENT')` percorre tutti gli eventi. `get` restituisce un campo come testo, `decoded` come tipo Python (data, ora con fuso).
cerca: icalendar from_ical walk VEVENT leggere file ics eventi calendario decoded appuntamenti python
concetto: formato.ics-leggi
livello: base
vedi: md.js-ics-leggi, md.cs-ics-leggi, md.py-ics-in-csv

Il file va letto in modalità binaria (`'rb'`): così le codifiche restano quelle del file.

```python
from icalendar import Calendar

with open('eventi.ics', 'rb') as f:
    calendario = Calendar.from_ical(f.read())
for evento in calendario.walk('VEVENT'):
    print(evento.get('summary'), '|', evento.decoded('dtstart'))
```

```uscita
Compleanno di Anna Bianchi | 2027-05-12
Riunione con Marco Conti | 2027-06-15 10:00:00+02:00
Chiamata con Giulia Amato | 2027-06-11 15:00:00+02:00
```

## Creare un file .ics con un evento (icalendar) {#py-ics-crea}
sintassi: Event.new(summary=…, start=…, end=…) · Calendar.new() · calendario.add_component(evento) · calendario.to_ical()
cosa: `Event.new` crea un evento con i campi obbligatori (`uid`, `dtstamp`) già a posto; `Calendar.new` fa lo stesso con `version` e `prodid`. `to_ical()` restituisce i byte da scrivere in un file `.ics`.
cerca: icalendar creare file ics evento calendario appuntamento invito Calendar Event to_ical outlook
concetto: formato.ics-crea
livello: base
vedi: md.js-ics-crea, md.cs-ics-crea, md.rust-ics-crea, md.py-ics-ricorrenza, md.py-ics-allarme, md.py-ics-invito

Con versioni più vecchie di icalendar si usa `Event()` e `add('summary', …)`, aggiungendo a mano `uid` e `dtstamp`. Senza fuso l’orario è «fluttuante»: passa sempre un `tzinfo`.

```python
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from icalendar import Calendar, Event

roma = ZoneInfo('Europe/Rome')
inizio, fine = datetime(2027, 6, 15, 10, 0, tzinfo=roma), datetime(2027, 6, 15, 11, 30, tzinfo=roma)
evento = Event.new(summary='Riunione con Marco Conti', location='Milano', start=inizio, end=fine)
calendario = Calendar.new()
calendario.add_component(evento)
Path('nuovo.ics').write_bytes(calendario.to_ical())
print(Path('nuovo.ics').read_text(encoding='utf-8').count('BEGIN:VEVENT'))
```

```uscita
1
```

## Creare un evento che si ripete ogni anno {#py-ics-ricorrenza}
sintassi: evento.add('rrule', {'freq': 'yearly'}) · evento.add('dtstart', data)
cosa: `rrule` descrive la ripetizione: frequenza (`daily`, `weekly`, `monthly`, `yearly`) e, a scelta, `count` o `until`. Un evento di un giorno intero usa una `date`, non un `datetime`.
cerca: icalendar rrule ricorrenza ripetizione annuale compleanno yearly freq count until evento ripetuto
livello: medio
vedi: md.py-ics-crea

```python
from datetime import date, datetime
from zoneinfo import ZoneInfo

from icalendar import Event

evento = Event()
evento.add('summary', 'Compleanno di Anna Bianchi')
evento.add('dtstart', date(2027, 5, 12))
evento.add('dtstamp', datetime(2027, 1, 15, 9, 0, tzinfo=ZoneInfo('UTC')))
evento.add('uid', 'compleanno-anna@example.com')
evento.add('rrule', {'freq': 'yearly'})
righe = evento.to_ical().decode().splitlines()
print([riga for riga in righe if riga.startswith(('DTSTART', 'RRULE'))])
```

```uscita
['DTSTART;VALUE=DATE:20270512', 'RRULE:FREQ=YEARLY']
```

## Aggiungere un promemoria a un evento {#py-ics-allarme}
sintassi: Alarm() · allarme.add('trigger', timedelta(minutes=-15)) · evento.add_component(allarme)
cosa: Il promemoria è un componente `VALARM` dentro l’evento. `trigger` è una durata negativa rispetto all’inizio: `-15 minuti` significa quindici minuti prima. `action` è `DISPLAY` (avviso) o `AUDIO`.
cerca: icalendar VALARM Alarm trigger promemoria allarme notifica timedelta DISPLAY minuti prima
livello: medio
vedi: md.py-ics-crea

```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from icalendar import Alarm, Event

evento = Event()
evento.add('summary', 'Chiamata con Giulia Amato')
evento.add('dtstart', datetime(2027, 6, 11, 15, 0, tzinfo=ZoneInfo('Europe/Rome')))
allarme = Alarm()
allarme.add('action', 'DISPLAY')
allarme.add('description', 'Tra 15 minuti')
allarme.add('trigger', timedelta(minutes=-15))
evento.add_component(allarme)
print([r for r in evento.to_ical().decode().splitlines() if r.startswith(('TRIGGER', 'ACTION'))])
```

```uscita
['ACTION:DISPLAY', 'TRIGGER:-PT15M']
```

## Leggere gli eventi di un file .ics con ical.js {#js-ics-leggi}
sintassi: new ICAL.Component(ICAL.parse(testo)) · componente.getAllSubcomponents('vevent') · new ICAL.Event(componente)
cosa: `ICAL.parse` trasforma il testo in una struttura, `ICAL.Component` la rende navigabile. `ICAL.Event` dà accesso comodo a titolo, inizio, luogo e ricorrenza di ogni evento.
cerca: ical.js ICAL parse Component Event getAllSubcomponents vevent leggere ics startDate javascript node
concetto: formato.ics-leggi
livello: base
vedi: md.py-ics-leggi, md.cs-ics-leggi

`startDate` è un oggetto `ICAL.Time`: per una data JavaScript usa `toJSDate()`, che richiede il fuso registrato.

```js
import { readFileSync } from 'node:fs'
import ICAL from 'ical.js'

const calendario = new ICAL.Component(ICAL.parse(readFileSync('eventi.ics', 'utf8')))
for (const componente of calendario.getAllSubcomponents('vevent')) {
  const evento = new ICAL.Event(componente)
  console.log(evento.summary, '|', evento.startDate.toString(), '|', evento.isRecurring())
}
```

```uscita
Compleanno di Anna Bianchi | 2027-05-12 | true
Riunione con Marco Conti | 2027-06-15T10:00:00 | false
Chiamata con Giulia Amato | 2027-06-11T15:00:00 | false
```

## Creare un file .ics con ical.js {#js-ics-crea}
sintassi: new ICAL.Component('vcalendar') · addPropertyWithValue('nome', valore) · componente.toString()
cosa: Si costruiscono i componenti `vcalendar` e `vevent` e si aggiungono le proprietà con `addPropertyWithValue`. `toString()` produce il testo del file, con le righe già separate da `CRLF`.
cerca: ical.js creare ics vcalendar vevent addPropertyWithValue toString scrivere calendario evento nuovo javascript
concetto: formato.ics-crea
livello: avanzato
vedi: md.py-ics-crea

```js
import ICAL from 'ical.js'

const calendario = new ICAL.Component(['vcalendar', [], []])
calendario.addPropertyWithValue('version', '2.0')
calendario.addPropertyWithValue('prodid', '-//Rubrica//IT//')
const evento = new ICAL.Component('vevent')
evento.addPropertyWithValue('uid', 'riunione-marco@example.com')
evento.addPropertyWithValue('summary', 'Riunione con Marco Conti')
evento.addPropertyWithValue('dtstart', ICAL.Time.fromString('2027-06-15T08:00:00Z'))
calendario.addSubcomponent(evento)
console.log(calendario.toString().split('\r\n').filter((r) => /^(SUMMARY|DTSTART)/.test(r)))
```

```uscita
[ 'SUMMARY:Riunione con Marco Conti', 'DTSTART:20270615T080000Z' ]
```

## Leggere gli eventi di un file .ics con Ical.Net {#cs-ics-leggi}
sintassi: Calendar.Load(testo) · calendario.Events · evento.Summary · evento.Start
cosa: `Calendar.Load` legge il testo del file; `Events` è la raccolta degli eventi, con proprietà tipizzate: `Summary`, `Start`, `End`, `Location`.
cerca: Ical.Net Calendar Load Events Summary Start CalDateTime leggere ics eventi csharp dotnet
concetto: formato.ics-leggi
livello: base
vedi: md.py-ics-leggi, md.js-ics-leggi

```csharp
#:package Ical.Net@5.2.4

using Ical.Net;

var calendario = Calendar.Load(File.ReadAllText("eventi.ics"));
foreach (var evento in calendario.Events)
{
    Console.WriteLine($"{evento.Summary} | {evento.Start.Value:yyyy-MM-dd HH:mm}");
}
```

```uscita
Compleanno di Anna Bianchi | 2027-05-12 00:00
Riunione con Marco Conti | 2027-06-15 10:00
Chiamata con Giulia Amato | 2027-06-11 15:00
```

## Creare un file .ics con Ical.Net {#cs-ics-crea}
sintassi: new CalendarEvent { Summary, Start, End } · calendario.Events.Add(evento) · new CalendarSerializer().SerializeToString(calendario)
cosa: Si crea un `Calendar`, si aggiungono i `CalendarEvent` con le proprietà tipizzate e si serializza con `CalendarSerializer`. L’inizio con fuso è un `CalDateTime` con il nome del fuso.
cerca: Ical.Net CalendarEvent CalendarSerializer SerializeToString CalDateTime creare ics evento csharp dotnet calendario
concetto: formato.ics-crea
livello: medio
vedi: md.py-ics-crea

```csharp
#:package Ical.Net@5.2.4

using Ical.Net;
using Ical.Net.CalendarComponents;
using Ical.Net.DataTypes;
using Ical.Net.Serialization;

var evento = new CalendarEvent { Summary = "Riunione con Marco Conti", Start = new CalDateTime(2027, 6, 15, 10, 0, 0, "Europe/Rome") };
var calendario = new Calendar();
calendario.Events.Add(evento);
var testo = new CalendarSerializer().SerializeToString(calendario);
File.WriteAllText("nuovo.ics", testo);
Console.WriteLine(testo.Split("\r\n").Count(r => r.StartsWith("SUMMARY") || r.StartsWith("DTSTART")));
```

```uscita
2
```

## Creare un file .ics con il crate icalendar {#rust-ics-crea}
sintassi: Event::new().summary("…").starts(inizio).ends(fine).done() · Calendar::new().push(evento).done()
cosa: Gli eventi si costruiscono concatenando i metodi, chiusi da `done()`. `Calendar::new().push(evento).done()` li raccoglie; `to_string()` produce il testo del file.
cerca: icalendar crate rust Calendar Event summary starts ends done to_string creare ics
concetto: formato.ics-crea
livello: medio
vedi: md.py-ics-crea

```rust
use chrono::{TimeZone, Utc};
use icalendar::{Calendar, Component, Event, EventLike};

let inizio = Utc.with_ymd_and_hms(2027, 6, 15, 8, 0, 0).unwrap();
let evento = Event::new()
    .summary("Riunione con Marco Conti")
    .location("Milano")
    .starts(inizio)
    .ends(inizio + chrono::Duration::minutes(90))
    .done();
let calendario = Calendar::new().push(evento).done();
let testo = calendario.to_string();
println!("{}", testo.lines().filter(|r| r.starts_with("SUMMARY") || r.starts_with("DTSTART")).count());
```

```uscita
2
```

## Aggiungere organizzatore e partecipanti all’evento {#py-ics-invito}
sintassi: vCalAddress('mailto:indirizzo') · indirizzo.params['cn'] = nome · evento['organizer'] = … · evento.add('attendee', …)
cosa: Organizzatore e partecipanti sono indirizzi `mailto:` (`vCalAddress`) con parametri come `cn` (nome) e `role`. Il partecipante si aggiunge con `add`, l’organizzatore con le parentesi quadre.
cerca: icalendar ORGANIZER ATTENDEE vCalAddress invito partecipanti riunione mailto cn role invitati evento
livello: medio
vedi: md.py-ics-crea

Il file contiene solo i dati: per far arrivare l’invito serve spedirlo per posta come allegato `.ics`.

```python
from icalendar import Event, vCalAddress

evento = Event()
evento.add('summary', 'Riunione con Marco Conti')
organizzatore = vCalAddress('mailto:anna@example.com')
organizzatore.params['cn'] = 'Anna Bianchi'
evento['organizer'] = organizzatore
partecipante = vCalAddress('mailto:marco@example.com')
partecipante.params['cn'] = 'Marco Conti'
partecipante.params['role'] = 'REQ-PARTICIPANT'
evento.add('attendee', partecipante)
print([r for r in evento.to_ical().decode().splitlines() if r.startswith(('ORGANIZER', 'ATTENDEE'))])
```

```uscita
['ATTENDEE;CN="Marco Conti";ROLE=REQ-PARTICIPANT:mailto:marco@example.com', 'ORGANIZER;CN="Anna Bianchi":mailto:anna@example.com']
```

## Convertire un file .ics in CSV {#py-ics-in-csv}
sintassi: Calendar.from_ical(byte) · evento.decoded('dtstart').isoformat() · csv.writer(file).writerow(riga)
cosa: Ogni evento diventa una riga con titolo, inizio e luogo. `isoformat()` vale sia per le date sia per le date con ora. `get('location', '')` dà una cella vuota quando il luogo manca.
cerca: ics csv convertire esportare calendario eventi excel tabella fogli appuntamenti in csv
livello: medio
vedi: md.py-ics-leggi

Un evento che si ripete (`RRULE`) compare una volta sola: le ripetizioni non vengono espanse.

```python
import csv
from pathlib import Path

from icalendar import Calendar

with open('eventi.ics', 'rb') as f:
    calendario = Calendar.from_ical(f.read())
with open('eventi.csv', 'w', encoding='utf-8', newline='') as f:
    scrittore = csv.writer(f)
    scrittore.writerow(['titolo', 'inizio', 'luogo'])
    for evento in calendario.walk('VEVENT'):
        scrittore.writerow([evento.get('summary'), evento.decoded('dtstart').isoformat(), evento.get('location', '')])
righe = Path('eventi.csv').read_text(encoding='utf-8').splitlines()
print(len(righe) - 1)
print(righe[1])
```

```uscita
3
Compleanno di Anna Bianchi,2027-05-12,
```
