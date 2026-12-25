"""Server WSGI di solo laboratorio. Porta assegnata dal sistema se si richiede 0."""
from socketserver import ThreadingMixIn
from wsgiref.simple_server import make_server, WSGIServer, WSGIRequestHandler
from argparse import ArgumentParser
import os

class Server(ThreadingMixIn,WSGIServer):
    daemon_threads = True

class Gestore(WSGIRequestHandler):
    def log_message(self,*args):
        # Evita di scrivere nei log valori di ricerca o nomi di esempio.
        pass

parser = ArgumentParser()
parser.add_argument("framework", choices=["django","flask"])
args = parser.parse_args()
if args.framework=="django":
    from servizio_django import app
else:
    from servizio_flask import app

with make_server("127.0.0.1",int(os.getenv("ATLANTE_HTTP","0")),app,Server,Gestore) as server:
    print(f"http://127.0.0.1:{server.server_port}",flush=True)
    server.serve_forever()
