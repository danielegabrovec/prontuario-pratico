# Scorte desktop · sorgenti

Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.

## Caricare un layout XML in Tkinter · tkinter

[python/tk.py](python/tk.py) · 24–28

Leggi lo schema di Qt Designer e traduci soltanto i controlli previsti.

Lo stesso file alimenta anche i due esempi Widgets.

## Collegare la ricerca con StringVar · tkinter

[python/tk.py](python/tk.py) · 49–56

Conserva una variabile per nome di campo.

Modificando filtro cambi il testo visibile senza avviare subito una query.

## Selezionare per chiave in Treeview · tkinter

[python/tk.py](python/tk.py) · 81–92

Usa il codice come iid e rendi visibile la riga attiva.

Cerca PEN e verifica che la prima riga conservi il codice 2.

## Leggere e riscrivere il testo di Entry · tkinter

[python/tk.py](python/tk.py) · 75–79

Lascia il prezzo in forma testuale durante la modifica.

Il dominio distingue la virgola decimale da una bozza incompleta.

## Collegare pulsanti, Invio ed Esc · tkinter

[python/tk.py](python/tk.py) · 61–73

Fissa il nome del pulsante quando crei la callback.

In questo modo ogni clic mantiene la propria azione anche dopo il ciclo.

## Sospendere i comandi durante la lettura · tkinter

[python/tk.py](python/tk.py) · 94–98

Disabilita i controlli finché il lavoro è in corso.

Riabilitali anche in caso di errore per consentire la rilettura.

## Provare i comandi senza usare il mouse · tkinter

[python/tk.py](python/tk.py) · 100–106

Genera l’evento di selezione e invoca i pulsanti veri.

Il test esegue il codice collegato dalla vista.

## Aprire Scorte.ui con QUiLoader · pyside

[python/qt.py](python/qt.py) · 24–28

Carica il file dal percorso del progetto.

La finestra si adatta alla larghezza disponibile distribuendo lo spazio fra le colonne.

## Filtrare con Invio o con il pulsante · pyside

[python/qt.py](python/qt.py) · 34–40

Collega il campo filtro e il pulsante Cerca allo stesso comando.

Prova anche un nome assente e poi premi Tutti.

## Riempire e selezionare una QTableWidget · pyside

[python/qt.py](python/qt.py) · 63–70

Svuota la vecchia selezione prima di disegnare le righe.

Recupera la riga corrente confrontando gli ID.

## Leggere i campi per objectName · pyside

[python/qt.py](python/qt.py) · 46–53

Mantieni stabili i nomi del file UI.

Il ponte legge il testo con la stessa interfaccia usata dalla vista QML.

## Instradare Salva e Annulla in PySide6 · pyside

[python/qt.py](python/qt.py) · 30–37

Cattura il nome del pulsante nel parametro di default.

Il primo argomento del segnale può contenere lo stato di spunta.

## Bloccare la finestra durante un comando · pyside

[python/qt.py](python/qt.py) · 75–81

Disabilita la finestra Widgets mentre il ponte lavora.

Il messaggio esplicito spiega il motivo dell’attesa.

## Provare una selezione dopo il filtro · pyside

[python/qt.py](python/qt.py) · 83–91

Risolvi il codice in un indice soltanto al momento del clic.

La posizione di Penna cambia dopo la ricerca.

## Caricare Qt Quick da Python · qml

[python/qt.py](python/qt.py) · 17–22

Conserva il motore per tutta la vita della finestra.

Controlla il tipo della radice prima di collegare i segnali.

## Cercare con il tasto Invio in QML · qml

[viste/Scorte.qml](viste/Scorte.qml) · 26–31

Usa il testo del campo come bozza.

Solo il segnale di conferma invia il filtro alla sessione.

## Selezionare un delegato di ListView · qml

[viste/Scorte.qml](viste/Scorte.qml) · 44–55

Ogni delegato legge il prodotto dal modello.

Il segnale invia il suo ID anche se la ricerca sposta la riga.

## Inserire pezzi e prezzo da tastiera · qml

[viste/Scorte.qml](viste/Scorte.qml) · 78–89

