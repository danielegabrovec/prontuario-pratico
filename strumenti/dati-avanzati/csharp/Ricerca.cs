using System.Globalization;
using System.Text;

record Ricerca(string Termine,string Modo,int Minimo,int Massimo,int Dopo,int Limite)
{
    public static Ricerca? Leggi(IQueryCollection q)
    {
        int Intero(string k,int valore) => !q.ContainsKey(k)?valore:int.TryParse(q[k],out int n)?n:-1;
        string modo=q["modo"].FirstOrDefault()??"prefisso";
        string termine=Normalizza(q["q"].ToString().Trim());
        int min=Intero("minimo",0),max=Intero("massimo",1000000),dopo=Intero("dopo",0),n=Intero("limite",20);
        if(modo is not ("prefisso" or "contiene" or "parole" or "simile")||
           min<0||max<min||max>1000000||dopo<0||n is <1 or >100||termine.Length>80)return null;
        return new(termine,modo,min,max,dopo,n);
    }

    static string Normalizza(string s) => string.Concat(s.ToLowerInvariant().Normalize(NormalizationForm.FormD)
        .Where(c=>CharUnicodeInfo.GetUnicodeCategory(c)!=UnicodeCategory.NonSpacingMark));

    static int Distanza(string a,string b)
    {
        var x=a.EnumerateRunes().ToArray();
        var y=b.EnumerateRunes().ToArray();
        var riga=Enumerable.Range(0,y.Length+1).ToArray();
        for(int i=1;i<=x.Length;i++)
        {
            var nuova=new int[y.Length+1];
            nuova[0]=i;
            for(int j=1;j<=y.Length;j++)
                nuova[j]=Math.Min(Math.Min(nuova[j-1]+1,riga[j]+1),riga[j-1]+(x[i-1]==y[j-1]?0:1));
            riga=nuova;
        }
        return riga[^1];
    }

    bool Corrisponde(string testo)
    {
        var nome=Normalizza(testo);
        return Modo switch {
            "prefisso"=>nome.StartsWith(Termine,StringComparison.Ordinal),
            "contiene"=>nome.Contains(Termine,StringComparison.Ordinal),
            "simile"=>Distanza(nome,Termine)<=1,
            _=>Termine.Split(' ',StringSplitOptions.RemoveEmptyEntries).All(t=>nome.Split(' ').Contains(t))
        };
    }

    public IEnumerable<Articolo> Filtra(IEnumerable<Articolo> righe) =>
        righe.Where(p=>p.Id>Dopo && p.Pezzi>=Minimo && p.Pezzi<=Massimo && Corrisponde(p.Nome))
             .OrderBy(p=>p.Id).Take(Limite);
}
