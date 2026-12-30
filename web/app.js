(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const courses=GK.courses,guides=[];courses.forEach((c,n)=>c.experiments.forEach(e=>e.guides.forEach(g=>{g.course=c.code;g.odd=n%2;guides.push(g)})));
const guideOf=id=>guides.find(g=>g.id===id)||guides.find(g=>g.id==='dk014-2b');
const store={get(k){try{return localStorage.getItem('gk_'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('gk_'+k,v)}catch(e){}}};
let mode=store.get('mode')==='DURING'?'DURING':'BEFORE';
const key=g=>(mode==='BEFORE'?'ready_':'step_')+g.id,saved=g=>Math.min(g.steps.length-1,Math.max(0,parseInt(store.get(key(g))||'0',10)||0));
const keep=(g,s)=>{store.set(key(g),s);store.set('last',g.id)};

const P={back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',sound:'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',cube:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',warn:'M12 3.5L22 20H2zM12 10v4.5M12 17.3v.1',table:'M3 5h18v14H3zM3 10h18M9 5v14',play:'M8 5l11 7-11 7z',eye:'M2 12q10-15 20 0q-10 15-20 0zM12 9a3 3 0 1 0 .01 0z',pen:'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5',tick:'M5 12.5l5 5L19 7',hand:'M8.5 12.5V5a1.6 1.6 0 0 1 3.2 0v5.5M11.7 10V9a1.6 1.6 0 0 1 3.200 0v2M14.900 11v-.6a1.600 1.600 0 0 1 3.200 0V15q0 6-5.600 6-3.700 0-5.500-3L4.700 14q-.9-1.600.5-2.300 1.300-.6 2.300.8l1 1.300'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const round=(n,label,cls='',act='')=>`<button class="round press ${cls}" aria-label="${label}" data-act="${act}">${icon(n)}</button>`;
const title=(t,tag='h1')=>`<${tag} class="title" aria-label="${esc(t)}">${t.split(' ').map((w,i)=>`<span aria-hidden="true"><i style="--n:${i}">${esc(w)}</i></span>`).join(' ')}</${tag}>`;
const logo='<svg viewBox="0 0 58 74" aria-hidden="true"><path d="M6 45q11.5-5 23 0t23 0A23 23 0 0 1 6 45z" fill="#ff7a21"/><path d="M22.5 6V22.94A23 23 0 1 0 52 45H32M35.5 6V22.94A23 23 0 0 1 44.39 27.91M18 6H40" fill="none" stroke="#3d1145" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let uid=0;
const art=odd=>{const i='v'+uid++;return odd?`<svg class="art" viewBox="0 0 150 176" aria-hidden="true"><g transform="rotate(12 75 88)"><clipPath id="${i}"><path d="M52 6v118a23 23 0 0 0 46 0V6z"/></clipPath><path d="M52 6v118a23 23 0 0 0 46 0V6z" fill="#ffffff21"/><g clip-path="url(#${i})"><rect class="sway" style="transform-origin:75px 72px" x="-25" y="72" width="200" height="200" fill="#b23ccf"/></g><path d="M52 6v118a23 23 0 0 0 46 0V6M44 6h62" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`
 :`<svg class="art" viewBox="0 0 150 176" aria-hidden="true"><clipPath id="${i}"><path d="M58 8v52L14 148q-7 18 12 18h98q19 0 12-18L92 60V8z"/></clipPath><path d="M58 8v52L14 148q-7 18 12 18h98q19 0 12-18L92 60V8z" fill="#ffffff66"/><g clip-path="url(#${i})"><rect class="sway" style="transform-origin:75px 104px" x="-25" y="104" width="200" height="200" fill="#ffc93c"/></g><path d="M58 8v52L14 148q-7 18 12 18h98q19 0 12-18L92 60V8M50 8h50" fill="none" stroke="#3d1145" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`};

let toastT;function say(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2800)}
const el=(cls,html)=>{const d=document.createElement('main');d.className='screen '+cls;d.innerHTML=html;return d};
const go=h=>{location.hash='#/'+h};
const tabs=(names,on,label)=>`<div class="tabs" role="group" aria-label="${label}" style="--c:${names.length};--i:${on};${names.length>2?'--fs:15px':''}">${names.map((n,i)=>`<button data-tab="${i}" aria-pressed="${i===on}">${n}</button>`).join('')}</div>`;
function setTab(r,i,odd){const t=$('.tabs',r);t.style.setProperty('--i',i);t.style.setProperty('--b',odd?'var(--pur)':'var(--yel)');t.style.setProperty('--t',odd?'#fff':'var(--pur)');t.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))}

