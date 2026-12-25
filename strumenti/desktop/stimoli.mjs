// Riproduce l'azione spiegata nella scheda senza dipendere dal mouse fisico.
const azioni={
  "saluto": "Conferma.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nCognome.Text = \"\";\nConferma.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));",
  "intero": "Verifica.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nCampo.Text = \"0\";\nVerifica.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nCampo.Text = \"abc\";\nVerifica.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));",
  "contatore": "Conteggio.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nConteggio.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));",
  "una-volta": "Avvia.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nAvvia.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));",
  "svuota": "Azzera.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));",
  "conferma": "Prosegui.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));\nSpunta.IsChecked = true;\nProsegui.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));"
}

export function stimoli(id,wpf){
  const k=id.split('.')[1]
  if(k==='segnaposto'&&wpf)return 'Campo.Text = "Ada";\nCampo.Clear();'
  if(k==='esempio')return `var tasto = (Button)Content!;
tasto.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
Console.WriteLine(${wpf?'tasto.Content':'Title'});`
  // In Avalonia TextChanged è accodato al dispatcher.
  if(k==='filtro-live')return `foreach (var testo in new[] { "an", "zz", "" })
{
    Ricerca.Text = testo;
    ${wpf?'':'Avalonia.Threading.Dispatcher.UIThread.RunJobs();'}
    Console.WriteLine(Elenco.Items.Count);
}`
  return azioni[k]||''
}
