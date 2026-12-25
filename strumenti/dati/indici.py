"""Le versioni delle firme sono quelle dei driver, non quelle dei server."""
import json
from pathlib import Path
import runpy
import subprocess

ROOT = Path(__file__).resolve().parents[2]


def estrai(scrivi, dotnet):
    cache = Path.home()/".nuget/packages"
    for cat, libreria, pacchetto, versione, target, fonte in [
        ("pg", "Npgsql", "npgsql", "10.0.4", 10, "https://www.npgsql.org/doc/"),
        ("mysql", "MySqlConnector", "mysqlconnector", "3.0.0", 10, "https://mysqlconnector.net/api/"),
        ("sqlserver", "Microsoft.Data.SqlClient", "microsoft.data.sqlclient", "8.0.0", 10,
         "https://learn.microsoft.com/dotnet/api/microsoft.data.sqlclient"),
        ("sqlite", "Microsoft.Data.Sqlite", "microsoft.data.sqlite.core", "10.0.16", 8,
         "https://learn.microsoft.com/dotnet/standard/data/sqlite/"),
        ("redis", "StackExchange.Redis", "stackexchange.redis", "3.6.0", 10,
         "https://stackexchange.github.io/StackExchange.Redis/"),
        ("mongo", "MongoDB.Driver", "mongodb.driver", "3.14.2", 6,
         "https://www.mongodb.com/docs/drivers/csharp/current/")]:
        file = cache/pacchetto/versione/"lib"/f"net{target}.0"/(libreria+".xml")
        dotnet(cat, libreria, versione, [file], fonte)
    for modulo in json.loads(subprocess.check_output(["node", str(ROOT/"strumenti/dati/indici.mjs")])):
        scrivi(*modulo)


if __name__ == "__main__":
    f = runpy.run_path(str(ROOT/"strumenti/indici-api.py"))
    estrai(f["scrivi"], f["dotnet"])
    file = ROOT/"registro/api.json"
    nuovi = {x["id"] for x in f["indici"]}
    prima = json.loads(file.read_text(encoding="utf8"))
    dati = [x for x in prima if x["id"] not in nuovi] + f["indici"]
    file.write_text(json.dumps(dati, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
