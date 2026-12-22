/* settings.js — الإعدادات: التوكن والريبوهات */
$('repo').value=repo;$('repo2').value=repo2;$('tok').value=token;

$('save').onclick=()=>{
  token=$('tok').value.trim();repo=$('repo').value.trim()||repo;repo2=$('repo2').value.trim()||repo2;
  const ok=SS.set('tok',token)&&SS.set('repo',repo)&&SS.set('repo2',repo2);
  say(ok?'اتحفظ في هذه الجلسة':'المتصفح منع الحفظ',!ok);
  if(ok&&token)dash().catch(e=>say(e.message,1));
};
$('forget').onclick=()=>{token='';$('tok').value='';SS.set('tok','');say('التوكن اتمسح');ribbon('بانتظار التوكن','','ادخل التوكن من الإعدادات')};
act('test',async()=>{await gh(repo2,'');const w=await gh(repo,'/actions/workflows');return 'الاتصال تمام — '+w.total_count+' workflow'});
