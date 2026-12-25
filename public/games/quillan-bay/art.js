/* All pictures on this little internet are drawn here as SVG. Every sprite is original. */
const RB=['#ff4d5e','#ff9d2e','#ffe14a','#4fd36a','#3fb4f2','#8a62e8'];
document.getElementById('defs').innerHTML=`<defs>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0e2a4d"/><stop offset=".55" stop-color="#3c6f8f"/><stop offset="1" stop-color="#f6a45c"/></linearGradient>
<linearGradient id="nite" x2="0" y2="1"><stop stop-color="#070d2a"/><stop offset="1" stop-color="#2a3f7c"/></linearGradient>
<linearGradient id="day" x2="0" y2="1"><stop stop-color="#5aa9dc"/><stop offset="1" stop-color="#d9eef5"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#2f7d8f"/><stop offset="1" stop-color="#0a3546"/></linearGradient>
<linearGradient id="tow" x2="1"><stop stop-color="#fff"/><stop offset=".6" stop-color="#e6e3da"/><stop offset="1" stop-color="#9aa2a8"/></linearGradient>
<linearGradient id="brs" x2="1"><stop stop-color="#f7dc8a"/><stop offset=".5" stop-color="#c79431"/><stop offset="1" stop-color="#7d5514"/></linearGradient>
<linearGradient id="gls" x2="1"><stop stop-color="#e9fbff"/><stop offset=".5" stop-color="#a5dbe6"/><stop offset="1" stop-color="#5fa3b6"/></linearGradient>
<linearGradient id="flr" x2="0" y2="1"><stop stop-color="#6b3f2a"/><stop offset="1" stop-color="#d1905a"/></linearGradient>
<linearGradient id="wll" x2="0" y2="1"><stop stop-color="#1b1042"/><stop offset="1" stop-color="#4a2380"/></linearGradient>
<linearGradient id="bma" x2="0" y2="1"><stop stop-color="#fffbe0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3a8" stop-opacity=".12"/></linearGradient>
<linearGradient id="bmh" x2="1"><stop stop-color="#fffbe0" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></linearGradient>
<linearGradient id="rnb" x2="1">${RB.map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient>
<radialGradient id="glo"><stop stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffeeb0" stop-opacity=".55"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></radialGradient>
<linearGradient id="btl" x2="0" y2="1"><stop stop-color="#eefaf6" stop-opacity=".9"/><stop offset=".5" stop-color="#b9dcd4" stop-opacity=".45"/><stop offset="1" stop-color="#7fb1a8" stop-opacity=".8"/></linearGradient>
</defs>`;
const svg=(w,h,b,l='',x='')=>`<svg viewBox="0 0 ${w} ${h}" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'} ${x}>${b}</svg>`;
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

/* The lens: the same drawing everywhere it appears, so sharp eyes can recognise it. */
const lens=(x,y,s=1,lit=0)=>{
 const pr=k=>N(5,i=>{const a=(66-i*9)*k,w=25+i*5.2;return `<path d="M${-w} ${a}Q0 ${a+7*k} ${w} ${a}l3 ${-5*k}Q0 ${a+2*k} ${-w-3} ${a-5*k}z" fill="${i%2?'#fff':'#d3f3fa'}" opacity="${i%2?.75:.6}"/>`});
 return `<g transform="translate(${x} ${y}) scale(${s})">${lit?'<circle r="120" fill="url(#glo)"/>':''}
 <path d="M-9-96H9l3 14h-24zM-26-82h52l5 11h-62z" fill="url(#brs)"/>
 <path d="M-25-71C-46-50-52-26-52 0s6 50 27 71h50C46 50 52 26 52 0S46-50 25-71z" fill="url(#gls)" stroke="#8a6420" stroke-width="3"/>
 ${pr(1)}${pr(-1)}
 <circle r="22" fill="#c9f1fa" stroke="#3f8296" stroke-width="1.5"/><circle r="15" fill="#eafcff" stroke="#3f8296"/><circle r="8" fill="${lit?'#fff7c4':'#fff'}" stroke="#3f8296"/>
 <ellipse cx="-39" rx="8" ry="21" fill="#c9f1fa" stroke="#3f8296"/><ellipse cx="39" rx="8" ry="21" fill="#a9d6e2" stroke="#3f8296"/>
 <path d="M-27-70C-31-30-31 30-27 70M27-70C31-30 31 30 27 70" fill="none" stroke="url(#brs)" stroke-width="4"/>
 <path d="M-29 71h58l6 12h-70z" fill="url(#brs)"/></g>`};

