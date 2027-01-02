const g=c.getContext('2d'),K='#221d3d',PI=Math.PI,sin=Math.sin,cos=Math.cos;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-(1-cl(x))**3;
const back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
function R(x,y,w,h,f,r=0,o=0){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(o){g.lineWidth=o;g.strokeStyle=K;g.stroke()}}
function C(x,y,r,f,o=0){g.beginPath();g.arc(x,y,Math.max(0,r),0,7);if(f){g.fillStyle=f;g.fill()}if(o){g.lineWidth=o;g.strokeStyle=K;g.stroke()}}
function S(w,col,...p){g.lineCap=g.lineJoin='round';g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function P(f,o,...p){g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();if(f){g.fillStyle=f;g.fill()}if(o){g.lineWidth=o;g.strokeStyle=K;g.stroke()}}
function T(s,x,y,z,f='#fff',o=0,al='center'){g.font=`700 ${z}px Poppins`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(o){g.lineWidth=o;g.strokeStyle=K;g.strokeText(s,x,y)}g.fillStyle=f;g.fillText(s,x,y)}
function at(x,y,s,f,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);f();g.restore()}
const bg=(a,b,y=1450)=>{R(0,0,1080,1920,a);if(b)R(0,y,1080,1920-y,b)};
function limb(a,b,c2,d,e,f,col,w=30){S(w+14,K,a,b,c2,d,e,f);S(w,col,a,b,c2,d,e,f)}
function face(o,t){const b=(t+(o.ph||0))%3.1<.12&&o.eyes!='wide',e=o.eyes||'open';
 for(const s of[-1,1]){const x=s*32;
  if(e=='closed'||b){g.lineWidth=8;g.strokeStyle=K;g.lineCap='round';g.beginPath();g.arc(x,-4,14,.3,PI-.3);g.stroke()}
  else if(e=='flat'){C(x,2,15,'#fff',6);R(x-22,-20,44,18,o.skin||'#f7c9a9');S(7,K,x-19,-2,x+19,-2);C(x,6,7,K)}
  else if(e=='happy'){g.lineWidth=8;g.strokeStyle=K;g.lineCap='round';g.beginPath();g.arc(x,8,15,PI+.2,-.2);g.stroke()}
  else{const r=e=='wide'?25:19;C(x,0,r,'#fff',6);C(x+(e=='side'?10*(o.look||1):0),1,e=='wide'?7:10,K)}
  if(o.brow)S(8,K,x-s*18,-34+o.brow*9,x+s*18,-34-o.brow*9)}
 g.lineWidth=8;g.strokeStyle=K;g.lineCap='round';const m=o.mouth||'smile';g.beginPath();
 if(m=='smile'){g.arc(0,28,20,.25,PI-.25);g.stroke()}
 if(m=='grin'){g.arc(0,26,28,0,PI);g.closePath();g.fillStyle='#fff';g.fill();g.stroke()}
 if(m=='open'){g.arc(0,28,24,0,PI);g.closePath();g.fillStyle='#a5324a';g.fill();g.stroke()}
 if(m=='o')C(0,42,12,'#7a2438',7);
 if(m=='flat'){S(8,K,-18,42,18,42)}
 if(m=='frown'){g.arc(0,58,20,PI+.35,-.35);g.stroke()}
 if(m=='talk')C(0,40,8+7*Math.abs(sin(t*13)),'#7a2438',7)}
