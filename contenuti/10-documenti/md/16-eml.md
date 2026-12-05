---
argomento: eml
titolo: Email in formato EML
intro: Comporre e leggere messaggi di posta salvati in file .eml con il modulo `email` della libreria standard di Python, senza spedire niente.
---

## Comporre un messaggio di posta e salvarlo in .eml {#py-eml-crea}
sintassi: EmailMessage() · msg['Campo'] = valore · msg.set_content(testo) · msg.as_bytes()
cosa: `EmailMessage` rappresenta il messaggio: le intestazioni si assegnano come in un dizionario, `set_content` mette il corpo. `as_bytes()` produce il testo del file `.eml`, già codificato.
cerca: EmailMessage set_content as_bytes eml comporre creare messaggio email intestazioni From file mime
concetto: formato.eml-crea
livello: base
vedi: md.py-eml-leggi, md.py-eml-allegato

Questo crea solo il messaggio: per spedirlo servirebbe `smtplib`, che qui non usiamo.

```python
from datetime import datetime, timezone
from email.message import EmailMessage
from email.utils import format_datetime
from pathlib import Path

msg = EmailMessage()
msg['From'] = 'Anna Bianchi <anna@example.com>'
msg['To'] = 'Marco Conti <marco@example.com>'
msg['Subject'] = 'Riunione di giovedì'
msg['Date'] = format_datetime(datetime(2027, 1, 15, 9, 0, tzinfo=timezone.utc))
msg.set_content('Ciao Marco,\nconfermo la riunione.\n')
Path('messaggio.eml').write_bytes(msg.as_bytes())
print(msg['Subject'], '|', msg['Date'])
```

```uscita
Riunione di giovedì | Fri, 15 Jan 2027 09:00:00 +0000
```

## Leggere un file .eml {#py-eml-leggi}
sintassi: email.message_from_binary_file(file, policy=policy.default) · msg['Subject'] · msg.get_body()
cosa: Con `policy.default` si ottiene un `EmailMessage` moderno: l’oggetto con gli accenti è già decodificato, gli indirizzi sono oggetti (`addresses`) e `get_body` trova il corpo, testo o HTML.
cerca: email message_from_binary_file policy.default leggere eml get_body addresses oggetto accenti decodificare aprire
concetto: formato.eml-leggi
livello: base
vedi: md.py-eml-crea, md.py-eml-allegati-estrai

Senza `policy=policy.default` si ottiene l’API vecchia (`Message`): `get_body` e `addresses` non esistono.

```text prepara
file: messaggio.eml
From: Anna Bianchi <anna@example.com>
To: Marco Conti <marco@example.com>, giulia@example.com
Subject: =?utf-8?q?Riunione_di_gioved=C3=AC?=
Date: Fri, 15 Jan 2027 09:00:00 +0000
Content-Type: text/plain; charset=utf-8

Ciao Marco,
confermo la riunione di giovedì alle 10.
```

```python
from email import message_from_binary_file, policy

with open('messaggio.eml', 'rb') as f:
    msg = message_from_binary_file(f, policy=policy.default)
print(msg['Subject'], '|', msg['From'].addresses[0].addr_spec)
print([a.display_name or a.addr_spec for a in msg['To'].addresses])
print(msg.get_body(preferencelist=('plain',)).get_content().splitlines()[0])
```

```uscita
Riunione di giovedì | anna@example.com
['Marco Conti', 'giulia@example.com']
Ciao Marco,
```

## Aggiungere una versione HTML al messaggio {#py-eml-html}
sintassi: msg.add_alternative(html, subtype='html') · msg.iter_parts()
cosa: Dopo `set_content` con il testo semplice, `add_alternative` aggiunge la versione HTML: il messaggio diventa `multipart/alternative` e il programma di posta sceglie quale mostrare.
cerca: email add_alternative html subtype multipart alternative testo semplice messaggio python iter_parts
livello: medio
vedi: md.py-eml-crea

```python
from email.message import EmailMessage

msg = EmailMessage()
msg['Subject'] = 'Riepilogo rubrica'
msg.set_content('La rubrica ha 8 contatti.')
msg.add_alternative('<p>La rubrica ha <b>8 contatti</b>.</p>', subtype='html')
print(msg.get_content_type())
print([parte.get_content_type() for parte in msg.iter_parts()])
```

```uscita
multipart/alternative
['text/plain', 'text/html']
```

## Allegare un file a un messaggio {#py-eml-allegato}
sintassi: msg.add_attachment(byte, maintype=…, subtype=…, filename=…)
cosa: `add_attachment` aggiunge un allegato dai suoi byte, con tipo MIME e nome file. Il messaggio diventa `multipart/mixed`. Il tipo si ricava anche da `mimetypes.guess_type(nome)`.
cerca: email add_attachment allegato maintype subtype filename multipart mixed png pdf mimetypes python
livello: medio
vedi: md.py-eml-allegati-estrai

```python
from email.message import EmailMessage
from pathlib import Path

msg = EmailMessage()
msg['Subject'] = 'Il logo'
msg.set_content('In allegato il logo.')
msg.add_attachment(Path('logo.png').read_bytes(), maintype='image', subtype='png', filename='logo.png')
Path('con-allegato.eml').write_bytes(msg.as_bytes())
print(msg.get_content_type(), len(list(msg.iter_attachments())))
```

```uscita
multipart/mixed 1
```

## Estrarre gli allegati di un messaggio {#py-eml-allegati-estrai}
sintassi: msg.iter_attachments() · parte.get_filename() · parte.get_content()
cosa: `iter_attachments` percorre le parti allegate. Per ognuna `get_filename` dà il nome e `get_content` i byte (per i tipi non testuali), da scrivere su disco.
cerca: email iter_attachments get_filename get_content estrarre allegati salvare eml python parte
livello: avanzato
vedi: md.py-eml-allegato

Il nome dell’allegato viene da fuori: prima di usarlo come percorso togli ogni cartella con `Path(nome).name`. Qui il messaggio è creato in memoria; da file si usa `message_from_binary_file`.

```python
from email import message_from_bytes, policy
from email.message import EmailMessage
from pathlib import Path

nuovo = EmailMessage()
nuovo.set_content('In allegato il logo.')
nuovo.add_attachment(Path('logo.png').read_bytes(), maintype='image', subtype='png', filename='logo.png')
msg = message_from_bytes(nuovo.as_bytes(), policy=policy.default)
for parte in msg.iter_attachments():
    nome = Path(parte.get_filename()).name
    Path('estratto-' + nome).write_bytes(parte.get_content())
    print(nome, parte.get_content_type(), len(parte.get_content()) > 0)
```

```uscita
logo.png image/png True
```
