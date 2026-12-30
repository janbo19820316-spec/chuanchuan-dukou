'use strict'
function festival(F,biz,ui){
  const {c,img,box,disk,stroke,path,linear,radial,text,plate,food,btn,area,sprite,save,fx,round,local,table,panda,coin,names}=ui
  const m=biz.m,b=m.flavor,styles=['小帮厨','大掌勺','熊猫宗师']
  const brown='#682816',wine='#872620',white='#fff4d0',green='#176954',gold='#ffdb80'
  let mode='',page=0,H=790,v=1,t=0,stamp=0,tip='',until=0,g,d,chosen=0,lastTime=0
  const main=()=>{mode='';ui.exit()}
  function show(key){mode=key;page=0;until=0}
  function tell(msg){tip=msg;until=stamp+1740}
  function bar(x,y,w,h,r=14,col=wine){
    box(x,y+4,w,h,r,'#49141a','#45180d',2)
    box(x,y,w,h,r,col,'#ffd57c',2)
    box(x+4,y+4,w-8,h-8,r-3,null,'rgba(247,183,89,.54)',1)
  }
  function card(x,y,w,h,active=false){
    box(x,y+4,w,h,16,'#7d3718','#592007',1.8)
    box(x,y,w,h,16,linear(y,h,'#fff9e5','#ffe2aa'),active?'#ffb623':'#883f1c',active?3.5:1.7)
    box(x+5,y+5,w-10,h-10,11,null,active?'#e8920a':'#e6aa65',1)
  }
  function label(txt,x,y,w,col=wine,size=14){
    box(x-w/2,y-12,w,24,12,col,'#ffda85',1.2)
    text(txt,x,y,size,white)
  }
  function star(x,y,r,on){
    const points=[]
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5-Math.PI/2,z=j%2?r*.54:r
      points.push([x+z*Math.cos(a),y+z*Math.sin(a)])
    }
    path(points,on?linear(y-r,2*r,'#fff886','#ffaf18'):'#e3c398',on?'#9d4510':'#a77144',1.3)
  }
  function stars(x,y,n,z=11){
    for(let j=0;j<3;j++)star(x+z*2.3*(j-1),y,z,j<n)
  }
  function header(name,back=main){
    bar(89,16,212,53,14)
    text(name,195,43,25,'#ffed99','#671919',3)
    round(356,39,'close',back)
    coin(24,41,12);text(m.coins,57,42,13,white,brown,3)
  }
  function backdrop(w,top,foot){
    c.drawImage(img.shop,195-w/2,top,w,foot-top)
    box(195-w/2,top,w,foot-top,0,linear(top,H,'rgba(86,21,23,.5)','rgba(141,45,12,.24)','rgba(97,30,9,.6)'))
  }
  function turn(){
    btn(64,H*.94,94,38*v,'上一页',()=>page=(page+3)%4,'plain','',14)
    label('第 '+(page+1)+' / 4 页',195,H*.94,105)
    btn(326,H*.94,94,38*v,'下一页',()=>page=(page+1)%4,'plain','',14)
  }
  function cook(i){g=F.kitchen(m,i);mode='make';until=0}
  function book(){
    header('百 味 坊')
    const sum=b.stars.reduce((a,v)=>a+v,0)
    const section=['铜锅四季','渔火人家','山野寻鲜','童年滋味'][page]
    bar(14,H*.125,362,H*.132,16,green)
    panda(61,H*.184,Math.min(91,102*v),1)
    text(section,175,H*.167,20,white)
    text('共获 '+sum+' / 48 星',175,H*.213,14,gold)
    btn(300,H*.191,120,47*v,'图鉴 '+b.seen.length+'/48',()=>show('atlas'),'plain','',14)
    for(let j=0;j<4;j++){
      const i=page*4+j,r=F.recipes[i],open=F.unlocked(b,i),done=b.stars[i]>0
      const yy=H*(.344+j*.135)
      card(17,yy-45*v,356,89*v,b.sign===i)
      plate(74,yy,89*v,72*v)
      food(r.items[0],74,yy-3*v,63*v,.12)
      if(done){
        food(r.items[1],56,yy+12*v,41*v,-.26)
        food(r.items[2],88,yy+12*v,44*v,.25)
      }
      text(r.name,181,yy-13*v,18,brown)
      if(b.sign===i)label('招牌',107,yy-23*v,45,green,12)
      if(open)stars(181,yy+15*v,b.stars[i],10*v)
      else text('先研成上一道',181,yy+14*v,12,'#965628')
      btn(301,yy,106,42*v,done?'查看菜谱':open?'去研发':'待解锁',()=>{
        if(!open)return tell('先研成「'+F.recipes[i-1].name+'」')
        if(done){chosen=i;mode='detail'}else cook(i)
      },done?'green':open?'hot':'muted','',15)
    }
    btn(195,H*.84,241,39*v,'串串铺  ·  归位赢蘸料',()=>{mode='';ui.grill()},'green','',16)
    turn()
  }
  function make(){
    const x=g.r
    header(x.name,()=>{mode='cook'})
    card(12,H*.126,366,H*.236)
    text(x.clue,195,H*.168,15,brown)
    for(let k=0;k<3;k++){
      const xx=87+108*k,yy=H*.251,f=g.picked[k]
      plate(xx,yy,90*v,78*v)
      if(Number.isInteger(f)){
        food(f,xx,yy,65*v,.14)
        text(names[f],xx,yy+49*v,13,brown)
        if(g.locked.includes(f))label('对',xx+29,yy-21*v,28,green,12)
        area(xx,yy,90,90*v,()=>F.pick(g,f))
      }else text('？',xx,yy,27,'#bf8352')
    }
    label(g.tries?'已试味 '+g.tries+' 次 · 正确的食材已留在盘中':'看谜面选三样，顺序不限，点原菜可撤回',195,H*.397,329,wine,14)
    for(let i=0;i<9;i++){
      const xx=69+126*(i%3),yy=H*(.492+.148*Math.floor(i/3)),f=g.menu[i]
      const picked=g.picked.includes(f),bad=g.wrong.includes(f),z=Math.min(105,106*v)
      if(picked)disk(xx,yy,z*.522,'#ffbf37','#fff7a7',2)
      plate(xx,yy,z,z*.92)
      food(f,xx,yy-6*v,z*.68)
      label(names[f],xx,yy+z*.314,74,picked?green:brown,12)
      if(bad){
        disk(xx,yy,z*.47,'rgba(49,17,11,.6)')
        text('排除',xx,yy,17,white)
      }
      area(xx,yy,110,110*v,()=>{
        if(!F.pick(g,f)){
          if(!bad&&!g.locked.includes(f))tell('已选三样，先试味或点原菜撤回')
        }else fx('tap')
      })
    }
    btn(79,H*.93,117,46*v,'重选',()=>{g.picked=g.locked.slice()},'plain','',17)
    btn(262,H*.93,213,49*v,'试 味  '+g.picked.length+'/3',()=>{
      if(!F.taste(m,g))return tell('先选齐三样食材')
      if(g.result){chosen=g.i;mode='result';until=0;save();fx('ship')}
      else{fx('tap');tell('猜对 '+g.locked.length+' 样，换掉剩下的食材')}
    },g.picked.length===3?'hot':'muted','',19)
  }
  function details(){
    const r=F.recipes[chosen],fresh=mode==='result',active=b.sign===chosen
    const back=()=>{mode='cook';page=Math.floor(chosen/4);until=0}
    header(fresh?'招牌出锅':r.name,back)
    card(17,H*.144,356,H*.571,true)
    stars(195,H*.205,fresh?g.result.stars:b.stars[chosen],21*v)
    plate(195,H*.372,272*v,194*v)
    r.items.forEach((f,i)=>food(f,195+[-58,0,58][i]*v,H*.365+[10,-24,15][i]*v,126*v,(i-1)*.38))
    text(r.name,195,H*.531,24,brown)
    text(r.items.map(k=>names[k]).join(' · '),195,H*.58,15,'#843714')
    text(fresh?'金币 +'+g.result.reward+'    新收集 '+g.result.added+' 种食材':'首次试味成功得三星，第二次得两星',195,H*.635,15,'#ab3610')
    text('招牌单额外得 50 分和 3 金币小费',195,H*.681,13,green)
    btn(195,H*.775,253,49*v,active?'当前招牌 · 去夜市':'设为夜市招牌',()=>{
      if(active){mode='';ui.night();return}
      b.sign=chosen;fx('ship');save()
    },active?'green':'hot','',18)
    btn(107,H*.897,145,46*v,'再次研发',()=>cook(chosen),'plain','',16)
    btn(281,H*.897,145,46*v,'返回菜谱',back,'plain','',16)
  }
  function atlas(){
    header('百味图鉴',()=>show('cook'))
    label('主线首通、夜市上菜和研发都能收集',195,H*.143,308,wine,14)
    card(13,H*.185,364,H*.49)
    for(let j=0;j<12;j++){
      const f=page*12+j,x=65+87*(j%4),y=H*(.26+.154*Math.floor(j/4)),seen=b.seen.includes(f)
      plate(x,y,Math.min(81,85*v),77*v)
      c.globalAlpha=seen?1:.32;food(f,x,y,60*v);c.globalAlpha=1
      text(names[f],x,y+49*v,13,seen?green:'#9d7555')
      if(seen){disk(x+27,y-20,9,green);stroke([[x+22,y-20],[x+26,y-16],[x+32,y-24]],white,2.3)}
    }
    text('已收集 '+b.seen.length+' / 48  ·  领取金币并更换桌布',195,H*.712,15,white,brown,3)
    F.wraps.forEach(([name,col],i)=>{
      const x=59+i*91,y=H*.808,need=12*(i+1),own=b.claimed.includes(i)
      bar(x-41,y-36*v,82,69*v,12,col)
      text(name,x,y-12*v,14,white)
      text(own?b.wrap===i?'已铺上':'更换':b.seen.length>=need?'领 '+(i+1)*100:need+' 种',x,y+13*v,13,gold)
      area(x,y,85,76*v,()=>{
        if(F.wrap(m,i)){save();fx('ship');tell(own?b.wrap===i?'已铺上'+name:'已收起桌布':'已铺上'+name+'，获得 '+(i+1)*100+' 金币')}
        else tell('再收集 '+(need-b.seen.length)+' 种食材即可领取')
      })
    })
    turn()
  }
  function play(level){
    d=F.match(level);mode='race';lastTime=Date.now();until=0
  }
  function versus(){
    header('拼 桌 赛')
    const y=H*.27
    panda(104,y,156*v,1);sprite('guests',3,2,285,y,151*v)
    disk(195,y,32,'#ac3119','#ffe09a',3);text('战',195,y,33,'#fff0b6','#762515',3)
    bar(15,H*.36,360,H*.224)
    text('两人面对面，各用半边屏幕',195,H*.405,19,white)
    text('看中央点菜单，从左到右依次点菜',195,H*.456,15,gold)
    text('点错停顿，重新点本轮。先赢四轮获胜',195,H*.498,14,white)
    text('已完成 '+b.pairs+' 场双人拼桌',195,H*.546,14,gold)
    btn(195,H*.65,287,56*v,'同 屏 双 人 开 战',()=>play(-1),'hot','',21)
    label('单人练习 · 挑战熊猫厨师',195,H*.748,242,green)
    styles.forEach((name,i)=>{
      const x=69+i*126
      btn(x,H*.837,113,47*v,name,()=>play(i),i===0?'green':'plain','',16)
      text(b.wins[i]?'胜 '+b.wins[i]+' 场':'首胜 +'+80*(i+1),x,H*.9,14,white,brown,3)
    })
  }
  function strike(side,f){
    if(mode!=='race'||side===1&&d.level!==-1)return
    const event=F.hit(d,side,f)
    if(!event)return
    if(event==='wrong'){if(m.vibrate&&ui.buzz)ui.buzz()}
    else fx(event==='win'?'ship':'tap')
    payout()
  }
  function payout(){
    if(d.champ>=0&&!d.paid){F.award(m,d);save()}
  }
  function advance(time){
    if(mode!=='race')return
    F.advance(d,Math.max(0,time-lastTime));lastTime=time;payout()
    if(d.champ>=0&&d.t>=d.doneAt)mode='end'
  }
  function pause(){if(mode==='race'&&d.champ<0)mode='pause'}
  function race(){
    const half=H/2
    for(let side=0;side<2;side++){
      const color=side===0?'#ac3320':'#116353'
      local(195,half,1,1,side?Math.PI:0,()=>{
        box(-195,0,390,half,0,linear(0,half,color,side?'#2b7f6f':'#d2542c',color))
        c.save()
        c.globalAlpha=.18
        const a=img.table
        if(a)c.drawImage(a,0,635,a.width,a.height-635,-195,0,390,half)
        c.restore()
        box(-189,7,378,half-15,15,null,'#ffd682',1.8)
        for(const edge of [-1,1])for(const yy of [22,half-23]){
          local(edge*171,yy,.68,.68,Math.PI/4,()=>{box(-8,-8,16,16,2,null,gold,1.6);disk(0,0,3,gold)})
        }
        const wait=d.t<d.wait,won=d.win===side,locked=d.t<d.cool[side]
        const banner=d.win===2?'平局':d.win!==-1?won?'抢到啦！':'慢了一步':locked?'点错了':wait?'准备':'按顺序'
        text(banner,-126,half*.135,16,white)
        for(let i=0;i<d.target.length;i++){
          const x=(i-(d.target.length-1)/2)*55,y=half*.14
          plate(x,y,53*v,50*v)
          if(wait)text('?',x,y,23,brown)
          else food(d.target[i],x,y,43*v)
          if(d.step[side]>i){
            disk(x+14,y+13,10,green,'#fff0aa',1.2)
            stroke([[x+9,y+13],[x+13,y+17],[x+19,y+9]],white,2.5)
          }
        }
        text(d.score[side]+' / 4',132,half*.135,20,gold)
        for(let i=0;i<6;i++){
          const x=(i%3-1)*119,y=half*(.4+.315*Math.floor(i/3)),size=Math.min(112,half*.295)
          plate(x,y,size,size*.93)
          if(!wait)food(d.board[i],x,y,size*.76,Math.sin(i)*.1)
          else text('？',x,y,26,brown)
          if(locked)disk(x,y,size*.47,'rgba(79,21,8,.45)')
          if(side===0||d.level===-1)area(195+(side?-x:x),half+(side?-y:y),115,half*.31,()=>strike(side,d.board[i]))
        }
        const title=side===0?'红方':d.level===-1?'青方':styles[d.level]
        if(side===1&&d.level>=0)panda(116,half*.921,37*v,won?1:0)
        else sprite('guests',side===0?3:0,2,116,half*.921,37*v)
        text(title+'    ·    第 '+d.round+' 轮',0,half*.923,15,white)
        const left=wait?Math.ceil((d.wait-d.t)/1000):Math.max(0,Math.ceil((d.ttl-d.t)/1000))
        text(wait?'倒计时 '+left:left+' 秒',-126,half*.923,13,gold)
      })
    }
    btn(195,H/2,70,30,'暂停',pause,'plain','',13)
    if(mode==='race')return
    ui.block()
    box(-500,-500,1500,2000,0,'rgba(33,13,13,.62)')
    card(26,half-197,338,394,true)
    if(mode==='pause'){
      panda(195,half-105,125)
      text('拼桌暂停',195,half-17,24,brown)
      btn(195,half+53,224,52,'继续比赛',()=>{mode='race';lastTime=Date.now()},'hot')
      btn(195,half+129,168,44,'退出比赛',()=>show('versus'))
    }else{
      if(d.champ===1&&d.level>=0)panda(195,half-124,120,1)
      else sprite('guests',d.champ===0?3:0,2,195,half-124,119)
      text(d.champ===0?'红方胜出！':d.level===-1?'青方胜出！':'熊猫胜出！',195,half-38,24,brown)
      text('红方  '+d.score[0]+'  比  '+d.score[1]+'  青方',195,half+3,20,green)
      text(d.prize?'首次战胜熊猫，金币 +'+d.prize:'共比拼 '+d.round+' 轮',195,half+40,15,brown)
      btn(195,half+92,212,48,'再来一局',()=>play(d.level),'hot')
      btn(195,half+151,172,37,'返回拼桌赛',()=>show('versus'),'plain','',15)
    }
  }
  function draw(h,w,top,foot,now){
    H=h;v=h/790;t=now/1000;stamp=now;advance(now)
    backdrop(w,top,foot)
    if(mode==='cook')book()
    else if(mode==='make')make()
    else if(mode==='result'||mode==='detail')details()
    else if(mode==='atlas')atlas()
    else if(mode==='versus')versus()
    else race()
    if(stamp<until)label(tip,195,H*.868,307,green)
  }
  return {show,draw,active:()=>!!mode,multi:()=>mode==='race'&&d.level===-1,pause,advance}
}
if(typeof module!=='undefined')module.exports=festival
else window.HotpotFair=festival
