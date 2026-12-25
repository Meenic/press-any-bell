/* Wire up the desktop and start. */
const tickClock=()=>{const d=new Date(),h=d.getHours(),t=`${h%12||12}:${String(d.getMinutes()).padStart(2,'0')} ${h<12?'am':'pm'}`;$('#clock').innerHTML=`${t}<br>${W()?'1/2/2008':'12/23/2007'}`};
document.addEventListener('click',e=>{
 if(!ac)actx();
 const a=e.target.closest('[data-u]');if(a){e.preventDefault();if(a.closest('#im')&&!wide())shut('im');if(a.closest('#im'))$('#browser').classList.remove('min');go(a.dataset.u);tabs();return}
 const k=e.target.closest('[data-act]');if(k&&ACT[k.dataset.act]){e.preventDefault();ACT[k.dataset.act](k);return}
 const x=e.target.closest('[data-x]');if(x){shut(x.dataset.x);return}
 const s=e.target.closest('[data-say]');if(s){S.log.push(['me',s.dataset.say]);SAY[s.dataset.say]();return}
 const m=e.target.closest('[data-m]');if(m){const f=MENU[m.dataset.m];if(!/Fav|Hist/.test(m.dataset.m))closeMenus();f();return}
 const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
 const w=e.target.closest('[data-w]');if(w){const b=$('#browser');if(w.dataset.w=='min')b.classList.add('min');else{b.classList.toggle('max');b.style.cssText=''}tabs();return}
 const b=e.target.closest('[data-b]');if(b){closeMenus();const[c,v]=b.dataset.b.split(/:(.*)/);
  if(c=='go'){for(const s of['im','pad','srcw'])shut(s);$('#browser').classList.remove('min');go(v)}if(c=='open')open_(v);if(c=='snd'){S.f.mute=!S.f.mute;if(S.f.mute)stopTune();save()}
  if(c=='about')ask('<b>Meridian Home, 2007 edition</b><br>A made-up internet. Every person, place, company and website on it is fictional. Your progress is kept in this browser only.','Close');
  if(c=='wipe')ask('Start over? This forgets every page you have seen, your notes and your chat.','Start over',()=>{S=fresh();save();typing=0;$('#bud').innerHTML='';for(const s of['im','pad','srcw'])shut(s);badge();tickClock();go('ferret.com','nav');hello()});return}
 if(!e.target.closest('#drop,#menu,#begin,#bmenu'))closeMenus();
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');e.preventDefault();if(f)FORM[f.dataset.f](f)});
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeMenus();if((e.key=='Enter'||e.key==' ')&&e.target.closest?.('.cat')){e.preventDefault();ACT.cat(e.target.closest('.cat'))}});
FORM.dig=f=>go('ferret.com/dig?q='+(f.q.value.trim()||'nothing'));
$('#addr').onsubmit=e=>{e.preventDefault();const v=$('#url').value.trim();$('#url').blur();if(v)go(v)};
$('#url').onfocus=e=>e.target.select();
$('#back').onclick=()=>{if(S.pos>0){S.pos--;go(S.hist[S.pos],'nav')}};
$('#fwd').onclick=()=>{if(S.pos<S.hist.length-1){S.pos++;go(S.hist[S.pos],'nav')}};
$('#home').onclick=()=>go('ferret.com');
$('#menu').onclick=()=>$('#drop').hidden?menu():closeMenus();
$('#begin').onclick=()=>$('#bmenu').hidden?begin():closeMenus();
$('#tim').onclick=()=>$('#im').hidden?open_('im'):shut('im');
$('#tpad').onclick=()=>$('#pad').hidden?open_('pad'):shut('pad');
$('#tbr').onclick=()=>{const b=$('#browser'),o=$$('.side').some(w=>!w.hidden);for(const s of['im','pad','srcw'])shut(s);b.classList.toggle('min',!o&&innerWidth>=980&&!b.classList.contains('min'));tabs()};
$('#mynotes').oninput=e=>{S.notes=e.target.value;save()};
/* Drag windows by the title bar on a big screen */
$$('.win .tb').forEach(t=>t.addEventListener('pointerdown',e=>{if(innerWidth<980||e.target.closest('button'))return;const w=t.parentNode;if(w.classList.contains('max'))return;const r=w.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;w.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;right:auto;bottom:auto`;t.setPointerCapture(e.pointerId);
 const mv=v=>{w.style.left=Math.max(60-r.width,Math.min(innerWidth-60,v.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-90,v.clientY-dy))+'px'},up=()=>{t.removeEventListener('pointermove',mv);t.removeEventListener('pointerup',up)};t.addEventListener('pointermove',mv);t.addEventListener('pointerup',up)}));
addEventListener('resize',()=>{if(innerWidth<980)$$('.win').forEach(w=>w.style.cssText='')});
$('#wall').innerHTML=gannet({sky:'dusk'});
$('#icons').innerHTML=[['go:ferret.com','The web','<circle cx="24" cy="24" r="20" fill="#2f9fb0" stroke="#fff" stroke-width="3"/><path d="M4 24h40M24 4q-18 20 0 40M24 4q18 20 0 40" fill="none" stroke="#fff" stroke-width="2.5"/>'],['open:im','Chirp','<path d="M4 8h40v26H22L10 44V34H4z" fill="#ff8a1f" stroke="#fff" stroke-width="3"/><path d="M12 17h24M12 25h16" stroke="#fff" stroke-width="3"/>'],['open:pad','Notes','<path d="M8 4h32v40H8z" fill="#fff3a8" stroke="#fff" stroke-width="3"/><path d="M14 14h20M14 22h20M14 30h12" stroke="#a08020" stroke-width="3"/>']].map(([b,t,p])=>`<button data-b="${b}"><svg viewBox="0 0 48 48">${p}</svg>${t}</button>`).join('');
const hello=()=>say('yo u there??','merry xmas eve eve','ok so i lurk on this lighthouse forum. dont ask','theres a thread about a dead guys TIDE TABLES being wrong. on purpose i think','[[lamplighters.net/t/2214|this thread]]','my moms making me wrap presents so its all you. ping me here if u get stuck');
function start(){
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v&&s.f)S={...fresh(),...s}}catch(e){}
 badge();tabs();tickClock();setInterval(tickClock,15000);
 if(S.f.pend)finale();
 go(S.hist[S.pos]||'ferret.com','nav');
 if(!S.log.length&&!S.q.length)setTimeout(hello,1600);else if(S.q.length)next();
}
start();
