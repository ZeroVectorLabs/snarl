// Run with node contact-test.cjs. No browser, graphics assets or third-party modules needed.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const vm=require('node:vm')
const engine=readFileSync(__dirname+'/engine.js','utf8')
const env=vm.createContext({assert})
vm.runInContext(engine,env)
vm.runInContext(`{
 let tested=0
 for(let i=0;i<names.length;i++){
   for(const j of [0,1])for(const gap of [226,340,515,640,675]){
     ring=false
     start(i,i,2)
     P[0].x=640-gap/2
     P[1].x=640+gap/2
     const defender=P[1-j]
     let hits=0
     for(let tick=0;tick<175;tick++){
       const before=defender.h,cmd=['','']
       if(!tick)cmd[j]='s'
       step(cmd)
       if(defender.h<before)hits++
     }
     assert.equal(hits,1+strikes[i].length,names[i]+' hit count at '+gap)
     assert.equal(100-defender.h,specials[i].power,names[i]+' total damage')
     tested++
   }
   // At standard engagement distance a striking tip should never teleport
   // across a torso in one simulation tick, even on the first combo frame.
   ring=false
   start(i,(i+1)%9,0)
   let lastTip
   for(let tick=0;tick<175;tick++){
     step([tick?'':'s',''])
     const summon=shots[0]
     if(!summon||summon.age<15)continue
     const tip=strikePoint(summon)
     if(lastTip)assert(Math.hypot(tip[0]-lastTip[0],tip[1]-lastTip[1])<75,names[i]+' discontinuous strike')
     lastTip=tip
   }
   assert(lastTip)
   for(const mode of ['guard','miss','evade','ring','inv']){
     ring=mode==='ring'||mode==='inv'
     start(i,i,0)
     const q=P[1]
     let first
     for(let tick=0;tick<175;tick++){
       if(mode==='miss'||mode==='evade'&&first)q.y=500
       if(mode==='inv')q.inv=10
       step([tick?'':'s',mode==='guard'?'b':''])
       if(!first&&q.h<100)first=q.h
     }
     if(mode==='guard')assert.equal(q.h,99)
     if(mode==='miss')assert.equal(q.h,100)
     if(mode==='evade')assert.equal(q.h,first)
     if(mode==='inv')assert.equal(q.damage,0)
     if(mode==='ring')assert(q.damage||q.lives<3)
     tested++
   }
 }
 tested
}`,env)
console.log('135 contact checks and 9 motion checks passed')
