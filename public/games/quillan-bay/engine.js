/* The browser, the desktop and the game state. Pages register themselves with P(). */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const PAGES={},SITES={},ACT={},FORM={},KEY='quillan07';
const fresh=()=>({v:{},f:{},cat:[],hist:['ferret.com'],pos:0,log:[],q:[],h:{},notes:'',unread:0});
let S=fresh();
const W=()=>!!S.f.won;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const norm=u=>u.trim().toLowerCase().replace(/^\w+:\/\//,'').replace(/^www\./,'').replace(/\/+$/,'').replace(/\/index$/,'').replace(/\.html?$/,'');

/* site(id, name, css class) then P(url, id, title, html | (q)=>html, {src, hide, run}) */
const site=(id,name,cls,cat)=>SITES[id]={id,name,cls,cat};
const P=(url,s,title,html,o={})=>PAGES[url]={url,s:SITES[s],title,html,...o};
const val=(x,q)=>typeof x=='function'?x(q||''):x;
const expand=h=>h.replace(/\[\[([^|\]]+)\|([\s\S]*?)\]\]/g,(_,u,t)=>`<a href="#" data-u="${esc(u)}"${S.v[u.split('?')[0]]?' class="vis"':''}>${t}</a>`);
const text=p=>expand(val(p.html)).replace(/<svg[\s\S]*?<\/svg>|<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;|\s+/g,' ').trim();

/* ---- browsing ---- */
let cur=null,lt=0;
function go(raw,mode){
 let u=norm(raw||'ferret.com');
 const qi=raw.indexOf('?');let q='';
 if(qi>-1){q=raw.slice(qi+1).replace(/^q=/,'');u=norm(raw.slice(0,qi))}
 if(!PAGES[u]&&!/[.]/.test(u)&&qi<0){q=raw.trim();u='ferret.com/dig'}
 const full=u+(q?'?q='+q:'');
 if(mode!='nav'){S.hist=S.hist.slice(0,S.pos+1);if(S.hist[S.hist.length-1]!==full)S.hist.push(full);if(S.hist.length>60)S.hist.shift();S.pos=S.hist.length-1}
 $('#load').classList.add('on');$('#msg').textContent='Contacting '+u.split('/')[0]+'…';$('#url').value=(innerWidth>=640?'http://www.':'')+full;
 closeMenus();clearTimeout(lt);
 lt=setTimeout(()=>paint(u,q),matchMedia('(prefers-reduced-motion:reduce)').matches?0:240);
}
function paint(u,q,keep){
 const p=PAGES[u],v=$('#view'),y=v.scrollTop;stopTune();
 cur={u,q,p};
 const html=p?val(p.html,q):lost(u);
 v.classList.remove('sel');
 v.innerHTML=`<div class="site ${p?p.s.cls:'s-404'}">${expand(html)}</div>`;
 v.scrollTop=keep?y:0;
 if(p&&!S.v[u]){S.v[u]=1}
 $('#ttl').textContent=(p?p.title:'Address not found')+' - Netpilot';
 $('#load').classList.remove('on');$('#msg').textContent='Done';
 const n=new Set(Object.keys(S.v).filter(k=>PAGES[k]).map(k=>PAGES[k].s.id)).size;
 $('#sites').textContent=`${n} of ${Object.keys(SITES).length} sites visited`;
 $('#back').disabled=S.pos<1;$('#fwd').disabled=S.pos>=S.hist.length-1;
 if(p&&p.run)p.run(q);
 if(p&&p.seen)learn(p.seen);
 save();
}
const again=()=>paint(cur.u,cur.q,1);
const lost=u=>`<h1>The page cannot be found</h1><p>Netpilot looked for <b>${esc(u)}</b> and came back with nothing. It may have been moved, deleted or never written.</p><ul><li>Check the spelling in the address bar.</li><li>Search for it on [[ferret.com|Ferret]].</li><li>If it used to exist, somebody may have kept a copy in [[theattic.org|The Attic]].</li></ul><p><small>Error 404. Sorry about that.</small></p>`;

