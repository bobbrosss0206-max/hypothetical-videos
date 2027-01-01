// needs lib.js, WORDS ([[start,word],...]), DUR, then the episode's SHOTS and TAGS ([phrase, ...])
const nz=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'');
function find(p,from){const a=nz(p).split(' ');for(let i=from;i<=WORDS.length-a.length;i++)if(a.every((w,j)=>nz(WORDS[i+j][1])==w))return i;throw Error('phrase not in script: '+p)}
let SH,TAG,CAP,cur=0,now=0;
const since=p=>now-WORDS[find(p,SH[cur][2])][0]; // seconds since a phrase in this shot was spoken
function setup(){let k=0;SH=SHOTS.map(([p,f],n)=>{const i=find(p,k);k=i+1;return[n?WORDS[i][0]-.05:0,f,i]});k=0;TAG=TAGS.map(([p,l])=>{const i=find(p,k);k=i+1;return[WORDS[i][0]-.05,l]});
 CAP=[];let L=[];WORDS.forEach((w,i)=>{L.push(w);const len=L.map(x=>x[1]).join(' ').length,nx=WORDS[i+1];if(!nx||/[.,?!]"?$/.test(w[1])||len+1+nx[1].length>(/[.,?!]"?$/.test(nx[1])?22:17)){CAP.push(L);L=[]}});
 return{cuts:SH.map(s=>s[0]),tags:TAG.map(s=>s[0])}}
function draw(t){g.setTransform(1,0,0,1,0,0);let i=SH.length-1;while(SH[i][0]>t+1e-6)i--;cur=i;now=t;const q=t-SH[i][0],z=1+.05*(1-ease(q*4))+q*.006;
 g.save();g.translate(540,1000);g.scale(z,z);g.translate(-540,-1000);SH[i][1](q,t);g.restore();
 const tg=TAG.filter(a=>a[0]<=t).pop();if(tg&&tg[1])at(540,225,back((t-tg[0])*4),()=>{g.font='700 58px Poppins';const w=g.measureText(tg[1]).width+80;R(-w/2,-48,w,96,'#ffd566',48,9);T(tg[1],0,5,58,K)});
 let k=CAP.length-1;while(k>0&&CAP[k][0][0]>t+1e-6)k--;const L=CAP[k];g.font='700 94px Poppins';const ws=L.map(w=>g.measureText(w[1]).width),sp=26,tot=ws.reduce((a,b)=>a+b)+sp*(L.length-1),s=Math.min(1,940/tot)*(.8+.2*back((t-L[0][0])*8));
 at(540,410,s,()=>{let x=-tot/2;const n=L.filter(w=>w[0]<=t+1e-6).length-1;L.forEach((w,j)=>{T(w[1],x,0,94,j==n?'#ffd566':'#fff',26,'left');x+=ws[j]+sp})})}
