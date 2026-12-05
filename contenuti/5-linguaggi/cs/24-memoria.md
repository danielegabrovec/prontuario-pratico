---
argomento: memoria
titolo: Memoria, Span e riferimenti
intro: Span, ReadOnlySpan, stackalloc, Memory, ArrayPool, ref e struct di tipo ref, più qualche cenno al garbage collector.
---

## Guardare una parte di un array con Span {#span-slice}
sintassi: Span<T> parte = array.AsSpan(inizio, lunghezza);
cosa: `Span<T>` è una finestra su memoria esistente: non copia niente, e scrivere nella finestra modifica l’array originale.
cerca: Span AsSpan slice finestra array senza copia sottoarray memoria Span<T> allocazioni
livello: medio
vedi: cs.span-testo, cs.span-copia

Uno `Span` vive solo nello stack: non si può mettere in un campo di classe né usare attraverso un `await`.

```csharp
int[] numeri = [1, 2, 3, 4, 5];
Span<int> parte = numeri.AsSpan(1, 3);
parte[0] = 99;
Console.WriteLine(string.Join(",", numeri));
Console.WriteLine(parte.Length);
```

```uscita
1,99,3,4,5
3
```

## Leggere un testo senza creare sottostringhe {#span-testo}
sintassi: ReadOnlySpan<char> parte = testo.AsSpan(inizio, lunghezza);
cosa: `ReadOnlySpan<char>` permette di tagliare e analizzare una stringa senza allocare nuove stringhe; `int.Parse` e gli altri metodi lo accettano.
cerca: ReadOnlySpan char AsSpan Substring senza allocazione parsing testo slice indice IndexOf
livello: avanzato
vedi: cs.span-slice, cs.span-formatta

Una `string` si converte da sola in `ReadOnlySpan<char>`; per tornare a una stringa chiama `ToString()`.

```csharp
ReadOnlySpan<char> riga = "Anna;Roma;1990";
int primo = riga.IndexOf(';');
ReadOnlySpan<char> nome = riga[..primo];
int anno = int.Parse(riga[^4..]);
Console.WriteLine($"{nome} {anno}");
```

```uscita
Anna 1990
```

## Copiare, riempire e svuotare con Span {#span-copia}
sintassi: sorgente.CopyTo(destinazione) · span.Fill(valore) · span.Clear()
cosa: `CopyTo`, `Fill` e `Clear` lavorano su blocchi di memoria in modo molto efficiente, anche solo su una fetta della destinazione.
cerca: CopyTo Fill Clear Span copiare riempire azzerare blocco memoria slice Array.Copy
livello: medio
vedi: cs.span-slice

```csharp
Span<int> destinazione = new int[5];
destinazione.Fill(7);
new[] { 1, 2 }.CopyTo(destinazione);
destinazione[3..].Clear();
Console.WriteLine(string.Join(",", destinazione.ToArray()));
```

```uscita
1,2,7,0,0
```

## Allocare nello stack con stackalloc {#span-stackalloc}
sintassi: Span<T> buffer = stackalloc T[n];
cosa: `stackalloc` riserva un piccolo array nello stack: nessuna allocazione sull’heap e nessun lavoro per il garbage collector; sparisce alla fine del metodo.
cerca: stackalloc stack heap buffer temporaneo senza allocazioni Span alloca array piccolo
livello: avanzato
vedi: cs.span-formatta, cs.memoria-arraypool

Usalo solo per buffer piccoli (poche centinaia di byte): lo stack ha poco spazio e troppo `stackalloc` ferma il programma.

```csharp
Span<int> buffer = stackalloc int[4];
for (int i = 0; i < buffer.Length; i++)
    buffer[i] = i * i;
Console.WriteLine(string.Join(",", buffer.ToArray()));
```

```uscita
0,1,4,9
```

## Formattare un numero senza creare stringhe {#span-formatta}
sintassi: numero.TryFormat(buffer, out int scritti)
cosa: `TryFormat` scrive il numero direttamente in un buffer di caratteri: si evita la stringa intermedia di `ToString()`.
cerca: TryFormat Span char buffer formattare numero senza allocazione ISpanFormattable stackalloc
livello: avanzato
vedi: cs.span-stackalloc

```csharp
Span<char> buffer = stackalloc char[16];
123456.TryFormat(buffer, out int scritti);
Console.WriteLine(buffer[..scritti].ToString());
```

```uscita
123456
```

## Conservare memoria in un campo con Memory {#memoria-memory}
sintassi: Memory<T> memoria = array; memoria.Span
cosa: `Memory<T>` è la versione di `Span<T>` che può stare in campi, collezioni e metodi `async`; la proprietà `.Span` dà la finestra per leggere e scrivere.
cerca: Memory<T> ReadOnlyMemory AsMemory Span async campo classe finestra memoria heap
livello: avanzato
vedi: cs.span-slice

