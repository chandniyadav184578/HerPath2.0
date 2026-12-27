/* State, storage, helpers (classic scripts share globals; load order set in index.html) */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K='herpath_v1',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const today=()=>iso(new Date()),ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const fmt=d=>d?new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'Not recorded';
const fmtS=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const mon=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const dd=(a,b)=>Math.round((new Date(b+'T00:00')-new Date(a+'T00:00'))/864e5);
const avg=a=>a.length?(a.reduce((s,x)=>s+x.sev,0)/a.length).toFixed(1):'–';
function DEF(){return{entries:[],visits:[],notifs:[],bm:[],read:[],profile:{name:''},pa:{id:'',rid:'',pw:null,issued:0,upd:0,info:{}},
set:{lang:'en',theme:'dark',text:'m',motion:'auto',mode:null,demo:false,notifInfo:true,remind:false,remindDays:7,lastRemind:'',seeded:0},
pp:{sel:{name:false,health:false,summary:true,symptoms:true,notes:true,cycle:true,impact:true,questions:true,visits:false},summary:'',concern:'',q:[],ids:[],ex:[],days:90}}}
function merge(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k]))a[k]=merge(a[k]&&typeof a[k]==='object'?a[k]:{},b[k]);else a[k]=b[k]}return a}
let S=(()=>{try{const r=JSON.parse(localStorage.getItem(K)||'null');return r?merge(DEF(),r):DEF()}catch(x){return DEF()}})();
if(!['light','dark'].includes(S.set.theme))S.set.theme='dark';S.entries=S.entries.filter(x=>!x.demo);S.set.demo=false;
let memOnly=false;
/* First-run sample data. Source: data/sample-*.json, bundled into data/seed-data.js (works from file://).
   Runs once per browser (S.set.seeded), never on later loads, so user edits are never overwritten.
   Reset for testing: open  #/reset-sample  or run resetSampleData() in the console. */
const SEED_V=1;
function applySeed(){const D=window.HERPATH_SEED;if(!D)return false;
S.entries=D.symptoms.entries.map(x=>({id:x.id,cat:x.cat,name:x.name,date:ago(x.daysAgo),time:x.time,sev:x.sev,dur:x.dur,freq:x.freq,imp:[...x.imp],cyc:x.cyc,notes:x.notes,ctx:CTX_SEED(x)}));
S.visits=D.appointments.visits.map(v=>({id:v.id,date:ago(v.daysAgo),top:v.top,tests:v.tests,next:v.nextInDays==null?'':ago(-v.nextInDays)}));
S.notifs=D.notifications.notifs.map(n=>({id:n.id,t:Date.now()-n.hoursAgo*36e5,title:n.title,body:n.body,kind:n.kind,read:n.read}));
const P=D.profile;S.profile.name=P.profile.name;S.pa.info={...P.passport.info};S.pa.upd=Date.now()-3*864e5;
Object.assign(S.pp,{concern:P.preparation.concern,summary:P.preparation.summary,q:[...P.preparation.questions],days:P.preparation.days,ids:[]});Object.assign(S.pp.sel,P.preparation.sel);
S.read=[...P.library.read];S.bm=[...P.library.bookmarks];S.set.seeded=SEED_V;return true}
const CTX_SEED=x=>x.ctx?{q:({'Pain':'Where do you feel it?','Bleeding / flow changes':'How would you describe the flow?','Fatigue / low energy':'How was your sleep the night before?','Mood / emotional':'Did anything seem connected?','Digestive':'Was it related to meals?','Headache':'Where was it felt?','Sleep':'What was hardest?'})[x.cat],a:x.ctx}:null;
if(!S.set.seeded){if(!S.entries.length&&!S.visits.length)applySeed();else S.set.seeded=SEED_V;try{localStorage.setItem(K,JSON.stringify(S))}catch(x){}}
function resetSampleData(){const m=S.set,keep={lang:m.lang,theme:m.theme,text:m.text,motion:m.motion};S=DEF();Object.assign(S.set,keep);applySeed();save()}

function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(x){if(!memOnly){memOnly=true;toast('Browser storage is unavailable, so changes will be lost when this tab closes.','warn')}}}
function notify(title,body,kind='info',force){if(!force&&!S.set.notifInfo)return;S.notifs.unshift({id:uid(),t:Date.now(),title,body,kind,read:false});S.notifs=S.notifs.slice(0,50);save();updBadge()}
const unread=()=>S.notifs.filter(n=>!n.read).length;
const updBadge=()=>$$('.nbadge').forEach(b=>{const n=unread();b.textContent=n;b.hidden=!n});
const sorted=()=>[...S.entries].sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||'')));
const inRange=(days,cats,list=S.entries)=>list.filter(x=>(!days||x.date>=ago(days))&&(!cats||!cats.length||cats.includes(x.cat)));
function clearAll(){localStorage.removeItem(K);const m=S.set;S=DEF();S.set.lang=m.lang;S.set.theme=m.theme;S.set.text=m.text;S.set.motion=m.motion;S.set.seeded=SEED_V;save()}
