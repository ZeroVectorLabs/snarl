const marks=[
'M3 16L5 8L11 4L18 6L22 15L17 20H8Z M5 8L12 10L18 6 M12 10L14 16L22 15 M14 16L8 20',
'M5 3H15L20 8V21H5Z M15 3V9H20 M9 12H16 M9 16H16',
'M5 3L16 16 M19 3L8 16 M9 18A3 3 0 1 1 3 18A3 3 0 1 1 9 18 M21 18A3 3 0 1 1 15 18A3 3 0 1 1 21 18',
'M5 22V3 M5 4Q9 1 14 5L21 4V14Q16 17 12 14L5 13Z',
'M15 14A6.5 6.5 0 1 1 8 9L11 7L16 11Z M14 8Q14 3 19 5 M19 2V8 M16 5H22',
'M7 8C7 1 18 1 17 8C17 12 12 11 12 15 M12 19V20']
const names=['Rock','Paper','Scissors','Flag','Trap','Unknown'],teams=['Ninja','Samurai'],modal=$('modal')
let difficulty='Medium'
let duel,board,me,phase,turn,selected,peer,link,timer,roomTimer,muted=false,audio,round,remoteReady
function beep(freq=520){
 if(muted)return
 try{audio??=new AudioContext();audio.resume()
 const osc=audio.createOscillator(),amp=audio.createGain()
 osc.type='triangle';osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*.6,audio.currentTime+.15)
 amp.gain.value=.14;amp.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
 osc.connect(amp).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.2)}catch{}
}
function army(team){
 let a=[0,0,0,0,1,1,1,1,2,2,2,2,3,4]
 do{for(let i=13;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}while(a.indexOf(3)<7)
 return a.map(t=>({t,team}))
}
function reset(side=0){
 stopFight();duel=null;clearTimeout(timer);me=side;phase='setup';turn=0;round=1;selected=null;remoteReady=false
 board=[...army(1-me).reverse(),...Array(14).fill(null),...army(me)]
 render()
}
function note(msg){$('note').textContent=msg}
function button(label,fn,cls=''){
 let b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;return b
}
function adjacent(a,b){return Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7))===1}
function legal(a,b,side){return board[a]?.team===side&&board[a].t<3&&b>=0&&b<42&&adjacent(a,b)&&board[b]?.team!==side}
function render(msg,hit){
 const grid=$('board');grid.replaceChildren()
 const setup=phase==='setup',play=phase==='play'&&turn===me
 board.forEach((p,i)=>{
 const own=p?.team===me,show=p&&(own||p.seen||phase==='end')?p.t:5
 const pick=own&&(setup||play&&p.t<3),target=play&&selected!==null&&legal(selected,i,me)
 const b=button('',()=>choose(i),'cell '+((i)%2?'alt ':'')+(p?(p.team?'red ':'blue '):'')+(selected===i?'selected ':'')+(pick?'pick ':'')+(target?'target ':'')+(i===hit?'hit':''))
 b.setAttribute('aria-label',(p?teams[p.team]+' '+names[show]:'Empty')+' '+('ABCDEFG'[i%7])+(1+Math.floor(i/7)))
 if(p)b.innerHTML=figure(p.team,show,own)
 grid.append(b)
 })
 for(const side of [0,1]){
 let panel=$(side?'right':'left'),n=board.filter(p=>p?.team===side).length
 panel.style.color=side?'var(--b)':'var(--a)'
 panel.innerHTML=teams[side].toUpperCase()+'<small>'+(side===me?'YOU':link?'RIVAL':'CPU · '+difficulty)+' · '+n+'/14</small><div class="count">'+Array.from({length:14},(_,i)=>'<b class="'+(i<n?'':'dim')+'"></b>').join('')+'</div>'

 }
 note(msg||(setup?(selected===null?'Tap any unit to choose its gear':'Choose another piece to swap with '+names[board[selected].t]):phase==='waiting'?'Waiting for your friend to ready up…':turn===me?'Your turn · '+(selected===null?'Select a fighter':names[board[selected].t]+' selected'):'Opponent’s turn…'))
 let a=$('actions');a.replaceChildren()
 if(setup){
 a.append(button('Random',()=>{board.splice(28,14,...army(me));selected=null;beep();render()}),button(link?'Ready':'Play CPU',link?start:chooseDifficulty,'primary'))
 if(!link)a.append(button('Online',lobby,'online'))
 }
 statusPanel()
 if(link||!setup)a.append(button(phase==='end'?'New game':link?'Leave':'Restart',()=>phase==='end'?leave():confirmExit()))
}
function choose(i){
 if(phase==='setup'&&i>=28){
 const unit=board[i]
 const equip=t=>{
 if(t>=3){
 const j=board.findIndex(p=>p?.team===me&&p.t===t)
 ;[board[i],board[j]]=[board[j],board[i]]
 }else if(unit.t>=3){
 const j=board.findIndex(p=>p?.team===me&&p.t<3)
 board[j].t=unit.t;unit.t=t
 }else unit.t=t
 modal.close();beep();render()
 }
 pop('Choose gear','<p>'+('ABCDEFG'[i%7])+(1+Math.floor(i/7))+' · '+names[unit.t]+'</p>',...gearButtons(5,equip,unit.t))
 const info=document.createElement('p')
 info.textContent=unit.t>=3?'Choosing a weapon moves this '+names[unit.t].toLowerCase()+' to the first fighter.':'Choosing Flag or Trap swaps its position with this fighter.'
 modal.append(info,closeBtn())
 }else if(phase==='play'&&turn===me){
 if(selected!==null&&legal(selected,i,me)){
 if(link)link.send({move:[41-selected,41-i],round})
 move(selected,i)
 }else if(board[i]?.team===me){
 if(board[i].t>2)return note(names[board[i].t]+' stays in place')
 selected=selected===i?null:i;beep();render()
 }}
}
function chooseDifficulty(){
 pop('CPU difficulty','<p>Choose your opponent’s skill level.</p>',
  ...['Easy','Medium','Hard'].map(level=>button(level,()=>{
   difficulty=level
   modal.close()
   start()
  },level===difficulty?'primary':'')),closeBtn())
}
function start(){
 beep(850);selected=null
 if(link){phase='waiting';link.send({army:board.slice(28).reverse().map(p=>p.t)})}
 if(!link||remoteReady)phase='play'
 render()
}
function moves(side){
 const list=[]
 board.forEach((p,i)=>{if(p?.team===side)for(let j of [i-7,i+7,i-1,i+1])if(legal(i,j,side))list.push([i,j])})
 return list
}
function outcome(a,b){return b===3?1:b===4?-1:a===b?0:(a-b+3)%3===1?1:-1}
function gearButtons(n,fn,current){
 return names.slice(0,n).map((name,t)=>{
 let b=button(name,()=>fn(t),'gear'+(current===t?' current':''))
 b.insertAdjacentHTML('afterbegin','<svg class="badge m'+t+'" viewBox="0 0 24 24"><path d="'+marks[t]+'"/></svg>')
 return b
 })
}
function resolveDuel(){
 if(duel.own==null||duel.rival==null)return
 const {i,j,own,rival}=duel
 board[i].t=turn===me?own:rival
 board[j].t=turn===me?rival:own
 modal.close();duel=null;phase='play';move(i,j)
}
function standoff(i,j){
 phase='duel';selected=null;duel={i,j,rival:link?null:Math.floor(Math.random()*3)}
 board[i].seen=board[j].seen=true
 render('Standoff · Choose new gear')
 const pick=t=>{
 duel.own=t
 if(link)link.send({pick:t,round})
 pop('Locked in','<p>Waiting for your friend…</p>',button('Leave match',leave))
 resolveDuel()
 }
 pop('Standoff', '<p>'+names[board[i].t]+' vs '+names[board[j].t]+'. Both fighters survive.<br>Choose new gear in secret.</p>',...gearButtons(3,pick))
}
function move(i,j){
 let a=board[i],b=board[j],result=b?outcome(a.t,b.t):1,msg=''
 if(!result)return standoff(i,j)
 board[i]=null;selected=null;round++
 if(b){
 a.seen=b.seen=true
 msg=b.t===3?'Flag captured!':b.t===4?'Trap sprung! Both fall':['Rock crushes Scissors','Paper covers Rock','Scissors cut Paper'][result>0?a.t:b.t]
 }
 if(result>0)board[j]=a
 else if(b.t===4)board[j]=null
 beep(b?155:390)
 turn=1-turn
 const next=moves(turn),other=moves(1-turn)
 if(b?.t===3||!next.length||!other.length||round>300){
 let winner=b?.t===3?a.team:!next.length&&!other.length?-1:!next.length?1-turn:!other.length?turn:-1
 phase='end';render((winner<0?'Draw':winner===me?'Victory!':'Defeat')+' · '+(b?.t===3?'Flag captured':round>300?'Turn limit':'No moves left'),j);const finish=()=>celebrate(winner,b?.t===3?'Flag captured':round>300?'Turn limit':'No moves left');if(b)battle(a,b,i,j,finish);else finish();return
 }
 render((msg?msg+' · ':'')+(turn===me?'Your turn':'Opponent’s turn…'),j)
 if(b)battle(a,b,i,j)
 if(!link&&turn!==me){
 const score=([i,j])=>{
 if(difficulty==='Easy')return Math.random()+(board[j] ? .25 : 0)
 if(difficulty==='Hard'){
  const fighter=board[i],target=board[j]
  let value=Math.random()+Math.floor(j/7)-Math.floor(i/7)
  if(target)value+=target.seen?outcome(fighter.t,target.t)*16:5
  // Evaluate the next exchange using only revealed opponents.
  board.forEach((enemy,k)=>{
   if(enemy?.team!==me||!adjacent(j,k))return
   value+=enemy.seen?outcome(fighter.t,enemy.t)*4:-.6
  })
  return value
 }
 let p=board[j],v=Math.random()*4+Math.floor(j/7)-Math.floor(i/7)
 if(p)v+=p.seen?outcome(board[i].t,p.t)*9:4
 return v}
 const best=next.map(m=>[score(m),m]).sort((a,b)=>b[0]-a[0])[0][1]
 timer=setTimeout(()=>move(...best),b?1650:950)
 }
}
function pop(title,body,...buttons){
 modal.innerHTML='<h2>'+title+'</h2>'+body
 modal.append(...buttons);if(!modal.open)modal.showModal()
}
const closeBtn=()=>button('Back',()=>modal.close())
$('help').onclick=()=>{pop('How to play','<p>Capture the enemy flag or leave your rival with no legal moves. Ninjas go first.</p><p>Tap a unit to choose its gear or relocate the flag or trap. Random reshuffles your entire army. On your turn, move one fighter one square horizontally or vertically. Move onto a rival to attack.</p><i>Rock beats Scissors<br>Scissors beat Paper<br>Paper beats Rock</i><p>On a tie, both players choose new gear until one wins. The survivor keeps the new gear. A trap takes its attacker with it. Flags and traps cannot move. Battle survivors stay revealed.</p><p>A match ends in a draw after 300 moves.</p>',closeBtn());const home=document.createElement('a')
 home.className='world-home'
 home.href='../#games'
 home.textContent="← Levi's World"
 modal.append(home)
}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'×':'FX';beep()}
function confirmExit(){pop('End match?',link?'Your friend will be disconnected.':'Your formation will reset.',closeBtn(),button('End match',leave,'primary'))}
function leave(){
 clearTimeout(roomTimer);let old=peer;peer=link=null;old?.destroy();modal.close();reset()
}
function lobby(){
 pop('Online duel','<p>Create a room or enter your friend’s code.</p><div id="create"></div><p>— OR —</p><input maxlength="6" id="join" placeholder="CODE" aria-label="Room code" autocomplete="off"><span id="go"></span><p id="error"></p>',closeBtn())
 $('create').append(button('Create room',()=>connect(),'primary'))
 const join=()=>{let code=$('join').value.trim().toUpperCase();if(/^[A-Z0-9]{6}$/.test(code))connect(code);else $('error').textContent='Enter six letters or numbers.'}
 $('go').append(button('Join',join,'online'));$('join').onkeydown=e=>{if(e.key==='Enter')join()}
}
function fail(message){leave();pop('Connection ended','<p>'+message+'</p>',closeBtn(),button('Online',lobby,'primary'))}
function connect(code){
 if(typeof Peer==='undefined')return fail('Reload the game to enable online play.')
 const host=!code
 if(host)code=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')
 const id='shadowclash-zvl-v3-'+code
 pop('Connecting','<p>Opening room…</p>',button('Cancel',leave))
 const local=peer=host?new Peer(id):new Peer()
 let pending
 const timeout=()=>{clearTimeout(roomTimer);roomTimer=setTimeout(()=>{if(peer===local)fail('Could not connect. Check the code and try another network if needed.')},25000)}
 timeout()
 local.on('error',e=>{if(peer===local&&!link)fail(e.type==='peer-unavailable'?'Room not found. Check the code with your friend.':'Room unavailable. Please try again.')})
 local.on('open',()=>{
 if(peer!==local)return
 if(!host)return accept(local.connect(id,{reliable:true}))
 clearTimeout(roomTimer)
 pop('Room code','<div id="code">'+code+'</div><p>Send this code to your friend.<br>Waiting for them to join…</p>',button('Copy code',async e=>{try{await navigator.clipboard.writeText(code);e.target.textContent='Copied'}catch{e.target.textContent='Select code above'}},'primary'),button('Cancel',leave))
 })
 local.on('connection',c=>host?accept(c):c.close())
 function accept(c){
 if(pending||peer!==local)return c.close()
 pending=c;timeout()
 c.on('open',()=>{
 if(peer!==local)return
 clearTimeout(roomTimer);link=c;modal.close();reset(host?0:1);note('Connected · Tap a unit to change gear')
 })
 c.on('data',data=>{
 if(link!==c)return
 let a=data?.army,m=data?.move
 if(Array.isArray(a)&&!remoteReady&&a.length===14&&a.every(t=>Number.isInteger(t)&&t>=0&&t<=4)&&[0,1,2,3,4].every(t=>t<3||a.filter(x=>x===t).length===1)){
 board.splice(0,14,...a.map(t=>({t,team:1-me})));remoteReady=true
 if(phase==='waiting'){phase='play';render()}else note('Opponent ready · Set your formation')
 }else if(duel&&duel.rival==null&&data?.round===round&&[0,1,2].includes(data.pick)){
 duel.rival=data.pick;resolveDuel()
 }else if(phase==='play'&&turn!==me&&data?.round===round&&Array.isArray(m)&&m.length===2&&m.every(Number.isInteger)&&legal(...m,turn))move(...m)
 else fail('Game states differ. Start a new room.')
 })
 const lost=()=>{if(peer===local&&phase!=='end')fail('Your friend disconnected. Create a new room to play again.')}
 c.on('close',lost);c.on('error',lost)
 }
}
modal.oncancel=e=>{if(duel)e.preventDefault();else if(peer&&!link){e.preventDefault();leave()}}
reset()
