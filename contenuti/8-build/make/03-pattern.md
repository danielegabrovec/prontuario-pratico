---
argomento: pattern
titolo: Regole a schema e implicite
intro: Una regola per tutti i file di un tipo, le regole che make conosce già, le cartelle di build e i file intermedi.
---

## Una regola per tutti i file di un tipo {#pattern-regola}
sintassi: %.o: %.c
cosa: Il `%` sta per «qualsiasi nome». Una sola regola descrive come ottenere ogni `.o` dal `.c` con lo stesso nome; `$<` è il sorgente e `$@` il risultato.
cerca: pattern rule schema percento regola generica oggetti estensione wildcard
livello: base
vedi: make.var-automatiche, make.regole-implicite

```make
CC = gcc
CFLAGS = -Wall

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@
```

## Le regole implicite già pronte {#regole-implicite}
sintassi: make nome · CC · CFLAGS · LDFLAGS · LDLIBS
cosa: Make sa già compilare `nome.c` in un programma `nome`: tu imposti soltanto `CC`, `CFLAGS`, `LDFLAGS` e `LDLIBS`. Con `make -r` le regole predefinite sono disattivate.
cerca: implicite predefinite builtin make senza makefile compilare c cc flags ldlibs
livello: medio
vedi: make.pattern-regola

Con queste due righe, `make main` compila `main.c` senza altre regole. `make -p` stampa tutte le regole e le variabili note.

```make
CFLAGS = -Wall -O2
LDLIBS = -lm
```

## Regola a schema solo per alcuni file {#pattern-statico}
sintassi: $(OBJ): %.o: %.c
cosa: Una regola a schema statico vale solo per i bersagli elencati. Evita che `%.o: %.c` si applichi a oggetti non previsti.
cerca: static pattern rule elenco oggetti limitare schema bersagli tre parti
livello: avanzato
vedi: make.pattern-regola

```make
SRC := main.c util.c
OBJ := $(SRC:.c=.o)

$(OBJ): %.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@
```

## Mettere gli oggetti in una cartella build {#pattern-cartella-build}
sintassi: build/%.o: src/%.c | build
cosa: Con `build/%.o: src/%.c` i risultati finiscono in un’altra cartella. Il `|` introduce un prerequisito «solo ordine»: la cartella va creata prima, ma una sua modifica non ricompila niente.
cerca: cartella build output out directory order-only sorgenti separati mkdir oggetti
livello: medio
vedi: make.fn-wildcard, make.fn-patsubst

```make
SRC := $(wildcard src/*.c)
OBJ := $(patsubst src/%.c,build/%.o,$(SRC))

build/%.o: src/%.c | build
	$(CC) $(CFLAGS) -c $< -o $@

build:
	mkdir -p build
```

## Cercare i file in altre cartelle con vpath {#vpath-cerca}
sintassi: vpath schema cartelle · VPATH = cartelle
cosa: `vpath %.c src` dice a make di cercare in `src` i prerequisiti `.c` che non trova nella cartella corrente: le regole restano senza percorsi. `VPATH` vale per ogni tipo di file.
cerca: vpath VPATH percorso ricerca cartelle sorgenti include directory search path
livello: avanzato
vedi: make.pattern-cartella-build

Con `vpath`, `$<` contiene già il percorso trovato (`src/main.c`).

```make
vpath %.c src
vpath %.h include

main.o: main.c util.h
	$(CC) -Iinclude -c $< -o $@
```

## File intermedi: .SECONDARY e .PRECIOUS {#file-intermedi}
sintassi: .SECONDARY: · .PRECIOUS: schema
cosa: Make cancella i file intermedi creati da una catena di regole. `.SECONDARY:` senza elenco li conserva tutti; `.PRECIOUS: %.o` conserva solo quelli indicati.
cerca: intermedi cancellati rm removing intermediate files catena regole conservare precious secondary
livello: avanzato
vedi: make.pattern-regola

```make
.SECONDARY:

%.s: %.c
	$(CC) -S $< -o $@

%.o: %.s
	$(CC) -c $< -o $@
```
