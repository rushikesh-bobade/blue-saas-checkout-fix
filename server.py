from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os, re, uuid
os.chdir(Path(__file__).resolve().parent / 'website')
class Handler(SimpleHTTPRequestHandler):
    def reply(self, status, data):
        payload = json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204); self.end_headers(); return
        super().do_GET()
    def do_POST(self):
        if self.path != '/api/checkout': return self.reply(404, {'error':'Unknown endpoint'})
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0 < size <= 4096: raise ValueError()
            d=json.loads(self.rfile.read(size))
            if not isinstance(d,dict): raise ValueError()
            if not all(isinstance(d.get(k),str) and d[k].strip() for k in ('name','email','company')): raise ValueError()
            if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',d['email']) or d.get('consent')!='on': raise ValueError()
        except (ValueError,TypeError,UnicodeError): return self.reply(400, {'error':'Check required contact details and consent.'})
        if d['email']=='retry@example.test': return self.reply(503, {'error':'Service temporarily unavailable. Please retry.'})
        self.reply(200, {'reference':'BS-'+uuid.uuid4().hex[:8].upper()})
if __name__=='__main__':
    print('Open http://127.0.0.1:8765',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