Assegna nomi accessibili ai due valori numerici.

Scrivi 1,001 nel prezzo e verifica il ritorno del focus sul campo errato.

## Salvare e annullare da tastiera in QML · qml

[viste/Scorte.qml](viste/Scorte.qml) · 11–15

Usa le scorciatoie della finestra per inviare lo stesso segnale dei pulsanti.

La validazione rimane nel modello.

## Disabilitare insieme i controlli QML · qml

[viste/Scorte.qml](viste/Scorte.qml) · 17–23

Lega il layout alla proprietà attesa.

Quando arriva la risposta il ponte cambia un solo valore e riabilita i figli.

## Verificare righe e selezione da Python · qml

[python/qt.py](python/qt.py) · 55–61

Aggiorna ID e modello prima del controllo della bozza.

Dopo la ricerca di PEN, il codice scelto deve essere 2.

## Creare i controlli con AUTOUIC · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 12–16

La build genera ui_Scorte.h dal file Designer.

La classe di collegamento imposta le colonne dopo la creazione dei controlli.

## Associare il filtro al pulsante Cerca · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 17–20

Usa il clic del pulsante anche per Invio.

Il nome oggetto coincide con il comando che il modello comprende.

## Tradurre la cella in codice prodotto · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 21–25

Risali alla riga del modello con l’indice visualizzato.

Invia la chiave al dominio sia dal mouse sia dalla tastiera.

## Aggiornare i valori dopo una modifica · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 65–74

Ricrea le celle con nome, pezzi e prezzo.

Il confronto con il codice permette di selezionare di nuovo il prodotto salvato.

## Inviare la bozza a un processo Python · qt

[cpp/sessione.cpp](cpp/sessione.cpp) · 20–31

Copia lo stato e sovrapponi i campi correnti prima di serializzare.

Chiudi il canale di scrittura affinché il processo riceva la fine del messaggio.

## Leggere il risultato senza bloccare Qt · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 36–43

Controlla uscita e tipo JSON prima di sostituire lo stato.

In caso di errore mostra un messaggio e sblocca i controlli.

## Confrontare il risultato con il caso atteso · qt

[cpp/sessione.cpp](cpp/sessione.cpp) · 34–43

Verifica gli esiti interni e il testo presente nei controlli.

Interrompi al primo scarto indicando quale campo è diverso.

## Caricare il file QML da C++ · qt

[cpp/main.cpp](cpp/main.cpp) · 15–22

Seleziona lo stile prima del caricamento.

Controlla che il motore abbia creato almeno una radice.

## Applicare e azzerare il filtro Qt Quick · qt

[viste/Scorte.qml](viste/Scorte.qml) · 32–41

Cerca usa il testo corrente e Tutti ripristina la lista.

Sono due comandi distinti sullo stesso segnale QML.

## Passare la lista da C++ a Qt Quick · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 56–63

Aggiorna il modello del controllo elenco e il codice attivo.

Il delegato decide quale riga evidenziare.

## Trovare e aggiornare un campo QML da C++ · qt

[cpp/finestra.cpp](cpp/finestra.cpp) · 47–54

Cerca il controllo per objectName.

Un nome errato nel file QML emerge subito quando viene aggiornato il campo.

## Distinguere Annulla, Rileggi e Salva · qt

[viste/Scorte.qml](viste/Scorte.qml) · 93–107

Annulla recupera l’ultima copia conosciuta e Rileggi interroga l’archivio.

Dopo un conflitto scegli Rileggi per vedere la nuova versione.

## Ripristinare la vista se il processo fallisce · qt

[cpp/sessione.cpp](cpp/sessione.cpp) · 8–18

Aggiorna insieme il flag C++ e quello QML.

Un errore del processo deve lasciare una possibilità di riprovare.

## Riprodurre le azioni del test da C++ · qt

[cpp/sessione.cpp](cpp/sessione.cpp) · 48–61

Invia il comando QML o emetti il segnale della tabella Widgets.

Usa lo stesso file di casi per fare emergere divergenze.

## Avviare una finestra con eframe · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 81–87