function head(x,y,o,t){at(x,y,1,()=>{const sk=o.skin||'#f7c9a9';
 if(o.long)R(-90,-60,180,150,o.hair,50,8);
 C(0,0,84,sk,8);
 if(o.hair){g.save();g.beginPath();g.arc(0,0,80,0,7);g.clip();R(-90,-90,180,o.bald?0:46,o.hair);g.restore();if(!o.bald)S(8,K,-72,-43,72,-43);if(o.bald){C(-80,-5,20,o.hair,7);C(80,-5,20,o.hair,7)}}
 face(o,t);
 if(o.beard){g.beginPath();g.arc(0,0,82,.45,PI-.45);g.quadraticCurveTo(0,40,74,36);g.fillStyle='#d5d3de';g.fill();g.lineWidth=7;g.stroke();S(8,K,-16,56,16,56)}
 if(o.cap){const w=sin(t*5+(o.ph||0))*8;P('#6c5ce0',8,-78,-34,-30,-128,40,-140,130,-70+w,62,-78,80,-34);C(134,-62+w,20,'#fff',7);R(-92,-52,184,34,'#fff',17,7)}
 },o.tilt||0)}
// feet at y; arm angles measured outward from straight down
function man(x,y,s,o,t){at(x,y,s,()=>{const sh=o.shirt||'#36c5a8',sk=o.skin||'#f7c9a9',L=o.legs||'stand',pt=o.pants||'#3d4a86';
 const arm=(d,a)=>{const x0=d*52,y0=-205,x1=x0+d*sin(a[0])*62,y1=y0+cos(a[0])*62,x2=x1+d*sin(a[1])*62,y2=y1+cos(a[1])*62;limb(x0,y0,x1,y1,x2,y2,sh);C(x2,y2,20,sk,7)};
 if(L=='sit'){limb(-28,-95,-70,-75,-75,-8,pt,34);limb(28,-95,70,-75,75,-8,pt,34)}
 else if(L=='run'){const u=sin(t*9+(o.ph||0))*34;limb(-22,-100,-22+u/2,-50,-22+u,-8,pt,34);limb(22,-100,22-u/2,-50,22-u,-8,pt,34)}
 else{limb(-26,-100,-28,-50,-30,-8,pt,34);limb(26,-100,28,-50,30,-8,pt,34)}
 if(!o.front){arm(-1,o.l||[.25,.1]);arm(1,o.r||[.25,.1])}
 R(-62,-235,124,150,sh,44,8);if(o.tie)P('#d8433f',6,-12,-226,12,-226,18,-150,0,-128,-18,-150);
 if(o.mid)o.mid();
 if(o.front){arm(-1,o.l||[.25,.1]);arm(1,o.r||[.25,.1])}
 head(0,-308+(o.bob?sin(t*6+(o.ph||0))*5:0),o,t)})}
const ME={cap:1},BOSS={hair:'#8b8797',bald:1,shirt:'#4a5170',pants:'#2f3450',tie:1,skin:'#f0b592'};
const CR=[{shirt:'#f2726a',hair:'#5a3422'},{shirt:'#f5b83d',hair:'#1f1a2b',skin:'#a86e4a'},{shirt:'#5aa9f0',hair:'#e0a23f',long:1},{shirt:'#ee86b7',hair:'#1f1a2b',long:1,skin:'#d79a6f'},{shirt:'#8ed06a',hair:'#9a4a2a'},{shirt:'#b18cf0',hair:'#3b2b52',skin:'#81523a'}];
const cr=i=>CR[(i%6+6)%6];
function stars(n,t,h=1400){for(let i=0;i<n;i++)C(Math.abs(sin(i*12.99)*43758)%1080,Math.abs(sin(i*78.23)*24634)%h,3+(i%3)+sin(t*3+i),'#fff')}
function moon(x,y,r,b){C(x,y,r,'#ffeeb8');C(x+r*.45,y-r*.25,r*.85,b)}
function clock(x,y,r,h,m){C(x,y,r,'#fff',12);for(let i=0;i<12;i++)C(x+sin(i*PI/6)*r*.8,y+cos(i*PI/6)*r*.8,r*.04,K);
 const a=(h+m/60)*PI/6,b=m*PI/30;S(r*.1,K,x,y,x+sin(a)*r*.45,y-cos(a)*r*.45);S(r*.06,'#e8503f',x,y,x+sin(b)*r*.68,y-cos(b)*r*.68);C(x,y,r*.07,K)}
