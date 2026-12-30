'use strict'
const assert=require('node:assert/strict'), R=require('../微信小游戏/rules'), profile=require('../微信小游戏/profile')
const social=require('../微信小游戏/social')
let time=Date.UTC(2026,0,1)
const shop=profile(null,0,R,()=>time)
const {m}=shop
assert.equal(shop.sign(),50);assert.equal(shop.sign(),0)
time+=86400000;assert.equal(shop.sign(),60)
assert(shop.buy('shop'));assert.equal(m.shop,1);assert(!shop.buy('shop'))
assert(!shop.buy('pot',4))
const unlocks=[]
for(let n=1;n<=R.count;n++){
 const s=R.create(n),trace=[]
 while(s.done!==s.total){
   const id=R.suggest(s)
   assert(Number.isInteger(id)&&R.act(s,id))
   trace.push(id)
 }
 const before=m.coins,{reward,unlock}=shop.win(s,trace,12,0)
 assert.equal(m.coins,before+reward)
 assert.equal(shop.win(s,trace,12,0).reward,0)
 assert.equal(m.coins,before+reward)
 if(unlock>=0)unlocks.push(unlock)
 if(n===495){
   assert(shop.buy('pot',4));assert.equal(m.skin,4)
   const v=profile(JSON.parse(JSON.stringify(m)),495,R,()=>time)
   assert.equal(v.m.skin,4);assert.equal(v.m.coins,m.coins)
 }
 if(n===8){
   const seq=m.paid
   assert.equal(shop.win(s,trace,12,shop.day()).reward,150)
   assert.equal(shop.win(s,trace,12,shop.day()).reward,0)
   assert.equal(seq,m.paid)
 }
}
assert.equal(unlocks.length,12);assert.equal(m.paid,1020)
for(let j=0;j<3;j++){assert(shop.claim(true,j));assert(!shop.claim(true,j))}
assert(shop.claim(false,4));assert(!shop.claim(false,4))
time+=86400000;assert(!shop.claim(true,0))
for(let i=0;i<4;i++)assert(shop.buy('shop'))
assert.equal(m.shop,5);assert(!shop.buy('shop'))
for(let j=0;j<8;j++){
 assert(shop.buy('thing',j))
 const left=m.coins
 assert(shop.buy('thing',j));assert.equal(m.coins,left)
}
for(let i=12;i<16;i++)assert(shop.buy('pot',i))
assert.equal(m.owned.length,16)
let posted,items,message
const wx={getLaunchOptionsSync:()=>({query:{pot:'4'}}),shareAppMessage:v=>posted=v,
 getOpenDataContext:()=>({canvas:{},postMessage:v=>message=v}),
 setUserCloudStorage:v=>{items=v.KVDataList;v.success()},authorize:v=>v.success()}
const api=social(wx)
assert.equal(api.viewPot,4)
api.share('我的锅',false,()=>{},4);assert.equal(posted.query,'pot=4')
api.share('今日挑战',true,()=>{});assert.equal(posted.query,'table=daily')
api.rank(1,[100,18,3,1000,10]);assert.equal(items[0].key,'ferry110');assert.equal(message.status,'show')
console.log('全部通关结算、十二生肖解锁、金币去重、签到任务、装饰升级、分享和好友榜接口模拟通过')
