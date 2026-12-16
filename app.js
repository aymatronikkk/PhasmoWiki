(function(){
  // EMF meter on the home page: LEDs light up once, up to level 5
  var leds=document.querySelectorAll('.led');
  if(leds.length){
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    leds.forEach(function(l,i){
      if(reduce){l.classList.add('on');return}
      setTimeout(function(){l.classList.add('on')},500+i*380);
    });
  }

  // Ghosts: filter by evidence
  var gg=document.getElementById('ghost-grid');
  if(gg){
    var cards=[].slice.call(gg.querySelectorAll('.ghost'));
    var btns=[].slice.call(document.querySelectorAll('[data-filter]'));
    var out=document.getElementById('count'),empty=document.getElementById('empty'),reset=document.getElementById('reset');
    var apply=function(){
      var on=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.dataset.filter});
      var n=0;
      cards.forEach(function(c){
        var ev=c.dataset.ev.split(' ');
        var ok=on.every(function(e){return ev.indexOf(e)>-1});
        c.hidden=!ok; if(ok)n++;
      });
      empty.hidden=n>0; reset.hidden=!on.length;
      out.textContent=on.length?('Подходит призраков: '+n+' из '+cards.length):('Всего призраков: '+cards.length+'. Выберите найденные улики, чтобы сузить список.');
    };
    btns.forEach(function(b){b.addEventListener('click',function(){
      b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');apply();
    })});
    reset.addEventListener('click',function(){btns.forEach(function(b){b.setAttribute('aria-pressed','false')});apply()});
    apply();
  }

  // Maps: filter by size
  var mg=document.getElementById('map-grid');
  if(mg){
    var maps=[].slice.call(mg.querySelectorAll('.map'));
    var sb=[].slice.call(document.querySelectorAll('[data-size]'));
    var mc=document.getElementById('count');
    var run=function(){
      var cur=sb.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0].dataset.size;
      var n=0;
      maps.forEach(function(m){var ok=cur==='all'||m.dataset.size===cur;m.hidden=!ok;if(ok)n++});
      mc.textContent='Карт: '+n;
    };
    sb.forEach(function(b){b.addEventListener('click',function(){
      sb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});run();
    })});
    run();
  }
})();
