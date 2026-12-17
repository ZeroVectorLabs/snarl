const names=['RON','DEKEL','SHNITZ','TOMER','SEFI','AGRO','ADDIR','LAHAV','AVI'],moves=['PACK RUSH','GOLD STRIKE','PIPE HAZE','RED SHIFT','SEFI FLASH','OVERDRIVE','CRANE KICK','LOTUS BURST','BEAR BREAKER'],colors=['#ffe985','#ffba20','#84ff66','#ff413a','#cdfaff','#3dabff','#ff8350','#eaa1ff','#ffa813'],files=['03-Ron-and-dog','05','06','02','04','07','08','09','13-Bear'].map(n=>'roster/'+n+'.webp').concat(['art0.webp','art1.webp','art2.webp','duo.webp','Afula-Kombat.webp'],['01-Yad-LaBanim','02-Arlozorov','03-Station-Park','04-Water-Tower','05-HaEmek-Park','06-Stadium','07-Beit-Shalom'].map(x=>'stages/'+x+'.webp'))
files.push('motion0.webp','motion1.webp','motion2.webp')
files.push('stages/08-Skyline.png')
files.push('weapons.png')
let freeze=0,c,img,P,t,stage,shots,fx,over,msg,until,sound=()=>{},winner
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},dot=(x,y,r,col,b=r)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,b,0,0,7);c.fill()},label=(s,x,y,size,col='#fff',align='center')=>{c.textAlign=align;c.font='italic bold '+size+'px Impact, sans-serif';c.lineWidth=size*.14;c.strokeStyle='#101129';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
let ring=false
files.push('decks.png','stages/09-Caldera.png')
const layouts=[
 [[-80,1360,0],[10,425,245],[855,1270,245],[330,950,490]],
 [[-165,1445,0],[-100,300,300],[980,1380,300],[455,825,210]],
 [[-140,1420,0],[-80,475,205],[805,1360,205],[375,905,455]],
 [[-65,1345,0],[20,355,215],[925,1260,405],[455,825,310]],
 [[-110,1390,0],[-150,230,250],[1050,1430,250],[340,940,410]],
 [[-180,1460,0],[80,510,310],[770,1200,310],[420,860,565]],
 [[-105,1385,0],[5,390,390],[890,1275,215],[445,835,295]],
 [[-120,1400,0],[40,455,260],[825,1240,260],[450,830,510]],
 [[-35,1315,0],[-175,250,265],[1030,1455,265],[408,872,525]],
 [[-140,1420,0],[-95,386,285],[894,1375,285],[490,790,460]],
 [[-100,1380,0],[75,470,305],[810,1205,305],[468,812,158]]
].map(rows=>rows.map(([l,r,h])=>{
 // Grow each ledge around its midpoint and move the side ledges outward.
 const center=640+((l+r)/2-640)*1.18
 const half=(r-l)*.625
 return [Math.round(center-half),Math.round(center+half),h]
}))
let platforms=layouts[7]
files.push('stages/10-Shokek.png','stages/11-Moda.png')
const stageOrder=[7,9,10,8,0,1,2,3,4,5,6],classicOrder=[0,1,2,3,4,5,6,9,10]
function stageImage(id){return img[id>=8?19+id:id===7?24:14+id]}
const bands=[[60,94],[216,93],[368,106],[524,119],[661,140],[832,104],[984,114],[1141,108]]
function slab(id,x,y,w,depth){
 if(id>=9)id=id===9?(depth>80?0:4):(depth>80?4:0)
 const [sy,sh]=bands[id===8?7:id]
 const lift=id===4?.16:.065
 const span=Math.min(1238,Math.max(370,w*sh/depth))
 const edge=62,cap=w*edge/span
 const slice=(sx,sw,left,width)=>c.drawImage(img[26],sx,sy,sw,sh,left,y-lift*depth,width,depth)
 slice(8,edge,x,cap+.6)
 slice((1254-span)/2+edge,span-2*edge,x+cap,w-cap*2+.5)
 slice(1246-edge,edge,x+w-cap,cap)
}
function arenaPreview(id,x,y){
 c.save();c.translate(x+201,y+122);c.scale(.176,.155);c.translate(-640,0)
 for(const [l,r,h] of layouts[id]){
   if(id===7){box(l,-h,r-l,62,'#804322');box(l,-h,r-l,16,'#99da55')}
   else slab(id,l,-h,r-l,h?74:105)
 }
 c.restore()
}
function physics(p,k){
 const old=p.y
 p.y+=p.v;p.v=Math.max(-36,p.v-1.32)
 p.ground=false
 for(const [l,r,h] of platforms){
   if(p.x>=l&&p.x<=r&&old>=h&&p.y<=h&&p.v<=0){
     p.y=h;p.v=0;p.ground=true;p.jumps=2;break
   }
 }
 p.tail=p.tail||[]
 if(Math.abs(p.push)>12)p.tail.unshift({x:p.x,y:470-p.y,n:13})
 p.tail=p.tail.filter(b=>--b.n)
 if(p.inv>0)p.inv--
 if(!p.st&&!p.cd&&k.includes('j')&&!p.held&&p.jumps){
   if(p.ground&&p.y>0&&k.includes('b')){p.y-=4;p.v=-5;p.jumps=1}
   else{p.jumps=p.ground?1:0;p.v=29}
   p.ground=false
 }
 p.held=k.includes('j')
}
function stocks(){
 for(const [j,p] of P.entries()){
   if(p.x>=platforms[0][0]-285&&p.x<=platforms[0][1]+285&&p.y>=-205&&p.y<1120)continue
   bursts.push({x:Math.max(-360,Math.min(1640,p.x)),y:p.y< -205?813:Math.max(-140,635-p.y),angle:p.y< -205?0:p.x<0?1.57:-1.57,color:colors[p.i],life:34})
   p.weapon=null;p.swing=null;p.tail=[];p.lives--;shots=[];sound('ko');freeze=10
   msg='RING OUT';until=t+50
   Object.assign(p,{x:j?960:320,y:420,v:0,push:0,st:0,cd:0,guard:false,damage:0,inv:95,jumps:1,ground:false,walk:0})
 }
 if(P.some(p=>!p.lives)){
   over=true
   const [a,b]=P
   winner=a.lives===b.lives?'DRAW':names[a.lives>b.lives?a.i:b.i]+' WINS'
 }
}
function decks(){
 if(stage===8||stage===3){
   const ice=stage===3
   for(let j=0;j<66;j++){
     const v=(t*(1+j%4)*.85+j*177)%1300
     dot((j*139%2120)-420+20*Math.cos(t*.02+j),ice?v-500:825-v,2+j%3,ice?'#defaffbc':'#ff9e42e0',ice?3:6)
   }
 }
 const mist=c.createLinearGradient(0,240,0,850)
 mist.addColorStop(0,'#19143100');mist.addColorStop(1,'#0a1029e0')
 box(-900,220,3300,1100,mist)
 for(const [l,r,h] of platforms){
   const y=635-h,w=r-l,depth=h?53:85
   if(stage!==7){
     slab(stage,l,y,w,h?64:stage===4?113:96)
     continue
   }
   c.save();c.translate(l,y)
   const wood=c.createLinearGradient(0,0,0,depth)
   ;['#ffe09b','#dc8a44','#a94724','#71351f','#371824'].forEach((color,j)=>wood.addColorStop(j/4,color))
   box(-3,-3,w+6,depth+6,'#251526')
   box(0,0,w,depth,wood)
   c.save();c.beginPath();c.rect(0,0,w,depth);c.clip()
   for(let j=0;j<depth;j+=6){
     let pts=[]
     for(let x=0;x<w+10;x+=8)pts.push([x,j+2*Math.sin(x*.07+j)+3*Math.sin(x*.022+j)])
     stroke(pts,j%12?'#54201588':'#ffca6944',2)
   }
   for(let x=64;x<w;x+=133){
     dot(x,depth*.4,15,'#682623',6);dot(x,depth*.4,9,'#bc602d',3)
     stroke([[x+47,0],[x+40,11],[x+50,30],[x+42,depth]],'#411e20',4)
   }
   box(0,0,w,5,'#ffe8ac')
   c.restore()
   for(let x of [20,w-43]){
     box(x-4,0,30,depth,'#38202a')
     for(let j=0;j<depth;j+=8){
       stroke([[x,j+7],[x+21,j]],'#b97739',8);stroke([[x,j+5],[x+21,j-2]],'#ffe5a1',3)
     }
   }
   for(let x=5;x<w;x+=59){
     const len=22+Math.floor(48+44*Math.sin(x+13*h))
     const vine=j=>x+Math.sin(j*.055+x)*10+j*.12*Math.sin(t*.035+x)
     const pts=[]
     for(let j=0;j<=len;j+=5)pts.push([vine(j),depth-7+j])
     stroke(pts,'#233726',4)
     for(let j=0;j<len;j+=12){
       c.save();c.translate(vine(j),depth-7+j);c.scale(j%24?-1:1,1);c.rotate(.17*Math.sin(t*.05+j+x))
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(16,-10,26,14);c.quadraticCurveTo(7,19,0,0);c.fillStyle=j%36?'#3b8c3e':'#77ba42';c.fill()
       stroke([[0,0],[19,9]],'#bae469',2);c.restore()
     }
     if(x%3===2)for(let j=0;j<5;j++)dot(x+Math.cos(j*1.26)*7,depth+Math.sin(j*1.26)*7,6,'#ff5474')
   }
   c.restore()
 }
}
let loot,bursts=[]
const gear=['FANG BLADE','GOLD SCEPTER','ROOT STAFF','EMBER AXE','SILVER SABER','IRON WRENCH','BAMBOO BO','LOTUS FAN','BEAR HAMMER']
// Source rectangle and grip pivot for each hand-painted weapon.
const grips=[
 [15,118,495,136,98,192],[528,55,480,219,658,192],[1032,108,496,162,1167,195],
 [14,385,463,241,151,496],[520,450,498,118,587,505],[1033,412,495,189,1184,503],
 [15,810,491,165,264,836],[525,692,491,273,618,844],[1031,703,495,268,1167,840]
]
function weapon(i,x,y,angle,size=1){
 const [sx,sy,w,h,gx,gy]=grips[i]
 const scale=[.52,.55,.64,.55,.62,.51,.72,.48,.61][i]*size
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
 c.drawImage(img[25],sx,sy,w,h,sx-gx,sy-gy,w,h)
 c.restore()
}
function pickups(){
 if(!loot&&t%250===90){
   const id=Math.floor(t/250),[l,r,h]=platforms[[0,1,2,3][id%4]]
   loot={i:(P[id%2].i+Math.floor(id/2))%9,x:(l+r)/2,y:760,h}
 }
 if(!loot)return
 loot.y=Math.max(loot.h,loot.y-11)
 for(const p of P)if(!p.weapon&&Math.abs(p.x-loot.x)<96&&Math.abs(p.y-loot.y)<100){
   p.weapon={i:loot.i,uses:3};msg=gear[loot.i];until=t+55;sound('coin');loot=null;break
 }
}
function ringArt(){
 if(loot){
   const y=551-loot.y+9*Math.sin(t*.1)
   dot(loot.x,633-loot.h,74,'#20122b88',9)
   weapon(loot.i,loot.x-(loot.i===6?0:53),y,-.29,.86)
   label(gear[loot.i],loot.x,y-117,24,colors[loot.i])
 }
 for(let b of bursts){
   c.save();c.translate(b.x,b.y);c.rotate(b.angle)
   const r=1-b.life/34
   c.globalAlpha=1-r
   for(let j=-6;j<=6;j++){
     const x=j*18,top=-440+Math.abs(j)*50+r*160
     stroke([[0,100],[x*.6,-130],[x,top]],j%2?'#fff5b0':b.color,17-Math.abs(j)*2)
     dot(x*2,top-120*r,9,b.color)
   }
   for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,-90-j*66,30+r*165,15+r*29,0,0,7);c.strokeStyle='white';c.lineWidth=5;c.stroke()}
   c.restore()
 }
}
function start(a,b,s){loot=null;bursts=[];P=[a,b].map((i,j)=>({i,lives:3,damage:0,jumps:2,ground:true,x:320+640*j,y:0,v:0,d:1-2*j,h:100,trail:100,e:100,st:0,cd:0,bones:0,items:[0,1,2].map(k=>380+90*k+j*(520-180*k))}));freeze=0;stage=s;platforms=layouts[s];t=0;shots=[];fx=[];over=false;until=0}
function hit(p,q,d,smoke=false,heavy=false){
if(ring&&q.inv)return
let block=q.guard;freeze=block?2:heavy?6:3; q.trail=q.trail||q.h; if(!ring)q.h=Math.max(0,q.h-(block?(heavy?1:0):d));q.st=block?4:smoke?65:12;q.dizzy=smoke&&!block;q.cd=0;q.push=p.d*(block?3:heavy?15:5);q.e=Math.min(100,q.e+14)
if(ring&&!block){
 q.damage+=d*2
 q.push=Math.sign(q.x-p.x||p.d)*(heavy?29:14+d)* (1+q.damage/83)
 q.st=smoke?32:Math.min(27,8+Math.floor(q.damage/9))
 q.v=Math.min(29,7+q.damage*.1+(heavy?6:0));q.ground=false
}
fx.push({x:q.x-p.d*53,y:ring?396-q.y:Math.max(180,396-q.y),n:10,heavy:heavy&&!block,color:block?'#8cf':colors[p.i]});sound('hit')
}
function step(inputs){
if(over)return
const reveal=shots.find(z=>z.intro>0)
if(reveal){if(!--reveal.intro)sound('release',reveal.type);return}
if(freeze>0){freeze--;return}
t++
for(let j=0;j<2;j++){
let p=P[j],q=P[1-j],i=p.i,k=inputs[j]||'',dist=Math.abs(q.x-p.x)
p.trail=Math.max(p.h,(p.trail||100)-.65);if(!ring)p.d=j?-1:1;else if(!p.cd)p.d=Math.sign(q.x-p.x)||p.d;p.e=Math.min(100,p.e+.23);if(ring)physics(p,k);else{p.y=Math.max(0,p.y+p.v);p.v=p.y?p.v-1:0}
p.x+=p.push||0;p.push=(p.push||0)*.85
if(p.st>0){p.walk=0;p.st--;continue}
p.guard=k.includes('b')&&!p.cd&&(ring?p.ground:!p.y)
if(!p.cd&&!p.guard){
p.walk=+k.includes('r')-k.includes('l');p.x+=p.walk*(ring?10:5.6)
if(!ring&&k.includes('j')&&!p.y)p.v=21
let steal=i===1&&q.i===0&&p.bones===3
if(p.lock>0)p.lock--;if(!p.lock&&k.includes('s')&&(p.e>=60||steal)){
let type=steal?0:i
if(steal){q.lock=96;p.bones=0;shots=shots.filter(z=>z.type!==0)}else p.e-=60
p.walk=0;p.cd=38;p.a=3;msg=steal?'DOG STEAL!':moves[i];until=t+52;sound('special',type)
shots.push({p,q,spawn:p.x,intro:30,origin:q.x,x:type===1?q.x:p.x+p.d*70,y:type===1?635-q.y:490-p.y,height:p.y,echo:[],type,age:0,call:steal?30:0})
}else if(/[pk]/.test(k)){p.a=k.includes('k')?2:1;p.swing=null
if(ring&&p.weapon&&p.a===1){p.swing=p.weapon.i;if(!--p.weapon.uses)p.weapon=null}
p.cd=p.a===1?20:30;sound('swing')}
}
if(p.cd){
p.cd--;if(p.cd<8)p.x+=3*(+k.includes("r")-k.includes("l"))
if(p.a<3&&p.cd===(p.a===1?14:20)&&dist<(p.a===1?(p.swing!=null?397:245):295)&&Math.abs(p.y-q.y)<140)hit(p,q,p.a===1?(p.swing!=null?9:4):6,false,p.a===1&&p.swing!=null)
}
if(i===1&&q.i===0){p.items=p.items.filter(x=>{if(Math.abs(x-p.x)<40&&!p.y){p.bones++;sound('coin');return false}return true});if(!p.items.length&&!p.bones&&t%180===0)p.items=[350,630,930]}
}
let [a,b]=P;if(!ring){a.x=Math.max(115,Math.min(1010,a.x));b.x=Math.min(1165,Math.max(270,b.x))
if(b.x-a.x<226){
  if(a.walk>0)a.walk=0;if(b.walk<0)b.walk=0
  const mid=Math.max(233,Math.min(1047,(a.x+b.x)/2))
  a.x=mid-113;b.x=mid+113
}
}else if(Math.abs(b.x-a.x)<155&&Math.abs(a.y-b.y)<145){
 const dir=Math.sign(b.x-a.x)||1,mid=(a.x+b.x)/2
 a.x=mid-dir*78;b.x=mid+dir*78
}
shots=shots.filter(advance)
fx=fx.filter(f=>--f.n)
if(ring){bursts=bursts.filter(b=>--b.life);pickups();stocks()}else if(!a.h||!b.h||t>=5940){over=true;winner=a.h===b.h?'DRAW':names[a.h>b.h?a.i:b.i]+' WINS';sound('ko')}
}
// A moving companion and a drifting cloud keep travelling after release.
// Close attacks follow their fighter until the contact frame.
const specials=[
 {wind:0,power:12}, {wind:17,power:11}, {wind:0,power:7},
 {wind:15,power:10,reach:260,speed:24}, {wind:12,power:10,reach:275,speed:39},
 {wind:23,power:13,reach:285,speed:17}, {wind:18,power:13,reach:325,speed:12},
 {wind:22,power:11,reach:520}, {wind:20,power:15,reach:430}
]
// Draw the guardian in layers so jaws, wings, roots and claws can move separately.
const spirits=['FROST WOLF','GOLDEN LION','HAZE TREANT','SCARLET FOX','SILVER FALCON','IRON BULL','SKY CRANE','LOTUS SERPENT','GREAT BEAR']
function guardian(z){
 const i=z.type,p=z.p,d=p.d,n=30-z.intro+z.age
 const rise=Math.min(1,n/17),strike=Math.min(1,Math.max(0,(n-19)/13))
 const fade=Math.max(0,1-z.age/22)
 const [dark,mid,light]=[
 ['#142948','#659bbd','#c5faff'],['#56200c','#de7009','#fff187'],['#102c26','#488331','#c0ff54'],
 ['#520d26','#e03519','#ffac58'],['#142138','#748fac','#e0ffff'],['#0a1737','#23569b','#72e8ff'],
 ['#442334','#d27650','#fff6dd'],['#39134f','#963db8','#ffafff'],['#491712','#d46608','#ffce37']][i]
 const ink='#100f21',white='#fffbd4'
 function poly(col,...a){
   c.beginPath();for(let k=0;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);c.closePath();c.fillStyle=col;c.fill()
 }
 function mirror(fn){for(let s of [-1,1]){c.save();c.scale(s,1);fn();c.restore()}}
 c.save()
 c.globalAlpha=fade*rise*.96
 c.translate(ring?z.spawn+95*d:Math.max(224,Math.min(1056,z.spawn+95*d)),365-(ring?p.y:0)+115*(1-rise)-12*Math.sin(n*.14))
 c.scale(d*(.65+.35*rise),.65+.35*rise)
 c.lineJoin='round'
 const gape=24*strike
 // A broken halo frames the silhouette.
 for(let r of [192,205]){
   for(let j=0;j<12;j++){
     let a=j*Math.PI/6+n*.012
     c.beginPath();c.arc(0,0,r,a,a+.45);c.lineWidth=r===192?9:3;c.strokeStyle=light;c.stroke()
   }
 }
 if(i===2)for(let j=0;j<26;j++){
   const a=j*2.4+n*.026,r=160+46*Math.sin(j*4+n*.09)
   dot(Math.cos(a)*r,Math.sin(a)*r,36+j%5*5,j%2?'#86ed5780':'#236d45bb')
 }
 if(i===4||i===6){
   mirror(()=>{
     c.save();c.rotate(-.52+.54*strike)
     for(let k=0;k<10;k++){
       c.rotate(.135)
       let l=350-13*k
       poly(dark,0,0,l,-83,l-48,-6,55,68)
       poly(light,0,0,l,-83,l-81,-29,55,28)
       poly(mid,0,0,l-60,-59,64,42)
     }
     c.restore()
   })
   if(i===6){
     stroke([[-20,217],[84,110],[-33,16],[14,-97]],dark,68)
     stroke([[-20,217],[84,110],[-33,16],[14,-97]],light,46)
     dot(29,-101,53,light,39);dot(22,-129,29,'#ff342b',16)
     poly(ink,-16,-97,86,-106,27,-75);dot(44,-97,6,white)
     poly(mid,71,-105,263+45*strike,-73,67,-78);poly(white,71,-105,263+45*strike,-73,70,-95)
   }else{
     poly(dark,-116,-96,8,-162,146,-89,98,67,0,178,-130,40)
     mirror(()=>{poly(light,0,-133,151,-110,75,-50,0,-20);poly(mid,10,-8,119,-55,68,80,0,140);poly(ink,10,-14,102,-60,40,8);dot(45,-20,10,white)})
     poly('#ffb32b',-45,27,0,-14,51,30,0,139);poly(white,-36,25,0,-10,0,109)
   }
 }else if(i===2){
   mirror(()=>{
     for(let k=0;k<6;k++){
       c.save();c.rotate(k*.33-.6)
       let l=208+24*Math.cos(5*k+n*.08)
       stroke([[56,35],[137,-58],[l,-89],[l+37,-175]],dark,32)
       stroke([[56,35],[137,-58],[l,-89],[l+37,-175]],mid,13)
       poly(light,l,-89,l-12,-157,l+12,-104,l+68,-114)
       for(let j=0;j<4;j++)dot(l+36*Math.cos(j*4),-162+26*Math.sin(j*4),33,j%2?'#28613c':'#669f2e',24)
       c.restore()
     }
     for(let k=0;k<5;k++)stroke([[28,71],[60+k*12,160],[120+k*18,154+k*12],[210+k*22,235]],mid,22-k*3)
   })
   poly('#39251e',-143,-122,-88,-87,-58,-177,-9,-112,74,-182,91,-89,149,-130,110,112,28,187,-80,133)
   mirror(()=>{
     poly('#945029',12,-51,72,-158,64,-72,138,-115,98,33,45,116,66,3)
     poly('#d29b4a',75,-72,127,-102,62,-23,89,-84)
     poly(ink,6,5,117,-59,83,17,38,30)
     poly(light,21,5,97,-36,62,12)
     poly(mid,8,113,118,51,76,172,55,134,9,205)
   })
   poly(ink,-86,40,-26,67,0,46,35,69,87,40,42,111+gape,0,91+gape,-45,124)
   poly(light,-62,66,-23,81,2,62,35,86,64,67,31,101,0,80,-34,103)
 }else{
   mirror(()=>{
     if(i===8){dot(110,-104,55,light);dot(110,-104,44,dark);dot(110,-104,25,mid)}
     if(i===1)for(let j=0;j<9;j++){
       c.save();c.rotate(j*.36);poly(j%2?mid:light,0,-83,46,-213,95,-128,83,0);c.restore()
     }
     if(i===0||i===3){
       poly(light,13,-90,161,-197,122,-3);poly(dark,40,-72,145,-171,99,0)
       if(i===3)for(let j=0;j<4;j++){c.save();c.rotate(.35*j+.12*Math.sin(n*.17));poly(mid,0,70,182,-45,254,-163,277,21,116,147);poly(white,254,-163,277,21,240,-6,188,-39);c.restore()}
     }
     if(i===5)poly(light,88,-65,212,-98,277,-189,254,-41,140,26)
     if(i===7){
       for(let j=0;j<6;j++){c.save();c.rotate(j*.47);poly(light,0,16,54,-125,155,-181,145,-48);poly(mid,0,16,143,-162,127,-46);c.restore()}
     }
     poly(dark,-2,-139,88,-119,138,-58,155,26,117,5,142,87,79,123,0,147)
     poly(mid,0,-129,84,-107,129,-54,95,-67,132,-5,40,-24,0,15)
     poly(light,10,-35,94,-74,126,-57,80,-55,24,-8)
     poly(ink,10,-10,114,-45,74,16,28,26)
     poly(white,27,-7,91,-29,60,5,39,6)
     poly(mid,78,35,128,15,93,88,74,75)
     if(i===5)poly(light,2,-120,32,-113,7,-20)
   })
   if(i===1)poly(light,-83,-186,-29,-152,0,-207,38,-149,80,-189,62,-109,-60,-109)
   const w=i===3?49:i===7?58:79
   dot(0,88+gape,w+12,dark,69);dot(0,84+gape,w,ink,61);dot(0,114+gape,w*.63,'#e94d51',22)
   mirror(()=>{
     dot(w*.42,40,w*.7,i===5?mid:light,34)
     poly(white,w*.5,65,w*.9,56,w*.61,112+gape*.6)
     poly(white,w*.42,131+gape,w*.7,120+gape,w*.68,98+gape)
   })
   poly(ink,-43,20,-26,6,26,6,43,20,0,53);dot(-8,16,16,'#807285',4)
   if(i===5){c.beginPath();c.arc(0,54,32,0,7);c.strokeStyle='#ffc44c';c.lineWidth=10;c.stroke()}
   if(i===7){stroke([[0,135],[25,169],[58,199]],'#ff427e',8);stroke([[25,169],[24,213]],'#ff427e',6)}
 }
 if([0,1,2,3,8].includes(i))mirror(()=>{
   c.save();c.translate(229-44*strike,20+118*strike);c.rotate(.52-.88*strike)
   dot(0,0,61,dark,48)
   for(let j=-1;j<=1;j++){
     let x=j*35,y=-14*Math.abs(j)
     dot(x,y,21,mid,33)
     poly(i===2?light:white,x-15,y+12,x+14,y+10,x+12,y+58,x-17,y+99,x-6,y+49)
   }
   c.restore()
 })
 c.restore()
}