function bed(x,y,t,sleep,col='#6c8cf0'){R(x-400,y-260,40,300,'#8a5636',12,9);R(x-390,y-90,790,110,'#a66b43',16,9);R(x+370,y-150,36,190,'#8a5636',12,9);
 R(x-355,y-190,740,110,'#fff',34,9);R(x-345,y-245,220,90,'#e9e4ff',40,9);
 at(x-225,y-270,.95,()=>head(0,0,{...ME,eyes:sleep?'closed':'wide',mouth:sleep?'smile':'o',tilt:sleep?-.35:0},t));
 const br=sleep?sin(t*2.5)*8:0;R(x-130,y-235-br,515,165+br,col,50,9);if(sleep)for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;g.globalAlpha=1-u;T('z',x-110+u*150,y-370-u*260,60+u*70);g.globalAlpha=1}}
function car(x,y,col,d,t){at(x,y,1,()=>{g.scale(d,1);R(-60,-105,150,80,col,30,8);R(-125,-60,250,75,col,24,8);R(-40,-90,50,38,'#cfe8ff',8,5);R(20,-90,50,38,'#cfe8ff',8,5);C(-70,18,27,'#3a3550',8);C(70,18,27,'#3a3550',8);C(120,-28,12,'#fff3a8',5)})}
function build(x,y,w,h,col,lit){R(x,y-h,w,h+10,col);for(let a=0;a<Math.floor(w/70);a++)for(let b=0;b<Math.floor(h/95);b++)R(x+22+a*70,y-h+30+b*95,38,54,lit(a,b)?'#ffd566':'#2c2750',6)}
const rays=(x,y,c1,t)=>{for(let i=0;i<12;i++){const a=i*PI/6+t*.25;P(c1,0,x,y,x+cos(a)*1900,y+sin(a)*1900,x+cos(a+.26)*1900,y+sin(a+.26)*1900)}};

// dir 1 faces right; origin is the ground under the middle of the snail
function snail(x,y,s,o,t){at(x,y,s,()=>{g.scale(o.dir||1,1);const b=o.col||'#b9d86a',w=Math.sin(t*6)*5;
 P(b,9,-150-w,0,-120,-34,60,-40,92,-120,140,-130,165,-95,150,-20,135+w,0);
 for(const e of[104,142]){const ty=-196+Math.sin(t*3+e)*4;S(20,K,e,-118,e+6,ty);S(9,b,e,-118,e+6,ty);C(e+6,ty-8,22,'#fff',7);C(e+12,ty-7,o.eyes=='wide'?6:9,K);if(o.evil)S(9,K,e-18,ty-34+(e>120?0:0),e+28,ty-20)}
 g.lineWidth=7;g.strokeStyle=K;g.beginPath();if(o.sad)g.arc(140,-48,13,Math.PI+.3,-.3);else g.arc(138,-68,14,.2,2.6);g.stroke();
 C(-28,-98,88,o.shell||'#d9793f',9);g.lineWidth=12;g.strokeStyle=K;g.beginPath();for(let a=0;a<14;a+=.2){const r=6+a*4.6;g[a?'lineTo':'moveTo'](-28+Math.cos(a)*r,-98+Math.sin(a)*r)}g.stroke()})}
const heart=(x,y,s,c)=>at(x,y,s,()=>{g.beginPath();g.moveTo(0,40);g.bezierCurveTo(-90,-20,-45,-85,0,-35);g.bezierCurveTo(45,-85,90,-20,0,40);g.fillStyle=c;g.fill();g.lineWidth=9;g.strokeStyle=K;g.stroke()});
const bubble=(x,y,s,txt,z,c='#fff',f=K)=>at(x,y,s,()=>{g.font=`700 ${z}px Poppins`;const w=g.measureText(txt).width/2+45;R(-w,-75,2*w,150,c,50,10);T(txt,0,6,z,f)});
