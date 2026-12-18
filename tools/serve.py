"""The site on this computer, answering as the live one does: a page's path (/illustrations/fanart/2026/09, /goods…)
gets index.html, as Cloudflare's rewrite rule does on the live site (tools/README.md: 網址); files are served as they
are. A link-preview crawler (Facebook's, X's…: its user agent) gets a work's, book's or goods' preview page from share/
instead, as Cloudflare's second rule gives it (tools/share_pages.py; README 分享預覽).

usage: python tools/serve.py [port] [folder]     (defaults: 8765, the site's folder)
"""
import functools
import http.server
import os
import sys

import share_pages


class Site(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path, _, query = self.path.partition('?')
        path = path.split('#', 1)[0]
        if share_pages.crawler(self.headers.get('User-Agent')) and share_pages.is_page(path):   # its preview page
            self.path = '/share' + path + '.html'
            return super().send_head()
        last = path.rstrip('/').rsplit('/', 1)[-1]
        # a page, not a file: a folder counts as a page too (/game is the Game page though game/ holds the web build),
        # as on the live site, where every path without an extension gets index.html
        if path != '/' and '.' not in last and not os.path.isfile(self.translate_path(path)):
            self.path = '/index.html' + ('?' + query if query else '')
        return super().send_head()

    def log_message(self, *args):   # quiet: only errors
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    root = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    print(f'serving {root} on http://127.0.0.1:{port}/', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Site, directory=root)).serve_forever()
