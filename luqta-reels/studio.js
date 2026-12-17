class ReelStudio extends HTMLElement {
 connectedCallback(){
  if(this.ready) return;
  this.ready=true;
  const q=s=>this.querySelector(s),all=s=>Array.from(this.querySelectorAll(s));
  const lines=all('textarea'), durations=all('input[type=number]'), btn=q('[data-play]'),note=q('[data-feedback]');
  const samples=[lines.map(v=>v.value),['شلون تختصر نص طويل؟','شيل المقدمة واقرأه مرة ثانية.','إذا المعنى واضح، ابدأ من هني.'],['دفتر يفتح على الطاولة بالكامل.','اكتب من أول الصفحة لآخرها.','أي لون تختار؟']];
  const values=()=>durations.map(d=>Math.round(Number(d.value)*1000)),sum=()=>values().reduce((a,b)=>a+b,0);
  const pad=n=>String(n).padStart(2,'0'),stamp=n=>'00:'+pad(Math.floor(n/60000))+':'+pad(Math.floor(n/1000)%60)+','+String(n%1000).padStart(3,'0');
  const art=q('.rs-art'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let running=false,start=0,ms=0;
  function show(t){
   ms=t;const d=values(),i=t<d[0]?0:t<d[0]+d[1]?1:2;
   q('[data-title]').textContent=lines[i].value.trim();
   q('[data-title]').style.fontSize=lines[i].value.length>34?'6cqw':'9.4cqw';
   q('[data-counter]').textContent=stamp(t).slice(3,10).replace(',','.');
   q('[data-number]').textContent=pad(i+1)+' / 03';
   q('.rs-meter span').style.width=(100*t/sum())+'%';
  }
  const stop=()=>{running=false;cancelAnimationFrame(this.id);btn.textContent='▶'};
  function validate(){
   let bad=lines.findIndex((v,i)=>!v.value.trim()||!durations[i].validity.valid||!durations[i].value);
   btn.disabled=q('[data-run]').disabled=q('[data-export]').disabled=bad!==-1;
   if(bad!==-1){note.textContent='راجع اللقطة '+(bad+1)+' وأدخل نصًا ومدة بين نصف ثانية و٦٠ ثانية.';q('[data-total]').textContent='';return false}
   const slow=lines.findIndex((v,i)=>v.value.replace(/\s/g,'').length>14*values()[i]/1000);
   note.textContent=slow<0?'':'ننصح بزيادة وقت اللقطة '+(slow+1)+' لتسهيل القراءة.';
   q('[data-total]').textContent='المدة '+(sum()/1000).toFixed(1)+' ثانية';return true;
  }
  const update=()=>{stop();if(validate())show(0)};
  const tick=()=>{if(!running)return;show(Math.min(sum(),Math.floor(performance.now()-start)));if(ms===sum())stop();else this.id=requestAnimationFrame(tick)};
  function toggle(){if(running)return stop();if(!validate())return;start=performance.now()-(ms===sum()?0:ms);running=true;btn.textContent='Ⅱ';tick()}
  q('[data-select]').addEventListener('change',e=>{lines.forEach((v,i)=>v.value=samples[e.target.selectedIndex][i]);update()});
  for(const v of [...lines,...durations]) v.addEventListener('input',update);
  btn.addEventListener('click',toggle);
  q('[data-run]').addEventListener('click',()=>{stop();ms=0;art.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'center'});btn.focus({preventScroll:true});toggle()});
  q('[data-export]').addEventListener('click',()=>{
   if(!validate())return;let t=0;const d=values();
   const subs=lines.map((v,i)=>[i+1,stamp(t)+' --> '+stamp(t+=d[i]),v.value.trim().replace(/\n\s*\n/g,'\n'),''].join('\n')).join('\n');
   const a=document.createElement('a');a.download='Luqta.srt';a.href=URL.createObjectURL(new Blob(['\ufeff'+subs],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  });update()
 }
 disconnectedCallback(){cancelAnimationFrame(this.id)}
}
if(!customElements.get('reel-studio'))customElements.define('reel-studio',ReelStudio);
