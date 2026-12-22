/* automation.js — قوائم الأتمتة + سجل التشغيلات */
async function wfTab(){
  const rows=[];
  /* جمع قوائم الريبوهات مع بعض أولًا (متوازي) */
  const [d2,d1]=await Promise.all([gh(repo2,'/actions/workflows'),gh(repo,'/actions/workflows')]);
  for(const pair of [[d2,repo2,'المزامنة'],[d1,repo,'البيانات']]){
    const d=pair[0],r=pair[1],label=pair[2];
    /* تشغيلات كل workflow بالتوازي */
    const rrs=await Promise.all(d.workflows.map(w=>gh(r,'/actions/workflows/'+w.id+'/runs?per_page=1').catch(()=>({workflow_runs:[]}))));
    d.workflows.forEach((w,i)=>{
      const last=(rrs[i].workflow_runs||[])[0];
      const tr=el('tr');
      const c0=el('td',w.name);c0.dataset.l='الاسم';
      const c1=el('td',label,'mu');c1.dataset.l='الريبو';
      const c2=el('td',w.state==='active'?'شغّال':'واقف');c2.dataset.l='الحالة';
      tr.append(c0,c1,c2);
      const td=el('td');td.dataset.l='آخر تشغيل';
      if(last){td.append(badge(last.conclusion||last.status),el('div',ago(last.created_at),'mu mono'))}
      tr.append(td);
      const td2=el('td');td2.dataset.l='إجراء';
      const go=el('button',null);go.textContent='شغّل';go.style.minHeight='36px';go.style.padding='4px 12px';
      go.onclick=async()=>{go.disabled=true;try{await gh(r,'/actions/workflows/'+w.id+'/dispatches',{method:'POST',body:JSON.stringify({ref:'master'})});say('اتطلب تشغيل: '+w.name)}catch(e){say(e.message,1)}finally{go.disabled=false}};
      const tg=el('button',w.state==='active'?'وقف':'شغّل');tg.style.minHeight='36px';tg.style.padding='4px 12px';
      tg.onclick=async()=>{
        if(w.state==='active'&&tg.dataset.s!=='1'){tg.dataset.s='1';tg.textContent='أكّد';return}
        tg.disabled=true;
        try{await gh(r,'/actions/workflows/'+w.id+'/'+(w.state==='active'?'disable':'enable'),{method:'PUT'});say((w.state==='active'?'اتوقف: ':'اتشغّل: ')+w.name);wfTab()}catch(e){say(e.message,1)}finally{tg.disabled=false}};
      td2.append(go,document.createTextNode(' '),tg);
      tr.append(td2);
      rows.push(tr);
    });
  }
  const tb=el('table');
  const hr=el('tr');['الاسم','الريبو','الحالة','آخر تشغيل','إجراء'].forEach(h=>hr.append(el('th',h)));
  tb.append(hr,...rows);
  $('wfList').replaceChildren(tb);
}
act('wfLoad',wfTab);

async function runs(){
  /* الريبوهات مع بعض، ثم كل التشغيلات بالتوازي */
  const [w2,w1]=await Promise.all([gh(repo2,'/actions/workflows'),gh(repo,'/actions/workflows')]);
  const jobsWf=[];
  [[w2,repo2],[w1,repo]].forEach(([w,r])=>w.workflows.forEach(x=>jobsWf.push([r,x.id])));
  const rrs=await Promise.all(jobsWf.map(([r,id])=>gh(r,'/actions/workflows/'+id+'/runs?per_page=5').catch(()=>({workflow_runs:[]}))));
  const items=[];
  rrs.forEach((rr,i)=>{const r=jobsWf[i][0];for(const x of rr.workflow_runs||[])items.push([r,x])});
  items.sort((a,b)=>new Date(b[1].created_at)-new Date(a[1].created_at));
  $('runs').replaceChildren(...items.slice(0,12).map(([r,x])=>{
    const d=el('div',null,'item');
    const hd=el('div');hd.append(badge(x.conclusion||x.status),document.createTextNode(' '+x.name));d.append(hd,el('div',ago(x.created_at)+' · '+r.split('/')[1],'mu mono'),link(x.html_url,'التفاصيل'));
    return d}));
}