// ---------- Screens ----------
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const S={
 home(){const g=guideOf(store.get('last')),s=saved(g),m=mode==='BEFORE'?'Before lab':'During lab';
  const e=el('home',`<div class="in"><div class="brand">${logo}GuideKimia</div>${title('Which lab today?')}
  <button class="resume press arr" style="--n:1" data-go><i style="--f:${Math.round((1-s/g.steps.length*.85)*100)}%"></i><span><span class="h">${esc(g.title)}</span><br><span class="mute s15">${s?`${m}, step ${s+1} of ${g.steps.length}`:`${g.course}, ${m.toLowerCase()}`}</span></span></button>
  ${courses.map((c,i)=>`<button class="course press arr ${i%2?'p':''}" style="--n:${2+i}" data-c="${c.code}"><span class="h">${c.code}</span><br>${c.name}${art(i%2)}<small>${c.experiments.length} experiments</small></button>`).join('')}
  ${apple&&!standalone()&&!store.get('tip')?`<div class="tip arr" style="--n:6"><div class="h">Keep it on your iPhone</div>In Safari, tap Share, then <b>Add to Home Screen</b>. It opens like an app and works without internet.<br><button data-tip>Hide this</button></div>`:''}
  <div class="tip arr" style="--n:7"><div class="h">You need the AR card</div><a href="../print/GuideKimia-cards-A4-black-white.pdf" style="color:inherit">Get the card to print</a>, or tap the cube button in a guide to use 3D without it.</div>
  <a class="site press" href="../"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 .01 0zM3 12h18M12 3q-8 9 0 18q8-9 0-18"/></svg><span><span class="h">Visit the website</span><br>Print the card, watch the videos, get the Android app</span></a>
  <p class="made"><span class="h">Created by Amirul Amrin</span><br>A student project, not an official Ministry of Education app.</p></div>`);
  e.onclick=ev=>{const c=ev.target.closest('[data-c]');if(c)go('list/'+c.dataset.c);else if(ev.target.closest('[data-go]'))go('g/'+g.id+(mode==='BEFORE'?'/ar':'/safe'));else if(ev.target.closest('[data-tip]')){store.set('tip',1);ev.target.closest('.tip').remove()}};return e},

 list(code){let i=Math.max(0,courses.findIndex(c=>c.code===code));const e=el('fix',`<div class="top">${round('back','Back','m','back')}${tabs(courses.map(c=>c.code),i,'Course')}</div><div class="scroll"><div class="in"></div></div>`);
  const fill=()=>{const c=courses[i];$('.in',e).innerHTML=`${title(c.name)}<p class="mute" style="margin:6px 0 18px">${c.manual}</p>${c.experiments.map((x,n)=>`<section class="exp arr" style="--n:${n}"><header><b>${n+1}</b><div><h2>${esc(x.title)}</h2><span class="mute s15">Manual page ${x.page}</span></div></header>${x.guides.map(g=>`<button class="row press" data-g="${g.id}"><span><span class="h">${esc(g.title)}</span><span class="mute s15">${g.place.includes(', ')?g.place.split(', ')[1]+', ':''}${g.steps.length} steps</span></span>${g.approved?'':'<span class="draft">Draft</span>'}</button>`).join('')}</section>`).join('')}<div style="height:calc(24px + var(--sb))"></div>`;setTab(e,i,i%2)};
  fill();e.onclick=ev=>{const t=ev.target.closest('[data-tab]'),g=ev.target.closest('[data-g]');if(t){i=+t.dataset.tab;fill();$('.scroll',e).scrollTop=0;history.replaceState(history.state,'','#/list/'+courses[i].code);here=location.hash}else if(g)go('g/'+g.dataset.g)};return e},

 detail(g){const e=el('fix',`<div class="scroll"><div class="hero ${g.odd?'p':''}"><div class="in">${art(g.odd)}${round('back','Back','','back')}${title(g.title)}</div></div><div class="in body">
  <p class="arr" style="font-size:19px">${g.place}. ${esc(g.aim)}</p><div>${tabs(['Before lab','During lab'],mode==='DURING'?1:0,'Mode')}<p class="mute s16" data-m style="margin-top:10px"></p></div>
  ${g.approved?'':'<p class="note">Draft. A lecturer must check this guide before you use it in the lab.</p>'}
  <button class="pre press" data-pre>${icon('pen')}<span><span class="h">Write your pre-lab</span><span class="mute s15">Procedure in passive, with a diagram for every step</span></span></button>
  <button class="pre press" data-exp>${icon('eye')}<span><span class="h">What to expect</span><span class="mute s15">A table of predictions, and why it happens</span></span></button>
  <button class="pre press" data-vid>${icon('play')}<span><span class="h">Watch the experiment</span><span class="mute s15">Lab videos by matriculation lecturers, on YouTube</span></span></button>
  <button class="pre press" data-res>${icon('table')}<span><span class="h">Record your results</span><span class="mute s15">${g.sheet.fields.length||g.sheet.runs.length||g.sheet.grid?'Type your readings and see the working':'Write what you see, then compare it with the prediction'}</span></span></button>
  <div class="kit"><h3>Set out</h3><div>${g.apparatus.map(a=>`<span>${esc(a)}</span>`).join('')}</div></div>${g.chemicals.length?`<div class="kit c"><h3>Chemicals</h3><div>${g.chemicals.map(a=>`<span>${esc(a)}</span>`).join('')}</div></div>`:''}
  <div><h3 style="font-size:21px;margin:22px 0 6px">Follow along</h3>${g.steps.length} steps, lab manual page ${g.page}</div></div></div><div class="foot"><button class="main" data-next><span></span></button></div>`);
  const fill=()=>{const d=mode==='DURING';setTab(e,d?1:0,d);$('[data-m]',e).textContent=d?'Do the real experiment. Steps with flames, flammable liquids or strong acid ask you to put the phone down.':'Get ready: see every step in AR and read the notes. No chemicals needed.';$('[data-next] span',e).textContent=d?'Check safety first':'Get ready'};
  fill();e.onclick=ev=>{const t=ev.target.closest('[data-tab]');if(t){mode=+t.dataset.tab?'DURING':'BEFORE';store.set('mode',mode);fill()}else if(ev.target.closest('[data-pre]'))go(`g/${g.id}/pre`);else if(ev.target.closest('[data-exp]'))go(`g/${g.id}/expect`);else if(ev.target.closest('[data-vid]'))go(`g/${g.id}/videos`);else if(ev.target.closest('[data-res]'))go(`g/${g.id}/results`);else if(ev.target.closest('[data-next]'))go(`g/${g.id}/${mode==='BEFORE'?'ar':'safe'}`)};return e},

 pre(g){const W=g.steps.filter(s=>!s.also),e=el('fix',`<div class="top">${round('back','Back','m','back')}</div><div class="scroll"><div class="in">${title('Pre-lab')}<p class="mute" style="margin:6px 0 16px">${esc(g.title)}. ${g.course}, ${g.place}</p>
  <p class="note">Follow your lecturer’s instructions for the pre-lab. Check each step with your manual, and add the theory yourself.</p>
  <section class="part"><h2>Objective</h2><p>${esc(g.objective)}</p></section><section class="part"><h2>Apparatus</h2><p>${esc(g.apparatus.join(', '))}</p></section>${g.chemicals.length?`<section class="part"><h2>Chemicals</h2><p>${esc(g.chemicals.join(', '))}</p></section>`:''}
  <section class="part"><h2>Procedure</h2>${W.map((s,i)=>`<div class="line"><p><b>${i+1}</b><span>${esc(s.line)}</span></p><button class="vd press" aria-expanded="false" data-d="${i}">View diagram</button></div>`).join('')}</section>
  <p class="mute" style="font-size:14px;margin:8px 0 24px">GuideKimia’s own wording and drawings, based on lab manual page ${g.page}.</p></div></div><div class="foot"><button class="main" data-copy><span>Copy the write-up</span></button></div>`);
  e.onclick=ev=>{const b=ev.target.closest('[data-d]');if(b){const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!open);b.textContent=open?'View diagram':'Hide diagram';if(open)b.nextElementSibling.remove();else{const d=document.createElement('div');d.className='dia';b.after(d);diagram(d,GK.sketches[W[b.dataset.d].sk])}}
   else if(ev.target.closest('[data-copy]'))copy(g.copy).then(ok=>say(ok?'Copied. The diagrams stay in the app.':'Could not copy. Press and hold the text instead.'))};
  e.resize=()=>e.querySelectorAll('.dia').forEach(d=>diagram(d,GK.sketches[W[d.previousElementSibling.dataset.d].sk]));return e},

 expect(g){const x=g.expect,e=el('fix',`<div class="top">${round('back','Back','m','back')}</div><div class="scroll"><div class="in">${title('What to expect')}<p class="mute" style="margin:6px 0 16px">${esc(g.title)}. ${g.course}, ${g.place}</p>
  <p class="note">These are predictions. In the lab, write down what you really see, even if it is different.</p>
  <section class="part"><h2 style="margin-bottom:10px">Observation prediction</h2><table class="see"><thead><tr><th scope="col">What I look at</th><th scope="col">What I expect</th></tr></thead><tbody>${x.t.map(r=>`<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></section>
  <section class="part"><h2>Why it happens</h2>${x.w.map(t=>`<p style="margin-bottom:12px">${esc(t)}</p>`).join('')}</section>${x.q.length?`<section class="part"><h2>Equations</h2>${x.q.map(t=>`<p class="eq">${esc(t)}</p>`).join('')}</section>`:''}
  <p class="mute" style="font-size:14px;margin:10px 0 24px">GuideKimia’s own predictions, not part of the lab manual. Check them with your lecturer.</p></div></div><div class="foot"><button class="main" data-copy><span>Copy the table</span></button></div>`);
  $('[data-copy]',e).onclick=()=>copy(x.copy).then(ok=>say(ok?'Copied, with an empty column for your results':'Could not copy. Press and hold the text instead.'));return e},

 videos(g){const card=(v,name,by,big)=>`<div class="vid ${big?'big':''}"><button class="press" data-v="${v[0]}" aria-label="Play ${esc(name)}"><img src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><i>${icon('play')}</i></button><p><span class="h">${esc(name)}</span><span class="mute s15">${esc(by)}, ${v[1]}. <a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">Open in YouTube</a></span></p></div>`;
  const e=el('fix',`<div class="top">${round('back','Back','m','back')}</div><div class="scroll"><div class="in">${title('Watch it first')}<p class="mute" style="margin:6px 0 16px">${esc(g.title)}. ${g.course}, ${g.place}</p>
  <p class="note">Always follow your own manual. Some videos were made before it, so a few steps can be different.</p>
  <section class="part"><h2 style="margin-bottom:10px">The whole experiment</h2>${g.videos.map((v,i)=>card(v,i?'Second video':'Main video',v[2],!i)).join('')}</section>${g.skills.length?`<section class="part"><h2 style="margin-bottom:10px">How to use the apparatus</h2>${g.skills.map(v=>card(v,v[2],'CraxLab KMPP')).join('')}</section>`:''}
  <p class="mute" style="font-size:14px;margin:10px 0 calc(24px + var(--sb))">Videos play from YouTube and need internet. They belong to the channels named here.</p></div></div>`);
  e.onclick=ev=>{const b=ev.target.closest('[data-v]');if(!b)return;if(!navigator.onLine){say('Connect to the internet to watch the video');return}e.querySelectorAll('iframe').forEach(f=>{f.previousElementSibling.hidden=false;f.closest('.vid').classList.remove('on');f.remove()});
   const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${b.dataset.v}?autoplay=1&playsinline=1&rel=0`;f.title=b.getAttribute('aria-label').slice(5);f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.hidden=true;b.after(f);b.closest('.vid').classList.add('on')};
  e.leave=()=>e.querySelectorAll('iframe').forEach(f=>f.remove());return e},

 /** Nobody can type a result here before agreeing that a browser can lose it. */
 agree(g){const e=el('fix agree',`<div class="top">${round('back','Back','','back')}</div><div class="scroll"><div class="in"><div class="big">${icon('warn')}</div>${title('Your results can disappear')}
  <p class="lead">Web AR saves your results only in this browser, on this device. You can lose them if:</p><ul><li>you clear your browser history or website data</li><li>you use a private tab</li><li>you do not open this website for about 7 days on an iPhone or iPad</li><li>you change your phone or your browser</li></ul>
  <p class="lead"><b>Write your results in your lab book, and tap Copy results before you leave the lab.</b></p>
  <button class="tick" role="checkbox" aria-checked="false"><i>${icon('tick')}</i><span>I understand and agree. If my results are lost, GuideKimia and its creator are not responsible.</span></button></div></div><div class="foot"><button class="main" data-ok disabled><span>Agree and continue</span></button></div>`);
  const t=$('.tick',e),ok=$('[data-ok]',e);t.onclick=()=>{const on=t.getAttribute('aria-checked')!=='true';t.setAttribute('aria-checked',on);ok.disabled=!on};ok.onclick=()=>{store.set('agree','1');agreed=true;here=null;trail.pop();render()};return e},

 results(g){if(!agreed&&store.get('agree')!=='1')return S.agree(g);
  const sh=g.sheet,R=sh.runs,K='r_'+g.id,load=id=>{try{return JSON.parse(store.get('r_'+id))||{}}catch(x){return{}}};let v=load(g.id),sure=0;
  const G=sh.grid,look=sh.look||[],numbers=sh.fields.length||R.length||G;
  const cell=(k,label,cls='')=>`<input class="${cls}" data-k="${k}" value="${esc(v[k]||'')}" aria-label="${esc(label)}" inputmode="decimal" autocomplete="off" enterkeyhint="next">`,box=(q,i)=>q.out?`<b data-c="${q.key+i}">–</b>`:i>=(q.count||99)?'<span class="mute s15">–</span>':q.signed?`<div class="sgn"><button data-sign="${q.key+i}" aria-label="Above or below 0, ${esc(G.items[i])}">±</button>${cell(q.key+i,q.say+', '+G.items[i],'signed')}</div>`:cell(q.key+i,q.say+', '+G.items[i]),
   words=(k,label,hint)=>`<textarea data-w="${k}" rows="2" maxlength="300" aria-label="${esc(label)}" placeholder="${hint}">${esc(v[k]||'')}</textarea>`,row=(name,f)=>`<tr><th scope="row">${name}</th>${R.map((r,i)=>`<td>${f(i,r)}</td>`).join('')}</tr>`;
  const e=el('fix',`<div class="top">${round('back','Back','m','back')}</div><div class="scroll"><div class="in">${title('Your results')}<p class="mute" style="margin:6px 0 16px">${esc(g.title)}. ${g.course}, ${g.place}</p>
  <p class="warn"><span data-kept></span></p>
  ${sh.fields.map(f=>`<div class="fld"><h3>${esc(f.label)}</h3><div>${cell(f.key,f.label+', '+f.unit,'wide')}<p><span class="h">${f.unit}</span><span class="mute s15">${esc(f.hint)}</span></p></div>${f.from?`<button class="vd press" data-from="${f.key}" hidden style="margin:8px 0 0"></button>`:''}</div>`).join('')}
  ${R.length?`<h3 style="font-size:21px;margin:24px 0 10px">Burette readings, in mL</h3><table class="read"><thead><tr><td></td>${R.map(r=>`<th scope="col">${r}</th>`).join('')}</tr></thead><tbody>${sh.masses?row('Mass, g',(i,r)=>cell('w'+i,'Mass of metal, '+r)):''}${row('Final',(i,r)=>cell('f'+i,'Final reading, '+r))}${row('Initial',(i,r)=>cell('i'+i,'Initial reading, '+r))}${row('Used',i=>`<b data-v="${i}">–</b>`)}${R[0]==='Gross'?row('In the average',i=>i?`<button class="tick" role="checkbox" data-u="${i}" aria-checked="true" aria-label="Use run ${i} in the average"><i>${icon('tick')}</i></button>`:'<span class="mute s15">No</span>'):''}</tbody></table>`:''}
  ${G?`<h3 style="font-size:21px;margin:24px 0 10px">${esc(G.title)}</h3><table class="read grid ${G.tight?'tight':''}" style="--w:${G.side}px"><thead><tr><td></td>${(G.across?G.items:G.lines.map(q=>q.label)).map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${G.across?G.lines.map(q=>`<tr><th scope="row">${esc(q.label)}</th>${G.items.map((_,i)=>`<td>${box(q,i)}</td>`).join('')}</tr>`).join(''):G.items.map((x,i)=>`<tr><th scope="row">${esc(x)}</th>${G.lines.map(q=>`<td>${box(q,i)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:''}
  ${look.length?`<h3 style="font-size:21px;margin:24px 0 2px">What you see</h3><p class="mute s15">Write what really happens, even if it is a surprise.</p>${look.map(i=>`<div class="saw"><h4>${esc(g.expect.t[i][0])}</h4>${words('o'+i,'What I saw: '+g.expect.t[i][0],'What I saw')}<p class="pred" hidden><b>Prediction</b> ${esc(g.expect.t[i][1])}</p></div>`).join('')}<button class="vd press" data-pred aria-expanded="false" style="margin:12px 0 0">Compare with the predictions</button>`:''}
  <div data-out aria-live="polite"></div>
  ${look.length||G?`<div class="saw"><h3 style="font-size:21px;margin:24px 0 0">My conclusion</h3>${words('end','My conclusion','What do your results show?')}</div>`:''}
  <p class="mute" style="font-size:14px;margin:14px 0">${numbers?'Worked out with full numbers, then rounded. Check it yourself, and use the method your lecturer asks for.':'The predictions are GuideKimia’s own. Check them with your lecturer.'}</p><button class="clr press" data-clear>Clear</button></div></div><div class="foot"><button class="main" data-copy><span>Copy results</span></button></div>`);
  const fill=()=>{const o=Results.outcome(g,v),some=Object.keys(v).length>0;o.volumes.forEach((x,i)=>$(`[data-v="${i}"]`,e).textContent=x||'–');e.querySelectorAll('[data-c]').forEach(b=>b.textContent=(o.cells||{})[b.dataset.c]||'–');e.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-checked',v['u'+b.dataset.u]!=='0'));
   for(const f of sh.fields)if(f.from){const b=$(`[data-from="${f.key}"]`,e),a=Results.outcome(guideOf(f.from),load(f.from)).answer;b.hidden=!a||a===v[f.key];b.dataset.a=a||'';b.textContent=`Use your answer, ${a} ${f.unit}`}
   $('[data-out]',e).innerHTML=o.alerts.map(a=>`<p class="warn" style="margin-top:10px">${esc(a)}</p>`).join('')+(o.work.length?`<section class="part"><h2>Working</h2>${o.work.map(w=>`<div class="wk"><span class="mute s15">${esc(w[0])}</span><b>${esc(w[1]).replace(/ × 10(?=[⁰¹²³⁴⁵⁶⁷⁸⁹⁻])/g,'\u00a0×\u00a010').replace(/ (?=\S+$)/,'\u00a0')}</b></div>`).join('')}</section>`:'')+(o.answer!==null?`<div class="ans${o.answer.length>10?' long':''}"><b>${esc(sh.answer)}</b><span class="h">${o.answer} ${sh.unit}</span></div>`:numbers&&(sh.answer||(!some&&sh.grid.lines[0].key!=='p'))?`<p class="mute s16" style="margin-top:20px">Fill in the numbers above. The working${sh.answer?' and the answer appear':' appears'} here.</p>`:'');
   $('[data-copy]',e).disabled=!some;const c=$('[data-clear]',e);c.hidden=!some;c.classList.toggle('sure',!!sure);c.textContent=sure?'Tap again to clear everything here':'Clear'};
  const save=()=>{store.set(K,JSON.stringify(v));$('[data-kept]',e).textContent=store.get(K)===JSON.stringify(v)?'Saved only in this browser. It can be lost, so copy your results before you leave the lab.':'This browser is not saving your results. Copy them before you close this page.'};
  const put=(k,x)=>{if(x)v[k]=x;else delete v[k];sure=0;save();fill()};
  e.addEventListener('input',ev=>{const k=ev.target.dataset.k,w=ev.target.dataset.w;if(w){put(w,Results.words(ev.target.value).trim());return}if(!k)return;const c=Results.clean(ev.target.value,ev.target.classList.contains('signed'));if(c!==ev.target.value)ev.target.value=c;put(k,c)});
  e.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.dataset.k){const a=[...e.querySelectorAll('input')],n=a[a.indexOf(ev.target)+1];n?n.focus():ev.target.blur()}});
  e.onclick=ev=>{const u=ev.target.closest('[data-u]'),f=ev.target.closest('[data-from]'),m=ev.target.closest('[data-sign]'),q=ev.target.closest('[data-pred]');if(m){const i=m.nextElementSibling;i.value=i.value[0]==='-'?i.value.slice(1):'-'+i.value;put(i.dataset.k,i.value);i.focus()}
   else if(q){const on=q.getAttribute('aria-expanded')!=='true';q.setAttribute('aria-expanded',on);q.textContent=on?'Hide the predictions':'Compare with the predictions';e.querySelectorAll('.pred').forEach(p=>p.hidden=!on)}
   else if(u)put('u'+u.dataset.u,u.getAttribute('aria-checked')==='true'?'0':'');else if(f){$(`[data-k="${f.dataset.from}"]`,e).value=f.dataset.a;put(f.dataset.from,f.dataset.a)}
   else if(ev.target.closest('[data-clear]')){if(sure){clearTimeout(sure);sure=0;v={};e.querySelectorAll('input,textarea').forEach(i=>i.value='');save();say('Cleared')}else sure=setTimeout(()=>{sure=0;fill()},4000);fill()}
   else if(ev.target.closest('[data-copy]'))copy(Results.text(g,v)).then(ok=>say(ok?'Copied. Paste it into Notes, Word or WhatsApp.':'Could not copy. Take a screenshot instead.'))};
  save();fill();return e},

 safe(g){const n=g.safety.length,e=el('fix',`<div class="liq" style="--c:var(--yel)"></div><div class="top over">${round('back','Back','m','back')}</div><div class="scroll over"><div class="in">${title('Ready and safe?')}<div style="height:14px"></div>${g.safety.map((t,i)=>`<button class="tick arr" style="--n:${i}" role="checkbox" aria-checked="false"><i>${icon('tick')}</i><span>${esc(t)}</span></button>`).join('')}<p class="warn" style="margin:14px 0">Your lecturer’s instructions always come first.</p></div></div><div class="foot over"><button class="main" data-next disabled><span></span></button></div>`);
  const fill=()=>{const d=e.querySelectorAll('[aria-checked=true]').length;$('.liq',e).style.setProperty('--f',d/n*90+'%');$('[data-next]',e).disabled=d<n;$('[data-next] span',e).textContent=d===n?'Start experiment':d?`${n-d} more to tick`:`Tick all ${n} to continue`};
  fill();e.onclick=ev=>{const t=ev.target.closest('.tick');if(t){t.setAttribute('aria-checked',t.getAttribute('aria-checked')!=='true');fill()}else if(ev.target.closest('[data-next]')){passed=g.id;go(`g/${g.id}/ar`)}};return e},

 done(g){const b=mode==='BEFORE',n=`${g.steps.length} of ${g.steps.length}`,rows=b?[['Steps read',n],['Read in your manual','Page '+g.page],['On lab day','Switch to During lab']]:[['Steps finished',n],['Next in your manual','Data sheet, page '+g.dataSheet],['Before you leave',g.chemicals.length?'Wash and return glassware':'Return the model set']];
  const e=el('fix end',`<div class="liq" style="--c:var(--ora);transition-duration:2.2s"></div><div class="over in" style="width:100%">${title(b?'Ready for the lab':g.done)}<dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div><div class="foot over">${!b?`<button class="main" data-res style="background:#fff;color:var(--pur);margin-bottom:12px"><span>Record your results</span></button>`:''}<button class="main" data-home><span>Back to home</span></button></div>`);
  requestAnimationFrame(()=>setTimeout(()=>$('.liq',e).style.setProperty('--f','105%'),350));$('[data-home]',e).onclick=()=>home();if($('[data-res]',e))$('[data-res]',e).onclick=()=>go(`g/${g.id}/results`);return e},
 ar};

