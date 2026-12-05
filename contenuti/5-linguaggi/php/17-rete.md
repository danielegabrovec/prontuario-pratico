---
argomento: rete
titolo: Richiesta e risposta HTTP
intro: Leggere parametri e JSON in ingresso, proteggere l’HTML, rispondere con JSON.
---

## Leggere i parametri della richiesta {#get-post}
sintassi: $_GET['chiave'] · $_POST['chiave'] · filter_input()
cosa: `$_GET` contiene i parametri dell’indirizzo (`?pagina=2`), `$_POST` i campi di un form. Il client può inviare anche array: controlla il tipo prima di usarli.
cerca: query string parametri form get post input richiesta filter_input
concetto: rete.query-richiesta
livello: medio
vedi: php.htmlspecialchars

Con `?cerca[]=x` il valore di `$_GET['cerca']` diventa un array, e un codice che si aspetta un testo si rompe.

```php
<?php
$pagina = filter_input(INPUT_GET, 'pagina', FILTER_VALIDATE_INT) ?: 1;
$cerca = $_GET['cerca'] ?? '';
if (!is_string($cerca)) {
    http_response_code(400);
    exit('Parametro non valido');
}
echo "Pagina $pagina, ricerca: " . htmlspecialchars($cerca) . PHP_EOL;
```

## Mostrare un testo nell’HTML in sicurezza {#htmlspecialchars}
sintassi: htmlspecialchars($testo, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
cosa: Trasforma `<`, `>`, `&` e gli apici in entità HTML. Va applicata a ogni testo che arriva dall’esterno prima di stamparlo in una pagina, contro l’XSS.
cerca: xss escape html entità sanitizzare sicurezza output
concetto: sicurezza.escape-html
livello: medio

Protegge solo il contesto HTML: dentro JavaScript, URL o SQL servono altri strumenti, come le query preparate.

```php
<?php
$commento = '<b>ciao</b> & "grazie"';
echo htmlspecialchars($commento, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . PHP_EOL;
```

```uscita
&lt;b&gt;ciao&lt;/b&gt; &amp; &quot;grazie&quot;
```

## Rispondere con JSON {#risposta-json}
sintassi: header('Content-Type: application/json'); echo json_encode($dati);
cosa: Imposta il tipo del contenuto, il codice di stato e scrive il JSON. Senza l’intestazione il client riceve `text/html`.
cerca: json_encode header content-type api rest risposta codice stato
concetto: rete.risposta-json
livello: medio
vedi: php.json-entrata

`header` va chiamata prima di qualsiasi output. `JSON_THROW_ON_ERROR` fa lanciare `JsonException` invece di restituire `false`.

```php
<?php
header('Content-Type: application/json; charset=utf-8');
http_response_code(200);
$contatti = [['nome' => 'Anna Bianchi', 'gruppo' => 'Famiglia']];
echo json_encode($contatti, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
```

## Leggere il JSON inviato dal client {#json-entrata}
sintassi: json_decode(file_get_contents('php://input'), true)
cosa: Il corpo di una richiesta JSON non arriva in `$_POST`: si legge da `php://input` e si decodifica. Con `true` ottieni array associativi invece di oggetti.
cerca: php://input json_decode corpo richiesta api body decodificare
concetto: rete.json-entrata
livello: avanzato
vedi: php.risposta-json

Se il JSON è valido ma non è un oggetto, per esempio `5`, `$dati` non è un array: verifica con `is_array($dati)`.

```php
<?php
$grezzo = file_get_contents('php://input');
try {
    $dati = json_decode($grezzo, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException) {
    http_response_code(400);
    exit('JSON non valido');
}
echo 'Ciao ' . ($dati['nome'] ?? 'ospite');
```
