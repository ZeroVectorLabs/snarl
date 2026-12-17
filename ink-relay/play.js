'use strict'
const view=document.querySelector('section'), statusLine=document.querySelector('#status')
const deck=['A vampire at the dentist','A crab playing piano','A moon made of pizza','A cactus giving hugs','A snail driving a race car','A robot walking a goldfish','A ghost on roller skates','A dragon baking cupcakes','A shark in a bathtub','An elephant hiding behind a tree','A pirate chasing a butterfly','A penguin taking a selfie','A banana on a surfboard','A frog lifting weights','A giraffe in a raincoat','A wizard washing socks']
const inks=['#271d3b','#ed405a','#ffac16','#008e77','#4754ef','#ffffff']
const players=[]
let peer,code,phase='lobby',books,step,book,page,round=0,timeout
const clean=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
function show(html){
  statusLine.textContent=''
  view.innerHTML=html
}
function button(label,action,parent=view){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=action
  parent.append(b)
  return b
}
function exit(){button('Leave room',()=>location.replace(location.pathname))}
function fail(reason){
  view.classList.remove('task')
  clearTimeout(timeout)
  peer?.destroy()
  show('<h2>'+reason+'</h2>')
  exit()
}
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
function connect(name){
  document.body.classList.remove('joining')
  if(name){
    document.body.classList.add('controller')
    // Optional enhancement. Some browsers require fullscreen or lack lock().
    try{screen.orientation?.lock?.('landscape')?.catch(()=>{})}catch{}
  }
  show('<h2>Connecting…</h2>')
  exit()
  timeout=setTimeout(()=>fail('Couldn’t connect. Check the code and network.'),25000)
  const id='levi-ink-v1-'+code
  peer=new Peer(name?id+'-'+randomCode():id)
  peer.on('error',err=>{
    if(err.type==='webrtc' && !name) return
    fail('Connection failed. Check the room code and try again.')
  })
  peer.on('disconnected',()=>{if(!peer.destroyed)peer.reconnect()})
  if(!name) peer.on('connection',accept)
  peer.on('open',()=>{
    if(!name){clearTimeout(timeout);lobby();return}
    const link=peer.connect(id,{reliable:true,metadata:{name}})
    link.on('data',msg=>{clearTimeout(timeout);phone(msg,link)})
    link.on('close',()=>{if(!peer.destroyed)fail('Room closed or unavailable.')})
  })
}
function accept(link){
  const p={link}
  link.on('open',()=>{
    const name=link.metadata?.name
    if(phase!=='lobby'||players.length>=8||typeof name!=='string'||!name.trim()||name.length>18){
      link.send({type:'closed'})
      setTimeout(()=>link.close(),1500)
      return
    }
    p.name=name.trim()
    players.push(p)
    lobby()
  })
  link.on('data',msg=>{
    if(phase!=='play'||!players.includes(p)||p.done||msg?.turn!==round+'-'+step)return
    const value=msg.value
    if(step%2 ? typeof value!=='string'||!value.trim()||value.length>90 : !valid(value))return
    p.done=true
    assigned(p).push({name:p.name,value})
    link.send({type:'wait'})
    if(players.every(q=>q.done)){
      if(++step<players.length)deal()
      else{
        phase='reveal'
        broadcast({type:'watch'})
        book=page=0
        reveal()
      }
    }else progress()
  })
  link.on('close',()=>{
    if(!players.includes(p))return
    players.splice(players.indexOf(p),1)
    if(phase!=='reveal')lobby(phase==='play'?p.name+' left. Start a fresh round.':'')
  })
}
function broadcast(msg){players.forEach(p=>p.link.send(msg))}
function inviteQR(url){
  const cells=roomMatrix(url)
  const qr=document.createElement('canvas')
  // Four white modules around each edge keep the pattern scannable.
  const scale=7
  qr.width=qr.height=(cells.length+8)*scale
  qr.setAttribute('aria-label','Scan to join room '+code)
  const ctx=qr.getContext('2d')
  ctx.fillStyle='white'
  ctx.fillRect(0,0,qr.width,qr.height)
  ctx.fillStyle='black'
  cells.forEach((row,y)=>row.forEach((dark,x)=>{
    if(dark)ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)
  }))
  return qr
}
function lobby(note=''){
  phase='lobby'
  const url=location.origin+location.pathname+'?room='+code
  show(`<div id="invite"><div><small>Join on each phone</small>
    ${clean(location.host+location.pathname)}<h1 id="code">${code}</h1></div></div>
    <article>${players.length} / 8 joined<br>${players.map(p=>clean(p.name)).join(' · ')}</article>`)
  try{
    view.querySelector('#invite').prepend(inviteQR(url))
    view.querySelector('small').textContent='Scan to join or enter the code'
  }catch(error){
    console.warn('QR unavailable. Use the room code or copy invite.',error)
  }
  broadcast({type:'lobby'})
  button('Copy invite',async()=>{try{await navigator.clipboard.writeText(url);statusLine.textContent='Copied!'}catch{statusLine.textContent=url}})
  button(players.length<3?'Need 3 players':'Start round',()=>{
    const pool=deck.slice()
    books=players.map(()=>[{name:'Original prompt',value:pool.splice(Math.floor(Math.random()*pool.length),1)[0]}])
    round++
    step=0
    phase='play'
    deal()
  }).disabled=players.length<3
  exit()
  statusLine.textContent=note
}
// Rotate one seat each turn. Only the previous entry crosses the wire.
function assigned(p){return books[(players.indexOf(p)+players.length-step)%players.length]}
function deal(){
  for(const p of players){
    p.done=false
    p.link.send({type:'task',turn:round+'-'+step,label:'Turn '+(step+1)+' / '+players.length,value:assigned(p).at(-1).value})
  }
  progress()
}
function progress(){
  show('<small>Turn '+(step+1)+' / '+players.length+'</small><h1>'+(step%2?'Describe':'Draw')+'</h1><p>Check your phones</p>'+players.map(p=>'<article>'+clean(p.name)+(p.done?' ✓':' …')+'</article>').join(''))
  button('Cancel round',()=>{if(confirm('Discard this round?'))lobby()})
}
function reveal(){
  const entries=books[book], entry=entries[page]
  show('<small>Chain '+(book+1)+' / '+books.length+' · '+(page+1)+' of '+entries.length+'</small><h2>'+clean(entry.name)+'</h2>')
  display(entry.value)
  if(page) view.insertAdjacentHTML('beforeend','<p>Started with “'+clean(entries[0].value)+'”</p>')
  if(page||book)button('Back',()=>{if(--page<0)page=books[--book].length-1;reveal()})
  if(page+1<entries.length)button('Reveal next',()=>{page++;reveal()})
  else if(book+1<books.length)button('Next chain',()=>{book++;page=0;reveal()})
  else button('Play again',()=>lobby())
}
function valid(paths){
  return Array.isArray(paths)&&paths.length>0&&paths.length<=300&&paths.some(s=>s?.[0]!==5)&&paths.every(s=>
    Array.isArray(s)&&s.length>=3&&s.length<=2001&&s.length%2===1&&Number.isInteger(s[0])&&inks[s[0]]&&s.every(n=>Number.isInteger(n)&&n>=0&&n<=600))
}
function canvas(){
  const el=document.createElement('canvas')
  el.width=el.height=600
  view.append(el)
  return el
}
function paint(el,paths){
  const ctx=el.getContext('2d')
  ctx.clearRect(0,0,600,600)
  ctx.lineCap=ctx.lineJoin='round'
  for(const s of paths){
    ctx.strokeStyle=inks[s[0]]
    ctx.lineWidth=s[0]===5?36:10
    ctx.beginPath()
    if(s.length===3){
      ctx.arc(s[1],s[2],ctx.lineWidth/2,0,Math.PI*2)
      ctx.fillStyle=ctx.strokeStyle
      ctx.fill()
      continue
    }
    ctx.moveTo(s[1],s[2])
    for(let i=3;i<s.length;i+=2)ctx.lineTo(s[i],s[i+1])
    ctx.stroke()
  }
}
function display(value){
  if(typeof value==='string')view.insertAdjacentHTML('beforeend','<article><h2>'+clean(value)+'</h2></article>')
  else paint(canvas(),value)
}
function phone(msg,link){
  view.classList.toggle('task',msg.type==='task')
  if(msg.type!=='task'){
    show('<h2>'+({closed:'Room full or already playing',lobby:'You’re in!',wait:'Sent!',watch:'Time for the reveal!'})[msg.type]+'</h2><p>Look at the shared screen.</p>')
    exit()
    return
  }
  const draw=typeof msg.value==='string'
  show('<small>'+clean(msg.label)+'</small><h2>'+(draw?'Draw this without words':'What do you see?')+'</h2>')
  const panel=document.createElement('div')
  panel.className=draw&&msg.value.length>40?'panel long':'panel'
  if(draw){
    if(msg.value.length>40)view.querySelector('small').append(' · Draw')
    display(msg.value)
  }
  panel.append(...view.children)
  view.append(panel)
  if(!draw)display(msg.value)
  const send=value=>link.send({turn:msg.turn,value})
  if(!draw){
    const input=document.createElement('input')
    input.placeholder='Your description'
    input.maxLength=90
    input.enterKeyHint='send'
    const form=document.createElement('form')
    form.append(input)
    button('Send guess',null,form)
    form.onsubmit=e=>{
      e.preventDefault()
      if(input.value.trim()){input.blur();send(input.value.trim())}
      else input.focus()
    }
    panel.append(form)
    return
  }
  const el=canvas(), paths=[]
  let ink=0,active=null
  const tools=document.createElement('div')
  tools.id='tools'
  const actions=document.createElement('div')
  actions.className='actions'
  panel.append(tools,actions)
  inks.forEach((color,i)=>{
    const b=button(i===5?'⌫':'',()=>{
      ink=i
      tools.querySelector('.chosen').classList.remove('chosen')
      b.classList.add('chosen')
    },tools)
    b.style.background=color
    b.ariaLabel=['Black','Red','Gold','Green','Blue','Eraser'][i]
    if(!i)b.className='chosen'
  })
  button('Undo',()=>{paths.pop();paint(el,paths)},actions)
  button('Send drawing',()=>{if(valid(paths))send(paths);else statusLine.textContent='Add a drawing first.'},actions)
  function point(e){
    const r=el.getBoundingClientRect(),s=paths.at(-1)
    if(!s||s.length>=2001)return
    const scale=n=>Math.max(0,Math.min(600,Math.round(n*600/r.width)))
    s.push(scale(e.clientX-r.left),scale(e.clientY-r.top))
    paint(el,paths)
  }
  el.onpointerdown=e=>{
    if(active!==null)return
    if(paths.length>=300){statusLine.textContent='Stroke limit reached. Undo or send.';return}
    statusLine.textContent=''
    active=e.pointerId
    el.setPointerCapture(active)
    paths.push([ink])
    point(e)
  }
  el.onpointermove=e=>{if(e.pointerId===active)point(e)}
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===active)active=null}
}
show('<img src="card.svg" alt="A cat sketch passed to a puzzled guesser"><h1>Draw &amp; Pass</h1><p>Draw a phrase. Pass it on. Guess what survived.</p><small>3–8 phones + one shared screen</small><form><input placeholder="Room code" maxlength="6" required><input placeholder="Your name" maxlength="18" required><button>Join on phone</button></form>')
document.body.classList.add('joining')
const form=view.querySelector('form')
form.elements[0].value=new URLSearchParams(location.search).get('room')||''
form.onsubmit=e=>{
  e.preventDefault()
  code=form.elements[0].value.trim().toUpperCase()
  const name=form.elements[1].value.trim()
  if(!/^[A-Z0-9]{6}$/.test(code)||!name)statusLine.textContent='Enter the six-character code and your name.'
  else connect(name)
}
button('Host on shared screen',()=>{code=randomCode();connect()}).style.background='#ffbe41'
