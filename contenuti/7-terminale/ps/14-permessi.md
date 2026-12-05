---
argomento: permessi
titolo: Permessi e amministratore
intro: Leggere e cambiare i permessi di un file e avviare PowerShell con i diritti di amministratore.
---

## Leggere i permessi di un file {#get-acl}
sintassi: Get-Acl -Path file
cosa: Restituisce l’elenco di controllo degli accessi (ACL) del file: il proprietario in `Owner` e le regole in `Access`. Il cmdlet esiste solo su Windows.
cerca: acl permessi accessi proprietario owner get-acl diritti file windows
livello: medio
prova: esegui
vedi: ps.set-acl, ps.sola-lettura

Su Linux e macOS i permessi si leggono con il programma `ls -l`.

```powershell prepara
Set-Content -Path note.txt -Value 'x'
```

```powershell
$acl = Get-Acl -Path note.txt
$acl.Access.Count -gt 0
$null -ne $acl.Owner
```

```uscita
True
True
```

## Cambiare i permessi di un file {#set-acl}
sintassi: Set-Acl -Path file -AclObject $acl
cosa: Applica a un file l’ACL modificata: si legge con `Get-Acl`, si aggiunge una regola con `AddAccessRule` e si salva con `Set-Acl`.
cerca: set-acl permessi modificare regola accesso chmod icacls fileSystemAccessRule diritti
concetto: shell.permessi
livello: avanzato
prova: fermo
vedi: ps.get-acl

Cambiare i permessi sbagliati può togliere l’accesso a te stesso: prova prima su un file di prova.

```powershell
$acl = Get-Acl -Path report.txt
$regola = [System.Security.AccessControl.FileSystemAccessRule]::new('Utenti', 'Read', 'Allow')
$acl.AddAccessRule($regola)
Set-Acl -Path report.txt -AclObject $acl
```

## Rendere un file di sola lettura {#sola-lettura}
sintassi: Set-ItemProperty -Path file -Name IsReadOnly -Value $true
cosa: Imposta o toglie l’attributo di sola lettura. È il modo più semplice per proteggere un file da modifiche accidentali.
cerca: readonly sola lettura attributo proteggere file isreadonly set-itemproperty
concetto: file.sola-lettura
livello: base
prova: esegui
vedi: ps.get-acl

Un file di sola lettura non si scrive né si cancella con un semplice `Remove-Item`: serve `-Force`.

```powershell
Set-Content -Path config.txt -Value 'a'
Set-ItemProperty -Path config.txt -Name IsReadOnly -Value $true
(Get-Item -Path config.txt).IsReadOnly
Set-ItemProperty -Path config.txt -Name IsReadOnly -Value $false
(Get-Item -Path config.txt).IsReadOnly
```

```uscita
True
False
```

## Eseguire un comando come amministratore {#esegui-admin}
sintassi: Start-Process pwsh -Verb RunAs
cosa: Apre una nuova finestra di PowerShell con i diritti di amministratore, dopo la conferma di Windows. Non puoi alzare i privilegi della sessione già aperta.
cerca: amministratore admin runas elevare privilegi sudo uac windows eseguire come
livello: medio
prova: fermo
vedi: ps.get-acl

Per sapere se la sessione è già elevata controlla che `IsInRole` di `WindowsPrincipal` valga `$true` per il ruolo Administrator.

```powershell
Start-Process -FilePath pwsh -Verb RunAs
```
