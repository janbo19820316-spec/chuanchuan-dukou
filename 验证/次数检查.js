'use strict'
const assert=require('node:assert/strict')
const run=require('../微信小游戏/app.js'),R=require('../微信小游戏/rules.js')
const none=()=>{},blank=()=>new Proxy({},{get:()=>none})
const size=()=>({width:390,height:790,top:0,bottom:0,dpr:1})
const zero=()=>({undo:0,hint:0,skill:0})
function session(level,actions=[],used=zero(),mode='real',legacy=false){
  let saved={schema:legacy?3:4,level,cleared:level-1,actions,used},pending,ui=[],app,videos=0
  const video={mode,show(fn){assert(!pending);pending=fn;videos++}}
  function reload(){
    const paint=()=>new Proxy({},{get:(_,key)=>{
      if(key==='text')return s=>ui.push(s)
      if(key==='button')return (x,y,w,h,s)=>ui.push(s)
      return none
    }})
    ui=[]
    app=run({canvas:{getContext:blank},size,video,fx:none,frame:none,
      read:()=>JSON.stringify(saved),write:(key,v)=>saved=JSON.parse(v)},R,paint,{shop:{}})
    if(!ui.includes('本关未完成'))tap(195,577)
  }
  reload()
  function tap(x,y){ui=[];app.tap(x,y)}
  function finish(status='complete'){
    tap(195,453)
    assert(pending,'应先请求视频')
    const fn=pending;pending=null
    ui=[];fn(status)
    const after=JSON.stringify(saved)
    fn('complete')
    assert.equal(JSON.stringify(saved),after,'重复回调不能重复发奖')
  }
  return {reload,tap,finish,has:s=>ui.includes(s),state:()=>saved,count:()=>videos}
}
const g=session(4,[0])
const {tap,finish,has,state}=g
const hint=()=>tap(195,759),undo=()=>tap(69,759),skill=y=>{tap(321,759);tap(195,y)}
for(const status of ['cancel','error']){
  hint();finish(status)
  undo();finish(status)
  skill(411);finish(status)
  assert.deepEqual(state().used,zero());assert.deepEqual(state().actions,[0])
}
for(let i=0;i<3;i++){hint();finish();assert.equal(state().used.hint,i+1);g.reload()}
hint();assert(!has('看视频领取'))
for(const y of [411,323,499]){
  skill(y);finish()
  assert(state().actions.length===2)
  undo();finish()
  assert.deepEqual(state().actions,[0])
  g.reload()
}
assert.deepEqual(state().used,{undo:3,hint:3,skill:3})
const before=g.count()
undo();assert(!has('看视频领取'))
hint();assert(!has('看视频领取'))
tap(321,759);assert(!has('掌勺技能'))
tap(41,112);assert(!has('看视频领取'))
assert.equal(g.count(),before)
tap(32,28);tap(263,507);tap(264,454)
assert.deepEqual(state().actions,[])
assert.deepEqual(state().used,{undo:3,hint:3,skill:3})
for(let i=0;i<2;i++){tap(304+i*55,280);finish()}
assert.deepEqual(state().actions,['add','add'])
assert.deepEqual(state().used,{undo:3,hint:3,skill:3})
const empty=session(1)
const spent={undo:1,hint:2,skill:1}
const lost=session(5,[8,12,21,24,25,0,26],spent)
for(const [x,y] of [[93,403],[32,28],[304,278],[69,759],[195,759],[321,759],[343,263]]){
  lost.tap(x,y)
  assert(lost.has('本关未完成')&&lost.has('重新开始本关'))
}
lost.reload()
assert(lost.has('本关未完成'))
lost.tap(195,495)
assert.deepEqual(lost.state().used,spent)
assert.deepEqual(lost.state().actions,[])
assert.equal(lost.state().level,5)
assert.equal(lost.state().cleared,4)
assert.equal(lost.count(),0)
empty.tap(69,759);assert(!empty.has('看视频领取'))
empty.tap(321,759);empty.tap(195,411);assert(!empty.has('看视频领取'))
const off=session(1,[],zero(),'off')
assert(!off.has('技能 3/3'));off.tap(304,280);assert(!off.has('看视频领取'))
const legacy=session(42,[999999],zero(),'real',true)
legacy.tap(32,28);assert(legacy.has('鸳鸯锅   ·   第 42 关'))
for(const level of [1,30,70,120,195,495,1020]){
  const s=R.create(level),seq=[]
  while(s.done<s.total){const id=R.suggest(s);assert(R.act(s,id));seq.push(id)}
  const b=session(level,seq,{undo:1,hint:2,skill:3})
  if(level===30)assert(b.has('下一关 · 鸳鸯锅'))
  if(level===70)assert(b.has('下一关 · 四小锅'))
  if(level===1020)assert(b.has('全部通关'))
  b.tap(195,536)
  b.tap(195,577);b.tap(195,471)
  assert.equal(b.state().level,Math.min(R.count,level+1))
  if(level<R.count)assert.deepEqual(b.state().used,zero())
}
console.log('三项视频各限 3 次、技能共享、取消和失败、重复回调、重开存档、顺序换锅及终关检查通过')
