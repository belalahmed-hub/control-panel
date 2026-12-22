/* dashboard.js — الشريط الحي + آخر التغييرات (طلبات متوازية + تحديث تلقائي صامت) */
async function dash(silent){
  if(!token){ribbon('بانتظار التوكن','','ادخل التوكن من الإعدادات لتشغيل اللوحة');return}
  if(!silent)ribbon('فحص...','run','بيقرأ من GitHub');
  try{
    /* كل الطلبات الأساسية مع بعض (متوازية) بدل ورا بعض */
    const [c,w,r,db,cm]=await Promise.all([
      gh(repo2,'/commits?per_page=1'),
      gh(repo2,'/actions/workflows'),
      gh(repo,'/actions/workflows'),
      gh(repo,'/contents/sites.json',{},true),
      gh(repo2,'/commits?per_page=6')
    ]);
    const last=c[0];
    $('mSync').textContent=last?ago(last.commit.author.date):'مفيش';
    const actives=w.workflows.filter(x=>x.state==='active').length;
    $('mWf').innerHTML=actives+' <small>/ '+w.total_count+' شغّال</small>';
    /* آخر تشغيل: تشغيلات كل workflow بالتوازي */
    const runRs=await Promise.all(r.workflows.map(wf=>gh(repo,'/actions/workflows/'+wf.id+'/runs?per_page=1').catch(()=>({workflow_runs:[]}))));
    let fr=null;
    for(const rr of runRs){
      const x=rr.workflow_runs&&rr.workflow_runs[0];
      if(x&&(!fr||new Date(x.created_at)>new Date(fr.created_at)))fr=x;
    }
    $('mRun').textContent=!fr?'مفيش':fr.status!=='completed'?'شغال':(fr.conclusion==='success'?'نجح ✅':fr.conclusion==='failure'?'فشل ❌':fr.conclusion);
    const dbj=JSON.parse(db);
    $('mSites').textContent=(dbj.total||(dbj.sites||[]).length)+'';
    const ageH=last?(Date.now()-new Date(last.commit.author.date))/36e5:999;
    if(ageH>6)ribbon('المزامنة واقفة','err','آخر رفع من '+Math.floor(ageH)+' ساعة — افتح اللاب');
    else ribbon('كل شيء يعمل','ok','المزامنة والأتمتة في مواعيدهما');
    $('commits').replaceChildren(...cm.map(x=>{const d=el('div',null,'item');d.append(el('div',x.commit.message.split('\n')[0]),el('div',ago(x.commit.author.date)+' · '+x.sha.slice(0,7),'mu mono'));return d}));
  }catch(e){
    if(silent){ribbon('تعذّر التحديث','err','الشبكة بطيئة — هي تتحدّث لوحدها');return}
    throw e;
  }
}
act('refreshAll',()=>dash());
act('syncNow',async()=>{await gh(repo2,'/actions/workflows/sync-health.yml/dispatches',{method:'POST',body:JSON.stringify({ref:'master'})});return 'اتطلب الفحص — حدّث اللوحة بعد شوية'});

/* تحديث تلقائي صامت كل دقيقة — بس لو قسم الرئيسية مفتوح والصفحة ظاهرة */
setInterval(()=>{
  if(!token||document.hidden)return;
  if(document.querySelector('section#dash').classList.contains('on'))dash(true).catch(()=>{});
},60000);
