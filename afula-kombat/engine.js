const names=['RON','DEKEL','SHNITZ','TOMER','SEFI','AGRO','ADDIR','LAHAV','AVI'],moves=['ASI furry','LION STRIKE','PIPE HAZE','RED SHIFT','SHELL ROLL','OVERDRIVE','IRON FEATHERS','VIPER BLOOM','BEAR CLAW'],colors=['#ffe985','#ffba20','#84ff66','#ff413a','#cdfaff','#3dabff','#ff8350','#eaa1ff','#ffa813'],files=['03-Ron-and-dog','05','shnitz-medic','02','04','07','08','09','13-Bear'].map(n=>'roster/'+n+'.webp').concat(['art0.webp','art1.webp','art2.webp','duo.webp','Afula-Kombat.webp'],['01-Yad-LaBanim','02-Arlozorov','03-Station-Park','04-Water-Tower','05-HaEmek-Park','06-Stadium','07-Beit-Shalom'].map(x=>'stages/'+x+'.webp'))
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
   missiles=missiles.filter(m=>m.owner!==p);p.weapon=null;p.swing=null;p.tail=[];p.lives--;shots=[];sound('ko');freeze=10
   msg='RING OUT';until=t+50
   Object.assign(p,{x:j?960:320,y:420,v:0,push:0,st:0,cd:0,low:false,sweep:null,wake:0,guard:false,damage:0,inv:95,jumps:1,ground:false,walk:0})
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
const weaponScale=[.52,.55,.64,.55,.62,.51,.72,.48,.61]
function weapon(i,x,y,angle,size=1){
 const [sx,sy,w,h,gx,gy]=grips[i]
 const scale=weaponScale[i]*size
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
 c.drawImage(img[25],sx,sy,w,h,sx-gx,sy-gy,w,h)
 c.restore()
}
// Lead knuckles in sprite space, measured from the planted foot.
// Idle, extended arm, left stride, right stride, crouch, jump.
const hands=[
 [[64,-216],[168,-210],[74,-210],[62,-216],[84,-144],[54,-214]],
 [[66,-272],[184,-264],[70,-248],[52,-264],[74,-184],[60,-264]],
 [[68,-242],[182,-248],[68,-188],[70,-180],[48,-278],[54,-196]],
 [[46,-230],[160,-228],[94,-228],[76,-228],[90,-192],[84,-242]],
 [[34,-286],[166,-294],[104,-278],[68,-294],[68,-236],[68,-296]],
 [[32,-274],[172,-272],[108,-250],[80,-272],[86,-212],[80,-272]],
 [[56,-246],[180,-240],[80,-240],[50,-256],[76,-168],[60,-248]],
 [[52,-254],[168,-244],[68,-238],[46,-264],[66,-196],[62,-260]],
 [[68,-310],[220,-300],[116,-286],[48,-310],[80,-222],[72,-290]]
]
function carry(p){
 const airborne=!p.ground,age=t-p.weapon.at
 const crouch=p.guard||(!airborne&&p.weapon.floor&&age<10)
 const frame=crouch?4:airborne?5:p.walk?[0,2,0,3][Math.floor(t/7)%4]:0
 const [x,y]=hands[p.i][frame]
 const lift=age<14?ease((age-5)/9):1
 const lean=crouch&&age<10 ? .29*Math.sin(Math.PI*age/10):0
 return {x,y,crouch,lean,angle:-.24+((crouch?-.53:airborne?-.99:-.83)+.24)*lift+.06*Math.sin(t*.15+p.i)}
}
// New hand-drawn attack strips. The melee weapons and both gripping hands
// are part of each drawing. The fan detaches only during its flight.
const techniques=[
 {name:'Fang Cross',active:[12,21],launch:[1,.85],duration:34},
 {name:'Lion Fangs',active:[15,24],duration:40},
 {name:'Tree Bombs',active:[15,24],duration:42},
 {name:'Ember Cleave',active:[19,25],launch:[1.08,.68],duration:41},
 {name:'Silver Pierce',active:[11,18],launch:[1.18,.73],duration:30},
 {name:'Hook and Haul',active:[15,24],launch:[.65,1.19],duration:38},
 {name:'Twin Ends',active:[12,26],launch:[.93,1.05],duration:36},
 {name:'Lotus Return',active:[13,61],duration:68},
 {name:'Bear Quake',active:[23,29],launch:[.83,1.36],duration:46}
]
const sizes=[310,334,346,306,374,342,331,322,381]
function weaponStrip(i,w){
 if(w===7)return ['throw'+i,0]
 if(i===w)return ['sw'+w,0]
 const j=(i-w+8)%9
 return ['comb'+w+Math.floor(j/4),j%4*4]
}
function strikeFrame(i,w,n){
 const [id,offset]=weaponStrip(i,w),native=i===w
 const {active:[start,end],duration}=techniques[w]
 if(w===7)return n<4?0:n<9?1:n<13?2:n<18?3:n<25?4:n<54?0:n<63?5:0
 if(n<4||n>=duration-4)return 0
 if(w===1&&n>=15&&n<24)return 2
 if(!native){
   if(n<start)return 1; if(w===2&&n<=25)return 2
   if(w===6)return n<18?2:3
   return n<start+(end-start)*.65?2:3
 }
 const beats=[
 [5,12,16,21,27],[6,14,24,28,32],[5,10,15,20,29],
 [5,11,19,24,32],[4,8,11,14,22],[5,12,19,25,30],
 [4,12,17,21,29],[],[5,12,23,27,35]
 ][w]
 return beats.filter(k=>n>=k).length
}
function attackCell(i,w,n){
 const [id,offset]=weaponStrip(i,w),sheet=atlas[id]
 const frame=strikeFrame(i,w,n),rect=sheet.cells[offset+frame]
 const [sx,sy,W,H]=rect
 const scale=sizes[i]/sheet.cells[offset][3]
 const [a,b]=techniques[w].active
 const lean=ease((n-a+7)/9)*(1-ease((n-b)/9))
 const reach=w===7?(frame===3||frame===5):frame>=2&&frame<=4
 const anchor=reach?(w===7?.39:.35):.5
 const x=-W*scale*anchor+lean*(w===4?68:38)
 return {id,frame,sx,sy,W,H,scale,x,edge:x+W*scale}
}
function weaponContact(p,q){
 const n=p.duration-p.cd,w=p.swing,[first,last]=techniques[w].active
 if(n<first||n>last)return
 const cell=attackCell(p.i,w,n)
 const gap=(q.x-p.x)*p.d/1.08
 const height=[160,105+18*(n-first),0,210-21*(n-first),194,96+14*(n-first),n<18?188:142,0,175-22*(n-first)][w]
 const above=height+(p.y-q.y)/1.08
 if(gap<0||gap>cell.edge+64||above<0||above>(q.guard?245:330))return
 return {x:p.x+p.d*Math.min(gap,cell.edge)*1.08,y:635-p.y-height*1.08}
}
function armed(p){
 const swing=p.cd>0,w=swing?p.swing:p.weapon.i,n=swing?p.duration-p.cd:0
 const a=attackCell(p.i,w,n)
 if(!swing&&(p.walk||!p.ground||p.guard||t-p.weapon.at<7)){
   const grip=carry(p),age=t-p.weapon.at
   if(age<7){
     const u=ease(age/7),x=(p.weapon.x-p.x)*p.d/1.08,y=(p.weapon.y-635+p.y)/1.08
     weapon(w,x+(grip.x-x)*u,y+(grip.y-y)*u-18*Math.sin(u*Math.PI),grip.angle,.8+.2*u)
   }else if(w!==7||!missiles.some(m=>m.owner===p&&m.w===7))weapon(w,grip.x,grip.y,grip.angle)
   pose({...p,guard:!!grip.crouch});return
 }
 const {frame,sx,sy,W,H,x,scale}=a
 if(w===7){
   const grip=fanGrip(p.i,frame)
   if(n<13||n>=61){
     const angle=frame===1?-2.52:frame===2?-1.5:frame===5?-.25:-.8
     weapon(7,x+grip[0]*W*scale,(grip[1]-1)*H*scale,angle,.91)
   }
 }
 c.drawImage(img[atlas[a.id].index],sx,sy,W,H,x,-H*scale,W*scale,H*scale)
 if(w===8&&n>=27&&n<39&&p.ground){
   const u=(n-27)/12
   c.save();c.translate(a.edge-43,0);c.globalAlpha=1-u
   for(let j=-6;j<=6;j++){
     const dx=j*(12+30*u),y=-Math.abs(Math.sin(j*7))*82*Math.sin(Math.PI*u)
     stroke([[dx*.56,0],[dx,y]],'#ffa330',8*(1-u))
     dot(dx,y,8*(1-u),'#fff0c3')
   }
   c.restore()
 }
}
function fanGrip(i,k){
 const wind=[[.21,.18],[.22,.14],[.075,.13],[.21,.12],[.23,.16],[.13,.12],[.17,.13],[.2,.16],[.21,.08]]
 const raised=[.35,.36,.28,.35,.34,.4,.33,.28,.4]
 return k===1?wind[i]:k===2?[raised[i],.043]:k===3||k===5?[.89,.24]:[.87,.30]
}
let missiles=[]
function castPickup(p,n){
 const w=p.swing
 if(w===1&&n===15){
   // The lion head sits lower on Dekel's native thrust than on the shared poses.
   const a=attackCell(p.i,w,n)
   const muzzle=p.x+p.d*(a.edge-28)*1.08
   const y=635-p.y-a.H*a.scale*1.08*(p.i===1?.27:.79)
   for(const j of [-1,0,1]){
     missiles.push({owner:p,w,d:p.d,x:muzzle,y,age:0,j,trail:[]})
   }
   sound('release')
 }else if(w===7&&n===13){
   const a=attackCell(p.i,w,n),start=p.x+p.d*(a.edge-35)*1.08
   missiles.push({owner:p,w,d:p.d,x:start,y:635-p.y-sizes[p.i]*.78,age:0,trail:[],start,base:p.y,hits:0})
   sound('swing')
 }else if(w===2&&[15,20,25].includes(n)){
   const a=attackCell(p.i,w,n),j=(n-15)/5
   missiles.push({owner:p,w,d:p.d,x:p.x+p.d*(a.edge-32)*1.08,y:435-p.y,age:0,trail:[],vy:-[3,8,13][j],vx:[13,17,21][j],j})
   sound('coin')
 }
}
function advancePickup(m){
 const p=m.owner,q=P[1-P.indexOf(p)],fan=m.w===7
 const n=++m.age
 if(m.w===1){
   // Sweep the flight segment, including opponents already overlapping the muzzle.
   if(n===1)return true
   const prev=n===2?p.x:m.x
   if(n>1){
     m.x+=m.d*(19-2*Math.abs(m.j))
     m.y+=(458-m.y)*.095+m.j*5
   }
   const h=635-q.y-m.y
   if((q.x-prev)*m.d>=-58&&(q.x-m.x)*m.d<=74&&h>0&&h<(q.guard?245:350)&&!q.inv&&!q.wake&&!q.sweep){
     if(hit({x:prev,d:m.d,i:1},q,3,false,false,h)){
       q.push*=.65;q.v*=.68
     }
     Object.assign(fx.at(-1),{weapon:1,dir:m.d,x:q.x-m.d*50,y:m.y})
     return false
   }
   return n<75&&m.x>-60&&m.x<1340
 }
 if(n===1)return true
 m.trail.unshift([m.x,m.y]);if(m.trail.length>9)m.trail.pop()
 let explode=false
 if(fan){
   const u=n/48,back=ease((u-.5)*2)
   m.x=m.start+m.d*670*Math.sin(Math.PI*u)+(p.x+p.d*155-m.start)*back
   m.y=635-m.base-(sizes[p.i]*.78)*(1-back)-238*back-(p.y-m.base)*back+112*Math.sin(2*Math.PI*u)
   if(n>=48){sound('coin');return false}
 }else{
   const prev=m.y
   m.x+=m.d*m.vx;m.y+=m.vy;m.vy+=.77
   explode=platforms.some(([l,r,h])=>m.x>=l&&m.x<=r&&prev<=615-h&&m.y>=615-h)||n>60
 }
 const x=q.x-m.x,y=635-q.y-m.y
 const near=(Math.abs(x)<(fan?106:83)||n===2&&(q.x-p.x)*m.d>=0&&x*m.d<0)&&y> -27&&y<(q.guard?245:355)
 const phase=n<=24?1:2
 if((near||explode&&Math.abs(x)<143&&Math.abs(y)<154)&&!(m.hits&phase)&&!q.inv&&!q.wake&&!q.sweep){
   const d=fan&&phase===2?-m.d:m.d
   const landed=hit({d,i:m.w},q,fan?5:3,false,false,Math.max(20,y))
   if(landed){q.push*=fan?.64:.42;q.v*=.7}
   Object.assign(fx[fx.length-1],{weapon:m.w,dir:d,x:m.x,y:m.y})
   m.hits|=phase
   if(!fan)explode=true
 }
 if(explode){fx.push({x:m.x,y:m.y,n:10,weapon:2,dir:m.d,color:'#8eff68',burst:true});sound('slam');return false}
 return true
}
function drawPickup(m){
 if(m.w===1){
   c.save();c.translate(m.x,m.y);c.scale(m.d,1)
   c.rotate(m.j*.24+.07*Math.sin(m.age*.34))
   const length=Math.min(115,m.age*10)
   const trail=c.createLinearGradient(-length,0,0,0)
   trail.addColorStop(0,'#ff830000');trail.addColorStop(1,'#ffb20b')
   c.fillStyle=trail;c.beginPath();c.moveTo(-length,0);c.lineTo(-9,-13);c.lineTo(0,13);c.fill()
   c.shadowColor='#ffb300';c.shadowBlur=12
   c.beginPath();c.moveTo(-23,-13);c.quadraticCurveTo(9,-20,37,10)
   c.quadraticCurveTo(12,2,-18,13);c.quadraticCurveTo(-30,6,-23,-13)
   c.fillStyle='#fffce6';c.fill();c.strokeStyle='#612b08';c.lineWidth=3;c.stroke()
   c.shadowBlur=0;stroke([[-19,7],[-1,3],[16,3]],'#ebad49',5)
   stroke([[-18,-8],[-17,8]],'#ffca37',5)
   c.restore();return
 }
 const fan=m.w===7
 c.save()
 m.trail.forEach(([x,y],j)=>{c.globalAlpha=(9-j)*.06;dot(x,y,(fan?33:19)-j,fan?'#ff88e8':'#baff46')})
 c.globalAlpha=1;c.translate(m.x,m.y)
 if(fan){
   c.rotate(m.age*.39*m.d);weapon(7,-66,0,0,.91)
 }else{
   const glow=c.createRadialGradient(0,0,8,0,0,69)
   glow.addColorStop(0,'#edffb5');glow.addColorStop(.45,'#75ff57ad');glow.addColorStop(1,'#28f96c00')
   dot(0,0,69,glow)
   c.rotate(.14*m.age*m.d)
   dot(0,0,26,'#182e1f');dot(0,0,22,'#4b982b');dot(-4,-5,16,'#b1e941')
   stroke([[-16,-11],[-4,-2],[2,17],[9,2],[19,-6]],'#673f20',5)
   stroke([[0,-18],[0,-32],[9,-42]],'#643d21',7)
   for(const side of [-1,1]){c.save();c.rotate(side*.6);dot(0,-32,9,'#236124',17);dot(0,-33,6,'#b3ff45',13);c.restore()}
   dot(10,-43,6,'#fff7a6');dot(-9,-9,5,'white')
 }
 c.restore()
}
function pickups(){
 if(!loot&&t%250===90){
   const id=Math.floor(t/250),[l,r,h]=platforms[[0,1,2,3][id%4]]
   loot={i:(P[id%2].i+Math.floor(id/2))%9,x:(l+r)/2,y:760,h}
 }
 if(!loot)return
 loot.y=Math.max(loot.h,loot.y-11)
 for(const p of P)if(!p.weapon&&!p.st&&!p.cd&&!p.inv&&Math.abs(p.x-loot.x)<96&&loot.y-p.y> -100&&loot.y-p.y<(loot.y>loot.h?-hands[p.i][0][1]*1.08-65:100)){
   p.weapon={i:loot.i,uses:3,at:t,floor:loot.y-p.y<108,x:loot.x-(loot.i===6?0:53),y:551-loot.y+9*Math.sin(t*.1)};msg=gear[loot.i];until=t+55;sound('coin');loot=null;break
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
function start(a,b,s){missiles=[];revealFrame=0;endFrame=0;loot=null;bursts=[];P=[a,b].map((i,j)=>({i,lives:3,damage:0,jumps:2,ground:true,x:320+640*j,y:0,v:0,d:1-2*j,h:100,trail:100,e:100,st:0,cd:0,bones:0,items:[0,1,2].map(k=>380+90*k+j*(520-180*k))}));freeze=0;stage=s;platforms=layouts[s];t=0;shots=[];fx=[];over=false;until=0}
function hit(p,q,d,smoke=false,heavy=false,height=239){
if(q.sweep||q.wake||(ring&&q.inv))return
let block=q.guard;freeze=block?2:heavy?6:3; q.trail=q.trail||q.h; if(!ring)q.h=Math.max(0,q.h-(block?(heavy?1:0):d));q.st=block?4:smoke?65:12;q.dizzy=smoke&&!block;q.cd=0;q.low=false;q.push=p.d*(block?3:heavy?15:5);q.e=Math.min(100,q.e+14)
if(ring&&!block){
 q.damage+=d*2
 q.push=Math.sign(q.x-p.x||p.d)*(heavy?29:14+d)* (1+q.damage/83)
 q.st=smoke?32:Math.min(27,8+Math.floor(q.damage/9))
 q.v=Math.min(29,7+q.damage*.1+(heavy?6:0));q.ground=false
}
fx.push({x:q.x-p.d*53,y:ring?635-height-q.y:Math.max(180,635-height-q.y),n:10,heavy:heavy&&!block,color:block?'#8cf':colors[p.i]});sound('hit')
return !block
}
// The shutter runs on display ticks. Fight time advances at one third speed
// through the reveal, returning to full speed before the animal makes contact.
let revealFrame=0
function signature(z,frame){
 const i=z.type,actor=z.p.i,col=['#73dcff','#ffc04a','#5af5ae','#ff4939','#b2dfff','#3994ff','#ff7258','#dc72fc','#ffa212'][i]
 const u=frame/45,open=ease(frame/8),exit=ease((frame-36)/9)
 const travel=1-open+exit,drift=frame*1.45
 const top=81+268*travel,bottom=639-268*travel
 c.save()
 c.globalAlpha=open*(1-exit);box(0,0,1280,720,'#050411');c.globalAlpha=1
 c.beginPath();c.moveTo(0,top+28);c.lineTo(1280,top-28);c.lineTo(1280,bottom-28);c.lineTo(0,bottom+28);c.closePath();c.clip()
 const wash=c.createLinearGradient(0,0,1280,240)
 wash.addColorStop(0,'#0a0617');wash.addColorStop(.32,col);wash.addColorStop(.55,'#140d24');wash.addColorStop(1,'#060b18')
 box(0,0,1280,720,wash)
 c.save();c.transform(1,-.05,-.38,1,0,0)
 for(let j=0;j<62;j++){
   const x=((j*379+frame*(10+j%17))%2120)-460
   c.globalAlpha=.08+(j%5)*.06
   box(x,(j*83)%730,80+j%8*53,1+j%4,j%3?col:'#fff')
 }
 c.globalAlpha=1
 box(583,-50,126,910,'#130c20');box(720,-50,13,900,col)
 c.restore()
 // Portrait and guardian enter from opposing sides, at different depths.
 const swell=ease((frame-3)/14),size=550+u*103
 c.save();c.translate(974+(1-swell)*384-drift*.24,342+17*Math.sin(u*5))
 c.rotate(-.13+.15*u)
 if(i===4)animalFrame(4,11,size*.95);else sprite(30,i,0,0,size)
 c.restore()
 const w=735+drift
 c.drawImage(img[actor],-130+drift-510*(1-open)-exit*365,127-u*21,w,w*1.5)
 c.save();c.translate(0,420);c.rotate(-.044)
 const slide=780*(1-ease((frame-5)/9))+exit*520
 c.translate(slide,0)
 c.transform(1,0,-.24,1,0,0)
 box(445,46,1010,134,'#090817f2');box(446,46,14,134,col)
 box(477,3,270,49,col)
 lettering(names[actor],493,41,36,'#fff','left')
 const title=actor!==i?'DOG STEAL':spirits[i]
 lettering(title,489,148,Math.min(94,Math.floor(1010/title.length)),col,'left')
 c.restore()
 for(let j=0;j<23;j++){
   const x=(j*317+frame*(5+j%9))%1450-80,y=(j*113-frame*3+720)%720
   c.save();c.translate(x,y);c.rotate(-.4-j%3*.1);c.globalAlpha=.72
   if(i===2||i===6||i===4)dot(0,0,10, col,2.3)
   else box(0,0,6+j%6*5,2,col)
   c.restore()
 }
 c.restore()
 c.save();c.globalAlpha=open*(1-exit)
 box(0,0,1280,51,'#050411');box(0,670,1280,50,'#050411')
 stroke([[0,top+28],[1280,top-28]],col,4)
 stroke([[0,bottom+28],[1280,bottom-28]],col,4)
 c.restore()
}
// Cooldowns count down. The contact frame also drives the animation.
const lowPunch={contact:14,reach:248,height:105,damage:4}
const lowKick={contact:20,reach:285,height:45,damage:6}
// Track landing from actual physics, including elevated platforms. A fighter
// launched off the stage regains air control when normal launch stun ends.
function trip(q){
 if(!ring){q.v=10;q.push*=2}
 q.sweep={air:0,land:-1,limit:ring?Math.max(15,q.st):24}
 q.st=q.sweep.limit
}
function advanceTrip(p){
 const s=p.sweep
 if(s.land<0){
   s.air++
   if(ring?!p.ground:p.y>0){
     if(s.air<s.limit)return
     p.sweep=null;p.st=0;return
   }
   p.push*=.32
   fx.push({n:10,shakeOnly:true,heavy:true})
   sound('slam')
 }
 if(++s.land>=32){
   p.sweep=null;p.st=0;p.wake=9
 }
}
function step(inputs){
if(over){aftermath();return}
if(freeze>0){freeze--;return}
if(revealFrame){
 if(++revealFrame>45)revealFrame=0
 else if(revealFrame%3)return
}
t++
for(let j=0;j<2;j++){
let p=P[j],q=P[1-j],i=p.i,k=inputs[j]||'',dist=Math.abs(q.x-p.x)
p.trail=Math.max(p.h,(p.trail||100)-.65);if(!ring)p.d=j?-1:1;else if(!p.cd)p.d=Math.sign(q.x-p.x)||p.d;p.e=Math.min(100,p.e+.23);if(ring)physics(p,k);else{p.y=Math.max(0,p.y+p.v);p.v=p.y?p.v-1:0}
p.x+=p.push||0;p.push=(p.push||0)*.85
if(p.sweep){p.walk=0;advanceTrip(p);continue}
if(p.wake)p.wake--
if(p.st>0){p.walk=0;p.st--;continue}
p.guard=k.includes('b')&&!p.cd&&(ring?p.ground:!p.y)
if(p.guard&&/[pk]/.test(k)){
 // A grounded chord commits to an unarmed strike, even with a pickup.
 p.guard=false;p.walk=0;p.swing=null;p.low=true
 p.a=k.includes('k')?2:1
 p.cd=p.a===1?20:30;sound('swing')
}else if(!p.cd&&!p.guard){
p.walk=+k.includes('r')-k.includes('l');p.x+=p.walk*(ring?10:5.6)
if(!ring&&k.includes('j')&&!p.y)p.v=21
let steal=i===1&&q.i===0&&p.bones===3
if(p.lock>0)p.lock--;if(!p.lock&&k.includes('s')&&(p.e>=60||steal)){
let type=steal?0:i
if(steal){q.lock=96;p.bones=0;shots=shots.filter(z=>z.type!==0)}else p.e-=60
p.walk=0;p.cd=38;p.a=3;msg=steal?'DOG STEAL!':moves[i];until=t+52;sound('special',type)
shots.push(summon(p,q,type,steal))
if(!revealFrame)revealFrame=1
}else if(/[pk]/.test(k)){p.a=k.includes('k')?2:1;p.swing=null
if(ring&&p.weapon&&p.a===1){
  p.swing=p.weapon.i;p.struck=false;p.tap=false
  const move=techniques[p.swing]
  p.duration=move.duration
  msg=move.name.toUpperCase();until=t+p.duration
  if(!--p.weapon.uses)p.weapon=null
}
p.cd=p.swing!=null?p.duration:p.a===1?20:30;if(p.swing==null)sound('swing')}
}
if(p.cd){
p.wake=0;p.cd--;if(p.cd<8)p.x+=3*(+k.includes("r")-k.includes("l"))
if(p.low){
 const move=p.a===2?lowKick:lowPunch, gap=(q.x-p.x)*p.d, rise=q.y-p.y
 if(p.cd===move.contact&&(ring?p.ground:!p.y)&&gap>=0&&gap<move.reach
    &&rise>=-50&&rise<Math.min(75,move.height)){
   const landed=hit(p,q,move.damage,false,false,move.height-rise)
   if(landed&&q.h&&move===lowKick)trip(q)
 }
 if(!p.cd)p.low=false
}else if(ring&&p.a===1&&p.swing!=null){
 const move=techniques[p.swing]
 if(p.swing===1||p.swing===7||p.swing===2)castPickup(p,p.duration-p.cd)
 else {
 if(p.cd===p.duration-move.active[0]+2)sound("swing")
 // The bo's opening tap checks the opponent in place for the reverse end.
 const opening=p.swing===6&&p.duration-p.cd<18
 const contact=!p.struck&&!(opening&&p.tap)&&weaponContact(p,q)
 if(contact&&!q.inv&&!q.sweep&&!q.wake){
   if(opening)p.tap=true
   else p.struck=true
   if(hit(p,q,opening?3:p.tap?6:9,false,!opening)){
     if(opening){q.push=p.d*1.2;q.v=2;q.st=12}
     else {q.push*=move.launch[0];q.v=Math.min(34,q.v*move.launch[1])}
   }
   Object.assign(fx[fx.length-1],contact,{weapon:p.swing,dir:p.d})
 }
 }
}else if(p.a<3&&p.cd===(p.a===1?14:20)&&dist<(p.a===1?245:295)&&Math.abs(p.y-q.y)<140)hit(p,q,p.a===1?4:6)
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
if(ring){missiles=missiles.filter(advancePickup);bursts=bursts.filter(b=>--b.life);pickups();stocks()}else if(!a.h||!b.h||t>=5940){over=true;winner=a.h===b.h?'DRAW':names[a.h>b.h?a.i:b.i]+' WINS';sound('ko')}
}
// A moving companion and a drifting cloud keep travelling after release.
// Close attacks follow their fighter until the contact frame.
const specials=[
 {wind:0,power:12}, {wind:17,power:11}, {wind:0,power:7},
 {wind:15,power:10,reach:260,speed:24}, {wind:12,power:10,reach:275,speed:39},
 {wind:23,power:13,reach:285,speed:17}, {wind:18,power:13,reach:325,speed:12},
 {wind:22,power:11,reach:520}, {wind:20,power:15,reach:430}
]
files.push('spirits.webp','attacks.webp','knees.webp','faint.webp','sunset.webp','rivals.webp')
const spirits=[moves[0],'LION STRIKE','HAZE TREANT','FOX FIRE','ARMADILLO ROLL','IRON BULL','IRON FEATHERS','VIPER BLOOM','BEAR CLAW']
function sprite(id,i,x,y,size,angle=0){
 c.save();c.translate(x,y);c.rotate(angle)
 c.drawImage(img[id],i%3*418+4,Math.floor(i/3)*418+4,410,410,-size/2,-size/2,size,size)
 c.restore()
}
const dogSheet=files.push('fang.webp')-1
const unit=x=>Math.min(1,Math.max(0,x))
function summon(p,q,type,steal){
 const d=p.d,spawn=p.x,dist=(q.x-spawn)*d
 const reach=[1500,1250,990,740,870,780,800,680,720][type]
 const range=Math.min(reach,Math.max(110,dist))
 return {p,q,type,d,spawn,height:p.y,origin:q.x,x:q.x,y:540-q.y,age:0,intro:30,
   call:steal?30:0,range,flight:Math.round(19+range/[26,34,21,37,35,27,32,38,32][type])}
}
// A clean hit starts a short juggle. Keep the original total damage and
// let platform knockback resolve independently of the classic camera.
// Each sequence follows the first unblocked contact in Classic. The
// coordinates are relative to the target in the attacker's facing direction.
// tick, distance behind target, height above the stage, pose, pitch (radians)
const choreography=[
 [[0,175,142,0,0],[8,179,230,0,-.12],[16,330,152,0,0],[24,172,180,0,0],[33,210,95,0,.18],[45,480,94,0,0]],
 [[0,142,130,8,0],[6,160,175,9,-.14],[14,294,123,4,0],[20,270,156,6,0],[27,138,287,8,-.25],[32,89,175,9,.22],[40,-120,135,10,0],[45,-230,119,11,0]],
 [[0,146,144,8,0],[9,177,175,5,0],[17,140,210,6,-.19],[23,104,245,7,-.24],[28,115,152,9,.23],[33,95,124,10,.12],[45,194,124,11,0]],
 [[0,129,131,8,0],[5,120,190,9,-.16],[12,281,118,4,0],[16,246,176,6,-.1],[21,105,228,8,-.06],[27,235,126,4,0],[32,214,168,7,-.11],[37,112,177,10,.08],[45,-110,103,11,0]],
 [[0,96,94,8,0],[6,182,180,8,0],[13,220,280,8,0],[19,161,323,8,0],[24,79,245,8,0],[29,37,91,9,0],[34,146,99,10,0],[41,168,150,11,-.15],[45,155,101,0,0]],
 [[0,148,118,8,0],[7,103,144,9,-.34],[13,144,212,7,-.55],[21,312,117,4,0],[26,260,113,1,0],[31,120,134,8,-.13],[35,39,190,9,-.35],[45,-270,116,11,0]],
 [[0,130,155,8,0],[8,216,281,1,-.22],[15,175,350,2,-.12],[21,93,365,3,.12],[26,88,290,7,.37],[31,110,161,9,.34],[38,-53,227,10,-.27],[45,-236,347,1,-.3]],
 [[0,0,133,0,0],[12,0,218,0,0],[25,0,160,0,0],[34,0,233,0,0],[45,0,108,0,0]],
 [[0,139,135,8,0],[7,164,144,10,.05],[13,227,132,4,.02],[18,214,181,5,-.05],[23,173,216,6,0],[27,145,242,7,0],[31,120,206,8,.1],[34,109,132,9,.15],[38,109,111,10,0],[45,162,126,11,0]]
]
const strikes=[[24],[32],[28],[21,37],[29],[31],[31],[11,22,33],[34]]
// A path through a key keeps its velocity unless that coordinate reverses.
function pathAt(keys,j,k,column,first){
 const a=keys[j-1],b=keys[j],dt=b[0]-a[0],u=(k-a[0])/dt
 const value=p=>p===keys[0]?first:p[column]
 function slope(idx){
   if(idx<=0||idx===keys.length-1)return 0
   const l=keys[idx-1],m=keys[idx],r=keys[idx+1]
   const left=(value(m)-value(l))/(m[0]-l[0]),right=(value(r)-value(m))/(r[0]-m[0])
   return left*right<=0?0:2*left*right/(left+right)
 }
 return value(a)+(value(b)-value(a))*ease(u)+dt*u*(1-u)*((1-u)*slope(j-1)-u*slope(j))
}
function jawPath(z,j){
 const beat=z.chain?z.age-z.chain.at:0
 const lunge=ease((beat-j*11-5)/6)*(1-ease((beat-j*11-11)/7))
 const span=z.chain?(z.chain.target-z.spawn)*z.d+21:z.range
 const start=z.range*ease(z.u-j*.105)
 const coil=span*(.67+.33*lunge)
 const reach=z.chain?(start+(coil-start)*ease(beat/6))*(1-.72*ease((beat-34)/14)):start
 const phase=z.age*.21+j*2
 const point=s=>{
   const wave=Math.sin(phase-10*s)*Math.sin(Math.PI*s)
   return [reach*s+wave*25-55,
     (j===1?-62:j===2?48:0)*s+wave*51+35*Math.cos(phase-5*s)*(1-s)]
 }
 return {phase,point}
}
// The contact point follows the rendered pose, in world coordinates.
function strikePoint(z,index=0){
 const {type:i,d}=z
 if(i===7){
   const [x,y]=jawPath(z,index).point(1)
   return [z.spawn+d*(x+51),z.y+y]
 }
 if(i===0)return [z.x+163*d,z.y-33]
 const {width,angle,base,frame,atlas}=chargePose(z)
 const rect=atlas[frame]
 const h=width*rect[3]/rect[2]
 if(i===4&&(frame===7||frame===8)&&atlas===cells[0])return [z.x+d*width*.43,z.y]
 // Paw, horn or beak relative to the isolated silhouette.
 const x=width*.44,y=(base==null?0:base-h*.5)+h*[0,.01,.12,-.04,.08,-.17,.04,0,.02][i]
 return [z.x+d*(x*Math.cos(angle)-y*Math.sin(angle)),z.y+x*Math.sin(angle)+y*Math.cos(angle)]
}
// Sweep the tip relative to the defender so fast lunges cannot skip the torso.
function touches(z,point,key){
 const [x,y]=point,q=z.q
 const dx=x-q.x,dy=y-(462-q.y)
 const prev=z.previous
 z.previous={dx,dy,key}
 if(q.sweep||q.wake||(q.inv&&ring))return false
 const left=prev?.key===key?prev:{dx,dy}
 let lo=0,hi=1
 for(const [start,end,radius] of [[left.dx,dx,55],[left.dy,dy,133]]){
   const v=end-start
   if(!v){if(Math.abs(end)>radius)return false;continue}
   const a=(-radius-start)/v,b=(radius-start)/v
   lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
 }
 return lo<=hi
}
function pursuit(z){
 const {q,type:i,d,chain}=z,k=z.age-chain.at,keys=choreography[i]
 const j=keys.findIndex(p=>p[0]>=k)
 if(j<1)return false
 const target=chain.target+d*23*ease(k/15)
 z.x=target-d*pathAt(keys,j,k,1,(chain.target-chain.x)*d)
 z.y=635-z.height-pathAt(keys,j,k,2,635-z.height-chain.y)
 const a=keys[j-1],b=keys[j],u=(k-a[0])/(b[0]-a[0])
 z.frame=u<.5?a[3]:b[3]
 if(i===6&&k<16)z.frame=[8,9,10,11,0,1,2,3][Math.floor(k/2)]
 z.angle=pathAt(keys,j,k,4,0)
 z.attack=1-ease((k-32)/11)
 z.stride=chain.stride+(z.x-chain.x)*d/256
 z.swipe=chain.swipe*(1-ease(k/7))+ease((k-16)/9)
 z.wrist=[249+76*ease((k-14)/10)-92*ease((k-25)/9),177]
 const times=strikes[i]
 for(let h=0;h<times.length;h++){
   if(chain.resolved[h]||k<times[h]-4||k>times[h]+4)continue
   const tip=strikePoint(z,h)
   if(!touches(z,tip,h))continue
   chain.resolved[h]=true
   if(q.guard||q.inv)continue
   const last=h===times.length-1
   const portion=Math.floor(chain.reserve/times.length)
   q.h=Math.max(0,q.h-(last?chain.reserve-portion*h:portion))
   q.push=d*(last?(i===5?24:15):-4)
   q.v=last?[6,-13,-21,-9,-22,17,-15,8,-24][i]:8
   q.st=Math.max(15,q.st)
   fx.push({n:11,heavy:true,shakeOnly:true})
   sound('hit');freeze=last?3:1;z.slam=k;z.contact=tip
 }
 return k<45
}
function advance(z){
 const {p,q,type:i,d,spawn,flight,range}=z
 if(z.call){
   z.x=spawn+(z.origin-spawn)*ease(z.call/30)
   z.r=-30;gait(z);z.stride=Math.abs(z.origin-z.x)/256+2
   if(--z.call)return true
 }
 const n=++z.age
 if(z.chain)return pursuit(z)
 z.intro=Math.max(0,30-n)
 if(n<12&&p.st)return false
 if(n===12)sound('release',i)
 const u=(n-12)/flight,a=unit(u),r=n-12-flight
 const lead=[175,139,146,136,98,139,121,0,150][i]
 // Commit to the line of attack at launch. A jump or retreat can evade it.
 const hop=[53,192,23,142,282,25,245,0,101][i]
 const stride=Math.sin(a*Math.PI)
 const run=i===5||i===0||i===2
 const progress=run?a*a*.52+a*.48:ease(a*.88)/ease(.88)
 const carry=[0,11,2,17,14,10,5,0,1][i]
 z.x=spawn+d*((range-lead)*progress-45*Math.sin(Math.PI*unit(n/12))+carry*Math.max(0,r)*(1-unit(r/48)))
 z.y=635-z.height-[110,127,149,122,141,132,154,145,133][i]-stride*hop+
   (run?14*Math.sin(n*.38):24*Math.sin(Math.PI*unit(n/12)))-
   (i===4||i===6||i===5?1:0)*Math.max(0,r)*6
 z.u=u;z.r=r
 if(i!==4&&i!==6&&i!==7)gait(z)
 if(i===4)z.y=539-z.height-4*Math.abs(Math.sin((z.x-z.spawn)/43))
 if(i===6)z.y-=20*Math.sin(n*.29)
 const tip=strikePoint(z)
 // Allow travel past a defending player without unlimited tracking.
 if(!z.hit&&u>.12&&r<=10&&touches(z,tip,-1)&&!(ring&&q.inv)){
   z.hit=n
   const power=specials[i].power
   const reserve=ring||q.guard?0:Math.ceil(power*.55)
   hit({...p,d},q,power-reserve,i===2,true)
   freeze=2
   fx[fx.length-1].shakeOnly=true
   if(!q.guard&&!ring){
     q.v=12;q.push=d*4;q.st=Math.max(39,q.st)
     z.chain={at:n,x:z.x,y:z.y,stride:z.stride,swipe:z.swipe,target:q.x,reserve,resolved:[]}
   }
 }
 return r<24
}
// Three staggered strikes. Sample each spine from its anchored coil to the jaw.
function vipers(z){
 for(let j of [1,2,0]){
   const {phase,point}=jawPath(z,j)
   const path=Array.from({length:49},(_,k)=>point(k/48))
   c.save();c.translate((z.spawn-z.x)*z.d,0);c.lineCap='round'
   for(const [width,col,dy] of [[49,'#210f37',0],[42,'#8133a4',0],[13,'#f5b785',13],[6,'#ef94ff',-13]])
     stroke(path.map(([x,y])=>[x,y+dy]),col,width)
   for(let k=2;k<47;k+=2){
     const [x,y]=path[k];stroke([[x-5,y-9],[x+2,y],[x-6,y+10]],'#451858',4)
   }
   c.translate(...path[48]);c.rotate(.32*Math.sin(phase)-.38*Math.sin(Math.PI*unit(z.u)))
   c.drawImage(img[31],618,923,216,157,-42,-33,110,80)
   c.restore()
 }
}
// Joint positions and silhouette cuts in the 362px animal atlas.
// A limb has a shoulder, elbow and wrist, followed by three separate pieces.
const rigs={
 0:{body:[56,139,165,100,245,110,258,205,207,241,140,260,56,237],
 head:[223,156,146,108,220,72,350,96,349,182,281,155,268,197,225,226,195,179],
 jaw:[274,163,283,150,288,175,323,195,314,207,279,202,261,180],
 tail:[111,178,63,207,0,200,0,29,172,32,165,139,96,133],
 rear:[[123,198,78,231,46,264],[50,242,90,152,162,155,159,226,105,249],[32,271,55,224,99,203,100,240,52,276],[18,285,26,252,61,240,63,276,35,294]],
 fore:[[175,197,204,232,272,256],[125,210,165,167,212,189,242,255,169,262],[168,253,188,210,235,209,291,254,263,272],[249,261,266,229,313,239,329,287,274,291]]},
}
const cutCache=new Map(),shadowCuts=new Map()
function cut(i,poly,x,y,angle=0,sx=1,sy=sx){
 let tile=cutCache.get(poly)
 if(!tile){
   const sheet=c.canvas.ownerDocument?document.createElement('canvas'):new c.canvas.constructor(362,362)
   sheet.width=sheet.height=362
   const ctx=c;c=sheet.getContext('2d')
   c.beginPath()
   for(let j=0;j<poly.length;j+=2)c.lineTo(poly[j],poly[j+1])
   c.clip()
   if(i===0){
     const rear=poly===rigs[0].tail||rigs[0].rear.includes(poly)
     c.drawImage(img[dogSheet],rear?0:-735,0,1086,362)
   }
   // Feather the outline where a joint overlaps the adjoining piece.
   c.globalCompositeOperation='destination-out'
   c.closePath();c.lineJoin='round'
   for(const w of [3,7,12,17]){c.lineWidth=w;c.globalAlpha=.38;c.stroke()}
   c=ctx;tile=sheet;cutCache.set(poly,tile)
 }
 // Bake the far legs' shade once instead of filtering six draws per tick.
 if(c.filter==='brightness(65%)'){
   if(!shadowCuts.has(poly)){
     const dark=c.canvas.ownerDocument?document.createElement('canvas'):new c.canvas.constructor(362,362)
     dark.width=dark.height=362
     const g=dark.getContext('2d')
     g.drawImage(tile,0,0);g.globalCompositeOperation='source-atop'
     g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,362,362)
     shadowCuts.set(poly,dark)
   }
   tile=shadowCuts.get(poly)
 }
 c.save();c.filter='none';c.translate(x,y);c.rotate(angle);c.scale(sx,sy);c.drawImage(tile,-x,-y);c.restore()
}
function segment(i,poly,x,y,X,Y,a,b,A,B){
 c.save();c.translate(a,b);c.rotate(Math.atan2(B-b,A-a))
 c.scale(Math.hypot(A-a,B-b)/Math.hypot(X-x,Y-y),1)
 c.rotate(-Math.atan2(Y-y,X-x));c.translate(-x,-y)
 cut(i,poly,x,y)
 c.restore()
}
function gait(z){
 const {type:i,age:n,r}=z
 const stride=Math.max(0,(z.x-z.spawn)*z.d)/256+2+ease(n/12)*.26
 const jump=ease((r+16)/12)*(1-ease((r-1)/11))
 const swipe=ease((r+7)/9)
 const lift=jump*(i===5?16:52)
 const floor=635-z.height+(i===3?32:i===0?10:0)
 z.y=floor-109-lift+9*Math.sin(stride*6.283)+14*(1-ease(n/12))
 z.stride=stride
 z.attack=jump
 z.swipe=swipe
 // Coordinates of the striking wrist also drive collision and impact sparks.
 z.wrist=[255+63*Math.sin(swipe*Math.PI),104+125*swipe]
}
function runBeast(z){
 const {type:i,attack,swipe,stride,wrist,age:n}=z,rig=rigs[i]
 const ground=635-z.height-z.y+181
 const extension=Math.max(0,(z.x-z.spawn)*z.d-72)
 const extra=z.call?0:(54+extension*.86)*(1-ease((z.chain?n-z.chain.at-22:z.r)/20))
 const pitch=i===0?0:z.pitch??attack*(i===5?.22:-.11)*(1-2*swipe)
 c.save();c.translate(-181,-181)
 const rearDrop=i===0?Math.max(0,ground-284)*.85:0
 // All attachments use the same rigid transform as the ribcage.
 const root=(x,y)=>[181+(x-181)*Math.cos(pitch)-(y-181)*Math.sin(pitch),
                     181+(y-181)*Math.cos(pitch)+(x-181)*Math.sin(pitch)]
 function leg(front,near){
   const [[x,y,X,Y,U,V],upper,lower,paw]=front?rig.fore:rig.rear
   // The long dog's rear paws move with the haunches, not the muzzle.
   const phase=((stride-(front?0:extra/256)+(front?.5:0)+(near?0:.19))%1+1)%1
   const lift=Math.sin(Math.PI*unit((phase-.36)/.64))
   const reach=phase<.36?46-256*phase:-46+92*ease((phase-.36)/.64)
   const strike=front?attack*(near?1:.45):0
   const [rootX,rootY]=root(x,y)
   const a=rootX-(front?0:extra),b=rootY+(front?0:rearDrop)
   const footX=a+reach+(front?23:-16)+(front?0:-attack*52)
   const footY=Math.min(ground,b+112)-(i===8||i===2?24:14)-lift*48-attack*(front?64:32)
   const tx=footX+(wrist[0]-footX)*strike,ty=footY+((i===0?217+swipe*19:wrist[1])-footY)*strike
   const limit=Math.min(1,(front?155:123)/Math.max(1,Math.hypot(tx-a,ty-b)))
   const A=a+(tx-a)*limit,B=b+(ty-b)*limit
   const dx=A-a,dy=B-b,L=Math.max(1,Math.hypot(dx,dy))
   const bend=(front?1:-1)*Math.sqrt(Math.max(0,65**2-L*L/4))*.54
   const elbowX=(a+A)/2-dy/L*bend,elbowY=(b+B)/2+dx/L*bend
   c.save()
   // A continuous inner limb keeps the tapered fur cuts joined at full extension.
   c.lineCap='round';c.lineJoin='round'
   const ink=['#bfc4d3','#9b5026','#654123','#81211c',null,'#213858',null,null,'#673d27'][i]
   stroke([[a,b],[elbowX,elbowY],[A,B]],ink,i===3?12:i===8?32:21)
   if(!near)c.filter='brightness(65%)' 
   segment(i,lower,X,Y,U,V,elbowX,elbowY,A,B)
   segment(i,upper,x,y,X,Y,a,b,elbowX,elbowY)
   c.translate(A-U,B-V)
   cut(i,paw,U,V,i===0?(front?.2-lift*.35:-2.52):strike*(swipe*1.8-1.42)+lift*.4,1+strike*.34)
   c.restore()
 }
 leg(false,false);leg(true,false)
 if(rig.tail){const [x,y]=root(...rig.tail);c.save();c.translate(x-rig.tail[0]-extra+10,y-rig.tail[1]+rearDrop);cut(i,rig.tail,rig.tail[0],rig.tail[1],Math.sin(stride*6.28)*.19);c.restore()}
 if(!i){
   // Keep the haunches low while the chest springs up for the bite.
   const len=extra+36
   for(let x=0;x<len;x+=3){
     const u=x/len
     const dy=rearDrop*(1-ease(u))+Math.sin(u*Math.PI)*Math.sin(7*u-n*.24)*14
     c.drawImage(img[dogSheet],344+(x%600)*2,292,10,198,126-extra+x,146+dy,3.25,99)
   }
   cut(i,rig.body,181,181)
   const bite=z.chain?(n-z.chain.at)*.78:z.r+5
   const snap=ease(bite/3)*(1-ease((bite-4)/5))+ease((bite-14)/3)*(1-ease((bite-19)/7))
   c.save();c.translate(223,156);c.rotate(.065*Math.sin(stride*6.28)+.15*snap)
   c.scale(1.19,1.19);c.translate(-223,-156)
   cut(0,rig.jaw,274,163,-snap*.81)
   cut(0,rig.head,223,156)
   c.restore()
 }else{
   cut(i,rig.body,181,181,pitch)
   const [hx,hy]=root(...rig.head)
   c.save();c.translate(hx-rig.head[0],hy-rig.head[1])
   cut(i,rig.head,rig.head[0],rig.head[1],pitch+.09*Math.sin(stride*6.28+.65));c.restore()
 }
 leg(false,true);leg(true,true)
 c.restore()
}

// Animated atlas frames are whole, independently drawn poses. Pin the
// feet on the support plane during the run and use the center in flight.
const strikeSheet=[-1,1,6,3,2,4,5,-1,0]
const actionSheet=[-1,2,6,3,0,4,5,-1,1]
function animalFrame(i,f,width,base=null,attack=false){
 const sheet=(attack?strikeSheet:actionSheet)[i]
 const [x,y,w,h,edges]=(attack?finishCells:cells)[sheet][f]
 const height=width*h/w
 c.save();c.translate(-width/2,base==null?-height/2:base-height)
 c.scale(width/w,height/h)
 if(edges){
   c.beginPath()
   for(let k=0;k<edges.length;k+=2)c.rect(edges[k],k*4,edges[k+1]-edges[k],8)
   c.clip()
 }
 const texture=img[(attack?finishStart:atlasStart)+sheet]
 c.drawImage(attack&&i===6?craneInk(texture):texture,x,y,w,h,0,0,w,h)
 c.restore()
}
function chargePose(z){
 const {type:i,age:n,r,chain}=z
 const k=chain?n-chain.at:0
 const floor=635-z.height-z.y
 // Match the stride to distance travelled, including the acceleration.
 const travel=Math.max(0,(z.x-z.spawn)*z.d)
 const gallop=i===6?[0,1,2,3,2,1][Math.floor(n/2)%6]:Math.floor(travel/[1,53,41,49,36,57,1,1,49][i])%4
 const launch=r<-11?gallop:r<-8?4:r<-6?5:r<-4?6:r<-2?7:r<2?8:r<6?9:r<12?10:11
 let f=chain&&k<3?launch:z.frame??launch
 let angle=z.angle||0
 let width=[0,322,282,300,260,332,320,0,321][i]
 let base=null
 if(i===4){
   if(z.frame==null)f=n<20?gallop:n<29?4+Math.floor((n-20)/3):r<5?8:r<10?9:r<14?10:11
   if(f===9)width=223
   if(f===7||f===8){
     width=188
     angle=chain?(chain.x-z.spawn)*z.d/96+k*.29:(z.x-z.spawn)*z.d/96
     base=null
   }
 }else if(i===6){
   if(!chain&&r<-4)f=gallop
   angle+=chain?0:.36*Math.sin(n*.16)
 }else if(i===8&&f>=5&&f<=7){
   width=264
 }
 if(i===3&&f<4)width=336
 if(i!==6&&i!==4){
   const [, ,w,h]=cells[actionSheet[i]][f]
   const half=width*h/w*.5
   const airborne=ease((r+13)/11)*(1-ease((r-4)/8))
   const takeoff=chain?airborne+(1-airborne)*ease(k/6):airborne
   const clearance=(1-Math.cos(travel*.031))*6*(1-takeoff)
   base=floor+(half-floor)*takeoff-clearance
 }
 const sheet=strikeSheet[i],poses=finishCells[sheet]
 const peak=strikes[i].at(-1)
 const closing=ring&&!chain&&r>=-19&&i!==4
 if(chain&&i===3&&k>=15&&k<=22){
   f=[5,6,6,7,8,8,9,9][k-15]
   return {width:315,angle,frame:f,base:null,atlas:cells[actionSheet[i]],attack:false}
 }
 if(poses&&(closing||chain&&k>=peak-23)){
   const elapsed=closing?r+19:k-peak+23
   const index=Math.min(poses.length-1,Math.floor(elapsed/2))
   const frame=index
   const [, ,w,h]=poses[frame]
   width=[0,335,310,321,260,345,335,0,330][i]*w/Math.max(w,h)
   const planted=i===8||i===2||i===5
   // Ease the landing onto the floor instead of snapping to a new origin.
   const landing=planted?ease(elapsed/6):0
   const half=width*h/w*.5
   const foot=half+(floor-half)*landing
   return {width,angle:planted?0:z.angle||0,frame,base:foot,atlas:poses,attack:true}
 }
 return {width,angle,frame:f,base,atlas:cells[actionSheet[i]],attack:false}
}
function drawCharge(z){
 const pose=chargePose(z)
 c.save()
 c.rotate(pose.angle)
 animalFrame(z.type,pose.frame,pose.width,pose.base,pose.attack)
 c.restore()
}
// Follow the second strike with a short physical trace in the strike plane.
function contactTrace(z){
 const {type:i,d,age,chain,q}=z
 if(!chain)return
 const k=age-chain.at
 if(!z.slam)return
 const delta=k-z.slam
 if(delta < -6||delta>8)return
 c.save();c.translate(...z.contact);c.scale(d,1)
 c.globalAlpha=1-ease((delta-1)/7)
 if(i===8||i===1||i===2||i===3){
   c.rotate(i===3?-.94:i===1?-.46:.27)
   for(let j=-1;j<=1;j++){
     c.beginPath()
     const u=ease((delta+6)/9)
     for(let side of [1,-1]){
       for(let h=0;h<=18;h++){
         const p=side===1?h/18:1-h/18
         const v=u-.76*(1-p)
         c.lineTo(j*23+72*Math.sin(v*2.85)-30+side*6*Math.sin(p*Math.PI),v*298-114)
       }
     }
     c.fillStyle=['#fff0b8','#ffbe49','#cafe82','#ff643a'][i%4]
     c.fill()
   }
 }else if(i===5||i===4){
   for(let j=0;j<10;j++){
     const v=(j%3+2)*delta
     stroke([[-95-v,80+j*6],[-186-v-11*j,100+j*7]],j%2?'#edf4ffa6':'#9ebad877',2+j%4)
   }
 }
 c.restore()
}
function debris(z){
 const k=z.age-z.chain.at-z.slam
 if(k>14)return
 const floor=635-z.height-z.y
 c.save()
 c.translate((z.q.x-z.x)*z.d-45,floor)
 c.globalAlpha*=1-k/15
 for(let j=0;j<28;j++){
   const v=(j%2?1:-1)*(4+j%9)
   const x=v*(k+1),y=Math.min(0,-(4+j%12)*k+.67*k*k)
   dot(x*.88,-3-j%5,12+k,'#b49d7d85',4+k*.47)
   c.save();c.translate(x,y);c.rotate(k*.47+j)
   box(-4,-3,5+j%8,5,j%3?'#553a31':'#c59662');c.restore()
 }
 c.restore()
}

function effect(z){
 const {type:i,age:n,d,r,u}=z
 c.save();c.translate(z.x,z.y);c.scale(d,1)
 if(z.call){
   biscuit((z.p.x-z.x)*d,-15);c.scale(-1,1)
   runBeast(z);c.restore();return
 }
 c.globalAlpha=Math.min(unit(n/8),unit(z.chain?(45-n+z.chain.at)/9:(24-r)/10))
 
 
 if(i===7){vipers(z);c.restore();return}
 const ground=635-z.height-z.y
 const altitude=Math.max(0,ground-115)
 dot(0,ground,115/(1+altitude/255),'#12092961',10)
 if(altitude<58&&i!==6){
   for(let j=0;j<10;j++){
     const dust=(n+7*j)%17
     c.save();c.globalAlpha*=.52*(1-dust/17)
     dot(-60-dust*9+j*6,ground-3-(2+j%4)*dust,4+dust,'#e8c899',3+dust*.5)
     c.restore()
   }
 }
 if(i===2)for(let j=0;j<30;j++){
   const age=(n+j*5)%33
   const x=-age*8,y=Math.sin(j*8+n*.09)*67-age
   const haze=c.createRadialGradient(x,y,0,x,y,25+age)
   haze.addColorStop(0,'#b3ff6799');haze.addColorStop(1,'#31992d00')
   box(x-60,y-60,120,120,haze)
 }
 if(i===0)runBeast(z)
 else{
   drawCharge(z)
   if(z.slam)debris(z)
 if(i===6){
   for(let j=-3;j<=3;j++){
     const s=ease(z.chain?(n-z.chain.at-20-j*.35)/10:(u-.48)*2-j*.025)
     c.save();c.translate(98*s-68*(1-s)+Math.max(0,z.chain?n-z.chain.at-30:r)*10,j*(42-26*s)-75*(1-s))
     c.rotate(j*.18+.7*(1-s))
     for(let side of [-1,1]){
       c.fillStyle=side<0?'#fffdeb':'#7a91b6'
       c.beginPath();c.moveTo(-42,0);c.lineTo(-15,side*10);c.lineTo(52,0);c.fill()
     }
     c.restore()
   }
 }
 }

 c.restore()
}
const dramaStart=files.length
files.push('drama0.webp','drama1.webp','drama2.webp')
const atlasStart=files.length
const cells=[
 [[12,97,325,209],[365,86,331,214],[713,84,358,183],[1089,91,345,218],[39,429,285,222],[431,429,252,226],[798,431,244,233],[1152,428,236,236],[71,801,237,229],[392,818,278,216],[742,799,309,234,[110,163,69,181,53,198,48,207,37,213,28,219,27,224,20,227,13,229,9,250,9,252,6,252,3,252,0,252,0,250,2,247,9,249,9,251,9,253,9,260,11,265,13,263,17,281,22,296,28,304,21,307,18,309,17,309,18,302,309,0]],[1044,748,401,240]],
 [[10,80,333,206],[348,76,356,194],[704,75,404,178],[1136,81,303,200],[15,455,326,189],[374,385,306,258],[757,313,294,334],[1113,343,322,305],[8,740,346,284,[208,265,198,287,190,299,178,313,170,317,156,316,151,314,142,307,140,300,136,299,132,296,129,333,128,342,122,345,109,346,81,346,68,344,63,340,55,302,49,303,47,303,43,302,42,299,51,289,30,201,24,182,14,158,9,148,8,133,7,124,3,102,1,73,0,60,0,53,5,37,9,21]],[323,744,420,243,[239,303,218,331,217,342,200,359,193,359,177,357,170,402,161,413,159,419,155,420,154,418,145,417,109,413,99,399,86,394,83,385,69,332,57,308,53,244,50,236,58,216,47,191,33,175,20,163,11,152,7,134,4,118,0,109,2,102,1,91,6,22]],[703,794,375,233,[136,212,116,223,100,248,84,262,81,278,75,281,78,295,89,296,83,305,71,308,54,313,46,313,39,313,36,316,35,320,40,323,34,323,20,326,16,331,11,330,10,333,9,337,5,343,1,361,0,371,0,374,1,375,232,366,259,313,375,0]],[1092,815,351,200]],
 [[12,53,314,238],[364,53,325,208],[724,53,361,205],[1096,69,337,225],[16,453,314,219],[372,428,320,246],[732,361,326,314],[1098,391,320,285],[12,743,333,286],[360,739,368,252],[746,817,332,219],[1090,831,338,200]],
 [[5,18,334,269],[361,24,339,262],[707,9,379,229,[100,133,96,145,119,148,123,149,116,152,48,200,28,212,22,216,18,217,16,219,17,220,0,311,0,321,2,329,22,335,22,342,24,349,29,351,31,360,24,361,29,350,35,309,97,342,88,377,68,379,47,374,44,366,45,367,68,87]],[1078,33,356,255,[91,158,86,168,86,177,101,181,46,182,37,187,28,187,24,197,23,209,24,213,1,214,0,287,0,312,2,320,8,326,16,331,45,340,29,344,26,348,24,356,23,355,24,342,78,288,136,282,136,249,140,253,145,258,150,258,154,253,156,263,161,270,232,271]],[5,399,326,244],[360,385,317,255],[705,337,350,303],[1085,372,298,268],[6,733,338,295],[355,709,383,237,[106,154,61,181,44,192,38,199,30,201,17,238,11,250,9,269,35,283,61,291,43,302,17,314,12,318,7,315,3,376,2,382,2,383,3,382,10,374,4,324,1,345,0,357,0,359,2,359,62,353,52,148,27,117,19,102,18,57,20,43]],[730,722,351,311,[51,95,43,106,41,173,41,181,82,195,74,202,7,209,0,222,19,226,40,226,40,225,13,223,22,250,29,255,31,255,26,255,21,252,13,290,10,297,9,306,9,309,11,309,17,309,23,309,31,306,45,297,87,288,86,289,80,289,51,289,49,288,45,291,41,291,35,292,25,332,23,348,22,351,24,351,226,274]],[1085,771,347,255]],
 [[11,92,337,196],[378,93,332,200],[737,87,335,200],[1084,76,358,176],[12,501,326,169],[377,444,320,226],[760,364,283,312],[1113,474,322,202],[16,748,323,289],[349,753,376,207],[728,830,356,200],[1107,863,331,166]],
 [[12,58,337,246],[364,49,347,247],[725,46,356,231],[1093,56,355,242],[24,480,336,185],[401,406,292,262],[724,356,305,314],[1122,380,292,286],[13,723,337,326,[71,165,95,182,50,337,57,337,69,324,56,315,34,335,19,299,8,285,0,275,38,268,26,264,18,260,13,253,34,245,33,236,38,280,36,288,43,290,32,289,43,286,40,265,33,271,25,276,18,276,13,275,8,141,4,132,4,124,21,118,17,110,14,104,11,99,11,94,57,90,53,86,56,82,51,82,40,82,68,80,64,75]],[340,723,382,249,[124,146,56,161,62,173,94,182,110,241,36,250,33,259,84,266,91,278,63,284,47,287,35,287,30,286,69,321,60,342,55,351,93,355,54,371,52,382,38,382,24,364,13,364,4,240,0,245,24,350,24,354,29,354,23,338,19,342,15,342,12,326,382,0]],[733,741,340,316],[1103,826,347,226]],
 [[12,48,333,247],[381,37,312,257],[728,24,322,230],[1084,33,359,261],[11,430,340,242],[383,404,314,263],[739,365,307,307],[1095,371,347,302],[8,750,350,300,[159,199,108,231,105,249,96,264,95,264,81,271,60,326,60,340,63,342,71,346,84,349,52,350,37,342,34,344,27,344,25,308,59,323,78,329,85,330,85,330,76,321,42,321,28,320,23,314,10,283,7,272,7,171,7,155,39,135,39,128,35,117,10,63,2,55,0,49,6,44,5,42,4,57,5,59]],[334,744,390,249,[167,195,139,239,117,262,114,272,114,282,114,368,114,383,82,386,82,383,84,389,68,390,56,390,52,380,51,386,68,388,79,388,78,380,80,380,51,379,40,357,33,352,34,160,40,136,48,126,34,107,25,96,6,70,11,65,5,52,0,51,17,46,390,0]],[704,762,367,286,[151,173,150,180,113,196,115,200,82,237,71,241,71,246,80,266,98,270,78,274,66,278,60,290,74,291,82,290,73,298,72,299,91,292,110,292,108,288,107,259,89,259,84,261,82,265,57,293,41,301,37,299,37,302,22,308,19,324,18,329,44,355,25,363,19,367,5,367,0,367,50,296]],[1086,795,351,251]]]
cells.forEach((_,j)=>files.push('charge-'+j+'.webp'))
const finishStart=files.length
let craneTexture
function craneInk(sheet){
 if(craneTexture)return craneTexture
 const layer=c.canvas.ownerDocument?document.createElement('canvas'):new c.canvas.constructor(sheet.width,sheet.height)
 layer.width=sheet.width;layer.height=sheet.height
 const ctx=layer.getContext('2d')
 ctx.drawImage(sheet,0,0)
 ctx.globalCompositeOperation='destination-in'
 for(let j=0;j<10;j++)ctx.drawImage(sheet,0,0)
 ctx.globalCompositeOperation='source-over'
 for(let j=0;j<2;j++)ctx.drawImage(layer,0,0)
 craneTexture=layer
 return layer
}
const finishCells=[[[13,101,284,195],[326,78,279,215],[640,56,278,237],[951,21,272,271],[16,323,271,287],[333,321,284,290],[653,306,276,307],[972,304,261,311],[30,619,260,311],[331,644,259,285],[627,676,275,253],[938,700,305,236],[11,1007,287,235],[323,1003,275,232],[643,1012,276,223],[954,1039,288,200]],
 [[13,55,280,217],[334,81,274,192],[647,95,276,180],[964,74,286,206],[13,384,266,213],[329,347,273,249],[644,331,292,265],[968,312,300,258],[9,625,306,260],[325,625,310,252],[635,622,318,239],[958,625,317,264],[7,949,312,245],[330,974,306,217],[657,993,271,188],[971,984,278,196]],
 [[48,56,217,224],[347,55,223,223],[643,53,246,225],[943,52,273,226],[19,365,270,230],[325,361,274,231],[633,351,275,241],[934,341,288,252],[10,655,289,254],[313,654,306,256,[112,175,91,203,83,225,69,239,58,251,56,263,50,270,42,277,37,285,37,285,32,280,28,270,27,289,25,301,23,304,21,306,20,306,20,305,32,301,20,286,19,209,18,190,10,134,5,106,2,103,0,99,0,89,2,78,4,47,3,46,3,44,17,39]],[602,645,344,248,[167,223,168,238,123,259,96,274,78,282,70,291,66,295,57,294,49,288,48,322,45,335,40,340,37,343,36,344,34,344,32,342,32,322,32,304,31,276,29,279,29,281,29,281,26,281,15,279,9,251,5,250,1,248,0,215,1,42,1,38,7,33]],[914,646,331,215,[188,224,189,257,144,277,124,294,97,303,80,309,67,319,62,323,53,322,46,314,45,286,42,284,38,311,35,323,35,329,36,331,36,331,36,326,32,316,24,316,19,316,12,313,5,298,1,297,0,293,0,42,11,34]],[11,966,294,239],[326,978,284,225],[635,980,270,212],[958,977,245,214]],
 [[6,21,292,267],[321,16,295,272],[639,15,291,273],[956,9,293,280],[12,326,291,274],[325,323,294,270],[635,324,299,268],[949,315,305,277],[3,631,306,275],[319,632,301,251],[633,630,309,239],[950,632,310,213],[6,946,305,234],[323,950,294,239],[641,946,286,259],[953,949,296,260]],
 [[7,39,299,229],[321,80,302,187],[634,95,302,171],[947,118,301,149],[7,433,299,148],[321,407,293,174],[634,371,278,210],[947,341,289,241],[7,638,293,258],[321,638,297,257],[634,660,297,234],[945,694,295,199],[5,1027,290,181],[319,1024,282,184],[633,1007,297,202],[947,975,295,234]],
 [[-2,-2,1258,1258]],
 [[13,10,277,279],[333,15,276,275],[651,21,275,269],[970,21,278,269],[15,338,282,268],[335,329,284,277],[653,325,288,281],[970,313,290,293],[16,619,282,303],[334,646,275,275],[653,656,284,265],[970,665,290,265],[17,988,283,242],[336,979,272,244],[654,961,274,262],[972,957,276,267]]]
finishCells[5]=Array.from({length:16},(_,k)=>{
 const top=[158,125,80,0,316,316,316,314,628,628,628,628,944,943,1005,1064][k]
 return [Math.round(k%4*313.5),top,313,Math.floor((1+Math.floor(k/4))*313.5)-top]
})
finishCells.forEach((_,j)=>files.push("strike-"+j+".webp"))
const nurseSheet=files.push('shnitz-moves.webp')-1
const atlas={}
function addStrip(id,cells){atlas[id]={index:files.push("armed/"+id+".webp")-1,cells}}
addStrip("comb00",[[3,3,212,297],[386,3,185,296],[769,3,352,228],[1152,3,312,204],[3,311,215,291],[386,311,184,297],[769,311,356,238],[1152,311,302,208],[3,619,216,295],[386,619,185,297],[769,619,364,235],[1152,619,314,212],[3,927,228,300],[386,927,204,302],[769,927,377,237],[1152,927,327,213]])
addStrip("comb01",[[3,3,181,299],[373,3,199,291],[743,3,328,224],[1113,3,311,204],[3,317,191,297],[373,317,199,296],[743,317,350,229],[1113,317,317,207],[3,631,182,296],[373,631,188,289],[743,631,358,226],[1113,631,336,210],[3,945,211,308],[373,945,217,303],[743,945,364,243],[1113,945,353,218]])
addStrip("comb10",[[3,3,221,273],[339,3,254,225],[675,3,309,208],[1011,3,261,303],[3,317,221,273],[339,317,260,223],[675,317,319,207],[1011,317,262,306],[3,631,233,273],[339,631,276,223],[675,631,327,210],[1011,631,268,307],[3,945,232,273],[339,945,271,219],[675,945,330,205],[1011,945,270,308]])
addStrip("comb11",[[3,3,217,264],[376,3,245,202],[749,3,325,200],[1122,3,246,310],[3,319,201,254],[376,319,252,207],[749,319,338,198],[1122,319,239,292],[3,635,218,273],[376,635,271,216],[749,635,358,215],[1122,635,255,302],[3,951,202,258],[376,951,265,205],[749,951,367,199],[1122,951,237,296]])
addStrip("comb20",[[3,3,222,257],[404,3,197,270],[805,3,349,227],[1206,3,212,257],[3,306,233,280],[404,306,217,297],[805,306,371,237],[1206,306,238,280],[3,609,233,277],[404,609,216,292],[805,609,373,231],[1206,609,226,271],[3,912,237,277],[404,912,216,293],[805,912,395,225],[1206,912,240,271]])
addStrip("comb21",[[3,3,214,262],[398,3,198,261],[793,3,367,236],[1188,3,230,258],[3,297,238,288],[398,297,214,286],[793,297,384,251],[1188,297,257,275],[3,591,217,263],[398,591,212,254],[793,591,357,238],[1188,591,244,255],[3,885,232,288],[398,885,220,287],[793,885,389,251],[1188,885,253,282]])
addStrip("comb30",[[3,3,228,299],[352,3,242,296],[701,3,319,238],[1050,3,321,188],[3,310,231,298],[352,310,252,301],[701,310,341,237],[1050,310,324,194],[3,617,227,298],[352,617,255,296],[701,617,343,240],[1050,617,323,191],[3,924,226,290],[352,924,239,292],[701,924,339,232],[1050,924,322,193]])
addStrip("comb31",[[3,3,229,269],[361,3,226,305],[719,3,345,215],[1077,3,286,188],[3,321,219,268],[361,321,232,295],[719,321,328,226],[1077,321,281,192],[3,639,223,274],[361,639,225,300],[719,639,340,225],[1077,639,289,190],[3,957,226,281],[361,957,225,312],[719,957,352,239],[1077,957,301,194]])
addStrip("comb40",[[3,3,196,284],[431,3,188,300],[859,3,385,225],[1287,3,215,272],[3,314,200,283],[431,314,198,296],[859,314,401,224],[1287,314,225,273],[3,625,190,282],[431,625,214,294],[859,625,415,230],[1287,625,223,266],[3,936,207,292],[431,936,223,305],[859,936,422,243],[1287,936,245,286]])
addStrip("comb41",[[3,3,197,278],[418,3,179,281],[833,3,390,215],[1248,3,245,235],[3,300,198,286],[418,300,189,288],[833,300,404,214],[1248,300,260,251],[3,597,191,287],[418,597,190,290],[833,597,404,227],[1248,597,262,248],[3,894,201,291],[418,894,199,290],[833,894,409,224],[1248,894,260,253]])
addStrip("comb50",[[3,3,222,260],[375,3,259,212],[747,3,334,222],[1119,3,223,259],[3,280,221,268],[375,280,257,219],[747,280,349,230],[1119,280,226,269],[3,557,235,270],[375,557,268,228],[747,557,366,244],[1119,557,226,271],[3,834,226,262],[375,834,247,221],[747,834,352,227],[1119,834,229,262]])
addStrip("comb51",[[3,3,181,260],[373,3,199,288],[743,3,339,237],[1113,3,271,201],[3,318,185,267],[373,318,209,301],[743,318,345,246],[1113,318,274,212],[3,633,193,270],[373,633,206,303],[743,633,364,252],[1113,633,282,217],[3,948,204,276],[373,948,218,309],[743,948,362,251],[1113,948,285,205]])
addStrip("comb60",[[3,3,237,246],[358,3,202,255],[713,3,317,235],[1068,3,297,229],[3,295,245,261],[358,295,230,286],[713,295,349,247],[1068,295,321,246],[3,587,236,242],[358,587,209,259],[713,587,336,234],[1068,587,293,222],[3,879,232,267],[358,879,219,275],[713,879,343,246],[1068,879,316,245]])
addStrip("comb61",[[3,3,236,264],[356,3,237,269],[709,3,334,245],[1062,3,306,244],[3,289,236,263],[356,289,237,269],[709,289,333,248],[1062,289,304,250],[3,575,253,271],[356,575,242,280],[709,575,347,259],[1062,575,319,254],[3,861,238,268],[356,861,238,274],[709,861,336,251],[1062,861,307,253]])
addStrip("comb80",[[3,3,228,269],[339,3,216,285],[675,3,301,210],[1011,3,281,182],[3,313,229,274],[339,313,224,294],[675,313,310,208],[1011,313,286,186],[3,623,234,275],[339,623,217,299],[675,623,318,213],[1011,623,290,188],[3,933,233,274],[339,933,212,304],[675,933,330,216],[1011,933,287,191]])
addStrip("comb81",[[3,3,182,272],[340,3,226,321],[677,3,314,229],[1014,3,314,189],[3,330,191,261],[340,330,226,296],[677,330,311,233],[1014,330,316,191],[3,657,198,268],[340,657,215,291],[677,657,331,232],[1014,657,320,189],[3,984,193,265],[340,984,224,287],[677,984,329,230],[1014,984,331,198]])
addStrip("sw0",[[3,3,275,431],[478,3,280,413],[953,3,469,325],[3,440,412,374],[478,440,338,323],[953,440,304,399]])
addStrip("sw1",[[3,3,284,456],[447,3,355,330],[891,3,438,329],[3,527,323,483],[447,527,288,518],[891,527,290,425]])
addStrip("sw2",[[3,3,261,457],[573,3,290,405],[1143,3,409,355],[3,466,464,387],[573,466,564,351],[1143,466,371,388]])
addStrip("sw3",[[3,3,350,420],[492,3,415,384],[981,3,346,464],[3,473,408,389],[492,473,483,315],[981,473,459,386]])
addStrip("sw4",[[3,3,257,450],[581,3,283,418],[1159,3,345,367],[3,459,466,350],[581,459,572,316],[1159,459,346,379]])
addStrip("sw5",[[3,3,306,426],[458,3,372,359],[913,3,449,317],[3,479,378,470],[458,479,346,420],[913,479,323,441]])
addStrip("sw6",[[3,3,346,418],[509,3,400,406],[1015,3,497,395],[3,471,354,462],[509,471,500,414],[1015,471,346,435]])
addStrip("sw8",[[3,3,317,410],[517,3,388,342],[1031,3,332,488],[3,497,449,361],[517,497,508,298],[1031,497,402,355]])
addStrip("throw0",[[3,3,261,399],[428,3,308,395],[853,3,343,425],[3,434,413,384],[428,434,381,370],[853,434,419,363]])
addStrip("throw1",[[3,3,273,413],[445,3,306,409],[887,3,358,446],[3,455,436,406],[445,455,413,383],[887,455,405,407]])
addStrip("throw2",[[3,3,280,431],[445,3,319,426],[887,3,382,452],[3,461,436,410],[445,461,374,397],[887,461,409,405]])
addStrip("throw3",[[3,3,277,402],[468,3,322,396],[933,3,350,430],[3,439,448,397],[468,439,442,381],[933,439,459,376]])
addStrip("throw4",[[3,3,273,442],[440,3,317,430],[877,3,372,459],[3,468,431,409],[440,468,423,385],[877,468,416,401]])
addStrip("throw5",[[3,3,286,434],[470,3,326,428],[937,3,388,467],[3,476,461,417],[470,476,408,400],[937,476,452,393]])
addStrip("throw6",[[3,3,293,396],[464,3,314,402],[925,3,361,450],[3,459,455,394],[464,459,432,379],[925,459,422,369]])
addStrip("throw7",[[3,3,281,432],[479,3,294,432],[955,3,353,460],[3,469,438,433],[479,469,410,416],[955,469,470,405]])
addStrip("throw8",[[3,3,320,449],[494,3,350,439],[985,3,392,472],[3,481,469,431],[494,481,434,411],[985,481,485,410]])

// Atlas bounds and planted stance anchors in source pixels.
const nurseFrames=[
 [52,8,257,310,155],[328,12,624,310,439],[656,13,942,310,748],[990,0,1213,310,1098],
 [63,315,279,624,166],[368,322,574,624,470],[642,322,912,624,780],[1028,310,1172,566,1100],
 [49,634,257,932,153],[351,697,551,930,457],[631,641,919,934,758],[983,621,1215,934,1100],
 [58,934,281,1252,170],[375,972,556,1250,461],[647,1043,849,1250,742],[875,1158,1254,1248,1064]
]
function nurse(frame,assets=img){
 const [x,y,right,bottom,pivot]=nurseFrames[frame]
 const scale=1.13
 c.drawImage(assets[nurseSheet],x,y,right-x,bottom-y,(x-pivot)*scale,(y-bottom+7)*scale,(right-x)*scale,(bottom-y)*scale)
}
function keyPose(i,k){
 if(i===2)return nurse([9,10,11,13,14,15][k])
 const base=[326,662,1012,331,675,1014,325,663,1009][i]
 const h=[310,334,346,306,374,342,331,322,381][i]*1.15
 const x=[0,256,512,768,1006,1274,1536]
 const sy=[0,339,683][i%3],sw=x[k+1]-x[k]
 c.drawImage(img[dramaStart+Math.floor(i/3)],x[k],sy,sw,base-sy+3,-sw*h/660,(sy-base)*h/330,sw*h/330,(base-sy+3)*h/330)
}
function launch(p,z){
 const n=30-z.intro
 c.save()
 c.translate(0,-Math.max(0,Math.sin((n-13)/17*Math.PI))*26)
 if(n<5)pose({...p,cd:0,guard:true})
 else if(n<14)keyPose(p.i,0)
 else if(n<18)pose({...p,a:1,cd:18})
 else if(n<25)keyPose(p.i,1)
 else if(n<28)keyPose(p.i,2)
 else pose({...p,a:1,cd:16})
 c.restore()
 for(let j=0;j<15;j++){
   const u=(n+j*4)%30/30,a=u*4+j*2.4
   const x=Math.cos(a)*130
   stroke([[x,-u*320],[x+12*Math.sin(a),-u*320-22]],colors[p.i],3)
 }
}
let endFrame=0
function aftermath(){
 endFrame++;t++
 if(endFrame===69)sound('swing')
 if(endFrame===78)sound('hit')
 if(endFrame===115||endFrame===149)sound('ko')
 if(endFrame===176)sound('coin')
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function finale(){
 const n=endFrame
 const win=P[0][ring?'lives':'h']>P[1][ring?'lives':'h']?0:1
 const a=P[win],b=P[1-win],l=b.i
 const x=320+255*ease((n-26)/52)-124*ease((n-99)/52),y=758+128*ease((n-79)/24)
 const pulse=Math.max(0,1-Math.abs(n-79)/18)
 c.save()
 if(win){c.translate(1280,0);c.scale(-1,1)}
 c.translate(-640*pulse*.125+Math.sin(n*4)*pulse*7,-420*pulse*.125)
 c.scale(1+pulse*.125,1+pulse*.125)
 box(-20,0,1320,720,'#0a031b78')
 if(n>=78&&n<83)box(0,0,1280,720,'#ffedbe83')
 dot(x,635,115,'#160c29aa',15);dot(y,635,131,'#160c29aa',15)
 c.save();c.translate(x,635)
 const cycle=(n-175)%147
 if(n<63)pose({i:a.i,ground:true,walk:n>25})
 else if(n<70||n>=145&&n<154)keyPose(a.i,0)
 else if(n<145)pose({i:a.i,ground:true,a:1,cd:n<77?18:n<90?12:n<97?6:0,walk:n>=99})
 else{
   const bounce=Math.max(0,Math.sin((n-154)*Math.PI/25))
   if(n<180)c.translate(0,-bounce*66)
   c.rotate(.022*Math.sin(n*.13))
   if(n<163)keyPose(a.i,1)
   else if(cycle>101&&cycle<121)pose({i:a.i,ground:true})
   else if(cycle>121&&cycle<133)keyPose(a.i,1)
   else if(a.i===2)nurse(12)
   else keyPose(a.i,2)
 }
 c.restore()
 c.save();c.translate(y,635);c.scale(-1,1)
 if(n<78){
   c.rotate(.105*Math.sin(n*.123)+.03*Math.sin(n*.32))
   if(n<7||n>34&&n<42)pose({i:l,ground:true,st:12})
   else keyPose(l,3)
   for(let j=0;j<4;j++)label('★',Math.cos(n*.12+j*1.57)*65,-365+19*Math.sin(n*.12+j*1.57),26,'#ffdb48')
 }else if(n<99){
   c.translate(0,-42*Math.sin((n-78)*Math.PI/21))
   c.rotate(-.29*Math.sin((n-78)*Math.PI/21))
   pose({i:l,ground:true,st:12})
 }else if(n<107)keyPose(l,3)
 else if(n<117)keyPose(l,4)
 else if(n<132){
   c.rotate(.18*ease((n-123)/9));if(l===2)nurse(14);else sprite(32,l,0,-119,257)
 }else if(n<149){
   c.translate(22*ease((n-132)/17),0);keyPose(l,5)
 }else{
   const base=[383,752,1141][Math.floor(l/3)]
   const settle=8*Math.exp(-(n-149)/10)*Math.sin((n-149)*.46)
   if(l===2)nurse(15);else c.drawImage(img[33],l%3*418,base-190,418,198,-145,-151-settle,340,161)
 }
 c.restore()
 for(const at of [115,149]){
   const f=(n-at)/22
   if(f>=0&&f<1)for(let j=-5;j<=5;j++)dot(y+j*(19+32*f),632-42*Math.sin(Math.PI*f)*Math.abs(Math.cos(j)),16*(1-f),'#f6dcb18f',9)
 }
 if(n>=78&&n<101)for(let k=0;k<24;k++){
   const a=k*2.4,r=(n-78)*6
   stroke([[757+r*Math.cos(a),414+r*Math.sin(a)],[757+(r+75)*Math.cos(a),414+(r+75)*Math.sin(a)]],k%2?'#fff7ac':'#ff7a28',5)
 }
 c.restore()
 if(n>=167){
   const f=ease((n-167)/16)
   for(let j=0;j<56;j++){
     const v=(n-167+j*13)%220
     c.save();c.translate((j*313+28*Math.sin(v*.08+j))%1280,v*3.5-38)
     c.rotate(j+v*.14);box(-4,-7,8,14,j%2?colors[a.i]:'#ffcf49');c.restore()
   }
   box(0,48,1280*f,100,'#110c23dc');label(winner,640+900*(1-f),123,73,'#ffcf37')
 }
}
function lobby(ms){
 const n=ms/1000%5
 c.drawImage(img[34],0,0,1280,720)
 const lunge=(a,b,d)=>Math.max(0,Math.min(1,(n-a)/d,(b-n)/d))
 const cart=lunge(.1,1.65,.63),kick=lunge(2.6,4.8,.76)
 const throwIt=n>=1.7&&n<2.55,block=n>=2.6&&n<4.7
 const x=202+cart*300+kick*186,y=1010-148*cart-332*kick+62*lunge(2.18,2.6,.17)
 const parts=[[1,6,504,470,157],[530,7,403,469,156],[1142,23,350,454,154],[90,510,373,503,187],[490,510,489,503,320],[1115,510,365,504,164]]
 function actor(j,x){
   const [sx,sy,w,h,pivot]=parts[j],s=371/h
   dot(x,601,125,'#22152ea1',15)
   c.drawImage(img[35],sx,sy,w,h,x-pivot*s,601-h*s+4*Math.sin(n*8+j),w*s,h*s)
 }
 actor(throwIt?1:block?2:0,x)
 actor(n>3.26&&n<4.07?4:(n>2.18&&n<2.57?5:3),y)
 if(throwIt&&n<2.2){
   const u=(n-1.7)*2
   c.drawImage(img[35],961,71,89,65,384+535*u,321-62*Math.sin(u*3.14),76,55)
 }
 if(n>2.18&&n<2.4||n>3.29&&n<3.52){
   c.save();c.translate(n<3?963:478,337)
   for(let k=0;k<12;k++){c.rotate(.524);stroke([[12,0],[k%2?56:86,0]],k%2?'#fff':'#ffbd30',6)}
   c.restore()
 }
}
function stroke(points,col,width){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function sweepFall(p){
 const {air,land:n}=p.sweep,i=p.i
 if(n<0){
   // Feet fly back first, then the fighter pitches forward to brace.
   const turn=ease(air/15),hip=[146,160,172,145,177,161,159,155,180][i]
   c.translate(0,-hip+46*turn-24*Math.sin(Math.PI*turn))
   c.rotate(1.74*turn)
   c.translate(0,hip)
   pose(p)
   return
 }
 if(n<18){
   const u=n/18
   for(let j=-6;j<=6;j++){
     const dx=j*(13+22*u),h=Math.abs(Math.sin(j*7+1))
     dot(dx, -6-(18+38*h)*Math.sin(Math.PI*u), (12+12*h)*(1-u),'#f6dfb497',9*(1-u))
     stroke([[dx,-3],[dx*1.3,-3-30*h*u]],'#ffdf95',4*(1-u))
   }
 }
 c.save()
 if(n<11){
   const bounce=Math.sin(Math.PI*n/11)
   c.translate(0,-15*bounce)
   c.rotate(-.055*bounce)
   if(i===2)nurse(15)
   else c.drawImage(img[33],i%3*418,[383,752,1141][Math.floor(i/3)]-190,418,198,-145,-151,340,161)
 }else if(n<18&&i!==2){
   c.rotate(.16*(1-ease((n-11)/7)));keyPose(i,5)
 }else if(n<25){
   c.rotate(.17*(1-ease((n-15)/10)));keyPose(i,4)
 }else{
   const up=ease((n-25)/7)
   c.translate(0,-10*Math.sin(up*Math.PI));c.rotate(.12*(1-up));keyPose(i,0)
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
const victim=shots.find(s=>s.chain&&s.q===p)
if(victim&&st){
 const k=victim.age-victim.chain.at
 const since=k-(victim.slam||0)
 const angle=.4*Math.exp(-since/9)*Math.cos(since*.25)+.09*Math.sin(k*.25)
 c.translate(0,-145);c.rotate(-angle);c.translate(0,145)
}
if(!p.h){c.translate(135,0);c.rotate(-1.48)}
else if(st&&p.dizzy)c.rotate(.065*Math.sin(t*.22))
else if(!p.walk&&!cd&&!st&&!p.guard&&!y)c.scale(1,1+.012*Math.sin(t*.14+i))
if(ring&&p.inv&&t%8<4)c.globalAlpha=.45
const z=shots.find(s=>s.intro&&s.p===p)
const follow=shots.find(s=>s.chain&&s.p===p)
if(p.sweep)sweepFall(p)
else if(victim?.slam&&st&&!y&&p.v<=0&&victim.age-victim.chain.at-victim.slam>2){
   keyPose(i,st>6?4:3)
}else if(follow&&!st&&!cd&&!p.walk&&!p.guard&&!p.y){
 const k=follow.age-follow.chain.at
 const dt=k-strikes[follow.type].at(-1)
 c.save()
 c.translate(42*ease((dt+10)/9)*(1-ease(dt/11)),0)
 if(dt < -9)pose({...p,guard:true})
 else if(dt < -3)keyPose(i,0)
 else if(dt<6)keyPose(i,1)
 else pose(p)
 c.restore()
}else if(z&&!st&&!z.call)launch(p,z)
else if(p.a===3&&cd>0&&cd<7&&!st)keyPose(i,0)
else if(ring&&!st&&(cd?p.a===1&&!p.low&&p.swing!=null:p.weapon))armed(p)
else pose(p)
c.restore()
if(ring&&p.inv)dot(x,480-y,136,"#dcffff44",185)
if(ring)label(p===P[0]?'P1':'P2',x,635-y-[359,384,401,356,419,393,380,371,436][i],30,p===P[0]?'#61efff':'#ff9279')
if(st&&p.dizzy)for(let j=0;j<3;j++){
 const angle=t*.15+j*2.094
 label('★',x+55*Math.cos(angle),246-y+13*Math.sin(angle),25,'#ffe45e')
}
}
// Canopy zones use the source art's 1280 x 720 coordinate space.
const groves=[
 [[0,25,169,212],[1222,54,139,162]],
 [[96,0,230,274],[1210,65,204,237],[375,42,125,163],[895,44,119,162]],
 [[41,78,150,175],[1240,109,116,178]],
 [[165,55,195,166],[1074,58,195,170]],
 [[240,216,268,128],[957,245,233,97]],
 [[71,333,137,50],[1193,319,123,49]],
 [[107,98,157,242],[1104,189,171,121]],
 [[1219,93,171,145]],[],
 [[109,34,315,240],[1190,59,252,183],[521,336,350,59]],
 [[411,42,403,177],[958,70,310,211]]
]
function liveStage(id,n,shift){
 const im=stageImage(id),wide=id<7
 const gust=1+.56*Math.sin(n*.032)+.3*Math.sin(n*.073)
 c.save()
 c.translate(wide?-260-shift:-18-shift*.08,wide?-12:-10)
 c.scale((wide?1820:1316)/1280,740/720)
 c.drawImage(im,0,0,1280,720)
 const sx=im.width/1280,sy=im.height/720
 // Refract narrow bands of the reflected landscape below the bank.
 if(id>=9||id===4){
   const fountain=id===4,top=fountain?453:id===9?412:441,bottom=fountain?507:720
   c.save();c.beginPath()
   if(fountain)c.ellipse(650,473,348,31,0,0,Math.PI*2)
   else c.rect(0,top,1280,720-top)
   c.clip()
   for(let y=top;y<bottom;y+=3){
     const depth=.35+Math.min(1,(y-top)/140)
     const dx=depth*(4*Math.sin(.119*y+n*.062)+2*Math.sin(.31*y-n*.087))
     const dy=depth*1.5*Math.sin(.23*y+n*.085)
     c.drawImage(im,0,Math.max(0,Math.min(716,y+dy))*sy,im.width,4*sy,dx,y,1280,4)
   }
   for(let j=0;j<19;j++){
     const u=((n+j*51)%103)/103,x=(j*347)%1280,y=top+12+j*37%(bottom-top-12)
     c.beginPath();c.ellipse(x+u*19,y,2+u*48,1+u*6,0,0,Math.PI*2)
     c.globalAlpha=.48*Math.sin(Math.PI*u);c.strokeStyle='#ecffff';c.lineWidth=1.6;c.stroke()
   }
   c.restore()
   if(fountain)for(let j=0;j<74;j++){
     const u=((n+j*17)%48)/48
     dot(650+((j%9)-4)*52+gust*13*u,463-(80+j%6*14)*4*u*(1-u),2,'#d0faffc9',5)
   }
 }
 for(const [x,y,w,h] of groves[id]){
   c.save();c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.clip()
   const left=Math.max(0,x-w),width=Math.min(1280,x+w)-left
   for(let row=Math.max(0,y-h);row<y+h;row+=7){
     const dx=gust*(2+4*Math.sin(n*.058+row*.018+x))*(y+h-row)/(h*1.5)
     c.drawImage(im,left*sx,row*sy,width*sx,8*sy,left+dx,row,width,8)
   }
   c.restore()
 }
 if(id===9)for(let j=0;j<28;j++){
   const u=((n+j*5)%19)/19
   dot(1146-j%7*4-29*u,366+42*u*u,1.6,'#dcffffb8',4)
 }
 c.restore()
 // Distant birds bank together. Leaves tumble in the same wind as the trees.
 if(id!==8&&id!==10)for(let j=0;j<6;j++){
   const x=(n*1.45+395+id*130)%1690-135-j*26,y=154+23*Math.sin(n*.017)+Math.abs(j-2)*11
   const wing=Math.sin(n*.24+j)*6
   stroke([[x-9,y-wing],[x,y+3],[x+8,y-wing]],id===6?'#958baa':'#253444ba',2)
 }
 c.save()
 for(let j=0;j<(id>=9||id===4?32:17);j++){
   const ember=id===8
   const x=(j*337+n*(1.9+j%4*.42)+36*Math.sin(n*.04+j))%1470-85
   const h=(j*133+n*(.63+j%3*.3))%670
   c.save();c.translate(x,(ember?665-h:h)+27*Math.sin(n*.052+j))
   c.rotate(n*.068+j);c.globalAlpha=.8
   const col=ember?'#ff8432':['#accc4a','#f4b448','#76a34d'][j%3]
   dot(0,0,4+j%5,col,1+2*Math.abs(Math.cos(n*.08+j)))
   stroke([[-5,0],[4,0]],'#fff6cb95',1);c.restore()
 }
 c.restore()
}
function draw(){
if(over&&winner!=='DRAW'){liveStage(stage,t+endFrame,0);if(ring||stage>=9)slab(stage===7?4:stage,-4,635,1288,98);finale();return}
c.save()
const combo=shots.find(z=>z.chain)
const beatAge=combo?combo.age-combo.chain.at:0
if(combo){
 const k=beatAge,peak=strikes[combo.type].at(-1)
 const envelope=ease(k/9)*(1-ease((k-peak)/Math.max(1,45-peak)))
 const zoom=(.30+.19*ease((k-peak+9)/8))*envelope
 const focus=Math.min(1150,Math.max(130,(combo.x+combo.q.x)/2))
 const height=525+(combo.y-415)*.59
 c.translate(640,360);c.rotate(-.038*combo.d*envelope*Math.sin(k*.14))
 c.translate(-640-focus*zoom,-360-height*zoom);c.scale(1+zoom,1+zoom)
}
const cast=shots.find(z=>z.intro&&!z.call)
if(cast&&!ring){
 const zoom=.052*Math.sin(Math.PI*cast.age/30)
 const focus=cast.spawn+cast.p.d*110
 c.translate(-focus*zoom,-360*zoom);c.scale(1+zoom,1+zoom)
}
const shake=fx.find(f=>f.heavy&&f.n>=6)
if(shake)c.translate((shake.n%2?1:-1)*(shake.n-5),-2)
const shift=Math.max(-160,Math.min(160,(P[0].x+P[1].x-1280)*.12))
liveStage(stage,t,shift)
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
if(ring)ringArt()
if(combo){
 c.save();c.globalAlpha=.56*Math.sin(beatAge*Math.PI/45)
 box(0,0,1280,720,'#0c041e');c.restore()
}
for(const p of P)if(p.low&&p.a===2&&Math.abs(p.cd-lowKick.contact)<5){
 const u=(lowKick.contact-p.cd+5)/10
 c.save();c.translate(p.x,635-p.y);c.scale(p.d,1)
 c.globalAlpha=Math.sin(Math.PI*u)
 for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(40+80*u,-15-j*9)
   c.quadraticCurveTo(140,-8-j*7,170+110*u,-36-j*16)
   c.strokeStyle=['#fff3bb',colors[p.i],'#fff'][j];c.lineWidth=7-2*j;c.stroke()
 }
 c.restore()
}
if((P[0].low&&!P[1].low)||(ring&&P[0].cd&&P[0].a===1&&P[0].swing!=null)){fighter(P[1]);fighter(P[0])}
else P.forEach(fighter)
if(ring)missiles.forEach(drawPickup)
shots.forEach(effect)
shots.forEach(contactTrace)
for(const f of fx){
 if(f.shakeOnly)continue
 c.save();c.translate(f.x,f.y);c.globalAlpha=f.n/10
 if(f.weapon!=null){
   const u=(10-f.n)/10,w=f.weapon
   if(f.burst){
     c.beginPath();c.arc(0,0,16+104*u,0,Math.PI*2);c.strokeStyle='#b8ff68';c.lineWidth=11*(1-u);c.stroke()
     for(let k=-2;k<=2;k++)stroke([[0,18],[k*19,-42*u],[k*43,-110*u]],'#74bf3b',10*(1-u))
   }
   c.scale(f.dir,1)
   if(w===4||w===0||w===3){
     for(const angle of w===0?[-.68,.68]:[w===4 ? .1 : .87]){
       c.save();c.rotate(angle)
       const r=45+105*u
       stroke([[-r,0],[r,0]],colors[w],14*(1-u))
       stroke([[-r,0],[r,0]],'#fff',5*(1-u));c.restore()
     }
   }else if(w===1||w===7||w===2){
     for(let j=0;j<10;j++){
       const a=j*2.4+u,r=34+94*u
       c.save();c.translate(r*Math.cos(a),r*Math.sin(a)-40*u);c.rotate(a)
       dot(0,0,19*(1-u),w===1?'#ffce49':w===7?'#ff9ad8':'#98ee79',7*(1-u));c.restore()
     }
   }else if(w===5){
     for(let k=0;k<2;k++){
       c.beginPath();c.ellipse(0,-u*93+k*32,34+90*u,14+16*u,0,0,Math.PI*2)
       c.strokeStyle=k?colors[w]:'#fff4c9';c.lineWidth=6*(1-u);c.stroke()
     }
   }
   for(let j=0;j<13;j++){
     const rad=(j*2.4)%4.2-2.1,dist=(23+120*u)*(.5+(j%4)/4)
     const x=Math.cos(rad)*dist,y=Math.sin(rad)*dist+44*u*u
     stroke([[x*.38,y*.38],[x,y]],j%3?'#fff2b8':f.color,f.n*.52)
   }
   c.restore();continue
 }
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
if(combo){
 const bars=46*ease(beatAge/6)*(1-ease((beatAge-35)/10))
 box(0,0,1280,bars,'#06030d');box(0,720-bars,1280,bars,'#06030d')
}else hud()
if(revealFrame&&shots.length){
 const z=shots[shots.length-1]
 signature(z,revealFrame)
}else if(cast&&cast.intro){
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
// Reuse each fighter's strike art. Adjacent bands share their edges:
// plant the feet, lower the hips and angle the leading limb toward the floor.
function lowPose(p,assets){
 const kick=p.a===2, contact=(kick?lowKick:lowPunch).contact, dt=contact-p.cd
 const extension=ease((dt+4)/4)*(1-ease((dt-2)/(kick?9:6)))
 if(!extension){
   const load=ease((dt+(kick?10:6))/(kick?6:2))
   c.save();c.translate(-9*Math.sin(Math.PI*load),0)
   keyPose(p.i,0);c.restore();return
 }
 const hip=[148,165,172,146,185,166,160,157,186][p.i]
 const dx=(kick?18:40)*extension, dy=hip*(.39+.09*extension)
 const joint=kick?36:74, slope=(kick ? .67 : .63)*(.55+.45*extension)
 const strike={...p,low:false,cd:contact}
 function band(x,y,w,h,b,cx,d,e,f){
   c.save();c.transform(1,b,cx,d,e,f)
   c.beginPath();c.rect(x,y,w,h);c.clip()
   pose(strike,assets);c.restore()
 }
 band(-400,-hip,800,hip+60,0,-dx/hip,1-dy/hip,0,0)
 band(-400,-600,400+joint,601-hip,0,0,1,dx,dy)
 band(joint-1,-600,400,601-hip,slope,0,1,dx,dy-slope*joint)
}
function pose(p,assets=img){
if(p.low&&p.cd&&!p.st)return lowPose(p,assets)
let {i,st,cd}=p,k=p.a===2,phase=k?7:6
let a=st&&!p.guard?8:p.guard?5:cd?(cd>(k?20:14)||cd<(k?11:8)?phase:k?2:1):(ring?!p.ground:p.y)?7:p.walk?[0,3,0,4][Math.floor(t/7)%4]:0
if(!st&&cd&&p.a===3){
 const n=38-cd,wind=specials[i].wind||10
 a=n<5?5:n<(i===8?8:wind-3)?(i===6?7:6):n<wind+8?(i===6?2:1):0
}
if(i===2&&assets[nurseSheet]){
 nurse(a||0,assets)
 if(p.a===3&&cd&&!st){box(24,-282,58,7,'#572719');dot(83,-290,14,'#9d4e22')}
 return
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
 const ink='#090f20',gold='#ffe196'
 c.save()
 const fade=c.createLinearGradient(0,0,0,156)
 fade.addColorStop(0,'#040a19f5');fade.addColorStop(.5,'#060b1d9c');fade.addColorStop(1,'#070b1b00')
 box(0,0,1280,156,fade)
 function text(str,x,y,size,color,align='center'){
   c.font='bold '+size+'px "Helvetica Neue", Arial, sans-serif'
   c.textAlign=align;c.fillStyle=color;c.shadowColor='#05091a';c.shadowBlur=4;c.shadowOffsetY=2
   c.fillText(str,x,y);c.shadowBlur=0;c.shadowOffsetY=0
 }
 for(const [j,p] of P.entries()){
   const d=j?-1:1,x=j?1234:46,align=j?'right':'left'
   const team=j?'#ff806b':'#55edff'
   c.save();c.translate(x,0);c.scale(d,1)
   box(0,22,5,25,team)
   if(!ring){
     c.save();c.translate(0,59);c.transform(1,0,-.38,1,0,0)
     box(0,0,509,25,ink);box(3,3,503,19,'#3d283c')
     box(3,3,p.trail*5.03,19,'#ff7053')
     const hp=c.createLinearGradient(0,0,503,0)
     hp.addColorStop(0,p.h<25?'#ff5e45':'#ffac32');hp.addColorStop(1,'#fff299')
     box(3,3,p.h*5.03,19,hp);box(3,3,p.h*5.03,3,'#fff6ccaa')
     c.restore()
   }else{
     for(let k=0;k<3;k++){
       c.save();c.translate(163+k*31,80);c.rotate(Math.PI/4)
       box(-11,-11,22,22,ink);box(-8,-8,16,16,k<p.lives?team:'#353c50');c.restore()
     }
   }
   const y=ring?108:96
   box(0,y,231,9,ink);box(2,y+2,227,5,'#414459')
   box(2,y+2,2.27*p.e,5,team);box(137,y,3,9,'#fff')
   c.restore()
   text(names[p.i],x+d*17,46,32,'white',align)
   if(ring){
     text(p.damage+'%',x,95,44,p.damage>=95?'#ff745a':gold,align)
     if(p.weapon)text(gear[p.weapon.i]+'  ×'+p.weapon.uses,x,145,20,'white',align)
   }
   if(p.i===1&&P[1-j].i===0)text('TREATS   '+p.bones+'/3',x+490*d,43,19,gold,j?'left':'right')
 }
 if(!ring){
   c.beginPath();c.moveTo(579,0);c.lineTo(701,0);c.lineTo(684,82);c.lineTo(596,82);c.fillStyle='#080d1ef2';c.fill()
   box(596,80,88,3,gold)
   text(String(Math.ceil((5940-t)/60)).padStart(2,'0'),640,62,52,'#fff')
 }
 if(t<until&&!shots.length)text(msg,640,126,23,gold)
 c.restore()
}
// Five-bit scanlines keep the scoreboard legible at arcade resolution.
const glyphs=Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/! '.split('').map((ch,i)=>[ch,
['ehhvhhh','uhhuhhu','fgggggf','uhhhhhu','vgguggv','vgguggg','fggnhhf','hhhvhhh','e44444e','72222ic','hikokih','ggggggv','hrllhhh','hplljjh','ehhhhhe','uhhuggg','ehhhlid','uhhukih','fgge11u','v444444','hhhhhhe','hhhhha4','hhhllla','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11e11u','26aiv22','vggu11u','egguhhe','v124888','ehhehhe','ehhf11e','112488g','4444404','0000000'][i].replaceAll(' ','')]))
Object.assign(glyphs,{f:'68u8888',u:'00hhhhf',r:'00mpggg',y:'00hhf1e'})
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
