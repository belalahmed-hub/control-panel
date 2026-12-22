/* apps.js — سجل التقديمات */
async function loadApps(){
  let sent=[],bids={};
  try{sent=JSON.parse(await gh(repo2,'/contents/data/sent_log.json',{},true))}catch(e){}
  try{track=JSON.parse(await gh(repo2,'/contents/data/tracking.json',{},true))}catch(e){}
  try{bids=JSON.parse(await gh(repo2,'/contents/data/bids.json',{},true))}catch(e){}
  const n=sent.length;
  $('aTot').textContent=n;
  $('aAvg').textContent=n?Math.round(sent.reduce((a,b)=>a+(b.score||0),0)/n):'—';
  const latest=sent.map(x=>x.sent_at).filter(Boolean).sort().pop();
  $('aLast').textContent=latest?ago(latest):'—';
  $('aTrk').textContent=Object.keys(track).length;
  const tb=el('table'),hr=el('tr');
  ['التاريخ','الوظيفة','الدرجة','الحالة','المزايدات'].forEach(h=>hr.append(el('th',h)));
  tb.append(hr);
  for(const x of [...sent].sort((a,b)=>(b.sent_at||'').localeCompare(a.sent_at||''))){
    const tr=el('tr');
    const c0=el('td',(x.sent_at||'').slice(0,10),'mono');c0.dataset.l='التاريخ';tr.append(c0);
    const td=el('td');td.dataset.l='الوظيفة';td.append(link(x.url,x.title||x.id||'?'));
    if(x.company)td.append(el('div',x.company,'mu'));
    tr.append(td);
    const c2=el('td',x.score!=null?x.score+'/100':'—','mono');c2.dataset.l='الدرجة';tr.append(c2);
    const st=stateBadge(x.id),std=el('td');std.dataset.l='الحالة';
    if(st)std.append(st);else std.textContent='—';
    tr.append(std);
    const bi=bids[x.id]&&bids[x.id].history;
    const c4=el('td',bi&&bi.length?bi[bi.length-1].n+' مزايد ('+bi[bi.length-1].date.slice(5)+')':'—','mono');c4.dataset.l='المزايدات';
    tr.append(c4);
    tb.append(tr);
  }
  $('aList').replaceChildren(tb);
  try{
    const md=await gh(repo2,'/contents/data/applications.md',{},true);
    const lines=md.split('\n').filter(l=>l.trim()&&!l.startsWith('#')&&!l.match(/^\|[\s|-]+\|$/));
    const wrap=el('div',null,'item');
    if(lines.length)for(const l of lines)wrap.append(el('div',l.replace(/^\||\|$/g,'').split('|').map(s=>s.trim()).join(' — '),'mu'));
    else wrap.append(el('div','مفيش سجل مفصّل بعد','mu'));
    $('aMd').replaceChildren(wrap);
  }catch(e){$('aMd').replaceChildren(el('div','مفيش ملف applications.md','mu'))}
  return 'اتحمّل '+n+' تقديم';
}
$('aLoad').onclick=()=>loadApps().then(t=>say(t)).catch(e=>say(e.message,1));
