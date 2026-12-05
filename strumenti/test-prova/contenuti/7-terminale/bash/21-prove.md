---
argomento: prove
titolo: Prove dell’adattatore Bash
---

## Ciclo sui file {#t-ciclo-ok}
cosa: Deve passare il controllo della sintassi.
cerca: prova collaudo bash for sintassi

```bash
for file in *.txt; do
  echo "$file"
done
```

## if non chiuso {#t-sintassi-ko}
cosa: Deve fallire il controllo della sintassi.
cerca: prova collaudo bash errore sintassi

```bash
if [ -f rubrica.txt ]; then
  echo trovato
```

## Contare le righe {#t-esegui-ok}
cosa: Deve passare ed essere eseguito in una cartella vuota con il file preparato.
cerca: prova collaudo bash esegui wc
prova: esegui

```bash prepara
printf 'Anna\nMarco\n' > nomi.txt
```

```bash
wc -l < nomi.txt
ls
```

```uscita
2
nomi.txt
```
