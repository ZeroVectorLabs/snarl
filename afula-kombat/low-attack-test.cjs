// Run with node low-attack-test.cjs. Exercise the actual keyboard mapper and engine.
const assert=require('node:assert/strict')
const fs=require('node:fs'), vm=require('node:vm')
const readFile=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const html=readFile('index.html')
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const env=vm.createContext({assert,keys:new Set()})
vm.runInContext(readFile('engine.js')+'\n'+section('const defaults=', 'const actions=')+
 'let binds=defaults.map(row=>row.slice())\n'+section('const read=list','function primary()'),env)
vm.runInContext(`
function setup(platform=false,gap=226,i=0){
 ring=platform;start(i,i,0);P[0].x=500;P[1].x=500+gap
}
function press(row,...codes){
 resetInput();codes.forEach(code=>keys.add(code));return playerInput(row)
}
for(const [row,down,punch,kick] of [[0,'KeyS','KeyJ','KeyK'],[0,'ArrowDown','KeyF','KeyG'],
 [1,'KeyS','KeyF','KeyG'],[2,'ArrowDown','KeyJ','KeyK']]){
 assert.equal(press(row,down,punch),'bp')
 assert.equal(press(row,down,kick),'bk')
}
binds[0].splice(3,3,'KeyZ','KeyX','KeyC')
assert.equal(press(0,'KeyZ','KeyX'),'bp')
assert.equal(press(0,'KeyZ','KeyC'),'bk')
for(const [button,wind,damage] of [['p',6,4],['k',10,6]]){
 for(const platform of [false,true])for(const side of [0,1])for(let i=0;i<9;i++){
   setup(platform,226,i)
   const p=P[side],q=P[1-side]
   const tick=(a,b='')=>step(side?[b,a]:[a,b])
   tick('b');assert.ok(p.guard)
   tick('b'+button);assert.ok(p.low&&!p.guard)
   for(let n=1;n<wind-1;n++)tick('')
   assert.equal(q.h,100);assert.equal(q.damage,0)
   tick('');assert.ok(q.st>0)
   for(let n=0;n<36;n++)tick('b')
   assert.equal(q.h,platform?100:100-damage)
   assert.equal(q.damage,platform?damage*2:0)
   assert.ok(p.guard&&!p.low)
 }
 for(const foe of ['b','j']){
   setup();step(['b'+button,foe])
   for(let n=1;n<wind;n++)step(['',foe])
   assert.equal(P[1].h,100)
 }
 setup(false,260);for(let n=0;n<wind;n++)step(['b'+button,''])
 assert.equal(P[1].h,button==='k'?94:100)
 setup();step(['j','']);step(['b'+button,'']);assert.ok(!P[0].low)
 setup();step([button,'']);assert.ok(!P[0].low)
 setup(true);P[1].y=490
 for(let n=0;n<wind;n++)step(['b'+button,''])
 assert.equal(P[1].damage,0)
}
setup(true);P[0].y=490;step(['bj','']);assert.ok(P[0].v<0&&!P[0].ground)
setup(true);P[0].weapon={i:2,uses:3};step(['bp','']);assert.equal(P[0].weapon.uses,3)
hit(P[1],P[0],4);assert.ok(!P[0].low&&!P[0].cd)
setup(true);P[0].weapon={i:2,uses:3};step(['p','']);assert.equal(P[0].weapon.uses,2)
`,env)
console.log('Low strikes passed for all 9 fighters, both sides and modes, controls and counters')
vm.runInContext(`
for(const platform of [false,true])for(const side of [0,1])for(let i=0;i<9;i++){
 setup(platform,226,i)
 const q=P[1-side],cmd=side?['','bk']:['bk','']
 for(let n=0;n<10;n++)step(cmd)
 assert.ok(q.sweep&&q.v>0)
 let airborne=false,grounded=false
 for(let n=0;n<70&&!q.wake;n++){
   step(['',''])
   if(q.y>0)airborne=true
   if(q.sweep?.land>=0){
     grounded=true;assert.equal(q.y,0)
     hit(P[side],q,4)
   }
 }
 assert.ok(airborne&&grounded&&q.wake&&!q.sweep&&!q.st)
 assert.equal(platform?q.damage:q.h,platform?12:94)
 step(['b','b']);assert.ok(q.guard)
}
for(const [attack,defense] of [['bk','b'],['bk','j'],['bp',''],['k','']]){
 setup()
 for(let n=0;n<10;n++)step([attack,defense])
 assert.ok(!P[1].sweep)
}
setup(true);P[1].inv=50
for(let n=0;n<10;n++)step(['bk',''])
assert.ok(!P[1].sweep&&!P[1].damage)
setup(true);P[1].x=platforms[0][1]-10;P[0].x=P[1].x-226
for(let n=0;n<10;n++)step(['bk',''])
assert.ok(P[1].sweep)
for(let n=0;n<20;n++)step(['',''])
assert.ok(!P[1].sweep&&!P[1].ground,JSON.stringify([P[1],platforms]))
step(['','j']);assert.ok(P[1].v>0)
`,env)
console.log('Sweep, landing, safe recovery and offstage jump checks passed')
