/* cv.js — السيرة الذاتية: معاينة وتحميل من أحدث نسخة */
async function cvBlob(name){
  const x=await fetch('https://api.github.com/repos/'+repo2+'/contents/cv/'+name,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json'}});
  if(!x.ok)throw Error('مش لاقي '+name+' في الريبو');
  return URL.createObjectURL(await x.blob());
}
async function loadCv(){
  const en=await cvBlob('cv.pdf'),ar=await cvBlob('cv-arabic.pdf');
  $('cvDlEn').href=en;$('cvDlAr').href=ar;
  $('cvFrame').src=en;
  try{$('cvGen').textContent=(await gh(repo2,'/contents/data/cv-count.txt',{},true)).trim()||'0'}catch(e){$('cvGen').textContent='—'}
  try{const c=await gh(repo2,'/commits?path=cv/cv.pdf&per_page=1');$('cvSync').textContent=c[0]?ago(c[0].commit.author.date):'—'}catch(e){}
  return 'السير جاهزة';
}
$('cvPrevEn').onclick=async()=>{try{$('cvFrame').src=await cvBlob('cv.pdf');say('المعاينة: الإنجليزي')}catch(e){say(e.message,1)}};
$('cvPrevAr').onclick=async()=>{try{$('cvFrame').src=await cvBlob('cv-arabic.pdf');say('المعاينة: العربي')}catch(e){say(e.message,1)}};