/* ---- search: a real index over every public page ---- */
const STOP=new Set('the a an of and or to in is are was it for on at with how what where who why did do does i my'.split(' '));
function dig(q){
 const t=q.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w&&!STOP.has(w));
 if(!t.length)return[];
 return Object.values(PAGES).filter(p=>!p.hide&&p.s.id!='ferret').map(p=>{
  const b=text(p),l=b.toLowerCase(),ti=(p.title+' '+p.s.name).toLowerCase();let s=0,hit=0,at=-1;
  for(const w of t){const c=l.split(w).length-1;if(c||ti.includes(w)||p.url.includes(w))hit++;s+=Math.min(c,6)+(ti.includes(w)?9:0)+(p.url.includes(w)?5:0)+(p==PAGES[firstOf(p.s)]&&ti.includes(w)?25:0);if(at<0&&c)at=l.indexOf(w)}
  return{p,s:s*hit*hit,sn:b.slice(Math.max(0,at-50),at+110)}
 }).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).slice(0,14);
}
const mark=(s,q)=>{const t=q.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>1&&!STOP.has(w));return t.length?esc(s).replace(new RegExp('('+t.join('|')+')','gi'),'<b>$1</b>'):esc(s)};

/* ---- menus ---- */
function closeMenus(){$('#drop').hidden=$('#bmenu').hidden=true;$('#menu').setAttribute('aria-expanded',false);$('#begin').setAttribute('aria-expanded',false)}
const MENU={
 'Refresh':()=>go(S.hist[S.pos],'nav'),
 'Page source':()=>{showSrc();open_('srcw')},
 'Select all':()=>$('#view').classList.toggle('sel'),
 'Favourites':()=>list('Sites you have found',Object.values(SITES).map(s=>{const k=Object.keys(S.v).find(u=>PAGES[u]&&PAGES[u].s==s&&!PAGES[u].hide);return k&&[s.name,firstOf(s)]}).filter(Boolean)),
 'History':()=>list('Where you have been',[...new Set(S.hist.slice().reverse())].slice(0,20).map(u=>[(PAGES[u.split('?')[0]]||{title:'Not found'}).title,u]))
};
const firstOf=s=>Object.values(PAGES).find(p=>p.s==s&&!p.hide).url;
function menu(){const d=$('#drop');d.innerHTML=Object.keys(MENU).map(k=>`<button data-m="${k}">${k}${k=='Page source'?'<small>See what the webmaster wrote</small>':k=='Select all'?'<small>Highlight everything on the page</small>':''}</button>`).join('');d.hidden=false;$('#menu').setAttribute('aria-expanded',true)}
function list(t,a){const d=$('#drop');d.innerHTML=`<small style="padding:6px 12px">${t}</small>`+(a.length?a.map(([n,u])=>`<button data-go="${esc(u)}">${esc(n)}<small>${esc(u)}</small></button>`).join(''):'<small style="padding:6px 12px">Nothing yet.</small>');d.hidden=false}
function begin(){const m=$('#bmenu');m.innerHTML=[['go:ferret.com','Search the web'],['open:im','Chirp Messenger'],['open:pad','Notes'],['go:ferret.com/bored','Surprise me'],['snd:',S.f.mute?'Turn sound on':'Turn sound off'],['about:','About this computer'],['wipe:','Start over']].map(([a,t],i)=>(i==4?'<hr>':'')+`<button data-b="${a}">${t}</button>`).join('');m.hidden=false;$('#begin').setAttribute('aria-expanded',true)}
function showSrc(){
 const h=cur.p?expand(val(cur.p.html,cur.q)):lost(cur.u);
 let b=h.replace(/<svg[\s\S]*?<\/svg>/g,'<img src="picture.jpg">').replace(/ data-u="([^"]+)"( class="vis")?/g,'').replace(/<a href="#"/g,'<a').replace(/ data-\w+="[^"]*"/g,'').replace(/></g,'>\n<');
 const c=(cur.p&&cur.p.src?[].concat(cur.p.src):['nothing hidden here. go outside']).map(x=>`<!-- ${x} -->`).join('\n');
 $('#srct').textContent='Source of '+cur.u;
 $('#srcp').innerHTML='&lt;html&gt;\n<i>'+esc(c)+'</i>\n'+esc(b).slice(0,6000)+'\n&lt;/html&gt;';$('#srcp').scrollTop=0;
}

