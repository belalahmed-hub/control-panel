/* core.js — أدوات مشتركة: التخزين، GitHub، رسائل، شارات */
const $=i=>document.getElementById(i);
const SS={get(k){try{return localStorage.getItem(k)||''}catch(e){return''}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
let token=SS.get('tok'),repo=SS.get('repo')||'belalahmed-hub/freelance-research',repo2=SS.get('repo2')||'belalahmed-hub/opencode-config';
let ntfyTopic=SS.get('ntfy')||'job-hunter-767047b95cdf'; /* موضوع تطبيق ntfy */

const say=(t,e)=>{const m=$('msg');m.textContent=t;m.className=e?'err':''};

/* إرسال تنبيه إلى تطبيق ntfy (يعمل من المتصفح مباشرة — بلا سيرفر) */
async function ntfy(title,message,tags){
  if(!ntfyTopic)return false;
  try{
    const x=await fetch('https://ntfy.sh/'+encodeURIComponent(ntfyTopic),{
      method:'PUT',
      body:JSON.stringify({topic:ntfyTopic,title,message,tags:tags||'bell',priority:3}),
      headers:{'Content-Type':'application/json'}
    });
    return x.ok;
  }catch(e){return false}
}
setInterval(()=>{$('clock').textContent=new Date().toLocaleString('ar-EG')},1000);

async function gh(r,path,opt={},raw){
  if(!token)throw Error('حط التوكن من الإعدادات أولًا');
  const x=await fetch('https://api.github.com/repos/'+r+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'}});
  if(!x.ok){const w={401:'التوكن غلط أو انتهى',403:'التوكن ناقصه صلاحية',404:'الريبو أو الملف مش موجود',422:'الـ workflow مفيهوش تشغيل يدوي'};throw Error(w[x.status]||'GitHub رد بخطأ '+x.status)}
  if(raw)return x.text();
  const t=await x.text();return t?JSON.parse(t):{};
}
const act=(id,fn)=>$(id).onclick=async()=>{const b=$(id);b.disabled=true;say('لحظة...');try{say(await fn()||'')}catch(e){say(e.message,1)}finally{b.disabled=false}};
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
function link(u,t){if(!/^https?:\/\//i.test(u||''))return el('span','');const a=el('a',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a}
const B={success:['نجح','b-ok'],failure:['فشل','b-err'],cancelled:['أُلغي','b-idle'],in_progress:['شغال','b-run'],queued:['انتظار','b-run'],action_required:['محتاج تدخّل','b-err']};
function badge(s){const m=B[s]||[s||'—','b-idle'];return el('span',m[0],'badge '+m[1])}
function ago(iso){const d=(Date.now()-new Date(iso))/1000;if(d<60)return 'دلوقتي';if(d<3600)return Math.floor(d/60)+' د';if(d<86400)return Math.floor(d/3600)+' س';return Math.floor(d/86400)+' ي'}
function ribbon(state,cls,sub){$('pulse').className='pulse '+cls;$('rState').textContent=state;$('rSub').textContent=sub}

/* ===== التنقل بين الأقسام ===== */
function tab(t){
  document.querySelectorAll('nav button,section').forEach(x=>x.classList.remove('on'));
  document.querySelector('nav [data-t="'+t+'"]').classList.add('on');
  $(t).classList.add('on');say('');
  if(t==='dash')dash().catch(e=>say(e.message,1));
  if(t==='wf'){wfTab().catch(e=>say(e.message,1));runs().catch(()=>{})}
  if(t==='jobs'&&!jobs.length)loadJobs().catch(e=>say(e.message,1));
  if(t==='apps')loadApps().catch(e=>say(e.message,1));
  if(t==='cv')loadCv().catch(e=>say(e.message,1));
}
