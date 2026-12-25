import unittest, tempfile, pathlib, json, io, wave, threading
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from voicestudio_local import Client, chunks, render, transcribe, validate_choices
def wav():
    b=io.BytesIO()
    with wave.open(b,"wb") as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b"\x00\x00"*160)
    return b.getvalue()
class Mock(BaseHTTPRequestHandler):
    speech_calls=[];bad=False
    def log_message(self,*a):pass
    def answer(self,obj):self.raw(json.dumps(obj).encode(),"application/json")
    def raw(self,data,ct):self.send_response(200);self.send_header("Content-Type",ct);self.send_header("Content-Length",str(len(data)));self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if self.path=="/health":self.answer({"ok":True})
        elif self.path=="/openapi.json":self.answer({"paths":{p:{} for p in ("/v1/audio/voices","/v1/audio/speech","/v1/audio/transcriptions")}})
        elif self.path=="/v1/audio/voices":self.answer({"voices":[{"voice_id":"voice-a","name":"Fixture"}],"engines":[{"id":"local-test"},{"id":"omnivoice"}]})
        else:self.send_response(302);self.send_header("Location","https://example.com");self.end_headers()
    def do_POST(self):
        data=self.rfile.read(int(self.headers["Content-Length"]))
        if self.path=="/v1/audio/speech":
            Mock.speech_calls.append(json.loads(data));self.raw(b"not audio" if Mock.bad else wav(),"audio/wav")
        elif self.path=="/v1/audio/transcriptions":self.answer({"text":"تجربة","segments":[]})
        else:self.send_error(404)
class Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.s=ThreadingHTTPServer(("127.0.0.1",0),Mock);cls.t=threading.Thread(target=cls.s.serve_forever,daemon=True);cls.t.start();cls.c=Client(cls.s.server_port)
    @classmethod
    def tearDownClass(cls):cls.s.shutdown();cls.s.server_close();cls.t.join()
    def setUp(self):Mock.speech_calls=[];Mock.bad=False;self.tmp=tempfile.TemporaryDirectory();self.dir=pathlib.Path(self.tmp.name)
    def tearDown(self):self.tmp.cleanup()
    def fixture(self,usage="personal",text="مرحبا"):
        p=self.dir/"manifest.json";p.write_text(json.dumps({"schema":"writing-studio-voice-v1","work":"test","revision":1,"usage":usage,"voices":{"a":"voice-a"},"segments":[{"order":1,"sectionId":"s","blockId":"b","speakerId":"a","text":text}]},ensure_ascii=False),encoding="utf-8");return p
    def test_chunks_preserve_exact_text(self):
        s="كلام "*4000;self.assertEqual("".join(chunks(s)),s);self.assertLessEqual(max(map(len,chunks(s))),1800)
    def test_discovery(self):self.assertEqual(self.c.discover()["voices"][0]["voice_id"],"voice-a")
    def test_render_wav_and_receipt(self):
        r=render(self.c,self.fixture(),self.dir/"out","local-test");self.assertEqual(len(r["clips"]),1);self.assertEqual(Mock.speech_calls[0]["voice"],"voice-a");self.assertEqual(Mock.speech_calls[0]["input"],"مرحبا");self.assertTrue((self.dir/"out/000001-001.wav").exists())
    def test_noncommercial_gate(self):
        with self.assertRaises(ValueError):render(self.c,self.fixture("commercial"),self.dir/"out","omnivoice")
        self.assertEqual(Mock.speech_calls,[])
    def test_unknown_model_gate(self):
        with self.assertRaises(ValueError):render(self.c,self.fixture(),self.dir/"out","unknown")
        self.assertEqual(Mock.speech_calls,[])
    def test_failed_audio_does_not_mark_complete(self):
        Mock.bad=True
        with self.assertRaises((wave.Error,EOFError)):render(self.c,self.fixture(),self.dir/"out","local-test")
        self.assertEqual(json.loads((self.dir/"out/receipt.json").read_text())["clips"],[])
    def test_refuse_overwrite(self):
        (self.dir/"out").mkdir()
        with self.assertRaises(FileExistsError):render(self.c,self.fixture(),self.dir/"out","local-test")
        self.assertEqual(Mock.speech_calls,[])
    def test_transcription_local_file(self):
        p=self.dir/"one.wav";p.write_bytes(wav());out=self.dir/"transcript.json";transcribe(self.c,p,out);self.assertEqual(json.loads(out.read_text())["text"],"تجربة")
    def test_no_arbitrary_routes(self):
        with self.assertRaises(ValueError):self.c.call("https://example.com")
if __name__=="__main__":unittest.main()