Costruisci lo stato una volta e richiedi il caricamento iniziale.

Il disegno successivo riusa la stessa istanza.

## Filtrare con un campo a riga singola · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 36–43

Controlla nella stessa iterazione la risposta del campo e quella del pulsante.

Salva il comando per eseguirlo a fine disegno.

## Selezionare una riga in ScrollArea · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 45–51

Disegna una riga per prodotto e confronta gli ID per evidenziare quella attiva.

Mantieni lo scorrimento separato dai campi di modifica.

## Disporre un editor con Grid · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 57–63

Abbina etichetta e campo nella stessa riga.

Passa una stringa mutabile distinta a ogni editor per conservare le modifiche fra fotogrammi.

## Raccogliere un comando per fotogramma · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 64–71

Memorizza l’azione mentre la vista usa i dati.

Invia il comando dopo la chiusura del gruppo per liberare il prestito della bozza.

## Aggiornare egui senza bloccare il disegno · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 21–30

Interroga il canale senza attesa e pianifica un nuovo disegno se il lavoro continua.

Gestisci anche un mittente disconnesso.

## Provare il layout senza GPU · egui

[rust/egui/src/main.rs](rust/egui/src/main.rs) · 93–105

Esegui il disegno dopo ogni comando fino alla risposta.

Il test copre stato e composizione della vista, senza simulare clic fisici.

## Caricare i dati con il primo Task · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 15–19

Restituisci stato e operazione iniziale insieme.

Il runtime prende in carico la lettura dopo l’avvio.

## Comporre il filtro con row e column · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 49–54

Metti il campo sulla stessa riga dei due comandi.

Separa la parte scorrevole così la navigazione rimane raggiungibile.

## Generare pulsanti da una lista in iced · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 45–48

Conserva l’ID dentro il messaggio di ogni riga.

Se l’applicazione è occupata passa None per impedire un secondo comando.

## Aggiornare una bozza con on_input · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 41–44

Restituisci il campo privo di callback durante il lavoro.

Quando è attivo genera un messaggio con nome del campo e nuovo testo.

## Visualizzare comandi ed esito del modulo · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 55–61

Mantieni la bozza accanto al messaggio.

Con un prezzo errato il lettore vede sia il valore digitato sia la correzione richiesta.

## Eseguire un lavoro bloccante in iced · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 25–31

Sposta il processo sul pool di lavoro di Tokio.

Il messaggio Ricevuto riporta il risultato nell’aggiornamento della vista.

## Provare i messaggi senza aprire una finestra · iced

[rust/iced/src/main.rs](rust/iced/src/main.rs) · 73–82

Inserisci i valori con messaggi di testo e consegna al modello il risultato reale del comando.

La prova costruisce la vista senza avviare il runtime grafico.

## Aprire la finestra e impostare il focus · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 111–124

Crea lo stato nel contesto della nuova finestra.

Associa il focus alla vista prima di richiedere i dati.

## Usare Invio e Tab nel filtro di GPUI · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 37–45

Nel filtro Invio cerca, negli altri campi salva.

Questo editor didattico gestisce la tastiera di base e non implementa IME o appunti.

## Legare le righe a identificatori GPUI · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 87–93

Usa un ID stabile per ogni elemento e conserva la chiave nel listener.

Lo stato attivo determina il colore della riga.

## Scegliere il campo da modificare in GPUI · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 70–80

Il clic attiva un campo e prepara la sostituzione del testo.

La prima digitazione sostituisce il valore e le successive lo estendono.

## Collegare Salva a un listener di GPUI · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 63–68

Il costruttore unico dei pulsanti usa l’ID per distinguere l’azione.

La conferma ha un colore diverso dalle altre operazioni.

## Aggiornare la vista da un lavoro in background · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 20–34

Passa al lavoro una copia dei dati.

Al termine aggiorna la vista se esiste ancora, rilascia il blocco e richiedi un nuovo disegno.

## Simulare il clic sul controllo renderizzato · gpui

[rust/gpui/src/main.rs](rust/gpui/src/main.rs) · 141–150

