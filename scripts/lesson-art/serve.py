"""3Dアイコンの書き出し用サーバー。ブラウザが描いた画像を public/art に保存する"""
import os, re, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
MODULES = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "node_modules")


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split("?")[0]
        if path.startswith("/node_modules/three/") and ".." not in path:
            return os.path.join(MODULES, path[len("/node_modules/"):])
        return os.path.join(HERE, os.path.basename(path) or "index.html")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        name = os.path.basename(self.path)
        ok = re.fullmatch(r"[a-z0-9-]+\.webp", name)
        if ok:
            with open(os.path.join(ROOT, "public", "art", name), "wb") as f:
                f.write(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204 if ok else 400)
        self.end_headers()


ThreadingHTTPServer(("127.0.0.1", 8792), Handler).serve_forever()
