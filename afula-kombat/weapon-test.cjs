// Run with node weapon-test.cjs. Test actual pickups and attacks in both directions.
const vm=require('node:vm'),assert=require('node:assert/strict')
const engine=require('node:fs').readFileSync(__dirname+'/engine.js','utf8')
vm.runInNewContext(engine+`
ring=true
for(let i=0;i<9;i++)for(let w=0;w<9;w++)for(const side of [0,1]){
 const fan=w===7,staff=w===2,lion=w===1,ranged=fan||staff||lion
 for(const mode of ['strike','block','distance']){
   start(side?1:i,side?i:1,0)
   const p=P[side],q=P[1-side]
   p.x=side?1030:250;q.x=p.x+p.d*(mode==='distance'?740:300)
   loot={x:p.x,y:0,h:0,i:w}
   step(['',''])
   assert.equal(p.weapon.i,w);assert.equal(p.weapon.uses,3)
   assert.equal(loot,null)
   const launched=new Set()
   let impacts=0,returned=false
   const name=[i,w,side,mode].join('/')
   for(let n=0;n<110;n++){
     const cmd=['','']
     if(n===0)cmd[side]='p'
     if(mode==='block')cmd[1-side]='b'
     const before=q.damage
     step(cmd)
     for(const m of missiles){
       launched.add(m)
       assert.equal(m.owner,p)
       if(m.age>40&&(m.x-m.start)*p.d<420)returned=true
     }
     if(q.damage>before)impacts++
     if(lion&&mode==="distance"&&n<27)assert.equal(q.damage,0,name+" hit before arrival")
     if(n+1<techniques[w].active[0])assert.equal(q.damage,0,name)
   }
   assert.equal(launched.size,fan?1:staff||lion?3:0,name)
   if(fan)assert.ok(returned,name)
   assert.equal(missiles.length,0,name)
   if(mode==='block'||mode==='distance'&&!ranged)assert.equal(q.damage,0,name)
   else if(ranged)assert.ok(q.damage>0&&q.damage<=(fan?20:18),name)
   else {
     assert.equal(q.damage,18,name)
     assert.equal(impacts,w===6?2:1,name)
   }
   assert.equal(p.weapon.uses,2)
 }
}
for(const w of [1,2,7,8]){
 start(8,1,0)
 loot={x:P[0].x,y:730,h:0,i:w}
 for(let n=0;n<65&&loot;n++)step(['',''])
 assert.ok(P[0].weapon&&!P[0].weapon.floor)
 for(let n=0;n<3;n++){
   step(['p','b']);assert.equal(P[0].swing,w)
   for(let j=0;j<100;j++)step(['','b'])
 }
 assert.equal(P[0].weapon,null)
 step(['p','']);assert.equal(P[0].swing,null)
}
for(const w of [1,2,7]){
 start(1,8,0);P[0].weapon={i:w,uses:3}
 for(let j=0;j<16;j++)step([j===0?'p':'',''])
 assert.ok(missiles.length)
 P[0].y=-300;stocks();assert.equal(missiles.length,0)
 start(1,8,0);P[0].weapon={i:w,uses:3};step(['bp',''])
 assert.equal(P[0].weapon.uses,3);assert.equal(P[0].low,true)
}
ring=false;start(0,8,0)
for(let j=0;j<280;j++)step(['p',''])
assert.ok(!loot&&!missiles.length&&!P[0].weapon)
`,{assert})
console.log('486 weapon matchups, volleys, boomerang returns, use limits, ring-outs and Classic passed')
