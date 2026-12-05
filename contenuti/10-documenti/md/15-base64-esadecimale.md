---
argomento: base64-esadecimale
titolo: Base64 ed esadecimale
intro: Trasformare byte in testo e viceversa, in C#, Java, Rust e Go. Per Python e JavaScript le voci sono già nei cataloghi `py`, `js` e `node`.
---

## Codificare e decodificare Base64 in C# {#cs-base64}
sintassi: Convert.ToBase64String(byte) · Convert.FromBase64String(testo) · Base64Url.EncodeToString(byte)
cosa: Base64 scrive dei byte con 64 caratteri di testo, per metterli in JSON, email o URL. In C# si usa `Convert`. La variante «URL» sostituisce `+` e `/` con `-` e `_` e toglie il `=` finale.
cerca: Convert ToBase64String FromBase64String Base64Url csharp dotnet codificare decodificare byte testo encode decode
concetto: sicurezza.base64
livello: base
da: .NET 9
vedi: md.java-base64, md.rust-base64, md.go-base64, py.base64-base, py.base64-urlsafe, js.bin-buffer-base64, js.bin-btoa-atob, node.buffer-base64

```csharp
using System.Buffers.Text;
using System.Text;

var base64 = Convert.ToBase64String(Encoding.UTF8.GetBytes("Ciao, rubrica!"));
Console.WriteLine(base64);
Console.WriteLine(Encoding.UTF8.GetString(Convert.FromBase64String(base64)));
byte[] binari = [0xfb, 0xff, 0xfe];
Console.WriteLine($"{Convert.ToBase64String(binari)} {Base64Url.EncodeToString(binari)}");
```

```uscita
Q2lhbywgcnVicmljYSE=
Ciao, rubrica!
+//+ -__-
```

## Scrivere byte in esadecimale in C# {#cs-hex}
sintassi: Convert.ToHexString(byte) · Convert.ToHexStringLower(byte) · Convert.FromHexString(testo)
cosa: `ToHexString` scrive ogni byte come due cifre esadecimali, in maiuscolo; `ToHexStringLower` in minuscolo. `FromHexString` fa il percorso inverso e lancia un’eccezione se il testo non è valido.
cerca: Convert ToHexString ToHexStringLower FromHexString csharp esadecimale hex byte testo hash dotnet
concetto: numero.esadecimale
livello: base
da: .NET 9
vedi: md.java-hex, md.rust-hex, md.go-hex, py.io-hex, js.bin-esadecimale, node.buffer-hex

```csharp
using System.Text;

var byteTesto = Encoding.UTF8.GetBytes("Città");
var esadecimale = Convert.ToHexStringLower(byteTesto);
Console.WriteLine(esadecimale);
Console.WriteLine(Encoding.UTF8.GetString(Convert.FromHexString(esadecimale)));
```

```uscita
43697474c3a0
Città
```

## Codificare e decodificare Base64 in Java {#java-base64}
sintassi: Base64.getEncoder().encodeToString(byte) · Base64.getDecoder().decode(testo) · Base64.getUrlEncoder()
cosa: La classe `java.util.Base64` ha tre coppie codificatore/decodificatore: normale, `getUrlEncoder` (con `-` e `_`) e `getMimeEncoder` (righe da 76 caratteri). `withoutPadding()` toglie i `=` finali.
cerca: java util Base64 getEncoder getDecoder getUrlEncoder withoutPadding codificare decodificare byte encode decode
concetto: sicurezza.base64
livello: base
vedi: md.cs-base64, md.rust-base64, md.go-base64, py.base64-base, js.bin-buffer-base64, node.buffer-base64

```java
import java.nio.charset.StandardCharsets;
import java.util.Base64;

var base64 = Base64.getEncoder().encodeToString("Ciao, rubrica!".getBytes(StandardCharsets.UTF_8));
System.out.println(base64);
System.out.println(new String(Base64.getDecoder().decode(base64), StandardCharsets.UTF_8));
var binari = new byte[] {(byte) 0xfb, (byte) 0xff, (byte) 0xfe};
System.out.println(Base64.getEncoder().encodeToString(binari) + " "
    + Base64.getUrlEncoder().withoutPadding().encodeToString(binari));
```

```uscita
Q2lhbywgcnVicmljYSE=
Ciao, rubrica!
+//+ -__-
```

## Scrivere byte in esadecimale in Java {#java-hex}
sintassi: HexFormat.of().formatHex(byte) · HexFormat.of().parseHex(testo) · .withUpperCase()
cosa: `HexFormat` (dal JDK 17) scrive i byte in esadecimale minuscolo e li rilegge con `parseHex`. Con `withUpperCase()` passa al maiuscolo, con `withDelimiter(":")` mette un separatore tra i byte.
cerca: java HexFormat formatHex parseHex withUpperCase withDelimiter esadecimale hex byte
concetto: numero.esadecimale
livello: base
da: Java 17
vedi: md.cs-hex, md.rust-hex, md.go-hex, py.io-hex, js.bin-esadecimale, node.buffer-hex

