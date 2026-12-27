/* Router, shell, actions */
const A={},I={},C={};let curView='overview',PENDING=null;
const VIEWS={overview,timeline,log:logView,patterns,passport,prep,library,settings,profile,notifications,sim,ai,chain:audit};
const route=()=>{const[a,b]=location.hash.replace(/^#\/?/,'').split('/');return a==='app'?{p:'app',v:b||'overview'}:a==='access'?{p:'access',t:b||''}:a==='start'?{p:'start'}:{p:'home'}};
function applyPrefs(){const h=document.documentElement,t=S.set.theme==='light'?'light':'dark';h.dataset.theme=t;h.lang=S.set.lang==='hi'?'hi':'en';h.dataset.text=S.set.text;h.dataset.motion=S.set.motion==='reduce'?'reduce':''}
function observe(){const els=$$('.rv');if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches||S.set.motion==='reduce'){els.forEach(x=>x.classList.add('in'));return}const o=new IntersectionObserver(l=>l.forEach(i=>{if(i.isIntersecting){i.target.classList.add('in');o.unobserve(i.target)}}),{threshold:.12});els.forEach(x=>o.observe(x))}
function shell(v){return`<div class="app"><aside class="side" id="side" aria-label="Dashboard navigation">${brand('#/')}${NAV.map(([k,l,i])=>`<a class="sn" href="#/app/${k}" ${k===v?'aria-current="page"':''}>${ico(i)}${tr(l)}</a>`).join('')}<div class="foot"><a class="sn" href="#/">${ico('home')}Public website</a></div></aside><div class="ov" id="ov" data-a="side"></div><div class="main"><header class="top"><button class="ibtn sbtn" data-a="side" aria-label="Open navigation menu">${ico('menu')}</button><span class="greet">${S.set.lang==='hi'?tr('welcome'):'Welcome to your health space'}</span><div class="qs"><span class="ic">${ico('search',18)}</span><input id="qsi" type="search" placeholder="Search pages, entries, articles" aria-label="Quick navigation" data-i="qs" autocomplete="off"><div class="qres" id="qres" hidden></div></div><button class="chipmode" data-a="modeinfo" aria-label="About data storage">${ico('lock',14)}<span>${S.set.mode==='private'?'Stored on this device':'Local profile'}</span></button>${hdrIcons()}</header><main id="main"><div id="view"></div></main></div><nav class="bnav" aria-label="Quick navigation">${[['overview','Overview','home'],['timeline','Timeline','activity'],['log','Log','plus'],['passport','Passport','id']].map(([k,l,i])=>`<a href="#/app/${k}" ${k===v?'aria-current="page"':''}>${ico(i,22)}${l}</a>`).join('')}<button data-a="side">${ico('menu',22)}More</button></nav></div>`}
function renderView(v){curView=v;const f=VIEWS[v];$('#view').innerHTML=f();afterView(v);window.viewHook&&viewHook(v);window.afterPlus?.(v);document.title=({profile:'Profile',notifications:'Notifications'}[v]||(NAV.find(n=>n[0]===v)||[0,'Overview'])[1])+' · HERPATH'}
function rv(el){const y=scrollY;renderView(curView);scrollTo(0,y);if(el&&el.dataset){const q=`[data-a="${el.dataset.a}"]`+(el.dataset.v!=null?`[data-v="${CSS.escape(el.dataset.v)}"]`:'')+(el.dataset.n!=null?`[data-n="${el.dataset.n}"]`:'');const n=$('#view '+q);n&&n.focus()}}
function checkRemind(){const s=S.set;if(!s.remind||!S.entries.length||s.lastRemind===today())return;const last=sorted()[0].date,d=dd(last,today());if(d>=s.remindDays){s.lastRemind=today();notify('Gentle reminder',`You chose to be reminded. It has been ${d} days since your last entry.`,'reminder',true)}}
function render(){if(location.hash==='#/reset-sample'){resetSampleData();location.replace('#/');return}applyPrefs();const r=route(),root=$('#root');closePop();closeModal();
if(r.p==='app'&&!S.set.mode){location.replace('#/start');return}
if(r.p==='home'){root.innerHTML=landing();observe();document.title='HERPATH — Women’s Symptom-to-Care Navigator'}
else if(r.p==='access'){root.innerHTML=accessGate(r.t);gateTick();document.title='Secure access · HERPATH'}
else if(r.p==='start'){root.innerHTML=accessPage();document.title='Choose access · HERPATH'}
else{checkRemind();const v=VIEWS[r.v]?r.v:'overview';root.innerHTML=shell(v);renderView(v)}
updBadge();scrollTo(0,0);if(PENDING){const f=PENDING;PENDING=null;setTimeout(f,0)}}
const nav=h=>{if(location.hash===h)render();else location.hash=h};
/* delegation */
document.addEventListener('click',ev=>{const bl=ev.target.closest('a.brand');if(bl&&route().p==='home'&&!ev.defaultPrevented){ev.preventDefault();scrollTo({top:0,behavior:'smooth'});return}
const sc=ev.target.closest('[data-sc]');if(sc){ev.preventDefault();const id=sc.dataset.sc,go=()=>{if(id==='top')scrollTo({top:0});else{const el=document.getElementById(id);el&&el.scrollIntoView({behavior:S.set.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}};$('.nav')&&$('.nav').classList.remove('open');if(route().p==='home')go();else{PENDING=go;nav('#/')}return}
const t=ev.target.closest('[data-a]');if(t&&A[t.dataset.a]){A[t.dataset.a](t,ev);if(t.closest('.pop')&&!t.dataset.keep)closePop()}else if(ev.target.closest('.pop a.it'))closePop();
const q=$('#qres');if(q&&!ev.target.closest('.qs'))q.hidden=true;if(ev.target===$('#dlg'))closeModal()});
document.addEventListener('input',ev=>{const t=ev.target.closest('[data-i]');if(t&&I[t.dataset.i])I[t.dataset.i](t,ev)});
document.addEventListener('change',ev=>{const t=ev.target.closest('[data-c]');if(t&&C[t.dataset.c])C[t.dataset.c](t,ev)});
document.addEventListener('submit',ev=>{const f=ev.target.closest('[data-f]');if(f){ev.preventDefault();F[f.dataset.f](f)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){closePop();const q=$('#qres');q&&(q.hidden=true)}if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('[role=button][data-a]')){ev.preventDefault();ev.target.click()}if(ev.key==='Enter'&&ev.target.id==='qsi'){const b=$('#qres button');b&&b.click()}});
$('#dlg').addEventListener('close',()=>{if(CONF){const c=CONF;CONF=null;c(false)}});
addEventListener('hashchange',render);
/* actions: access & chrome */
A.pop=(el)=>{if(el.dataset.w==='set'){closePop();openSettings();return}pop(el,{notif:notifMenu,prof:profileMenu}[el.dataset.w]())};
A.burger=el=>{const n=$('.nav'),o=n.classList.toggle('open');el.setAttribute('aria-expanded',o)};
A.side=()=>{const s=$('#side'),o=s.classList.toggle('open');$('#ov').classList.toggle('on',o)};
A.acc=(el)=>{const m=el.dataset.m;if(m==='private'||m==='profile'){S.set.mode=m;save();nav('#/app/overview')}else{V.acc=m;if(route().p==='start')render()}};
A.switch=()=>{S.set.mode=null;V.acc='';save();toast('Your local data is kept. Choose a mode to continue.');nav('#/start')};
F={mkprofile(){S.profile.name=$('#pn').value.trim().slice(0,40);S.set.mode='profile';save();nav('#/app/overview')},
visit(){const d=$('#vd').value;if(!d||d>today()){$('#verr').textContent='Please choose a visit date that is not in the future.';return}const o={id:V.prep.vid||uid(),date:d,top:$('#vt').value.trim(),tests:$('#vx').value.trim(),next:$('#vn').value};const i=S.visits.findIndex(x=>x.id===o.id);if(i>=0)S.visits[i]=o;else S.visits.push(o);V.prep.vid=null;save();toast('Visit note saved');rv()}};
Object.assign(F,PAF);Object.assign(A,PAA);
['theme','text','motion','lang'].forEach(k=>A[k]=el=>{const inDlg=!!el.closest('#dlg');S.set[k]=el.dataset.v;save();
if(k==='theme'){const h=document.documentElement;h.classList.add('tx');setTimeout(()=>h.classList.remove('tx'),600)}
applyPrefs();toast(k==='theme'?(S.set.theme==='dark'?'Dark theme applied':'Light theme applied'):k==='lang'?(S.set.lang==='hi'?'भाषा हिन्दी में बदली गई':'Language changed to English'):k==='text'?'Text size updated':'Motion preference saved');
if(k==='lang'){if(inDlg)PENDING=openSettings;render();return}
$$('button',el.parentNode).forEach(b=>b.setAttribute('aria-pressed',b===el))});
A.nread=()=>{S.notifs.forEach(n=>n.read=true);save();updBadge();if(POP)POP.el.innerHTML=notifMenu();if(curView==='notifications'&&route().p==='app')rv()};
A.nclear=async()=>{if(await confirmBox('Clear all notifications?','This removes every message in the notification centre.','Clear all')){S.notifs=[];save();updBadge();rv()}};
A.ndel=el=>{S.notifs=S.notifs.filter(n=>n.id!==el.dataset.id);save();updBadge();rv()};
A.lt=el=>{const d=el.nextElementSibling;d.hidden=!d.hidden;el.setAttribute('aria-expanded',!d.hidden)};
C.pv=el=>{const s=$(`#pvp [data-sec="${el.dataset.k}"]`);if(s)s.hidden=!el.checked};
A.modeinfo=()=>modal(`<h3>Data storage</h3><p>Your entries are saved in this browser on this device only. Nothing is sent to a server, and there is no real account.</p><ul><li>They may not be available on another device.</li><li>They may be lost if you clear browser data.</li><li>They are not encrypted, so others using this device may see them.</li></ul><div class="row" style="justify-content:flex-end"><button class="btn" data-a="mno">Close</button><button class="btn d" data-a="cleardata">${ico('trash',16)} Clear local data</button></div>`,'Data storage');
A.mno=()=>{closeModal()};A.myes=()=>{const c=CONF;CONF=null;closeModal();c&&c(true)};
/* quick search */
I.qs=el=>{const v=el.value.trim().toLowerCase(),q=$('#qres');if(!v){q.hidden=true;return}const r=[];NAV.forEach(([k,l])=>{if(tr(l).toLowerCase().includes(v)||l.toLowerCase().includes(v))r.push(['page',k,l,'Page'])});sorted().filter(x=>((x.name||'')+' '+x.cat).toLowerCase().includes(v)).slice(0,4).forEach(x=>r.push(['entry',x.id,x.name||x.cat,fmt(x.date)]));LIB.filter(a=>a.t.toLowerCase().includes(v)).slice(0,3).forEach(a=>r.push(['lib',a.id,a.t,'Article']));q.innerHTML=r.length?r.map(([t,id,l,s])=>`<button class="pop it" style="position:static;width:100%;box-shadow:none;border:0;padding:.5rem .7rem;animation:none" data-a="qgo" data-t="${t}" data-v="${e(id)}"><span>${e(l)}<br><span class="sm mu">${e(s)}</span></span></button>`).join(''):'<p class="sm mu" style="padding:.6rem">No matches</p>';q.hidden=false};
A.qgo=el=>{const{t,v}=el.dataset;$('#qsi').value='';$('#qres').hidden=true;if(t==='page')nav('#/app/'+v);else if(t==='entry'){V.tl.hl=v;V.tl.open[v]=1;V.tl.q='';V.tl.cat='all';V.tl.min=1;V.tl.days=0;PENDING=()=>{const n=$('.tli.hl');n&&n.scrollIntoView({block:'center'})};nav('#/app/timeline')}else{PENDING=()=>libOpen(v);nav('#/app/library')}};
/* actions: entries & wizard */
A.addfirst=()=>{W=newW();nav('#/app/log')};


A.quicklog=el=>{W=newW(el.dataset.v);nav('#/app/log')};
A.tlopen=el=>{const id=el.dataset.id;V.tl.open[id]=!V.tl.open[id];V.tl.hl='';if(curView==='timeline')$('#tlbody').innerHTML=tlBody();else rv();const n=$(`[data-a="tlopen"][data-id="${id}"]`);n&&n.focus()};
A.editent=el=>{const x=S.entries.find(i=>i.id===el.dataset.id);if(!x)return;W=wFrom(x);nav('#/app/log');if(curView==='log')rv()};
A.delent=async el=>{if(await confirmBox('Delete this entry?','It will be removed from your timeline, charts and Care Passport. This cannot be undone.','Delete')){const id=el.dataset.id;S.entries=S.entries.filter(x=>x.id!==id);S.pp.ids=S.pp.ids.filter(x=>x!==id);save();toast('Entry deleted');rv()}};
A.tlreset=()=>{V.tl={q:'',cat:'all',min:1,days:0,open:V.tl.open,hl:''};rv()};
C.tlf=el=>{V.tl[el.dataset.k]=['min','days'].includes(el.dataset.k)?+el.value:el.value;$('#tlbody').innerHTML=tlBody()};
I.tlq=el=>{V.tl.q=el.value;$('#tlbody').innerHTML=tlBody()};
I.wf=C.wf=el=>{W[el.dataset.k]=el.value};
I.wsev=el=>{W.sev=+el.value;$('#svl').textContent=W.sev+' · '+SEV[W.sev-1]};
C.wimp=el=>{const i=W.imp.indexOf(el.dataset.v);if(el.checked&&i<0)W.imp.push(el.dataset.v);if(!el.checked&&i>=0)W.imp.splice(i,1)};
A.wcat=el=>{W.cat=el.dataset.v;W.ctx='';W.step=2;rv()};
A.wname=el=>{W.name=el.dataset.v;rv(el)};
A.wctx=el=>{W.ctx=W.ctx===el.dataset.v?'':el.dataset.v;rv(el)};
A.wgo=el=>{W.step=+el.dataset.s;rv()};A.wback=()=>{W.step=Math.max(1,W.step-1);rv();scrollTo(0,0)};
A.wnext=()=>{const w=W,err=m=>{$('#werr').textContent=m};
if(w.step===1&&!w.cat)return err('Please choose a category to continue.');
if(w.step===2){if(!w.date)return err('Please choose a date.');if(w.date>today())return err('The date cannot be in the future.')}
if(w.step<5){w.step++;rv();scrollTo(0,0);return}
const c=CTX[w.cat],o={id:w.id||uid(),cat:w.cat,name:w.name.trim(),date:w.date,time:w.time,sev:w.sev,dur:w.dur,freq:w.freq,imp:w.imp,cyc:w.cyc,notes:w.notes.trim(),ctx:c&&w.ctx?{q:c[0],a:w.ctx}:null};if(w.demo)o.demo=true;
const i=S.entries.findIndex(x=>x.id===o.id);if(i>=0)S.entries[i]=o;else S.entries.push(o);
save();notify(w.id?'Entry updated':'Entry saved',`${o.name||o.cat} on ${fmt(o.date)} was saved to this browser.`,'success');toast(w.id?'Changes saved':'Entry saved');w.done=o.id;V.tl.hl=o.id;rv();scrollTo(0,0)};
A.logagain=()=>{W=newW();rv()};
/* patterns */
A.ptc=el=>{const c=el.dataset.v,a=V.pt.cats,i=a.indexOf(c);i<0?a.push(c):a.splice(i,1);rv(el)};
C.ptd=el=>{V.pt.days=+el.value;rv()};C.ptcmp=el=>{V.pt.cmp=el.checked;rv()};
/* passport & prep */
function updLive(){S.pa.upd=Date.now();save();const p=$('#paper');if(p)p.innerHTML=paperInner();const s=$('#prepsum');if(s)s.textContent=prepText()}
C.pps=el=>{S.pp.sel[el.dataset.k]=el.checked;save();updLive()};
C.ppd=el=>{S.pp.days=+el.value;save();rv()};
C.ppx=el=>{const i=S.pp.ex.indexOf(el.dataset.v);if(!el.checked&&i<0)S.pp.ex.push(el.dataset.v);if(el.checked&&i>=0)S.pp.ex.splice(i,1);save();updLive()};
I.pinfo=el=>{S.pa.info[el.dataset.k]=el.value.slice(0,160);updLive()};I.ppc=el=>{S.pp.concern=el.value;save();updLive()};I.pps=el=>{S.pp.summary=el.value;save();updLive()};
I.ppq=el=>{S.pp.q[+el.dataset.n]=el.value;save();updLive()};
A.ppqrm=el=>{S.pp.q.splice(+el.dataset.n,1);save();$('#qed').innerHTML=qEditor();updLive()};
A.ppqadd=()=>{S.pp.q.push('');save();$('#qed').innerHTML=qEditor();const i=$$('#qed input');i[i.length-1].focus()};
A.ppqs=el=>{if(S.pp.q.length<6){S.pp.q.push(el.dataset.v);save();$('#qed').innerHTML=qEditor();updLive()}};
A.ppclear=()=>{S.pp.ids=[];save();rv()};A.ppreview=()=>ppReview();A.ppprint=()=>print();
A.ppdl=()=>{const m=ppModel();dl(makePDF({title:m.title,sub:m.sub,blocks:pdfBlocks(m)}),`HERPATH-Care-Passport-${today()}.pdf`);notify('Care Passport generated','Your PDF was created and downloaded to your device.','success');closeModal();toast('Care Passport downloaded')};
A.preptab=el=>{V.prep.tab=el.dataset.v;V.prep.vid=null;rv(el)};
C.prepsel=el=>{const s=V.prep.sel,i=s.indexOf(el.dataset.v);if(el.checked&&i<0)s.push(el.dataset.v);if(!el.checked&&i>=0)s.splice(i,1);updLive()};
A.prepall=()=>{V.prep.sel=inRange(30).map(x=>x.id);rv()};A.prepnone=()=>{V.prep.sel=[];rv()};
A.prepcopy=async()=>{try{await navigator.clipboard.writeText(prepText());toast('Summary copied')}catch(x){const r=document.createRange();r.selectNodeContents($('#prepsum'));getSelection().removeAllRanges();getSelection().addRange(r);toast('Select and copy the highlighted text','warn')}};
A.prepdf=()=>{const t=prepText().split('\n\n'),b=[];t.forEach((s,i)=>{const L=s.split('\n');if(i===0)return;if(L[0].endsWith(':')){b.push({t:'h2',s:L[0].slice(0,-1)});L.slice(1).forEach(l=>b.push({t:'li',s:l.replace(/^- /,'')}))}else if(/^Main concern/.test(L[0]))b.push({t:'h2',s:'Main concern'},{t:'p',s:L[0].replace('Main concern: ','')});else b.push({t:'nt',s:s})});dl(makePDF({title:'HERPATH Appointment Summary',sub:'Prepared '+fmt(today()),blocks:b}),`HERPATH-Appointment-${today()}.pdf`);notify('Appointment summary exported','A PDF was downloaded to your device.','success');toast('PDF downloaded')};
A.prepadd=()=>{if(!V.prep.sel.length){toast('Select at least one entry first','warn');return}S.pp.ids=[...V.prep.sel];S.pp.sel.questions=true;save();notify('Added to Care Passport',`${S.pp.ids.length} selected entries now feed your Care Passport.`,'info');toast('Added to Care Passport');nav('#/app/passport')};
A.vedit=el=>{V.prep.vid=el.dataset.id;rv()};A.vcancel=()=>{V.prep.vid=null;rv()};
A.vdel=async el=>{if(await confirmBox('Delete this note?','This cannot be undone.','Delete')){S.visits=S.visits.filter(x=>x.id!==el.dataset.id);save();rv()}};
/* library, profile, settings */
I.libq=el=>{V.lib.q=el.value;$('#liblist').innerHTML=libList()};
A.libcat=el=>{V.lib.cat=el.dataset.v;rv(el)};A.libopen=el=>libOpen(el.dataset.id);
A.libbm=el=>{const id=el.dataset.id,i=S.bm.indexOf(id);i<0?S.bm.push(id):S.bm.splice(i,1);save();libOpen(id)};
I.pname=el=>{S.profile.name=el.value.slice(0,40);save()};
C.setn=el=>{S.set[el.dataset.k]=el.type==='checkbox'?el.checked:+el.value;save();if(el.dataset.k==='remind'){S.set.lastRemind='';rv()}};
A.rvdata=()=>modal(`<h3>Data stored in this browser</h3><p class="sm mu">This is everything HERPATH has saved locally.</p><pre style="max-height:50vh;overflow:auto;background:var(--surface2);padding:1rem;border-radius:12px;font-size:.78rem;white-space:pre-wrap">${e(JSON.stringify(S,null,1))}</pre><div class="row" style="justify-content:flex-end"><button class="btn" data-a="mno">Close</button></div>`,'Stored data');
A.exdata=()=>{dl(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),`herpath-data-${today()}.json`);toast('Data exported to your device')};
A.cleardata=async()=>{if(await confirmBox('Clear all local data?','This permanently deletes your entries, notes, Care Passport edits and profile from this browser. Theme and text-size choices are kept. This cannot be undone.','Clear everything')){clearAll();W=null;V.prep={tab:'prep',sel:null,vid:null};toast('Local data cleared');nav('#/')}};
applyPrefs();render();
