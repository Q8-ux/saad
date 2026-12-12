// Only sealed records are stored here. The caller must verify account identity
// before reading; passphrases must never be persisted. No plaintext fallback.
export async function openMemoDraftStore(factory = globalThis.indexedDB) {
  if (!factory) throw new Error('DRAFT_STORAGE_UNAVAILABLE');
  const db = await new Promise((resolve,reject)=>{
    const request=factory.open('sabeq-pre-generation-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('sealed');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('DRAFT_STORAGE_BLOCKED'));
  });
  db.onversionchange=()=>db.close();
  return {
    close:()=>db.close(),
    get(scope){return new Promise((resolve,reject)=>{
      const tx=db.transaction('sealed','readonly'),req=tx.objectStore('sealed').get(scope);
      tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error||new Error('DRAFT_READ_FAILED'));
    });},
    compareAndSet(scope,expected,record){return new Promise((resolve,reject)=>{
      const tx=db.transaction('sealed','readwrite'),store=tx.objectStore('sealed'),req=store.get(scope);let written=false;
      tx.oncomplete=()=>resolve(written);tx.onabort=()=>reject(tx.error||new Error('DRAFT_WRITE_FAILED'));
      req.onsuccess=()=>{if((req.result?.revision??0)!==expected)return;store.put(record,scope);written=true;};
    });}
  };
}
