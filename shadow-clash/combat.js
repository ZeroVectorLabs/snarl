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
 const duration=reduced()?280:1180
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
 if(dx<0)attack.firstChild.style.scale='-1 1'
 if(dx>0)guard.firstChild.style.scale='-1 1'
 const finish=()=>{stopFight();done?.()}
 cue(duration,finish)
 if(reduced())return
 const pose=(dist,size,angle=0,opacity=1)=>({
  transform:'translate('+dx*dist+'%,'+dy*dist+'%) rotate('+angle+'deg) scale('+size+')',opacity
 })
 function animate(node,frames){
  node.animate(frames,{duration,easing:'linear',fill:'both'})
 }
 animate(attack,[pose(0,1),pose(-10,1.18,-12),pose(56,1.28,13),
  won?pose(50,1.2):pose(15,.92,-30),won?pose(92,1.09):pose(-12,.1,-95,0),
  won?pose(100,1):pose(-12,0,0,0)])
 animate(guard,[pose(0,1),pose(4,1.15,9),pose(0,1.16,-9),
  won||blast?pose(21,.85,30):pose(-15,1.26),won||blast?pose(32,.1,90,0):pose(0,1.1),
  won||blast?pose(32,0,0,0):pose(0,1)])
 const weapon=winner.querySelector('.weapon')
 weapon?.animate([{transform:'rotate(-30deg)'},{transform:'rotate(32deg)'},{transform:'rotate(0)'}],{duration:460,delay:230})
 const strikes=[
  '<path d="M12 42L36 10L74 14L90 56L63 81L21 72Z" fill="#657591" stroke="#243450" stroke-width="5"/><path d="M12 42L36 10L74 14L54 43Z" fill="#dae6ee"/>',
  '<path d="M6 44Q52 1 94 42L79 69Q50 45 16 80Z" fill="#fffade" stroke="#ca9045" stroke-width="4"/><path d="M25 44Q52 26 77 42" fill="none" stroke="#ebad50" stroke-width="4"/>',
  '<path d="M6 7L55 41L97 4L61 52L95 94L49 61L6 93L38 50Z" fill="white" stroke="#56eaff" stroke-width="3"/>'
 ]
 const burst=place(j,'<svg viewBox="0 0 100 100"><path fill="#ff9221" stroke="#fff196" stroke-width="3" d="M50 22L64 0L67 33L99 20L77 51L100 75L65 69L58 100L42 73L8 92L26 57L0 39L33 37L24 4Z"/>'+(blast?'<circle cx="50" cy="50" r="28" fill="#fffddd"/>':strikes[gear])+'</svg>')
 burst.style.zIndex=2
 burst.animate([pose(-22,.1,0,0),pose(-22,blast?1.75:1.32,-9),pose(-22,1.03,9),pose(-22,1.45,16,0)],{delay:390,duration:440,fill:'both'})
 cue(410,()=>beep(blast?75:gear===2?1250:210))
 cue(530,()=>beep(105))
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
