const $=id=>document.getElementById(id)
function figure(side,gear,back){
 const main=side?'#e74330':'#206ada',shade=side?'#932535':'#193985',hi=side?'#ff9660':'#65cfff'
 const tool=[
 '<path fill="#8790a0" d="M49 77L54 54L69 47L86 51L94 66L87 83L62 86Z"/><path fill="#d5dae0" d="M54 54L69 47L86 51L77 60L64 63Z"/><path fill="#63637a" d="M77 60L86 51L94 66L87 83L73 78Z"/>',
 '<g transform="rotate(20 68 62)"><path fill="#fff9dd" d="M53 40H77L87 51V83H53Z"/><path fill="#d9bd85" d="M77 40V51H87Z"/><path d="M61 60H78M61 67H78M61 74H71" stroke="#996645"/></g>',
 '<g transform="translate(-4 2) rotate(10 73 60)"><g class="bladeA"><path fill="#f7fdff" d="M76 60L54 22Q50 43 70 62L79 74L85 70Z"/><circle cx="84" cy="73" r="10" fill="#ffbd39"/><circle cx="84" cy="73" r="4"/></g><g class="bladeB"><path fill="#d5eeff" d="M70 60L92 22Q96 43 76 62L67 74L61 70Z"/><circle cx="62" cy="73" r="10" fill="#ffbd39"/><circle cx="62" cy="73" r="4"/></g><circle cx="73" cy="59" r="4" fill="white"/></g>',
 '<path d="M69 88V10" stroke-width="6"/><path fill="#ffcc38" d="M69 13Q80 6 98 17L91 28L98 41Q86 33 69 40Z"/><circle cx="69" cy="9" r="5" fill="#ffe093"/>',
 '<path d="M75 55Q70 39 89 42" fill="none"/><path fill="#ffbc22" d="M89 42L81 34L90 36L96 26L95 38L100 45Z"/><circle cx="71" cy="68" r="19" fill="#393346"/><ellipse cx="65" cy="61" rx="6" ry="4" fill="#b6b6ca" stroke="none"/>',''][gear]
 return `<svg viewBox="0 0 100 100" aria-hidden="true" class="unit">
 <ellipse cx="49" cy="91" rx="35" ry="7" fill="#385728" opacity=".32"/>
 <g stroke="#241f32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="#29263c">
 <path class="legs" d="M29 75L26 90Q36 95 45 91L48 78L54 91Q64 95 72 90L68 74Z"/>
 <path fill="${main}" d="M32 51Q18 57 19 75L29 73L28 81Q48 87 70 81L67 71L79 76Q79 55 62 51Z"/>
 <path fill="${shade}" d="M30 68Q47 73 67 68L69 75Q46 80 29 74Z"/>
 <path class="arm" d="M29 55L6 65L16 54L4 48L31 45Z" fill="${main}"/>
 <g class="head"><path d="M20 42Q14 13 47 11Q80 9 79 42Q80 63 49 64Q18 63 20 42Z" fill="${side?'#5a2530':'#25253e'}"/>
 ${!side?`<path fill="#ffc48e" d="M21 34Q49 29 77 34L74 51Q49 55 24 51Z"/>
 <g fill="white" stroke-width="2"><path d="M26 35L47 40Q45 53 32 49Q26 47 26 35Z"/><path d="M72 35L51 40Q53 53 66 49Q72 47 72 35Z"/></g>
 <g stroke="none" fill="#101628"><circle cx="39" cy="43" r="5"/><circle cx="59" cy="43" r="5"/><g fill="white"><circle cx="37.5" cy="41.5" r="1.6"/><circle cx="57.5" cy="41.5" r="1.6"/></g></g>
 <path fill="#242744" d="M24 52Q49 46 74 52Q69 64 49 64Q29 64 24 52Z"/>`:back?'<path fill="'+shade+'" d="M22 42Q45 53 77 42L74 53Q51 64 25 53Z"/>':'<path fill="#ffd193" d="M22 36L48 40L76 35L72 49Q50 56 25 49Z"/><path d="M30 39L43 44M55 44L67 39" stroke-width="5"/><path d="M24 50Q50 44 74 50Q68 65 48 64Q30 63 24 50Z"/>'}
 ${side?`<path fill="${shade}" d="M17 32L12 53L24 54L26 32H72L74 54L87 53L81 32Z"/><path fill="${main}" d="M13 34Q17 6 49 6Q79 6 85 34L49 38Z"/><path d="M49 7V34" stroke="#ffae52"/><path fill="#ffca34" d="M49 33Q28 32 19 4Q34 22 49 22Q65 22 80 4Q73 32 49 33Z"/><path d="M12 34L49 38L86 34" stroke-width="5"/>`:`<path fill="${main}" d="M17 26Q45 19 80 26L81 37Q53 30 17 37Z"/><path d="M28 26L47 24" stroke="${hi}"/><path fill="#b5ecff" d="M40 22H59V34H40Z"/><path d="M47 28H52"/>`}
 </g><g class="weapon"><g transform="${!side&&[1,2,3].includes(gear)?'translate(20 13) scale(.80)':''}">${tool}</g></g></g></svg>`
}
function statusPanel(){
 const i=selected??board.findIndex(p=>p?.team===me&&p.t<3)
 const p=board[i]
 $('portrait').innerHTML=p?figure(p.team,p.t,false):''
 $('gearName').textContent=selected==null?'Your army':names[p.t]
 $('step').textContent=phase==='setup'?'Formation':phase==='end'?'Match over':'Turn '+round
 $('left').classList.toggle('mine',me===0)
 $('right').classList.toggle('mine',me===1)
}
