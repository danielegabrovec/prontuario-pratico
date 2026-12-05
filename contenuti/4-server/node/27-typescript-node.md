---
argomento: typescript-node
titolo: TypeScript in Node
intro: Eseguire file .ts senza compilare: regole di import, sintassi che si può togliere, tsconfig adatto e controllo dei tipi con tsc.
---

## Importare un file TypeScript da un altro {#ts-node-estensione}
sintassi: import { nome } from './file.ts'
cosa: Quando Node esegue TypeScript togliendo i tipi, non riscrive i percorsi: l’import deve nominare il file vero, con l’estensione `.ts`.
cerca: import .ts estensione typescript node strip types ERR_MODULE_NOT_FOUND allowImportingTsExtensions percorso
livello: base
prova: compila
vedi: node.typescript-strip, node.ts-node-import-type

Senza l’estensione Node non trova il file: `import './utile'` funziona solo per `.js`.

```ts prepara
// file: utile.ts
export const saluta = (nome: string): string => `Ciao ${nome}`
```

```ts
import { saluta } from './utile.ts'

console.log(saluta('Anna'))
```

## Importare solo i tipi con import type {#ts-node-import-type}
sintassi: import type { Contatto } from './tipi.ts' · import { type Contatto, ... }
cosa: Node cancella i tipi ma non sa quali nomi lo sono: un import di soli tipi senza `type` cercherebbe un valore che non esiste e fallirebbe.
cerca: import type verbatimModuleSyntax tipi interface typescript node errore type only
livello: base
prova: compila
vedi: node.ts-node-estensione

```ts prepara
// file: tipi.ts
export interface Contatto {
  nome: string
  citta?: string
}
```

```ts
import type { Contatto } from './tipi.ts'

const anna: Contatto = { nome: 'Anna Bianchi', citta: 'Roma' }
console.log(anna.nome)
```

## Sostituire enum con un oggetto costante {#ts-node-enum}
sintassi: const Gruppo = { Famiglia: 'famiglia' } as const
cosa: `enum` e `namespace` generano codice, non solo tipi: Node in modalità «togli i tipi» non li accetta. Un oggetto `as const` più un tipo derivato fa lo stesso lavoro.
cerca: enum namespace erasable syntax non supportato typescript node as const alternativa transform-types
livello: medio
prova: compila
vedi: node.ts-node-classi

Con `node --experimental-transform-types` anche gli `enum` vengono tradotti, ma la sintassi cancellabile è più portabile.

```ts
const Gruppo = {
  Famiglia: 'famiglia',
  Amici: 'amici',
  Lavoro: 'lavoro',
} as const

type Gruppo = (typeof Gruppo)[keyof typeof Gruppo]

const gruppo: Gruppo = Gruppo.Amici
console.log(gruppo, Object.values(Gruppo))
```

## Scrivere una classe senza parameter properties {#ts-node-classi}
sintassi: class A { nome: string; constructor(nome: string) { this.nome = nome } }
cosa: La scorciatoia `constructor(private nome: string)` crea un campo e lo assegna: è codice, non solo tipo, e Node non la accetta. Dichiara il campo e assegnalo a mano.
cerca: parameter properties constructor private public readonly classe typescript node strip erasableSyntaxOnly
livello: medio
prova: compila
vedi: node.ts-node-enum

```ts
class Contatto {
  readonly nome: string
  #telefono: string

  constructor(nome: string, telefono: string) {
    this.nome = nome
    this.#telefono = telefono
  }

  chiama(): string {
    return `Chiamo ${this.nome} al ${this.#telefono}`
  }
}

console.log(new Contatto('Anna Bianchi', '333 000 0101').chiama())
```

## Configurare tsconfig per un progetto Node {#ts-node-tsconfig}
sintassi: "erasableSyntaxOnly": true · "noEmit": true · "module": "nodenext"
cosa: Node non controlla i tipi: lo fa `tsc --noEmit`. Queste opzioni rendono `tsc` coerente con Node, segnalando la sintassi che Node non può eseguire.
cerca: tsconfig node typescript erasableSyntaxOnly nodenext noEmit verbatimModuleSyntax allowImportingTsExtensions configurazione
livello: medio
prova: sintassi
vedi: node.ts-node-controlla

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "noEmit": true,
    "strict": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true,
    "types": ["node"]
  }
}
```

## Controllare i tipi senza compilare {#ts-node-controlla}
sintassi: npx tsc --noEmit
cosa: Per trovare gli errori di tipo lancia `tsc --noEmit` (a mano, nell’editor o nella CI): Node esegue il file anche se i tipi sono sbagliati.
cerca: tsc noEmit controllare tipi typescript errori type check ci @types/node typecheck
livello: base
prova: fermo
vedi: node.ts-node-tsconfig

Servono `typescript` e `@types/node` tra le dipendenze di sviluppo: `npm install -D typescript @types/node`.

```bash
npx tsc --noEmit
node app.ts
```
