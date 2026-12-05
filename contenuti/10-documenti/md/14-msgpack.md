---
argomento: msgpack
titolo: MessagePack
intro: Il formato binario compatto che somiglia a JSON: stessi tipi (oggetti, liste, testi, numeri, booleani, null), meno byte e lettura più veloce. msgpack in Python, @msgpack/msgpack in JavaScript, rmp-serde in Rust.
---

## Codificare e decodificare MessagePack in Python {#py-msgpack-codifica}
sintassi: msgpack.packb(valore) → bytes · msgpack.unpackb(dati)
cosa: `packb` trasforma dizionari, liste, testi, numeri, booleani e `None` in byte; `unpackb` fa il percorso inverso. Il risultato è più piccolo del JSON equivalente e non si legge a occhio.
cerca: msgpack packb unpackb python serializzare binario bytes codificare decodificare json message pack
concetto: formato.msgpack-codifica
livello: base
vedi: md.js-msgpack-codifica, md.rust-msgpack-codifica

```python
import json

import msgpack

contatto = {'nome': 'Anna', 'cognome': 'Bianchi', 'preferito': True, 'citta': None, 'amici': [2, 3]}
dati = msgpack.packb(contatto)
print(len(dati), len(json.dumps(contatto, separators=(',', ':'))))
print(msgpack.unpackb(dati) == contatto)
```

```uscita
54 79
True
```

## Salvare e leggere un file MessagePack con Python {#py-msgpack-file}
sintassi: msgpack.pack(valore, file) · msgpack.Unpacker(file) · msgpack.unpack(file)
cosa: `pack` scrive nel file e si può chiamare più volte: gli oggetti si accodano uno dopo l’altro. `Unpacker` legge il file un oggetto alla volta, senza caricarlo tutto in memoria.
cerca: msgpack pack Unpacker file leggere scrivere stream flusso più oggetti accodare binario
livello: medio
vedi: md.js-msgpack-codifica

```python
import json

import msgpack

with open('dati.json', encoding='utf-8') as f:
    contatti = json.load(f)['contatti']
with open('contatti.msgpack', 'wb') as f:
    for contatto in contatti:
        msgpack.pack(contatto, f)
with open('contatti.msgpack', 'rb') as f:
    nomi = [c['nome'] for c in msgpack.Unpacker(f)]
print(len(nomi), nomi[:3])
```

```uscita
8 ['Anna', 'Marco', 'Giulia']
```

## Codificare date e tipi propri con MessagePack {#py-msgpack-tipi}
sintassi: msgpack.packb(valore, default=funzione, datetime=True) · msgpack.unpackb(dati, timestamp=3)
cosa: MessagePack non ha un tipo data. Con `datetime=True` un `datetime` con fuso diventa un timestamp; per gli altri tipi la funzione `default` li converte in qualcosa che il formato conosce.
cerca: msgpack datetime timestamp default hook tipo personalizzato data ext tipo estensione python
livello: avanzato
vedi: md.py-msgpack-codifica

`unpackb(dati, timestamp=3)` restituisce un `datetime` con fuso UTC. Con altri valori di `timestamp` si ottiene un oggetto `Timestamp` o un numero.

```python
from datetime import datetime, timezone

import msgpack

nato = datetime(1990, 5, 12, tzinfo=timezone.utc)
dati = msgpack.packb({'nome': 'Anna', 'nato': nato}, datetime=True)
print(msgpack.unpackb(dati, timestamp=3)['nato'])
print(msgpack.packb({1, 2}, default=sorted))
```

```uscita
1990-05-12 00:00:00+00:00
b'\x92\x01\x02'
```

## Codificare e decodificare MessagePack con Node {#js-msgpack-codifica}
sintassi: encode(valore) → Uint8Array · decode(dati) · decodeMulti(dati)
cosa: `encode` e `decode` di `@msgpack/msgpack` lavorano su `Uint8Array`. Per scrivere un file si passa il risultato a `writeFileSync`; per più oggetti in sequenza serve `decodeMulti`.
cerca: msgpack encode decode Uint8Array decodeMulti node npm binario serializzare file buffer javascript
concetto: formato.msgpack-codifica
livello: base
vedi: md.py-msgpack-codifica

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { decode, encode } from '@msgpack/msgpack'

const contatto = { nome: 'Anna', cognome: 'Bianchi', preferito: true, citta: null, amici: [2, 3] }
const dati = encode(contatto)
writeFileSync('contatto.msgpack', dati)
const letto = decode(readFileSync('contatto.msgpack'))
console.log(dati.length, JSON.stringify(contatto).length, letto.nome, letto.amici)
```

```uscita
54 79 Anna [ 2, 3 ]
```

## Codificare e decodificare con rmp-serde in Rust {#rust-msgpack-codifica}
sintassi: rmp_serde::to_vec_named(&valore)? · rmp_serde::from_slice::<Tipo>(&dati)?
cosa: `rmp-serde` collega MessagePack a serde: una struct con `Serialize` e `Deserialize` diventa byte e torna. `to_vec_named` conserva i nomi dei campi; `to_vec` usa un array posizionale, più piccolo.
cerca: rmp-serde rmp_serde to_vec to_vec_named from_slice serde derive messagepack rust struct binario
concetto: formato.msgpack-codifica
livello: medio
vedi: md.py-msgpack-codifica

```rust
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, PartialEq)]
struct Contatto {
    nome: String,
    preferito: bool,
}

let contatto = Contatto { nome: "Anna".into(), preferito: true };
let dati = rmp_serde::to_vec_named(&contatto)?;
let letto: Contatto = rmp_serde::from_slice(&dati)?;
println!("{} {}", dati.len(), letto == contatto);
```

```uscita
22 true
```
