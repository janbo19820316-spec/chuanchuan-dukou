'use strict'
;(()=>{
const skewers=typeof module!=='undefined'?require('./skewer.js'):window.HotpotSkewer
// 夜市计时只接收前台游玩的时间，暂停和结算不会继续消耗耐心。
const guests=[
  {name:'橘掌柜',dish:'肥牛',quote:'收摊前，最爱来一盘热乎的肥牛。',picks:[0,10,33,35]},
  {name:'桃小兔',dish:'鲜蔬',quote:'渡口新到的蔬菜，涮一涮正好！',picks:[2,5,24,27]},
  {name:'阿浪',dish:'海鲜',quote:'刚靠岸，尝尝今天的河鲜吧！',picks:[1,6,16,19]},
  {name:'团扇儿',dish:'小吃',quote:'听完一折戏，来点精致小吃。',picks:[7,15,21,34]}
]
const stalls=[
  {name:'灯笼小摊',target:6,life:31,size:2,tip:5},
  {name:'河畔食街',target:10,life:20,size:3,tip:7},
  {name:'龙舟大宴',target:15,life:15,size:3,tip:9}
]
function init(m){
  if(!m.market)m.market={visits:[0,0,0,0],records:[0,0,0],companion:-1}
  return m.market
}
const tier=n=>n>=20?3:n>=8?2:n>=3?1:0
const open=(book,i)=>i===0||book.records[i-1]>=stalls[i-1].target
const bonus=m=>Math.min(5,m.shop)+Math.floor(m.show.length/2)
function toggle(m,i){
  const b=init(m)
  if(!(b.visits[i]>=8))return false
  b.companion=b.companion===i?-1:i
  return true
}
function pick(arr,rng){return arr[Math.floor(rng()*arr.length)]}
function create(m,index=0,rng=Math.random){
  const b=init(m),stall=stalls[index]
  if(!stall||!open(b,index))return null
  const menu=guests.map(g=>pick(g.picks.slice(0,index+2),rng))
  const extras=[3,4,8,9,11,12,13,14,18,20,23,25,26,28,29,30,31,32,36,38,39,41,42,43,44,45,46,47]
  for(let i=0;i<5;i++)menu.push(extras.splice(Math.floor(rng()*extras.length),1)[0])
  const fav=menu.slice(0,4)
  const F=typeof module!=='undefined'?require('./flavor.js'):window.HotpotFlavor
  const sign=F.recipes[F.init(m).sign]
  if(sign){
    const missing=sign.items.filter(f=>!menu.includes(f))
    for(let k=8;k>=4&&missing.length;k--)if(!sign.items.includes(menu[k]))menu[k]=missing.pop()
  }
  for(let i=8;i>0;i--){const j=Math.floor(rng()*(i+1));[menu[i],menu[j]]=[menu[j],menu[i]]}
  const dip=skewers.selected(m)
  const g={index,stall,menu,fav,rng,left:60000,guests:[],served:0,lost:0,tea:dip===3?2:1,combo:0,best:0,sign,serial:0,chef:0,tasted:[],dip,
    points:0,visits:[0,0,0,0],selected:0,ended:false,cash:null,boost:b.visits.map(tier),tip:stall.tip+bonus(m)}
  for(let i=0;i<3;i++)seat(g,i)
  return g
}
function seat(g,i){
  const who=pick([0,1,2,3].filter(id=>!g.guests.some((v,k)=>k!==i&&v.id===id)),g.rng)
  const special=!!g.sign&&g.serial++%4===0
  const dishes=special?g.sign.items.slice(0,g.stall.size):[g.fav[who]]
  while(dishes.length<g.stall.size)dishes.push(pick(g.menu.filter(f=>!dishes.includes(f)),g.rng))
  const life=(g.stall.life+g.boost[who]+(g.dip===0?2:0)-Math.min(3,Math.floor(g.served/6)))*1000
  g.guests[i]={id:who,dishes,got:[],time:life,max:life,special}
}
function leave(g,i){
  g.combo=0
  if(++g.lost===3)g.ended=true
  else seat(g,i)
}
function tick(g,ms){
  if(g.ended||ms<=0)return
  ms=Math.min(ms,g.left)
  while(ms>0&&!g.ended){
    const dt=Math.min(ms,...g.guests.map(v=>v.time))
    g.left-=dt;ms-=dt
    for(const v of g.guests)v.time-=dt
    if(g.left<=0){g.ended=true;break}
    for(let i=0;i<3&&!g.ended;i++)if(g.guests[i].time<=0)leave(g,i)
  }
}
function tea(g){
  if(g.ended||!g.tea)return false
  g.tea--
  for(const v of g.guests)v.time+=5000
  return true
}
function feed(g,f){
  if(g.ended||!g.menu.includes(f))return null
  const i=g.selected,v=g.guests[i]
  if(!v.dishes.includes(f)||v.got.includes(f)){
    v.time-=g.dip===1?1000:3000;g.combo=0
    if(v.time<=0)leave(g,i)
    return 'wrong'
  }
  v.got.push(f)
  if(v.got.length<v.dishes.length)return 'ok'
  g.served++;g.visits[v.id]++;g.combo++
  if(g.dip===2&&g.combo>=2)g.points+=30
  if(v.special){g.chef++;g.points+=50}
  for(const f of v.dishes)if(!g.tasted.includes(f))g.tasted.push(f)
  g.best=Math.max(g.combo,g.best)
  g.points+=100+Math.min(10,g.combo-1)*10+Math.floor(v.time/1000)
  seat(g,i)
  g.selected=g.guests.reduce((a,w,k)=>w.time<g.guests[a].time?k:a,0)
  return 'served'
}
function settle(g,biz){
  if(!g.ended||g.cash)return g.cash
  const m=biz.m,b=init(m),t=biz.today(),i=g.index
  const won=g.served>=g.stall.target
  const first=won&&b.records[i]<g.stall.target
  const high=won&&g.served>b.records[i]
  if(won)b.records[i]=Math.max(g.served,b.records[i])
  const friends=[]
  g.visits.forEach((n,k)=>{
    if(b.visits[k]<8&&b.visits[k]+n>=8)friends.push(guests[k].name)
    b.visits[k]+=n
  })
  t.tips=t.tips||0
  const F=typeof module!=='undefined'?require('./flavor.js'):window.HotpotFlavor
  const added=F.collect(m,g.tasted)
  const tips=Math.max(0,Math.min(300-t.tips,g.served*g.tip+g.chef*3))
  t.tips+=tips
  const reward=tips+(first?(i+1)*100:0)
  m.coins+=reward
  m.market.high=Math.max(g.points,m.market.high||0)
  return g.cash={won,first,high,tips,reward,friends,added}
}
// 主线第 3、6、9… 关可先做指定订单，让这位客人多来一次。
function special(s){
  if(!Number.isInteger(s.guestOrder))return null
  const guest=(s.level/3-1)%4
  return {guest,name:guests[guest].name,food:s.guestOrder}
}
const market={guests,stalls,init,tier,open,bonus,toggle,create,tick,tea,feed,settle,special}
if(typeof module!=='undefined')module.exports=market
else window.HotpotMarket=market
})()
