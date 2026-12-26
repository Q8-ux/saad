const recoveryPage='https://family-online-writing-studio.centrino.chatgpt.site/account-recovery';
if(new URLSearchParams(location.search).get('recover')==='owner'){
 location.replace(recoveryPage);
}else{
 const offer=()=>{
  const panel=document.getElementById('studio-login-title')?.parentElement;
  if(!panel?.querySelector('form')||panel.querySelector('#studio-account-recovery-link'))return;
  const link=document.createElement('a');
  link.id='studio-account-recovery-link';link.href='./?recover=owner';
  link.textContent='نسيت كلمة المرور؟ استعادة حساب SAAD';
  link.style.display='block';link.style.marginTop='1.25rem';
  const note=document.createElement('small');note.textContent='تتطلب الاستعادة التحقق من حساب مالك الاستوديو.';
  note.style.display='block';note.style.marginTop='.5rem';
  link.append(note);panel.append(link);
 };
 offer();new MutationObserver(offer).observe(document.body,{childList:true,subtree:true});
}
