'use strict'
function business(record,cleared,rules,clock=()=>Date.now()){
  const market=typeof module!=='undefined'?require('./night.js'):window.HotpotMarket
  const flavor=typeof module!=='undefined'?require('./flavor.js'):window.HotpotFlavor
  const shops=['路边小摊','码头小店','特色火锅店','川渝大酒楼','皇家火锅城','龙宫百味楼']
  const pots=['金鼠聚宝','金牛百味','猛虎烈焰','玉兔月宫','九龙金鼎','灵蛇碧玉','骏马奔腾','三阳开泰','灵猴仙桃','金鸡报晓','旺财福运','福猪招财','青花莲韵','灯火团圆','翠竹熊猫','星河入梦']
  const furniture=[
    ['锦鲤灯笼',100],['青竹盆景',220],['雕花窗棂',400],['鎏金招牌',650],['迎客茶具',900],
    ['碧玉餐盘',500],['锦绣桌旗',800],['掌柜金冠',1500]
  ]
  const m=Object.assign({coins:200+cleared*50,paid:cleared,shop:0,things:[],show:[],owned:[],skin:-1,
    records:{},best:0,music:true,vibrate:true,hd:true,stamp:0,streak:0,claimed:[],total:0},record||{})
  const book=market.init(m)
  flavor.init(m)
  function day(){return Math.floor((clock()+28800000)/86400000)}
  function today(){
    const d=day()
    if(!m.today||m.today.date!==d)m.today={date:d,wins:0,food:0,best:0,got:[],score:0}
    return m.today
  }
  function sign(){
    const d=day()
    if(m.stamp>=d)return 0
    m.streak=m.stamp===d-1?m.streak%7+1:1;m.stamp=d
    const award=[50,60,70,80,100,120,200][m.streak-1]
    m.coins+=award;return award
  }
  const level=()=>1+Math.floor(m.paid/4)
  const title=()=>['火锅学徒','掌勺小二','火锅师傅','码头掌柜','川渝名厨','火锅宗师'][[10,30,60,100,200].filter(n=>level()>n).length]
  const price=()=>[300,900,2400,5000,9000][m.shop]
  function buy(type,i){
    if(type==='shop'){
      const cost=price()
      if(!cost||m.coins<cost)return false
      m.shop++;m.coins-=cost;return true
    }
    if(type==='thing'&&furniture[i]){
      if(!m.things.includes(i)){
        const cost=furniture[i][1]
        if(m.coins<cost)return false
        m.coins-=cost;m.things.push(i)
      }
      if(m.show.includes(i))m.show=m.show.filter(k=>k!==i)
      else m.show.push(i)
      return true
    }
    if(type==='pot'&&pots[i]){
      if(!m.owned.includes(i)){
        const cost=[2000,3500,5000,10000][i-12]
        if(!cost||m.coins<cost)return false
        m.coins-=cost;m.owned.push(i)
      }
      m.skin=m.skin===i?-1:i
      return true
    }
    return false
  }
  function win(s,actions,best,daily){
    const t=today()
    let reward=0,unlock=-1
    if(daily){
      if(t.date!==daily)return {reward,unlock}
      if(!t.score)reward=150
      t.score=Math.max(t.score,Math.max(1,1000-actions.length+best*10))
    }else if(s.level>m.paid){
      m.paid=s.level
      progress('main')
      reward=(s.level===s.rule.last?300:s.rule.elite||s.level%15===0?100:50)+Math.min(3,Math.floor(best/5))*10+s.beans*5
      const guest=market.special(s)
      if(guest&&s.firstServed===guest.food){book.visits[guest.guest]++;reward+=20}
      const tip=flavor.prize(m,s)
      if(tip){reward+=tip;m.flavor.bounties=(m.flavor.bounties||0)+1}
      if(s.rule.z!==undefined&&s.level===s.rule.last){
        unlock=s.rule.z
        if(!m.owned.includes(unlock))m.owned.push(unlock)
      }
    }
    if(reward){
      flavor.collect(m,s.tasted||[])
      m.coins+=reward;m.best=Math.max(m.best,best);m.total+=s.done
      t.wins++;t.food+=s.done;t.best=Math.max(t.best,best)
      const replay=actions.reduce((r,id)=>{const res=r.R.act(r.s,id);if(res&&res.some(e=>e.type==='store'))r.stored=true;if(r.s.tray.length===r.s.capacity)r.full=true;return r}, {R:rules,s:rules.create(s.level,undefined,s.deal)})
      if(!replay.stored)m.records.clean=true
      if(replay.full)m.records.save=true
    }
    return {reward,unlock}
  }
  function week(){
    const id=Math.floor((day()+3)/7)
    if(!m.week||m.week.id!==id)m.week={id,main:0,market:0,grill:0,claimed:false}
    return m.week
  }
  function progress(kind,n=1){
    const w=week()
    if(['main','market','grill'].includes(kind))w[kind]+=n
  }
  function claimWeek(){
    const w=week()
    if(w.claimed||w.main<3||w.market<6||w.grill<3)return false
    w.claimed=true;m.coins+=200;return true
  }
  function tasks(){
    const t=today()
    return [['通关 3 桌',t.wins,3,100],['累计下锅 50 份',t.food,50,120],['达成 10 连击',t.best,10,150]]
  }
  function achievements(){return [
    ['滴水不漏','不暂存食材通关',m.records.clean,100],['手速惊人','通关时达成 20 连击',m.best>=20,200],
    ['绝处逢生','满碟后仍然通关',m.records.save,200],['百锅达人','通过第 100 关',m.paid>=100,500],
    ['生肖收藏家','集齐十二生肖锅',m.owned.filter(i=>i<12).length===12,3000]]}
  function claim(task,i){
    const ids=task?today().got:m.claimed
    const [name,n,goal,reward]=(task?tasks():achievements())[i]
    if(ids.includes(i)||!(task?n>=goal:goal))return false
    ids.push(i);m.coins+=reward;return true
  }
  return {m,shops,pots,furniture,day,today,level,title,sign,price,buy,win,tasks,achievements,claim,week,progress,claimWeek}
}
if(typeof module!=='undefined')module.exports=business
else window.HotpotBusiness=business
