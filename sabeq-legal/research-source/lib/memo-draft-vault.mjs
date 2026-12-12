// Pure Web Crypto core; no paid services, network requests or plaintext persistence.
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });
export function draftScope(owner, id) {
  if (typeof owner !== 'string' || !owner || owner.length > 256 || typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error('INVALID_SCOPE');
  return JSON.stringify(['sabeq-pre-generation-v1', owner, id]);
}
export function draftSnapshot(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('INVALID_DRAFT');
  const result = {};
  for (const key of ['story','facts','requests','manualFacts','manualRequests']) {
    if (typeof input[key] !== 'string') throw new Error('INVALID_DRAFT');
    result[key] = input[key];
  }
  if (typeof input.manualOpen !== 'boolean' || typeof input.applied !== 'boolean') throw new Error('INVALID_DRAFT');
  result.manualOpen = input.manualOpen; result.applied = input.applied;
  return result;
}
function bytes(value) { if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error('INVALID_CIPHERTEXT'); return Uint8Array.from(value.match(/../g), x=>parseInt(x,16)); }
function hex(value) { return Array.from(new Uint8Array(value), b=>b.toString(16).padStart(2,'0')).join(''); }
async function derive(passphrase, salt) {
  if (typeof passphrase !== 'string' || passphrase.length < 12) throw new Error('WEAK_PASSPHRASE');
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function aad(owner,id,revision) { if (!Number.isSafeInteger(revision)||revision<1) throw new Error('INVALID_REVISION'); return enc.encode(JSON.stringify([draftScope(owner,id),revision])); }
export async function sealDraft(owner,id,revision,input,passphrase) {
  const additionalData = aad(owner,id,revision), salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await derive(passphrase,salt);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},key,enc.encode(JSON.stringify(draftSnapshot(input))));
  return {v:1,revision,salt:hex(salt),iv:hex(iv),ciphertext:hex(ciphertext)};
}
export async function openDraft(owner,id,record,passphrase) {
  if (!record || record.v!==1) throw new Error('INVALID_VERSION');
  const salt=bytes(record.salt),iv=bytes(record.iv),ciphertext=bytes(record.ciphertext);
  if(salt.length!==16||iv.length!==12||ciphertext.length<16) throw new Error('INVALID_CIPHERTEXT');
  const key=await derive(passphrase,salt);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(owner,id,record.revision)},key,ciphertext);
  return draftSnapshot(JSON.parse(dec.decode(raw)));
}
// Adapter must atomically compare expected revision on write. No blind overwrite.
export async function saveDraft(store,owner,id,expectedRevision,input,passphrase) {
  if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0||expectedRevision>=Number.MAX_SAFE_INTEGER) throw new Error('INVALID_REVISION');
  const record=await sealDraft(owner,id,expectedRevision+1,input,passphrase);
  if(!await store.compareAndSet(draftScope(owner,id),expectedRevision,record)) throw new Error('DRAFT_CONFLICT');
  return record;
}
export async function restoreDraft(store,owner,id,passphrase) {
  const record=await store.get(draftScope(owner,id));
  return record ? {revision:record.revision,snapshot:await openDraft(owner,id,record,passphrase)} : null;
}
