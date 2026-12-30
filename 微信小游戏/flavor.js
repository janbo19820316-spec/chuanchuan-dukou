'use strict'
;(()=>{
  // 每味食材只占一道招牌菜，完成十六道即可集齐全册。
  const recipes=[
    ['金汤肥牛',[0,3,14],'卷卷红白纹，金黄一排排，白菇细如针。'],
    ['荷塘虾影',[1,5,2],'弯腰红将军，白玉满是孔，绿叶白梗嫩。'],
    ['山珍三鲜',[4,11,26],'菌盖刻花，裙边像扇，粗柄像鸡腿。'],
    ['巷口早点',[7,22,35],'褶子藏汤汁，金卷遇汤软，整颗蛋卤香。'],
    ['渔舟唱晚',[6,18,19],'橙肉白条纹，青壳细又长，扇子藏珍珠。'],
    ['暖冬田园',[27,28,31],'橙红长根，层层白帮，金瓜一弯。'],
    ['深海秘宝',[16,17,42],'蟹有大钳，八爪有吸盘，龙虾只取尾。'],
    ['锦绣花园',[9,24,41],'白花绿花两兄弟，再找一只绿灯笼。'],
    ['江湖麻辣',[36,37,47],'百刺牛胃，鲜嫩牛肉，最后一抹火红辣。'],
    ['双结迎春',[29,40,44],'海里打个结，豆皮打个结，春雨催竹长。'],
    ['团圆三宝',[21,33,38],'奶香夹心丸，牛肉弹牙丸，虾肉捶成滑。'],
    ['山野小炒',[10,25,43],'肥瘦三层，树上长耳朵，细叶切段香。'],
    ['彩云小锅',[8,13,30],'黄果带刺，红果多汁，紫衣细长。'],
    ['童趣拼盘',[15,32,39],'粉白小旋涡，红白仿蟹棒，迷你肉肠。'],
    ['金元宝锅',[12,20,34],'豆腐炸金黄，白鱼切薄片，蛋皮包成饺。'],
    ['星河午宴',[23,45,46],'方形罐头肉，绿星藏白籽，粉糯紫纹薯。']
  ].map(([name,items,clue])=>({name,items,clue}))
  const wraps=[['海棠红','#a62127'],['竹林青','#156059'],['夜航蓝','#224477'],['紫藤春','#613872']]
  function init(m){
    if(!m.flavor)m.flavor={stars:Array(16).fill(0),seen:[],sign:-1,wrap:-1,claimed:[],wins:[0,0,0],pairs:0}
    return m.flavor
  }
  function collect(m,foods){
    const b=init(m),n=b.seen.length
    for(const f of foods)if(Number.isInteger(f)&&f>=0&&f<48&&!b.seen.includes(f))b.seen.push(f)
    return b.seen.length-n
  }
  function shuffle(a,rng){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1))
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const all=()=>Array.from({length:48},(_,i)=>i)
  const unlocked=(b,i)=>i>=0&&i<16&&(i%4===0||b.stars[i-1]>0)
  function kitchen(m,i,rng=Math.random){
    if(!unlocked(init(m),i))return null
    const r=recipes[i],extra=shuffle(all().filter(f=>!r.items.includes(f)),rng).slice(0,6)
    return {i,r,menu:shuffle(r.items.concat(extra),rng),picked:[],locked:[],wrong:[],tries:0,result:null}
  }
  function pick(g,f){
    if(g.result||!g.menu.includes(f)||g.wrong.includes(f)||g.locked.includes(f))return false
    if(g.picked.includes(f))g.picked.splice(g.picked.indexOf(f),1)
    else if(g.picked.length<3)g.picked.push(f)
    else return false
    return true
  }
  function taste(m,g){
    if(g.result||g.picked.length!==3)return false
    const b=init(m)
    g.tries++
    g.locked=g.picked.filter(f=>g.r.items.includes(f))
    g.wrong.push(...g.picked.filter(f=>!g.locked.includes(f)))
    g.picked=g.locked.slice()
    if(g.locked.length===3){
      const stars=Math.max(1,4-g.tries),old=b.stars[g.i],best=Math.max(old,stars)
      const reward=(!old?50:0)+(best-old)*15
      b.stars[g.i]=best;m.coins+=reward
      if(b.sign===-1)b.sign=g.i
      g.result={stars,reward,added:collect(m,g.r.items)}
    }
    return true
  }
  function wrap(m,i){
    const b=init(m)
    if(!wraps[i]||b.seen.length<(i+1)*12)return false
    if(!b.claimed.includes(i)){b.claimed.push(i);m.coins+=100*(i+1)}
    b.wrap=b.wrap===i?-1:i
    return true
  }
  function match(level=-1,rng=Math.random){
    const d={rng,level,score:[0,0],round:0,champ:-1,paid:false,prize:0}
    next(d)
    return d
  }
  function next(d){
    d.round++;d.t=0;d.wait=d.round===1?2400:1150
    d.win=-1;d.cool=[0,0];d.step=[0,0]
    d.board=shuffle(all(),d.rng).slice(0,6)
    d.target=shuffle(d.board.slice(),d.rng).slice(0,Math.min(3,1+Math.floor(d.score.reduce((a,b)=>a+b,0)/2)))
    d.beat=([1550,970,580][d.level]||0)*(1+d.rng()*.22)
    d.ai=d.wait+d.beat;d.ttl=d.wait+9500
  }
  function hit(d,side,f){
    if(d.champ>=0||d.win!==-1||d.t<d.wait||d.t<d.cool[side]||!d.board.includes(f))return null
    if(f!==d.target[d.step[side]]){d.cool[side]=d.t+850;d.step[side]=0;return 'wrong'}
    if(++d.step[side]<d.target.length)return 'ok'
    d.win=side;d.doneAt=d.t+970
    if(++d.score[side]===4)d.champ=side
    return 'win'
  }
  function advance(d,ms){
    if(ms<0)return
    d.t+=ms
    if(d.champ>=0)return
    if(d.win!==-1){
      if(d.t>=d.doneAt)next(d)
      return
    }
    if(d.level>=0){
      while(d.t>=d.ai&&d.win===-1){
        hit(d,1,d.target[d.step[1]]);d.ai+=d.beat
      }
    }
    if(d.win===-1&&d.t>=d.ttl){d.win=2;d.doneAt=d.t+700}
  }
  function award(m,d){
    if(d.champ<0||d.paid)return 0
    d.paid=true
    const b=init(m)
    if(d.level===-1)b.pairs++
    else if(d.champ===0&&b.wins[d.level]++===0)d.prize=80*(d.level+1)
    m.coins+=d.prize
    return d.prize
  }
  function offer(R,s){
    if(!s.deal||s.level%7!==0||s.level%3===0||s.level%5===0)return null
    const path=R.replay(s.level,[],s.deal)
    for(let k=0;k<300&&(path.done<path.total||path.firePending);k++){
      const id=R.suggest(path)
      if(id===null||!R.act(path,id))return null
    }
    if(path.done!==path.total||path.firePending)return null
    return {level:s.level,deal:s.deal,limit:path.stores,goal:Math.min(path.streak,7+Math.floor(s.level/65)),key:''}
  }
  function contract(m,s){
    const a=init(m).order
    return a&&a.level===s.level&&a.deal===s.deal?a:null
  }
  function prize(m,s){
    const a=contract(m,s)
    if(!a)return 0
    if(a.key==='light'&&s.stores<=a.limit)return 60
    if(a.key==='run'&&s.streak>=a.goal)return 80
    return 0
  }
  const api={recipes,wraps,init,collect,unlocked,kitchen,pick,taste,wrap,match,hit,advance,award,offer,contract,prize}
  if(typeof module!=='undefined')module.exports=api
  else window.HotpotFlavor=api
})()