function advance(z){
 const {p,q,type:i}=z,m=specials[i],d=p.d
 if(z.call){
   z.x=p.x+(z.origin-p.x)*z.call/30;z.y=564
   if(!--z.call)z.y=550
   return true
 }
 const n=++z.age
 if(i===0||i===2){
   if(n<7){z.y=(i?415:550)-z.height;return true}
   z.x+=d*(i?8:15)
   z.y=i?415-z.height+18*Math.sin(n*.12):550-60*Math.abs(Math.sin(n*.16))
   if(Math.abs(z.x-q.x)<(i?100:85)&&Math.abs(z.y-485+q.y)<148){
     hit(p,q,m.power,i===2,true);return false
   }
   return ring?z.x>-650&&z.x<1930:z.x>0&&z.x<1280
 }
 if(n<=m.wind&&(p.st||p.a!==3||!p.cd))return false
 if(n<=m.wind){
   if(m.speed&&n>4&&Math.abs(q.x-p.x)>226){
     z.echo.unshift({...p});z.echo.length=Math.min(5,z.echo.length)
     p.x+=d*Math.max(0,Math.min(m.speed,Math.abs(q.x-p.x)-226))
   }
   if(i!==1){z.x=p.x;z.y=635-p.y}
   if(n===m.wind){
     const range=i===1?Math.abs(q.x-z.x)<112:Math.abs(q.x-p.x)<=m.reach
     const vertical=i===1?Math.abs(635-z.y-q.y)<100:i===8?Math.abs(p.y-q.y)<100:Math.abs(p.y-q.y)<(i===6?225:155)
     if(range&&vertical){
       hit(p,q,m.power,false,true)
       if(!q.guard&&[1,6,8].includes(i))q.v=i===6?16:10
     }
   }
 }
 return n<m.wind+12
}
function stroke(points,col,width){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function effect(z){
 const {p,type:i,age:n}=z,d=p.d,m=specials[i],u=n/m.wind,col=colors[i]
 c.save()
 if(z.echo)z.echo.forEach((e,k)=>{
   if(k%2)return
   c.save();c.globalAlpha=.38-k*.065;c.translate(e.x,635-e.y);c.scale(d,1);pose(e);c.restore()
 })
 c.translate(z.x,z.y);c.scale(d,1)
 c.globalAlpha=Math.max(0,1-Math.max(0,n-m.wind)/12)
 if(i===0){
   if(z.call){c.scale(-1,1);biscuit((z.x-p.x)*d,-10)}
   else for(let k=0;k<5;k++)stroke([[-160-k*12,k*12],[-40,k*12]],'#fff0b9',4)
   c.drawImage(img[12],860,170,910,495,-124,-73,235,128)
 }else if(i===2){
   for(let k=0;k<24;k++){
     let a=k*2.4+n*.05,r=Math.min(1,n/16)*(20+k*3)
     dot(Math.cos(a)*r,Math.sin(a)*r-12*Math.sin(n*.2+k),22+k%4*5,['#25784699','#83d755aa','#ccff87aa'][k%3])
   }
 }else if(i===1){
   // Telegraph the locked position before the gold spikes erupt.
   dot(0,-4,112,'#ffc32f99',11)
   for(let k=-2;k<=2;k++){
     let h=(290-65*Math.abs(k))*Math.max(.05,Math.min(1,(n-12)/5))
     c.save();c.translate(k*40,0);c.rotate(k*.14)
     c.beginPath();c.moveTo(-24,0);c.lineTo(0,-h);c.lineTo(24,0);c.fillStyle='#ec8706';c.fill()
     stroke([[-23,0],[0,-h],[5,-10]],'#ffed86',8);c.restore()
   }
 }else if(i===7){
   for(let k=-5;k<=5;k++){
     c.save();c.translate(0,-50);c.rotate(k*.29)
     const r=Math.min(1,u)*(k%2?400:525)
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-100,-r*.6,0,-r);c.quadraticCurveTo(100,-r*.6,0,0)
     c.fillStyle='#b64ce84d';c.fill();c.strokeStyle='#ffbcf8';c.lineWidth=5;c.stroke();c.restore()
   }
 }else if(i===8){
   const r=430*Math.min(1,u)
   dot(0,-5,r,'#ff920955',22)
   for(let k=-1;k<=1;k++){
     const x=r+k*44
     stroke([[x-150,0],[x-45,-30],[x-95,-45],[x,-85],[x+35,-210+k*22]],'#ff970b',16)
     stroke([[x-95,-45],[x,-85],[x+35,-210+k*22]],'#fff5bd',6)
   }
 }else if(i===6){
   for(let k=0;k<3;k++){
     c.beginPath();c.arc(32,-98,238+k*13,-Math.min(u,1)*2.4,.02)
     c.strokeStyle=k===1?'#fff3d5':col;c.lineWidth=k===1?10:5;c.stroke()
   }
 }else if(i===5){
   for(let k=0;k<2;k++){
     c.save();c.translate(145+k*42,-135);c.scale(.4,1);c.rotate(n*.3)
     for(let j=0;j<8;j++){c.rotate(Math.PI/4);stroke([[0,115],[20,165],[55,130]],j%2?col:'#efffff',10)}
     c.restore()
   }
 }else if(i===4){
   for(let k=-1;k<=1;k++){
     const y=-210+k*48
     stroke([[-220,y],[5,y+8],[90,y-22],[68,y+16],[270,y-10]],'#56cfff',13)
     stroke([[-220,y],[5,y+8],[90,y-22],[68,y+16],[270,y-10]],'#fff',5)
   }
 }else{
   for(let k=0;k<7;k++){
     const y=-290+k*38
     stroke([[-260+53*Math.sin(n+k),y+45],[95,y],[215,y+12]],k%2?'#ffb324':col,8)
   }
 }
 c.restore()
}