async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();return ok}}

/** A labelled drawing: picture on the left, words in a column on the right, joined by lines that never cross the words. */
function diagram(box,k){const COL=124,H=260,tags=k.t.slice().sort((a,b)=>b[2]-a[2]);
 box.innerHTML=`<div class="pic" role="img" aria-label="Labelled diagram: ${esc(tags.map(t=>t[0]).join(', '))}"><svg></svg>${tags.map(t=>`<span class="lb" style="width:${COL}px">${esc(t[0])}</span>`).join('')}${k.m.map(m=>`<span class="mk" style="${m[3]?'color:#fff':''}">${esc(m[0])}</span>`).join('')}</div>${k.k.length?`<div class="key">${esc(k.k.join('\n'))}</div>`:''}`;
 const pic=$('.pic',box),W=pic.clientWidth,col=W-COL,xs=k.s.flatMap(s=>s[0]),ys=k.s.flatMap(s=>s[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.max(...ys),b=k.y,room=col-16,z=Math.min(room/(r-l),(H-12)/(t-b),44),ox=(room-(r-l)*z)/2-l*z+2,oy=(H-(t-b)*z)/2+t*z,X=v=>(ox+v*z).toFixed(1),Y=v=>(oy-v*z).toFixed(1);
 const L=[...pic.querySelectorAll('.lb')],h=L.map(e=>e.offsetHeight),top=[];let y=0;L.forEach((e,i)=>{top[i]=Math.max(y,oy-tags[i][2]*z-h[i]/2);y=top[i]+h[i]+4});let lim=H;for(let i=L.length;i--;){top[i]=Math.max(0,Math.min(top[i],lim-h[i]));lim=top[i]-4}
 L.forEach((e,i)=>{e.style.left=col+'px';e.style.top=top[i]+'px'});[...pic.querySelectorAll('.mk')].forEach((e,i)=>{e.style.left=X(k.m[i][1])+'px';e.style.top=Y(k.m[i][2])+'px'});
 const lines=tags.map((g,i)=>`<path d="M${col-5} ${(top[i]+h[i]/2).toFixed(1)}L${X(g[1])} ${Y(g[2])}" stroke-width="1"/>`).join('');
 const F=['none','#fff','#fff','#d9d9d9','#111'],shapes=k.s.map(s=>`<path d="M${s[0].map((x,i)=>X(x)+' '+Y(s[1][i])).join('L')}${s[2]?'Z':''}" fill="${s[2]?F[s[3]]:'none'}" ${s[3]===1?'stroke="none"':`stroke-width="${s[4]?1:1.8}"`}/>`).join('');
 $('svg',pic).innerHTML=`<g fill="none" stroke="#111" stroke-linecap="round" stroke-linejoin="round">${k.b?lines+shapes:shapes+lines}</g>`}

// ---------- Sounds, made for GuideKimia ----------
const Snd={c:null,b:{},on:{},wake(){if(this.c){if(this.c.state==='suspended')this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.c=new A()}catch(x){return}
  for(const n of['drop','pour','fizz','bubble','flame','click','swish','tick','good','oops'])fetch(`snd/${n}.wav`).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>this.c.decodeAudioData(b,y,n))).then(b=>{this.b[n]=b}).catch(()=>{})},
 play(n){if(!this.c||!this.b[n])return;const o=this.c.createBufferSource(),g=this.c.createGain();o.buffer=this.b[n];g.gain.value=n==='good'||n==='oops'?.45:.7;o.connect(g).connect(this.c.destination);o.start();const l=this.on[n]||(this.on[n]=[]);l.push(o);o.onended=()=>l.splice(l.indexOf(o),1)},
 /** Long sounds repeat while something is running. */
 loop(n){if(n&&(this.on[n]||[]).length===0)this.play(n)},
 stop(...x){for(const n of x)for(const o of(this.on[n]||[]).slice())try{o.stop()}catch(e){}}};
