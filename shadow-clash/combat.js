const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let cues=[]
function cue(ms,fn){cues.push(setTimeout(fn,ms))}
function stopFight(){
 cues.forEach(clearTimeout);cues=[]
 const grid=$('board')
 grid.inert=false
 grid.querySelector('.exchange')?.remove()
 grid.querySelectorAll('.engaged').forEach(cell=>cell.classList.remove('engaged'))
}
function battle(a,b,i,j,done){
 stopFight()
 const grid=$('board'),layer=document.createElement('div')
 layer.className='exchange'
 layer.setAttribute('aria-hidden','true')
 grid.inert=true
 grid.children[j].classList.add('engaged')
 grid.append(layer)
 const dx=j%7-i%7,dy=Math.floor(j/7)-Math.floor(i/7)
 const blast=b.t===4,won=outcome(a.t,b.t)>0
 const gear=won?a.t:b.t
 const duration=reduced()?280:1420
 function place(index,html){
  const node=document.createElement('div')
  node.style.left=index%7*100/7+'%'
  node.style.top=Math.floor(index/7)*100/6+'%'
  node.innerHTML=html
  layer.append(node)
  return node
 }
 const attack=place(i,figure(a.team,a.t,false)),guard=place(j,figure(b.team,b.t,false))
 const winner=won?attack:guard
 winner.style.zIndex=1
 const finish=()=>{stopFight();done?.()}
 cue(duration,finish)
 if(reduced())return
 // Keep both faces in frame, including fights at the corners.
 const col=k=>k%7,row=k=>Math.floor(k/7)
 const x=Math.max(1.22,Math.min(4.78,(col(i)+col(j))/2))
 const y=Math.max(1.06,Math.min(4.08,(row(i)+row(j))/2))
 const sign=(dx||dy)*(won?1:-1)
 const tint=blast?'#ff6824':['#ffb31c','#73ffbb','#45dcff'][gear]
 const pose=(x,y,s=1,r=0,opacity=1)=>({
  transform:`translate(${100*x}%,${100*y}%) rotate(${r}deg) scale(${s})`,opacity
 })
 const at=(k)=>pose(col(k)-x,row(k)-y)
 const run=(node,frames,duration,delay=0,easing='ease-out')=>
  node.animate(frames,{duration,delay,easing,fill:'both'})
 for(const actor of [attack,guard]){
  actor.style.left=x*100/7+'%'
  actor.style.top=y*100/6+'%'
  const dir=actor===winner?sign:-sign
  actor.firstChild.style.scale=dir+' 1'
  const part=(selector,frames,time,delay)=>run(actor.querySelector(selector),frames.map(transform=>({transform})),time,delay)
  part('.head',['none','translateY(6px) rotate(-10deg)','translateY(-4px) rotate(7deg)','rotate(-8deg)','none'],1070,80)
  part('.legs',['none','rotate(-24deg)','rotate(22deg)','rotate(-28deg)','none'],870,120)
  part('.arm',['none','rotate(60deg)','rotate(-35deg)','rotate(52deg)','none'],900,150)
  part('.weapon',['none','translate(-8px,-15px) rotate(-105deg)','translate(10px,-9px) rotate(-55deg)','translate(15px,4px) rotate(32deg)','none'],650,230)
  for(const blade of actor.querySelectorAll('.bladeA,.bladeB')){
   const angle=blade.matches('.bladeA')?25:-25
   run(blade,[0,-angle,angle,-angle,angle,0].map(a=>({transform:'rotate('+a+'deg)'})),510,370)
  }
 }
 run(layer,[{backgroundColor:'transparent'},{backgroundColor:'#08192d9c',offset:.17},{backgroundColor:'#08192d9c',offset:.78},{backgroundColor:'transparent'}],duration,0,'linear')
 const loser=won?guard:attack
 const wind=gear===0?-.65:gear===1?-.32:-.13
 const dash=gear===2 ? .32 : .02
 // Anticipation, airborne strike, brief contact hold, follow-through, landing.
 const track=(actor,keys)=>run(actor,keys.map(([ms,p])=>({...p,offset:ms/duration,easing:'ease-in-out'})),duration,0,'linear')
 track(winner,[
  [0,at(won?i:j)],[240,pose(-sign*.78,.06,1.45,-sign*8)],
  [420,pose(-sign*.84,.18,1.32,-sign*19)],
  [555,pose(-sign*.66,wind,1.63,-sign*25)],
  [675,pose(-sign*.36,-.04,1.53,sign*15)],
  [752,pose(-sign*.36,-.04,1.53,sign*15)],
  [925,blast?pose(-sign*.94,-.42,1.1,-sign*92):pose(sign*dash,-.23,1.48,sign*7)],
  [1110,blast?pose(-sign*1.3,.14,.2,-sign*180,0):pose(0,.08,1.35)],
  [duration,blast?pose(0,0,0,0,0):at(j)]
 ])
 track(loser,[
  [0,at(won?j:i)],[260,pose(sign*.69,0,1.4,sign*9)],
  [460,pose(sign*.45,-.16,1.48,-sign*14)],
  [655,pose(sign*.58,.04,1.36)],[752,pose(sign*.63,.07,1.22,sign*23)],
  [935,pose(sign*1.04,-.47,1.02,sign*104)],
  [1160,pose(sign*1.42,.29,.26,sign*221,0)]
 ])
 function effect(markup,z=3){
  const el=place(j,'<svg viewBox="0 0 100 100">'+markup+'</svg>')
  Object.assign(el.style,{left:x*100/7+'%',top:y*100/6+'%',zIndex:z})
  return el
 }
 const impact=sign*.32
 const ring=effect(`<circle cx="50" cy="50" r="43" fill="none" stroke="${tint}" stroke-width="5"/><circle cx="50" cy="50" r="39" fill="none" stroke="white" stroke-width="2"/>`)
 run(ring,[pose(impact,0,.2),pose(impact,0,blast?3.4:2.4,0,0)],410,660)
 const flash=effect(`<path fill="white" stroke="${tint}" stroke-width="4" d="M50 21L70 0L68 33L100 26L76 53L98 78L64 68L56 100L41 73L7 94L25 58L0 37L33 37L23 2Z"/>`)
 run(flash,[pose(impact,0,.1),pose(impact,0,blast?2:1.13,15),pose(impact,0,1.45,32,0)],230,650)
 if(!blast&&gear===2){
  for(const angle of [-43,43]){
   const slash=effect('<path fill="#40cfff" d="M-68 60Q50 12 168 60Q50 40 -68 60"/><path fill="white" d="M-68 60Q50 22 168 60Q50 35 -68 60"/>')
   run(slash,[pose(impact,0,.05,angle),pose(impact,0,1,angle),pose(impact,0,1.22,angle,0)],310,angle<0?536:678)
  }
 }else if(!blast&&gear===1){
  for(let k=0;k<3;k++){
   const ribbon=effect('<path fill="#fffce4" stroke="#75edbc" stroke-width="2" d="M-24 56Q50 98 124 24Q102 94 -24 74Z"/>')
   run(ribbon,[pose(-sign*.6,0,.15,-60),pose(impact,.33-k*.28,1.2,-8),pose(impact,-.5,1.4,23,0)],490,440+k*84)
  }
 }else{
  const cracks=effect('<path stroke="#ffe99c" stroke-width="4" fill="none" d="M50 54L26 65L32 71L-35 81M50 54L74 63L69 70L136 87M50 54L42 81L55 84L47 113"/>',0)
  run(cracks,[pose(impact,.26,.1),pose(impact,.26,1.2),pose(impact,.26,1.3,0)],500,655)
 }
 for(let k=0;k<18;k++){
  const angle=k*2.4,r=.76+(k%5)*.23
  const u=Math.cos(angle)*r,v=Math.sin(angle)*r
  const chip=effect(`<path fill="${k%3?tint:'white'}" d="M46 47L72 50L46 54L40 50Z"/>`)
  run(chip,[pose(impact,0,.22,angle*57),pose(impact+u*.62,v*.62,.97,angle*57),pose(impact+u,v+.32,.1,angle*57,0)],350+k%6*49,650+k%4*13)
 }
 grid.animate([0,-4,4,-2,2,0].map(n=>({transform:'translate('+n+'px,'+n/2+'px)'})),{duration:210,delay:663})
 cue(460,()=>beep(375))
 cue(650,()=>beep(blast?70:gear===2?1280:180))
 cue(745,()=>beep(gear===2?890:92))
}
function celebrate(winner,reason){
 const title=winner<0?'Draw':winner===me?'Victory!':'Defeat'
 const hero=winner<0?'':'<div class="champ">'+figure(winner,5,false)+'</div>'
 pop(title,hero+'<p>'+(winner<0?'':teams[winner]+' wins · ')+reason+'</p>',button('View board',()=>modal.close()),button('New game',leave,'primary'))
 if(winner<0)return
 const champ=modal.querySelector('.champ')
 champ.classList.add('team'+winner)
 const arms=[-1,1].map(s=>`<g transform="translate(${s<0?24:74},60) scale(${s},1)"><g class="fist"><path d="M0 0L15 -16" stroke="${winner?'#e74330':'#206ada'}" stroke-width="11"/><rect x="8" y="-27" width="16" height="16" rx="6"/></g></g>`).join('')
 champ.querySelector('.weapon').insertAdjacentHTML('beforeend',arms)
 if(reduced()||winner!==me)return
 for(let i=0;i<56;i++){
 const bit=document.createElement('i')
 bit.className='confetti'
 bit.style.background=['#f8a700','#db4930','#378ced','#67ae55'][i%4]
 bit.style.left=Math.random()*99+'%'
 modal.append(bit)
 bit.animate([{transform:'translateY(-15px)'},{transform:'translateY(480px) rotate(640deg)'}],{duration:1450+Math.random()*1300,delay:Math.random()*800,iterations:2})
 }
 if(winner===me)[440,554,659,880].forEach((n,i)=>cue(i*155,()=>beep(n)))
}
