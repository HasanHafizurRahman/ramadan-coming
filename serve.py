"""Preview only the published village on the loopback interface."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import argparse
import re
import webbrowser

site=Path(__file__).resolve().parent/'dist'

class Preview(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,
                    '.mjs':'text/javascript','.webp':'image/webp',
                    '.woff':'font/woff','.m4a':'audio/mp4','.mp4':'video/mp4'}

    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(site),**kwargs)

    def end_headers(self):
        path = self.path or ''
        if '?v=' in path:
            self.send_header('Cache-Control', 'public, max-age=604800, immutable')
        elif path.endswith(('.html', '/')) or '.' not in path.split('?')[0].split('/')[-1]:
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def list_directory(self,path):
        self.send_error(404)

    def send_head(self):
        self.remaining=None
        path=Path(self.translate_path(self.path)).resolve()
        if site not in path.parents and path!=site:
            self.send_error(404)
            return
        if path.suffix not in ('.mp4','.m4a') or not path.is_file():
            return super().send_head()
        size=path.stat().st_size
        start,stop=0,size
        match=re.fullmatch(r'bytes=(\d*)-(\d*)',self.headers.get('Range',''))
        partial=bool(match and any(match.groups()))
        if partial:
            lo,hi=match.groups()
            if lo:
                start=int(lo)
                if hi:
                    stop=min(int(hi)+1,size)
            else:
                start=max(0,size-int(hi))
            if start>=stop:
                self.send_response(416)
                self.send_header('Content-Range',f'bytes */{size}')
                self.send_header('Content-Length','0')
                self.end_headers()
                return
        f=path.open('rb')
        f.seek(start)
        self.remaining=stop-start
        self.send_response(206 if partial else 200)
        self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Type',self.guess_type(str(path)))
        self.send_header('Content-Length',str(self.remaining))
        if partial:
            self.send_header('Content-Range',f'bytes {start}-{stop-1}/{size}')
        self.end_headers()
        return f

    def copyfile(self,source,outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source,outputfile)
            while self.remaining>0:
                chunk=source.read(min(128*1024,self.remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                self.remaining-=len(chunk)
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):
            pass

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port',type=int,default=8000)
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',args.port),Preview) as server:
        url=f'http://127.0.0.1:{server.server_port}/'
        print('Ramadan Coming',url,'   Press Ctrl+C to stop.',flush=True)
        if not args.no_browser:
            Timer(.25,webbrowser.open,args=(url,)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