function fighter(p){
let {i,x,y,d,cd,st}=p
const shadow=(i===8?117:94)-y*.12
if(ring)for(const b of p.tail||[])dot(b.x,b.y,b.n*3,'#fff1d6a8')
if(!ring||p.ground)dot(x,ring?635-y:635,shadow,'#18143399',13)
if(!ring||p.ground)dot(x,ring?635-y:635,shadow*.77,'#1b1534bd',8)
c.save();c.translate(Math.round(x),635-y);c.scale(d,1)
if(ring)c.scale(1.08,1.08)
if(!p.h){c.translate(135,0);c.rotate(-1.48)}
else if(st&&p.dizzy)c.rotate(.065*Math.sin(t*.22))
else if(!p.walk&&!cd&&!st&&!p.guard&&!y)c.scale(1,1+.012*Math.sin(t*.14+i))
if(ring&&p.inv&&t%8<4)c.globalAlpha=.45
pose(p)
if(ring&&!st){
 if(cd&&p.a===1&&p.swing!=null){
   const angle=Math.max(-1.65,Math.min(.92,(14-cd)*.26))
   weapon(p.swing,cd<=14&&cd>=8?192:96,-215,angle,1.05)
   if(cd<=15&&cd>=10){c.beginPath();c.arc(118,-203,203,angle-1.5,angle);c.strokeStyle=colors[p.swing];c.lineWidth=8;c.stroke()}
 }else if(p.weapon&&!cd){
   const [x,y]=[[68,-207],[67,-274],[65,-285],[46,-230],[33,-290],[34,-273],[54,-249],[51,-257],[68,-309]][i]
   weapon(p.weapon.i,x,y,-.55+.045*Math.sin(t*.1),.95)
   c.save();c.beginPath();c.arc(x,y,18,0,Math.PI*2);c.clip();pose(p);c.restore()
 }
}
c.restore()
if(ring&&p.inv)dot(x,480-y,136,"#dcffff44",185)
if(ring)label(p===P[0]?'P1':'P2',x,635-y-[359,384,401,356,419,393,380,371,436][i],30,p===P[0]?'#61efff':'#ff9279')
if(st&&p.dizzy)for(let j=0;j<3;j++){
 const angle=t*.15+j*2.094
 label('★',x+55*Math.cos(angle),246-y+13*Math.sin(angle),25,'#ffe45e')
}
}
function draw(){
c.save()
const cast=shots.find(z=>z.intro||z.age<22&&!z.call)
if(cast&&!ring){
 const zoom=.115*Math.min(1,(30-cast.intro)/12)*Math.max(0,1-cast.age/18)
 const focus=cast.spawn+cast.p.d*110
 c.translate(-focus*zoom,-360*zoom);c.scale(1+zoom,1+zoom)
}
const shake=fx.find(f=>f.heavy&&f.n>=6)
if(shake)c.translate((shake.n%2?1:-1)*(shake.n-5),-2)
const shift=Math.max(-160,Math.min(160,(P[0].x+P[1].x-1280)*.12))
if(stage>=7)c.drawImage(stageImage(stage),-18-shift*.08,-10,1316,740)
else c.drawImage(img[14+stage],-260-shift,-12,1820,740)
box(0,0,1280,720,'#19163443')
const shade=c.createLinearGradient(0,0,0,720)
shade.addColorStop(0,'#090a20bd');shade.addColorStop(.23,'#16132a0a');shade.addColorStop(.74,'#281c3200');shade.addColorStop(1,'#1709217a')
box(0,0,1280,720,shade)
if(stage>=9){
 for(let j=0;j<75;j++){
   const f=Math.sin(t*.055+j*7)
   if(f>0)dot((j*143)%1280+9*f,430+(j*47)%280,11*f,stage===9?'#cdffffad':'#ffdc8e99',1.5)
 }
 if(!ring)slab(stage,-5,635,1290,100)
}
if(ring){
 const high=Math.max(0,Math.max(...P.map(p=>p.y))-310)
 const spread=Math.max(...P.map(p=>Math.abs(p.x-640)))
 const zoom=Math.min(.625,478/(745+high),610/(spread+115),1190/(platforms[0][1]-platforms[0][0]))
 c.translate(640-640*zoom,593-635*zoom);c.scale(zoom,zoom);decks()
}
for(let p of P)if(p.i===1&&P.some(q=>!q.i))for(let x of p.items){let y=591+6*Math.sin(t/10+x);biscuit(x,y)}
if(cast){
 c.save();c.globalAlpha=Math.min(1,(30-cast.intro)/9)*(1-cast.age/22)
 box(-900,-900,3300,2100,'#07051cc9');c.restore()
 guardian(cast)
}
if(ring)ringArt()
P.forEach(fighter)
shots.forEach(z=>{if(!z.intro)effect(z)})
for(const f of fx){
 c.save();c.translate(f.x,f.y);c.globalAlpha=f.n/10
 if(f.heavy){
   c.beginPath();c.arc(0,0,38+(10-f.n)*12,0,7);c.lineWidth=f.n;c.strokeStyle=f.color;c.stroke()
   c.scale(1.5,1.5)
 }
 for(let k=0;k<9;k++){
  c.rotate(2*Math.PI/9);c.fillStyle=k%2?'#fff6bb':f.color
  c.beginPath();c.moveTo(0,-10);c.lineTo((k%2?38:60)+(10-f.n)*3,0);c.lineTo(0,10);c.fill()
 }
 dot(0,0,14,'white');c.restore()
}
c.restore()
hud()
if(cast&&cast.intro){
 box(0,657,1280,63,'#100f21')
 lettering(spirits[cast.type],640,702,36,colors[cast.type],'center')
}
if(over){box(0,254,1280,150,'#08091dda');label(winner,640,366,96,'#ffcf37')}
}

