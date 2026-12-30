'use strict'
function grillGame(S,biz,ui){
  const {c,img,box,disk,stroke,path,linear,radial,text,food,plate,cover,btn,area,round,local,save,fx,panda,coin,table}=ui
  const m=biz.m,b=S.init(m)
  const ink='#59250e',gold='#ffdb82',cream='#fff6d8',wine='#942819',green='#145e50'
  let mode='',g=null,source=-1,tip='',until=0,H=790,v=1,t=0,arc=null,book=0,back=null,blocked=false,time=0
  let hand=null
  function message(s,ms=1650){tip=s;until=time+ms}
  function begin(level){
    if(b.current&&!b.current.result&&b.current.level!==level&&b.current.level===S.unlocked(b))b.pending=b.current
    if(b.pending&&level===b.pending.level&&level===S.unlocked(b)){
      g=b.current=b.pending;b.pending=null
    }else g=S.start(b,level)
    mode='play';source=-1;hand=null;arc=null;until=0;blocked=false;save()
  }
  function show(fn){
    back=fn||ui.lobby
    source=-1;arc=null;until=0
    if(!b.current)begin(1)
    else{
      g=b.current
      if(g.result&&g.level<S.count)begin(S.unlocked(b))
      else{blocked=S.stuck(g);mode=g.result?'map':blocked?'stuck':'play'}
    }
    book=Math.floor((g.level-1)/10)
  }
  function leave(fn){
    mode='';hand=null;save();(fn||back)()
  }
  function change(key){
    source=-1;hand=null;arc=null;until=0;mode=key
    if(key==='map')book=Math.floor((g.level-1)/10)
  }
  function resume(){change(g.result?'won':blocked?'stuck':'play')}
  function play(i){
    if(mode!=='play'||arc&&time-arc.at<305)return
    const a=g.rows[i]
    if(S.locked(g,i))return message('再出 '+(g.unlock-S.served(g))+' 串，这根签就会解冻')
    if(S.full(a))return message('这串已经上桌啦')
    if(i===source){source=-1;until=0;return}
    if(source<0){
      if(!a.length)return message('先点一根有食材的签')
      source=i;until=0;fx('tap');return
    }
    const result=S.move(g,source,i)
    if(!result){
      source=a.length?i:-1
      message(a.length===4?'这根签已满，改选了它':'顶端不同，已改选这根签',1150)
      return
    }
    arc={...result,at:time};source=-1;until=0
    if(result.thaw)message('炉火正旺，冰封签解冻！')
    else if(result.done)message('一串上桌！',1000)
    else if(result.reveal)message('盖下藏着'+ui.names[S.top(g.rows[result.from])],1120)
    fx(result.done?'ship':'tap')
    if(S.win(g)){
      const before=S.stars(b),r=S.finish(m,g)
      if(r.first)biz.progress('grill')
      const gift=S.dips.find(s=>before<s.need&&S.stars(b)>=s.need)
      if(gift)r.gift=gift.name
      mode='won'
    }else if(S.stuck(g)){blocked=true;mode='stuck'}
    save()
  }
  function label(x,y,w,s,color=wine,size=14){
    box(x-w/2,y-12,w,24,12,color,'#fcd076',1.5)
    text(s,x,y,size,cream)
  }
  function star(x,y,r,lit){
    const pts=[]
    for(let i=0;i<10;i++){
      const a=Math.PI*i/5-Math.PI/2,z=r*(i%2?.52:1)
      pts.push([x+z*Math.cos(a),y+z*Math.sin(a)])
    }
    path(pts,lit?linear(y-r,2*r,'#fffaaa','#ffaf07'):'#cfaf89',lit?'#94400f':'#8d603d',1.35)
  }
  function three(x,y,r,n){for(let k=0;k<3;k++)star(x+(k-1)*r*2.32,y,r,n>k)}
  function panel(title,h,close){
    const y=H/2-h/2
    box(14,y+6,362,h,23,'#82300e',ink,2.5)
    box(14,y,362,h,23,linear(y,h,'#fff9e7','#ffdfa2'),ink,2.5)
    box(20,y+6,350,h-12,19,null,'#e48d39',1.6)
    box(83,y-14,224,54,16,linear(y-14,54,'#fa642c','#ae210d'),ink,2)
    box(87,y-10,216,46,13,null,gold,1.3)
    text(title,195,y+12,22,cream,'#973014',3)
    if(close)round(345,y+26,'close',close)
  }
  function layout(i){
    const n=g.rows.length,one=n<=5,cols=one?n:Math.ceil(n/2),bottom=i>=cols
    const num=bottom?n-cols:cols
    const pitch=366/num
    const unit=one?Math.min(94*v,pitch*.76):Math.min(53*v,pitch*.77)
    const rail=H*(one?.782:bottom?.826:.49)
    return {x:195+((i%cols)-(num-1)/2)*pitch,rail,unit,pitch,one}
  }
  const fy=(a,j)=>a.rail-(.81+j*.965)*a.unit
  function at(x,y){
    return g.rows.findIndex((_,i)=>{
      const p=layout(i)
      return Math.abs(x-p.x)<p.pitch*.5&&y>p.rail-p.unit*4.37-8*v&&y<p.rail+25*v
    })
  }
  function down(x,y){
    hand=null
    if(mode==='play'&&source>=0&&at(x,y)===source)hand={from:source,startX:x,startY:y,drag:false}
  }
  function drag(x,y,stop=false){
    if(!hand||mode!=='play'||source!==hand.from)return false
    if(Math.hypot(x-hand.startX,y-hand.startY)>13)hand.drag=true
    if(!hand.drag){if(stop)hand=null;return false}
    hand.x=x;hand.y=y;hand.to=at(x,y)
    hand.n=S.amount(g,source,hand.to)
    if(stop){
      const p=hand;hand=null
      if(p.n){time=Date.now();play(p.to)}
      else{source=-1;message('请拖到绿色空位或相同食材上',1150)}
    }
    return true
  }
  function cancel(){if(hand)source=-1;hand=null}
  function brazier(y){
    const glow=linear(y-68*v,73*v,'rgba(246,133,10,0)','rgba(255,123,15,.52)','#ffbc3e')
    box(12,y-69*v,366,78*v,8,glow)
    for(let j=0;j<25;j++){
      const x=22+j*14.3,p=(t*.6+j*.318)%1
      disk(x,y-p*34*v,2+Math.sin(t*1.6+j),'#ffe295')
      local(x,y+2,1,1,Math.cos(j)*.3,()=>box(-10,-8,20,13,4,linear(-8,13,'#ffb22e','#cf4411','#662013'),'#a42f13',1))
    }
    box(6,y+4,378,27*v,9,'#431b0c','#311009',2)
    box(6,y,378,25*v,9,linear(y,26*v,'#ffcd75','#b65823','#853415'),'#682209',1.7)
    for(const x of [18,372])disk(x,y+12*v,4.5,gold,'#874222',1)
    stroke([[27,y+6*v],[363,y+6*v]],'#ffdb90',1.2)
  }
  function rack(i){
    const p=layout(i),{x,rail:y,unit:u,pitch}=p,a=g.rows[i]
    const active=source===i,valid=source>=0&&S.amount(g,source,i)>0,done=S.full(a),ice=S.locked(g,i)
    const bottom=y+u*.18,tipY=y-u*4.37,w=Math.min(u*1.17,pitch-5)
    const hover=valid&&hand&&hand.drag&&hand.to===i
    if(active||valid||ice){
      const fill=ice?'rgba(143,229,255,.28)':active?'rgba(255,176,0,.3)':'rgba(31,211,134,.26)'
      box(x-w/2,tipY-5,w,bottom-tipY+8,18,hover?'rgba(37,237,162,.54)':fill,ice?'#99efff':active?'#ffdb51':'#77ffbf',hover?4:2.2)
    }
    path([[x-3.6,bottom],[x-3.6,tipY+14],[x,tipY],[x+3.6,tipY+14],[x+3.6,bottom]],'#ffdd92','#632712',1.4)
    stroke([[x-1.1,bottom],[x-1.1,tipY+15]],'#fff3bb',1)
    for(let j=0;j<4;j++){
      const yy=fy(p,j)
      if(j>=a.length){
        disk(x,yy,u*.285,'rgba(255,230,188,.13)','rgba(255,230,176,.65)',1.6)
        if(valid&&j===a.length){
          disk(x,yy,u*.28,green,'#baffc9',2)
          stroke([[x-u*.14,yy],[x+u*.14,yy]],cream,3)
          stroke([[x,yy-u*.14],[x,yy+u*.14]],cream,3)
        }
        continue
      }
      if(arc&&arc.to===i&&j>=a.length-arc.n&&time-arc.at<305)continue
      if(active&&hand&&hand.drag&&j>=a.length-(hand.n||1))continue
      const lift=active&&j===a.length-1?u*.18+Math.sin(t*5)*2:0
      if(S.hidden(g,i,j))cover(x,yy,u*.91,u*.91)
      else{
        if(active&&lift)disk(x,yy-lift,u*.54,radial(x,yy-lift,u*.54,'#fff4a4','rgba(255,194,54,0)'))
        food(a[j],x,yy-lift,u*1.04,Math.sin(i*6.4+j*2)*.12)
      }
    }
    if(ice){
      box(x-w/2+2,tipY,w-4,bottom-tipY,15,'rgba(120,207,255,.4)','#bff5ff',1.6)
      for(let j=0;j<3;j++)stroke([[x-w*.36,tipY+(.9+j)*u],[x+w*.36,tipY+(.34+j)*u]],'#e5f7ff',1.8)
      label(x,y-2*u,Math.min(w,66),'冰封 '+(g.unlock-S.served(g)),'#13609d',13)
    }
    const sy=y+12*v
    if(done)label(x,sy,Math.min(pitch-5,65),'已出餐',green,13)
    else if(active||valid)label(x,sy,Math.min(pitch-5,66),active?'已选':hover?'松手':'放这里',active?wine:green,13)
    else{
      box(x-13,sy-10*v,26,20*v,5,ice?'#27728a':'#753012',gold,1.3)
      text(i+1,x,sy,13,cream)
    }
    area(x,(tipY+sy)/2,pitch-2,sy-tipY+27*v,()=>play(i))
  }
  function animate(){
    if(!arc)return
    const delta=time-arc.at
    const a=layout(arc.from),b=layout(arc.to),p=Math.min(1,delta/305)
    if(p<1){
      for(let k=0;k<arc.n;k++){
        const y0=fy(a,g.rows[arc.from].length+k),y1=fy(b,g.rows[arc.to].length-arc.n+k)
        food(arc.f,a.x+(b.x-a.x)*p,y0+(y1-y0)*p-Math.sin(p*Math.PI)*66*v,b.unit*1.06,.5*Math.sin(p*Math.PI))
      }
    }else if(arc.done&&delta<780){
      const q=(delta-305)/475
      c.globalAlpha=1-q
      for(let i=0;i<9;i++)star(b.x+Math.sin(i*6.28/9)*b.unit*(.35+.49*q),b.rail-(2.3+Math.cos(i*6.28/9)*(.8+q))*b.unit,5+q*2,true)
      c.globalAlpha=1
    }
  }
  function board(w,top,foot){
    c.drawImage(img.shop,195-w/2,top,w,foot-top)
    box(195-w/2,top,w,foot-top,0,linear(0,H,'rgba(76,15,6,.14)','rgba(85,25,8,.45)','rgba(39,10,4,.08)'))
    const one=g.rows.length<=5
    box(68,10,254,53*v,14,linear(10,53*v,'#ab3419','#7e180e'),'#ffe299',2.2)
    text('串串铺  ·  第 '+g.level+' 关',195,36*v+1,22,cream,'#69200b',2.7)
    panda(35,37*v,57*v,mode==='won'?1:0)
    round(358,36*v,'close',()=>leave())
    const y=H*.116
    box(15,y-16,360,32,15,'#6f2c14','#ffdc8a',1.4)
    text('出餐 '+S.served(g)+' / '+g.types,77,y,15,cream)
    text('已走 '+g.steps+' 步',195,y,15,cream)
    star(275,y,10,true);text('三星 ≤ '+g.par,323,y,14,gold)
    const zoneTop=H*.151
    const high=H*.722
    box(7,zoneTop,376,high,18,linear(zoneTop,high,'#7f3b1f','#481c12','#7f3816'),'#4d1b0e',2.5)
    box(10,zoneTop+3,370,high-6,15,null,'#f4ad5b',2)
    if(img.table){
      const a=img.table
      c.save();c.globalAlpha=.17
      c.drawImage(a,0,625,a.width,a.height-625,13,zoneTop+8,364,high-16)
      c.restore()
    }
    if(one){
      const yy=H*.199
      label(195,yy,276,'四份同类成一串 · 从签尖开始挪',wine,15)
      if(g.level===1&&!g.steps&&source<0){
        text('点满签，再点空签，也可以直接拖过去',195,yy+31*v,15,gold)
      }else text('每签最多放四份食材',195,yy+31*v,14,gold)
    }
    if(!one)brazier(H*.49)
    brazier(H*(one?.782:.826))
    g.rows.forEach((a,i)=>rack(i))
    animate()
    if(hand&&hand.drag&&source>=0){
      const size=layout(source).unit*.92
      for(let j=0;j<(hand.n||1);j++){
        food(S.top(g.rows[source]),hand.x,hand.y-size*(.55+j*.63),size,.12)
      }
    }
    const msg=time<until?tip:source>=0?'已选 '+(source+1)+' 号签，点绿色目标移动，再点原签取消':
      g.unlock>S.served(g)?'先做好 '+(g.unlock-S.served(g))+' 串，冰封签就会解冻':
      g.veil.some(Boolean)?'移走顶端食材，会自动揭开下一份':'可移到空签，或顶端食材相同的签上'
    text(msg,195,H*.896,14,cream,'#662204',3)
    btn(57,H*.951,92,41*v,'路线',()=>change('map'),'plain','',16)
    btn(154,H*.951,89,41*v,'玩法',()=>change('help'),'plain','',16)
    btn(248,H*.951,85,41*v,'重摆',()=>change('reset'),'hot','',16)
    btn(340,H*.951,83,41*v,'蘸料',()=>change('dips'),'green','',16)
  }
  function overlay(){
    const mid=H/2
    ui.block()
    if((mode==='won'||mode==='stuck')&&arc&&time-arc.at<760)return
    box(-500,-500,1400,2000,0,'rgba(41,13,7,.66)')
    if(mode==='map'){
      panel('串串路线',491,resume)
      text('第 '+(book+1)+' 站 · '+S.stages[book],195,mid-166,20,ink)
      text('共 '+b.marks.length+' / 80 关    已收集 '+S.stars(b)+' / 240 星',195,mid-132,14,'#9b4919')
      for(let i=0;i<10;i++){
        const k=book*10+i+1,x=71+i%5*62,y=mid-64+Math.floor(i/5)*94,open=k<=S.unlocked(b)
        btn(x,y,51,47,k,()=>{
          if(!open)return
          if(k===g.level&&!g.result)resume()
          else begin(k)
        },!open?'muted':g.level===k?'hot':'green','',17)
        three(x,y+41,7.2,b.marks[k-1]||0)
      }
      text('每站末关首次通关额外奖励 100 金币',195,mid+120,14,ink)
      btn(111,mid+184,135,42,'上一站',()=>book=(book+7)%8,'plain','',16)
      btn(279,mid+184,135,42,'下一站',()=>book=(book+1)%8,'plain','',16)
    }else if(mode==='dips'){
      panel('夜市蘸料',540,resume)
      text('共 '+S.stars(b)+' 星 · 选一种带到夜市',195,mid-193,16,ink)
      S.dips.forEach((d,i)=>{
        const y=mid-129+85*i,own=S.stars(b)>=d.need,used=b.dip===i
        box(33,y-37,324,77,14,used?'#d7f1d8':'#fff6d8',used?green:'#d79756',1.5)
        plate(69,y-8,53,48)
        disk(69,y-8,19,d.tint,'#933314',1.5)
        food(d.item,69,y-9,29,.15)
        text(d.name,164,y-14,17,ink)
        text(d.info,177,y+16,12,'#853e19')
        btn(304,y-6,78,36,used?'已选':own?'选用':d.need+' 星',()=>{
          if(S.equip(b,i)){fx('ship');save()}
        },!own?'muted':used?'green':'plain','',14)
      })
      btn(195,mid+208,219,45,'去夜市营业',()=>leave(ui.night),'hot','',18)
    }else if(mode==='help'){
      panel('串串怎么挪',426,resume)
      panda(195,mid-126,85,1)
      ;['先选一根签，再点亮起的目标签。','签尖相同的食材会一起移到空位。','空签可以接任意食材，满四份同类即出餐。','移开食材能揭盖，按要求出餐可解除冰封。','不限时，不限步。步数越少，星级越高。','星星可解锁夜市蘸料，重复过关只补差额。'].forEach((s,i)=>text(s,195,mid-55+i*32,14,ink))
      btn(195,mid+158,180,44,'继续摆串',resume,'hot')
    }else if(mode==='reset'){
      panel('重新摆签？',235,resume)
      text('本关将换一套摆法，步数清零。',195,mid-15,16)
      text('已获得的星星和奖励保留。',195,mid+16,14)
      btn(123,mid+65,119,40,'取消',resume)
      btn(266,mid+65,119,40,'换一盘',()=>begin(g.level),'hot')
    }else if(mode==='stuck'){
      panel('签位卡住了',330)
      panda(195,mid-60,103,3)
      text('没有可以合并的食材了，换一盘试试',195,mid+14,15)
      btn(195,mid+71,203,44,'重新摆签',()=>begin(g.level),'hot')
      btn(195,mid+125,173,34,'返回',()=>leave(),'plain','',15)
    }else{
      const r=g.result
      panel('这一炉齐了！',445)
      panda(195,mid-118,108,1)
      three(195,mid-40,21,r.stars)
      text('第 '+g.level+' 关  ·  '+g.steps+' 步  ·  最佳 '+b.best[g.level-1]+' 步',195,mid+3,17,ink)
      coin(159,mid+40,11);text('+'+r.reward,208,mid+40,19,'#a34311')
      text(r.gift?'解锁蘸料 · '+r.gift:'已收集 '+S.stars(b)+' 星，去蘸料页选用',195,mid+76,15,green)
      btn(195,mid+123,230,48,g.level===S.count?'查看路线':'下一关',()=>g.level===S.count?change('map'):begin(g.level+1),'hot','',20)
      btn(81,mid+179,98,36,'再挑战',()=>begin(g.level),'plain','',14)
      btn(195,mid+179,102,36,'选蘸料',()=>change('dips'),'green','',14)
      btn(309,mid+179,94,36,'返回',()=>leave(),'plain','',14)
    }
  }
  function draw(h,w,top,foot,now){
    H=h;v=h/790;time=now;t=now/1000
    board(w,top,foot)
    if(mode!=='play')overlay()
  }
  return {show,draw,down,drag,cancel,active:()=>!!mode}
}
if(typeof module!=='undefined')module.exports=grillGame
else window.HotpotGrill=grillGame
