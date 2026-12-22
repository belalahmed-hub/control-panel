/* main.js — الإقلاع: ربط التنقل + التحميل الأولي + سحب للتحديث */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
if(token)dash().catch(e=>say(e.message,1));
else ribbon('بانتظار التوكن','','ادخل التوكن من الإعدادات لتشغيل اللوحة');

/* سحب للأسفل لحدّث القسم المفتوح (زي تطبيقات الأخبار) */
let pullY=null;
document.addEventListener('touchstart',e=>{pullY=document.scrollingElement.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
document.addEventListener('touchmove',e=>{
  if(pullY==null)return;
  if(e.touches[0].clientY-pullY>90){
    pullY=null;
    const id=(document.querySelector('section.on')||{}).id;
    try{
      if(id==='dash')dash(true).catch(()=>{});
      else if(id==='wf'){wfTab().catch(()=>{});runs().catch(()=>{})}
      else if(id==='jobs')loadJobs().catch(()=>{});
      else if(id==='apps')loadApps().catch(()=>{});
      else if(id==='cv')loadCv().catch(()=>{});
      else if(id==='sites')$('loadS').click();
      say('اتحدّث ↑');
    }catch(e){}
  }
},{passive:true});
document.addEventListener('touchend',()=>{pullY=null},{passive:true});
