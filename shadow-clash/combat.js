const fight=$('fight')
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let cues=[]
function cue(ms,fn){cues.push(setTimeout(fn,ms))}
function stopFight(){
 cues.forEach(clearTimeout);cues=[]
 fight.close();fight.replaceChildren()
}
function battle(a,b,msg,done){
 stopFight()
 const win=outcome(a.t,b.t)>0?a:b,lose=win===a?b:a
 const type=b.t===4?'blast':b.t===3?'flag':['rock','paper','cut'][win.t]
 const label=p=>'<span class="team'+p.team+'">'+teams[p.team]+'<b>'+names[p.t]+'</b></span>'
 fight.innerHTML=`<div class="names">${label(win)}<em>VS</em>${label(lose)}</div>
 <div class="stage ${type}">
 <div class="actor hero">${figure(win.team,win.t,false)}</div>
 <div class="actor rival">${figure(lose.team,lose.t,false)}</div>
 <div class="impact"></div></div>
 <div class="verdict">${msg}</div>`
 fight.showModal()
 const close=()=>{stopFight();done?.()}
 fight.oncancel=e=>{e.preventDefault();close()}
 if(reduced()){cue(850,close);return}
 const q=s=>fight.querySelector(s)
 const motion=(el,frames,duration,delay=0,easing='ease-in-out')=>el.animate(frames,{duration,delay,easing,fill:'both'})
 const travel=(sel,frames,...times)=>motion(q(sel),frames.map(transform=>({transform})),...times)
 travel('.hero',['translateX(-170%)','translateX(0)','translateX(0)','translateX(-8%) rotate(-10deg)','translateX(56%) rotate(11deg)','translateX(60%)','translateX(16%)','translateX(9%)'],1850)
 travel('.rival',['translateX(165%)','translateX(0)'],320)
 const weapon='.hero .weapon'
 if(type==='rock'){
 travel(weapon,['none','translate(-16px,-49px) rotate(-65deg)','translate(18px,-37px) scale(1.6) rotate(40deg)','translate(39px,0) scale(1.6) rotate(108deg)','none'],960,380)
 }else if(type==='cut'){
 travel(weapon,['none','translate(-7px,-12px) rotate(-30deg)','translate(17px,-8px) rotate(75deg) scale(1.65)','translate(20px,-7px) rotate(70deg) scale(1.65)','none'],950,425)
 for(const [sel,sign] of [['.bladeA',1],['.bladeB',-1]]){
 travel(sel,['rotate(0deg)','rotate('+32*sign+'deg)','rotate(0deg)','rotate('+32*sign+'deg)','rotate(0deg)'],475,755)
 }
 }else if(type==='paper'){
 travel(weapon,['none','translate(5px,-23px) rotate(-36deg) scale(1.5)','translate(32px,-13px) scale(2.3) rotate(-20deg)','translate(32px,-13px) scale(2.3) rotate(-20deg)','none'],1170,350)
 }else if(type==='flag'){
 travel('.rival .weapon',['none','translate(30px,-38px) rotate(22deg)','translate(149px,-12px)'],680,830)
 }
 if(type==='blast')travel('.hero .unit',['none','translate(-40%,-35%) rotate(-40deg)','translate(-160%,65%) rotate(-150deg)'],700,985)
 travel('.rival .unit',['none','translate(-50%,-44%) rotate(-40deg)','translate(-140%,60%) rotate(-140deg)'],640,980,'ease-in')
 travel('.stage',['none','translate(1.8%,2%)','translate(-1%,0)','translate(1%,-1%)','none'],245,970)
 motion(q('.verdict'),[{opacity:0,transform:'scale(1.6)'},{opacity:1,transform:'scale(1)'}],210,1150)
 motion(q('.names'),[{opacity:1},{opacity:.3}],250,950)
 for(let i=0;i<32;i++){
 const spark=document.createElement('i')
 q('.impact').append(spark)
 const angle=360*i/32
 motion(spark,[{opacity:0,transform:'rotate('+angle+'deg) translateX(0)'},{offset:.05,opacity:1,transform:'rotate('+angle+'deg) translateX(1vmin)'},{opacity:0,transform:'rotate('+angle+'deg) translateX('+(8+Math.random()*18)+'vmin) scaleX(2)'}],380+Math.random()*230,950)
 }
 cue(640,()=>beep(720));cue(960,()=>beep(type==='cut'?1300:135));cue(1050,()=>beep(90))
 cue(2380,close)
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
