---
argomento: yaml
titolo: YAML
intro: Mappe, liste, stringhe, numeri, commenti e più documenti in un file YAML.
---

## Coppie chiave: valore {#mappa}
sintassi: chiave: valore
cosa: Una mappa YAML è una riga per coppia: la chiave, i due punti, uno spazio e il valore. Non servono graffe, virgole né virgolette.
cerca: mapping dizionario coppia chiave valore due punti spazio oggetto configurazione
livello: base
ex: pl:formati/formati-yaml-sintassi#1
vedi: formati.indentazione, formati.lista

Dopo i due punti ci vuole uno spazio: `nome:Anna` è un testo unico, non una coppia.

```yaml
nome: Anna
cognome: Bianchi
email: anna@example.com
```

## Annidare con l’indentazione {#indentazione}
sintassi: chiave:\n  figlia: valore
cosa: La struttura si esprime con l’indentazione: una chiave con i due punti e a capo contiene tutte le righe rientrate sotto di lei. Usa sempre gli spazi, di solito due.
cerca: indentazione annidare spazi rientro nested livelli gerarchia tab spazi
livello: base
vedi: formati.tabulazioni, formati.mappa

Le tabulazioni non sono ammesse per l’indentazione. Tutte le righe dello stesso livello devono avere lo stesso rientro.

```yaml
contatto:
  nome: Anna
  indirizzo:
    citta: Roma
    cap: "00100"
```

## Liste con il trattino {#lista}
sintassi: - elemento
cosa: Ogni elemento di una lista è una riga che inizia con un trattino e uno spazio. Le righe stanno tutte allo stesso livello di rientro.
cerca: lista sequenza array trattino elementi elenco sequence
livello: base
ex: pl:formati/formati-yaml-sintassi#2
vedi: formati.lista-di-mappe, formati.flow

```yaml
gruppi:
  - Famiglia
  - Amici
  - Lavoro
```

## Liste di mappe {#lista-di-mappe}
sintassi: - campo: valore\n  altro: valore
cosa: Un elemento di una lista può essere una mappa: il trattino apre il primo campo e gli altri campi si allineano sotto di esso. È la forma tipica di un elenco di record.
cerca: lista oggetti record elenco mappe array di oggetti rubrica contatti sequenza
livello: base
vedi: formati.lista

```yaml
contatti:
  - nome: Anna Bianchi
    telefono: 333 000 0101
  - nome: Marco Conti
    telefono: 333 000 0102
```

## Stringhe senza virgolette {#stringhe}
sintassi: chiave: testo libero
cosa: Una stringa semplice non ha bisogno di virgolette, neppure se contiene spazi. Le virgolette servono solo con caratteri speciali o quando il testo potrebbe essere letto come un altro tipo.
cerca: stringa testo senza virgolette scalare plain spazi stringhe
livello: base
vedi: formati.virgolette

Non può iniziare con simboli come `@`, `*`, `&`, `!` o `%`, né contenere i due punti seguiti da spazio, né uno spazio seguito da `#`.

```yaml
saluto: ciao a tutti
frase: Anna ha detto ciao
citta: Roma
```

## Virgolette singole e doppie {#virgolette}
sintassi: 'testo' · "testo\n"
cosa: Con le virgolette doppie valgono le sequenze di escape come `\n`. Con le singole il testo resta com’è e l’apice si scrive raddoppiato. Entrambe permettono i due punti e il cancelletto.
cerca: virgolette apici quote escape stringa doppie singole carattere speciale due punti cancelletto
livello: base
ex: pl:formati/formati-yaml-sintassi#3
vedi: formati.stringhe, formati.numeri-booleani

```yaml
doppie: "riga uno\nriga due"
singole: 'C:\dati\anna'
con-due-punti: "orario: 10:30"
apice: 'l''indirizzo'
```

## Numeri e booleani {#numeri-booleani}
sintassi: porta: 8080 · attivo: true
cosa: YAML riconosce da solo interi, decimali e `true`/`false`. Per tenere un valore come testo, per esempio un codice con zeri iniziali, mettilo tra virgolette.
cerca: numero intero decimale booleano true false tipo scalare codice zeri iniziali
livello: base
vedi: formati.norvegia, formati.versione-numero

```yaml
porta: 8080
prezzo: 19.99
attivo: true
spento: false
codice: "0012"
```

## Valori nulli e vuoti {#null}
sintassi: nota: null · nota: ~ · nota:
cosa: Il valore nullo si scrive `null`, `~` oppure lasciando vuoto il valore dopo i due punti. Una stringa vuota richiede le virgolette: `""`.
cerca: null nullo vuoto tilde stringa vuota assente none valore mancante
livello: medio
ex: pl:formati/formati-ref-schema-riferimenti#4

Una chiave senza valore è `null`, non una stringa vuota: occhio ai programmi che leggono il campo.

```yaml
nota: null
altra:
tilde: ~
vuota: ""
```

## Commenti {#commenti}
sintassi: # commento
cosa: Il cancelletto inizia un commento che arriva a fine riga, da solo o dopo un valore. Non esistono commenti su più righe: si ripete il cancelletto.
cerca: commento cancelletto hash annotazione nota riga commentare stringa url
livello: base
ex: pl:formati/formati-yaml-sintassi#6

Dentro un testo tra virgolette il cancelletto è un carattere normale.

```yaml
# configurazione del server
porta: 8080 # porta di ascolto
url: "https://example.com/pagina#sezione"
```

## Più documenti in un file {#documenti}
sintassi: --- (separatore) · ... (fine)
cosa: Una riga con tre trattini separa un documento YAML dal successivo, così un solo file ne contiene più. Si usa per esempio nei manifest di Kubernetes.
cerca: documenti separatore tre trattini multi document stream kubernetes manifest file unico
livello: avanzato
vedi: formati.yaml-python-leggi

Per leggerli tutti in Python si usa `yaml.safe_load_all`.

```yaml
---
nome: Anna
---
nome: Marco
```

## Liste e mappe su una riga {#flow}
sintassi: [a, b, c] · { chiave: valore }
cosa: Con le parentesi quadre e le graffe una lista o una mappa stanno su una sola riga, come in JSON. È utile per elenchi brevi; ogni JSON valido è anche YAML valido.
cerca: flow style inline in linea parentesi graffe quadre compatto json lista breve
livello: medio
vedi: formati.lista, formati.mappa

```yaml
gruppi: [Famiglia, Amici]
indirizzo: { citta: Roma, cap: "00100" }
```

## Leggere un file YAML in Python {#yaml-python-leggi}
sintassi: yaml.safe_load(testo)
cosa: Con PyYAML, `yaml.safe_load` trasforma un testo YAML in `dict`, `list` e valori Python. Usa sempre `safe_load`, mai `yaml.load` su testi che non hai scritto tu.
cerca: python pyyaml yaml safe_load leggere dict parse file configurazione safe_load_all
concetto: formato.yaml-leggi
livello: base
prova: esegui
ex: pl:formati/formati-leggere-validare#3

PyYAML non è nella libreria standard: va installato con `pip install pyyaml`. `safe_load` non esegue codice, ma un file enorme o pieno di alias può comunque consumare molta memoria.

```python
import yaml

testo = """
nome: Anna
gruppi: [Famiglia, Amici]
attivo: true
"""
dati = yaml.safe_load(testo)
print(dati['nome'], dati['gruppi'], dati['attivo'])
```

```uscita
Anna ['Famiglia', 'Amici'] True
```
