---
argomento: funzioni
titolo: Funzioni e condizioni
intro: Le funzioni di testo di Make, wildcard, patsubst, shell e foreach, e le direttive condizionali.
---

## Elencare i file con wildcard {#fn-wildcard}
sintassi: $(wildcard modello…)
cosa: Restituisce i file che corrispondono al modello, separati da spazi. Evita di elencare a mano i sorgenti; se nessun file corrisponde, il risultato è vuoto.
cerca: wildcard glob asterisco elenco file sorgenti cartella modello espandere
concetto: cartella.cerca-modello
livello: base
vedi: make.fn-patsubst, make.pattern-cartella-build

In una regola il `*` si espande da solo, dentro una variabile no: per questo serve `wildcard`.

```make
SRC := $(wildcard src/*.c)

mostra:
	@echo $(SRC)
```

## Cambiare le estensioni con patsubst {#fn-patsubst}
sintassi: $(patsubst schema,nuovo,testo) · $(VAR:.c=.o)
cosa: Sostituisce in ogni parola lo schema (con `%`) con il nuovo testo. `$(SRC:.c=.o)` è la forma breve per cambiare solo l’estensione.
cerca: patsubst sostituire estensione suffisso oggetti trasformare elenco da c a o
concetto: testo.sostituisci
livello: base
vedi: make.fn-wildcard, make.fn-filter

```make
SRC := main.c util.c
OBJ := $(patsubst %.c,%.o,$(SRC))
OBJ2 := $(SRC:.c=.o)

mostra:
	@echo $(OBJ) / $(OBJ2)
```

```uscita
main.o util.o / main.o util.o
```

## Usare l’output di un comando con shell {#fn-shell}
sintassi: $(shell comando)
cosa: Esegue il comando e restituisce ciò che stampa, con le righe unite da spazi. Usalo con `:=`, altrimenti il comando viene rieseguito a ogni uso della variabile.
cerca: shell comando output git describe versione data catturare esterno backtick
concetto: shell.sostituzione
livello: medio
vedi: make.var-immediata

Il comando gira anche quando lanci `make -n`. Sotto Windows senza una shell Unix i comandi come `date` non esistono.

```make
VERSIONE := $(shell git describe --tags --always)
DATA := $(shell date +%Y-%m-%d)

mostra:
	@echo $(VERSIONE) $(DATA)
```

## Ripetere per ogni elemento con foreach {#fn-foreach}
sintassi: $(foreach variabile,elenco,testo)
cosa: Per ogni parola dell’elenco valuta il testo, con la variabile al posto della parola, e unisce i risultati con spazi. Utile per cercare i file in più cartelle.
cerca: foreach ciclo ripetere cartelle multiple elenco iterare for each loop
concetto: ciclo.per-ogni
livello: medio
vedi: make.fn-wildcard

```make
CARTELLE := src lib
SORGENTI := $(foreach d,$(CARTELLE),$(wildcard $(d)/*.c))

mostra:
	@echo $(SORGENTI)
```

## Filtrare un elenco con filter {#fn-filter}
sintassi: $(filter schema…,elenco) · $(filter-out schema…,elenco)
cosa: `filter` tiene le parole che corrispondono allo schema, `filter-out` le toglie. Serve per separare, per esempio, i `.c` dagli altri file di un elenco misto.
cerca: filter filter-out filtrare escludere selezionare parole elenco schema estensione
livello: medio
vedi: make.fn-patsubst

```make
FILE := main.c util.c util.h note.txt
SOLO_C := $(filter %.c,$(FILE))
SENZA_TXT := $(filter-out %.txt,$(FILE))

mostra:
	@echo $(SOLO_C) / $(SENZA_TXT)
```

```uscita
main.c util.c / main.c util.c util.h
```

## Scegliere con ifeq e ifdef {#cond-ifeq}
sintassi: ifeq (a,b) … else … endif · ifdef NOME
cosa: Le direttive condizionali scelgono quali righe del Makefile valgono, quando make lo legge. `ifeq` confronta due valori, `ifdef` controlla che una variabile sia definita.
cerca: condizionale ifeq ifneq ifdef ifndef debug release if else endif scelta
concetto: condizione.se-altrimenti
livello: medio
vedi: make.var-da-riga

Se indenti le righe dentro `ifeq`, usa spazi: un TAB le farebbe leggere come ricetta. Provalo con `make DEBUG=1`.

```make
ifeq ($(DEBUG),1)
  CFLAGS = -g -O0
else
  CFLAGS = -O2
endif

mostra:
	@echo $(CFLAGS)
```

```uscita
-O2
```
