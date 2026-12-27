/* Minimal QR Code encoder (byte mode, error correction L, versions 1-10). Used for the Care Passport access code. */
const QR=(()=>{
const EXP=[],LOG=[];let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
const gen=n=>{let g=[1];for(let i=0;i<n;i++){const h=new Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,EXP[i])});g=h}return g};
const rs=(d,n)=>{const g=gen(n),r=new Array(n).fill(0);d.forEach(b=>{const f=b^r[0];r.shift();r.push(0);if(f)for(let i=0;i<n;i++)r[i]^=mul(g[i+1],f)});return r};
const DC=[0,19,34,55,80,108,136,156,194,232,274],EC=[0,7,10,15,20,26,18,20,24,30,18],BL=[0,1,1,1,1,1,2,2,2,2,4];
const AL=[[],[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const MASKS=[(x,y)=>(x+y)%2==0,(x,y)=>y%2==0,(x,y)=>x%3==0,(x,y)=>(x+y)%3==0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2==0,(x,y)=>x*y%2+x*y%3==0,(x,y)=>(x*y%2+x*y%3)%2==0,(x,y)=>((x+y)%2+x*y%3)%2==0];
function matrix(text,force){
const b=[...new TextEncoder().encode(text)];let v=1;while(v<=10&&b.length>DC[v]-(v<10?2:3))v++;if(v>10)throw new Error('QR payload too long');
const bits=[],put=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1)};
put(4,4);put(b.length,v<10?8:16);b.forEach(c=>put(c,8));put(0,Math.min(4,DC[v]*8-bits.length));while(bits.length%8)bits.push(0);
const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0;cw.length<DC[v];p^=1)cw.push(p?17:236);
const nb=BL[v],ec=EC[v],sh=Math.floor(DC[v]/nb),nl=DC[v]%nb,bl=[];let o=0;
for(let i=0;i<nb;i++){const len=sh+(i>=nb-nl?1:0),d=cw.slice(o,o+len);o+=len;bl.push([d,rs(d,ec)])}
const out=[];for(let i=0;i<=sh;i++)bl.forEach(([d])=>{if(i<d.length)out.push(d[i])});for(let i=0;i<ec;i++)bl.forEach(([,r])=>out.push(r[i]));
const n=17+4*v,m=Array.from({length:n},()=>new Array(n).fill(false)),fn=Array.from({length:n},()=>new Array(n).fill(false));
const sf=(x,y,val)=>{m[y][x]=!!val;fn[y][x]=true};
const finder=(cx,cy)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){const xx=cx+j,yy=cy+i;if(xx<0||yy<0||xx>=n||yy>=n)continue;const d=Math.max(Math.abs(i-3),Math.abs(j-3));sf(xx,yy,d!==2&&d!==4)}};
finder(0,0);finder(n-7,0);finder(0,n-7);
for(let i=8;i<n-8;i++){sf(i,6,i%2==0);sf(6,i,i%2==0)}
const al=AL[v],last=al.length-1;al.forEach((r,i)=>al.forEach((c,j)=>{if((i==0&&j==0)||(i==0&&j==last)||(i==last&&j==0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)sf(c+dx,r+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
const bit=(x,i)=>(x>>>i)&1;
const fmt=mask=>{const d=(1<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const f=((d<<10)|r)^0x5412;
for(let i=0;i<=5;i++)sf(8,i,bit(f,i));sf(8,7,bit(f,6));sf(8,8,bit(f,7));sf(7,8,bit(f,8));for(let i=9;i<15;i++)sf(14-i,8,bit(f,i));
for(let i=0;i<8;i++)sf(n-1-i,8,bit(f,i));for(let i=8;i<15;i++)sf(8,n-15+i,bit(f,i));sf(8,n-8,true)};
fmt(0);
if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const vb=(v<<12)|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);sf(a,c,bit(vb,i));sf(c,a,bit(vb,i))}}
let k=0;for(let right=n-1;right>=1;right-=2){if(right==6)right=5;for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const xx=right-j,up=((right+1)&2)==0,yy=up?n-1-vert:vert;if(!fn[yy][xx]&&k<out.length*8){m[yy][xx]=!!bit(out[k>>>3],7-(k&7));k++}}}
let best=null,bp=1e9;
for(let mk=0;mk<8;mk++){if(force!=null&&mk!==force)continue;const t=m.map(r=>r.slice());for(let y=0;y<n;y++)for(let xx=0;xx<n;xx++)if(!fn[y][xx]&&MASKS[mk](xx,y))t[y][xx]=!t[y][xx];
let pen=0;for(let a=0;a<n;a++)for(const dir of[0,1]){let run=1;for(let c=1;c<n;c++){const p=dir?t[c][a]===t[c-1][a]:t[a][c]===t[a][c-1];if(p)run++;else{if(run>=5)pen+=run-2;run=1}}if(run>=5)pen+=run-2}
for(let y=0;y<n-1;y++)for(let c=0;c<n-1;c++){const v0=t[y][c];if(v0===t[y][c+1]&&v0===t[y+1][c]&&v0===t[y+1][c+1])pen+=3}
const pat=[1,0,1,1,1,0,1,0,0,0,0],pr=[0,0,0,0,1,0,1,1,1,0,1];for(let a=0;a<n;a++)for(let c=0;c<=n-11;c++)for(const dir of[0,1]){let h1=true,h2=true;for(let i=0;i<11;i++){const val=(dir?t[c+i][a]:t[a][c+i])?1:0;if(val!==pat[i])h1=false;if(val!==pr[i])h2=false}if(h1||h2)pen+=40}
let dark=0;t.forEach(r=>r.forEach(c=>{if(c)dark++}));pen+=Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;
if(pen<bp){bp=pen;best={t,mk}}}
const res=best.t;m.length=0;res.forEach(r=>m.push(r));const keep=best.mk;
// redraw format bits with the chosen mask directly on the result matrix
const f2=(()=>{const d=(1<<3)|keep;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);return((d<<10)|r)^0x5412})();
const S2=(x,y,val)=>{res[y][x]=!!val};
for(let i=0;i<=5;i++)S2(8,i,bit(f2,i));S2(8,7,bit(f2,6));S2(8,8,bit(f2,7));S2(7,8,bit(f2,8));for(let i=9;i<15;i++)S2(14-i,8,bit(f2,i));
for(let i=0;i<8;i++)S2(n-1-i,8,bit(f2,i));for(let i=8;i<15;i++)S2(8,n-15+i,bit(f2,i));S2(8,n-8,true);
return res}
function svg(text,label='QR code'){const m=matrix(text),n=m.length,q=4,s=n+2*q;let d='';m.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+q} ${y+q}h1v1h-1z`}));
return`<svg class="qr" viewBox="0 0 ${s} ${s}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#14101a"/></svg>`}
return{matrix,svg}})();
