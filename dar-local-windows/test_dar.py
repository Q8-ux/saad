"""Integration tests. Use only local ephemeral ports and an explicit test double."""
import unittest, json, http.client, threading, re
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import dar

class Fixture(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def send(self,d):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(d,ensure_ascii=False).encode())
    def do_GET(self):
        if self.path!='/inference/v1/models':return self.send_error(404)
        self.send({"data":[{"id":"fixture-1"},{"id":"fixture-1"}]})
    def do_POST(self):
        if self.path!='/inference/v1/chat/completions':return self.send_error(404)
        data=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        self.server.last=data
        self.send({"choices":[{"message":{"content":"نص اختبار فقط"}}]})

def start(handler):
    s=ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=s.serve_forever,daemon=True).start()
    return s

class Check(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.a=start(dar.UI)
        cls.b=start(Fixture)
        dar.PORT=cls.b.server_port
    @classmethod
    def tearDownClass(cls):
        for server in (cls.a,cls.b):
            server.shutdown()
            server.server_close()
    def request(self,path,body=None,**headers):
        conn=http.client.HTTPConnection('127.0.0.1',self.a.server_port,timeout=10)
        h={'Origin':'http://127.0.0.1:'+str(self.a.server_port),'X-Dar':dar.TOKEN,'Content-Type':'application/json'}
        h.update(headers)
        conn.request('GET' if body is None else 'POST',path,None if body is None else json.dumps(body),h)
        r=conn.getresponse()
        value=r.read().decode()
        conn.close()
        return r.status, value if body is None else json.loads(value)
    def test_home(self):
        status,text=self.request('/')
        self.assertEqual(status,200)
        self.assertIn('nonce="'+dar.TOKEN+'"',text)
        self.assertNotIn('__DAR_KEY__',text)
    def test_hardware(self):
        self.assertIn('system',self.request('/device',{})[1])
    def test_models(self):
        self.assertEqual(self.request('/models',{}),(200,{'models':['fixture-1']}))
    def test_two_turns(self):
        turns=[{'role':'user','content':'السعر ١٠ د.ك'},{'role':'assistant','content':'نعم'},{'role':'user','content':'كم السعر؟'}]
        status,v=self.request('/chat',{'model':'fixture-1','messages':turns})
        self.assertEqual(status,200)
        self.assertEqual(v['answer'],'نص اختبار فقط')
        self.assertEqual(self.b.last['messages'][1:],turns)
        self.assertEqual(self.b.last['messages'][0]['role'],'system')
    def test_no_external_model(self):
        self.assertEqual(self.request('/chat',{'model':'missing','messages':[{'role':'user','content':'Hi'}]})[0],400)
    def test_wrong_token(self):
        self.assertEqual(self.request('/device',{},**{'X-Dar':'invalid'})[0],403)
    def test_wrong_origin(self):
        self.assertEqual(self.request('/device',{},Origin='https://example.invalid')[0],403)
    def test_wrong_host(self):
        self.assertEqual(self.request('/',Host='example.invalid')[0],404)
    def test_no_files(self):
        self.assertEqual(self.request('/dar.py')[0],404)
    def test_block_system(self):
        self.assertEqual(self.request('/chat',{'model':'fixture-1','messages':[{'role':'system','content':'Hi'}]})[0],400)
    def test_busy(self):
        with dar.LOCK:
            self.assertEqual(self.request('/chat',{})[0],409)
    def test_engine_down(self):
        with __import__('socket').socket() as idle:
            idle.bind(('127.0.0.1',0))
            dar.PORT=idle.getsockname()[1]
            try:self.assertEqual(self.request('/models',{})[0],503)
            finally:dar.PORT=self.b.server_port
if __name__=='__main__':unittest.main()
