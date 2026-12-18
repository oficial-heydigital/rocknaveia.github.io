(function(){
var $=function(i){return document.getElementById(i)},M=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
function esc(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML.replace(/"/g,'&quot;')}
function fd(s){if(!s)return'';var p=s.split('-');return p.length==3?p[2]+'/'+p[1]+'/'+p[0]:s}
$('yr').textContent=new Date().getFullYear();
function drawEvents(E){
 var TZ={timeZone:'America/Sao_Paulo'};
 E=E.filter(function(e){return new Date(e.d)>new Date()}).sort(function(a,b){return new Date(a.d)-new Date(b.d)}).slice(0,6);
 var h='';E.forEach(function(e,i){var t=new Date(e.d);
  h+='<div class="card'+(i?'':' big')+'"><div class="date"><b>'+t.toLocaleDateString('pt-BR',{day:'2-digit',timeZone:TZ.timeZone})+'</b><span>'+M[+t.toLocaleDateString('pt-BR',{month:'numeric',timeZone:TZ.timeZone})-1]+'</span></div><div><h3>'+esc(e.n)+'</h3><p>'+esc(e.l)+(e.c?' · '+esc(e.c):'')+'</p><p>'+t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:TZ.timeZone})+'</p>'+
  '<a class="l" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((e.l||'')+' '+(e.c||''))+'">Como chegar →</a>'+(/^https?:\/\//.test(e.k||'')?' &nbsp; <a class="l" target="_blank" rel="noopener" href="'+esc(e.k)+'">Ingressos →</a>':'')+'</div></div>'});
 $('events').innerHTML=h||'<p>Novas datas em breve! Siga nossas redes.</p>';
}
var C=window.RNV||{};
if(C.calendarId&&C.apiKey){
 var u='https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(C.calendarId)+'/events?singleEvents=true&orderBy=startTime&maxResults=12&timeMin='+encodeURIComponent(new Date().toISOString())+'&key='+C.apiKey;
 fetch(u).then(function(r){return r.json()}).then(function(j){
  drawEvents((j.items||[]).filter(function(x){return x.start&&x.start.dateTime}).map(function(x){return{d:x.start.dateTime,n:x.summary||'Show',l:x.location||'',c:''}}));
 }).catch(function(){$('events').innerHTML='<p>Não foi possível carregar a agenda agora. Volte em instantes!</p>'});
}
var list=[],idx=0;
function show(){$('lc').innerHTML='<img alt="Foto da banda" src="'+list[idx]+'">';$('lb').classList.add('on');$('lp').style.display=$('ln').style.display=list.length>1?'':'none'}
function close(){$('lb').classList.remove('on');$('lc').innerHTML=''}
function step(d){idx=(idx+d+list.length)%list.length;show()}
$('lx').onclick=close;$('lp').onclick=function(){step(-1)};$('ln').onclick=function(){step(1)};
$('lb').onclick=function(e){if(e.target==this)close()};
document.addEventListener('keydown',function(e){if(!$('lb').classList.contains('on'))return;if(e.key=='Escape')close();if(e.key=='ArrowLeft'&&list.length>1)step(-1);if(e.key=='ArrowRight'&&list.length>1)step(1)});
var sx=0;$('lb').addEventListener('touchstart',function(e){sx=e.touches[0].clientX});
$('lb').addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50&&list.length>1)step(d<0?1:-1)});
fetch('data/site.json').then(function(r){return r.json()}).then(function(D){
 var U=D.urgent||{};
 if(U.enabled&&U.message){
  $('urgent-title').textContent=U.title||'Aviso importante';
  $('urgent-message').textContent=U.message;
  if(/^https?:\/\//.test(U.link||'')){
   $('urgent-link').href=U.link;$('urgent-link').textContent=U.linkLabel||'Saiba mais';$('urgent-link').hidden=false;
  }
  $('urgent').hidden=false;
 }
 if(!(C.calendarId&&C.apiKey))drawEvents(D.events||[]);
 var A=D.albums||[];
 $('albums').innerHTML=A.length?A.map(function(a,i){return'<button class="card alb" data-i="'+i+'"><img loading="lazy" alt="Capa do álbum '+esc(a.title)+'" src="'+a.photos[0].full+'"><div><h3>'+esc(a.title)+'</h3><p>'+(a.date?fd(a.date)+' · ':'')+a.photos.length+' fotos</p></div></button>'}).join(''):'<p>Em breve, fotos dos nossos shows!</p>';
 $('albums').onclick=function(e){var b=e.target.closest('.alb');if(!b)return;var a=A[b.dataset.i];
  $('atitle').textContent=a.title;$('photos').innerHTML=a.photos.map(function(p,k){return'<img class="th" loading="lazy" alt="Foto '+(k+1)+' de '+esc(a.title)+'" data-k="'+k+'" src="'+p.thumb+'">'}).join('');
  $('photos').onclick=function(ev){var k=ev.target.dataset.k;if(k==null)return;list=a.photos.map(function(p){return p.full});idx=+k;show()};
  $('albums').hidden=true;$('album').hidden=false;$('galeria').scrollIntoView()};
 $('back').onclick=function(){$('album').hidden=true;$('albums').hidden=false};
 var V=D.videos||[];
 $('vids').innerHTML=V.length?V.map(function(v,i){var th=v.youtube?'<img class="th vt" loading="lazy" alt="" src="https://img.youtube.com/vi/'+v.youtube+'/hqdefault.jpg">':'';
  return'<div class="card">'+th+'<h3 style="margin-top:10px">'+esc(v.title)+'</h3>'+(v.date?'<p class="dt">'+fd(v.date)+'</p>':'')+'<a class="l" href="'+esc(v.url)+'" target="_blank" rel="noopener" data-i="'+i+'">▶ Assistir</a></div>'}).join(''):'<p>Em breve, vídeos!</p>';
 $('vids').onclick=function(e){var a=e.target.closest('a[data-i]');if(!a)return;var v=V[a.dataset.i];if(!v.youtube)return;e.preventDefault();
  $('lc').innerHTML='<iframe allowfullscreen allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/'+v.youtube+'?autoplay=1"></iframe>';$('lb').classList.add('on');$('lp').style.display=$('ln').style.display='none'};
 var G=D.instagram||[];
 if(G.length){$('instagram').hidden=false;$('igm').hidden=false;$('igs').innerHTML=G.slice(0,6).map(function(u){return'<blockquote class="instagram-media" data-instgrm-permalink="'+esc(u)+'" data-instgrm-version="14" style="width:100%;max-width:540px;min-width:300px;background:#fff;border:0;border-radius:12px;margin:0"><a href="'+esc(u)+'" target="_blank" rel="noopener" style="color:#0D0D0D;padding:16px;display:block">Ver publicação no Instagram</a></blockquote>'}).join('');
  var sc=document.createElement('script');sc.async=true;sc.src='https://www.instagram.com/embed.js';document.body.appendChild(sc)}
 var P=D.posts||[];
 $('posts').innerHTML=P.length?P.map(function(p,i){
  var im=(p.images||[]).map(function(s,k){return'<img class="th" loading="eager" alt="Foto do post '+esc(p.title)+'" data-p="'+i+'" data-k="'+k+'" src="'+esc(s)+'">'}).join('');
  var vd=(p.videos||[]).map(function(v,k){return v.youtube?'<a href="'+esc(v.url)+'" data-p="'+i+'" data-v="'+k+'"><img class="th vt" loading="lazy" alt="Vídeo do post" src="https://img.youtube.com/vi/'+v.youtube+'/hqdefault.jpg"></a>':'<video controls preload="metadata" src="'+esc(v.url)+'" style="width:100%;border-radius:12px"></video>'}).join('');
  return'<div class="card"><p class="dt">'+fd(p.date)+'</p><h3>'+esc(p.title)+'</h3>'+(p.body?'<p class="pm" style="color:var(--tx)">'+esc(p.body)+'</p>':'')+(im?'<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr));margin-top:12px">'+im+'</div>':'')+(vd?'<div class="grid" style="margin-top:12px">'+vd+'</div>':'')+'</div>'}).join(''):'<p>Nenhuma novidade por enquanto.</p>';
 $('posts').onclick=function(e){var t=e.target,a=t.closest('a[data-v]');
  if(a){e.preventDefault();var v=P[a.dataset.p].videos[a.dataset.v];$('lc').innerHTML='<iframe allowfullscreen allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/'+v.youtube+'?autoplay=1"></iframe>';$('lb').classList.add('on');$('lp').style.display=$('ln').style.display='none';return}
  if(t.dataset&&t.dataset.k!=null&&t.dataset.p!=null){list=P[t.dataset.p].images;idx=+t.dataset.k;show()}};
}).catch(function(){if(!(C.calendarId&&C.apiKey))drawEvents([]);$('albums').innerHTML=$('vids').innerHTML=$('posts').innerHTML='<p>Conteúdo indisponível no momento.</p>'});
})();