/* ---- windows ---- */
const wide=()=>innerWidth>=640;
function open_(id){for(const k of['im','pad','srcw'])if(k!=id)$('#'+k).hidden=true;$('#'+id).hidden=false;$('#toast').innerHTML='';closeMenus();
 if(id=='im'){S.unread=0;badge();drawLog()}if(id=='pad')drawPad();tabs();save()}
function shut(id){$('#'+id).hidden=true;tabs()}
function tabs(){$('#tim').classList.toggle('on',!$('#im').hidden);$('#tpad').classList.toggle('on',!$('#pad').hidden);$('#tbr').classList.toggle('on',!$('#browser').classList.contains('min')&&$$('.side').every(w=>w.hidden))}
function toast(t,b,fn){const e=document.createElement('button');e.innerHTML=`<b>${esc(t)}</b>${esc(b)}`;e.onclick=()=>{e.remove();fn&&fn()};$('#toast').append(e);while($('#toast').children.length>1)$('#toast').firstChild.remove();setTimeout(()=>e.remove(),5000)}
const badge=()=>{const u=$('#unread');u.textContent=S.unread;u.hidden=!S.unread};

/* ---- what the player knows ---- */
const KNOW={
 wrong:'Walt Pruitt’s tide table for October 22–28 is wrong, but only the morning highs.',
 keepers:'Subtract, turn minutes into letters: KEEPERS. It opened the little door on Walt’s page.',
 light:'Gannet Light used to flash three times, then rest: twelve seconds in all.',
 logbook:'Dale Strunk has a copy of Ambrose Teale’s last six log entries. Walt says to read them down, not across.',
 posy:'Four friends played cards on Thursdays: Ambrose, Ines, Walt, and D., who dealt.',
 dot:'Dot Lindqvist owns the Starlite. Nobody deals but Dot.',
 lamp:'The 1868 deed: any house that shows the light for twenty years becomes the lighthouse and cannot be pulled down.',
 won:'The lens was hanging over the skating rink the whole time.'};
function learn(k){if(!KNOW[k]||S.f['k_'+k])return;S.f['k_'+k]=1;save();if(!$('#pad').hidden)drawPad()}
function drawPad(){const a=Object.keys(KNOW).filter(k=>S.f['k_'+k]);$('#know').innerHTML=(a.length?a.map(k=>`<li>${KNOW[k]}</li>`).join(''):'<li>Nothing yet. This list fills itself in as you work things out.</li>')+(S.cat.length?`<li>Admiral Biscuit, missing cat: seen ${S.cat.length} of 6 times.</li>`:'');$('#mynotes').value=S.notes}

