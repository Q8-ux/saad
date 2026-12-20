"""Local-only handoff from Writing Studio to VoiceStudio. Python 3.10+, no dependencies."""
import argparse, getpass, hashlib, io, json, os, pathlib, re, sys, urllib.request, urllib.error, uuid, wave

SCHEMA = "writing-studio-voice-v1"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError("Redirect refused; only local VoiceStudio is permitted.")

class Client:
    def __init__(self, port=3900, key=""):
        if not 1 <= port <= 65535: raise ValueError("Invalid port.")
        self.base = f"http://127.0.0.1:{port}"
        self.key = key
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    def call(self, route, payload=None, content_type=None, max_bytes=256*1024*1024):
        if route not in {"/health", "/openapi.json", "/v1/audio/voices", "/v1/audio/speech", "/v1/audio/transcriptions"}:
            raise ValueError("Route not permitted.")
        headers = {"Accept":"application/json" if payload is None else "*/*"}
        if self.key: headers["Authorization"] = "Bearer "+self.key
        if content_type: headers["Content-Type"] = content_type
        req = urllib.request.Request(self.base+route, data=payload, headers=headers)
        with self.opener.open(req, timeout=600 if payload else 30) as res:
            data = res.read(max_bytes+1)
            if len(data)>max_bytes: raise ValueError("Response exceeds safety cap.")
            return data, res.headers.get_content_type()
    def discover(self, need=None):
        self.call("/health", max_bytes=1024*1024)
        schema = json.loads(self.call("/openapi.json",max_bytes=10*1024*1024)[0])
        paths = schema.get("paths",{})
        if need and need not in paths: raise ValueError("Required route was not advertised by this installed version.")
        if "/v1/audio/voices" not in paths: raise ValueError("Voice discovery unavailable.")
        data = json.loads(self.call("/v1/audio/voices",max_bytes=10*1024*1024)[0])
        if not isinstance(data.get("voices"),list) or not isinstance(data.get("engines"),list):
            raise ValueError("Unexpected voices response; inspect the installed version's API.")
        return data
    def speech(self, text, model, voice):
        payload=json.dumps({"model":model,"voice":voice,"input":text,"response_format":"wav","speed":1.0},ensure_ascii=False).encode()
        data, ct=self.call("/v1/audio/speech",payload,"application/json")
        if ct not in {"audio/wav","audio/x-wav","audio/wave","application/octet-stream"}:
            raise ValueError("Speech response is not WAV.")
        with wave.open(io.BytesIO(data),"rb") as f:
            if f.getnframes()<=0 or f.getframerate()<=0: raise ValueError("Empty WAV.")
            duration=f.getnframes()/f.getframerate()
        return data,duration

def chunks(s,limit=1800):
    while len(s)>limit:
        cut=max(s.rfind(" ",0,limit+1),s.rfind("\n",0,limit+1))
        if cut<limit//2: cut=limit
        else: cut+=1
        yield s[:cut]
        s=s[cut:]
    if s: yield s

def read_manifest(path):
    if path.stat().st_size>64*1024*1024: raise ValueError("Manifest too large; select a chapter or scene.")
    m=json.loads(path.read_text(encoding="utf-8-sig"))
    if m.get("schema")!=SCHEMA or m.get("usage") not in {"personal","commercial"}: raise ValueError("Invalid manifest.")
    if not isinstance(m.get("work"),str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,100}",m["work"]): raise ValueError("Invalid work.")
    if type(m.get("revision")) is not int or m["revision"]<0: raise ValueError("Invalid revision.")
    voices=m.get("voices"); segs=m.get("segments")
    if not isinstance(voices,dict) or not isinstance(segs,list) or not segs: raise ValueError("No voices/segments.")
    for i,s in enumerate(segs,1):
        if (not isinstance(s,dict) or s.get("order")!=i or not isinstance(s.get("text"),str)
            or not s["text"].strip() or not isinstance(s.get("sectionId"),str) or not isinstance(s.get("blockId"),str)
            or not isinstance(s.get("speakerId"),str) or not isinstance(voices.get(s["speakerId"]),str)
            or not voices[s["speakerId"]].strip()): raise ValueError("Invalid segment or missing voice.")
    return m

def model_ids(discovery):
    return {str(v) for e in discovery["engines"] if isinstance(e,dict) for v in [e.get("engine_id") or e.get("id") or e.get("key")] if isinstance(v,str) and v.strip() and e.get("available") is not False and e.get("ready") is not False}

