---
argomento: html-python
titolo: Analizzare HTML con BeautifulSoup
intro: Aprire una pagina HTML salvata, trovare gli elementi con i selettori CSS, leggere testo e attributi, ricavare le tabelle e modificare la pagina con BeautifulSoup. Sulla pagina `pagina.html` della rubrica.
---

## Aprire una pagina HTML con BeautifulSoup {#py-bs4-apri}
sintassi: BeautifulSoup(testo, 'lxml') · pagina.title.string · pagina.find('meta', attrs={…})
cosa: `BeautifulSoup` costruisce l’albero della pagina da un testo HTML. Il secondo argomento è il parser: `'lxml'` è veloce e tollerante, `'html.parser'` è incluso in Python e non serve installare altro.
cerca: BeautifulSoup bs4 aprire leggere html parser lxml html.parser title meta scraping parsing
concetto: formato.html-analizza
livello: base
vedi: md.js-cheerio-apri, md.java-jsoup-seleziona

Se il file arriva dalla rete usa `requests` o `urllib` per scaricarlo, poi passa il testo.

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
print(pagina.title.string, pagina.html['lang'])
print(pagina.find('meta', attrs={'name': 'description'})['content'])
```

```uscita
Rubrica di prova it
Pagina HTML di prova con la rubrica
```

## Cercare con un selettore CSS in BeautifulSoup {#py-bs4-seleziona}
sintassi: pagina.select('selettore') · pagina.select_one('selettore')
cosa: `select` restituisce la lista di tutti gli elementi che corrispondono a un selettore CSS; `select_one` solo il primo (o `None`). Sono i metodi più comodi: classi, id, attributi e discendenti.
cerca: select select_one selettore css querySelector scraping elementi classe id discendente attributo bs4
concetto: formato.html-seleziona
livello: base
vedi: md.js-cheerio-seleziona, md.cs-anglesharp-seleziona, md.go-goquery-seleziona

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
righe = pagina.select('#contatti tbody tr')
print(len(righe), righe[0]['data-id'])
print([li.get_text() for li in pagina.select('#gruppi li')])
```

```uscita
8 1
['Famiglia', 'Amici', 'Lavoro']
```

## Cercare per nome, classe o testo con find {#py-bs4-find}
sintassi: pagina.find(nome, class_=…, string=…) · pagina.find_all(nome, href=True)
cosa: `find` restituisce il primo elemento che soddisfa le condizioni, `find_all` la lista. Si filtra per tag, classe (`class_`, con il trattino basso), attributo o testo esatto (`string`).
cerca: find find_all class_ string href=True cercare testo attributo bs4 re.compile
livello: base
vedi: md.py-bs4-seleziona

`string=` vuole il testo identico: per una parte di testo passa `re.compile('Mar')`.

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
marco = pagina.find('td', string='Marco')
attivo = pagina.find('a', class_='attivo')
print(marco.find_next_sibling('td').text, attivo['href'], len(pagina.find_all('a', href=True)))
```

```uscita
Conti /gruppi 10
```

## Leggere il testo di un elemento in BeautifulSoup {#py-bs4-testo}
sintassi: elemento.get_text(separatore, strip=True) · elemento.string
cosa: `get_text` unisce il testo dell’elemento e dei suoi figli; con `strip=True` toglie spazi e a capo di troppo, con un separatore evita parole incollate. `string` dà il testo solo se c’è un unico nodo.
cerca: get_text strip separator string text testo contenuto elemento pulire spazi bs4 estrarre
concetto: formato.html-testo
livello: base
vedi: md.js-cheerio-testo, md.java-jsoup-testo

`string` vale `None` quando l’elemento contiene più nodi: in dubbio usa `get_text`.

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
intro = pagina.select_one('p.intro')
print(intro.get_text(), '|', intro.strong.string, '|', intro.string)
print(pagina.select_one('tr[data-id="1"]').get_text(' ', strip=True))
```

```uscita
Elenco dei contatti con telefono ed email. | contatti | None
Anna Bianchi 333 000 0101 anna@example.com Roma
```

## Leggere attributi e collegamenti in BeautifulSoup {#py-bs4-attributi}
sintassi: elemento['attributo'] · elemento.get('attributo') · elemento.attrs
cosa: Gli attributi si leggono come un dizionario. `get` restituisce `None` se manca, la parentesi quadra dà errore. Gli attributi con più valori (`class`, `rel`) tornano come liste.
cerca: attrs get href class rel attributo collegamenti link estrarre leggere bs4 multivalore
concetto: formato.html-attributo
livello: base
vedi: md.js-cheerio-attributi, md.java-jsoup-attributi, md.py-bs4-link

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
for a in pagina.select('nav a'):
    print(a.get_text(), a['href'], a.get('class'), a.get('rel'))
