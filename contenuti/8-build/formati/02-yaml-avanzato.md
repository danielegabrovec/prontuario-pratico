---
argomento: yaml-avanzato
titolo: YAML avanzato
intro: Testo su più righe, ancore, merge e le trappole che fanno sbagliare i file YAML.
---

## Testo su più righe con | {#blocco-letterale}
sintassi: chiave: |\n  riga uno\n  riga due
cosa: La barra verticale apre un blocco letterale: le righe rientrate sotto di essa mantengono i loro a capo. Si usa per script, certificati e messaggi su più righe.
cerca: multilinea blocco letterale pipe literal script testo lungo a capo conservati
livello: medio
ex: pl:formati/formati-yaml-sintassi#4
vedi: formati.blocco-piegato, formati.blocco-chomping

Il valore termina con un a capo. L’indentazione delle righe fissa quella del blocco.

```yaml
messaggio: |
  Prima riga
  Seconda riga
```

## Testo piegato con > {#blocco-piegato}
sintassi: chiave: >\n  riga uno\n  riga due
cosa: Il segno maggiore apre un blocco piegato: gli a capo normali diventano spazi, quindi più righe formano una sola frase. Una riga vuota crea un a capo vero.
cerca: piegato folded maggiore testo lungo descrizione frase righe unite spazi
livello: medio
ex: pl:formati/formati-yaml-sintassi#5
vedi: formati.blocco-letterale

Non usarlo per codice, dove gli a capo contano: lì serve `|`.

```yaml
descrizione: >
  Una frase
  su due righe
```

## Controllare l’a capo finale con - e + {#blocco-chomping}
sintassi: | · |- · |+ · >-
cosa: Dopo `|` o `>` un segno cambia la gestione degli a capo finali: `-` li toglie tutti, `+` li conserva tutti, senza segno ne resta uno. Si chiama chomping.
cerca: chomping strip keep a capo finale newline blocco meno più trailing literal
livello: avanzato
ex: pl:formati/formati-ref-schema-riferimenti#6

Con `|-` il valore termina con «Seconda riga», senza a capo.

```yaml
senza-ultimo-a-capo: |-
  Prima riga
  Seconda riga
con-tutti-gli-a-capo: |+
  Riga

altro: valore
```

## Riusare un blocco con ancora e alias {#ancora-alias}
sintassi: &nome · *nome
cosa: `&nome` dà un nome a un nodo e `*nome` lo richiama più avanti nel documento. Così non ripeti lo stesso blocco di valori.
cerca: ancora alias anchor reference riuso duplicazione ripetere blocco riferimento
livello: avanzato
ex: pl:formati/formati-ref-schema-riferimenti#5
vedi: formati.merge

L’alias non è un’interpolazione di testo: richiama l’intero nodo. L’ancora deve comparire prima dell’alias.

```yaml
base: &server
  host: example.com
  porta: 8080
copia: *server
```

## Unire mappe con << {#merge}
sintassi: <<: *ancora
cosa: La chiave `<<` copia nella mappa corrente i campi di un’ancora. I campi scritti direttamente nella mappa prevalgono su quelli copiati. Molti parser la usano, per esempio Docker Compose e PyYAML.
cerca: merge key duplicare ereditare mappe ancora alias compose override anchors
livello: avanzato
vedi: formati.ancora-alias

La merge key è di YAML 1.1: nello standard 1.2 non è obbligatoria e alcuni parser la ignorano.

```yaml
base: &comune
  porta: 8080
  debug: false
sviluppo:
  <<: *comune
  debug: true
```

## Il problema della Norvegia: no diventa false {#norvegia}
sintassi: paese: "no"
cosa: In YAML 1.1 le parole `yes`, `no`, `on` e `off` diventano booleani. Un elenco di sigle di paese con `no` per la Norvegia perde il valore. Per tenere il testo, mettilo tra virgolette.
cerca: norvegia no false booleano yes on off yaml pyyaml sigla paese
livello: medio
prova: esegui
ex: pl:formati/formati-yaml-sintassi#3
vedi: formati.numeri-booleani

YAML 1.2 riconosce solo `true` e `false`, ma PyYAML e molti altri strumenti seguono ancora la versione 1.1.

```python
import yaml

print(yaml.safe_load('paese: no'))
print(yaml.safe_load('paese: "no"'))
print(yaml.safe_load('[si, no, on, off]'))
```

```uscita
{'paese': False}
{'paese': 'no'}
['si', False, True, False]
```

## Le tabulazioni sono vietate {#tabulazioni}
sintassi: indentare solo con spazi
cosa: In YAML l’indentazione è fatta di spazi. Un carattere di tabulazione all’inizio di una riga rientrata rende il file non valido.
cerca: tab tabulazione indentazione errore spazi editor not allowed yaml non valido
livello: base
atteso: errore
vedi: formati.indentazione

Qui l’esempio è sbagliato apposta: la seconda riga inizia con una tabulazione. Imposta l’editor perché inserisca spazi nei file YAML.

```yaml
contatto:
	nome: Anna
```

## Versioni come numeri {#versione-numero}
sintassi: versione: "3.10"
cosa: Un valore come `3.10` è un numero decimale e diventa `3.1`: lo zero finale sparisce. Una versione con tre numeri, come `3.10.1`, resta testo. Metti tra virgolette quelle con due numeri.
cerca: versione numero 3.10 decimale zero finale python version stringa float github actions
livello: medio
prova: esegui
vedi: formati.numeri-booleani

È un errore frequente nei file di GitHub Actions con la versione di Python.

```python
import yaml

print(yaml.safe_load('python: 3.10'))
print(yaml.safe_load('python: "3.10"'))
print(yaml.safe_load('immagine: 3.10.1'))
```

```uscita
{'python': 3.1}
{'python': '3.10'}
{'immagine': '3.10.1'}
```
