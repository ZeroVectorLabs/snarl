const names=['RON','DEKEL','SHNITZ','TOMER','SEFI','AGRO','ADDIR','LAHAV','AVI'],moves=['PACK RUSH','GOLD STRIKE','PIPE HAZE','RED SHIFT','SEFI FLASH','OVERDRIVE','CRANE KICK','LOTUS BURST','BEAR BREAKER'],colors=['#ffe985','#ffba20','#84ff66','#ff413a','#cdfaff','#3dabff','#ff8350','#eaa1ff','#ffa813'],files=['03-Ron-and-dog','05','06','02','04','07','08','09','13-Bear'].map(n=>'roster/'+n+'.webp').concat(['art0.webp','art1.webp','art2.webp','duo.webp','Afula-Kombat.webp'],['01-Yad-LaBanim','02-Arlozorov','03-Station-Park','04-Water-Tower','05-HaEmek-Park','06-Stadium','07-Beit-Shalom'].map(x=>'stages/'+x+'.webp'))
files.push('motion0.webp','motion1.webp','motion2.webp')
let freeze=0,c,img,P,t,stage,shots,fx,over,msg,until,sound=()=>{},winner
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},dot=(x,y,r,col,b=r)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,b,0,0,7);c.fill()},label=(s,x,y,size,col='#fff',align='center')=>{c.textAlign=align;c.font='italic bold '+size+'px Impact, sans-serif';c.lineWidth=size*.14;c.strokeStyle='#101129';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
function start(a,b,s){P=[a,b].map((i,j)=>({i,x:320+640*j,y:0,v:0,d:1-2*j,h:100,trail:100,e:100,st:0,cd:0,bones:0,items:[0,1,2].map(k=>380+90*k+j*(520-180*k))}));freeze=0;stage=s;t=0;shots=[];fx=[];over=false;until=0}
function hit(p,q,d,smoke=false){
let block=q.guard;freeze=block?2:d>=14?5:3; q.trail=q.trail||q.h; q.h=Math.max(0,q.h-(block?2:d));q.st=block?4:smoke?65:12;q.dizzy=smoke&&!block;q.cd=0;q.push=p.d*(block?3:d>15?14:6);q.e=Math.min(100,q.e+14)
fx.push({x:q.x-p.d*53,y:Math.max(180,396-q.y),n:10,color:block?'#8cf':colors[p.i]});sound('hit')
}
function step(inputs){
if(over)return
if(freeze>0){freeze--;return}
t++
for(let j=0;j<2;j++){
let p=P[j],q=P[1-j],i=p.i,k=inputs[j]||'',dist=Math.abs(q.x-p.x)
p.trail=Math.max(p.h,(p.trail||100)-.65);p.d=j?-1:1;p.e=Math.min(100,p.e+.32);p.y=Math.max(0,p.y+p.v);p.v=p.y?p.v-1:0
p.x+=p.push||0;p.push=(p.push||0)*.85
if(p.st>0){p.walk=0;p.st--;continue}
p.guard=k.includes('b')&&!p.cd&&!p.y
if(!p.cd&&!p.guard){
p.walk=+k.includes('r')-k.includes('l');p.x+=p.walk*5.6
if(k.includes('j')&&!p.y)p.v=21
let steal=i===1&&q.i===0&&p.bones===3
if(p.lock>0)p.lock--;if(!p.lock&&k.includes('s')&&(p.e>=60||steal)){
let type=steal?0:i
if(steal){q.lock=96;p.bones=0;shots=shots.filter(z=>z.type!==0)}else p.e-=60
p.cd=32;p.a=3;msg=steal?'DOG STEAL!':moves[i];until=t+52;sound('special')
shots.push({p,q,x:p.x+p.d*70,y:490-p.y,type,age:0,call:steal?60:0})
}else if(/[pk]/.test(k)){p.a=k.includes('k')?2:1;p.cd=p.a===1?20:30;sound('swing')}
}
if(p.cd){
p.cd--;if(p.cd<8)p.x+=3*(+k.includes("r")-k.includes("l"))
if(p.a<3&&p.cd===(p.a===1?14:20)&&dist<(p.a===1?245:295)&&Math.abs(p.y-q.y)<140)hit(p,q,p.a===1?9:14)
}
if(i===1&&q.i===0){p.items=p.items.filter(x=>{if(Math.abs(x-p.x)<40&&!p.y){p.bones++;sound('coin');return false}return true});if(!p.items.length&&!p.bones&&t%180===0)p.items=[350,630,930]}
}
let [a,b]=P;a.x=Math.max(115,Math.min(1010,a.x));b.x=Math.min(1165,Math.max(270,b.x))
if(b.x-a.x<226){
  if(a.walk>0)a.walk=0;if(b.walk<0)b.walk=0
  const mid=Math.max(233,Math.min(1047,(a.x+b.x)/2))
  a.x=mid-113;b.x=mid+113
}
shots=shots.filter(z=>{let {p,q,type}=z;if(z.call){z.call--;z.x=p.x+p.d*(55+z.call*6);z.y=564;if(!z.call)z.y=490;return true}z.age++;z.x+=p.d*[13,14,9,21,17,16,15,10,12][type];if(Math.abs(z.x-q.x)<80&&Math.abs(z.y-490+q.y)<165){hit(p,q,[24,21,14,18,20,22,23,20,29][type],type===2);return false}return z.x>0&&z.x<1280})
fx=fx.filter(f=>--f.n)
if(!a.h||!b.h||t>=3600){over=true;winner=a.h===b.h?'DRAW':names[a.h>b.h?a.i:b.i]+' WINS';sound('ko')}
}
function fighter(p){
let {i,x,y,d,cd,st}=p
const shadow=(i===8?117:94)-y*.12
dot(x,635,shadow,'#18143399',13)
dot(x,635,shadow*.77,'#1b1534bd',8)
c.save();c.translate(Math.round(x),635-y);c.scale(d,1)
if(!p.h){c.translate(135,0);c.rotate(-1.48)}
else if(st&&p.dizzy)c.rotate(.065*Math.sin(t*.22))
else if(!p.walk&&!cd&&!st&&!p.guard&&!y)c.scale(1,1+.012*Math.sin(t*.14+i))
pose(p)
c.restore()
if(st&&p.dizzy)for(let j=0;j<3;j++){
 const angle=t*.15+j*2.094
 label('★',x+55*Math.cos(angle),246+13*Math.sin(angle),25,'#ffe45e')
}
}
function draw(){
c.save()
c.drawImage(img[14+stage],-260-(P[0].x+P[1].x-1280)*.12,-12,1820,730)
box(0,0,1280,720,'#19163443')
const shade=c.createLinearGradient(0,0,0,720)
shade.addColorStop(0,'#090a20bd');shade.addColorStop(.23,'#16132a0a');shade.addColorStop(.74,'#281c3200');shade.addColorStop(1,'#1709217a')
box(0,0,1280,720,shade)
for(let p of P)if(p.i===1&&P.some(q=>!q.i))for(let x of p.items){let y=591+6*Math.sin(t/10+x);biscuit(x,y)}
P.forEach(fighter)
for(let z of shots){let {x,y,type:i,age}=z;c.save();c.translate(x,y);c.scale(z.p.d*(z.call?-1:1),1);if(z.call)biscuit((z.call*6),-30);let color=colors[i]
c.globalAlpha=1
if(i===0)c.drawImage(img[12],860,170,910,495,-124,-73+13*Math.sin(age*.3),235,128)
else if(i===2){for(let k=0;k<18;k++)dot(Math.cos(k+age*.09)*68,Math.sin(k*7)*65,34,'#86f95777')}
else{
for(let k=0;k<5;k++){
 c.globalAlpha=1-k*.16
 dot(-k*19,Math.sin(k+age*.4)*7,35-k*4,color,26-k*4)
}
c.globalAlpha=1;dot(0,0,23,'#fff9c8',16)
}
c.restore()}
for(const f of fx){
 c.save();c.translate(f.x,f.y);c.globalAlpha=f.n/10
 for(let k=0;k<9;k++){
  c.rotate(2*Math.PI/9);c.fillStyle=k%2?'#fff6bb':f.color
  c.beginPath();c.moveTo(0,-10);c.lineTo((k%2?38:60)+(10-f.n)*3,0);c.lineTo(0,10);c.fill()
 }
 dot(0,0,14,'white');c.restore()
}
c.restore()
hud()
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
function pose(p){
let {i,st,cd}=p,k=p.a===2,phase=k?7:6
let a=st&&!p.guard?8:p.guard?5:cd?(cd>(k?20:14)||cd<(k?11:8)?phase:k?2:1):p.y?7:p.walk?[0,3,0,4][Math.floor(t/7)%4]:0
let alt=a>2,r=i%3,h=[310,334,346,306,374,342,331,322,381][i],w=h*(i===4?.86:i===8?1.08:1)
let sx=[0,398,820,0,365,586,883,1180,1460][a],sw=[395,414,414,362,210,285,293,274,314][a],sy=alt?[0,298,595][r]:418*r,sh=alt?[296,294,289][r]:418
let X=heads[i][2*a]-sx,Y=heads[i][2*a+1]-sy
if(i===8){X+=[-1,0,0,18,0,0,0,0,-10][a];Y+=[0,0,0,5,1,2,0,2,-15][a]}

if(i===1)X+=4; if([4,5,7].includes(i))Y+=3
let size=alt?283:385,anchor=alt?[0,0,0,179,98,155,155,136,154][a]:[180,154,134][a]
let base=alt?sh-3:[389,400,409,405,405,407,403,400,405][i]
c.save();c.scale(w/size,h/size);c.translate(-anchor,-base)
c.drawImage(img[(alt?21:9)+Math.floor(i/3)],sx,sy,sw,sh,0,0,sw,sh)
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
 box(x,52,505*d,30,ink);box(x+4*d,56,497*d,22,'#952c43')
 box(x+4*d,56,p.trail*4.97*d,22,'#fff3de')
 box(x+4*d,56,p.h*4.97*d,22,p.h<25?'#ff6c35':gold)
 box(x+4*d,56,p.h*4.97*d,5,'#fff19c')
 for(let k=0;k<10;k++){
 box(x+d*k*29,89,d*27,12,ink)
 box(x+d*(k*29+2),91,d*23,8,p.e>=(k+1)*10?team:'#524969')}
 if(p.i===1&&P[1-j].i===0)type('TREATS '+p.bones+'/3',x+490*d,41,21,gold,j?'left':'right')
 }
 box(579,17,122,82,ink);box(579,95,122,4,gold)
 type(String(Math.ceil((3600-t)/60)).padStart(2,'0'),640,79,60,'white','center')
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
let low
function arcade(){
 const target=c
 if(!low){low=target.canvas.ownerDocument?document.createElement('canvas'):new target.canvas.constructor(512,288);low.width=512;low.height=288}
 c=low.getContext('2d');c.save();c.scale(.4,.4);draw();c.restore();c=target
 c.save();c.imageSmoothingEnabled=false;c.drawImage(low,0,0,1280,720);c.restore()
}
