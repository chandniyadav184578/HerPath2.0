/* Minimal dependency-free PDF writer (Helvetica, WinAnsi). Blocks: {t:'h2'|'p'|'li'|'nt',s} */
function makePDF(m){const W=595,H=842,M=54,pages=[];let cur,y;
const enc=s=>String(s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2022/g,'\x95').replace(/\u2026/g,'...').replace(/[^\x20-\x7E\x95\xB7]/g,'?').replace(/[\\()]/g,'\\$&');
const wrap=(s,sz,mw,b)=>{const cw=sz*(b?.56:.52),n=Math.floor(mw/cw),out=[];String(s).split('\n').forEach(par=>{let l='';par.split(' ').forEach(w=>{while(w.length>n){if(l){out.push(l);l=''}out.push(w.slice(0,n));w=w.slice(n)}if((l+' '+w).trim().length>n){out.push(l);l=w}else l=(l+' '+w).trim()});out.push(l)});return out};
const np=()=>{cur=[];pages.push(cur);y=H-M},put=(f,sz,x,yy,s,c)=>cur.push(`${c||'0.17 0.15 0.19'} rg BT /${f} ${sz} Tf ${x} ${yy} Td (${enc(s)}) Tj ET`);
np();cur.push('0.357 0.165 0.306 rg 0 770 595 72 re f');put('F2',20,M,810,m.title,'1 1 1');put('F1',9.5,M,788,m.sub,'0.92 0.87 0.95');y=745;
m.blocks.forEach(b=>{const h=b.t==='h2',sz=h?11:b.t==='nt'?8.5:10,ind=b.t==='li'?14:0,lh=sz*1.45;if(h){y-=8}
const ls=wrap((b.t==='li'?'':'')+b.s,sz,W-2*M-ind,h);if(y-ls.length*lh<M+30&&!(ls.length>12)){np()}
if(h){cur.push(`0.85 0.80 0.92 RG 0.8 w ${M} ${y-4} m ${W-M} ${y-4} l S`)}
ls.forEach((l,i)=>{if(y<M+22)np();if(b.t==='li'&&i===0)put('F1',sz,M+2,y,'\x95');put(h?'F2':'F1',sz,M+ind,y,l,h?'0.357 0.165 0.306':b.t==='nt'?'0.4 0.37 0.42':null);y-=lh});y-=h?4:b.t==='li'?1:5});
pages.forEach((c,i)=>{c.push(`0.4 0.37 0.42 rg BT /F1 8 Tf ${M} 30 Td (${enc('HERPATH - prepared from information entered by the user. Not a diagnosis or medical record.')}) Tj ET`);c.push(`BT /F1 8 Tf ${W-M-40} 30 Td (Page ${i+1}/${pages.length}) Tj ET`)});
let out='%PDF-1.4\n';const off=[],obj=(n,s)=>{off[n]=out.length;out+=n+' 0 obj\n'+s+'\nendobj\n'};
obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Kids[${pages.map((_,i)=>(6+i*2)+' 0 R').join(' ')}]/Count ${pages.length}>>`);obj(3,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');obj(4,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
pages.forEach((c,i)=>{const s=c.join('\n');obj(5+i*2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);obj(6+i*2,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${5+i*2} 0 R>>`)});
const n=5+pages.length*2,xo=out.length;out+=`xref\n0 ${n}\n0000000000 65535 f \n`+off.slice(1,n).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${xo}\n%%EOF`;
const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return new Blob([u],{type:'application/pdf'})}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
