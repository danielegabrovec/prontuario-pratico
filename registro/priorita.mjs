// Percorsi principali condivisi dall'indice e dai filtri. Non dipendono dalla cronologia.
export const percorsiPrincipali = [
  { id:'python', titolo:'Python', cataloghi:['py','tkinter','qml','pyside','pyqt','fastapi','sqlite'] },
  { id:'rust', titolo:'Rust e API', cataloghi:['rust','axum','tokio','http','gpui','slint','cargo'] },
  { id:'cpp', titolo:'C++ e Qt 6', cataloghi:['cpp','qt','qml','cmake','compilatori'] },
  { id:'dotnet', titolo:'C# e .NET', cataloghi:['cs','aspnet','avalonia','maui','blazor','razor','wpf','efcore','dotnet'] },
  { id:'web', titolo:'Web ed Electron', cataloghi:['js','ts','html','css','react','node','next','electron','dom','jsx','tsx'] },
  { id:'dati', titolo:'Database', cataloghi:['pg','supabase','sqlite','mysql','sqlserver','redis','mongo','sql','dbcodice'] }
]
export const gruppoDi = id => percorsiPrincipali.find(g=>g.id===id)
export function nelGruppo(cat,id){
  return !id || !!gruppoDi(id)?.cataloghi.includes(cat)
}
