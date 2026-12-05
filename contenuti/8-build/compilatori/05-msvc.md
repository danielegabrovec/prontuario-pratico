---
argomento: msvc
titolo: MSVC (cl.exe)
intro: Il compilatore di Microsoft si usa da riga di comando con cl.exe. Le opzioni cominciano con una barra e non sono quelle di GCC. Gli esempi non vengono eseguiti: qui il compilatore non è nel PATH.
---

## Aprire il prompt degli sviluppatori {#msvc-prompt}
sintassi: vcvars64.bat · «x64 Native Tools Command Prompt»
cosa: `cl.exe` funziona solo in una finestra che conosce i percorsi di Visual Studio. Aprila dal menu Start («Developer Command Prompt») oppure lancia `vcvars64.bat` in un prompt normale.
cerca: Developer Command Prompt vcvars64.bat cl non riconosciuto cl.exe visual studio ambiente
livello: base
vedi: compilatori.msvc-compila
prova: doc

Se `cl` risponde «non riconosciuto come comando» stai usando una finestra senza questo ambiente.

```cmd
"C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"
cl
```

## Compilare un programma C++ con cl {#msvc-compila}
sintassi: cl /EHsc sorgente.cpp
cosa: Compila e collega in un solo comando, producendo `sorgente.exe` e `sorgente.obj`. `/EHsc` attiva la gestione standard delle eccezioni di C++: va quasi sempre scritta.
cerca: cl /EHsc compilare cpp exe msvc eccezioni obj collegare comando base
concetto: build.compila
livello: base
vedi: compilatori.compila-cpp, compilatori.msvc-std
prova: doc

```cmd
cl /EHsc ciao.cpp
ciao.exe
```

## Scegliere lo standard {#msvc-std}
sintassi: cl /std:c++20 · cl /std:c++latest · cl /std:c17
cosa: Per C++ `/std:c++20` e `/std:c++17` fissano la versione, `/std:c++latest` prende le novità più recenti. Per C si usa `/std:c11` o `/std:c17`.
cerca: /std:c++20 /std:c++latest /std:c++17 /std:c17 standard versione linguaggio msvc c++23
livello: base
vedi: compilatori.standard
prova: doc

```cmd
cl /EHsc /std:c++latest ciao.cpp
```

## Attivare gli avvisi {#msvc-avvisi}
sintassi: cl /W4 /WX sorgente.cpp
cosa: `/W4` è il livello consigliato; `/Wall` aggiunge avvisi molto rumorosi. `/WX` trasforma gli avvisi in errori, come `-Werror` di GCC.
cerca: /W4 /Wall /WX /W3 avvisi warning msvc errori livello werror
concetto: debug.avvisi
livello: base
vedi: compilatori.avvisi-wall, compilatori.avvisi-werror
prova: doc

```cmd
cl /EHsc /W4 /WX ciao.cpp
```

## Scegliere l’ottimizzazione {#msvc-ottimizza}
sintassi: cl /O2 · cl /Od
cosa: `/O2` ottimizza per la velocità, `/O1` per la dimensione, `/Od` spegne le ottimizzazioni (utile per il debug). `/GL` con `/LTCG` al collegamento attiva l’ottimizzazione dell’intero programma.
cerca: /O2 /O1 /Od /Ox /GL /LTCG ottimizzazione velocità dimensione release debug msvc
livello: medio
vedi: compilatori.ottimizza-o2
prova: doc

```cmd
cl /EHsc /O2 ciao.cpp
```

## Produrre le informazioni di debug {#msvc-debug}
sintassi: cl /Zi /Od sorgente.cpp
cosa: `/Zi` scrive i simboli di debug in un file `.pdb`, che Visual Studio e WinDbg leggono. Si usa con `/Od`, altrimenti l’ottimizzatore riordina il codice.
cerca: /Zi /Z7 /Od pdb simboli debug visual studio windbg informazioni debugger msvc
livello: medio
vedi: compilatori.debug-simboli
prova: doc

`/Fd:nome.pdb` sceglie il nome del file `.pdb`.

```cmd
cl /EHsc /Zi /Od ciao.cpp
```

## Scegliere nome e cartella dei file prodotti {#msvc-nome}
sintassi: cl /Fe:nome.exe /Fo:cartella\ sorgente.cpp
cosa: `/Fe:` dà il nome all’eseguibile e `/Fo:` indica dove mettere i file `.obj`. Senza queste opzioni tutto finisce nella cartella corrente.
cerca: /Fe /Fo /Fd output nome eseguibile cartella obj file prodotti msvc destinazione
livello: medio
vedi: compilatori.msvc-compila
prova: doc

La cartella di `/Fo:` deve esistere già: `cl` non la crea.

```cmd
mkdir obj
cl /EHsc /Fe:rubrica.exe /Fo:obj\ ciao.cpp
```

## Leggere i sorgenti come UTF-8 {#msvc-utf8}
sintassi: cl /utf-8 /permissive- sorgente.cpp
cosa: Senza `/utf-8` MSVC legge i sorgenti con la tabella di caratteri del sistema e le lettere accentate possono uscire sbagliate. `/permissive-` rende il compilatore più aderente allo standard.
cerca: /utf-8 /permissive- caratteri accentati codifica sorgente unicode msvc standard conformità
livello: medio
vedi: compilatori.msvc-compila
prova: doc

```cmd
cl /EHsc /utf-8 /permissive- ciao.cpp
```

## Aggiungere cartelle di include e macro {#msvc-include}
sintassi: cl /I cartella /D NOME=valore sorgente.cpp
cosa: `/I` aggiunge una cartella per gli `#include`, `/D` definisce una macro: sono gli equivalenti di `-I` e `-D` di GCC.
cerca: /I /D include define macro cartella intestazioni msvc -I -D preprocessore
livello: base
vedi: compilatori.include, compilatori.define
prova: doc

```cmd
cl /EHsc /I include /D VERSIONE=2 ciao.cpp
```

## Creare e usare una libreria {#msvc-libreria}
sintassi: lib /OUT:nome.lib file.obj · cl /LD sorgente.cpp
cosa: Con `lib` crei una libreria statica `.lib` da file `.obj`; con `/LD` una DLL. Per usare la libreria la nomini accanto ai sorgenti, oppure dopo `/link`.
cerca: lib.exe /LD /link LIBPATH .lib dll libreria statica msvc collegare import
livello: medio
vedi: compilatori.librerie-statica, compilatori.librerie-dll
prova: doc

```cmd
cl /c /EHsc calcolo.cpp
lib /OUT:calcolo.lib calcolo.obj
cl /EHsc main.cpp calcolo.lib
```
