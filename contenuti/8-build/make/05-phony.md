---
argomento: phony
titolo: Bersagli phony e uso da riga di comando
intro: I bersagli che non sono file (clean, all, help), e le opzioni di make per costruire in parallelo o solo provare.
---

## Dichiarare i bersagli che non sono file {#phony-dichiara}
sintassi: .PHONY: bersagli
cosa: Un bersaglio `.PHONY` non corrisponde a un file: la sua ricetta gira sempre. Senza, un file chiamato `test` nella cartella farebbe credere a make di essere già a posto.
cerca: phony falso bersaglio non file test sempre eseguire conflitto nome
concetto: build.script
livello: base
vedi: make.phony-clean, make.phony-all

Il sintomo tipico è il messaggio «`test` is up to date» quando esiste una cartella o un file con quel nome.

```make
.PHONY: test

test:
	./esegui-test.sh
```

## Il bersaglio clean {#phony-clean}
sintassi: clean: · $(RM) file
cosa: Per convenzione `make clean` elimina i file generati dalla compilazione. `$(RM)` vale `rm -f`: non dà errore se un file non c’è.
cerca: clean pulire eliminare oggetti file generati rm rimuovere ricominciare da zero
concetto: build.pulisci
livello: base
vedi: make.phony-dichiara, make.make-prova

Controlla l’elenco prima di lanciarlo: un `*` in più può cancellare ben oltre i file generati.

```make
.PHONY: clean

clean:
	$(RM) programma *.o *.d
```

## Il bersaglio all {#phony-all}
sintassi: all: bersagli
cosa: Per convenzione `all` è il primo bersaglio e costruisce tutto: `make` senza argomenti lo esegue. Dipende dai programmi finali e di solito non ha ricetta.
cerca: all tutto primo bersaglio costruire tutti programmi predefinito build completa
livello: base
vedi: make.bersaglio-predefinito, make.phony-dichiara

```make
.PHONY: all
all: programma strumento

programma: main.o
	$(CC) -o $@ $^

strumento: aiuto.o
	$(CC) -o $@ $^
```

## Il bersaglio help {#phony-help}
sintassi: help: · bersaglio: ## descrizione
cosa: Un bersaglio `help` stampa l’elenco dei bersagli leggendo i commenti `##` scritti accanto a ciascuno: la guida resta sempre allineata al Makefile.
cerca: help aiuto elenco bersagli documentazione commenti grep self documenting makefile list
livello: medio
vedi: make.phony-dichiara

`$(MAKEFILE_LIST)` contiene i nomi dei Makefile letti, così funziona anche con gli `include`. Serve una shell con `grep` e `sed`.

```make
.PHONY: help build

help: ## Mostra questo aiuto
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | sed 's/:.*## /\t/'

build: ## Compila il progetto
	@echo compilo
```

## Costruire in parallelo con -j {#make-parallelo}
sintassi: make -j[N]
cosa: `-j4` esegue fino a 4 ricette insieme; `-j` da solo non pone limiti. Make rispetta le dipendenze, quindi il risultato non cambia. `-O` tiene unito l’output di ogni ricetta.
cerca: parallelo jobs core thread veloce nproc più ricette contemporanee velocizzare compilazione
livello: base
vedi: make.make-prova, make.ninja-strumenti

Con `-j` senza numero un progetto grande può lanciare centinaia di compilatori insieme: meglio `-j"$(nproc)"`. Se un file va compilato prima di tutti gli altri, dichiaralo come prerequisito.

```bash
make -j4
make -j"$(nproc)" -O
```

## Vedere che cosa farebbe make con -n {#make-prova}
sintassi: make -n [bersaglio]
cosa: `-n` stampa i comandi che eseguirebbe senza eseguirli: è la prova da fare prima di un `clean` o di un `install`. `-B` ricostruisce tutto; `-p` mostra regole e variabili.
cerca: dry run prova simulazione anteprima senza eseguire just print -n comandi make
livello: base
vedi: make.phony-clean, make.make-parallelo

Le righe con `$(MAKE)` vengono eseguite anche con `-n`, perché i sottoprogetti possano mostrare la loro anteprima.

```bash
make -n
make -n clean
make -B
```