/* ---- Chirp Messenger ---- */
let typing=0;
function say(...m){S.q.push(...m);save();if(!typing)next()}
function next(){
 if(!S.q.length){typing=0;drawLog();return}
 typing=1;drawLog();
 setTimeout(()=>{const m=S.q.shift();if(m==null){typing=0;return}S.log.push(['benj4mn',m]);if($('#im').hidden){S.unread++;badge();if(S.unread==1||!S.q.length)toast('benj4mn',S.unread>1?`${S.unread} new messages. Tap to read them.`:m.replace(/\[\[[^|]+\|([^\]]+)\]\]/g,'$1'),()=>open_('im'))}ping();save();next()},Math.min(1500,500+S.q[0].length*14));
}
const BUD=()=>`<details><summary><span class="dot"></span> benj4mn (online)</summary>${[['papermoth','away: at the rink. obviously'],['dj_kilowatt','away: untangling xmas lights'],['4thOrderAnnie','offline'],['gannetpilot',W()?'offline. "Told you she was lit."':'offline since Sep 14. "Gone to look at the light."']].map(b=>`<p class="off"><span class="dot"></span> <b>${b[0]}</b> ${b[1]}</p>`).join('')}</details>`;
function drawLog(){
 if($('#im').hidden)return;
 $('#bud').innerHTML||($('#bud').innerHTML=BUD());
 $('#log').innerHTML=S.log.map(([w,m])=>w=='sys'?`<p class="sys">${esc(m)}</p>`:`<p class="${w=='me'?'me':''}"><b>${w=='me'?'you':w}:</b> ${expand(esc(m))}</p>`).join('')+(typing?'<p class="sys">benj4mn is typing…</p>':'');
 $('#say').innerHTML=(W()?['so what now?','thanks benj']:['i need a hint','what are we doing again?','seen a cat?']).map(t=>`<button data-say="${t}"${typing?' disabled':''}>${t}</button>`).join('');
 $('#log').scrollTop=1e6;
}
/* Hints follow what the player has already seen, and get blunter each time. */
const HINT={
 a:['theres a thread about it on the lighthouse forum. [[lamplighters.net/t/2214|this one]]','so walts tides vs the towns tides. his are on [[homeharbor.com/~waltpruitt/tides|his page]] and the real ones are on [[townofquillanbay.org/tides|the harbor page]]','put them side by side. only the morning highs are different'],
 b:['how many MINUTES off is each morning. write all 7 down','11, 5, 5... what if 1 is A, 2 is B','ok i did it. its KEEPERS. [[homeharbor.com/~waltpruitt/door|theres a little door]] on his page that wants one word'],
 light:['walt wants the OLD flash pattern of the lighthouse. [[fathom.org/gannet_light|the encyclopedia page]] looks weirdly empty about it','somebody deleted the towns history page. but the web never forgets right? try [[theattic.org|the attic]]','its here: [[theattic.org/2004/townofquillanbay.org/history|the 2004 copy]]. three flashes, twelve seconds'],
 logbook:['walt said read ambroses log DOWN not across. who would even have a copy of the log','theres a conspiracy guy called dale. [[gannettruth.net/log|he has everything]]','first letter of each day. L, O, O, K...'],
 posy:['walts granddaughter has a blog. [[inkblotter.com/papermoth|papermoth]]. one entry is locked','the lock question is what she broke when she was 7. walt keeps a list of [[homeharbor.com/~waltpruitt/bottles|his ships in bottles]]','it was the wren. type wren'],
 dot:['so who is D? someone old, whos good at cards','[[starliterollerdrome.com/dot|the lady who owns the rink]] deals the cards. shes dot'],
 lamp:['i think you have all 3 now. go back to [[homeharbor.com/~waltpruitt/lamproom|the lamp room]]','for ambroses log just take the first letter of each entry. for the cards its whoever D is','3 flashes, 12 seconds, LOOK UP, and Dot'],
 where:['ok so WHERE do you hide a giant glass light for 20 years','what flashes three times and then goes dark for a bit? watch [[vidbucket.com/watch/starlite06|this video]] and count','its the light over the skating rink!!! tell the reporter: [[quillanbaycourier.com/tip|send the paper a tip]]']};
function stage(){const f=S.f;if(!S.v['homeharbor.com/~waltpruitt/tides']||!S.v['townofquillanbay.org/tides'])return f.keepers?mid():'a';if(!f.keepers)return'b';return mid()}
function mid(){const f=S.f;if(!f.lamp){for(const k of['light','logbook','posy','dot'])if(!f['k_'+k])return k;return'lamp'}return'where'}
const SAY={
 'i need a hint':()=>{const k=stage(),n=S.h[k]||0;S.h[k]=Math.min(n+1,HINT[k].length-1);say(HINT[k][n])},
 'what are we doing again?':()=>{const f=S.f;say(...(f.lamp?['walt left PROOF. and he says the light is still lit somewhere in town','figure out where, then [[quillanbaycourier.com/tip|tell the paper]] before jan 2']:f.keepers?['walt was hiding a message. he needs 3 things: how the light flashed, what ambrose wrote, and who dealt the cards','his letter is [[homeharbor.com/~waltpruitt/keepers|here]]']:['old guy named walt ran a tide tables page. he died in september','but his tables for one week in october are wrong. and hes NEVER wrong','start with [[lamplighters.net/t/2214|the thread]]']))},
 'seen a cat?':()=>say(S.cat.length>=6?'you found him 6 times!! go look at [[homeharbor.com/~mrspell|his page]]':S.cat.length?`thats ${S.cat.length} so far. hes in the PICTURES. click him when you see him`:'lol theres a [[homeharbor.com/~mrspell|lost cat page]]. i swear ive seen that cat in the background of other peoples photos'),
 'so what now?':()=>say('refresh everything. the whole internet is losing it',S.cat.length<6?'also you still havent found the cat 6 times':'also go look at [[lamplighters.net/light/gannet|the light list]] lol'),
 'thanks benj':()=>say('np. my mom says im allowed on the computer til 9 now')};

