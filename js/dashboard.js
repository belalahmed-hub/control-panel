/* dashboard.js — الشريط الحي + آخر التغييرات */
async function dash(){
  if(!token){ribbon('بانتظار التوكن','','ادخل التوكن من الإعدادات لتشغيل اللوحة');return}
  ribbon('فحص...','run','بيقرأ من GitHub');
  const c=await gh(repo2,'/commits?per_page=1');
  const last=c[0];
  $('mSync').textContent=last?ago(last.commit.author.date):'مفيش';
  const w=await gh(repo2,'/actions/workflows');
  const actives=w.workflows.filter(x=>x.state==='active').length;
  $('mWf').innerHTML=actives+' <small>/ '+w.total_count+' شغّال</small>';
  const r=await gh(repo,'/actions/workflows');
  let fr=null;
  for(const wf of r.workflows){
    const rr=await gh(repo,'/actions/workflows/'+wf.id+'/runs?per_page=1');
    const x=rr.workflow_runs[0];
    if(x&&(!fr||new Date(x.created_at)>new Date(fr.created_at)))fr=x;
  }
  $('mRun').textContent=!fr?'مفيش':fr.status!=='completed'?'شغال':(fr.conclusion==='success'?'نجح ✅':fr.conclusion==='failure'?'فشل ❌':fr.conclusion);
  const db=JSON.parse(await gh(repo,'/contents/sites.json',{},true));
  $('mSites').textContent=(db.total||(db.sites||[]).length)+'';
  const ageH=last?(Date.now()-new Date(last.commit.author.date))/36e5:999;
  if(ageH>6)ribbon('المزامنة واقفة','err','آخر رفع من '+Math.floor(ageH)+' ساعة — افتح اللاب');
  else ribbon('كل شيء يعمل','ok','المزامنة والأتمتة في مواعيدهما');
  const cm=await gh(repo2,'/commits?per_page=6');
  $('commits').replaceChildren(...cm.map(x=>{const d=el('div',null,'item');d.append(el('div',x.commit.message.split('\n')[0]),el('div',ago(x.commit.author.date)+' · '+x.sha.slice(0,7),'mu mono'));return d}));
}
act('refreshAll',dash);
act('syncNow',async()=>{await gh(repo2,'/actions/workflows/sync-health.yml/dispatches',{method:'POST',body:JSON.stringify({ref:'master'})});return 'اتطلب الفحص — حدّث اللوحة بعد شوية'});
