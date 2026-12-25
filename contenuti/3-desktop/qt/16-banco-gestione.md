---
argomento: banco-gestione
titolo: Magazzino · Operazioni sui prodotti
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Aggiornare la quantità {#banco-modifica}
sintassi: QString.compare
cosa: Apri Penna, scrivi 5 nel campo Pezzi e premi Modifica.
cerca: qt widgets cpp magazzino QString compare modifica operazioni sui prodotti
livello: medio
prova: compila

Controlla sempre che ci sia un prodotto aperto. Il nome può restare invariato se appartiene proprio a quella riga.

```cpp
const auto nome=testo("nome");
const bool nuovo=op=="aggiungi";
if(nuovo && tutte.size()>=1000)return "Limite raggiunto";
Intero id=nuovo?1:aperto;
for(const auto& p:tutte) {
    if(nuovo)id=std::max(id,p.id+1);
    if((nuovo || p.id!=aperto) && QString::fromStdString(p.nome).compare(nome,Qt::CaseInsensitive)==0)
        return "Nome già presente";
}
```

## Registrare un prelievo {#banco-preleva}
sintassi: Prodotto.pezzi
cosa: Apri Penna e preleva un pezzo.
cerca: qt widgets cpp magazzino Prodotto pezzi preleva operazioni sui prodotti
livello: medio
prova: compila

Sostituisci il numero mostrato con la quantità da prelevare. Sono ammessi solo interi positivi entro la disponibilità.

```cpp
const auto n=numero(testo("pezzi").toStdString(),1000000);
if(!n)return "Quantità non valida";
if(op=="preleva") {
    if(!*n || *n>it->pezzi)return "Prelievo non valido";
    precedente=tutte;
    it->pezzi-=*n;
    pulisci();
    return "Prelievo registrato";
}
```

## Confermare la cancellazione {#banco-elimina}
sintassi: std::vector::erase
cosa: Premi due volte Elimina dopo aver aperto la penna.
cerca: qt widgets cpp magazzino std vector erase elimina operazioni sui prodotti
livello: medio
prova: compila

Il primo clic chiede conferma. Un altro comando annulla la richiesta prima del secondo clic.

```cpp
QString Banco::modifica(QString op) {
    auto it=std::ranges::find(tutte,aperto,&Prodotto::id);
    if(op!="aggiungi" && it==tutte.end())return "Apri un prodotto";
    if(op=="elimina") {
        if(!conferma) {
            conferma=true;
            return "Premi ancora Elimina per confermare";
        }
        precedente=tutte;
        tutte.erase(it);
        pulisci();
        return "Eliminato";
    }
```

## Annullare l’ultima modifica {#banco-ripristina}
sintassi: std::optional.reset
cosa: Elimina la penna e premi Annulla.
cerca: qt widgets cpp magazzino std optional reset ripristina operazioni sui prodotti
livello: medio
prova: compila

Una sola istantanea è disponibile. Un secondo annullamento non modifica i prodotti.

```cpp
if(!precedente)return mostra("Nessuna modifica");
tutte=std::move(*precedente);
precedente.reset();
pulisci();
mostra("Modifica annullata");
```

## Ripristinare la vista completa {#banco-tutti}
sintassi: QObject.setProperty
cosa: Apri un prodotto e poi torna alla lista con Tutti.
cerca: qt widgets cpp magazzino QObject setProperty tutti operazioni sui prodotti
livello: medio
prova: compila

La pulizia rimuove il filtro e la selezione. Le modifiche già confermate restano nella copia di lavoro.

```cpp
void Banco::pulisci() {
    aperto=0;
    conferma=false;
    for(auto chiave:{"nome","pezzi","prezzo","ricerca"})scrivi(chiave,"");
    visibili=tutte;
}
```

## Provare un filtro senza risultati {#banco-vuoto}
sintassi: QTest.mouseClick
cosa: Cerca xyz e verifica il messaggio di stato.
cerca: qt widgets cpp magazzino QTest mouseClick vuoto operazioni sui prodotti
livello: medio
prova: compila

Il collaudo scrive nei campi ed esegue il comando del pulsante. Controlla anche il totale a zero e la lista vuota.

```cpp
for(const auto& passo:caso["passi"].toArray()) {
    if(passo.isObject()){
        const auto dati=passo.toObject();
        for(auto it=dati.begin();it!=dati.end();++it)scrivi(it.key(),it.value().toString());
    }else{
        auto* tasto=campo(passo.toString());
        if(auto* b=qobject_cast<QPushButton*>(tasto))QTest::mouseClick(b,Qt::LeftButton);
        else if(!QMetaObject::invokeMethod(tasto,"click"))return false;
    }
}
QCoreApplication::processEvents();
```
