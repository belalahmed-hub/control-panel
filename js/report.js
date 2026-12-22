/* report.js — عرض تقرير 55 منصة */
act('loadR',async()=>{$('frame').srcdoc=await gh(repo,'/contents/report.html',{},true);return 'التقرير اتفتح'});