// Head anchors in the nine hand-indexed poses, in sheet pixels
const heads=[
[205,73,629,93,954,72,211,64,485,50,782,135,1080,80,1321,50,1558,71],
[197,466,609,484,959,465,194,350,461,335,769,416,1076,360,1312,333,1546,357],
[200,885,612,901,951,885,200,640,456,632,763,711,1076,650,1312,632,1545,645],
[213,59,620,77,949,58,231,40,505,32,791,97,1090,59,1342,35,1545,50],
[181,473,601,487,934,471,233,333,491,329,785,391,1086,351,1337,329,1544,347],
[191,888,599,899,930,886,232,630,488,623,784,684,1083,637,1333,624,1540,643],
[189,63,603,82,945,60,197,49,478,32,772,128,1072,57,1316,35,1564,51],
[188,477,599,485,944,475,191,343,472,330,767,412,1073,355,1311,330,1555,351],
[185,889,595,897,949,886,194,635,473,620,768,704,1070,645,1312,620,1551,645]]
const fitted=new Map()
function pose(p,assets=img){
let {i,st,cd}=p,k=p.a===2,phase=k?7:6
let a=st&&!p.guard?8:p.guard?5:cd?(cd>(k?20:14)||cd<(k?11:8)?phase:k?2:1):(ring?!p.ground:p.y)?7:p.walk?[0,3,0,4][Math.floor(t/7)%4]:0
if(!st&&cd&&p.a===3){
 const n=38-cd,wind=specials[i].wind||10
 a=n<5?5:n<wind-3?(i===6?7:6):n<wind+8?(i===6?2:1):0
}
let alt=a>2,r=i%3,h=[310,334,346,306,374,342,331,322,381][i],w=h*(i===4?.86:i===8?1.08:1)
let sx=[0,398,820,0,365,586,883,1180,1460][a],sw=[395,414,414,362,210,285,293,274,314][a],sy=alt?[0,298,595][r]:418*r,sh=alt?[296,294,289][r]:418
let X=heads[i][2*a]-sx,Y=heads[i][2*a+1]-sy
if(i===8){X+=[-1,0,0,18,0,0,0,0,-10][a];Y+=[0,0,0,5,1,2,0,2,-15][a]}

if(i===1)X+=4; if([4,5,7].includes(i))Y+=3
let size=alt?283:385,anchor=alt?[0,0,0,179,98,155,155,136,154][a]:[180,154,134][a]
let base=alt?sh-3:[389,400,409,405,405,407,403,400,405][i]
c.save();c.scale(w/size,h/size);c.translate(-anchor,-base)
const sheet=assets[(alt?21:9)+Math.floor(i/3)]
if(i===4||i===6){
 // Keep the jaw and face intact, shorten only the collar band.
 const id=i*10+a
 if(!fitted.has(id)){
   const tile=c.canvas.ownerDocument?document.createElement('canvas'):new c.canvas.constructor(sw,sh)
   tile.width=sw;tile.height=sh
   const g=tile.getContext('2d'),cut=Y+(alt?17:25),band=alt?20:29
   for(let u=0;u<sw;u++){
     const span=Math.abs(u-X)/(alt?32:44)
     const drop=Math.round((i===4?15:10)*(alt?.7:1)*Math.max(0,Math.min(1,2-span)))
     g.drawImage(sheet,sx+u,sy,1,cut,u,drop,1,cut)
     g.drawImage(sheet,sx+u,sy+cut,1,band,u,cut+drop,1,band-drop)
   }
   g.drawImage(sheet,sx,sy+cut+band,sw,sh-cut-band,0,cut+band,sw,sh-cut-band)
   fitted.set(id,tile)
 }
 c.drawImage(fitted.get(id),0,0)
}else c.drawImage(sheet,sx,sy,sw,sh,0,0,sw,sh)
if(i===2&&p.a===3&&cd){box(X+12,Y+16,58,7,'#572719');dot(X+71,Y+14,14,'#9d4e22');box(X+57,Y,28,6,'#ff9')}
c.restore()
}
function biscuit(x,y){
c.save();c.translate(x,y);c.rotate(-.34);dot(0,19,24,'#25122177',5)
for(let [r,col] of [[12,'#3b1a13'],[9,'#bc6025'],[7,'#ffcf73']]){
box(-17,-r,34,2*r,col)
for(let a of [-17,17])for(let b of [-7,7])dot(a,b,r,col)}
for(let a of [-9,0,9])dot(a,0,2,'#8a4825');c.restore()}

