/* jobs.js — الشغلانات: حيّة من GitHub + كل أقسام الإعلان + زر الصيد */
let jobs=[],sentMap=new Map(),track={};
const arr=v=>Array.isArray(v)?v.filter(Boolean).join(' · '):(v||'غير مذكور');
const STATE={interested:['مهتم','b-run'],applied:['مُقدَّم','b-ok'],closed:['مقفول','b-err'],rejected:['مرفوض','b-err']};
function stateBadge(id){const s=track[id]&&track[id].state;if(!s)return null;const m=STATE[s]||[s,'b-idle'];return el('span',m[0],'badge '+m[1])}

async function loadJobs(){
  say('بيقرأ الشغلانات من GitHub...');
  jobs=JSON.parse(await gh(repo2,'/contents/data/jobs.json',{},true))||[];
  if(!Array.isArray(jobs))jobs=[];
  try{const s=JSON.parse(await gh(repo2,'/contents/data/sent_log.json',{},true));sentMap=new Map(s.map(x=>[x.url,x]))}catch(e){}
  try{track=JSON.parse(await gh(repo2,'/contents/data/tracking.json',{},true))}catch(e){}
  try{const c=await gh(repo2,'/commits?path=data/jobs.json&per_page=1');$('jLast').textContent=c[0]?ago(c[0].commit.author.date):'مفيش'}catch(e){}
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
          loadJobs().then(t=>say('خلص الصيد ⚡ '+t)).catch(()=>say('خلص الصيد — اضغط حدّث'))}
      }
    },15000);
  }catch(e){say(e.message,1)}finally{b.disabled=false}
};
