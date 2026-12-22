/* main.js — الإقلاع: ربط التنقل والتحميل الأولي */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
if(token)dash().catch(e=>say(e.message,1));
else ribbon('بانتظار التوكن','','ادخل التوكن من الإعدادات لتشغيل اللوحة');
