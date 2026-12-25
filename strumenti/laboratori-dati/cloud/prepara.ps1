# Solo sul progetto locale isolato indicato nella guida.
$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath 'supabase/config.toml')) { throw 'Eseguire dalla radice estratta.' }
$stato = supabase status -o json 2>$null | ConvertFrom-Json
if ($stato.API_URL -ne 'http://127.0.0.1:58421') {throw 'Servizio inatteso'}
foreach ($nome in 'db','kong') {
    $porte = docker port "supabase_${nome}_atlante-prontuario-25d"
    if (!$porte -or ($porte | Where-Object {$_ -notmatch ' -> 127\.0\.0\.1:'})) {throw 'Verificare il vincolo di loopback'}
}
# La CLI 2.101 prepara un solo comando SQL. Racchiudiamo lo schema nel blocco DO.
$percorso = [IO.Path]::GetTempFileName()
try {
    $testo = (Get-Content cloud/crea.sql -Raw -Encoding utf8).Replace('begin;','do $atlante$ begin').Replace('commit;','end $atlante$;')
    $testo | Set-Content -LiteralPath $percorso -Encoding ascii
    foreach ($f in $percorso,'cloud/prefisso.sql','cloud/permessi.sql','cloud/concedi.sql') {
        supabase db query --local --file $f
        if ($LASTEXITCODE -ne 0) {throw "Schema non creato, controllare il primo errore."}
    }
    supabase db advisors --local --level warn
} finally {
    [IO.File]::Delete($percorso)
}
