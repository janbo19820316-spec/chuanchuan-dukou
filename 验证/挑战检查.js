'use strict'
const assert=require('node:assert/strict')
const R=require('../微信小游戏/rules.js')
const signature=s=>s.board.map(p=>p?p.ice?'冰':p.lid?'盖':p.items.map(a=>a.f).join(','):'').join('/')
let boards=0,meters=0,stores=0,hot=0
for(let n=1;n<=R.count;n++){
  const pool=R.choices(n),seen=new Set([signature(R.create(n))])
  assert.equal(pool.length,8)
  for(const deal of pool){
    const s=R.replay(n,[],deal),trace=[]
    assert.equal(s.marks.length,n%10===0?2:n%5===0||n>=7&&deal%4===0?1:0)
    assert.notEqual(R.newDeal(n,deal),deal)
    const view=signature(s)
    assert(!seen.has(view));seen.add(view)
    let stored=false
    while(s.done<s.total||s.firePending){
      const id=R.suggest(s)
      assert.notEqual(id,null,'卡局 '+n+' 盘 '+deal)
      if(s.firePending){
        assert.equal(id,'fire')
        for(const other of [0,'scoop','clear','extra','add'])assert.equal(R.act(s,other),null)
        meters++
      }
      const events=R.act(s,id)
      assert(events&&!s.failed)
      if(events.some(e=>e.type==='store'))stored=true
      trace.push(id);assert(trace.length<300)
    }
    assert.equal(s.fires,s.marks.length)
    if(n%3===0&&s.rule.z!==9)assert.equal(s.firstServed,s.guestOrder,'熟客加单不可达 '+n)
    assert.deepEqual(R.replay(n,trace,deal),s)
    if(stored)stores++
    if(s.marks.length)hot++
    boards++
  }
}
console.log({boards,meters,stores,hot})
const social=require('../微信小游戏/social.js'),run=require('../微信小游戏/app.js')
let saved,card,ui=[],now=10000
const original=Date.now
Date.now=()=>now
const none=()=>{},blank=()=>new Proxy({},{get:()=>none})
const wx={shareAppMessage:o=>card=o,getLaunchOptionsSync:()=>({query:card?Object.fromEntries(new URLSearchParams(card.query)): {}})}
const paint=()=>new Proxy({},{get:(_,key)=>key==='text'?v=>ui.push(v):key==='button'?(x,y,w,h,s)=>ui.push(s):none})
const app=()=>run({...social(wx),canvas:{getContext:blank},fx:none,frame:none,video:{mode:'off'},size:()=>({width:390,height:790,top:0,bottom:0,dpr:1}),read:()=>JSON.stringify(saved),write:(k,v)=>saved=JSON.parse(v)},R,paint,{shop:{}})
let g
const tap=(x,y)=>{ui=[];g.tap(x,y)}
const pose=()=>R.replay(saved.level,saved.actions,saved.deal)
const level=10,deal=R.choices(level)[0],s=R.replay(level,[],deal)
saved={schema:4,level,cleared:9,deal,actions:[],used:{hint:3,undo:3,skill:3}}
for(let round=1;round<=2;round++){
  while(!s.firePending){const id=R.suggest(s);R.act(s,id);saved.actions.push(id)}
  card=null;g=app();tap(195,577)
  assert(ui.includes('猛火开锅'),JSON.stringify({round,ui}))
  const size=saved.actions.length
  tap(195,519);assert.equal(saved.actions.length,size)
  tap(195,570);assert(card&&card.query.includes('duel=10&deal='+deal))
  assert.equal(saved.actions.length,size)
  const center=155+(deal*13+level*7+round*31)%81
  now+=300+(center-67)/256*(1460-level*.65-120*(round-1))
  g.resize();tap(195,519)
  assert.equal(saved.actions.at(-1),'perfect')
  R.act(s,'perfect');assert.deepEqual(pose(),s)
}
assert.equal(saved.cleared,9)
saved={schema:4,level:2,actions:[0],cleared:1,deal:0}
ui=[];g=app();assert(ui.includes('好友同桌'));tap(195,509)
assert(ui.includes('好友同桌')&&ui.some(str=>String(str).includes('点火 0/2')))
tap(363,28);tap(195,566)
assert.equal(saved.level,2);assert.deepEqual(saved.actions,[0]);assert.equal(saved.deal,0)
Date.now=original
console.log('前后两轮点火、免视频通关路径、好友同桌邀请与主线隔离通过')