```csharp
Memory<int> memoria = new int[] { 1, 2, 3, 4 };
Memory<int> meta = memoria[..2];
meta.Span[0] = 100;
Console.WriteLine(string.Join(",", memoria.ToArray()));
```

```uscita
100,2,3,4
```

## Riusare grandi array con ArrayPool {#memoria-arraypool}
sintassi: ArrayPool<T>.Shared.Rent(n) · ArrayPool<T>.Shared.Return(array)
cosa: `Rent` presta un array da un pool condiviso e `Return` lo restituisce: per buffer grandi e frequenti evita nuove allocazioni e lavoro al garbage collector.
cerca: ArrayPool Rent Return pool buffer riuso array grandi allocazioni prestazioni System.Buffers
livello: avanzato
vedi: cs.span-stackalloc

L’array prestato può essere più lungo di quello chiesto e contiene dati vecchi: usa solo la parte che ti serve.

```csharp
using System.Buffers;

byte[] buffer = ArrayPool<byte>.Shared.Rent(1024);
try
{
    Console.WriteLine(buffer.Length >= 1024);
}
finally
{
    ArrayPool<byte>.Shared.Return(buffer);
}
```

```uscita
True
```

## Lavorare su un elemento con un ref locale {#memoria-ref-locale}
sintassi: ref int x = ref array[i];
cosa: Una variabile `ref` è un alias di un’altra posizione di memoria: scrivere nell’alias cambia direttamente l’elemento dell’array, senza copie.
cerca: ref local variabile riferimento alias elemento array senza copia
livello: avanzato
vedi: cs.memoria-ref-return

```csharp
int[] numeri = [10, 20, 30];
ref int secondo = ref numeri[1];
secondo = 99;
Console.WriteLine(string.Join(",", numeri));
```

```uscita
10,99,30
```

## Restituire un riferimento con ref return {#memoria-ref-return}
sintassi: static ref int Nome(int[] a) { return ref a[i]; }
cosa: Un metodo `ref` restituisce l’elemento stesso e non una copia: chi lo chiama può modificarlo sul posto.
cerca: ref return restituire riferimento elemento modificare sul posto ref locals metodo ref
livello: avanzato
vedi: cs.memoria-ref-locale

Non si può restituire un riferimento a una variabile locale del metodo: sparirebbe alla sua fine.

```csharp
int[] punteggi = [10, 20, 30];
ref int migliore = ref Massimo(punteggi);
migliore = 0;
Console.WriteLine(string.Join(",", punteggi));

static ref int Massimo(int[] valori)
{
    int posizione = 0;
    for (int i = 1; i < valori.Length; i++)
        if (valori[i] > valori[posizione]) posizione = i;
    return ref valori[posizione];
}
```

```uscita
10,20,0
```

## Definire una ref struct {#memoria-ref-struct}
sintassi: ref struct Nome { … }
cosa: Una `ref struct` vive solo nello stack e può contenere uno `Span<T>`: non si può mettere in un campo di classe, né in una collezione, né attraverso un `await`.
cerca: ref struct Span campo stack only ref-like boxing divieto
livello: avanzato
vedi: cs.span-testo

`Span<T>` stesso è una `ref struct`: è il motivo per cui ha quei limiti.

```csharp
var lettore = new Lettore("Anna;Roma");
Console.WriteLine(lettore.Prima(';').ToString());

ref struct Lettore
{
    private readonly ReadOnlySpan<char> _testo;
    public Lettore(string testo) => _testo = testo;
    public ReadOnlySpan<char> Prima(char sep) => _testo[.._testo.IndexOf(sep)];
}
```

```uscita
Anna
```

## Misurare la memoria e il garbage collector {#memoria-gc}
sintassi: GC.GetTotalMemory(forzaRaccolta) · GC.GetGeneration(oggetto) · GC.Collect()
cosa: Il garbage collector libera da solo gli oggetti non più raggiungibili; `GetTotalMemory` e `GetGeneration` servono a osservarlo, `Collect` solo a fare prove.
cerca: GC Collect GetTotalMemory CollectionCount garbage collector memoria heap generazioni misurare
livello: avanzato
vedi: cs.memoria-arraypool

Gli oggetti molto grandi (da circa 85 KB) vanno nel «large object heap», contato come generazione 2. Nel codice vero evita `GC.Collect()` e per liberare file e connessioni usa `using`, non il GC.

```csharp
long prima = GC.GetTotalMemory(true);
var grande = new byte[10_000_000];
long durante = GC.GetTotalMemory(false);
Console.WriteLine(durante - prima >= 10_000_000);
Console.WriteLine(GC.GetGeneration(grande));
```

```uscita
True
2
```