function hud(){
 const gold='#ffcf45',ink='#130f2c'
 c.save()
 const type=lettering
 for(const [j,p] of P.entries()){
 const x=j?1232:48,d=j?-1:1,align=j?'right':'left',team=j?'#ff6c56':'#49ecff'
 type(names[p.i],x,43,32,'white',align)
 if(ring){
   box(x-8*d,47,280*d,38,ink)
   label(p.damage+'%',x,78,38,p.damage>=95?'#ff6040':gold,align)
   for(let k=0;k<3;k++)dot(x+d*(150+k*35),66,12,k<p.lives?team:'#484159')
 }else{
 box(x,52,505*d,30,ink);box(x+4*d,56,497*d,22,'#952c43')
 box(x+4*d,56,p.trail*4.97*d,22,'#fff3de')
 box(x+4*d,56,p.h*4.97*d,22,p.h<25?'#ff6c35':gold)
 box(x+4*d,56,p.h*4.97*d,5,'#fff19c')
 }
 for(let k=0;k<10;k++){
 box(x+d*k*29,89,d*27,12,ink)
 box(x+d*(k*29+2),91,d*23,8,p.e>=(k+1)*10?team:'#524969')}
 if(ring&&p.weapon)type(gear[p.weapon.i]+' '+p.weapon.uses,x,130,21,colors[p.weapon.i],align)
 if(p.i===1&&P[1-j].i===0)type('TREATS '+p.bones+'/3',x+490*d,41,21,gold,j?'left':'right')
 }
 box(579,17,122,82,ink);box(579,95,122,4,gold)
 if(ring)type("RING",640,70,29,gold,"center");else type(String(Math.ceil((5940-t)/60)).padStart(2,'0'),640,79,60,'white','center')
 if(t<until){box(472,114,336,36,ink);type(msg,640,141,25,gold,'center')}
 c.restore()
}