Trova il rettangolo tramite il selettore di debug.

Il test preme il centro e attende il lavoro prima di verificare lo stato.

## Dichiarare il contratto della vista Slint · slint

[rust/slint/scorte.slint](rust/slint/scorte.slint) · 9–17

Esponi in entrambe le direzioni solo i valori modificabili.

La lista e il totale arrivano dal modello e il callback trasmette le intenzioni.

## Filtrare alla conferma di LineEdit · slint

[rust/slint/scorte.slint](rust/slint/scorte.slint) · 23–29

Collega filtro in entrambe le direzioni e usa Invio per cercare.

La proprietà attesa blocca la modifica durante la richiesta.

## Mostrare una riga per elemento in Slint · slint

[rust/slint/scorte.slint](rust/slint/scorte.slint) · 43–53

Ripeti un pulsante nel contenitore scorrevole.

L’etichetta è leggibile e il comando trasporta il codice numerico.

## Collegare quantità e prezzo in Slint · slint

[rust/slint/scorte.slint](rust/slint/scorte.slint) · 79–92

Usa un collegamento bidirezionale per ogni valore.

Il separatore decimale viene interpretato dal dominio solo al salvataggio.

## Leggere la bozza nel callback Rust · slint

[rust/slint/src/main.rs](rust/slint/src/main.rs) · 18–29

Recupera la finestra dal riferimento debole e copia i campi prima di avviare il lavoro.

Evita una seconda richiesta se il flag è attivo.

## Rientrare nel ciclo degli eventi Slint · slint

[rust/slint/src/main.rs](rust/slint/src/main.rs) · 32–39

Esegui la richiesta su un thread di lavoro.

Riporta il risultato alla finestra tramite un riferimento debole, così la chiusura rimane possibile.

## Individuare un pulsante con la sua etichetta · slint

[rust/slint/src/main.rs](rust/slint/src/main.rs) · 72–81

Usa una build di debug con informazioni sugli elementi.

La prova usa il backend di test e invoca direttamente avvio e selezione.

## Creare una BrowserWindow isolata · electron

[web/principale.cjs](web/principale.cjs) · 32–40

Disabilita Node nella pagina e mantieni il preload in un contesto separato.

Blocca aperture e navigazioni esterne.

## Separare la ricerca dal modulo di modifica · electron

[web/ui/index.html](web/ui/index.html) · 18–22

Invio dalla ricerca esegue il filtro.

Il pulsante Tutti ha tipo button per evitare un secondo invio.

## Riempire la tabella senza inserire HTML · electron

[web/app.ts](web/app.ts) · 31–43

Usa textContent anche per nomi provenienti dall’archivio.

Segnala al lettore di schermo quale pulsante è selezionato.

## Impostare un editor di prezzi in Electron · electron

[web/ui/index.html](web/ui/index.html) · 35–45

Indica la tastiera desiderata e mantieni il valore testuale.

Il controllo finale dei centesimi avviene nel processo applicativo.

## Verificare il mittente di un comando IPC · electron

[web/principale.cjs](web/principale.cjs) · 22–30

Controlla finestra, frame principale e URL prima di eseguire il comando.

Un secondo invio attende lo sblocco dei controlli.

## Inviare JSON al processo senza una shell · electron

[web/principale.cjs](web/principale.cjs) · 9–20

Usa argomenti distinti e passa i dati tramite lo standard input.

Limita tempo e dimensione della risposta e controlla il JSON.

## Ripristinare il focus dopo una risposta · electron

[web/app.ts](web/app.ts) · 59–64

Torna al campo da correggere o alla riga selezionata.

Dopo un prezzo con tre decimali controlla la posizione del cursore.

## Creare la WebView del magazzino · tauri

[rust/tauri/src/main.rs](rust/tauri/src/main.rs) · 21–32

Registra i comandi e apri la vista locale.

Durante il test la finestra rimane nascosta e riceve i casi tramite uno script iniziale.

## Distinguere i due submit in Tauri · tauri

[web/app.ts](web/app.ts) · 67–69

Associa ricerca e modifica a comandi diversi.

