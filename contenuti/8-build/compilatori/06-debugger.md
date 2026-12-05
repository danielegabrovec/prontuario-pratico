---
argomento: debugger
titolo: Debugger: gdb e lldb
intro: I comandi per fermare un programma, guardarne le variabili e seguirlo riga per riga. Compila sempre con -g -O0. Le sessioni interattive non vengono eseguite; la modalità batch sì.
---

## Avviare gdb e fermarsi in main {#gdb-avvia}
sintassi: gdb ./programma → break main → run
cosa: `gdb` carica il programma senza avviarlo. `break` imposta un punto di arresto e `run` lancia il programma, che si ferma lì. Il programma deve essere compilato con `-g`.
cerca: gdb avviare debugger break main run punto di arresto breakpoint iniziare sessione
concetto: debug.breakpoint
livello: base
vedi: c.debug-gdb-avvia, c.debug-gdb-break, compilatori.debug-simboli
prova: doc

Per uscire dalla sessione scrivi `quit`.

```text
$ gdb ./dbg
(gdb) break main
(gdb) run
```

## Avanzare riga per riga {#gdb-passi}
sintassi: next · step · finish · continue
cosa: `next` esegue una riga senza entrare nelle funzioni, `step` ci entra, `finish` esce dalla funzione corrente, `continue` prosegue fino al prossimo arresto. Invio ripete l’ultimo comando.
cerca: next step finish continue until passo passo avanzare entrare funzione
livello: base
vedi: c.debug-gdb-next-step, compilatori.gdb-avvia
prova: doc

```text
(gdb) next
(gdb) step
(gdb) finish
(gdb) continue
```

## Leggere le variabili {#gdb-print}
sintassi: print espressione · display espressione · info locals
cosa: `print` mostra il valore di una variabile o di un’espressione, `display` lo rimostra a ogni arresto, `info locals` elenca tutte le variabili locali della funzione.
cerca: print display info locals variabili valore espressione ispezionare ptype x memoria
livello: base
vedi: c.debug-gdb-print, cpp.debug-gdb-ispeziona
prova: doc

`print totale * 2` calcola anche espressioni; `ptype totale` mostra il tipo.

```text
(gdb) print totale
(gdb) display totale
(gdb) info locals
```

## Vedere la catena delle chiamate {#gdb-bt}
sintassi: backtrace · frame N · up · down
cosa: `backtrace` (breve `bt`) elenca le funzioni che hanno portato fin qui, dalla più recente. `frame 1`, `up` e `down` cambiano la funzione osservata, e con lei le variabili che `print` vede.
cerca: backtrace bt frame up down stack pila chiamate crash segfault
livello: base
vedi: c.debug-gdb-bt
prova: doc

```text
(gdb) backtrace
(gdb) frame 1
(gdb) info locals
```

## Fermarsi quando una variabile cambia {#gdb-watch}
sintassi: watch variabile · rwatch · awatch
cosa: Un watchpoint ferma il programma nel momento esatto in cui il valore cambia, e mostra vecchio e nuovo valore. `rwatch` si ferma alla lettura, `awatch` a entrambe.
cerca: watch rwatch awatch watchpoint variabile cambia modifica valore scrittura hardware
livello: medio
vedi: compilatori.gdb-print
prova: doc

La variabile deve essere nello scope corrente quando imposti il watchpoint.

```text
(gdb) watch totale
(gdb) continue
```

## Fermarsi solo a una condizione {#gdb-condizione}
sintassi: break file.c:riga if condizione
cosa: Il breakpoint scatta solo se la condizione è vera: ideale dentro un ciclo che gira mille volte. `info breakpoints` li elenca, `disable 1` e `delete 1` li spengono.
cerca: break if condizione condizionale tbreak delete disable info breakpoints ciclo riga
livello: medio
vedi: cpp.debug-gdb-condizione, compilatori.gdb-avvia
prova: doc

```text
(gdb) break dbg.c:10 if i == 2
(gdb) info breakpoints
(gdb) disable 1
```

## Passare argomenti al programma {#gdb-argomenti}
sintassi: gdb --args programma arg… · set args arg… · run arg…
cosa: Gli argomenti non sono comandi di gdb: o li scrivi dopo `--args` nel lanciare gdb, o li imposti con `set args` o `run`. `run < dati.txt` collega un file alla tastiera.
cerca: gdb --args set args run argomenti argc argv input redirect parametri
livello: medio
vedi: compilatori.gdb-avvia
prova: doc

```bash
gdb --args ./app --modalita demo
```

## Usare gdb senza sessione interattiva {#gdb-batch}
sintassi: gdb -batch -ex "comando" … programma
cosa: Con `-batch` gdb esegue i comandi `-ex` in ordine e poi esce, senza prompt: adatto a script e a registri di test. Il programma deve avere i simboli di debug.
cerca: gdb -batch -ex script non interattivo automatico backtrace crash registro comandi
livello: avanzato
vedi: compilatori.gdb-bt
prova: esegui
uscita: varia

Gli indirizzi e i numeri dei thread cambiano a ogni esecuzione.

```c prepara
// file: dbg.c
#include <stdio.h>

int quadrato(int n) {
    return n * n;
}

int main(void) {
    int totale = 0;
    for (int i = 1; i <= 3; i++) {
        totale += quadrato(i);
    }
    printf("%d\n", totale);
    return 0;
}
```

```bash prepara
gcc -g -O0 dbg.c -o dbg
```

```bash
gdb -batch -ex "break quadrato" -ex run -ex bt ./dbg
```

## Primi comandi di lldb {#lldb-base}
sintassi: breakpoint set --name funzione · run · thread step-over
cosa: lldb è il debugger di LLVM, predefinito su macOS. `breakpoint set` imposta il punto di arresto, `thread step-over` e `thread step-in` equivalgono a `next` e `step` di gdb.
cerca: lldb breakpoint set run thread step-over step-in step-out continue macos debugger llvm
concetto: debug.breakpoint
livello: medio
vedi: compilatori.gdb-avvia
prova: doc

Le abbreviazioni sono le stesse di gdb: `b main`, `r`, `n`, `s`, `c`.

```text
(lldb) breakpoint set --name main
(lldb) run
(lldb) thread step-over
(lldb) thread step-in
```

## Ispezionare variabili e pila con lldb {#lldb-ispeziona}
sintassi: frame variable · thread backtrace · frame select N
cosa: `frame variable` mostra le variabili locali, `thread backtrace` la pila delle chiamate e `frame select 1` passa alla funzione chiamante. Con `watchpoint set variable x` osservi una variabile.
cerca: lldb frame variable thread backtrace frame select watchpoint ispezionare variabili pila bt
livello: medio
vedi: compilatori.lldb-base, compilatori.gdb-print
prova: doc

```text
(lldb) frame variable
(lldb) thread backtrace
(lldb) frame select 1
(lldb) watchpoint set variable totale
```
