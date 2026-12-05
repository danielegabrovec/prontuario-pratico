---
argomento: sistema
titolo: Informazioni sul sistema
intro: Servizi, sistema operativo, dischi e registro eventi: comandi di sola lettura, soprattutto per Windows.
---

## Leggere lo stato di un servizio {#get-service}
sintassi: Get-Service -Name nome
cosa: Restituisce il servizio di Windows con nome, nome visualizzato e stato (`Running`, `Stopped`…). Senza `-Name` elenca tutti i servizi.
cerca: servizio service stato running stopped windows get-service servizi spooler
livello: base
prova: esegui
vedi: ps.riavvia-servizio, ps.get-ciminstance

Su Linux e macOS `Get-Service` non esiste: usa `systemctl` o `launchctl`.

```powershell
$servizio = Get-Service -Name Spooler
$servizio.Name
$servizio.DisplayName.Length -gt 0
$servizio.Status -in 'Running', 'Stopped'
```

```uscita
Spooler
True
True
```

## Riavviare un servizio {#riavvia-servizio}
sintassi: Restart-Service -Name nome   (anche Start-Service, Stop-Service)
cosa: Ferma e riavvia il servizio indicato. Richiede una sessione di amministratore; con `-WhatIf` vedi l’effetto senza eseguirlo.
cerca: restart-service start-service stop-service riavviare servizio amministratore windows
livello: medio
prova: fermo
vedi: ps.get-service, ps.esegui-admin

Fermare un servizio di sistema può bloccare funzioni dell’intero computer: prova prima con `-WhatIf`.

```powershell
Restart-Service -Name Spooler -WhatIf
```

## Leggere informazioni sul sistema con CIM {#get-ciminstance}
sintassi: Get-CimInstance -ClassName Win32_OperatingSystem
cosa: CIM interroga le informazioni di sistema di Windows come oggetti: sistema operativo, memoria, versione, ultimo avvio. Cambia classe per leggere altro (`Win32_BIOS`, `Win32_Processor`).
cerca: cim wmi win32_operatingsystem informazioni sistema hardware memoria versione windows
livello: avanzato
prova: esegui
vedi: ps.computer-info

Sostituisce `Get-WmiObject` di Windows PowerShell, che in PowerShell 7 non c’è più.

```powershell
$sistema = Get-CimInstance -ClassName Win32_OperatingSystem
$sistema.Version -match '^\d+\.\d+\.\d+$'
$sistema.TotalVisibleMemorySize -gt 0
```

```uscita
True
True
```

## Riepilogo completo del computer {#computer-info}
sintassi: Get-ComputerInfo -Property proprietà
cosa: Raccoglie in un solo oggetto le informazioni su sistema, processore, memoria e BIOS. Dichiara le proprietà che ti servono, per non aspettare l’elenco completo.
cerca: get-computerinfo informazioni computer riepilogo sistema os versione hardware systeminfo
livello: medio
prova: fermo
vedi: ps.get-ciminstance

Il comando è lento e solo per Windows.

```powershell
Get-ComputerInfo -Property OsName, OsVersion, CsTotalPhysicalMemory
```

## Leggere il registro eventi {#get-winevent}
sintassi: Get-WinEvent -LogName Application -MaxEvents n
cosa: Legge gli eventi dei registri di Windows. Con `-MaxEvents` limiti il numero; `-FilterHashtable` filtra per livello, data o identificativo in modo molto più rapido di `Where-Object`.
cerca: eventi registro log winevent event viewer errori applicazione sistema filterhashtable
livello: avanzato
prova: fermo
vedi: ps.get-service

Alcuni registri, come Security, richiedono i diritti di amministratore.

```powershell
Get-WinEvent -LogName Application -MaxEvents 5 |
    Select-Object -Property TimeCreated, ProviderName, Id
```

## Vedere lo spazio libero sui dischi {#get-psdrive}
sintassi: Get-PSDrive -PSProvider FileSystem
cosa: Elenca le unità con spazio usato (`Used`) e libero (`Free`) in byte; dividendo per `1GB` ottieni i gigabyte.
cerca: disco spazio libero unità drive df get-psdrive gigabyte volumi memoria massa
livello: base
prova: esegui
uscita: varia
vedi: ps.dimensione-cartella

I valori arrivano in byte e cambiano a ogni esecuzione.

```powershell
Get-PSDrive -PSProvider FileSystem |
    Select-Object -Property Name, @{ n = 'LiberoGB'; e = { [math]::Round($_.Free / 1GB) } }
```

## Sapere da quanto tempo il computer è acceso {#get-uptime}
sintassi: Get-Uptime   /   Get-Uptime -Since
cosa: Restituisce il tempo trascorso dall’ultimo avvio come `TimeSpan`; con `-Since` la data e l’ora dell’avvio.
cerca: uptime avvio acceso tempo trascorso boot timespan since riavvio
livello: base
prova: esegui
vedi: ps.differenza-date

`Get-Uptime` non esiste in Windows PowerShell 5.1.

```powershell
$acceso = Get-Uptime
$acceso -gt [timespan]::Zero
(Get-Uptime -Since).Year -ge 2026
```

```uscita
True
True
```