Impedisci il caricamento di una nuova pagina quando premi Invio.

## Delegare i clic delle righe dinamiche · tauri

[web/app.ts](web/app.ts) · 70–75

Il gestore sul contenitore sopravvive alla sostituzione della tabella.

Leggi la chiave da data-id e inviala al ponte.

## Mostrare un campo non valido nella WebView · tauri

[web/app.ts](web/app.ts) · 23–30

Sincronizza i valori e lo stato accessibile a ogni risposta.

Annullando la bozza scompare anche l’indicazione di errore.

## Richiamare Rust dalla vista TypeScript · tauri

[web/app.ts](web/app.ts) · 18–21

Usa il comando esegui quando la vista gira dentro Tauri.

Lo stesso oggetto viaggia su IPC con Electron.

## Evitare di bloccare la WebView di Tauri · tauri

[rust/tauri/src/main.rs](rust/tauri/src/main.rs) · 7–11

Affida l’attesa del processo al runtime.

Se il lavoro viene interrotto restituisci un errore alla vista.

## Verificare la risposta dopo ogni clic DOM · tauri

[web/app.ts](web/app.ts) · 86–97

Cerca il pulsante relativo al caso e attendi la fine del comando.

Confronta codice, esito e campi con i valori previsti.

## Collegare la finestra WPF al modello · wpf

[dotnet/Wpf/Program.cs](dotnet/Wpf/Program.cs) · 10–15

Crea una sola istanza del modello e assegnala alla finestra dopo InitializeComponent.

I controlli figli ereditano il contesto.

## Cercare un prodotto con binding TwoWay · wpf

[dotnet/Wpf/Finestra.xaml](dotnet/Wpf/Finestra.xaml) · 7–13

Condividi il comando fra Cerca e Tutti e differenzia il parametro.

Il valore entra nella proprietà mentre digiti, prima che il campo perda il focus.

## Selezionare un prodotto con ItemsControl · wpf

[dotnet/Wpf/Finestra.xaml](dotnet/Wpf/Finestra.xaml) · 14–21

Nel template il contesto è la singola riga.

L’azione Apri conserva il codice anche quando due prodotti hanno lo stesso nome.

## Collegare un editor XAML a tre proprietà · wpf

[dotnet/Wpf/Finestra.xaml](dotnet/Wpf/Finestra.xaml) · 26–34

Conserva i valori numerici come testo mentre l’utente digita.

Prova il prezzo 1,001 e verifica che la bozza rimanga disponibile.

## Usare un comando per tre pulsanti XAML · wpf

[dotnet/Wpf/Finestra.xaml](dotnet/Wpf/Finestra.xaml) · 35–40

Passa l’operazione al comando del modello.

Dopo una modifica esterna Rileggi recupera la versione corrente e Annulla la copia locale.

## Bloccare il pannello durante la richiesta · wpf

[dotnet/Wpf/Finestra.xaml](dotnet/Wpf/Finestra.xaml) · 4–6

Collega l’abilitazione del contenitore a Pronto.

Il modello notifica il cambio prima della richiesta e nel blocco finally.

## Verificare il binding a due vie in WPF · wpf

[dotnet/Wpf/Program.cs](dotnet/Wpf/Program.cs) · 16–23

Dopo i comandi leggi Penna dal campo della finestra.

Imposta Agenda nel TextBox e controlla che il modello cambi.

## Collegare la vista AXAML al modello · avalonia

[dotnet/Avalonia/Program.cs](dotnet/Avalonia/Program.cs) · 12–17

Assegna il modello solo dopo la creazione dei controlli.

Riusa la finestra anche nel test Avalonia Headless.

## Cercare un prodotto con binding TwoWay · avalonia

[dotnet/Avalonia/Finestra.axaml](dotnet/Avalonia/Finestra.axaml) · 7–13

Condividi il comando fra Cerca e Tutti e differenzia il parametro.

Nel test usa la stessa finestra AXAML per controllare anche la scrittura verso il modello.

## Selezionare un prodotto con ItemsControl · avalonia

