---
argomento: navigare
titolo: Navigare tra le cartelle
intro: Spostarsi, vedere dove sei ed elencare il contenuto con cd, dir, pushd e tree.
---

## Vedere la cartella corrente {#cd-corrente}
sintassi: cd · echo %cd%
cosa: `cd` senza argomenti stampa la cartella in cui ti trovi. La variabile `%cd%` contiene lo stesso percorso e si usa dentro gli script.
cerca: pwd working directory percorso corrente dove sono cartella di lavoro
concetto: cartella.corrente
livello: base
prova: esegui
uscita: varia

```cmd
@echo off
cd
echo Sono in %cd%
```

## Entrare in una cartella e risalire {#cd-entra}
sintassi: cd cartella · cd .. · cd \
cosa: `cd` cambia cartella. `..` sale di un livello, `\` torna alla radice dell’unità. Se il percorso contiene spazi, scrivilo tra virgolette.
cerca: change directory entrare salire cartella padre radice spazi percorso specificato
livello: base
prova: esegui
vedi: cmd.cd-unita, cmd.pushd-popd

Il comando `cd` non stampa niente se riesce: per controllare dove sei usa `cd` da solo.

```cmd
@echo off
mkdir progetti\app
cd progetti
dir /b
cd ..
```

```uscita
app
```

## Cambiare unità con cd /d {#cd-unita}
sintassi: cd /d unità:\cartella
cosa: Senza `/d`, `cd D:\dati` cambia la cartella ricordata per D: ma resti sull’unità corrente. Con `/d` cambi unità e cartella insieme.
cerca: drive disco lettera unità D: cambiare unita switch partizione
livello: base
prova: esegui
uscita: varia
vedi: cmd.cd-entra

Per entrare nella cartella dello script, qualunque sia l’unità, usa `cd /d "%~dp0"`.

```cmd
@echo off
cd /d "%SystemRoot%\System32"
cd
```

## Elencare i file di una cartella {#dir-elenca}
sintassi: dir [percorso] [/b] [/a:attributi]
cosa: Elenca file e sottocartelle. `/b` stampa solo i nomi, uno per riga; `/a:d` mostra solo le cartelle, `/a:-d` solo i file.
cerca: ls list elenco contenuto cartella nomi attributi nascosti
concetto: cartella.elenca
livello: base
prova: esegui
vedi: cmd.dir-ordina, cmd.dir-ricorsivo, cmd.ricetta-elenca-txt

Senza `/b` compaiono anche data, dimensione e il riepilogo con lo spazio libero.

```cmd prepara
@echo off
mkdir foto
echo x> note.txt
echo x> lista.csv
```

```cmd
dir /b
dir /b /a:d
dir /b /a:-d
```

```uscita
foto
lista.csv
note.txt
foto
lista.csv
note.txt
```

## Ordinare l’elenco di dir {#dir-ordina}
sintassi: dir /o:ordine
cosa: `/o:n` ordina per nome, `/o:s` per dimensione, `/o:d` per data, `/o:e` per estensione. Un `-` davanti inverte l’ordine: `/o:-s` parte dal file più grande.
cerca: sort ordinamento dimensione data ordinare file piu grandi recenti
livello: medio
prova: esegui
vedi: cmd.dir-elenca

```cmd prepara
@echo off
echo a> piccolo.txt
echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa> medio.txt
echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa> grande.txt
```

```cmd
dir /b /o:s
dir /b /o:-s
```

```uscita
piccolo.txt
medio.txt
grande.txt
grande.txt
medio.txt
piccolo.txt
```

## Elencare anche le sottocartelle {#dir-ricorsivo}
sintassi: dir /s /b [modello]
cosa: `/s` scende in tutte le sottocartelle. Con `/b` stampa un percorso completo per riga, utile per trovare un file per nome o estensione.
cerca: ricorsivo recursive find cercare file sottocartelle percorso completo tutte
concetto: cartella.visita
livello: base
prova: esegui
uscita: varia
vedi: cmd.dir-elenca, cmd.for-ricorsivo

```cmd prepara
@echo off
mkdir src\util
echo x> src\main.c
echo x> src\util\aiuto.c
echo x> src\util\aiuto.h
```

```cmd
dir /s /b *.c
```

## Tornare indietro con pushd e popd {#pushd-popd}
sintassi: pushd cartella · popd
cosa: `pushd` entra in una cartella e ricorda quella di partenza; `popd` ci riporta indietro. Su un percorso di rete `pushd` assegna una lettera di unità temporanea.
cerca: stack cartelle tornare indietro ricordare cartella precedente unc rete
livello: medio
prova: esegui
vedi: cmd.cd-entra

È più sicuro di `cd` negli script: dopo `popd` sei di nuovo dove eri, senza ricordare il percorso.

```cmd
@echo off
mkdir progetto\dati
pushd progetto\dati
echo ciao> prova.txt
popd
dir /b progetto\dati
```

```uscita
prova.txt
```

## Disegnare l’albero delle cartelle {#tree-albero}
sintassi: tree [cartella] [/f] [/a]
cosa: Mostra le cartelle come un albero. `/f` include anche i file, `/a` usa caratteri ASCII al posto dei tratti grafici (utile se salvi su file).
cerca: struttura gerarchia albero cartelle sottocartelle stampare mappa directory
livello: base
prova: esegui
uscita: varia
vedi: cmd.dir-ricorsivo

```cmd prepara
@echo off
mkdir src\util
echo x> src\main.c
echo x> src\util\aiuto.c
```

```cmd
tree /f /a
```
