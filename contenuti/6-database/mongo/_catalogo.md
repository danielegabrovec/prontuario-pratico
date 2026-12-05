---
catalogo: mongo
titolo: MongoDB
descrizione: Database a documenti: i dati sono oggetti simili a JSON, raggruppati in collezioni, senza uno schema fisso.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | database a documenti (formato BSON, simile a JSON), raggruppati in collezioni |
| Shell | `mongosh`: comandi in sintassi JavaScript, per esempio `db.contatti.find({ citta: 'Roma' })` |
| Avvio del server | `mongod` (porta 27017) oppure un servizio già in esecuzione |
| Stringa di connessione | `mongodb://localhost:27017/rubrica` (`mongodb+srv://…` per Atlas) |
| Driver | `mongodb` per Node (versione 6), PyMongo per Python |
| Dati degli esempi | database `rubrica`, collezione `contatti` (e `chiamate`) con i contatti del libro |
| Versione di riferimento | MongoDB 7 e 8, mongosh 2 (documentazione, non collaudate qui) |
| Prova degli esempi | solo controllo della sintassi JavaScript: sul computer del libro non c’è un server MongoDB |

## Fonti

- [Manuale di MongoDB](https://www.mongodb.com/docs/manual/)
- [MongoDB Shell (mongosh)](https://www.mongodb.com/docs/mongodb-shell/)
- [Operatori di query](https://www.mongodb.com/docs/manual/reference/operator/query/)
- [Operatori di aggiornamento](https://www.mongodb.com/docs/manual/reference/operator/update/)
- [Pipeline di aggregazione](https://www.mongodb.com/docs/manual/reference/operator/aggregation-pipeline/)
- [Stringa di connessione](https://www.mongodb.com/docs/manual/reference/connection-string/)
- [Driver per Node.js](https://www.mongodb.com/docs/drivers/node/current/)
- [PyMongo](https://pymongo.readthedocs.io/en/stable/)