def validate_choices(m, model, discovery):
    if model not in model_ids(discovery): raise ValueError("Use an explicit engine ID advertised by status.")
    voice_ids={v.get("voice_id") for v in discovery["voices"] if isinstance(v,dict)}
    for voice in m["voices"].values():
        if voice!="default" and voice not in voice_ids: raise ValueError("One or more voice IDs were not advertised by this installation.")
    if m["usage"]=="commercial" and (model.lower().startswith("omnivoice") or model in {"tts-1","tts-1-hd"}):
        raise ValueError("Default OmniVoice weights are non-commercial; select a verified commercial engine explicitly.")

def write_json(path,data):
    tmp=path.with_name(path.name+".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf-8")
    tmp.replace(path)

def render(client,manifest,out,model):
    m=read_manifest(manifest)
    discovery=client.discover("/v1/audio/speech")
    validate_choices(m,model,discovery)
    out.mkdir(parents=True,exist_ok=False)
    receipt={"schema":"writing-studio-voice-receipt-v1","work":m["work"],"revision":m["revision"],"model":model,"manifest_sha256":hashlib.sha256(manifest.read_bytes()).hexdigest(),"clips":[]}
    write_json(out/"receipt.json",receipt)
    for s in m["segments"]:
        parts=[]
        for n,part in enumerate(chunks(s["text"]),1):
            clip,seconds=client.speech(part,model,m["voices"][s["speakerId"]])
            name=f'{s["order"]:06d}-{n:03d}.wav'
            with (out/name).open("xb") as f:f.write(clip)
            parts.append({"name":name,"durationSeconds":round(seconds,3),"sha256":hashlib.sha256(clip).hexdigest()})
        receipt["clips"].append({"order":s["order"],"sectionId":s["sectionId"],"blockId":s["blockId"],"files":parts})
        write_json(out/"receipt.json",receipt)
        print(f'Completed {s["order"]}/{len(m["segments"])}',flush=True)
    return receipt

def transcribe(client,source,target):
    client.discover("/v1/audio/transcriptions")
    if target.exists(): raise ValueError("Output already exists.")
    if source.stat().st_size>100*1024*1024: raise ValueError("Split audio into files below 100 MiB.")
    boundary=uuid.uuid4().hex
    body=bytearray()
    for field,value in (("model","whisper-1"),("response_format","verbose_json")):
        body.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"\r\n\r\n{value}\r\n'.encode())
    suffix=source.suffix.lower()
    if suffix not in {".wav",".mp3",".m4a",".mp4",".webm",".ogg",".flac",".aac"}: raise ValueError("Unsupported file extension.")
    body.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="recording{suffix}"\r\nContent-Type: application/octet-stream\r\n\r\n'.encode())
    body.extend(source.read_bytes());body.extend(f'\r\n--{boundary}--\r\n'.encode())
    data,_=client.call("/v1/audio/transcriptions",bytes(body),f"multipart/form-data; boundary={boundary}")
    parsed=json.loads(data)
    if not isinstance(parsed.get("text"),str): raise ValueError("Invalid transcript result.")
    with target.open("x",encoding="utf-8") as f:json.dump(parsed,f,ensure_ascii=False,indent=2)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--port",type=int,default=3900);p.add_argument("--ask-key",action="store_true")
    sub=p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("status",help="Discover local voices and engines without generating.")
    r=sub.add_parser("render");r.add_argument("manifest",type=pathlib.Path);r.add_argument("output",type=pathlib.Path);r.add_argument("--model",required=True);r.add_argument("--confirm-rights",action="store_true",required=True);r.add_argument("--confirm-local-engine-license",action="store_true",required=True)
    t=sub.add_parser("transcribe");t.add_argument("source",type=pathlib.Path);t.add_argument("output",type=pathlib.Path);t.add_argument("--confirm-local-engine-license",action="store_true",required=True)
    a=p.parse_args()
    key=getpass.getpass("VoiceStudio API key: ") if a.ask_key else os.environ.get("VOICESTUDIO_API_KEY","")
    c=Client(a.port,key)
    try:
        if a.cmd=="status":
            data=c.discover();print(json.dumps({"voices":[{k:v.get(k) for k in ("voice_id","name","language","type")} for v in data["voices"] if isinstance(v,dict)],"engines":[{k:e.get(k) for k in ("id","engine_id","name","available","ready","device","key")} for e in data["engines"] if isinstance(e,dict)]},ensure_ascii=False,indent=2))
        elif a.cmd=="render":render(c,a.manifest,a.output,a.model)
        else:transcribe(c,a.source,a.output);print("Transcript saved locally; review before importing.")
    except urllib.error.HTTPError as e:print(f"VoiceStudio HTTP {e.code}; no retry or cloud fallback. Check local engine/authentication.",file=sys.stderr);return 1
    except (OSError,ValueError,KeyError,TypeError,RuntimeError,wave.Error,EOFError) as e:print(f"Stopped: {e}",file=sys.stderr);return 1
    return 0
if __name__=="__main__":sys.exit(main())