```java
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

var esadecimale = HexFormat.of().formatHex("Città".getBytes(StandardCharsets.UTF_8));
System.out.println(esadecimale);
System.out.println(new String(HexFormat.of().parseHex(esadecimale), StandardCharsets.UTF_8));
System.out.println(HexFormat.ofDelimiter(":").withUpperCase().formatHex(new byte[] {10, (byte) 255, 16}));
```

```uscita
43697474c3a0
Città
0A:FF:10
```

## Codificare e decodificare Base64 in Rust {#rust-base64}
sintassi: use base64::{engine::general_purpose::STANDARD, Engine}; · STANDARD.encode(byte) · STANDARD.decode(testo)?
cosa: Il crate `base64` ragiona per «motori»: `STANDARD`, `URL_SAFE`, `URL_SAFE_NO_PAD`. Il trait `Engine` va importato per avere `encode` e `decode`; `decode` restituisce un `Result` con i byte.
cerca: base64 crate rust Engine STANDARD URL_SAFE_NO_PAD encode decode byte cargo add codificare
concetto: sicurezza.base64
livello: base
vedi: md.cs-base64, md.java-base64, md.go-base64, py.base64-base, js.bin-buffer-base64, node.buffer-base64

```rust
use base64::engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD};
use base64::Engine;

let base64 = STANDARD.encode("Ciao, rubrica!");
println!("{base64}");
println!("{}", String::from_utf8(STANDARD.decode(&base64)?)?);
let binari = [0xfb, 0xff, 0xfe];
println!("{} {}", STANDARD.encode(binari), URL_SAFE_NO_PAD.encode(binari));
```

```uscita
Q2lhbywgcnVicmljYSE=
Ciao, rubrica!
+//+ -__-
```

## Scrivere byte in esadecimale in Rust {#rust-hex}
sintassi: hex::encode(byte) · hex::decode(testo)? · hex::encode_upper(byte)
cosa: Il crate `hex` converte byte in testo esadecimale minuscolo (`encode`) o maiuscolo (`encode_upper`) e viceversa (`decode`, che restituisce un `Result`). Senza il crate: `format!("{:02x}", byte)`.
cerca: hex crate rust encode decode encode_upper esadecimale byte formato 02x cargo add
concetto: numero.esadecimale
livello: base
vedi: md.cs-hex, md.java-hex, md.go-hex, py.io-hex, js.bin-esadecimale, node.buffer-hex

```rust
let esadecimale = hex::encode("Città");
println!("{esadecimale}");
println!("{}", String::from_utf8(hex::decode(&esadecimale)?)?);
println!("{}", hex::encode_upper([10u8, 255, 16]));
```

```uscita
43697474c3a0
Città
0AFF10
```

## Codificare e decodificare Base64 in Go {#go-base64}
sintassi: base64.StdEncoding.EncodeToString(byte) · base64.StdEncoding.DecodeString(testo) · base64.RawURLEncoding
cosa: Il pacchetto `encoding/base64` ha quattro codifiche: `StdEncoding`, `URLEncoding` e le versioni `Raw…` senza i `=` finali. `DecodeString` restituisce i byte e un errore.
cerca: go golang encoding base64 StdEncoding URLEncoding RawURLEncoding EncodeToString DecodeString codificare byte encode
concetto: sicurezza.base64
livello: base
vedi: md.cs-base64, md.java-base64, md.rust-base64, py.base64-base, js.bin-buffer-base64, node.buffer-base64

```go
import (
	"encoding/base64"
	"fmt"
)

base := base64.StdEncoding.EncodeToString([]byte("Ciao, rubrica!"))
testo, err := base64.StdEncoding.DecodeString(base)
fmt.Println(base, string(testo), err)
binari := []byte{0xfb, 0xff, 0xfe}
fmt.Println(base64.StdEncoding.EncodeToString(binari), base64.RawURLEncoding.EncodeToString(binari))
```

```uscita
Q2lhbywgcnVicmljYSE= Ciao, rubrica! <nil>
+//+ -__-
```

## Scrivere byte in esadecimale in Go {#go-hex}
sintassi: hex.EncodeToString(byte) · hex.DecodeString(testo) · hex.Dump(byte)
cosa: `encoding/hex` scrive i byte in esadecimale minuscolo e li rilegge con `DecodeString`. `hex.Dump` produce l’elenco classico con indirizzi, byte e testo, utile per guardare dentro un file.
cerca: go golang encoding hex EncodeToString DecodeString Dump esadecimale byte hexdump
concetto: numero.esadecimale
livello: base
vedi: md.cs-hex, md.java-hex, md.rust-hex, py.io-hex, js.bin-esadecimale, node.buffer-hex, go.io-hexdump

```go
import (
	"encoding/hex"
	"fmt"
)

esadecimale := hex.EncodeToString([]byte("Città"))
originale, err := hex.DecodeString(esadecimale)
fmt.Println(esadecimale, string(originale), err)
fmt.Print(hex.Dump([]byte("Ciao, rubrica!")))
```

```uscita
43697474c3a0 Città <nil>
00000000  43 69 61 6f 2c 20 72 75  62 72 69 63 61 21        |Ciao, rubrica!|
```