const cat=(x,y,s,id)=>`<g class="cat" data-act="cat" data-id="${id}" tabindex="0" role="button" aria-label="A ginger cat with a white bib" transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-52" width="56" height="58" fill="transparent"/>
<path d="M12-4c14 2 18-10 10-20" fill="none" stroke="#d9772b" stroke-width="6" stroke-linecap="round"/><path d="M-13 0c-4-16 2-28 13-28s17 12 13 28z" fill="#e88a3a"/><path d="M-6 0c-3-10 0-20 6-20s9 10 6 20z" fill="#fff"/>
<circle cy="-35" r="12" fill="#e88a3a"/><path d="M-11-40l-1-12 9 6zM11-40l1-12-9 6z" fill="#d9772b"/><path d="M0-45v6M-5-44v4M5-44v4" stroke="#b85a18" stroke-width="2"/><path d="M-5-31q5 6 10 0l-5-3z" fill="#fff"/><circle cx="-5" cy="-36" r="2" fill="#223"/><circle cx="5" cy="-36" r="2" fill="#223"/></g>`;

const tower=(x,y,s,lit)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0-13-112h26L20 0z" fill="url(#tow)"/><path d="M-16-62l1.7-26h28.6L16-62z" fill="#c23b2e"/><path d="M6-62l-.6-26h8.9L16-62z" fill="#8e261d"/><path d="M-19-112h38v5h-38z" fill="#333c44"/><path d="M-10-134h20v22h-20z" fill="${lit?'#fff3b0':'#6c7f88'}" stroke="#333c44" stroke-width="2"/><path d="M-13-134q13-16 26 0z" fill="#8e261d"/><path d="M0-148v6" stroke="#333c44" stroke-width="2"/><path d="M-4 0v-14q4-6 8 0V0zM-3-40h6v9h-6z" fill="#4a5058"/></g>`;

/* Gannet Light on its headland. o.sky: dusk|nite|day */
const gannet=(o={})=>{const sky=o.sky||'dusk',n=sky!='day';return svg(480,300,`<rect width="480" height="300" fill="url(#${sky})"/>
${sky=='nite'?N(40,i=>`<circle cx="${i*97%480}" cy="${i*53%150}" r="${i%3?.8:1.4}" fill="#fff"/>`):''}
${n?'<circle cx="96" cy="62" r="17" fill="#fff4d2"/><circle cx="103" cy="58" r="15" fill="#123357"/>':'<path d="M40 60q14-22 34-8 20-16 34 6 20 0 14 14H34q-8-6 6-12z" fill="#fff"/>'}
<path d="M0 186h480v114H0z" fill="url(#sea)"/>
<path d="M0 186q60-20 130-8t120-2v10z" fill="${n?'#274b63':'#8db7bf'}"/>
${N(16,i=>`<path d="M${i*61%470} ${198+i*6}q12-5 24 0t24 0" fill="none" stroke="#bfe5ea" stroke-width="1.4" opacity="${.15+i*.02}"/>`)}
${n&&!o.dark?'<path d="M350 60 480 34v52z" fill="#fff4c0" opacity=".4"/><path d="M350 60 0 92v66z" fill="#fff4c0" opacity=".24"/>':''}
<path d="M250 300q-6-40 26-62 8-46 60-58l110-6 34 8v118z" fill="#35463f"/><path d="M250 300q-6-40 26-62 8-46 60-58l12 0q-34 22-36 60-28 22-24 60z" fill="#22312d"/><path d="M336 180l110-6 34 8v8l-40-6-96 4z" fill="#6f8a53"/>
${tower(350,180,.86,n&&!o.dark)}
<path d="M392 180v-22l22-14 24 14v22z" fill="#d9d3c4"/><path d="M387 160l27-19 29 19-4 2-25-15-23 15z" fill="#7a3329"/><path d="M400 164h9v9h-9zM421 164h9v9h-9z" fill="${n?'#ffd56a':'#4a5a63'}"/>
${o.cat?cat(446,182,.55,o.cat):''}`,o.l||'Gannet Light on its headland above the bay','preserveAspectRatio="xMidYMid slice"')};

const sk=(x,y,s,c,p='#26304a')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="4" rx="22" ry="3.5" opacity=".35"/><path d="M-2-24-9-3M3-24l9 11 10-1" stroke="${p}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-14-3h11v4h-11zM18-17h7v9h-5z" fill="#fff"/><path d="M-12 3h1M-5 3h1M27-15v1M27-9v1" stroke="#e0342b" stroke-width="4" stroke-linecap="round"/><path d="M-8-50q9-7 14 0l1 27H-8z" fill="${c}"/><path d="M-6-46-19-36M4-46l15 4" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/><circle cx="-1" cy="-60" r="7.5" fill="#d9a27c"/><path d="M-9-60q0-10 9-9 8 1 7 7-8-3-16 2z" fill="#2b1a12"/></g>`;
/* Inside the Starlite. o.mv animates the light: three sweeps, then dark, every 12 s. */
const rink=(o={})=>svg(480,300,`<rect width="480" height="300" fill="url(#wll)"/>
<path d="M0 0h480v26l-240-8L0 26z" fill="#0d0826"/>${N(7,i=>`<path d="M${i*80} 0l40 24 40-24" fill="none" stroke="#392a6b" stroke-width="3"/>`)}
<path d="M0 158h480v142H0z" fill="url(#flr)"/>${N(9,i=>`<path d="M${240+(i-4)*34} 158 ${240+(i-4)*110} 300" stroke="#5a3322" opacity=".45"/>`)}
<path d="M0 150h480v10H0z" fill="#e23c86"/><path d="M0 146h480v4H0z" fill="#ffd34a"/>
<text x="92" y="112" font-family="Righteous,sans-serif" font-size="30" fill="#ff8fd0" stroke="#fff" stroke-width=".6" text-anchor="middle">STARLITE</text><path d="M392 74l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#ffe14a"/>
<g class="${o.mv?'swp':''}"><g class="b1"><path d="M240 84 20 300h130z" fill="url(#bma)"/><path d="M34 246l84-24 14 9-86 27z" fill="url(#rnb)" opacity=".85"/><path d="M66 190l54-10 6 5-56 13z" fill="url(#rnb)" opacity=".7"/></g>
<g class="b2"><path d="M240 84 170 300h140z" fill="url(#bma)"/><path d="M186 262l98-5 4 11-104 7z" fill="url(#rnb)" opacity=".85"/><path d="M214 184l54-1 1 6-56 2z" fill="url(#rnb)" opacity=".7"/></g>
<g class="b3"><path d="M240 84 330 300h130z" fill="url(#bma)"/><path d="M350 224l88 20-10 11-90-23z" fill="url(#rnb)" opacity=".85"/><path d="M344 178l62 12-6 7-62-14z" fill="url(#rnb)" opacity=".7"/></g></g>
<path d="M240 0v40" stroke="#c79431" stroke-width="3"/>${lens(240,84,.5,!o.mv)}
${sk(110,214,.9,'#22b8a6')}${sk(330,204,.8,'#ff7a3c')}${sk(214,252,1.1,'#ffd34a','#5a2c78')}${sk(408,250,1,'#e0457b')}
${o.cat?cat(o.cx||38,150,.62,o.cat):''}${o.st?`<text x="466" y="288" text-anchor="end" font-family="VT323,monospace" font-size="24" fill="#ffb84a" stroke="#4a1c00" stroke-width="3" paint-order="stroke">${o.st}</text>`:''}`,o.l||'Skaters under the big glass light at the Starlite Rollerdrome');

const lensPhoto=()=>svg(400,300,`<rect width="400" height="300" fill="#54504a"/><path d="M0 0h400v300H0z" fill="#8f8a80"/>${N(6,i=>`<path d="M${i*80-10} 0v220" stroke="#4c4841" stroke-width="7"/>`)}<path d="M0 60h400M0 150h400" stroke="#4c4841" stroke-width="4"/><path d="M0 214h400v86H0z" fill="#3a3732"/><path d="M150 236h100l18 64H132z" fill="#25231f"/>${lens(200,146,.98)}
<g fill="#1f1d1a"><circle cx="326" cy="120" r="21"/><path d="M286 300c-2-80 4-150 40-154 40 0 52 70 50 154z"/><path d="M306 104q20-22 42 0l6 4h-54z"/><path d="M312 128q14 34 28 0z" fill="#cfc9bd"/></g>`,'Archive photo: keeper Ambrose Teale beside the glass lens in the lantern room','class="bw"');

const cards=()=>svg(440,300,`<rect width="440" height="300" fill="#c9a978"/><path d="M0 0q220 60 440 0v190q-220 40-440 0z" fill="#b08c58"/><path d="M196 30h48v64h-48z" fill="#f4e6c4"/><path d="M220 30v64M196 62h48" stroke="#7d6036" stroke-width="3"/><path d="M0 206q220 34 440 0v94H0z" fill="#6f5230"/>
<g fill="#4a3620"><path d="M52 262c0-62 14-92 46-92s44 30 46 92z"/><circle cx="98" cy="146" r="24"/><path d="M160 214c0-46 10-66 32-66s32 20 32 66z"/><circle cx="192" cy="128" r="20"/><path d="M234 214c0-46 8-66 30-66s32 20 32 66z"/><circle cx="265" cy="128" r="19"/><path d="M304 262c0-62 14-92 44-92s46 30 48 92z"/><circle cx="348" cy="146" r="23"/></g>
<path d="M80 150q18 44 36 0-2 40-18 42-16-4-18-42z" fill="#e9dcbd"/><path d="M174 122h38l-4-14h-30z" fill="#2f2213"/><path d="M247 124q18-30 36 0-18-10-36 0zM326 142q22-36 46 0 4 14-4 18-6-22-20-22t-18 22q-8-4-4-18z" fill="#8a6a3c"/><path d="M240 176l8 6 10-8M282 172l6 8" stroke="#e9dcbd" stroke-width="4"/>
<ellipse cx="222" cy="244" rx="134" ry="34" fill="#8d6b3e"/><ellipse cx="222" cy="239" rx="134" ry="34" fill="#a78350"/><path d="M96 230l20-6 6 14-20 6zM190 216h18v14h-18zM250 216l17 3-3 13-16-3z" fill="#f4e6c4"/>
<path d="M318 228q-40-12-60 14" fill="none" stroke="#4a3620" stroke-width="14" stroke-linecap="round"/><path d="M232 238l22-8 5 13-22 8zM206 248l20-6 4 12-20 6z" fill="#fff5da"/>
<path d="M330 262h44v10h-44z" fill="#e9dcbd"/><circle cx="338" cy="277" r="6" fill="#2f2213"/><circle cx="366" cy="277" r="6" fill="#2f2213"/>
<path d="M6 6h428v288H6z" fill="none" stroke="#f7ecd3" stroke-width="12"/>`,'Old photo: four friends playing cards at a small round table; the woman on the right is dealing');

const tug=(l='Tugboat')=>svg(200,120,`<path d="M0 88q25-8 50 0t50 0 50 0 50 0v32H0z" fill="#2f7d8f"/><path d="M22 66h150q8 0 6 8l-10 22H38Q24 90 22 66z" fill="#b8352a"/><path d="M22 66h150q8 0 7 7H23z" fill="#fff"/><path d="M58 40h56v26H58z" fill="#f4ead0"/><path d="M64 46h12v11H64zM82 46h12v11H82zM100 46h9v11h-9z" fill="#3c6f8f"/><path d="M54 34h64v7H54z" fill="#8e261d"/><path d="M126 26h18v40h-18z" fill="#1d2b33"/><path d="M126 34h18v8h-18z" fill="#ffb52e"/><path d="M134 20q-10-12 4-14 6-8 16-2 14-2 10 10-10 8-30 6z" fill="#dfe7ea"/>${N(4,i=>`<circle cx="${50+i*32}" cy="82" r="6" fill="#1d2b33"/>`)}`,l);

const bottle=(c,n,gone)=>svg(240,110,`<path d="M20 100h170l-8-10H28z" fill="#7a4a22"/><path d="M14 54c0-26 12-36 34-36h104c22 0 26 14 40 22h26v28h-26c-14 8-18 22-40 22H48C26 90 14 80 14 54z" fill="url(#btl)" stroke="#6d978f" stroke-width="2"/><path d="M216 40h14v28h-14z" fill="#b9854c"/>
${gone?'<path d="M50 88l12-18 8 18zM96 88l5-12 9 12zM132 88l16-22 2 22z" fill="#cfe9e3" stroke="#6d978f"/><path d="M110 20l-10 22 14 12-8 34" fill="none" stroke="#6d978f" stroke-width="2.5"/>':`<path d="M34 78q15-6 30 0t30 0 30 0 26 0l-4 10H46z" fill="#3a8aa0"/><path d="M58 66h78l-12 14H70z" fill="${c}"/>${N(n,i=>`<path d="M${74+i*22} 66V28" stroke="#5a3a1a" stroke-width="2"/><path d="M${75+i*22} 30q14 14 0 32z" fill="#fffaf0" stroke="#c9bfa5"/>`)}`}<path d="M34 34q50-12 110-4" stroke="#fff" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/>`,gone?'An empty, cracked bottle':'Ship in a bottle');

const ferret=()=>svg(420,250,`<path d="M4 250C40 176 120 146 206 146s172 30 210 104z" fill="#7b4a21"/><path d="M4 250C40 176 120 146 206 146s172 30 210 104h-20C356 190 286 164 206 164S62 190 24 250z" fill="#7fb63a"/><path d="M4 250C40 176 120 146 206 146s172 30 210 104h-7C372 182 292 153 206 153S46 182 11 250z" fill="#a7d95a"/><path d="M70 232l10 6M112 240l8-6M300 236l12 5M340 226l8 8" stroke="#5a3214" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="196" cy="196" rx="74" ry="30" fill="#2e1a0b"/>
<path d="M150 204c-6-70 0-150 52-152 54 2 52 88 44 152-30 14-70 14-96 0z" fill="#e9c795"/><path d="M168 204c-6-46 4-84 32-84s36 40 30 84c-20 8-44 8-62 0z" fill="#fff3dd"/>
<path d="M152 34q-18-22-2-28 18-4 22 18zM250 34q18-22 2-28-18-4-22 18z" fill="#c99a5c"/><path d="M155 26q-8-12 0-14 8 0 10 10zM247 26q8-12 0-14-8 0-10 10z" fill="#f3b7a5"/>
<path d="M140 62c0-38 30-50 61-50s61 12 61 50c0 32-24 50-61 50s-61-18-61-50z" fill="#f3dab1"/><path d="M146 56c10-18 40-14 55-4 15-10 45-14 55 4 2 18-10 26-24 25-14 0-22-8-31-8s-17 8-31 8c-14 1-26-7-24-25z" fill="#5d3a1f"/>
<circle cx="177" cy="60" r="9" fill="#fff"/><circle cx="225" cy="60" r="9" fill="#fff"/><circle cx="180" cy="62" r="5.5" fill="#1a0f06"/><circle cx="228" cy="62" r="5.5" fill="#1a0f06"/><circle cx="182" cy="60" r="1.8" fill="#fff"/><circle cx="230" cy="60" r="1.8" fill="#fff"/>
<path d="M192 80q9-5 18 0-2 10-9 10t-9-10z" fill="#e0706a"/><path d="M201 90v6q-10 9-18 0M201 96q10 9 18 0" fill="none" stroke="#5d3a1f" stroke-width="2.5" stroke-linecap="round"/>
<path d="M156 150q-26 6-30 32" stroke="#c99a5c" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M242 146q34-4 48-26" stroke="#c99a5c" stroke-width="20" stroke-linecap="round" fill="none"/>
<path d="M302 116l26 30" stroke="#7a2f0d" stroke-width="11" stroke-linecap="round"/><circle cx="322" cy="72" r="38" fill="#d8f4ff" opacity=".75"/><circle cx="322" cy="72" r="38" fill="none" stroke="#ff8a1f" stroke-width="10"/><path d="M302 62q8-16 24-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="292" cy="120" r="12" fill="#c99a5c"/>`,'A cheerful ferret climbing out of its burrow with a magnifying glass');

const harborwalk=()=>svg(480,270,`<rect width="480" height="270" fill="url(#day)"/><path d="M0 120h480v150H0z" fill="#b9bfc4"/><path d="M30 60h180v66H30zM230 44h220v82H230z" fill="#e8dfd0"/><path d="M30 60h180v12H30zM230 44h220v14H230z" fill="#8a6f5a"/>${N(5,i=>`<path d="M${42+i*33} 82h24v30h-24z" fill="#8fc0d8"/>`)}${N(6,i=>`<path d="M${242+i*34} 70h26v42h-26z" fill="#8fc0d8"/>`)}<path d="M0 126h480v10H0z" fill="#8d959b"/>
${N(12,i=>`<path d="M${i*42} 150l-14 44M${i*48-20} 214l-20 56" stroke="#fff" stroke-width="3"/>`)}${N(9,i=>`<g transform="translate(${20+i*52} ${160+(i%2)*4})"><path d="M0 22q2-12 10-12l6-10h16l7 10q7 0 7 12z" fill="${['#c0392b','#2c5d8f','#dfe3e6','#3b3f44'][i%4]}"/><path d="M17 3h13l5 7H12z" fill="#cfe6f0"/><circle cx="11" cy="23" r="5"/><circle cx="36" cy="23" r="5"/></g>`)}
<g transform="translate(372 226)"><path d="M0 0h70v6H0zM4-16h62v8H4zM8 6v14M62 6v14" fill="#7a4a22" stroke="#7a4a22" stroke-width="3"/></g>${N(4,i=>`<g transform="translate(${70+i*96} 232)"><path d="M-3 0h6v22h-6z" fill="#6b4a2c"/><circle cy="-8" r="17" fill="#58a045"/><circle cx="-5" cy="-13" r="8" fill="#7cc162"/></g>`)}
${cat(404,226,.62,'hald')}`,'Artist impression of Harborwalk Commons: mostly parking');

const truthPhoto=()=>svg(480,270,`<rect width="480" height="270" fill="#0a120c"/><path d="M0 190q160-34 300-18t180-10v108H0z" fill="#121d14"/>${tower(108,184,.7,1)}<circle cx="250" cy="176" r="46" fill="url(#glo)"/><circle cx="292" cy="180" r="46" fill="url(#glo)"/><path d="M236 168q4-24 24-24h52v44h-76z" fill="#1c2a20"/><path d="M312 152h70v36h-70z" fill="#1c2a20"/><path d="M322 128h46v26h-46z" fill="#26382b"/><circle cx="260" cy="190" r="10" fill="#050805"/><circle cx="362" cy="190" r="10" fill="#050805"/><ellipse cx="345" cy="140" rx="46" ry="34" fill="none" stroke="#ff2b2b" stroke-width="4"/>
<text x="352" y="92" fill="#ff2b2b" font-family="Anton,Impact,sans-serif" font-size="22" text-anchor="middle">WHAT IS UNDER THE BLANKET??</text>${cat(436,216,.66,'dale')}<path d="M436 190" /><ellipse cx="437" cy="198" rx="32" ry="36" fill="none" stroke="#ffe14a" stroke-width="3" pointer-events="none"/><text x="374" y="254" fill="#ffe14a" font-family="Anton,Impact,sans-serif" font-size="17" text-anchor="middle">UNIDENTIFIED CREATURE</text>`,'Murky night photo of a pickup truck beside the lighthouse with something under a blanket','class="grn"');

const glassPics=[()=>svg(120,120,'<rect width="120" height="120" fill="#efe9df"/><path d="M42 20h36q-8 22 6 42 10 26-10 42H46q-20-16-10-42 14-20 6-42z" fill="#2f9fb0" opacity=".85"/><path d="M50 30q-2 20-8 34-6 18 4 32" stroke="#d8f6fb" stroke-width="5" fill="none" stroke-linecap="round"/>','Blue glass vase'),
()=>svg(120,120,'<rect width="120" height="120" fill="#efe9df"/><path d="M14 58q46 60 92 0-10 44-46 44T14 58z" fill="#d9622b"/><ellipse cx="60" cy="58" rx="46" ry="12" fill="#f4a35c"/><path d="M28 70q10 18 26 24" stroke="#ffe2c4" stroke-width="4" fill="none" stroke-linecap="round"/>','Orange glass bowl'),
()=>svg(120,120,`<rect width="120" height="120" fill="#efe9df"/>${N(6,i=>`<path d="M60 60L${60+48*Math.cos(i*1.047)} ${60+48*Math.sin(i*1.047)}A48 48 0 0 1 ${60+48*Math.cos(i*1.047+1.047)} ${60+48*Math.sin(i*1.047+1.047)}z" fill="${RB[i]}" stroke="#333" stroke-width="3" opacity=".85"/>`)}`,'Round stained-glass window')];

const gull=(x,y,s,f=1)=>`<g transform="translate(${x} ${y}) scale(${s*f} ${s})"><path d="M-44-8Q-22-34 0-6q22-28 46-4-26-6-42 14-6 12-16 0Q-24-10-44-8z" fill="#eef2f4"/><path d="M-44-8q10-14 20-15l-4 8zM46-10q-10-14-20-15l4 8z" fill="#39434a"/><ellipse cx="-2" cy="6" rx="16" ry="9" fill="#fff"/><circle cx="-16" cy="0" r="8" fill="#fff"/><path d="M-23 0l-13 4 13 3z" fill="#ffb52e"/><circle cx="-18" cy="-2" r="1.8"/></g>`;
const gullVid=()=>svg(480,300,`<rect width="480" height="300" fill="url(#day)"/><path d="M0 170h480v130H0z" fill="#4a94a6"/><path d="M0 232h480v68H0z" fill="#a9835a"/>${N(8,i=>`<path d="M${i*62} 232v68" stroke="#7d5c3a" stroke-width="3"/>`)}<g><circle cx="150" cy="122" r="30" fill="#e2ab85"/><path d="M120 116q2-34 34-30 28 4 26 28-26-14-60 2z" fill="#8a8f94"/><path d="M96 300c0-90 12-140 54-142 42 2 56 52 56 142z" fill="#2c5d8f"/><circle cx="142" cy="122" r="3"/><circle cx="164" cy="122" r="3"/><ellipse cx="154" cy="138" rx="7" ry="9" fill="#5a1f1a"/><path d="M196 196q34-4 54-26" stroke="#2c5d8f" stroke-width="22" stroke-linecap="round"/></g><path d="M254 158l44-22 8 14-44 22z" fill="#f2cf8d"/><path d="M256 163l44-22 2 4-44 22z" fill="#58a045"/><g class="gl">${gull(352,130,1.35)}</g>${cat(424,232,.8,'vid')}`,'A gull stealing a sandwich on the pier');

const ending=()=>svg(480,320,`<rect width="480" height="320" fill="url(#nite)"/>${N(50,i=>`<circle cx="${i*89%480}" cy="${i*47%170}" r="${i%4?.8:1.5}" fill="#fff"/>`)}<path d="M0 210h480v110H0z" fill="#dfe8f5"/><path d="M0 190q90-30 190-12t290-10v60H0z" fill="#24356b"/>${tower(410,182,.62,1)}<path d="M410 97 480 76v40z" fill="#fff4c0" opacity=".3"/>
<g class="swp"><path class="b1" d="M206 138 20 0h110z" fill="url(#bma)"/><path class="b2" d="M206 138 160 0h92z" fill="url(#bma)"/><path class="b3" d="M206 138 290 0h110z" fill="url(#bma)"/></g>
<path d="M56 262v-86q150-66 300 0v86z" fill="#4a2380"/><path d="M56 176q150-66 300 0v-12q-150-66-300 0z" fill="#eef4ff"/><path d="M170 138q36-14 72 0v12h-72z" fill="#fff3b0" stroke="#c79431" stroke-width="3"/><text x="206" y="196" text-anchor="middle" font-family="Righteous,sans-serif" font-size="34" fill="#ff8fd0" stroke="#fff" stroke-width=".7">STARLITE</text><path d="M182 262v-46h48v46z" fill="#ffd34a"/><path d="M206 216v46" stroke="#4a2380" stroke-width="3"/>${N(4,i=>`<path d="M${74+i*24} 214h16v22H${74+i*24}zM${254+i*24} 214h16v22h-16z" fill="#ffb8e2"/>`)}
${sk(270,290,.8,'#22b8a6')}${sk(130,296,.9,'#ff7a3c')}${cat(330,288,.8,'end')}${N(30,i=>`<circle cx="${i*61%480}" cy="${(i*37)%300}" r="1.8" fill="#fff" opacity=".8"/>`)}`,'The Starlite at night in the snow, its light sweeping the sky','preserveAspectRatio="xMidYMid slice"');

/* Small things: badges, avatars, buttons */
const hsh=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const av=n=>{const h=hsh(n),c=['#c0392b','#2c5d8f','#2a7d5f','#8a4fb0','#c77a1a','#3b4a54'][h%6],k=[
 tower(32,60,.36,1),`<g transform="translate(32 34)">${gull(0,0,.55)}</g>`,'<path d="M32 14v36M18 38q2 14 14 14t14-14M24 24h16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="12" r="5" fill="none" stroke="#fff" stroke-width="4"/>',
 '<path d="M12 46h28l12-22-16 8z" fill="#ffd56a"/><path d="M12 46l-4-10 32-4v14z" fill="#e9a62c"/>','<circle cx="32" cy="40" r="15" fill="#ffd56a"/><path d="M0 42h64v22H0z" fill="#1d4257"/>','<path d="M10 40q22 18 44 0l-6 14H16z" fill="#fff"/><path d="M32 12v26M34 14l16 20H34zM30 18 18 34h12z" fill="#fff" stroke="#fff"/>'][(h>>>3)%6];
 return svg(64,64,`<rect width="64" height="64" fill="${c}"/>${k}`,'','class="av"')};
const bt=(a,b,bg='#123',fg='#fff',ac='#ff8a1f')=>`<span class="b88" style="background:${bg};color:${fg};border-color:${ac}"><i style="background:${ac}"></i><span>${a}<b>${b}</b></span></span>`;
const count=n=>`<span class="cnt">${[...String(n)].map(d=>`<i>${d}</i>`).join('')}</span>`;
const digs=()=>`<span class="dig">${svg(120,40,'<path d="M0 0h120v40H0z" fill="#ffd400"/><path d="M-10 40l20-40h16L6 40zM30 40 50 0h16L46 40zM70 40 90 0h16L86 40zM110 40l20-40v40z" fill="#111"/>')}<b>UNDER CONSTRUCTION</b></span>`;
