---
argomento: variabili
titolo: Variabili
intro: Definire e usare le variabili di un Makefile, le differenze tra gli operatori di assegnazione e le variabili automatiche delle ricette.
---

## Definire e usare una variabile {#var-definisci}
sintassi: NOME = valore · $(NOME)
cosa: Si assegna con `=` e si legge con `$(NOME)` o `${NOME}`. Per convenzione i nomi sono in maiuscolo; una variabile serve a scrivere una volta sola compilatore e opzioni.
cerca: variabile assegnare valore dollaro parentesi cc cflags opzioni compilatore macro
concetto: variabile.dichiara
livello: base
vedi: make.var-immediata, make.var-aggiungi

Se la variabile ha un nome lungo servono le parentesi: `$CFLAGS` verrebbe letto come `$C` seguito da `FLAGS`.

```make
CC = gcc
CFLAGS = -Wall -O2

programma: main.c
	$(CC) $(CFLAGS) -o programma main.c
```

## Assegnare subito con := {#var-immediata}
sintassi: A = valore · A := valore
cosa: Con `=` il valore viene calcolato ogni volta che la variabile è usata; con `:=` una sola volta, al momento dell’assegnazione. La differenza si vede quando dipende da altre variabili.
cerca: assegnazione immediata ritardata ricorsiva semplice lazy espansione due punti uguale
livello: medio
vedi: make.var-definisci, make.fn-shell

Con `:=` anche `$(shell …)` gira una volta sola. `::=` fa lo stesso ed è definito da POSIX.

```make
RITARDO = $(NOME)
ORA := $(NOME)
NOME = Anna

mostra:
	@echo RITARDO=$(RITARDO) ORA=$(ORA)
```

```uscita
RITARDO=Anna ORA=
```

## Dare un valore solo se manca {#var-predefinita}
sintassi: NOME ?= valore
cosa: `?=` assegna solo se la variabile non è ancora definita, perciò l’ambiente o la riga di comando possono sostituirla: `make PREFISSO=/opt`.
cerca: valore predefinito default condizionale ambiente definita opzionale sovrascrivibile
concetto: variabile.valore-riserva
livello: base
vedi: make.var-da-riga

`CC` è già definita da make (vale `cc`), quindi `CC ?= gcc` non cambia niente: per `CC` scrivi `CC = gcc`.

```make
PREFISSO ?= /usr/local

mostra:
	@echo Installo in $(PREFISSO)
```

## Aggiungere a una variabile {#var-aggiungi}
sintassi: NOME += valore
cosa: `+=` accoda il valore, separato da uno spazio, a quello che c’è già. Comodo per costruire le opzioni un po’ alla volta, anche in punti diversi del file.
cerca: aggiungere accodare append opzioni cflags concatenare variabile piu uguale
livello: base
vedi: make.var-definisci

```make
CFLAGS = -Wall
CFLAGS += -Wextra
CFLAGS += -O2

mostra:
	@echo $(CFLAGS)
```

```uscita
-Wall -Wextra -O2
```

## Passare una variabile dalla riga di comando {#var-da-riga}
sintassi: make NOME=valore · override NOME = valore
cosa: Un valore dato a `make` vince su quello scritto nel Makefile. Per impedirlo, o per forzare un `+=`, scrivi `override` davanti all’assegnazione dentro il Makefile.
cerca: riga di comando override sovrascrivere debug cflags parametro argomento variabile ambiente
livello: medio
vedi: make.var-predefinita

Le variabili d’ambiente valgono come `?=`: il Makefile le sostituisce, a meno che tu non lanci `make -e`.

```bash
make CFLAGS="-O3 -g"
make DEBUG=1
```

## Variabili automatiche $@, $< e $^ {#var-automatiche}
sintassi: $@ · $< · $^ · $?
cosa: Dentro una ricetta `$@` è il bersaglio, `$<` il primo prerequisito, `$^` tutti i prerequisiti, `$?` quelli più recenti del bersaglio. Evitano di ripetere i nomi.
cerca: automatiche dollaro chiocciola minore accento circonflesso bersaglio prerequisito target automatic
livello: base
vedi: make.pattern-regola

`$^` toglie i doppioni, `$+` li conserva (utile per l’ordine delle librerie).

```make
%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@

programma: main.o util.o
	$(CC) -o $@ $^
```

## Usare il dollaro della shell {#var-dollaro-shell}
sintassi: $$variabile · $$(comando)
cosa: Per make il `$` introduce una sua variabile. Per passare un `$` alla shell raddoppialo: `$$HOME`, `$$f`, `$$(date)`.
cerca: dollaro doppio shell escape variabile ciclo for bash dollaro raddoppiato
livello: medio
vedi: make.ricetta-shell-separata

Senza il raddoppio make sostituisce `$f` con niente e la shell riceve un comando rotto.

```make
elenca:
	@for f in *.c; do echo "File: $$f"; done
```
