'use strict'
function nightBooth(Market,biz,ui){
  const {c,img,box,disk,path,stroke,linear,radial,text,plate,food,btn,area,sprite,coin,lantern,save,fx,round,local}=ui
  const {guests,stalls}=Market,m=biz.m,book=m.market
  let mode='',game=null,chosen=0,at=0,now=0,H=790,focus=0,tip='',until=0,fly=null,flash=0
  const names=['新客','常客','知己','挚友']
  function show(){
    mode='menu';until=0
    chosen=stalls.filter((s,i)=>Market.open(book,i)).length-1
  }
  function openBook(id=0){mode='book';focus=id;until=0}
  function close(){mode='';until=0;game=null;ui.exit()}
  function start(){
    game=Market.create(m,chosen)
    if(!game)return
    mode='play';at=Date.now();until=flash=0;fly=null
  }
  function pause(){if(mode==='play')mode='pause'}
  function tell(str,ms=1500){tip=str;until=now+ms}
  function finish(){
    if(!game.ended)return
    Market.settle(game,biz);biz.progress('market',game.served);mode='end';until=0;save();fx('ship')
  }
  function advance(time){
    now=time
    if(mode!=='play')return
    const lost=game.lost
    Market.tick(game,Math.max(0,time-at));at=time
    if(game.lost>lost)tell('客人等不及走了！',1100)
    finish()
  }
  function serve(f,x,y){
    const i=game.selected,guest=game.guests[i],result=Market.feed(game,f)
    if(result==='wrong'){
      flash=now;tell(guest.time<=0?'客人等不及走了！':'点错菜，耐心减 '+(game.dip===1?1:3)+' 秒',970)
      if(m.vibrate&&ui.buzz)ui.buzz()
      finish();return
    }
    fly={f,x,y,i,time:now}
    fx(result==='served'?'ship':'tap')
    if(result==='served')tell(guest.special?'招牌菜上桌！额外加 50 分':guests[guest.id].name+' 满意离桌  ·  '+game.combo+' 连单',820)
    else until=0
  }
  function avatar(id,x,y,w){sprite('guests',id,2,x,y,w,w)}
  function wood(x,y,w,h,r=16){
    box(x,y+4,w,h,r,'#481822','#2c1120',2)
    box(x,y,w,h,r,linear(y,h,'#993726','#65201e'),'#ffcd71',2)
    box(x+4,y+4,w-8,h-8,r-3,null,'#d48b4e',1)
  }
  function cream(x,y,w,h,active=false){
    box(x,y+4,w,h,15,active?'#bf5019':'#74321e','#541e0f',2)
    box(x,y,w,h,15,linear(y,h,'#fffcec','#ffe0ae'),active?'#ffbc33':'#a3562d',active?4:2)
    box(x+5,y+5,w-10,h-10,11,null,active?'#eb721a':'#efb670',1.3)
  }
  function scene(t,w,top,bottom){
    const x=195-w/2
    c.drawImage(img.shop,x,top,w,bottom-top)
    box(x,top,w,bottom-top,0,linear(top,H*.68,'rgba(28,20,61,.94)','rgba(53,35,88,.78)','rgba(128,44,36,.4)','rgba(115,31,14,.14)'))
    const moonX=324,my=H*.116
    disk(moonX,my,58,radial(moonX,my,58,'#ffe690','rgba(255,183,105,0)'))
    disk(moonX,my,21,'#fff4c5','#ffca78')
    for(let k=0;k<35;k++){
      const xx=(k*103)%371+10,yy=18+(k*41)%Math.floor(H*.28)
      disk(xx,yy,.8+Math.sin(t*1.9+k)*.55,'#ffe9a5')
    }
    stroke([[-6,37],[195,125,396,37]],'#512124',2)
    for(let i=0;i<14;i++){
      const z=(i+.5)/14
      disk(390*z,38+176*z*(1-z),3.6,'#fff4a1','#ee8735',1)
    }
    if(mode==='menu'||mode==='book'){
      for(const k of [31,359])local(k,H*.118,.78,.78,0,()=>lantern(0,0,t,k))
    }
  }
  function title(label){
    wood(90,26,210,55)
    text(label,195,54,26,'#ffe88d','#762510',4)
    round(358,32,'close',mode==='book'?show:close)
  }
  function menu(t){
    title('渡 口 夜 市')
    const v=H/790
    for(let i=0;i<4;i++){
      const x=57+i*92,y=H*.244
      avatar(i,x,y-8+Math.sin(t*2+i)*2,Math.min(111,H*.137))
      box(x-34,y+33*v,68,22,10,'#72242a','#ffd589')
      text(guests[i].name,x,y+44*v,13,'#fff2c0')
      area(x,y,91,117*v,()=>openBook(i))
    }
    const y=H*.34
    wood(13,y,364,H*.476)
    text('60 秒接单   ·   走掉 3 位客人就打烊',195,y+27*v,15,'#fff1c1')
    stalls.forEach((s,i)=>{
      const cy=y+(86+83*i)*v,enabled=Market.open(book,i),active=i===chosen
      cream(26,cy-35*v,338,68*v,active)
      plate(67,cy,54*v,49*v);food([0,1,42][i],67,cy,46*v,-.12)
      text(s.name,149,cy-10*v,17,active?'#b2350f':'#6b331d')
      text(s.target+' 单达标 · 每单 '+s.size+' 道',161,cy+12*v,12,'#854221')
      if(enabled){
        box(242,cy-16,108,32,15,active?'#147557':'#98502b')
        text(active?'已选中':book.records[i]?'最佳 '+book.records[i]+' 单':'选择',296,cy,14,'#fff8db')
      }else text('前档达标解锁',296,cy,13,'#854221')
      area(195,cy,338,70*v,()=>{
        if(enabled){chosen=i;until=0;fx('tap')}
        else tell('先在'+stalls[i-1].name+'完成 '+stalls[i-1].target+' 单')
      })
    })
    const cy=y+300*v
    coin(61,cy,10)
    text('小费 '+(stalls[chosen].tip+Market.bonus(m))+' / 单   ·   今日 '+(biz.today().tips||0)+' / 300',210,cy,15,'#ffe1a0')
    text(m.flavor.sign>=0?'招牌菜每单额外加 50 分、3 金币小费':'店铺每升一级或每摆两件装饰，每单多 1 金币',195,cy+27*v,12,'#ffe8bc')
    text('先点客人，再点菜。金框会自动移到最急的一桌',195,cy+53*v,12,'#ffdec1')
    btn(61,H*.89,94,47*v,'熟客簿',()=>openBook(),'plain','',16)
    btn(168,H*.89,103,47*v,'串串铺',()=>{mode='';ui.grill()},'green','',17)
    btn(302,H*.89,149,52*v,'开始营业',start,'hot','',19)
    const sauce=ui.dip()
    text((sauce?sauce.name:'最高得分 '+(book.high||0))+'    ·    '+(book.records[chosen]?'本档最佳 '+book.records[chosen]+' 单':'首次达标额外奖励 '+(chosen+1)*100+' 金币'),195,H*.96,13,'#fff7d0','#702a12',3)
  }
  function album(t){
    title('熟 客 簿')
    const v=H/790,id=focus,g=guests[id],count=book.visits[id],rank=Market.tier(count)
    avatar(id,195,H*.263+Math.sin(t*2)*3,H*.31)
    wood(24,H*.398,342,H*.337)
    const y=H*.45
    text(g.name+'  ·  '+names[rank],195,y,23,'#ffe9aa')
    text(g.quote,195,y+34*v,14,'#ffefd5')
    text('已接待 '+count+' 次    ·    夜市耐心 +'+rank+' 秒',195,y+72*v,16,'#ffe392')
    box(62,y+96*v,266,13,7,'#431a18','#dda963')
    if(count)box(64,y+98*v,Math.max(6,262*Math.min(1,count/20)),9,5,'#ffc231')
    text('接待 3 / 8 / 20 次各加 1 秒耐心',195,y+131*v,13,'#ffe6ce')
    const picked=book.companion===id
    btn(195,y+181*v,228,43*v,count<8?'再接待 '+(8-count)+' 次可迎宾':picked?'结束迎宾':'请到大厅迎宾',()=>{
      if(Market.toggle(m,id)){save();fx('ship')}
      else tell('接待满 8 次，就能邀请这位熟客到大厅')
    },count<8?'muted':picked?'plain':'green','',16)
    guests.forEach((a,i)=>{
      const x=61+i*89,y=H*.814
      disk(x,y,36*v,i===id?'#fff2b6':'#743724',i===id?'#ffd458':'#ffca85',i===id?4:1.6)
      avatar(i,x,y,66*v);area(x,y,82,81,()=>{focus=i;until=0})
    })
    btn(195,H*.938,174,42*v,'返回夜市',show,'hot','',16)
  }
  function play(t){
    const g=game,v=H/790
    const y=H*.395
    c.save();c.beginPath();c.rect(-500,y,1400,H+150);c.clip()
    ui.table(-500,0,1400,H+150,y);c.restore()
    ui.cloth(y+31*v)
    wood(10,10,312,47,14)
    const left=Math.ceil(g.left/1000)
    text(left+' 秒',58,34,21,left<=10?'#ffae6a':'#fff7d7')
    const met=g.served>=g.stall.target
    text(met?g.served+' 单已达标':g.served+' / '+g.stall.target+' 单',161,34,16,met?'#bdffac':'#ffe397')
    text('离桌 '+g.lost+'/3',264,34,15,'#ffefcf')
    btn(355,32,54,36,'暂停',pause,'plain','',13)
    const offset=flash&&now-flash<240?Math.sin((now-flash)*.1)*2:0
    g.guests.forEach((a,i)=>{
      const active=g.selected===i,x=69+126*i+(active?offset:0),yy=H*.242
      const ratio=a.time/a.max
      if(active)disk(x,yy-53*v,73*v,radial(x,yy-53*v,73*v,'#ffbb38','rgba(255,160,0,0)'))
      avatar(a.id,x,yy-50*v+Math.sin(t*2+i)*2,Math.min(119,121*v))
      cream(x-57,yy,114,105*v,active)
      box(x-40,yy-11,80,23,11,active?'#b33812':'#6a342a',active?'#ffe771':'#ffdd8c',1.6)
      text(guests[a.id].name,x,yy+1,13,'#fff2ca')
      if(a.special){disk(x+41,yy-15,14,'#b62117','#ffe085',2);text('招',x+41,yy-15,14,'#ffe89e')}
      const step=a.dishes.length===2?46:33
      a.dishes.forEach((f,j)=>{
        const px=x+(j-(a.dishes.length-1)/2)*step,py=yy+44*v
        food(f,px,py,Math.min(49*v,step+3))
        if(a.got.includes(f)){
          disk(px,py,14,'#28835c','#fff9d6',1.6)
          stroke([[px-7,py],[px-2,py+6],[px+8,py-6]],'#fffbe9',3.5)
        }
      })
      box(x-46,yy+73*v,92,9,5,'#64331e')
      box(x-45,yy+73*v+1,Math.max(2,90*Math.min(1,ratio)),7,4,ratio<.27?'#e84723':'#55ac61')
      text((active?'上菜中  ':'等候  ')+Math.ceil(a.time/1000)+' 秒',x,yy+93*v,12,ratio<.27?'#be2815':'#673223')
      area(x,yy-1,119,212*v,()=>{g.selected=i;until=0;fx('tap')})
    })
    const msg=now<until?tip:met?'已达标！可暂停收摊或继续冲纪录':g.guests[g.selected].special?'招牌单 · '+g.sign.name+'   额外加 50 分':'给'+guests[g.guests[g.selected].id].name+'上菜   ·   点头像可换桌'
    text(msg,195,y+17*v,15,'#fff5cd','#69230f',3)
    const row=H*.152
    g.menu.forEach((f,i)=>{
      const x=68+127*(i%3),yy=y+H*.121+Math.floor(i/3)*row
      const size=Math.min(115,row*.95)
      const a=g.guests[g.selected]
      const guide=!book.records[0]&&g.served<2&&a.dishes.includes(f)&&!a.got.includes(f)
      if(guide)disk(x,yy,size*.524,'#ffc536','#fff59c',2.6)
      plate(x,yy,size,size*.935)
      food(f,x,yy,size*.74,Math.sin(i*2.5)*.17)
      area(x,yy,119,row*.97,()=>serve(f,x,yy))
    })
    const by=H*.94
    wood(15,by-23*v,172,46*v,15)
    text(g.points+' 分    '+g.combo+' 连单',101,by,15,'#fff0b2')
    btn(286,by,176,45*v,g.tea?'全场请茶 +5 秒'+(g.dip===3?' ×'+g.tea:''):'茶已送出',()=>{
      if(Market.tea(g)){fx('ship');tell('全场耐心增加 5 秒')}
    },g.tea?'green':'muted','',16)
    if(fly&&now-fly.time<230){
      const p=(now-fly.time)/230
      food(fly.f,fly.x+(69+fly.i*126-fly.x)*p,fly.y+(H*.268-fly.y)*p-36*Math.sin(Math.PI*p),58-28*p,.4*p)
    }
  }
  function popup(){
    ui.block()
    box(-500,-500,1500,2000,0,'rgba(30,8,23,.68)')
    const y=H/2,g=game,b=g.cash
    cream(24,y-205,342,410)
    wood(80,y-226,230,55)
    text(b?b.won?'夜市红火！':'夜市打烊':'歇一会儿',195,y-198,24,'#fff1bb')
    if(!b){
      text('先选一桌，再点齐客人要的菜',195,y-122,18)
      ;['金框是当前桌，点客人可以换桌','点错菜扣 '+(g.dip===1?1:3)+' 秒耐心，耐心耗尽客人离开','请茶多等 5 秒，还可用 '+g.tea+' 次','走掉 3 位客人收摊，已达标保留成绩'].forEach((v,i)=>text(v,195,y-72+i*32,14))
      btn(195,y+82,218,48,'继续营业',()=>{mode='play';at=Date.now()},'hot')
      if(g.served>=g.stall.target)btn(195,y+149,200,40,'收摊领金币',()=>{g.ended=true;finish()},'green','',16)
      else btn(195,y+149,200,40,'放弃本轮并返回',show,'plain','',15)
    }else{
      avatar(g.visits.indexOf(Math.max(...g.visits)),195,y-112,99)
      text((g.lost>=3?'走了 3 位客人':b.won?b.high?'刷新纪录':'达标':'时间到')+'  ·  完成 '+g.served+' / '+g.stall.target+' 单',195,y-42,17)
      text(g.points+' 分   ·   最高 '+g.best+' 连单',195,y-8,16,'#874120')
      coin(93,y+30,11)
      text('小费 '+b.tips+(b.first?'   首胜 +'+(b.reward-b.tips):'')+'   共 '+b.reward,215,y+31,16,'#a02c10')
      text(b.friends.length?'新迎宾客人已解锁，去熟客簿查看':b.first&&chosen<2?'已解锁下一档 · '+stalls[chosen+1].name:'接待记录已存入熟客簿',195,y+68,14,'#26664b')
      btn(195,y+116,202,45,'再来一轮',start,'hot')
      btn(117,y+168,134,35,'返回夜市',show,'plain','',15)
      btn(273,y+168,134,35,'熟客簿',()=>openBook(g.visits.indexOf(Math.max(...g.visits))),'green','',15)
    }
  }
  function draw(height,w,top,foot,time){
    H=height;advance(time)
    const t=now/1000
    scene(t,w,top,foot)
    if(mode==='menu')menu(t)
    else if(mode==='book')album(t)
    else{play(t);if(mode!=='play')popup()}
    if(now<until&&(mode==='menu'||mode==='book')){
      box(25,H*.78-22,340,40,13,'#572214','#ffcd88')
      text(tip,195,H*.78,14,'#fff7c9')
    }
  }
  return {show,active:()=>!!mode,draw,pause,advance,playing:()=>mode==='play'}
}
if(typeof module!=='undefined')module.exports=nightBooth
else window.HotpotBooth=nightBooth
