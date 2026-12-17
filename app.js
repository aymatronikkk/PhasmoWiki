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
    var gens=[].slice.call(document.querySelectorAll('[data-gen]')).filter(function(b){return b.tagName==='BUTTON'});
    var apply=function(){
      var on=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.dataset.filter});
      var gen=gens.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0].dataset.gen;
      var n=0,pool=0;
      cards.forEach(function(c){
        var ev=c.dataset.ev.split(' ');
        var inGen=gen==='all'||c.dataset.gen===gen; if(inGen)pool++;
        var ok=inGen&&on.every(function(e){return ev.indexOf(e)>-1});
        c.hidden=!ok; if(ok)n++;
      });
      empty.hidden=n>0; reset.hidden=!on.length;
      out.textContent=on.length?('Подходит призраков: '+n+' из '+pool):('Призраков в списке: '+pool+'. Выберите найденные улики, чтобы сузить его.');
    };
    gens.forEach(function(b){b.addEventListener('click',function(){
      gens.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});apply();
    })});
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
    var sb=[].slice.call(document.querySelectorAll('button[data-size]'));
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

  // Maps: fullscreen viewer with zoom/pan
  var dlg=document.getElementById('viewer');
  if(dlg&&mg){
    var stage=document.getElementById('v-stage'),canvas=document.getElementById('v-canvas');
    var st={s:1,x:0,y:0},last=null;
    var paint=function(){canvas.style.transform='translate('+st.x+'px,'+st.y+'px) scale('+st.s+')'};
    var zoomAt=function(f,cx,cy){
      var ns=Math.min(6,Math.max(1,st.s*f)),k=ns/st.s;
      st.x=cx-(cx-st.x)*k;st.y=cy-(cy-st.y)*k;st.s=ns;
      if(ns===1){st.x=0;st.y=0}paint();
    };
    var mid=function(){var r=stage.getBoundingClientRect();return [r.width/2,r.height/2]};
    var openCard=function(card){
      document.getElementById('v-title').textContent=card.dataset.title;
      document.getElementById('v-meta').innerHTML='Тип: '+card.dataset.size+'<br>Трудность: <b>'+card.dataset.diff+'</b>';
      document.getElementById('v-content').innerHTML=card.querySelector('.detail').innerHTML;
      canvas.innerHTML=card.querySelector('.plan svg').outerHTML;
      var col=getComputedStyle(card).getPropertyValue('--c');
      dlg.style.setProperty('--c',col);stage.style.setProperty('--c',col);
      document.getElementById('v-cap').textContent=card.dataset.real?'Планировка по карте сообщества. Цветные метки показывают проклятые предметы: наведите курсор на строку в списке, чтобы найти метку. Колёсико или щипок меняет масштаб.':'Схема комнат: расположение комнат условное, метки показывают, где лежит предмет. Колёсико или щипок меняет масштаб.';
      st={s:1,x:0,y:0};paint();
      dlg.showModal();document.documentElement.style.overflow='hidden';
      dlg.querySelector('.v-side').scrollTop=0;document.getElementById('v-close').focus();
    };
    mg.addEventListener('click',function(e){
      var b=e.target.closest('.plan,.more');if(!b)return;openCard(b.closest('.map'));
    });
    var close=function(){if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();dlg.close()};
    var vc=document.getElementById('v-content');
    var hl=function(e,on){var li=e.target.closest('.cursed li');if(!li)return;var k=li.querySelector('.ci').dataset.i;var p=canvas.querySelector('.pin[data-i="'+k+'"]');if(p)p.classList.toggle('hl',on)};
    vc.addEventListener('mouseover',function(e){hl(e,true)});vc.addEventListener('mouseout',function(e){hl(e,false)});
    document.getElementById('v-close').addEventListener('click',close);
    dlg.addEventListener('close',function(){document.documentElement.style.overflow=''});
    document.getElementById('v-in').addEventListener('click',function(){var m=mid();zoomAt(1.4,m[0],m[1])});
    document.getElementById('v-out').addEventListener('click',function(){var m=mid();zoomAt(1/1.4,m[0],m[1])});
    document.getElementById('v-reset').addEventListener('click',function(){st={s:1,x:0,y:0};paint()});
    stage.addEventListener('wheel',function(e){
      e.preventDefault();var r=stage.getBoundingClientRect();
      zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    var pts={},dist=0;
    stage.addEventListener('pointerdown',function(e){stage.setPointerCapture(e.pointerId);pts[e.pointerId]=[e.clientX,e.clientY];last=[e.clientX,e.clientY];stage.classList.add('drag');dist=0});
    stage.addEventListener('pointermove',function(e){
      if(!pts[e.pointerId])return;
      pts[e.pointerId]=[e.clientX,e.clientY];
      var ids=Object.keys(pts);
      if(ids.length===2){
        var a=pts[ids[0]],b=pts[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(dist){var r=stage.getBoundingClientRect();zoomAt(d/dist,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top)}
        dist=d;
      }else if(st.s>1){
        st.x+=e.clientX-last[0];st.y+=e.clientY-last[1];paint();
      }
      last=[e.clientX,e.clientY];
    });
    var up=function(e){delete pts[e.pointerId];dist=0;stage.classList.remove('drag')};
    stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
    stage.addEventListener('dblclick',function(e){if(st.s>1){st={s:1,x:0,y:0};paint()}else{var r=stage.getBoundingClientRect();zoomAt(2.2,e.clientX-r.left,e.clientY-r.top)}});
    var fs=document.getElementById('v-fs');
    if(dlg.requestFullscreen){
      fs.hidden=false;
      fs.addEventListener('click',function(){if(document.fullscreenElement)document.exitFullscreen();else dlg.requestFullscreen()});
    }
  }
})();
