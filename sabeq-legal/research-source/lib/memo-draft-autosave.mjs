import {draftSnapshot,saveDraft} from './memo-draft-vault.mjs';
// One controller per immutable authenticated account and draft UUID.
// All writes are serialized; errors leave the newest unsaved snapshot in memory.
export function createDraftAutosave({store,owner,id,passphrase,revision=0,onStatus=()=>{}}) {
  let pending=null, running=null, stopped=false, error=null, secret=passphrase;
  function notify(){try{onStatus({revision,dirty:!!pending||!!running,error})}catch{/* status observers cannot interrupt persistence */}}
  function drain(){
    if(stopped) return Promise.reject(new Error('DRAFT_LOCKED'));
    if(running)return running;
    if(error?.message==='DRAFT_CONFLICT')return Promise.reject(error);
    if(!pending)return Promise.resolve(revision);
    error=null;
    running=(async()=>{
      while(pending&&!stopped){
        const item=pending;pending=null;
        try {const saved=await saveDraft(store,owner,id,revision,item,secret);revision=saved.revision;}
        catch(e){if(!pending)pending=item;error=e;throw e;}
      }
      return revision;
    })().finally(()=>{running=null;notify()});
    notify();return running;
  }
  return {
    enqueue(input){if(stopped)throw new Error('DRAFT_LOCKED');pending=draftSnapshot(input);notify();return drain();},
    retry:drain,
    async lock(){await drain();if(pending||running)throw new Error('DRAFT_UNSAVED');stopped=true;secret='';notify();},
    state(){return {revision,dirty:!!pending||!!running,error,locked:stopped};}
  };
}
