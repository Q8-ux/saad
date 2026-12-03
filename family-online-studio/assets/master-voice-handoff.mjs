// Private, user-initiated handoff to the existing browser voice-cloning studio.
// No manuscript, voice ID, audio file or provider credentials are stored here.
const marker='data-master-voice-handoff';
function mount(dialog){
  if(dialog.querySelector('['+marker+']'))return;
  const actions=dialog.querySelector('.speech-actions');
  const input=dialog.querySelector('.speech-text-label textarea');
  if(!actions||!input)return;
  const panel=document.createElement('section');
  panel.setAttribute(marker,'');
  panel.className='speech-result';
  const title=document.createElement('strong');
  title.textContent='صوتي المرجعي — Master Voice';
  const note=document.createElement('p');
  note.textContent='نسخ الصوت محليًا: انسخ نص المعاينة، ثم افتح محرك صوتك واختر عينتك الشخصية. التوليد الحالي داخل الاستوديو ليس صوتك المستنسخ.';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const copy=document.createElement('button');
  copy.type='button';copy.className='button';copy.textContent='نسخ نص المعاينة';
  copy.addEventListener('click',async()=>{
    const text=input.value;
    if(!text.trim()){status.textContent='لا يوجد نص للنسخ.';return;}
    try{await navigator.clipboard.writeText(text);status.textContent='تم نسخ النص دون تعديل المخطوط.';}
    catch{input.focus();input.select();status.textContent='حدد النص؛ انسخه يدويًا.';}
  });
  const link=document.createElement('a');
  link.className='button';link.textContent='فتح محرك نسخ صوتي';
  link.href=new URL('../voice-cloning-studio/?preset=qisas-riwayat#clone',new URL('/saad/family-online-studio/',location.origin)).href;
  link.target='_blank';link.rel='noopener noreferrer';
  panel.append(title,note,copy,link,status);
  actions.after(panel);
}
function scan(){document.querySelectorAll('.speech-dialog').forEach(mount);}
scan();
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