[dotnet/Avalonia/Finestra.axaml](dotnet/Avalonia/Finestra.axaml) · 14–21

Nel template il contesto è la singola riga.

L’azione Apri conserva il codice anche quando due prodotti hanno lo stesso nome.

## Collegare un editor XAML a tre proprietà · avalonia

[dotnet/Avalonia/Finestra.axaml](dotnet/Avalonia/Finestra.axaml) · 26–34

Conserva i valori numerici come testo mentre l’utente digita.

Prova il prezzo 1,001 e verifica che la bozza rimanga disponibile.

## Usare un comando per tre pulsanti XAML · avalonia

[dotnet/Avalonia/Finestra.axaml](dotnet/Avalonia/Finestra.axaml) · 35–40

Passa l’operazione al comando del modello.

Dopo una modifica esterna Rileggi recupera la versione corrente e Annulla la copia locale.

## Bloccare il pannello durante la richiesta · avalonia

[dotnet/Avalonia/Finestra.axaml](dotnet/Avalonia/Finestra.axaml) · 4–6

Collega l’abilitazione del contenitore a Pronto.

Il modello notifica il cambio prima della richiesta e nel blocco finally.

## Provare Avalonia senza display · avalonia

[dotnet/Avalonia/Program.cs](dotnet/Avalonia/Program.cs) · 47–58

Avvia il dispatcher di test su una finestra in memoria.

Il limite di tempo rende visibile una risposta che non arriva.

## Impostare il DataContext in WinUI 3 · winui

[dotnet/WinUI/Finestra.xaml.cs](dotnet/WinUI/Finestra.xaml.cs) · 7–13

Usa il contenitore radice della finestra come origine dei binding.

I controlli interni ereditano lo stesso modello.

## Cercare un prodotto con binding TwoWay · winui

[dotnet/WinUI/Finestra.xaml](dotnet/WinUI/Finestra.xaml) · 7–13

Condividi il comando fra Cerca e Tutti e differenzia il parametro.

Mantieni il nome accessibile anche quando l’utente sostituisce il contenuto.

## Selezionare un prodotto con ItemsControl · winui

[dotnet/WinUI/Finestra.xaml](dotnet/WinUI/Finestra.xaml) · 14–21

Nel template il contesto è la singola riga.

L’azione Apri conserva il codice anche quando due prodotti hanno lo stesso nome.

## Collegare un editor XAML a tre proprietà · winui

[dotnet/WinUI/Finestra.xaml](dotnet/WinUI/Finestra.xaml) · 26–34

Conserva i valori numerici come testo mentre l’utente digita.

Prova il prezzo 1,001 e verifica che la bozza rimanga disponibile.

## Usare un comando per tre pulsanti XAML · winui

[dotnet/WinUI/Finestra.xaml](dotnet/WinUI/Finestra.xaml) · 35–40

Passa l’operazione al comando del modello.

Dopo una modifica esterna Rileggi recupera la versione corrente e Annulla la copia locale.

## Bloccare il pannello durante la richiesta · winui

[dotnet/WinUI/Finestra.xaml](dotnet/WinUI/Finestra.xaml) · 4–6

Collega l’abilitazione del contenitore a Pronto.

Il modello notifica il cambio prima della richiesta e nel blocco finally.

## Verificare la lettura del campo in WinUI · winui

[dotnet/WinUI/Finestra.xaml.cs](dotnet/WinUI/Finestra.xaml.cs) · 14–17

Dopo i 24 gesti confronta il controllo Nome e il modello.

Il programma segnala il superamento anche senza console.

## Impostare il BindingContext in MAUI · maui

[dotnet/Maui/Inventario.xaml.cs](dotnet/Maui/Inventario.xaml.cs) · 8–13

Conserva una sola istanza di Modello per pagina.

Il contesto viene assegnato dopo la costruzione dei controlli.

## Filtrare con Entry e due comandi · maui

[dotnet/Maui/Inventario.xaml](dotnet/Maui/Inventario.xaml) · 8–12

Collega il testo del filtro in entrambe le direzioni.

Premi Cerca per applicarlo e Tutti per azzerarlo.

