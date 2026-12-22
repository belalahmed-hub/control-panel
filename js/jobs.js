/* jobs.js — الشغلانات: حيّة من GitHub + كل أقسام الإعلان + زر الصيد + إشعارات جديدة */
let jobs=[],sentMap=new Map(),track={};
const arr=v=>Array.isArray(v)?v.filter(Boolean).join(' · '):(v||'غير مذكور');
const STATE={interested:['مهتم','b-run'],applied:['مُقدَّم','b-ok'],closed:['مقفول','b-err'],rejected:['مرفوض','b-err']};
function stateBadge(id){const s=track[id]&&track[id].state;if(!s)return null;const m=STATE[s]||[s,'b-idle'];return el('span',m[0],'badge '+m[1])}

async function loadJobs(){
  say('بيقرأ الشغلانات من GitHub...');
  /* كل الملفات مع بعض (متوازية) */
  const [jt,sl,tk,lc]=await Promise.all([
    gh(repo2,'/contents/data/jobs.json',{},true),
    gh(repo2,'/contents/data/sent_log.json',{},true).catch(()=>null),
    gh(repo2,'/contents/data/tracking.json',{},true).catch(()=>null),
    gh(repo2,'/commits?path=data/jobs.json&per_page=1').catch(()=>null)
  ]);
  jobs=JSON.parse(jt)||[];
  if(!Array.isArray(jobs))jobs=[];
  try{if(sl){const s=JSON.parse(sl);sentMap=new Map(s.map(x=>[x.url,x]))}}catch(e){}
  try{if(tk)track=JSON.parse(tk)}catch(e){}
  try{if(lc&&lc[0])$('jLast').textContent=ago(lc[0].commit.author.date)}catch(e){}
  drawJobs();
  return 'اتحمّل '+jobs.length+' إعلان';
}

function drawJobs(){
  const q=($('jq').value||'').toLowerCase(),f=$('jF').value;
  const isSent=x=>sentMap.has(x.url);
  const vis=jobs.filter(x=>{
    const s=isSent(x);
    if(f==='new'&&s)return false;
    if(f==='sent'&&!s)return false;
    return !q||JSON.stringify(x).toLowerCase().includes(q);
  });
  $('jTot').textContent=jobs.length;
  $('jSent').textContent=jobs.filter(isSent).length;
  $('jNew').textContent=jobs.length-jobs.filter(isSent).length;
  $('jl').replaceChildren(...vis.map(x=>{
    const d=el('div',null,'item'),s=sentMap.get(x.url);
    const hd=el('div','hd');
    hd.append(el('strong',x.title||'بدون عنوان'));
    if(s){hd.append(el('span','مُرسل'+(s.score?' · '+s.score+'/100':''),'badge b-ok'));const tb=stateBadge(s.id);if(tb)hd.append(tb)}
    else hd.append(el('span','جديد','badge b-idle'));
    d.append(hd);
    d.append(el('div',[x.company,x.location,x.pay,x.posted&&('نُشر '+x.posted)].filter(Boolean).join(' · '),'mu'));
    if(x.why)d.append(el('div','★ '+x.why));
    const det=el('div');
    const SECT=[['الوصف',x.description],['المهام الوظيفية',x.tasks],['المؤهلات والخبرات',x.qualifications],['مرحلة التشغيل والإشراف',x.onboarding],['مميزات العمل',x.benefits],['كيفية التقديم',x.how_to_apply],['المعلومات المطلوبة',x.required_info]];
    for(const [k,v] of SECT){
      if(v==null||(Array.isArray(v)&&!v.length)||(v===''))continue;
      const dt=el('details');dt.append(el('summary',k),el('div',arr(v),'mu'));det.append(dt);
    }
    if(x.contact_name||x.contact_email){
      const dt=el('details');dt.append(el('summary','التواصل'));
      const c=el('div',null,'mu');
      if(x.contact_name)c.append(el('div','المسؤول: '+x.contact_name));
      if(x.contact_email){const a=el('a',x.contact_email);a.href='mailto:'+x.contact_email;c.append(a)}
      dt.append(c);det.append(dt);
    }
    d.append(det);
    const lk=el('div','row');lk.style.margin='8px 0 0';
    lk.append(link(x.url,'فتح الإعلان'));
    if(x.apply_url&&x.apply_url!==x.url)lk.append(link(x.apply_url,'رابط التقديم المباشر'));
    if(s&&s.url)lk.append(link(s.url,'رسالة المُرسلة'));
    d.append(lk);
    return d}));
  say('عرض '+vis.length+' من '+jobs.length+' إعلان');
}

