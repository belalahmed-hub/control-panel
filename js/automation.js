/* automation.js — قوائم الأتمتة + سجل التشغيلات */
async function wfTab(){
  const rows=[];
  for(const pair of [[repo2,'المزامنة'],[repo,'البيانات']]){
    const r=pair[0],label=pair[1];
    const d=await gh(r,'/actions/workflows');
    for(const w of d.workflows){
      const rr=await gh(r,'/actions/workflows/'+w.id+'/runs?per_page=1');
      const last=rr.workflow_runs[0];
      const tr=el('tr');
      tr.append(el('td',w.name),el('td',label,'mu'),el('td',w.state==='active'?'شغّال':'واقف'));
      const td=el('td');
      if(last){td.append(badge(last.conclusion||last.status),el('div',ago(last.created_at),'mu mono'))}
      tr.append(td);
      const td2=el('td');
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
    }
  }
  const tb=el('table');
  const hr=el('tr');['الاسم','الريبو','الحالة','آخر تشغيل','إجراء'].forEach(h=>hr.append(el('th',h)));
  tb.append(hr,...rows);
  $('wfList').replaceChildren(tb);
}
act('wfLoad',wfTab);

async function runs(){
  const items=[];
  for(const r of [repo2,repo]){
    const d=await gh(r,'/actions/workflows');
    for(const w of d.workflows){
      const rr=await gh(r,'/actions/workflows/'+w.id+'/runs?per_page=5');
      for(const x of rr.workflow_runs)items.push([r,x]);
    }
  }
  items.sort((a,b)=>new Date(b[1].created_at)-new Date(a[1].created_at));
  $('runs').replaceChildren(...items.slice(0,12).map(([r,x])=>{
    const d=el('div',null,'item');
    const hd=el('div');hd.append(badge(x.conclusion||x.status),document.createTextNode(' '+x.name));d.append(hd,el('div',ago(x.created_at)+' · '+r.split('/')[1],'mu mono'),link(x.html_url,'التفاصيل'));
    return d}));
}