## Ripetere le righe con BindableLayout · maui

[dotnet/Maui/Inventario.xaml](dotnet/Maui/Inventario.xaml) · 13–19

Dichiara il tipo della riga nel template.

Questa soluzione crea tutti i pulsanti ed è adatta al piccolo elenco del laboratorio.

## Inserire un prezzo in MAUI · maui

[dotnet/Maui/Inventario.xaml](dotnet/Maui/Inventario.xaml) · 24–29

Il tipo di tastiera aiuta l’inserimento.

Mantieni i controlli sul prezzo anche per testo incollato o digitato da tastiera fisica.

## Salvare la bozza con un comando MAUI · maui

[dotnet/Maui/Inventario.xaml](dotnet/Maui/Inventario.xaml) · 30–33

Distingui i tre pulsanti con parametri testuali.

Leggi il messaggio collegato al modello per capire se la scrittura è riuscita.

## Gestire l’attesa con un binding MAUI · maui

[dotnet/Maui/Inventario.xaml](dotnet/Maui/Inventario.xaml) · 4–7

Il contenitore segue la proprietà Pronto.

Lo stesso modello governa WPF, WinUI e Avalonia.

## Verificare un Entry MAUI in memoria · maui

[dotnet/MauiProva/Program.cs](dotnet/MauiProva/Program.cs) · 19–25

Inizializza il dispatcher sincrono di prova e controlla entrambe le direzioni del binding.

L’app Windows usa il dispatcher della piattaforma.

## Creare il primo archivio SQLite della GUI · dbcodice

[motore/archivio.py](motore/archivio.py) · 16–27

Inizializza tabella e tre articoli nella stessa transazione.

Due finestre aperte insieme non devono duplicare il campione.

## Aprire SQLite nel thread di lavoro · dbcodice

[motore/archivio.py](motore/archivio.py) · 29–36

Apri una connessione breve per operazione e restituisci dizionari indipendenti.

La vista non conserva un cursore né una connessione.

## Evitare aggiornamenti persi con SQLite · dbcodice

[motore/archivio.py](motore/archivio.py) · 38–46

Controlla versione e codice nello stesso UPDATE parametrico.

Se nessuna riga corrisponde l’utente deve rileggere i dati.

## Configurare il collegamento al backend locale · dbcodice

[motore/archivio.py](motore/archivio.py) · 49–54

Usa la porta assegnata al laboratorio e una chiave temporanea.

La lunghezza minima verifica la configurazione, il server controlla il valore.

## Inviare If-Match e gestire HTTP 412 · dbcodice

[motore/archivio.py](motore/archivio.py) · 56–66

Passa il token della lettura come versione fra virgolette.

Una versione superata conserva la bozza e richiede una scelta esplicita.

## Leggere le pagine HTTP con un cursore · dbcodice

[motore/archivio.py](motore/archivio.py) · 76–89

Riparti dall’ultimo ID e controlla che ogni pagina avanzi.

Il limite di mille prodotti mantiene piccolo il messaggio trasferito alla vista.

## Usare SQLite o una API dallo stesso editor · dbcodice

[motore/archivio.py](motore/archivio.py) · 91–99

Il comando --http rende disponibile la porta del backend alla sessione.

Senza questa opzione il programma di avvio seleziona il file SQLite.

## Riprodurre un conflitto fra due finestre · dbcodice

[prove/modello.py](prove/modello.py) · 23–33

Prepara due bozze con la stessa versione e salva prima 8 poi 9.

Il secondo salvataggio fallisce e Rileggi mostra 8.

## Cercare ignorando maiuscole e accenti · py

[motore/dominio.py](motore/dominio.py) · 11–13

Normalizza il filtro e i nomi per la ricerca.

Il nome salvato conserva il testo originale, quindi caffe ritrova Caffè.

## Convalidare nome e quantità della bozza · py

[motore/dominio.py](motore/dominio.py) · 22–28

Rifiuta un nome di soli spazi e una quantità negativa.

L’errore identifica il campo da correggere.

## Trasformare euro in centesimi senza float · py

[motore/dominio.py](motore/dominio.py) · 29–35

