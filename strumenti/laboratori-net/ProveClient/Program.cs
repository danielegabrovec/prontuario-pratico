using Magazzino;

var vm = new Catalogo();
var eventi = new List<string?>();
vm.PropertyChanged += (_, e) => eventi.Add(e.PropertyName);
await vm.Scarica();
if (vm.Totale != "3 articoli · 12,40 EUR") throw new Exception(vm.Stato);
vm.Filtro = "PEN";
if (vm.Righe != "Penna · 2 pz" || !vm.Totale.EndsWith("2,40 EUR")) throw new Exception(vm.Totale);
vm.Filtro = "Gomma";
vm.Disponibili = true;
if (vm.Righe != "") throw new Exception("Filtro");
vm.Azzera.Execute(null);
if (!vm.Righe.Contains("Gomma") || !eventi.Contains("Totale")) throw new Exception("Comando");
Environment.SetEnvironmentVariable("Porta", "fuori intervallo");
await vm.Scarica();
if (!vm.Stato.StartsWith("Aggiornamento fallito") || !vm.Righe.Contains("Penna"))
    throw new Exception("Recupero");
Console.WriteLine("Client · lettura, filtri, notifiche, comando, errore OK");
