(() => {
  const modal = document.createElement('dialog');
  modal.id = 'hybrid';
  modal.innerHTML = `
    <style>
      #hybrid{margin:auto;width:min(820px,96vw);max-height:92dvh;border:1px solid var(--line);border-radius:18px;padding:0;background:var(--bg);color:var(--text);font:inherit}
      #hybrid::backdrop{background:#020713cc}
      #hybrid header,#hybrid footer{position:sticky;background:var(--panel);padding:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;z-index:1}
      #hybrid header{top:0}#hybrid footer{bottom:0}
      #hybrid article{padding:16px;border-bottom:1px solid var(--line);display:grid;gap:10px;grid-template-columns:1fr 1fr}
      #hybrid label{min-width:0;font-size:14px;color:var(--muted)}
      #hybrid textarea{min-height:84px;width:100%}
      #hybrid .wide,#hybrid b{grid-column:1/-1}
      #hybrid b,#hStatus{color:var(--cyan)}
      #hBar{display:flex;gap:3px;width:100%;height:8px}
      #hBar i{border-radius:4px}
      #hybrid .primary{width:auto;margin:0;padding:10px}
      #hybrid p{padding:12px 16px;line-height:1.7}
      @media(max-width:540px){#hybrid .words{grid-column:1/-1}#hybrid header,#hybrid footer{padding:9px;gap:6px}}
    </style>
    <header><strong>القصة والسبورة</strong>
      <label>الهدف بالثواني <input id="hGoal" type="number" min="3" style="width:90px"></label>
      <button class="ghost" id="hClose">إغلاق</button>
      <div id="hBar"></div><span id="hStatus" role="status"></span>
    </header>
    <p>الأزرق للقصة والذهبي للرسم. راجع توزيع النص التقديري وحدّد العنصر الذي يربط اللقطات. الحفظ محلي على هذا الجهاز.</p>
    <div id="hRows"></div>
    <footer><button class="ghost" id="hAdd">إضافة مشهد</button>
      <button class="ghost" id="hSave">حفظ المسودة</button>
      <button class="primary" id="hExport">تصدير المشروع الموحّد</button>
      <span role="status" id="hNote"></span></footer>`;
  document.body.append(modal);
  let shots, key, source, project;
  const example = [
    [5,'الساعة ثمان وصلني ظرف بخطي وأنا للحين ما كتبته.','نورة تسحب الظرف من الصندوق','خط اليد'],
    [6,'مكتوب فيه لا تخلّين أبوج يطلع زعلان.','الأب يمسك مقبض الباب','تكبير الختم'],
    [6,'الختم ثمان وعشر يعني وصلتني قبل أرسلها بعشر دقايق!','ارسم ٨:١٠ ثم سهماً إلى ٨:٠٠ ثم فرق عشر دقائق','دائرة الساعة تعود ختماً'],
    [6,'لحقت أبوي وقلت له سامحني يبه.','نورة تلحق بأبيها فيحتضنها','يدها تمسك القلم'],
    [7,'وعند الثمان وعشر كتبت نفس السطر وأرسلت الرسالة لنفسي.','تضع الرسالة في الصندوق','صوت سقوط الظرف الأول']
  ].map(([seconds,voice,visual,bridge],i)=>({seconds,voice,visual,bridge,mode:i===2?'board':'story'}));

  function split(text,goal) {
    let lines=text.replace(/^المقطع \d+\s*/u,"").split(/\n+(?:المقطع \d+\s*)?|(?<=[.!؟])\s+/u).map(s=>s.trim()).filter(Boolean);
    if(lines.length<3) lines=text.split(/\s+/);
    const count=Math.min(12,goal,Math.max(3,lines.length));
    return Array.from({length:count},(_,i)=>{
      const board=i>0 && i<count-1 && i%3===1;
      const cut=j=>Math.ceil(j*lines.length/count);
      return {mode:board?'board':'story',seconds:Math.floor((i+1)*goal/count)-Math.floor(i*goal/count),
        voice:lines.slice(cut(i),cut(i+1)).join(' '),visual:'',bridge:''};
    });
  }
  function open(demo) {
    if(!demo) captureEdit();
    project=demo?{العنوان:'رسالة وصلت قبل إرسالها'}:{...current};
    source=demo?'example-v1':(current['السكربت الكامل']||current['الهوك والسيناريو']||current['خطة السكربت']||current[active]||'');
    key='story-board-v1:'+(demo?'letter':currentProjectId);
    let saved;
    try {saved=JSON.parse(localStorage.getItem(key))} catch {}
    if(!Array.isArray(saved?.shots)) saved=null;
    const goal=demo?30:Math.round(Number($('duration').value)*60);
    $('hGoal').value=saved?.goal??goal;
    shots=saved?.shots??(demo?structuredClone(example):split(source,goal));
    paint();
    $('hNote').textContent=saved && saved.source!==source?'تغيّر النص الأصلي. راجع المسودة السابقة قبل التصدير.':'';
    modal.showModal();modal.scrollTop=0;
  }
  function paint(){
    $('hRows').replaceChildren();
    shots.forEach((s,i)=>{
      const row=document.createElement('article');
      row.innerHTML=`<b></b><label>النوع<select name="mode"><option value="story">مشهد قصصي</option><option value="board">رسم سبورة</option></select></label>
        <label>الثواني<input name="seconds" type="number" min="1"></label>
        <label class="words">التعليق الصوتي<textarea name="voice"></textarea></label>
        <label class="words">الصورة أو ترتيب الرسم<textarea name="visual"></textarea></label>
        <label class="wide">عنصر الانتقال أو الختام<input name="bridge"></label>
        <button class="ghost">إدراج بعده</button><button class="ghost">حذف</button>`;
      row.querySelectorAll('[name]').forEach(el=>{
        el.value=s[el.name];
        el.oninput=()=>{s[el.name]=el.name==='seconds'?Number(el.value):el.value;check()};
      });
      const [add,del]=row.querySelectorAll('button');
      add.onclick=()=>insert(i+1);
      del.onclick=()=>{shots.splice(i,1);paint()};
      $('hRows').append(row);
    });
    check();
  }
  function insert(i){
    shots.splice(i,0,{mode:'story',seconds:5,voice:'',visual:'',bridge:''});paint();
    $('hRows').children[i].scrollIntoView({block:'center'});
  }
  function check(){
    let time=0;
    const goal=Number($('hGoal').value);
    $('hBar').replaceChildren();
    const cues=shots.map((s,i)=>{
      const start=time;time+=s.seconds;
      $('hRows').children[i].querySelector('b').textContent='مشهد '+(i+1)+' · من '+start+' إلى '+time+' ث';
      const bar=document.createElement('i');
      bar.style.flex=String(Math.max(0,s.seconds));bar.style.background=s.mode==='board'?'var(--gold)':'var(--cyan)';
      $('hBar').append(bar);
      return {...s,start,end:time};
    });
    let error='';
    if(!Number.isSafeInteger(goal)||goal<3||shots.some(s=>!Number.isSafeInteger(s.seconds)||s.seconds<1)) error='أدخل ثواني صحيحة موجبة';
    else if(shots[0]?.mode!=='story'||shots.at(-1)?.mode!=='story'||!shots.some(s=>s.mode==='board')) error='ابدأ بقصة وأضف سبورة ثم عد للقصة';
    else if(time!==goal) error=(time>goal?'قلّل ':'أضف ')+Math.abs(goal-time)+' ث';
    else if(shots.some(s=>![s.voice,s.visual,s.bridge].every(v=>v.trim()))) error='أكمل التعليق والصورة والانتقال لكل مشهد';
    $('hStatus').textContent=time+' / '+goal+' ث · '+(error||'جاهز لتصدير الخطة');
    $('hExport').disabled=!!error;
    $('hNote').textContent='';
    return {goal,shots:cues,source,error};
  }
  $('hGoal').oninput=check;
  $('hAdd').onclick=()=>insert(shots.length);
  $('hSave').onclick=()=>{
    try {localStorage.setItem(key,JSON.stringify(check()));$('hNote').textContent='حُفظت المسودة'}
    catch {$('hNote').textContent='تعذر الحفظ المحلي'}
  };
  $('hExport').onclick=()=>{
    const plan=check();if(plan.error)return;
    downloadFile('story-whiteboard.json',JSON.stringify({schema_version:1,status:'planning_only',video_rendered:false,published:false,outputs:project,...plan},null,2),'application/json');
  };
  $('hClose').onclick=()=>modal.close();
  $('hybridDemo').onclick=()=>open(true);
  $('hybridProject').onclick=()=>open(false);
})();
