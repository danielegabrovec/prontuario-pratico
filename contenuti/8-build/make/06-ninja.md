---
argomento: ninja
titolo: Ninja
intro: Il file build.ninja con rule e build, come si lancia ninja e come CMake lo genera al posto tuo.
---

## Scrivere rule e build in build.ninja {#ninja-rule-build}
sintassi: rule nome · command = … · build uscita: regola ingressi
cosa: Una `rule` dà un nome a un comando, con `$in` e `$out` al posto dei file. Ogni `build` dice quale uscita si ottiene da quali ingressi con quella regola.
cerca: ninja build.ninja rule build command in out description regola bersaglio gcc
livello: base
vedi: make.ninja-variabili, make.ninja-strumenti

Le righe dentro `rule` sono indentate con spazi, non con TAB. `description` è il testo che Ninja mostra al posto del comando.

```text
rule compila
  command = gcc -c $in -o $out
  description = Compilo $in

rule collega
  command = gcc -o $out $in

build main.o: compila main.c
build programma: collega main.o
```

## Costruire una cartella con ninja -C {#ninja-directory}
sintassi: ninja [-C cartella] [bersaglio…]
cosa: Ninja cerca `build.ninja` nella cartella corrente: `-C` entra prima in un’altra cartella, di solito `build`. Senza bersagli costruisce quelli indicati con `default`.
cerca: ninja comando cartella build directory costruire lanciare bersaglio specifico
concetto: build.compila
livello: base
vedi: make.make-bersaglio, make.ninja-cmake

```bash
ninja
ninja -C build
ninja -C build programma
```

## Far generare build.ninja a CMake {#ninja-cmake}
sintassi: cmake -S . -B build -G Ninja
cosa: Per un progetto vero non scrivi `build.ninja` a mano: CMake lo genera con `-G Ninja`. Poi costruisci con `cmake --build build` oppure `ninja -C build`.
cerca: cmake generatore generator ninja multi config configurare progetto build.ninja cmakelists
livello: base
vedi: make.ninja-directory, cmake.generatore-ninja

Il generatore si sceglie alla prima configurazione della cartella `build`: per cambiarlo cancella la cartella o usa un’altra.

```bash
cmake -S . -B build -G Ninja
cmake --build build
ninja -C build
```

## Variabili, $in, $out e depfile {#ninja-variabili}
sintassi: nome = valore · $nome · depfile = … · deps = gcc
cosa: Le variabili in cima al file si usano con `$nome`. `depfile` e `deps = gcc` fanno leggere a Ninja gli header usati da ogni compilazione, così li ricompila quando cambiano.
cerca: variabili depfile deps header dipendenze automatiche mf mmd cflags build.ninja
livello: medio
vedi: make.dipendenze-header, make.ninja-rule-build

Ninja non ha caratteri jolly né funzioni: l’elenco dei file lo scrive chi genera il file, per esempio CMake o uno script.

```text
cc = gcc
cflags = -Wall -O2

rule compila
  command = $cc $cflags -MMD -MF $out.d -c $in -o $out
  depfile = $out.d
  deps = gcc

rule collega
  command = $cc -o $out $in

build main.o: compila main.c
build util.o: compila util.c
build programma: collega main.o util.o
```

## Raggruppare bersagli con phony e default {#ninja-phony-default}
sintassi: build nome: phony ingressi · default bersagli
cosa: `phony` crea un nome che raggruppa altri bersagli, senza un file con quel nome. `default` indica che cosa costruire quando lanci `ninja` senza argomenti.
cerca: phony default bersaglio gruppo alias all tutto predefinito ninja
livello: medio
vedi: make.phony-all, make.ninja-directory

Senza `default`, Ninja costruisce tutti i bersagli che nessun altro usa come ingresso.

```text
rule collega
  command = gcc -o $out $in

build programma: collega main.o
build strumento: collega aiuto.o

build tutto: phony programma strumento
default tutto
```

## Provare, vedere i comandi e pulire {#ninja-strumenti}
sintassi: ninja -n · -v · -j N · -t targets|commands|clean
cosa: `-n` prova senza eseguire, `-v` mostra i comandi completi, `-j N` fissa i processi. `-t commands` stampa i comandi di un bersaglio, `-t targets` li elenca, `-t clean` elimina i file generati.
cerca: ninja dry run verbose parallelo tool clean commands targets pulire -t opzioni
concetto: build.pulisci
livello: medio
prova: esegui
vedi: make.make-prova, make.make-parallelo

Ninja stampa una riga per passo e salta quello che è già aggiornato: la seconda esecuzione non fa niente.

```text prepara
file: build.ninja
rule copia
  command = cmake -E copy $in $out
  description = Copio $in

build copia.txt: copia originale.txt
```

```bash prepara
echo originale > originale.txt
```

```bash
ninja -n
ninja
ninja
ninja -t commands copia.txt
ninja -t clean
```

```uscita
[1/1] Copio originale.txt
[1/1] Copio originale.txt
ninja: no work to do.
cmake -E copy originale.txt copia.txt
Cleaning... 1 files.
```
