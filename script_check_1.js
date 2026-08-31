
(function(){
  if(!('serviceWorker' in navigator)) return;
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('./sw.js?v=25.37.3',{scope:'./',updateViaCache:'none'}).then(function(reg){
      // Force GitHub Pages to check the new worker instead of keeping an older
      // cached application shell. The previous build could remain visible on
      // phones even after the files had been replaced.
      reg.update().catch(function(){});
      if(reg.waiting){reg.waiting.postMessage('SKIP_WAITING');}
      reg.addEventListener('updatefound',function(){
        var worker=reg.installing;
        if(worker)worker.addEventListener('statechange',function(){
          if(worker.state==='installed' && navigator.serviceWorker.controller){
            if(reg.waiting)reg.waiting.postMessage('SKIP_WAITING');
          }
        });
      });
    }).catch(function(err){
      var el=document.getElementById('status');
      if(el && !navigator.onLine){el.textContent='Offline mode available after first load.';}
      console.warn('Prompt Forge service worker:',err);
    });
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(sessionStorage.getItem('pf25_sw_reloaded')==='1')return;
      sessionStorage.setItem('pf25_sw_reloaded','1');
      window.location.reload();
    });
  });
})();