print(pagina.select_one('img').attrs)
```

```uscita
Contatti /contatti None None
Gruppi /gruppi ['attivo'] None
Aiuto https://example.com/aiuto None ['noopener']
{'src': 'logo.png', 'alt': 'Logo della rubrica', 'width': '64', 'height': '64'}
```

## Estrarre una tabella HTML con BeautifulSoup {#py-bs4-tabella}
sintassi: [dict(zip(colonne, celle)) for riga in tabella.select('tbody tr')]
cosa: Si leggono le intestazioni dai `th`, poi per ogni riga le celle `td`, e si uniscono con `zip` in un dizionario per riga. Il risultato è una lista pronta per JSON o CSV.
cerca: tabella html dati lista dizionari th td righe celle zip scraping estrarre
concetto: formato.html-tabella
livello: medio
vedi: md.js-cheerio-tabella, md.go-goquery-tabella, pandas.html-leggi

Per ottenere subito un `DataFrame` esiste `pandas.read_html`, descritto nel catalogo pandas.

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
tabella = pagina.select_one('#contatti')
colonne = [th.get_text() for th in tabella.select('thead th')]
contatti = [dict(zip(colonne, [td.get_text() for td in riga.select('td')])) for riga in tabella.select('tbody tr')]
print(len(contatti), contatti[0])
```

```uscita
8 {'Nome': 'Anna', 'Cognome': 'Bianchi', 'Telefono': '333 000 0101', 'Email': 'anna@example.com', 'Città': 'Roma'}
```

## Modificare e salvare una pagina in BeautifulSoup {#py-bs4-modifica}
sintassi: elemento.string = … · elemento['attributo'] = … · pagina.new_tag(…) · elemento.decompose() · str(pagina)
cosa: Si assegnano testo (`string`) e attributi, si aggiungono nodi con `new_tag` e `append`, si tolgono con `decompose`. `str(pagina)` dà l’HTML da scrivere in un file; `prettify()` lo indenta.
cerca: modificare html bs4 new_tag append decompose prettify salvare scrivere string
concetto: formato.html-modifica
livello: medio
vedi: md.js-cheerio-modifica, md.cs-anglesharp-modifica

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
pagina.h1.string = 'Contatti'
pagina.nav.decompose()
nota = pagina.new_tag('p', attrs={'class': 'nota'})
nota.string = 'Aggiornato'
pagina.footer.append(nota)
Path('nuova.html').write_text(str(pagina), encoding='utf-8')
print(pagina.h1, pagina.footer)
```

```uscita
<h1 id="titolo">Contatti</h1> <footer><p>Aggiornata il 15 gennaio 2027</p><p class="nota">Aggiornato</p></footer>
```

## Elencare tutti i link di una pagina {#py-bs4-link}
sintassi: pagina.find_all('a', href=True) · urljoin(base, a['href'])
cosa: `find_all('a', href=True)` prende solo i tag `a` che hanno un `href`. Con `urljoin` e l’indirizzo della pagina i collegamenti relativi (`/contatti`) diventano assoluti.
cerca: estrarre link collegamenti pagina web href urljoin assoluti relativi scraping bs4 mailto
livello: base
vedi: md.py-bs4-attributi, md.js-cheerio-link

I `mailto:` e le ancore (`#parte`) sono collegamenti come gli altri: filtrali con `startswith` se non li vuoi.

```python
from pathlib import Path
from urllib.parse import urljoin

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
link = [urljoin('https://example.com/rubrica/', a['href']) for a in pagina.find_all('a', href=True)]
print(len(link))
print([indirizzo for indirizzo in link if indirizzo.startswith('https')])
```

```uscita
10
['https://example.com/contatti', 'https://example.com/gruppi', 'https://example.com/aiuto']
```

## Ricavare il testo leggibile di una pagina {#py-bs4-testo-pagina}
sintassi: elemento(['script', 'style']) → decompose() · corpo.get_text(' ', strip=True)
cosa: Prima si eliminano i tag che non sono testo per il lettore (`script`, `style`, `nav`), poi `get_text` unisce quello che resta. Chiamare un elemento con una lista di nomi equivale a `find_all`.
cerca: estrarre testo html pagina web togliere script style pulire get_text decompose scraping
livello: medio
vedi: md.py-bs4-testo, md.java-jsoup-testo

Il testo delle celle di una tabella esce in sequenza, senza struttura: per le tabelle usa la voce dedicata.

```python
from pathlib import Path

from bs4 import BeautifulSoup

pagina = BeautifulSoup(Path('pagina.html').read_text(encoding='utf-8'), 'lxml')
corpo = pagina.body
for tag in corpo(['script', 'style', 'nav']):
    tag.decompose()
print(corpo.get_text(' ', strip=True)[:59])
```

```uscita
Rubrica di prova Elenco dei contatti con telefono ed email.
```