Accetta il punto oppure la virgola e limita i decimali a due.

Confronta 1.50 e 1,001 per osservare conferma e rifiuto.

## Calcolare il totale delle righe visibili · py

[motore/dominio.py](motore/dominio.py) · 44–51

Mantieni la selezione se il prodotto supera il filtro.

Con PEN resta una sola riga e il valore iniziale scende a 2,40 euro.

## Scorrere una lista in modo circolare · py

[motore/dominio.py](motore/dominio.py) · 62–72

Calcola la posizione sui soli codici visibili.

Indietro dal primo elemento porta all’ultimo e una lista vuota restituisce zero.

## Proteggere la bozza durante la navigazione · py

[motore/sessione.py](motore/sessione.py) · 6–17

Confronta i tre campi con la copia originale prima di cambiare selezione.

Annulla ripristina anche il filtro applicato.

## Distinguere salvataggio e rilettura · py

[motore/sessione.py](motore/sessione.py) · 19–33

Dopo una scrittura confermata aggiorna la lista e rimuovi il filtro se nasconde il prodotto.

Se la rilettura fallisce conserva il record confermato.

## Tenere i valori errati a disposizione · py

[motore/sessione.py](motore/sessione.py) · 43–47

Restituisci lo stato precedente con un messaggio e il campo da correggere.

Un conflitto di versione richiede invece una nuova lettura.

## Evitare il blocco della GUI in Python · py

[python/ponte.py](python/ponte.py) · 31–39

Copia i valori dalla finestra e passa il comando al thread di lavoro.

Il thread non accede ai controlli grafici.

## Aggiornare la GUI nel suo ciclo eventi · py

[python/ponte.py](python/ponte.py) · 41–54

Riprogramma il controllo se il risultato non è pronto.

Ripristina l’interazione prima di presentare dati o errori.

## Associare un comando a ogni riga · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 11–18

Isola il parametro del pulsante dalla funzione applicativa.

Il record Riga espone testo, ID e azione di apertura.

## Notificare solo i cambi di valore · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 22–34

Confronta il testo prima di notificare la vista.

CallerMemberName ricava il nome della proprietà che ha chiamato il metodo.

## Avviare il processo con canali UTF-8 · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 50–59

Disabilita la shell e separa gli argomenti.

L’input senza BOM è compatibile con lo scambio JSON del laboratorio.

## Limitare l’attesa del processo in C# · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 62–69

Leggi l’output mentre scrivi la richiesta e chiudi l’input.

Se scade il tempo termina solo il processo figlio.

## Inviare la bozza senza perdere lo stato · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 80–92

Copia la bozza corrente e sostituisci lo stato solo se arriva la risposta.

Il blocco finally rende disponibili i comandi anche dopo un errore.

## Ricostruire la selezione per ID in C# · cs

[dotnet/Comune/Modello.cs](dotnet/Comune/Modello.cs) · 104–110

Crea una nuova lista con il segno sulla riga attiva.

Il comando di ogni riga cattura la sua chiave locale.

## Descrivere una riga di inventario con Serde · rust

[rust/modello/src/lib.rs](rust/modello/src/lib.rs) · 8–20

Conserva i numeri visualizzati come testo e la chiave come intero.

Il metodo titolo aggiunge il segno di selezione a una sola riga.

## Restituire un riferimento al campo attivo · rust

[rust/modello/src/lib.rs](rust/modello/src/lib.rs) · 41–50

Risolvi il nome interno in un riferimento mutabile.

I nomi ammessi provengono dall’elenco CAMPI del programma.

## Creare un comando con stato facoltativo · rust

[rust/modello/src/lib.rs](rust/modello/src/lib.rs) · 59–62

All’avvio la sessione crea il primo stato.

Per gli altri comandi conserva una copia della bozza con la sua versione.

## Comunicare con Python da Rust · rust

[rust/modello/src/lib.rs](rust/modello/src/lib.rs) · 64–76

Scrivi il comando come JSON su un canale dedicato.

Il processo riceve l’input senza interpolazione in un comando di shell.
