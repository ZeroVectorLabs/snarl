const edge=[[20,68],[34,34],[68,20],[892,20],[926,34],[940,68],[940,552],[926,586],[892,600],[68,600],[34,586],[20,552]]
function inside(x,y){
 let on=false
 for(let i=0,j=edge.length-1;i<edge.length;j=i++){
  const [a,b]=edge[i],[c,d]=edge[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)on=!on
 }
 return on
}
// Each quadrant gets a pair from both teams. Share the seed over the room.
function lineup(seed=1){
 let state=seed>>>0
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 function shuffle(items){
  for(let i=items.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
 }
 const slots=[[],[]]
 for(let q=0;q<4;q++){
  const first=random()<.5?0:1
  for(let i=0;i<4;i++){
   const col=(q%2)*2+i%2,row=(q>>1)*2+(i>>1)
   const x=[147,364,596,813][col]+Math.round(random()*96-48)
   const y=[117,248,372,503][row]+Math.round(random()*16-8)
   slots[(first+i%2+(i>>1))%2].push({x,y})
  }
 }
 const units=[]
 for(let team=0;team<2;team++){
  shuffle(slots[team]).forEach(({x,y},i)=>{
   const r=[44,50,50,44,43,42,42,43][i]
   units.push({id:units.length,team,x,y,homeX:x,homeY:y,r,vx:0,vy:0,m:(r/35)**2,alive:true})
  })
 }
 return units
}
const rails=[]
for(const y of [22,598])for(const x of [170,601])rails.push({x,y,w:189,h:0})
for(const x of [22,938])rails.push({x,y:189,w:0,h:242})
function bank(p,event){
 for(const rail of rails){
  const dx=p.x-Math.max(rail.x,Math.min(rail.x+rail.w,p.x))
  const dy=p.y-Math.max(rail.y,Math.min(rail.y+rail.h,p.y))
  const radius=p.r+10,d2=dx*dx+dy*dy
  if(d2>=radius*radius||d2===0)continue
  const d=Math.sqrt(d2),nx=dx/d,ny=dy/d
  const v=p.vx*nx+p.vy*ny
  p.x+=nx*(radius-d);p.y+=ny*(radius-d)
  if(v<0){
   p.vx-=1.84*v*nx;p.vy-=1.84*v*ny
   if(v< -1)event?.('hit',p.x-nx*p.r,p.y-ny*p.r,-v)
  }
 }
}
// Normalize pulls before sending them so screen size never changes a replay.
const FULL_POWER=155
function powerPercent(x,y){
 return Math.min(100,Math.round(Math.hypot(x,y)*100/FULL_POWER))
}
function pullShot(dx,dy,room){
 const distance=Math.hypot(dx,dy)
 if(distance<8)return {x:0,y:0}
 const fullDrag=Math.min(96,Math.max(12,room*.8))
 const strength=Math.min(1,(distance-7)/(fullDrag-7))
 const scale=FULL_POWER*strength/distance
 return {x:dx*scale,y:dy*scale}
}
function launch(p,x,y){
 const scale=10.8/Math.max(FULL_POWER,Math.hypot(x,y))/Math.sqrt(p.m)
 p.vx=x*scale;p.vy=y*scale
}
function tick(units,event){
 const active=units.filter(p=>p.alive)
 for(const p of active){p.x+=p.vx;p.y+=p.vy}
 for(const a of active)for(const b of active){
  if(a.id>=b.id)continue
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,overlap=a.r+b.r-d
  if(overlap<=0)continue
  dx/=d;dy/=d
  const speed=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy,total=a.m+b.m
  for(const [p,k] of [[a,-b.m/total],[b,a.m/total]]){
   p.x+=dx*k*overlap;p.y+=dy*k*overlap
   if(speed>0){p.vx+=1.91*speed*dx*k;p.vy+=1.91*speed*dy*k}
  }
  if(speed>1)event?.('hit',a.x+dx*a.r,a.y+dy*a.r,speed)
 }
 for(const p of active){
  bank(p,event)
  if(!inside(p.x,p.y)){p.alive=false;p.out=true;event?.('splash',p.x,p.y,p.team);continue}
  const speed=Math.hypot(p.vx,p.vy)
  const drag=speed>.11?.994-.058/speed:0
  p.vx*=drag;p.vy*=drag
 }
 return active.some(p=>p.alive&&(p.vx||p.vy))
}
// Each knockout belongs to the launched float, including chain reactions.
// Resolve only after all collisions, before scoring or checking for a winner.
function resolveRescues(units,shooter,enabled){
 const fallen=units.filter(p=>p.out)
 if(!fallen.length)return []
 const revived=[]
 if(enabled){

  for(const p of units){
   if(p.heldBy==null||!units[p.heldBy].out)continue
   const home={x:p.homeX,y:p.homeY}
   const free=(x,y)=>units.every(q=>!q.alive||(q.x-x)**2+(q.y-y)**2>=(q.r+p.r+6)**2)
   let spot=home
   if(!free(home.x,home.y)){
    let best=Infinity
    for(let x=86;x<=874;x+=18)for(let y=86;y<=534;y+=18){
     const d=(home.x-x)**2+(home.y-y)**2
     if(d<best&&free(x,y)){best=d;spot={x,y}}
    }
   }
   Object.assign(p,{alive:true,x:spot.x,y:spot.y,vx:0,vy:0,heldBy:null})
   revived.push(p)
  }
 }
 for(const p of fallen){
  p.out=false
  p.heldBy=enabled&&shooter.alive&&p.team!==shooter.team?shooter.id:null
 }
 return revived
}
function plan(units,rescue=false,difficulty='Medium'){
 const hard=difficulty==='Hard'
 const offsets=hard?[0,.062,-.062,.14,-.14]:[0,.062,-.062]
 const powers=hard?[.48,.65,.76,.85]:[.65,.85]
 const shooters=units.filter(p=>p.team&&p.alive)
 const targets=units.filter(p=>!p.team&&p.alive)
 if(difficulty==='Easy'){
  const pick=list=>list[Math.floor(Math.random()*list.length)]
  const p=pick(shooters),t=pick(targets)
  const angle=Math.atan2(t.y-p.y,t.x-p.x)+(Math.random()-.5)*.28
  const power=FULL_POWER*(.48+Math.random()*.22)
  return {id:p.id,x:Math.cos(angle)*power,y:Math.sin(angle)*power}
 }
 let best=-Infinity,choice
 for(const p of shooters)for(const t of targets){
  const angle=Math.atan2(t.y-p.y,t.x-p.x)
  for(const offset of offsets)for(const strength of powers){
   const power=FULL_POWER*strength
   let x=Math.cos(angle+offset)*power,y=Math.sin(angle+offset)*power
   const test=units.map(s=>({...s}))
   launch(test[p.id],x,y)
   for(let k=0;k<240&&tick(test);k++);
   resolveRescues(test,test[p.id],rescue)
   const score=test.reduce((n,s)=>n+(s.team?1:-1)*(s.alive?100-Math.hypot(s.x-480,s.y-300)/26:0),0)+Math.random()*(hard?1:10)
   if(score>best){best=score;choice={id:p.id,x,y}}
  }
 }
 return choice
}
