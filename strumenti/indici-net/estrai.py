"""Solo firme dal kit di riferimento .NET e dalle dipendenze esplicite di Indici.csproj."""
import json
import os
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[2]


def estrai(dotnet):
    packs = Path(os.environ["ProgramFiles"]) / "dotnet/packs"
    cache = Path.home() / ".nuget/packages"
    for ver in ("8.0.34", "10.0.16", "11.0.1"):
        target = "net" + ver.split(".")[0] + ".0"
        core = packs / "Microsoft.NETCore.App.Ref" / ver / "ref" / target
        asp = packs / "Microsoft.AspNetCore.App.Ref" / ver / "ref" / target
        ef = [cache / ("microsoft.entityframeworkcore" + suffix.lower()) / ver / "lib" /
              ("net10.0" if suffix == ".Abstractions" and ver == "11.0.1" else target) /
              ("Microsoft.EntityFrameworkCore" + suffix + ".xml")
              for suffix in ("", ".Relational", ".Abstractions")]
        dotnet("cs", "C# · librerie .NET", ver, sorted(core.glob("System*.xml")),
               "https://learn.microsoft.com/dotnet/api/")
        dotnet("aspnet", "ASP.NET Core", ver, sorted(asp.glob("Microsoft.AspNetCore*.xml")),
               "https://learn.microsoft.com/aspnet/core/")
        dotnet("efcore", "EF Core · dati relazionali", ver, ef,
               "https://learn.microsoft.com/ef/core/")


if __name__ == "__main__":
    f = runpy.run_path(str(ROOT / "strumenti/indici-api.py"))
    estrai(f["dotnet"])
    file = ROOT / "registro/api.json"
    nuovi = {x["id"] for x in f["indici"]}
    prima = json.loads(file.read_text(encoding="utf8"))
    dati = [x for x in prima if x["id"] not in nuovi] + f["indici"]
    file.write_text(json.dumps(dati, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
