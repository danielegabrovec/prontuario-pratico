---
catalogo: bash
titolo: Bash
descrizione: La shell dei sistemi Linux e macOS, disponibile anche su Windows con Git Bash: comandi, pipe, variabili e script.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipo | shell a riga di comando e linguaggio di script |
| Esecuzione | interpretato, riga per riga |
| Estensione dei file | `.sh` (con `#!/usr/bin/env bash` come prima riga) |
| Eseguire uno script | `bash script.sh` oppure `./script.sh` dopo `chmod +x` |
| Controllare la sintassi | `bash -n script.sh` |
| Comandi esterni | `grep`, `sed`, `awk`, `find`, `sort`, `tar`, `curl` |
| Attenzione ai comandi | gli esempi usano i comandi GNU (su macOS cambiano `sed -i ''`, `date -v`, `stat -f`); in Git Bash mancano `man`, `tree`, `zip`, `wget`, `rsync`, `bc` |
| Versione collaudata | 5 (Git Bash su Windows) |

## Fonti

- [Manuale di riferimento di Bash](https://www.gnu.org/software/bash/manual/bash.html)
- [GNU Coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [GNU grep](https://www.gnu.org/software/grep/manual/grep.html)
- [GNU sed](https://www.gnu.org/software/sed/manual/sed.html)
- [GNU awk](https://www.gnu.org/software/gawk/manual/gawk.html)
- [GNU findutils](https://www.gnu.org/software/findutils/manual/html_mono/find.html)