$('jLoad').onclick=()=>{loadJobs().then(t=>say(t)).catch(e=>say(e.message,1))};
$('jq').oninput=drawJobs;$('jF').onchange=drawJobs;
$('file').onchange=async e=>{
  try{
    const j=JSON.parse(await e.target.files[0].text());
    jobs=Array.isArray(j)?j:(j.jobs||[]);
    drawJobs();say('الملف اتفتح — '+jobs.length+' إعلان (من الجهاز مباشرة)');
  }catch(err){say('الملف ده مش jobs.json سليم',1)}
};

/* ===== إشعارات الشغلانات الجديدة ===== */
function knownJobs(){try{return new Set(JSON.parse(SS.get('knownJobs')||'[]'))}catch(e){return new Set()}}
function saveKnown(list){SS.set('knownJobs',JSON.stringify(list.map(x=>x.url).filter(Boolean)))}
function notifyJobs(n){
  ntfy('شغلانات جديدة ⚡',n+' إعلان جديد وصل لللوحة — افتح قسم الشغلانات','dart');
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  try{new Notification('شغلانات جديدة ⚡',{body:n+' إعلان جديد وصل للوحة — افتح الشغلانات',tag:'jobs-new'})}catch(e){}
}
/* فحص صامت: يقارن أحدث القائمة بالمخزّنة ويبلّغ عن الجديد */
async function pollJobs(){
  if(!token)return;
  try{
    const t=await gh(repo2,'/contents/data/jobs.json',{},true);
    const list=JSON.parse(t)||[];
    const known=knownJobs();
    if(known.size){
      const fresh=list.filter(x=>x.url&&!known.has(x.url));
      if(fresh.length){
        notifyJobs(fresh.length);
        if(document.querySelector('section#jobs').classList.contains('on'))loadJobs().catch(()=>{});
        else{const b=document.querySelector('nav [data-t="jobs"] .ic');if(b)b.textContent='🔔'}
      }
    }
    saveKnown(list);
  }catch(e){}
}
setInterval(pollJobs,180000); /* كل 3 دقايق والمصفحة مفتوحة */
$('notifyBtn').onclick=async()=>{
  const sent=await ntfy('غرفة التحكم 🔔','اتربطت بالتطبيق بنجاح — تنبيهات الشغلانات هتوصل هنا');
  if(!('Notification' in window)){say(sent?'تم إرسال التنبيه التجريبي إلى ntfy ⏳ (ثواني ويصلك) — المتصفح لا يدعم الإشعارات المحلية':'تعذّر إرسال التنبيه',!sent);return}
  let p=Notification.permission;
  if(p==='default')p=await Notification.requestPermission();
  if(p==='granted')say('التنبيهات اتفعلت: ntfy 🔔 + المتصفح — التجريبي في الطريق');
  else say(sent?'تم إرسال التنبيه التجريبي إلى ntfy ⏳ — وفعّل إشعارات المتصفح من إعداداته':'تعذّر إرسال التنبيه',!sent);
};

/* زر «ابدأ صيد جديد» ← يكتب طلبًا في الريبو ← مراقب الكرون يشغّل الصيّاد */
let huntTimer=null;
$('huntBtn').onclick=async()=>{
  const b=$('huntBtn');b.disabled=true;
  try{
    const payload={requested_at:new Date().toISOString(),by:'control-panel'};
    const body={message:'hunt: request from control panel',content:btoa(JSON.stringify(payload))};
    try{body.sha=(await gh(repo2,'/contents/data/hunt-request.json')).sha}catch(e){}
    await gh(repo2,'/contents/data/hunt-request.json',{method:'PUT',body:JSON.stringify(body)});
    say('اتبعت الطلب ⏳ الصيّاد هيشتغل خلال 5 دقائق — هتابع معاك هنا');
    if(huntTimer)clearInterval(huntTimer);
    huntTimer=setInterval(async()=>{
      try{await gh(repo2,'/contents/data/hunt-request.json')}
      catch(e){
        if(String(e.message).includes('مش موجود')){clearInterval(huntTimer);huntTimer=null;
          ntfy('انتهى الصيد ⚡','الصيّاد خلص — الإعلانات الجديدة في اللوحة','dart');
          loadJobs().then(t=>say('خلص الصيد ⚡ '+t)).catch(()=>say('خلص الصيد — اضغط حدّث'))}
      }
    },15000);
  }catch(e){say(e.message,1)}finally{b.disabled=false}
};
