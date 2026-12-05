---
argomento: regole
titolo: Regole e Makefile
intro: Come è fatta una regola, come make decide che cosa ricostruire e le trappole delle ricette.
---

## Un Makefile minimo {#makefile-minimo}
sintassi: bersaglio: prerequisiti (poi, a capo e con TAB, la ricetta)
cosa: Un Makefile è un elenco di regole. Ogni regola ha un bersaglio, i file da cui dipende e la ricetta, cioè i comandi che lo producono. Make li esegue solo se serve.
cerca: makefile regola target ricetta recipe prerequisiti dipendenze gcc compilare
concetto: build.configurazione
livello: base
vedi: make.regola-dipendenze, make.ricetta-tab

Il file si chiama `Makefile` e sta nella cartella del progetto. Lanciando `make` due volte di fila, la seconda non fa niente: `main.c` non è cambiato.

```make
programma: main.c
	gcc -o programma main.c
```

## Compilare in due passi con più file {#regola-dipendenze}
sintassi: bersaglio: prerequisito1 prerequisito2
cosa: Un bersaglio può dipendere da altri bersagli. Make li costruisce per primi e rifà solo ciò che è più vecchio dei suoi sorgenti: se cambi `util.c`, ricompila `util.o` e `programma`, non `main.o`.
cerca: dipendenze oggetti incrementale ricompilare timestamp data modifica linking
livello: base
vedi: make.makefile-minimo, make.pattern-regola

```make
programma: main.o util.o
	gcc -o programma main.o util.o

main.o: main.c
	gcc -c main.c

util.o: util.c
	gcc -c util.c
```

## La ricetta comincia con un TAB {#ricetta-tab}
sintassi: <TAB>comando · .RECIPEPREFIX = >
cosa: Le righe della ricetta devono cominciare con un carattere di tabulazione. Con gli spazi make si ferma con l’errore «missing separator».
cerca: tab spazi missing separator errore tabulazione indentazione recipeprefix
livello: base
vedi: make.makefile-minimo

Se l’editor trasforma i TAB in spazi, `make` dice «*** missing separator. Stop.». In alternativa a TAB puoi scegliere un altro carattere con `.RECIPEPREFIX = >`.

```make
saluto:
	@echo Ciao dal Makefile
```

## Il bersaglio predefinito {#bersaglio-predefinito}
sintassi: .DEFAULT_GOAL := bersaglio
cosa: Lanciato senza argomenti, make costruisce il primo bersaglio del file. Con `.DEFAULT_GOAL` ne scegli un altro senza spostare le regole.
cerca: default goal primo bersaglio make senza argomenti ordine regole all
livello: base
vedi: make.phony-all, make.make-bersaglio

```make
.DEFAULT_GOAL := tutto

utile:
	@echo costruisco utile

tutto: utile
	@echo costruisco tutto
```

## Costruire un bersaglio preciso {#make-bersaglio}
sintassi: make [bersaglio…] [-f file] [-C cartella]
cosa: `make nome` costruisce solo quel bersaglio e ciò da cui dipende. `-f` usa un file diverso da `Makefile`, `-C` entra prima in un’altra cartella.
cerca: lanciare make comando riga di comando bersaglio specifico cartella altro file
concetto: build.compila
livello: base
vedi: make.bersaglio-predefinito, make.ninja-directory

```bash
make
make clean
make -f altro.mk programma
make -C sottoprogetto
```

## Nascondere i comandi e ignorare gli errori {#ricetta-silenzio}
sintassi: @comando · -comando
cosa: Make stampa ogni comando prima di eseguirlo: con `@` davanti lo nasconde. Con `-` davanti, un errore di quel comando non ferma make.
cerca: echo silenzioso quiet ignorare errore comando prefisso chiocciola trattino
livello: medio
vedi: make.phony-clean

Con `make -s` tutti i comandi restano nascosti. Per ignorare tutti gli errori c’è `-i`; `-k` invece continua con gli altri bersagli.

```make
pulisci:
	@echo Pulizia in corso
	-rm file-che-non-esiste
	@echo Fatto
```

## Ogni riga di ricetta è una shell diversa {#ricetta-shell-separata}
sintassi: cd cartella && comando · .ONESHELL:
cosa: Make lancia ogni riga della ricetta in una shell nuova, quindi un `cd` non vale per la riga dopo. Unisci i comandi con `&&` e `\`, oppure attiva `.ONESHELL:`.
cerca: cd directory riga shell separata backslash continuazione oneshell variabile non persiste
livello: medio
vedi: make.var-dollaro-shell

Lo stesso vale per le variabili della shell: una riga non vede quelle impostate dalla precedente.

```make
costruisci:
	cd sorgenti && \
	gcc -c main.c
```

## Ricompilare quando cambia un header {#dipendenze-header}
sintassi: gcc -MMD -MP · -include $(DEP)
cosa: Con `-MMD -MP` il compilatore scrive per ogni `.o` un file `.d` con gli header usati; `-include` li legge. Così make ricompila se cambia un `.h`, senza elencarlo a mano.
cerca: header dipendenze automatiche mmd depfile h ricompilare file d gcc -MP
livello: avanzato
vedi: make.pattern-regola, make.ninja-variabili

Il `-` davanti a `include` evita l’errore alla prima esecuzione, quando i file `.d` non esistono ancora.

```make
SRC := main.c util.c
OBJ := $(SRC:.c=.o)
DEP := $(OBJ:.o=.d)

programma: $(OBJ)
	gcc -o $@ $^

%.o: %.c
	gcc -MMD -MP -c $< -o $@

-include $(DEP)
```

## Includere un altro Makefile {#include-file}
sintassi: include file · -include file
cosa: `include` inserisce un altro file di regole o variabili come se fosse scritto in quel punto. Con `-include` un file mancante non è un errore.
cerca: includere importare file mk config condiviso suddividere makefile modulare
livello: medio
vedi: make.dipendenze-header

```make
include config.mk
-include locale.mk

mostra:
	@echo Compilatore: $(CC)
```