// Five-bit scanlines keep the scoreboard legible at arcade resolution.
const glyphs=Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/! '.split('').map((ch,i)=>[ch,
['ehhvhhh','uhhuhhu','fgggggf','uhhhhhu','vgguggv','vgguggg','fggnhhf','hhhvhhh','e44444e','72222ic','hikokih','ggggggv','hrllhhh','hplljjh','ehhhhhe','uhhuggg','ehhhlid','uhhukih','fgge11u','v444444','hhhhhhe','hhhhha4','hhhllla','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11e11u','26aiv22','vggu11u','egguhhe','v124888','ehhehhe','ehhf11e','112488g','4444404','0000000'][i].replaceAll(' ','')]))
function lettering(str,x,y,size,color,align){
 const unit=Math.round(size/8*2)/2,width=(str.length*6-1)*unit
 x=Math.round(x-(align==='center'?width/2:align==='right'?width:0))
 for(const off of [unit,0])for(let k=0;k<str.length;k++){
 const rows=glyphs[str[k]]||glyphs[' ']
 for(let j=0;j<7;j++)for(let bit=0;bit<5;bit++)
 if(parseInt(rows[j],32)&(16>>bit))box(x+(6*k+bit)*unit+off,y+(j-7)*unit+off,unit+.4,unit+.4,off?'#100d23':color)
 }
}
function arcade(){
 c.save()
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 draw()
 c.restore()
}
