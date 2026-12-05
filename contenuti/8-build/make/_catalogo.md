---
catalogo: make
titolo: Make e Ninja
descrizione: Gli strumenti che ricostruiscono un progetto solo dove serve: Make con il suo Makefile, e Ninja con i file build.ninja generati da CMake.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | Make esegue le ricette di un Makefile solo per i file cambiati; Ninja fa lo stesso, più veloce, da un file generato |
| File | `Makefile` (Make), `build.ninja` (Ninja) |
| Costruire | `make` oppure `make bersaglio`; `ninja` oppure `ninja -C build` |
| Parallelo | `make -j4`, `ninja -j4` (Ninja è parallelo per impostazione predefinita) |
| Regola d’oro | le righe della ricetta di Make cominciano con un TAB, non con spazi |
| Come arriva Ninja | di solito lo genera CMake con `-G Ninja` |
| Versione di riferimento | GNU Make 4.4, Ninja 1.13 |
| Prova degli esempi | da documentazione: Make non è usato per verificarli; qualche esempio di Ninja è eseguito |

## Fonti

- [Manuale di GNU Make](https://www.gnu.org/software/make/manual/make.html)
- [Manuale di Ninja](https://ninja-build.org/manual.html)
- [Generatore Ninja di CMake](https://cmake.org/cmake/help/latest/generator/Ninja.html)
