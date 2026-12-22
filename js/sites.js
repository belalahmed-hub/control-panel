/* sites.js — منصات العمل الحر (55 منصة) */
let sites=[];
function draw(){
  const q=$('q').value.toLowerCase(),fm=$('fMode').value;
  const f=sites.filter(s=>(!fm||s.mode===fm)&&JSON.stringify(s).toLowerCase().includes(q));
  $('list').replaceChildren(...f.map(s=>{
    const d=el('details',null,'item');
    d.append(el('summary',(s.name||s.id||'?')+' — '+(s.mode==='manual'?'يدوي':'آلي')));
    for(const k of ['country','cat','status','mode_reason'])if(s[k])d.append(el('div',k+': '+s[k],'mu'));
    const ex=s.fields&&s.fields.experience&&s.fields.experience.value;
    if(ex)d.append(el('div','الخبرة: '+ex.slice(0,300)+(ex.length>300?'…':''),'mu'));
    d.append(link(s.url,'افتح المنصة'));
    return d}));
  say('عرض '+f.length+' من '+sites.length+' منصة');
}
act('loadS',async()=>{const d=JSON.parse(await gh(repo,'/contents/sites.json',{},true));sites=d.sites||d;draw();$('mSites').textContent=sites.length;return 'اتحمّل '+sites.length+' منصة'});
$('q').oninput=draw;$('fMode').onchange=draw;