const LONG=['pour','fizz','bubble','flame','tick'];

// ---------- The guide itself, in AR or 3D ----------
let passed=null,agreed=false;
function ar(g){
 const n=g.steps.length;let step=saved(g),confirmed=false,flat=false,card='never',lastPose=null,help=false,started=false,stream=null,worker=null,busy=false,alive=true,raf=0,voice=false,wake=null,began=0,tag=[],timer={step:-1,end:0,done:false},beep=null,helped=false,asking=false,play=null,touchOn=store.get('touch_'+mode)?store.get('touch_'+mode)==='1':mode==='BEFORE',told=null;
 const e=el('ar',`<video playsinline muted aria-hidden="true"></video><canvas aria-hidden="true"></canvas><div class="tags"></div><button class="ring" data-act="ring" hidden></button>
 <svg class="find" viewBox="0 0 290 210" hidden aria-hidden="true"><path d="M4 48V20Q4 4 20 4H48M242 4H270Q286 4 286 20V48M286 162V190Q286 206 270 206H242M48 206H20Q4 206 4 190V162"/></svg>
 <div class="bar">${round('close','Leave experiment','','leave')}<div class="stat" role="status"></div>${round('hand','','','touch')}${round('sound','Read steps aloud','','voice')}${round('cube','Switch AR off','','cube')}</div><div class="msg" aria-live="assertive"></div>
 <div class="dock off"><div class="bur" aria-hidden="true"><svg viewBox="0 0 20 210"><defs><clipPath id="bc"><path d="M0 0V191Q0 198 7 198H13Q20 198 20 191V0Z"/></clipPath></defs><path d="M0 0V191Q0 198 7 198H13Q20 198 20 191V0Z" fill="#3d114573"/><g clip-path="url(#bc)"><rect class="l" width="20" height="200"/></g><path d="M0 0V191Q0 198 7 198H13Q20 198 20 191V0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="198" width="4" height="12" rx="2" fill="#fff"/></svg><b></b></div>
 <div class="panel"><div class="meta"><span></span><span></span></div><div class="h txt" aria-live="polite"></div><div class="slot"></div><div class="do" aria-live="polite" hidden></div><div class="btns"><button class="sq press" aria-label="Previous step" data-act="prev">${icon('back')}</button><button class="main" data-act="why"><span>Why?</span></button><button class="main o" data-act="next"><span>Done</span></button></div></div></div>
 <div class="sheet" data-s="ask"><div class="h">${esc(g.title)}</div><p>${g.course}, ${g.place}. ${mode==='BEFORE'?'Before lab':'During lab'}. Is this the right experiment?<br><span class="mute s15">Your browser will ask to use the camera. The pictures stay on your device.</span></p><button class="main o" data-act="scan"><span>Yes, scan the card</span></button><button class="txtb" data-act="noar">Use 3D without the card</button><button class="txtb" data-act="other">Choose another</button></div>
 <div class="sheet off" data-s="help"><div class="h"></div><p>Lay it flat, move closer, or add light. Your step is saved.</p><button class="main o" data-act="noar"><span>Continue without AR</span></button><p class="mute s15" style="text-align:center;margin:14px 0 0">Still looking for the card</p></div>
 <div class="why" data-act="shut" role="dialog" aria-label="Why?"><div><div class="h">Why?</div><p></p><small>GuideKimia note, not part of the lab manual</small><button class="main" data-act="shut"><span>Got it</span></button></div></div>`);
 const video=$('video',e),canvas=$('canvas',e),dock=$('.dock',e),tags=$('.tags',e),sheetAsk=$('[data-s=ask]',e),sheetHelp=$('[data-s=help]',e),why=$('.why',e);
 let scene=null;try{scene=new Scene(canvas)}catch(x){say('3D could not start on this browser. The steps still work.')}
 if(scene)scene.still=calm.matches;
 /** Once the card has been found, the 3D stays, even when the card goes out of view. */
 const held=()=>card==='lost'&&!!lastPose;
 const down=()=>mode==='DURING'&&!!g.steps[step].down;

 function size(){const d=Math.min(2,devicePixelRatio||1),w=e.clientWidth,h=e.clientHeight;if(!w)return;const a=Math.round(w*d),b=Math.round(h*d);if(canvas.width!==a||canvas.height!==b){canvas.width=a;canvas.height=b}if(scene){const side=w>h&&h<521;scene.side=side?-.5:0;scene.covered=side?0:dock.offsetHeight/h;const m=$('.msg',e);scene.top=side?.1:Math.max(.1,(m.offsetTop+m.offsetHeight)/h)}}
 function setStep(dir){const s=g.steps[step];keep(g,step);const sp=touchOn&&scene&&(PLAY[g.id]||[])[step];play=sp?new Play(sp,s,performance.now()):null;told=null;Snd.stop(...LONG);if(scene){scene.hidden=down();scene.show(s,play)}
  const x=$('.txt',e);x.className='h txt'+(s.text.length>62?' long':'');x.textContent=s.text;if(dir){void x.offsetWidth;x.classList.add(dir>0?'f':'r')}
  const m=e.querySelectorAll('.meta span');m[0].textContent=`Step ${step+1} of ${n}`;m[1].textContent=`Manual page ${s.page||g.page}`;$('[data-act=prev]',e).disabled=!step;$('.why p',e).textContent=s.why;
  const left=1-step/n,r=$('.bur rect.l',e);r.setAttribute('fill',step>n*.7?'#ff7a21':'#ffc93c');r.setAttribute('y',198*(1-left));r.style.y=198*(1-left)+'px';const b=$('.bur b',e);b.textContent=step+1;b.style.transform=`translateY(${198*(1-left)-13}px)`;
  const names=s.names||[s.label,s.label2].filter(Boolean).map(l=>l[0]);tags.innerHTML='';tag=names.map(t=>{const d=document.createElement('span');d.className='tag';d.textContent=t;tags.append(d);return d});tag.forEach(d=>d.w=d.offsetWidth);
  slot();doing();if(voice)speak();refresh();size()}
 function slot(){const s=g.steps[step],z=$('.slot',e),here=timer.step===step,ms=timer.end-Date.now();if(!s.wait){if(z.innerHTML)z.innerHTML='';return}const label=s.wait<120?`${s.wait} second`:`${Math.floor(s.wait/60)} minute`;
  if(mode==='BEFORE'){z.innerHTML=`<p class="mute s16" style="margin-bottom:12px">In the lab you wait ${label}s here.</p>`;return}
  const left=Math.max(0,Math.ceil(ms/1000)),t=here&&timer.end&&left?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left`:here&&timer.done?'Time is up':`Start ${label} timer`;let b=$('.timer',z);if(!b){z.innerHTML='<button class="timer press" data-act="timer"></button>';b=$('.timer',z)}if(b.textContent!==t)b.textContent=t;b.disabled=!!(here&&timer.end&&left)}
 /** What to tap now, what just happened, or what went wrong. */
 function doing(){const z=$('.do',e),x=$('[data-act=next]',e),wait=play&&!play.done&&!down();$('span',x).textContent=wait?'Skip':step===n-1?'Finish':'Done';x.classList.toggle('quiet',!!wait);
  const text=told&&told.text,hint=play&&play.now&&!play.over?(play.now.k==='run'&&play.now.started?'Watch what happens':play.now.h):'',rest=play&&play.done&&!text?play.spec.ok||'':'';
  const h=!play||down()?'':play.over?`<p class="no">${icon('warn')}<span>${esc(text||'')}</span></p><button class="again press" data-act="again">Try again</button>`:(text||rest?`<p class="${told&&told.type==='other'?'hm':'yes'}">${told&&told.type==='other'?'':icon('tick')}<span>${esc(text||rest)}</span></p>`:'')+(hint&&hint!==text?`<p class="tapme">${icon(hint==='Watch what happens'?'eye':'hand')}<span>${esc(hint)}</span></p>`:'');
  z.hidden=!h;if(z.dataset.k!==h){z.dataset.k=h;z.innerHTML=h;size()}
  const t=$('[data-act=touch]',e);t.classList.toggle('on',touchOn);t.setAttribute('aria-label',touchOn?'Switch tapping off':'Switch tapping on');t.setAttribute('aria-pressed',touchOn)}
 /** A tap on the apparatus. */
 function poke(at,i){if(!play||down())return;Snd.wake();const v=play.tap(at,i,performance.now());hear(v)}
 function hear(v){if(!v)return;if(v.type==='act'){if(told&&(told.type==='other'||play.busy)){told=null}if(v.s&&!LONG.includes(v.s))Snd.play(v.s);else if(v.s==='pour'&&play.now&&play.now.k==='tap')Snd.play('pour');doing();return}
  told=v;if(v.type==='over'){Snd.stop(...LONG);Snd.play('oops')}else if(v.type!=='other'){Snd.stop(...LONG);Snd.play('good')}else Snd.stop('pour');doing()}
 /** Finds the part of the apparatus under a finger. */
 function under(px,py){if(!scene||!play)return null;const s=g.steps[step],d=canvas.width/(e.clientWidth||1),w=canvas.width,h=canvas.height;let best=null,far=1e9;for(const o of Scene.spots(s)){const x=isNaN(o.x)?TubeX(s,Math.max(0,play.next>=0?play.next:0)):o.x,a=scene.project(x,o.a,w,h),b=scene.project(x,o.b,w,h),c=scene.project(x+o.r,o.a,w,h);if(isNaN(a[0])||isNaN(b[0]))continue;
   const ax=a[0]/d,ay=a[1]/d,bx=b[0]/d-ax,by=b[1]/d-ay,l=bx*bx+by*by||1,t=Math.max(0,Math.min(1,((px-ax)*bx+(py-ay)*by)/l)),D=Math.hypot(px-ax-bx*t,py-ay-by*t),R=Math.max(26,Math.abs(c[0]-a[0])/d+10),want=play.now&&o.at===play.now.at?.6:1;if(D<R&&D/R*want<far){far=D/R*want;best=o}}return best}
 function ring(){const b=$('.ring',e),a=play&&!play.over&&!down()&&!play.busy?play.now:null,flowing=play&&play.now&&play.now.k==='flow'&&play.now.started,c=flowing?play.now:a;let p=null;const show=flat||card==='seen'||held();if(c&&show&&scene&&dockUp()){const s=g.steps[step],i=play.next,o=Scene.spots(s).find(o=>o.at===c.at&&(o.i<0||i<0||o.i===i));if(o){const d=canvas.width/(e.clientWidth||1),x=isNaN(o.x)?TubeX(s,Math.max(0,i)):o.x;p=scene.project(x,(o.a+o.b)/2,canvas.width,canvas.height);if(isNaN(p[0]))p=null;else p=[p[0]/d,p[1]/d]}}
  if(!p){if(!b.hidden)b.hidden=true;return}if(b.hidden)b.hidden=false;if(b.dataset.h!==c.h){b.dataset.h=c.h;b.setAttribute('aria-label',c.h)}b.style.transform=`translate(${(p[0]-32).toFixed(1)}px,${(p[1]-32).toFixed(1)}px)`}
 const dockUp=()=>!dock.classList.contains('off');
 function refresh(){const d=down(),s=g.steps[step];if(!started&&(flat||(confirmed&&(d||card!=='never'))))started=true;const working=started&&(flat||confirmed);
  e.classList.toggle('flat',flat);e.classList.toggle('down',started&&d);const st=$('.stat',e),t=d&&started?'Phone down':flat?'AR off':card==='seen'?'Card found':held()?'Holding 3D':card==='lost'?'Point at the card':'Find the card';if(st.textContent!==t)st.textContent=t;st.classList.toggle('lost',card==='lost');
  const msg=(working&&s.warning?`<div class="alarm">${icon('warn')}<span>${esc(s.warning)}</span></div>`:'')+(started&&d?'<div class="pdown"><div class="h">Put the phone down</div><p>Read this step, then use both hands. Tap Done when you have finished.</p></div>':'');const m=$('.msg',e);if(m.dataset.k!==msg){m.dataset.k=msg;m.innerHTML=msg;size()}
  dock.classList.toggle('off',!working);$('.bur',e).style.visibility=d?'hidden':'';$('.find',e).toggleAttribute('hidden',!(confirmed&&!flat&&!d&&card!=='seen'&&!held()&&stream));sheetAsk.classList.toggle('off',confirmed);
  const showHelp=help&&!flat&&!d;sheetHelp.classList.toggle('off',!showHelp);if(showHelp)$('.h',sheetHelp).textContent='Can’t see the card';
  const c=$('[data-act=cube]',e);c.classList.toggle('on',flat);c.setAttribute('aria-label',flat?'Switch AR on':'Switch AR off');if(scene)scene.hidden=d}

 async function camera(){if(stream||asking||flat||down()||!confirmed)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){goFlat(true);say(apple?'Open this page in Safari to use the camera. Here is the 3D version.':'This browser cannot use the camera, so here is the 3D version');return}
  asking=true;try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});asking=false;if(!alive||flat||down()||!confirmed){s.getTracks().forEach(t=>t.stop());return}
   stream=s;s.getVideoTracks()[0].addEventListener('ended',()=>{if(stream===s){stop();if(!document.hidden)camera()}});video.srcObject=s;await video.play().catch(()=>{});began=performance.now();refresh()}
  catch(x){asking=false;if(!alive)return;goFlat(true);say(x&&x.name==='NotAllowedError'?'Camera is off, so here is the 3D version':'The camera could not start, so here is the 3D version')}}
 function stop(){if(stream){const s=stream;stream=null;s.getTracks().forEach(t=>t.stop())}video.srcObject=null}
 function goFlat(on){flat=on;help=false;card='never';lastPose=null;if(scene){scene.flat=on;scene.pose=null}if(on)stop();else{began=performance.now();camera()}refresh();size()}
 function look(now){if(busy||!stream||video.readyState<2||!video.videoWidth||now-look.last<45)return;look.last=now;if(!worker){worker=new Worker('tracker.js');worker.onmessage=({data:d})=>{busy=false;if(d.pose&&alive&&!flat&&!down()){d.pose.time=d.time;lastPose=d.pose;if(scene)scene.pose=d.pose}};worker.onerror=()=>{busy=false;if(!look.bad){look.bad=1;goFlat(true);say('AR could not start, so here is the 3D version')}}}
  const vw=video.videoWidth,vh=video.videoHeight,k=Math.min(1,960/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k),c=look.c||(look.c=document.createElement('canvas'));if(c.width!==w||c.height!==h){c.width=w;c.height=h;look.x=c.getContext('2d',{willReadFrequently:true})}
  look.x.drawImage(video,0,0,w,h);const b=look.x.getImageData(0,0,w,h).data.buffer;busy=true;worker.postMessage({buf:b,w,h,time:now},[b])}
 look.last=0;
 function loop(){if(!alive)return;raf=requestAnimationFrame(loop);const now=performance.now();if(play&&!document.hidden){const v=play.tick(now);if(v)hear(v);const a=play.now;if(a&&a.started&&LONG.includes(a.s))Snd.loop(a.s);else if(play.lit)Snd.loop(play.r.plate?'fizz':'flame')}ring();if(confirmed&&!flat&&!down())look(now);if(!scene)return;const at=scene.draw(),d=canvas.width/(e.clientWidth||1),W=e.clientWidth,mid=!!g.steps[step].names,show=!down()&&(flat||card==='seen'||held());
  tag.forEach((t,i)=>{const x=at[i*2]/d,y=at[i*2+1]/d;if(!show||isNaN(x)||isNaN(y)){t.style.visibility='hidden';return}const px=Math.max(10,Math.min(W-t.w-10,x+(mid?-t.w/2:10)));t.style.transform=`translate(${px.toFixed(1)}px,${(y-16).toFixed(1)}px)`;t.style.visibility='visible'})}
 const tick=setInterval(()=>{const now=performance.now();if(confirmed&&!flat&&!down()&&stream&&!document.hidden){const gone=now-(lastPose?Math.max(lastPose.time,began):began),was=card;if(lastPose&&gone<LOST_MS)card='seen';else if(card==='seen')card='lost';if(card==='seen')help=false;else if(!lastPose&&gone>7000)help=true;if(was!==card||help!==helped){helped=help;refresh();if(was==='never')size()}}
  if(timer.end){if(Date.now()>=timer.end){timer.end=0;timer.done=true;say('Time is up');bell()}slot()}},150);
 function bell(){if(!beep)return;const t=beep.currentTime;for(let i=0;i<4;i++){const o=beep.createOscillator(),v=beep.createGain();o.frequency.value=i%2?988:784;v.gain.setValueAtTime(.0001,t+i*.35);v.gain.exponentialRampToValueAtTime(.35,t+i*.35+.03);v.gain.exponentialRampToValueAtTime(.0001,t+i*.35+.3);o.connect(v).connect(beep.destination);o.start(t+i*.35);o.stop(t+i*.35+.32)}}
 function speak(){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(g.steps[step].say);u.lang='en-GB';u.rate=.95;speechSynthesis.speak(u)}
 async function awake(){try{if(navigator.wakeLock&&!document.hidden)wake=await navigator.wakeLock.request('screen')}catch(x){}}
 const vis=()=>{if(!document.hidden){awake();began=performance.now();if(stream)video.play().catch(()=>{});else camera()}};document.addEventListener('visibilitychange',vis);
 const move=d=>{const was=down();step+=d;if(was!==down()){help=false;began=performance.now();if(card==='seen')card='lost';if(down())stop();else camera()}setStep(d)};
 const act={leave:()=>home(),other:()=>{swap('#/list/'+g.course)},scan(){confirmed=true;refresh();size();awake();camera()},noar(){confirmed=true;goFlat(true);awake()},cube(){if(!flat){confirmed=true;goFlat(true)}else goFlat(false)},
  voice(b){if(!window.speechSynthesis){say('Voice is not ready on this phone');return}voice=!voice;b.classList.toggle('on',voice);b.setAttribute('aria-label',voice?'Stop reading aloud':'Read steps aloud');if(voice)speak();else speechSynthesis.cancel()},
  again(){if(play){play.reset(performance.now());told=null;doing()}},ring(){if(play&&play.now)poke(play.now.at,play.next)},touch(){touchOn=!touchOn;store.set('touch_'+mode,touchOn?'1':'0');Snd.wake();setStep(0);say(touchOn?'Tapping is on. Tap the apparatus to do the step.':'Tapping is off. The 3D plays by itself.')},
  prev(){if(step)move(-1)},next(){if(step<n-1)move(1);else{keep(g,0);swap('#/done/'+g.id)}},why(){why.classList.add('on');$('.why button',e).focus({preventScroll:true})},shut(){why.classList.remove('on')},
  timer(){try{beep=beep||new(window.AudioContext||window.webkitAudioContext)();beep.resume()}catch(x){}timer={step,end:Date.now()+g.steps[step].wait*1000,done:false};slot()}};
 e.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;if(b===why&&ev.target.closest('.why>div'))return;act[b.dataset.act](b)});
 e.addEventListener('keydown',ev=>{if(ev.key==='Escape')act.shut()});
 let drag=null,from=null;const open=t=>t===canvas||t===e||t===tags||t===video;e.addEventListener('pointerdown',ev=>{from=open(ev.target)?[ev.clientX,ev.clientY]:null;if(flat&&(ev.target===canvas||ev.target===e||ev.target===tags||ev.target===video))drag=[ev.clientX,ev.clientY]});e.addEventListener('pointermove',ev=>{if(!drag||!scene)return;scene.yaw=Math.max(-.8,Math.min(.8,scene.yaw-(ev.clientX-drag[0])*.011));scene.pitch=Math.max(.05,Math.min(.8,scene.pitch+(ev.clientY-drag[1])*.008));drag=[ev.clientX,ev.clientY]});for(const t of['pointerup','pointercancel','pointerleave'])e.addEventListener(t,()=>drag=null);
 e.addEventListener('pointerup',ev=>{if(!from||!play||Math.hypot(ev.clientX-from[0],ev.clientY-from[1])>12)return;const q=e.getBoundingClientRect(),o=under(ev.clientX-q.left,ev.clientY-q.top);if(o)poke(o.at,o.i)});
 e.addEventListener('scroll',()=>{e.scrollTop=0;e.scrollLeft=0});
 e.enter=()=>{size();setStep(0);loop()};e.resize=()=>{size();tag.forEach(d=>d.w=d.offsetWidth)};
 e.leave=()=>{alive=false;cancelAnimationFrame(raf);Snd.stop(...LONG);clearInterval(tick);stop();if(worker)worker.terminate();if(window.speechSynthesis)speechSynthesis.cancel();if(wake)wake.release().catch(()=>{});if(beep)beep.close();document.removeEventListener('visibilitychange',vis);if(scene){const x=scene.g.getExtension('WEBGL_lose_context');if(x)setTimeout(()=>x.loseContext(),700)}};
 return e}

// ---------- Moving between screens: a drop that spreads from your finger ----------
let here=null,now=null,trail=[],spots={},touch=[innerWidth/2,innerHeight*.8];
addEventListener('pointerdown',e=>{touch=[e.clientX,e.clientY]},true);
const scroller=e=>e&&($('.scroll',e)||e);
/** Replaces this screen, so Back does not return to a finished guide. */
function swap(h){trail.pop();location.replace(h)}
function home(){if(location.hash==='#/'||!location.hash)return;swap('#/')}
function render(){const h=location.hash||'#/';if(h===here)return;const[a,b,c]=h.replace(/^#\/?/,'').split('/');let e;const g=guideOf(b);
 if(a==='list')e=S.list(b);else if(a==='g'&&c==='pre')e=S.pre(g);else if(a==='g'&&c==='expect')e=S.expect(g);else if(a==='g'&&c==='videos')e=S.videos(g);else if(a==='g'&&c==='results')e=S.results(g);else if(a==='g'&&c==='safe')e=S.safe(g);else if(a==='g'&&c==='ar'){if(mode==='DURING'&&passed!==g.id){location.replace(`#/g/${g.id}/safe`);return}e=S.ar(g)}else if(a==='g')e=S.detail(g);else if(a==='done'){passed=null;e=S.done(g)}else e=S.home();
 const old=now,back=trail.length>1&&trail[trail.length-2]===h;if(old)spots[here]=scroller(old).scrollTop;if(back)trail.pop();else trail.push(h);here=h;now=e;app.querySelectorAll('.gone').forEach(x=>x.remove());
 e.style.setProperty('--x',touch[0]+'px');e.style.setProperty('--y',touch[1]+'px');if(old){if(old.leave)old.leave();old.classList.add('gone');old.inert=true}
 const slide=old&&!calm.matches;if(back&&old){app.prepend(e);old.style.setProperty('--x',innerWidth/2+'px');old.style.setProperty('--y',innerHeight+'px');if(slide)old.classList.add('shut')}else{app.append(e);if(slide){e.classList.add('grow');e.addEventListener('animationend',v=>{if(v.target===e)e.classList.remove('grow')})}}
 if(old)setTimeout(()=>old.remove(),slide?700:0);if(back)scroller(e).scrollTop=spots[h]||0;if(e.enter)e.enter();const t=$('h1',e);document.title=(g&&a==='g'||a==='done'?g.title+' | ':'')+'GuideKimia'}
app.addEventListener('click',e=>{if(e.target.closest('[data-act=back]')){if(trail.length>1)history.back();else home()}});
addEventListener('hashchange',render);addEventListener('resize',()=>now&&now.resize&&now.resize());
render();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