/* ---- sound ---- */
let ac,tn;
const actx=()=>{try{ac=ac||new (window.AudioContext||webkitAudioContext)();ac.resume();return ac}catch(e){}};
function tone(f,t,d,ty,g){const o=ac.createOscillator(),v=ac.createGain();o.type=ty;o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v).connect(tn?tn.out:ac.destination);o.start(t);o.stop(t+d)}
function ping(){if(S.f.mute||!ac)return;const k=tn;tn=null;tone(880,ac.currentTime,.12,'sine',.08);tone(1320,ac.currentTime+.09,.18,'sine',.07);tn=k}
/* An original eight-bar roller-rink organ loop */
const MEL='7 . 9 11 12 . 11 9 7 . 4 . 7 . . . 5 . 7 9 11 . 9 7 5 . 2 . 5 . . . 4 . 7 11 12 . 14 12 11 . 9 . 7 . 4 . 2 5 9 12 11 . 7 . 12 . . . 12 . . .'.split(' '),BAS=[0,0,-3,-3,5,5,-5,0];
function tune(){
 if(!actx())return false;stopTune();const o=ac.createGain();o.gain.value=S.f.mute?0:.5;o.connect(ac.destination);tn={out:o};
 const b=60/138/2,play=()=>{const t=ac.currentTime+.05;MEL.forEach((n,i)=>n!='.'&&tone(261.6*2**(n/12),t+i*b,.26,'square',.05));BAS.forEach((n,i)=>{for(let j=0;j<4;j++){tone(65.4*2**(n/12),t+(i*8+j*2)*b,.2,'triangle',.22);[4,7].forEach(k=>tone(261.6*2**((n+k)/12)/1,t+(i*8+j*2+1)*b,.1,'square',.018))}})};
 play();tn.t=setInterval(play,MEL.length*b*1000);return true}
function stopTune(){if(tn){clearInterval(tn.t);tn.out.disconnect();tn=null}}

/* ---- page actions ---- */
ACT.cat=e=>{const id=e.dataset.id;if(id=='end')return;if(S.cat.includes(id)){toast('Admiral Biscuit','You already spotted him here.');return}
 S.cat.push(id);save();toast('You spotted Admiral Biscuit!',S.cat.length<6?`${S.cat.length} of 6 sightings`:'That is all six. His owner will want to know.',()=>go('homeharbor.com/~mrspell'));if(S.cat.length==6)say('you found the cat!!! [[homeharbor.com/~mrspell|mrs pell]] is going to cry')};
ACT.tune=e=>{const on=!tn;on?tune():stopTune();e.textContent=on?'■ Stop':'▶ Play';e.closest('.plr')?.classList.toggle('on',on)};
ACT.play=e=>{const b=e.closest('.vid'),on=b.classList.toggle('on');e.setAttribute('aria-label',on?'Pause':'Play');clearInterval(b._t);let s=b._s||0;const L=+b.dataset.len,f=n=>`0:${String(n).padStart(2,'0')}`;if(on)b._t=setInterval(()=>{if(!b.isConnected)return clearInterval(b._t);s=b._s=(s+1)%(L+1);b.querySelector('.vt').textContent=f(s)+' / '+f(L);b.querySelector('.vp i').style.width=s/L*100+'%'},1000)};

function ask(t,yes,fn){const o=document.createElement('div');o.className='ask';o.style.zIndex=70;o.setAttribute('role','dialog');o.innerHTML=`<p>${t}</p><button>${yes}</button><button>Cancel</button>`;$('#desk').append(o);const[b,c]=o.querySelectorAll('button');b.onclick=()=>{o.remove();fn&&fn()};c.onclick=()=>o.remove();if(!fn)c.remove();b.focus()}
