'use strict'
function runHotpot(env,R,paint,img){
  const c=env.canvas.getContext('2d')
  const {ink,box,disk,stroke,path,text,linear,radial,local,food,plate,cover,table,pot,ticket,button,roundButton}=paint(c,img)
  const key='chuanchuan.tongguo.v3'
  const clamp=(a,b,v)=>Math.max(a,Math.min(b,v))
  let data=null,storageOK=true
  try{data=JSON.parse(env.read(key)||'null')}catch(e){}
  let cleared=Number.isInteger(data&&data.cleared)?clamp(0,R.count,data.cleared):0
  const current=data&&data.schema===4
  // 新餐盘的食材与旧版编号不同，只迁移已通过的关卡和音效设置。
  let level=current&&Number.isInteger(data.level)&&data.level===cleared&&cleared>0?
    cleared:Math.min(cleared+1,R.count)
  let sound=!data||data.sound!==false
  let actions=current&&Array.isArray(data.actions)&&data.actions.length<=420?data.actions:[]
  const limit=3
  const labels={undo:'撤销',hint:'提示',skill:'技能'}
  const emptyUses=()=>({undo:0,hint:0,skill:0})
  let used=emptyUses()
  if(current&&data.used)for(const id of Object.keys(used)){
    if(Number.isInteger(data.used[id]))used[id]=clamp(0,limit,data.used[id])
  }
  let reward='',adTime=0,adLast=0,busyAd=false,requestId=0
  const demo=env.video.mode==='demo',ads=env.video.mode!=='off'
  const gifts={add:'本局增加一个备菜碟',undo:'撤销上一步操作',hint:'标出下一步该点的菜',clear:'把暂存的菜送回待上桌餐盘',scoop:'自动配齐第一张未完成的订单',extra:'将当前订单的食材重新摆上桌'}
  const category=id=>id==='add'?null:(id==='undo'||id==='hint'?id:'skill')
  let s
  const deal=current&&R.allowed(level,data.deal)?data.deal:level<4||actions.length?0:R.newDeal(level)
  try{s=R.replay(level,actions,deal)}catch(e){s=R.replay(level,[],R.newDeal(level));actions=[]}
  let dialog='',page=0
  let now=Date.now(),last=0,running=true,loopId=1
  let width,height,scale,X,Y,H,head,ph,pw,trayY,start,end,dy,base,top,foot
  let buttons=[],hits=[],flights=[],bursts=[],slots={},checks={},landing={},focus=null
  let toast='',toastEnd=0,combo=0,comboAt=0,winAt=0,best=0,praise='',popAt=0,flashing=0
  if(actions.length&&Number.isInteger(data.best))best=clamp(0,s.total,data.best)
  let oldDishes={},slideTime=0
  const biz=(typeof module!=='undefined'?require('./profile.js'):window.HotpotBusiness)(data&&data.business,cleared,R)
  const M=biz.m
  const flavor=typeof module!=='undefined'?require('./flavor.js'):window.HotpotFlavor
  const S=typeof module!=='undefined'?require('./skewer.js'):window.HotpotSkewer
  const grillFactory=typeof module!=='undefined'?require('./grill.js'):window.HotpotGrill
  const grill=grillFactory(S,biz,{c,img,box,disk,stroke,path,linear,radial,text,food,plate,cover,btn,area,round,local,save,fx:soundFx,panda,coin,table,names:R.names,
    lobby,night:()=>night.show(),block(){buttons=[]}})
  const fairFactory=typeof module!=='undefined'?require('./fair.js'):window.HotpotFair
  const fair=fairFactory(flavor,biz,{c,img,box,disk,path,stroke,linear,radial,text,plate,food,btn,area,sprite,coin,panda,save,fx:soundFx,round,local,table,buzz:env.buzz,names:R.names,
    exit:lobby,night:()=>night.show(),grill:()=>grill.show(()=>fair.show('cook')),block(){buttons=[]}})
  function cloth(y){
    const id=M.flavor.wrap
    if(!flavor.wraps[id])return
    const color=flavor.wraps[id][1]
    path([[110,y],[280,y],[347,H+5],[43,H+5]],color,'#ffcc75',3)
    for(const side of [-1,1]){
      stroke([[195+side*77,y],[195+side*141,H+5]],'#ffe0a2',1.3)
      for(let k=0;k<9;k++){
        const t=(k+.5)/9,x=195+side*(68+62*t),yy=y+(H-y)*t
        local(x,yy,.66,.66,Math.PI/4,()=>{
          box(-6,-6,12,12,3,null,'#ffdf97',1.6)
          disk(0,0,2,'#ffd48c')
        })
      }
    }
  }
  const market=typeof module!=='undefined'?require('./night.js'):window.HotpotMarket
  const boothFactory=typeof module!=='undefined'?require('./booth.js'):window.HotpotBooth
  const night=boothFactory(market,biz,{c,img,box,disk,path,stroke,linear,radial,text,plate,food,btn,area,sprite,coin,lantern,save,fx:soundFx,round,local,table,cloth,buzz:env.buzz,
    exit:lobby,grill:()=>grill.show(()=>night.show()),dip:()=>S.dips[S.selected(M)],block(){buttons=[]}})
  let home=true,detail=0,daily=0,campaign=null,award=0,unlock=-1,peek=0
  const shape=typeof module!=='undefined'?require('./shape.js'):window.HotpotShape
  let rankTab=0,notice='',noticeAt=0,backup=null
  const has=i=>M.show.includes(i)
  const notify=t=>{notice=t;noticeAt=Date.now()+2200;draw()}
  const rank=()=>[M.paid,M.best,M.owned.length,biz.today().score,biz.day()]
  const share=challenge=>{
    const title=challenge?'今日同桌挑战 · 来比比谁的连击高':'串串渡口 · '+(M.skin<0?biz.shops[M.shop]:biz.pots[M.skin]+'锅')+'开锅啦！'
    if(env.share)env.share(title,challenge,notify)
    else notify('微信版可分享，试玩版请发送试玩文件')
  }
  let fireAt=0,invite=env.duel,pendingInvite=null,rival=null
  function duelResult(){
    if(!rival||rival.deal!==s.deal||!Number.isInteger(rival.best)||rival.best<=0||rival.best>s.total)return '最高 '+best+' 连击'
    const outcome=best>rival.best?'胜出':best===rival.best?'平手':'惜败'
    return outcome+'   ·   我的连击 '+best+'   好友 '+rival.best
  }
  function inviteTable(){
    if(!env.share)return notify('微信版可邀请好友挑战同一盘菜')
    const score=best?' · 我的最高连击 '+best:''
    env.share('第 '+level+' 关猛火挑战'+score+'，来比一比！',false,notify,null,{level,deal:s.deal,best})
  }
  function showFire(){
    dialog='fire';fireAt=now;toastEnd=0
  }
  function intro(){
    if(s.firePending)return showFire()
    if(actions.length)return
    if(!daily&&level>M.paid&&!flavor.contract(M,s)){
      const offer=flavor.offer(R,s)
      if(offer)M.flavor.order=offer
    }
    const order=!daily&&flavor.contract(M,s)
    if(order&&!order.key){dialog='order';return}
    if(s.rule.z===3)peek=now+3000
    if(s.marks.length)message((level%5?'突发炉火':'猛火挑战')+' · 本局需要点火 '+s.marks.length+' 次',2700)
    else if(level>120)message(s.rule.help[0],3500)
  }
  function enter(){
    home=false;resetFx();noticeAt=0
    dialog=s.failed?'fail':s.done===s.total?'win':''
    if(!s.failed)intro()
    save()
  }
  function lobby(){
    if(daily){
      ;({s,actions,level,used,best,award,unlock}=campaign)
      daily=0;campaign=null
    }
    if(env.hideRank)env.hideRank()
    home=true;resetFx();dialog='';save()
    if(pendingInvite){
      invite=pendingInvite;pendingInvite=null;dialog='duel'
    }
  }
  function challenge(table){
    if(!home)return
    rival=table||null
    campaign={s,actions,level,used,best,award,unlock}
    daily=table?-1:biz.day();level=table?table.level:8+(daily*47)%110
    s=R.replay(level,[],table?table.deal:R.choices(level)[daily%8])
    actions=[];best=award=0;unlock=-1
    used=table?emptyUses():biz.today().used||emptyUses();enter()
  }
  function sprite(name,i,n,x,y,w,h=w){
    const a=img[name]
    if(!a)return
    const u=a.width/n,v=a.height/n
    c.drawImage(a,i%n*u,Math.floor(i/n)*v,u,v,x-w/2,y-h/2,w,h)
  }
  function panda(x,y,w,mood=0){
    sprite('panda',mood,2,x,y,w,w*.97)
    if(has(7))sprite('props',2,3,x,y-w*.4,w*.39,w*.33)
  }
  function coin(x,y,r){
    disk(x,y,r,linear(y-r,2*r,'#fff29e','#e18713'),'#913809',1.5)
    disk(x,y,r*.74,'#ffbe2c','#fff495',1.35)
    box(x-r*.26,y-r*.26,r*.52,r*.52,1,'#b5670d','#ffef81',1)
  }
  function gear(x,y){
    disk(x,y+2,19,'#843b16',ink)
    disk(x,y,19,linear(y-19,38,'#fff7d7','#ffbb65'),ink)
    local(x,y,1,1,0,()=>{
      for(let j=0;j<8;j++){c.rotate(Math.PI/4);box(-2.5,-12,5,6,1,ink)}
      disk(0,0,9.6,ink);disk(0,0,4.6,'#ffe4b0')
    })
    area(x,y,44,44,()=>{dialog=home?'settings':'pause'})
  }
  function badge(x,y){
    box(x-3,y-14,77,28,14,'#753117','#ffc25b',1.5)
    coin(x+6,y,11)
    text(M.coins,x+44,y,M.coins>99999?12:14,'#fff1bd')
  }
  function steam(x,y,t,wide=50){
    for(let i=0;i<5;i++){
      const p=(t*.44+i*.2)%1
      c.globalAlpha=(1-p)*.57
      const xx=x+Math.sin(t*2+i)*8+(i-2)*wide*.34,yy=y-p*54
      disk(xx,yy,12+p*12,radial(xx,yy,12+p*12,'#fffce5','rgba(255,247,220,0)'))
    }
    c.globalAlpha=1
  }
  function lantern(x,y,t,side){
    local(x,y,1,1,Math.sin(t*1.7+side)*.07,()=>{
      stroke([[0,-40],[0,0]],ink,2)
      box(-11,-4,22,9,2,'#fcbc42',ink)
      local(0,23,1,.93,0,()=>{
        disk(0,0,23,radial(-4,-5,26,'#ffa54a','#ec3312','#a51b06'),ink)
        for(const k of [-1,1])stroke([[0,-22],[k*18,-12,k*18,14,0,22]],'#ffb448',1.3)
      })
      box(-9,43,18,7,2,'#fbc735',ink)
      for(let i=-1;i<2;i++)stroke([[i*3,50],[i*4,67]],'#d4380e',3)
    })
  }
  function openRank(i){
    rankTab=i
    if(env.rank)env.rank(i,rank())
  }
  function drawHome(t){
    hits=[]
    const y=H*.51,w=width/scale
    c.drawImage(img.shop,-X/scale-1,top-1,w+2,foot-top+2)
    if(has(2)||M.shop>=3)for(const x of [9,381])for(let i=1;i<7;i++){
      local(x,58+i*42,.87,.87,Math.PI/4,()=>box(-10,-10,20,20,2,null,'#f2b550',2))
    }
    if(has(0)||M.shop>=2){lantern(34,71,t,0);lantern(356,71,t,2)}
    const v=H/790
    box(12,12,117,37,19,'#722d18','#ffcf86',1.6)
    panda(33,28,46)
    text(biz.title(),89,23,13,'#fff7d3')
    text('等级 '+biz.level(),89,39,11,'#ffd16b')
    area(74,30,121,50,()=>dialog='achieve')
    badge(244,30);gear(360,30)
    const titleY=H*.145
    if(has(3)||M.shop>=4){
      box(74,titleY-30,242,60,13,'#8c2513','#ffde7c',3)
      box(80,titleY-24,230,48,9,null,'#f6b63e',1)
    }
    text('串 串 渡 口',195,titleY+3,38,'#b9340c','#773011',8)
    text('串 串 渡 口',195,titleY,38,'#fff0ae','#b33710',4)
    box(119,titleY+29,152,25,13,'#893719','#fbd887')
    text(biz.shops[M.shop]+'  ·  '+(M.shop+1)+' 级',195,titleY+42,13,'#fff7ce')
    if(has(1)||M.shop>=1)for(const x of [22,368]){
      sprite('props',1,3,x,y-42,82,108)
    }
    if(has(6)||M.shop===5){
      const a=M.shop===5?'#09666a':'#9d2220'
      path([[111,y],[279,y],[337,H],[53,H]],a,'#f0b849',3)
      for(const k of [-1,1])stroke([[195+k*75,y],[195+k*130,H]],'#ffd87a',2)
    }
    cloth(y)
    const ph=Math.min(219,H*.272)
    panda(195,y-ph*.48+Math.sin(t*2)*2,ph,Math.floor(t)%10===8?1:0)
    if(M.market.companion>=0){
      sprite('guests',M.market.companion,2,81,y-ph*.26+Math.sin(t*2.4)*2,ph*.55)
    }
    const plates=[[0,60,0],[1,330,-3],[2,42,50],[3,348,47]]
    plates.forEach(([f,x,d])=>{
      const py=y+(d+8)*v
      plate(x,py,87,61)
      for(let j=0;j<3;j++)food(f,x+(j-1)*16,py+(j===1?-9:5),42,(j-1)*.38)
    })
    if(has(4)||M.shop>=4)for(const x of [47,343]){
      const yy=y+101*v
      sprite('props',8,3,x,yy-8,78,69)
    }
    if(M.skin<0)pot(y-39,210,146*v,t)
    else sprite('pots',M.skin,4,195,y+30*v,199*v,181*v)
    steam(195,y-10,t)
    if(M.skin===4)steam(195,y+42*v,t*1.5,84)
    const icon=(x,yy,label,id,act)=>{
      plate(x,yy,58,56)
      if(id===80)sprite('pots',4,4,x,yy,53)
      else if(id===81){food(0,x-8,yy,36);food(1,x+10,yy,33)}
      else if(id===82){sprite('guests',0,2,x-10,yy,32);sprite('guests',3,2,x+10,yy,34)}
      else sprite('props',id,3,x,yy,50)
      box(x-34,yy+16,68,22,10,'#8c3012','#ffce78')
      text(label,x,yy+27,13,'#fff7cc')
      area(x,yy+3,72,73,act)
    }
    icon(47,H*.321,'每日有礼',6,()=>dialog='tasks')
    icon(343,H*.321,'今日挑战',7,()=>dialog='daily')
    btn(121,H*.73,204,54,s.failed?'本关未完成':s.done===s.total?'查看战绩':actions.length?'继续涮锅':'开 始 闯 关',enter,'hot','',21)
    text(s.rule.title+'   ·   第 '+level+' 关',121,H*.73+45,15,'#fffad4','#70300b',4)
    btn(305,H*.73,134,53,'渡口夜市',night.show,'green','',18)
    sprite('guests',M.market.companion<0?0:M.market.companion,2,349,H*.73-34,47)
    text('60 秒接单',305,H*.73+45,14,'#fffad4','#70300b',4)
    ;[['我的店铺',3,'shop'],['锅具收藏',80,'pots'],['百味坊',81,'cook'],['拼桌赛',82,'versus'],['好友榜',4,'rank']].forEach(([label,id,key],i)=>{
      icon(43+76*i,H-63,label,id,()=>{
        if(key==='cook'||key==='versus'){fair.show(key);return}
        dialog=key;page=0;if(key==='rank')openRank(0)
      })
    })
  }
  function resize(){
    const v=env.size()
    width=v.width;height=v.height
    scale=Math.min(width/390,(height-v.top-v.bottom)/625)
    H=Math.min(858,(height-v.top-v.bottom)/scale)
    X=(width-scale*390)/2;Y=v.top+(height-v.top-v.bottom-H*scale)/2
    const dpr=Math.min(M.hd?3:1.25,2400/height,v.dpr||1)
    env.canvas.width=Math.round(width*dpr);env.canvas.height=Math.round(height*dpr)
    c.setTransform(dpr*scale,0,0,dpr*scale,X*dpr,Y*dpr)
    c.lineJoin='round';c.lineCap='round'
    head=clamp(51,63,H*.076);ph=clamp(151,212,H*.251)
    pw=clamp(237,260,ph*1.36)
    trayY=head+ph+22
    start=trayY+55;end=H-62;dy=(end-start)/3
    base=Math.min(1,dy/113)
    top=-Y/scale;foot=(height-Y)/scale
    oldDishes={};slideTime=0
  }
  function save(){
    try{
      const state=daily?campaign:{s,level,actions,used,best}
      if(daily&&biz.day()===daily)biz.today().used=used
      env.write(key,JSON.stringify({schema:4,level:state.level,deal:state.s.deal,actions:state.actions,cleared,sound,used:state.used,best:state.best,business:M,
        lostDaily:daily&&s.failed?{daily,level,deal:s.deal,actions,best,used}:null}))
      storageOK=true
    }catch(e){storageOK=false}
  }
  function soundFx(name){if(sound)env.fx(name)}
  function message(v,ms=1750){toast=v;toastEnd=now+ms}
  function resetFx(){
    flights=[];bursts=[];checks={};landing={};slots={};oldDishes={};focus=null
    combo=comboAt=winAt=popAt=slideTime=flashing=toastEnd=0
    dialog='';praise=''
  }
  function startLevel(n){
    if(n!==level){
      if(s.done!==s.total||n!==level+1||n>R.count)return
      used=emptyUses()
    }
    const retry=n===level
    const nextDeal=retry?R.newDeal(n,s.deal):n<4?0:R.newDeal(n)
    level=n;s=R.replay(n,[],nextDeal);actions=[];best=0
    resetFx();award=0;unlock=-1;peek=0;intro()
    if(retry){
      rival=null
      message((daily<0?'换盘练习 · 不计胜负':'已重新摆盘')+(s.marks.length?' · 本局点火 '+s.marks.length+' 次':''),2300)
    }
    save()
  }
  function undoIndex(){
    let j=actions.length-1
    while(j>=0&&actions[j]==='add')j--
    if(actions[j]==='fire'||actions[j]==='perfect')return -1
    return j
  }
  function offer(kind){
    if(busyAd||s.failed||s.done===s.total)return
    dialog=''
    const id=category(kind)
    if(!ads){message('视频奖励暂未开放');return}
    if(id&&used[id]>=limit){message('本关'+labels[id]+'次数已用完');return}
    if(kind==='add'&&s.capacity>=7)return
    if(kind==='undo'&&undoIndex()<0){message(s.fires?'点火后请先点菜再撤销':'还没有可以撤销的操作');return}
    if(kind==='hint'&&R.suggest(s)===null){dialog='stuck';return}
    if(kind==='clear'&&!s.tray.length){message('备菜碟是空的');return}
    reward=kind;dialog='offer'
  }
  function grant(status){
    if(!busyAd)return
    busyAd=false;now=Date.now();dialog=''
    if(status==='complete'){
      const id=category(reward)
      if(id)used[id]++
      if(reward==='undo'){
        actions.splice(undoIndex(),1)
        s=R.replay(level,actions,s.deal)
        resetFx();save();soundFx('tap')
        message('已撤销，本关还可撤销 '+(limit-used.undo)+' 次')
      }else if(reward==='hint'){
        helper();save()
      }else take(reward)
    }else message(status==='cancel'?'未看完，未领取奖励，不扣次数':'视频暂时不可用，未扣次数')
    if(running)draw()
  }
  function watch(){
    if(busyAd||dialog!=='offer'||!ads)return
    busyAd=true;adTime=0;adLast=Date.now()
    const token=++requestId
    dialog=demo?'demo':'loading'
    if(!demo)env.video.show(status=>{if(token===requestId)grant(status)})
  }
  function helper(){
    const id=R.suggest(s)
    if(id===null){dialog='stuck';return}
    const a=R.locate(s,id)
    focus={id,end:now+3600}
    message(a.p.lid?'点开这只神秘餐盖':R.indexOf(s,a.item.f)<0?'先清掉这盘，腾出位置上新菜':'点这份'+R.names[a.item.f]+'下锅',2600)
  }
  function area(x,y,w,h,act){buttons.push({x,y,w,h,act})}
  function btn(x,y,w,h,label,act,kind,sym,sz){
    button(x,y,w,h,label,kind,sym,sz)
    area(x,y,w,h+5,act)
  }
  function round(x,y,name,act){roundButton(x,y,name);area(x,y,45,45,act)}
  const trayX=i=>29+55.35*i
  function orderPoint(i){
    if(s.rule.kind==='four')return {x:51+i*96,y:head+ph*.744}
    const centered=s.orders.length===2||(s.orders.length===3&&i===1)
    return {x:i%2?349:41,y:head+ph*(centered ? .49 : (i<2 ? .259 : .731))}
  }
  function soupPoint(i,n){
    if(s.rule.kind==='four')return {x:51+i*96+[-9,8,2][n],y:head+ph*.233+(n%2?4:-4)}
    const side=i%2?1:-1
    if(s.rule.kind==='pair')return {x:195+side*pw*[.179,.248,.117][n],y:head+ph*((i<2?.271:.51)+n*.027)}
    return {x:195+pw*side*([.236,.303,.182][n]||.24),
      y:head+ph*((i<2?.262:.556)+[0,.084,-.046][n])}
  }
  function mapPosition(k,p){
    if(level<=6){
      const count=s.layoutCount,cols=count<=4?2:3,rows=Math.ceil(count/cols)
      const row=Math.floor(k/cols),col=k%cols,across=Math.min(cols,count-row*cols)
      const dx=cols===2?184:128,dh=(end-start)/rows
      const w=Math.min(dx-6,dh*1.17)*(p.n===1?.89:1)
      return {x:195+(col-(across-1)/2)*dx,y:start+(row+.5)*dh+Math.sin(k*7)*3,
        w,h:Math.min(w*.97,dh-4),a:Math.sin(p.id*21.3+3)*.085}
    }
    const row=Math.floor(k/3),col=k%3
    const w=([0,100,116,130,136][p.n])*(.965+base*.035)
    const h=w*Math.min(.98,dy/128+.012)
    const jitter=Math.sin(p.id*13+level)*3
    return {x:[65,195,325][col]+jitter+(row===1?[-3,1,3][col]:0),
      y:start+dy*(row+.5)+[1,9,-5,6,-5,1,-3,3,-1][k]*base,
      w,h,a:Math.sin(p.id*21.3+3)*.085}
  }
  function pos(k,p){
    const dest=mapPosition(k,p)
    const progress=clamp(0,1,(now-slideTime)/395)
    if(progress===1)return dest
    const source=oldDishes[p.id]||{x:dest.x+19*Math.sin(p.id),y:start-dy*.75,a:-.18}
    const f=progress<.78?Math.pow(progress/.78,2):1-.033*Math.sin(Math.PI*(progress-.78)/.22)
    dest.x+=(source.x-dest.x)*(1-f);dest.y+=(source.y-dest.y)*(1-f)
    dest.a+=(source.a-dest.a)*(1-f)
    return dest
  }
  function remember(){
    const cache={}
    s.board.forEach((p,i)=>{if(p)cache[p.id]=pos(i,p)})
    return cache
  }
  const layout=[
    [],[[0,0,.7]],[[-.158,-.135,.545],[.16,.14,.545]],
    [[-.186,-.119,.457],[.195,-.096,.464],[-.015,.205,.47]],
    [[-.17,-.178,.411],[.168,-.176,.414],[-.171,.162,.405],[.164,.165,.42]]
  ]
  function spot(p,d,item){
    const offset=layout[p.n][item.id%4],angle=d.a+Math.sin(p.id*27+1.7)*.52
    const u=offset[0],v=offset[1],sx=Math.cos(angle),sy=Math.sin(angle)
    return {id:item.id,x:d.x+d.w*(u*sx-v*sy),y:d.y+d.h*(u*sy+v*sx),
      size:offset[2]*d.w*(.69+.31*base),a:Math.sin(item.id*14.93+level)*.54,f:item.f}
  }
  function take(id,hit){
    if(hit&&hit.ice){message('再下锅 '+hit.ice+' 份就能解冻');return}
    const before=remember()
    const events=R.act(s,id)
    if(!events)return
    actions.push(id);focus=null;toastEnd=0
    if(s.failed){
      resetFx();dialog='fail'
      save();if(M.vibrate&&env.buzz)env.buzz()
      return
    }
    let delay=0,accepted=0,complete=0
    for(const evt of events){
      if(evt.type==='swap'||evt.type==='rotate'||evt.type==='scoop'||evt.type==='clear'){
        oldDishes=before;slideTime=now
        message(evt.type==='swap'?'灵猴换盘！':evt.type==='rotate'?'转盘上菜！':evt.type==='clear'?'备菜已送回餐盘':'帮你配齐一单啦')
      }else if(evt.type==='empty'||evt.type==='mix'){
        oldDishes=evt.type==='mix'?{}:before;slideTime=now
        if(evt.type==='empty'){
          const d=hit.d
          bursts.push({x:d.x,y:d.y,time:now,r:d.w*.31})
        }else message('已重新摆盘')
      }else if(evt.type==='add'){
        message('备菜碟已加到 '+s.capacity+' 只')
      }else if(evt.type==='bonus'||evt.type==='tables'){message(evt.type==='bonus'?'辣单加分 · 金币 +5':'左右两桌换位')}else if(evt.type==='lift'){
        if(evt.gold)message('宝盖藏金 · 金币 +5')
        bursts.push({x:hit.x,y:hit.y,time:now,r:44,lid:true})
      }else if(evt.type==='complete'){
        complete++
        const guest=!daily&&market.special(s)
        if(guest&&s.finished===1&&s.firstServed===guest.food)message(guest.name+' 好评！首通多得 20 金币',2100)
        checks[evt.i]=now+delay+440
        bursts.push({x:orderPoint(evt.i).x,y:orderPoint(evt.i).y,time:now+delay+238,r:21})
      }else if(evt.type==='direct'||evt.type==='auto'||evt.type==='store'){
        const auto=evt.type==='auto',reserve=evt.type==='store'
        if(auto)delay+=105
        const src=auto?{x:trayX(evt.slot),y:trayY,size:39}:hit
        const dst=reserve?{x:trayX(evt.slot),y:trayY}:soupPoint(evt.i,evt.portion)
        flights.push({src,dst,f:evt.f,time:now+delay,auto,reserve})
        if(reserve){
          combo=0;popAt=0
          slots[evt.slot]=now+245
          if(s.tray.length===s.capacity)flashing=now
        }else{
          accepted++
          const idx=evt.i*3+evt.portion
          landing[idx]=now+delay+240
          if(!auto)checks[evt.i]=0
        }
      }
    }
    if(accepted){
      combo=(now-comboAt<3850?combo:0)+accepted
      comboAt=now;best=Math.max(best,combo)
      if(combo>=3&&(complete||combo%3===0)){
        popAt=now+185
        praise=combo>=12?'一锅封神':combo>=8?'火候正好':combo>=5?'鲜香四溢':'好手速'
      }
    }
    if(s.firePending){
      if(id==='miss'&&M.vibrate&&env.buzz)env.buzz()
      showFire()
    }else if(s.done===s.total){
      const won=biz.win(s,actions,best,daily)
      award=won.reward;unlock=won.unlock
      if(!daily)cleared=Math.max(cleared,level)
      if(M.vibrate&&env.buzz)env.buzz()
      dialog='win';winAt=now+delay+670
    }else{
      if(id==='fire'||id==='perfect'){
        dialog='';comboAt=now
        message(id==='perfect'?'完美火候！':'猛火开锅！',1300)
        soundFx('ship')
      }
      if(R.suggest(s)===null)dialog='stuck'
    }
    save()
    soundFx(complete?'ship':'tap')
  }
  function ring(x,y,r){
    const b=Math.sin(now/128)
    disk(x,y,r+2+b*2,'rgba(255,233,45,.27)','#ef4014',3.1)
    disk(x,y,r+b*2,null,'#fffb98',2.4)
  }
  function plateRow(){
    hits=[]
    c.save();c.beginPath();c.rect(-10,start-9,410,end-start+17);c.clip()
    s.board.forEach((p,k)=>{
      if(!p)return
      const d=pos(k,p)
      plate(d.x,d.y,d.w,d.h,d.a)
      if(has(5))local(d.x,d.y,d.w/120,d.h/120,d.a,()=>disk(0,0,54,null,'#278879',3))
      if(s.rule.z===1&&s.queue.length)stroke([[d.x-31,d.y+d.h*.45],[d.x,d.y+d.h*.63,d.x+31,d.y+d.h*.45]],'#ffd575',5)
      if(p.ice){
        for(const item of p.items){
          const b=spot(p,d,item)
          food(b.f,b.x,b.y,b.size,b.a)
        }
        const r=d.w*.469
        local(d.x,d.y,r/54,d.h*.469/54,d.a,()=>{
          disk(0,0,54,radial(0,0,54,'rgba(193,237,255,.38)','rgba(112,208,255,.46)','rgba(0,164,237,.8)'),'#e2fcff',3)
          path([[-47,-21],[-26,-44],[2,-51],[-24,-35]],'#d2faff')
          stroke([[42,25],[24,39],[4,48]],'#bdefff',3)
          disk(0,0,21,'#318dd9','#e2ffff',2.5)
          if(s.rule.z===5){disk(0,0,50,null,'#518328',7);disk(0,0,21,'#427d38','#d4ea69',2)}
          text(p.ice,0,1,29,'#fff','#155295',3)
        })
        hits.push({x:d.x,y:d.y,id:p.items[0].id,ice:p.ice,size:d.w,d})
        return
      }
      if(p.lid){
        const id=p.items[0].id
        if(peek>now&&s.rule.z===3){for(const item of p.items){const b=spot(p,d,item);food(b.f,b.x,b.y,b.size)}}else cover(d.x,d.y,d.w,d.h)
        if(p.gold)coin(d.x+27,d.y-28,13)
        hits.push({x:d.x,y:d.y,id,size:d.w,d})
        if(focus&&focus.id===id)ring(d.x,d.y,d.w*.45)
        return
      }
      for(const item of p.items){
        const b=spot(p,d,item)
        const lit=focus&&focus.id===b.id
        if(lit)ring(b.x,b.y,b.size*.5)
        food(b.f,b.x,b.y,b.size,b.a)
        b.d=d;hits.push(b)
      }
    })
    c.restore()
  }
  function videoBadge(x,y){
    box(x-11,y-8,22,16,5,'#c03918','#fff3c7',1.5)
    path([[x-3,y-4],[x+4,y],[x-3,y+4]],'#fffaee')
  }
  function soup(n,x,y,w,h,t){
    c.drawImage(img.soups,(n%2)*550,Math.floor(n/2)*550,550,550,x-w/2,y,w,h)
    for(let j=0;j<13;j++){
      const a=j*2.399+t*.22,z=(t*.85+j*.231)%1
      const px=x+Math.cos(a)*w*(j%2?.21:.09),py=y+h*(.4+Math.sin(a)*.195)-z*6
      c.globalAlpha=Math.sin(z*3.14)*.79
      disk(px,py,1+z*w*.012,'rgba(255,239,178,.25)','#fff7c7',.95)
    }
    c.globalAlpha=1
  }
  function drawTop(t){
    panda(26,head*.47,43,s.tray.length===s.capacity?2:combo>=3&&now-comboAt<2000?1:0)
    area(26,head*.47,44,45,()=>dialog='pause')
    text('Lv.'+biz.level(),65,head*.49,12,'#78320c','#fff8d9',3)
    gear(363,head*.47)
    local(269,head*.47,.83,.83,0,()=>badge(0,0))
    text(daily<0?'好友同桌':daily?'每日挑战':s.rule.title+' · 第 '+level+' 关',190,head*.31,level>120?15:17,'#642615','#fff4d7',4)
    const py=head*.657,bar=168,pct=s.done/s.total
    box(108,py-1,174,18,10,'#ffe4a1','#77311b',1.6)
    box(111,py+1,bar,14,7,'#683418','#a16833',1)
    if(pct>0)box(112,py+2,Math.max(6,(bar-2)*pct),12,6,linear(py,13,'#c6ee55','#459735'))
    text(Math.floor(pct*100)+'%'+(s.marks.length?'    点火 '+s.fires+'/'+s.marks.length:''),195,py+8.5,12,'#fffde7','#602c13',2)
    const four=s.rule.kind==='four'
    if(four){
      for(let i=0;i<4;i++)if(M.skin>=0)sprite('pots',M.skin,4,51+i*96,head+ph*.23,94,ph*.5);else soup([1,2,3,1][i],51+i*96,head-1,99,ph*.53,t)
    }else if(M.skin>=0){
      sprite('pots',M.skin,4,195,head+ph*.5,pw,ph+7)
      if(s.rule.kind==='pair')stroke([[195,head+ph*.15],[175,head+ph*.32,215,head+ph*.39,195,head+ph*.54]],'#ffe4af',4)
      steam(195,head+ph*.25,t)
    }else if(s.rule.kind==='pair')soup(0,195,head-5,pw,ph+8,t)
    else pot(head,pw,ph,t)
    for(let i=0;i<s.orders.length;i++){
      const o=s.orders[i],xy=orderPoint(i)
      if(o)for(let n=0;n<(o.main===undefined?o.start-o.left:2);n++){
        if(landing[i*3+n]>now)continue
        const p=soupPoint(i,n)
        food(o.main===undefined?o.f:o.main,p.x,p.y+Math.sin(t*3.5+n+i)*1.5,four?26:ph*.165,Math.sin(t+i)*.15)
      }
      const checked=!o||checks[i]>now
      if(four){
        const hh=Math.min(ph*.402,74),x=xy.x,y=xy.y
        box(x-43,y-hh/2+2,86,hh,12,'#ae5b2a',ink,1.4)
        box(x-43,y-hh/2,86,hh,12,linear(y-hh/2,hh,'#fffef1','#ffdf99'),ink,1.55)
        if(checked)stroke([[x-14,y],[x-4,y+9],[x+15,y-11]],'#5f9924',6)
        else{
          food(o.f,x-10,y-4,hh*.7)
          text('×'+o.left,x+20,y+hh*.24,17,ink,'#fff8d8',3)
          if(o.side!==undefined){
            disk(x+24,y-hh*.24,13,'#fffbe9','#d99a44',1)
            food(o.side,x+24,y-hh*.24,21)
          }else text('配',x+24,y-hh*.23,14,'#a43413')
        }
      }else ticket(xy.x,xy.y,69,Math.min(67,ph*.36),o,checked,false)
      const target=!daily&&!s.finished&&market.special(s)
      if(o&&target&&(o.main===undefined?o.f:o.main)===target.food){
        disk(xy.x-24,xy.y-21,15,'#fff2b1','#bc5b13',1.6)
        sprite('guests',target.guest,2,xy.x-24,xy.y-22,29)
      }
      if(o&&!checked&&s.rule.z===9&&i!==R.priority(s))box(xy.x-34,xy.y-30,68,60,10,'rgba(67,31,15,.55)')
      if(o&&s.rule.z===2&&i===R.priority(s))food(47,xy.x-22,xy.y-29,29)
      if(o&&!checked)area(xy.x,xy.y,74,66,()=>{
        message(R.names[o.f]+' 还差 '+o.left+' 份')
      })
    }
    for(let i=0;i<7;i++){
      const x=trayX(i),y=trayY+(now-flashing<360?Math.sin(now*.085)*2:0)
      const lock=i>=s.capacity
      plate(x,y,51.5,50,0,lock)
      if(lock){
        if(env.video.mode!=='off'){videoBadge(x+13,y-17);area(x,y,53,53,()=>offer('add'))}
        else text('未开放',x,y,11,'#fff5be',ink,4)
      }
      else if(i<s.tray.length&&!(slots[i]>now))food(s.tray[i],x,y,39,i*.12)
    }
    const special=s.rule.help
    const full=s.tray.length===s.capacity
    const priority=!daily&&!s.finished&&market.special(s)
    const a=!daily&&flavor.contract(M,s)
    const quest=a&&a.key==='run'?'悬赏 · 连续点对 '+s.run+' 份，最佳 '+s.streak+' / '+a.goal:
      a&&a.key==='light'?'悬赏 · 累计暂存 '+s.stores+' / '+a.limit+' 次'+(s.stores>a.limit?'，已超出':''):''
    const guide=now<toastEnd?toast:full?'备菜碟已满，再点错就会失败！':
      quest&&(!special.length||s.done>=6||s.done%2===0)?quest:
      priority?priority.name+'加单 · 先做完'+R.names[priority.food]+'首通多得 20 金币':
      s.rule.z===9?'金鸡报晓 · 先完成亮起的订单':
      s.rule.z===10?'夜市拼桌 · 每涮两份左右桌换位':
      level===1?'点肥牛卷和鲜虾，每种放 3 份':
      level===2?'点盘里的菜，凑齐锅边的 3 张订单':
      level===3?'按订单下菜，数字是还差的份数':
      level>=4&&level<=6&&s.done<9?'多余的菜先放小碟，换单时自动下锅':
      special.length&&s.done<special.length*5?special[Math.floor(s.done/5)]:
      '剩余 '+(s.queue.length+s.board.filter(Boolean).length)+' 盘   ·   已下锅 '+s.done+' / '+s.total
    if(full)box(52,trayY+28,286,24,10,'#a83114','#ffbf67',1.3)
    text(guide,195,trayY+40,full?14:13,'#fff4c4',full?'#83210d':'#8a3b0d',2.6)
  }
  function drawFx(){
    flights=flights.filter(b=>now-b.time<295)
    for(const b of flights){
      const p=clamp(0,1,(now-b.time)/295)
      if(p===0)continue
      const q=1-Math.pow(1-p,1.55)
      const x=b.src.x+(b.dst.x-b.src.x)*q+Math.sin(p*Math.PI)*(b.src.x<192?-19:19)
      const y=b.src.y+(b.dst.y-b.src.y)*q-32*Math.sin(p*Math.PI)
      disk(x,y,35,radial(x,y,35,'rgba(255,249,168,.9)','rgba(255,205,25,0)'))
      food(b.f,x,y,b.src.size*(1-q)+(b.reserve?39:32)*q+10*Math.sin(p*Math.PI),p*1.2)
    }
    bursts=bursts.filter(b=>now-b.time<455)
    for(const b of bursts){
      const p=(now-b.time)/455
      if(p<0)continue
      c.globalAlpha=1-p
      if(b.lid)cover(b.x+p*16,b.y-p*67,106*(1-p*.63),92*(1-p*.74))
      else disk(b.x,b.y,b.r*(.7+p),null,'#fff4b6',3*(1-p))
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,r=b.r*(.8+p*(i%2?1.25:.82))
        const x=b.x+r*Math.cos(a),y=b.y+r*Math.sin(a)+13*p*p
        local(x,y,1-p*.6,1-p*.6,a+p*3,()=>path([[-4,-1],[2,-4],[5,2],[-2,4]],i%3?'#fffbdc':'#ffca34'))
      }
      c.globalAlpha=1
    }
    if(now>=popAt&&now-popAt<940){
      const p=(now-popAt)/940
      c.globalAlpha=Math.min(1,(1-p)*4)
      const v=1+Math.sin(Math.min(1,p*4)*Math.PI)*.16
      local(195,head+ph*.64-12*p,v,v,-.075,()=>{
        text(praise,0,0,24,'#fff4bd','#932810',5)
        text(combo+' 连击',0,24,17,'#ffe155','#6c230d',4)
      })
      c.globalAlpha=1
    }
  }
  function modal(){
    buttons=[]
    box(-X/scale,top,width/scale,height/scale,0,'rgba(40,14,2,.58)')
    const mid=H/2
    const openPause=()=>dialog=home?'settings':s.done===s.total?'win':'pause'
    const resume=()=>dialog=s.done===s.total?'win':''
    function panel(title,h,close){
      const y=mid-h/2
      box(18,y+6,354,h,26,'#8b3614',ink,2)
      box(18,y,354,h,26,linear(y,h,'#fff9e9','#ffedbf'),'#612916',2.5)
      box(25,y+7,340,h-14,21,null,'#e59e52',1.6)
      box(98,y-12,194,57,19,linear(y-10,55,'#fc6729','#b3230a'),'#712007',2)
      box(103,y-8,184,48,16,null,'#ffbb59',1.6)
      text(title,195,y+16,23,'#fff6d2','#962908',2.5)
      if(close)round(343,y+28,'close',close)
    }
    const close=()=>{if(env.hideRank)env.hideRank();dialog='';page=0;noticeAt=0}
    const update=(yes)=>{if(yes){save();soundFx('ship')}else notify('金币不足，先去闯关吧')}
    if(dialog==='shop'||dialog==='decor'){
      const deco=dialog==='decor'
      panel(deco?'布置店铺':'我的店铺',518,close)
      text(biz.shops[M.shop]+'  '+(M.shop+1)+' 级',119,mid-180,17)
      badge(235,mid-182)
      const changes=['小摊开张','添置青竹','挂上灯笼','装好窗棂','金匾茶具','龙宫桌旗']
      if(!deco){
        for(let j=0;j<6;j++){
          const y=mid-130+j*43,active=M.shop===j
          box(43,y-18,304,36,10,active?'#ffc978':'#fffae9','#e0a364')
          text(biz.shops[j],105,y,15);text(changes[j],218,y,13,'#85401d')
          text(active?'当前':M.shop>j?'已开业':j+' 级后',304,y,12,'#9a4217')
        }
        if(M.shop<5)btn(195,mid+144,255,44,'升级店铺 · '+biz.price()+' 金币',()=>update(biz.buy('shop')),'hot')
        else text('已升至最高级',195,mid+145,18)
      }else biz.furniture.forEach(([name,cost],i)=>{
        const x=i%2?272:118,y=mid-111+82*Math.floor(i/2)
        text(name,x,y-18,16)
        const free=[1,0,2,3,3,9,4,9][i]<M.shop
        btn(x,y+13,135,36,free?'店铺自带':has(i)?'已摆放 · 收起':M.things.includes(i)?'摆放':cost+' 金币',()=>{if(!free)update(biz.buy('thing',i))},free?'muted':has(i)?'green':'plain','',14)
      })
      btn(195,mid+209,210,41,deco?'店铺升级':'布置店铺',()=>dialog=deco?'shop':'decor','green')
    }else if(dialog==='pots'){
      panel('锅具收藏',544,close)
      text('已收集 '+M.owned.length+' / 16',122,mid-195,16);badge(233,mid-196)
      for(let i=0;i<16;i++){
        const x=78+(i%4)*78,y=mid-134+Math.floor(i/4)*92
        if(M.skin===i)box(x-37,y-38,74,91,12,'#ffdf92','#bb551b',2)
        sprite('pots',i,4,x,y,71)
        text(biz.pots[i],x,y+40,13,M.owned.includes(i)?'#287043':ink)
        area(x,y+8,76,89,()=>{detail=i;dialog='pot'})
      }
      text('点锅具看大图和解锁方式',195,mid+226,14,'#914821')
    }else if(dialog==='pot'){
      const i=detail,owned=M.owned.includes(i)
      panel(biz.pots[i]+'锅',470,()=>dialog='pots')
      sprite('pots',i,4,195,mid-51,229)
      text(['稀有','史诗','史诗','传说'][i===4?3:i<12?1:i-12]+'  ·  '+(i<12?'生肖系列':'渡口系列'),195,mid+81,16,'#a63c11')
      if(i<12&&!owned)text('通过第 '+(195+i*75)+' 关永久解锁',195,mid+142,18)
      else btn(195,mid+137,223,45,owned?(M.skin===i?'恢复经典锅':'立即使用'):([2000,3500,5000,10000][i-12]+' 金币兑换'),()=>{
        const ok=biz.buy('pot',i);update(ok);if(ok)close()
      },'hot')
      if(owned)btn(195,mid+192,144,34,'分享收藏',()=>env.share?env.share('我的收藏 · '+biz.pots[i]+'锅',false,notify,i):share(false),'green','',14)
    }else if(dialog==='tasks'){
      panel('每日有礼',480,close)
      const t=biz.today(),signed=M.stamp>=biz.day()
      text('连续签到 '+M.streak+' 天',119,mid-156,16);badge(225,mid-156)
      btn(195,mid-101,254,43,signed?'今日已签到':'签到领金币',()=>{const a=biz.sign();if(a){save();notify('签到获得 '+a+' 金币')}},signed?'muted':'hot')
      biz.tasks().forEach(([name,n,goal,reward],i)=>{
        const y=mid-20+75*i,got=t.got.includes(i)
        text(name,122,y-10,16);text(Math.min(n,goal)+' / '+goal+'    奖励 '+reward+' 金币',122,y+15,13,'#9b5226')
        btn(281,y,93,37,got?'已领取':n>=goal?'领取':'进行中',()=>{if(biz.claim(true,i))save()},got||n<goal?'muted':'green','',15)
      })
        btn(195,mid+200,210,32,'每周渡口委托',()=>dialog='week','green','',15)
      }else if(dialog==='week'){
        panel('每周渡口委托',405,()=>dialog='tasks')
        const w=biz.week(),ready=w.main>=3&&w.market>=6&&w.grill>=3
          ;[['主线首次通关',w.main,3,()=>{dialog='';enter()}],['夜市完成订单',w.market,6,()=>{dialog='';night.show()}],['串串铺首次通关',w.grill,3,()=>{dialog='';grill.show()}]].forEach(([name,n,goal,go],i)=>{
          const y=mid-105+i*61
            text(name,102,y-8,16);text(Math.min(n,goal)+' / '+goal,102,y+14,14,'#377450')
            btn(271,y,104,37,n>=goal?'已完成':'去完成',go,n>=goal?'plain':'green','',15)
        })
        text('每周一北京时间零点刷新',195,mid+83,14,'#865126')
        btn(195,mid+140,228,45,w.claimed?'已领取':ready?'领取 200 金币':'完成三项领取',()=>{
          if(biz.claimWeek()){save();notify('渡口委托奖励 +200 金币')}
        },ready&&!w.claimed?'hot':'muted','',17)
    }else if(dialog==='achieve'){
      panel('掌柜成就',516,close)
      text(biz.title()+' · 等级 '+biz.level(),117,mid-180,15);badge(230,mid-181)
      biz.achievements().forEach(([name,req,ok,amount],i)=>{
        const y=mid-113+i*69,got=M.claimed.includes(i)
        text(name,129,y-9,17);text(req,129,y+14,13,'#925026')
        btn(280,y,102,38,got?'已领取':ok?'领 '+amount:amount+' 金币',()=>{if(biz.claim(false,i))save()},ok&&!got?'green':'muted','',14)
      })
      text('每通过 4 关，掌柜升 1 级',195,mid+222,13,'#8d3b17')
    }else if(dialog==='order'){
      const a=flavor.contract(M,s)
      panel('掌柜悬赏',482)
      panda(195,mid-141,100,1)
      text('第 '+level+' 关 · 任选一项，首通加奖',195,mid-78,17)
      const choose=key=>{a.key=key;dialog='';intro();save();soundFx('tap')}
      btn(195,mid-23,276,53,a.limit?'累计暂存不超过 '+a.limit+' 次  +60':'全程不暂存  +60',()=>choose('light'),'green','',17)
      btn(195,mid+48,276,53,'连续点对 '+a.goal+' 份  +80',()=>choose('run'),'hot','',17)
      text('暂存会中断连对，揭盖、点火不影响',195,mid+104,14,'#86361b')
      text('悬赏没完成也能过关，重开后可重选',195,mid+131,14,'#86361b')
      btn(195,mid+181,182,41,'这次不接',()=>choose('skip'),'plain','',16)
    }else if(dialog==='duel'){
      panel('好友同桌',356,close)
      panda(195,mid-64,113,1)
      text('第 '+invite.level+' 关 · 挑战好友的盘面',195,mid+14,18)
      text((invite.best>0&&invite.best<160?'好友 '+Math.floor(invite.best)+' 连击 · ':'')+'不影响主线进度',195,mid+53,15,'#91311a')
      btn(195,mid+114,215,46,'接 受 挑 战',()=>challenge(invite),'hot')
    }else if(dialog==='fire'){
      const round=s.fires+1
      const radius=Math.max(21,45-Math.floor(level/35)-(round-1)*8)
      const period=Math.max(820,1460-level*.65-120*(round-1))
      const pos=67+256*(1-Math.abs((Math.max(0,now-fireAt-300)/period)%2-1))
      const center=155+(s.deal*13+level*7+round*31)%81
      panel('猛火开锅',420)
      panda(195,mid-109,93,s.misses?2:1)
      text('第 '+level+' 关    ·    第 '+round+' / '+s.marks.length+' 次点火',195,mid-45,16,'#812f12')
      text('指针进入金色区域时，按下点火',195,mid-14,16)
      const y=mid+34
      box(56,y-15,278,32,15,'#783017','#4b210e',2)
      box(61,y-10,268,21,10,linear(y-10,21,'#ed7439','#ab270f'))
      box(center-radius,y-10,radius*2,21,7,linear(y-10,21,'#fff397','#ffbe19'),'#fff8bc',1.6)
      box(center-6,y-9,12,19,4,'#fff5ce')
      path([[pos-9,y-29],[pos+9,y-29],[pos,y-13]],'#fff6cd','#6d260b',2)
      box(pos-2.5,y-13,5,29,2,'#fffdf1','#62220b',1.3)
      text(s.misses?'失手 '+s.misses+' / 3    ·    再失手 '+(3-s.misses)+' 次需重开':'本局累计失手 3 次需重开',195,mid+76,15,'#a63d16')
      btn(195,mid+124,222,50,'点  火',()=>{
        if(now-fireAt<300)return
        const d=Math.abs(pos-center)
        take(d<=6?'perfect':d<=radius?'fire':'miss')
      },'hot','',22)
      if(daily<=0)btn(195,mid+175,160,32,'邀好友挑战同一盘',inviteTable,'green','',14)
      else text('本次挑战不消耗视频技能',195,mid+174,14)
    }else if(dialog==='daily'){
      panel('今日挑战',386,close)
      panda(195,mid-77,115,1)
      text('今日同一桌，比比谁的连击更高',195,mid+4,16)
      text(biz.today().score?'今日最高 '+biz.today().score+' 分':'今日首次通关奖励 150 金币',195,mid+37,15,'#91311a')
      btn(195,mid+98,212,46,'开始挑战',challenge,'hot')
      btn(195,mid+151,166,36,'邀请好友同桌',()=>share(true),'green','',15)
    }else if(dialog==='settings'){
      panel('设置',520,home?close:openPause)
      ;[['背景音乐','music'],['游戏音效','sound'],['触感震动','vibrate'],['高清画质','hd']].forEach(([name,key],i)=>{
        if(key==='music'&&!env.music){text('本机音效与画质',195,mid-165,16);return}
        const y=mid-168+i*51,on=key==='sound'?sound:M[key]
        text(name,116,y,17)
        btn(267,y,108,36,on?'已开启':'已关闭',()=>{
          if(key==='sound')sound=!sound
          else M[key]=!M[key]
          if(key==='hd')resize()
          if(env.music)env.music(M.music)
          save()
        },on?'green':'plain','',15)
      })
      btn(120,mid+46,130,40,'玩法说明',()=>dialog='help')
      btn(270,mid+46,130,40,'隐私说明',()=>dialog='privacy')
      btn(120,mid+100,130,40,'意见反馈',()=>env.feedback?env.feedback(notify):notify('请通过微信小游戏菜单反馈'))
      btn(270,mid+100,130,40,'分享游戏',()=>share(false))
      btn(195,mid+160,225,40,env.cloud?'云端存档':'本机存档',()=>dialog='cloud','green')
      text('串串渡口  1.4.0   ·   '+(storageOK?'已保存在本机':'本机存储失败'),195,mid+219,14)
    }else if(dialog==='privacy'){
      panel('隐私说明',352,()=>dialog='settings')
      ;['进度、金币、装扮和设置保存在本机。','主动备份时，存档会写入微信云开发。','打开好友榜可同步闯关、连击、收藏','和今日成绩，用于微信好友间排名。','分享由你发起，不需要分享才能领奖。','可从右上角微信菜单管理授权和反馈。'].forEach((v,i)=>text(v,195,mid-89+40*i,14))
    }else if(dialog==='cloud'||dialog==='restore'){
      const restore=dialog==='restore'
      panel('云端存档',323,()=>dialog='settings')
      if(!env.cloud)text('当前仅本机保存，云端暂未启用',195,mid,16)
      else if(restore){
        text('云端已通过 '+backup.cleared+' 关',195,mid-52,17)
        text('恢复将替换本机进度与金币，请确认',195,mid-6,15)
        btn(195,mid+71,215,44,'确认恢复并重启',()=>{try{env.write(key,JSON.stringify(backup));env.restart()}catch(e){notify('恢复失败，请重试')}},'hot')
      }else{
        text('手动备份将覆盖原有云端存档',195,mid-58,16)
        btn(195,mid+8,225,41,'备份本机进度',()=>{save();env.cloud('put',JSON.parse(env.read(key))).then(()=>notify('已备份')).catch(()=>notify('备份失败，请稍后重试'))},'green')
        btn(195,mid+73,225,41,'查看云端进度',()=>env.cloud('get').then(v=>{if(!v||v.schema!==4)return notify('暂无可用备份');backup=v;if(dialog==='cloud'){dialog='restore';draw()}}).catch(()=>notify('读取失败，请稍后重试')))
      }
    }else if(dialog==='rank'){
      panel('好友榜',514,close)
      ;['闯关','连击','收藏','今日'].forEach((v,i)=>btn(78+78*i,mid-166,71,34,v,()=>openRank(i),rankTab===i?'hot':'plain','',14))
      text('我的成绩   '+rank()[rankTab],195,mid-113,17)
      if(env.rankCanvas)c.drawImage(env.rankCanvas,45,mid-83,300,285)
      else text('在微信小游戏中查看好友排名',195,mid+50,15,'#925026')
    }else if(dialog==='demo'||dialog==='loading'){
      panel(demo?'奖励演示':'激励视频',421)
      if(!demo){text('视频加载中…',195,mid,18);return}
      const progress=Math.min(1,adTime/5000)
      text('测试短片 · 非广告',195,mid-127,16,'#8c3d16')
      soup(0,195,mid-91,220,174,now/1000)
      for(let j=0;j<6;j++){
        const p=clamp(0,1,progress*7-j)
        if(!p)continue
        const x=195+(j%2?-1:1)*(32+10*Math.sin(j))
        food([0,1,2,4,16,39][j],x,mid-100+70*p+12*Math.cos(j*2),33*p,p)
      }
      box(70,mid+91,250,11,5,'#c79766')
      box(70,mid+91,250*progress,11,5,'#43974b')
      text('完整观看后领取 · '+Math.ceil((5000-adTime)/1000)+' 秒',195,mid+122,15)
      btn(195,mid+167,140,36,'放弃奖励',()=>grant('cancel'),'plain','',14)
    }else if(dialog==='offer'){
      const id=category(reward)
      panel(id?labels[id]+' · 剩 '+(limit-used[id])+' 次':'解锁备菜碟',308,resume)
      text(gifts[reward],195,mid-62,17)
      text(demo?'完整观看 5 秒测试短片，不含真实广告':'完整观看一条激励视频后立即生效',195,mid-20,14,'#915020')
      text(id?'每次观看使用 1 次，提前关闭不扣次数':'提前关闭不会获得奖励',195,mid+9,14,'#915020')
      btn(195,mid+58,230,46,demo?'播放测试短片':'看视频领取',watch,'hot')
      btn(195,mid+112,115,33,'暂时不用',resume,'plain','',14)
    }else if(dialog==='skills'){
      panel('掌勺技能',412,resume)
      text('三种技能共用 3 次，本关剩 '+(limit-used.skill)+' 次',195,mid-126,15,'#8c3d16')
      ;[['scoop','一键出锅'],['clear','腾空小碟'],['extra','换盘加餐']].forEach(([id,title],i)=>{
        const y=mid-72+i*88
        const empty=id==='clear'&&!s.tray.length
        btn(195,y,262,43,title+(empty?'  ·  小碟为空':'  ·  看视频'),()=>offer(id),empty?'muted':i%2?'green':'hot')
        text(gifts[id],195,y+39,14,'#86421d')
      })
    }else if(dialog==='route'){
      panel('闯关路线',464,openPause)
      text('依次通关，过完一章自动换锅',195,mid-151,15,'#934313')
      const group=Math.floor(page/3)*3
      R.chapters.slice(group,group+3).forEach(({kind,title,first,last,info,z},i)=>{
        const y=mid-90+i*99,done=cleared>=last,active=!done&&level>=first
        box(40,y-45,310,90,15,active?'#ffdf9f':'#fffae6',active?'#ca5928':'#e4b673',active?2.4:1.3)
        if(z!==undefined)sprite('pots',z,4,88,y,78)
        else if(kind==='copper')c.drawImage(img.pot,48,y-31,80,62)
        else if(kind==='pair')soup(0,88,y-33,82,68,now/1000)
        else for(let j=0;j<4;j++)soup([1,2,3,1][j],69+j%2*36,y-34+Math.floor(j/2)*33,39,36,now/1000)
        text(title,168,y-22,17)
        text('第 '+first+'–'+last+' 关',276,y-22,14,'#8b4b21')
        text(info,230,y+4,13,'#864116')
        const pct=clamp(0,1,(cleared-first+1)/(last-first+1))
        box(141,y+23,107,8,4,'#dcb584')
        if(pct)box(141,y+23,Math.max(5,107*pct),8,4,'#699f38')
        text(done?'已完成':active?'闯关中':'待解锁',294,y+26,13,done?'#58862a':active?'#b74316':'#926f59')
      })
      if(group>0)btn(102,mid+191,99,34,'上一页',()=>page=group-3,'plain','',14)
      if(group<12)btn(288,mid+191,99,34,'下一页',()=>page=group+3,'plain','',14)
    }else if(dialog==='pause'){
      panel('歇一会儿',434,resume)
      text(s.rule.title+'   ·   第 '+level+' 关',195,mid-136,19)
      btn(195,mid-78,250,47,'继续涮锅',resume,'hot')
      btn(195,mid-13,250,46,'闯关路线',()=>{dialog='route';page=R.chapters.findIndex(ch=>level<=ch.last)},'plain','',17)
      btn(195,mid+50,250,47,'食材图鉴',()=>{page=0;dialog='book'},'green')
      btn(127,mid+112,122,42,'设置',()=>dialog='settings')
      btn(263,mid+112,122,42,'重新开始',()=>dialog='confirm')
      btn(195,mid+171,198,37,daily?'退出挑战':'返回大厅',lobby,'green','',16)
    }else if(dialog==='book'){
      const max=3
      panel('食材图鉴',544,openPause)
      for(let i=0;i<16;i++){
        const f=i+page*16,x=76+i%4*79,y=mid-166+Math.floor(i/4)*98
        plate(x,y,69,63)
        food(f,x,y,54)
        if(M.flavor.seen.includes(f)){
          disk(x+24,y-25,9,'#176954')
          stroke([[x+19,y-25],[x+23,y-21],[x+29,y-29]],'#fff4d0',2.3)
        }
        text(R.names[f],x,y+45,14)
      }
      if(page>0)btn(98,mid+223,103,39,'上一页',()=>page--)
      text((page+1)+' / '+max,195,mid+224,16)
      if(page<max-1)btn(292,mid+223,103,39,'下一页',()=>page++)
    }else if(dialog==='help'){
      panel('怎么玩',463,openPause)
      ;['按锅边订单点菜，凑齐三份完成一单。','暂存的菜会在换单时自动下锅。','备菜碟满后再点错，只能重开本关。',
        ads?'撤销、提示、技能每关各 3 次。':'视频奖励暂未开放。',
        ads?'每次需看完视频，三种技能共用次数。':'猛火挑战无需观看视频。',
        '每五关点火，每十关点两次，失手三次重开。','冰封盘每下锅一份减一，归零解冻。','鸳鸯锅同侧两单配齐后一起换单。','转盘每完成两单，外圈顺时针移位。','四小锅先涮两份主菜，再涮一份配菜。']
        .forEach((v,i)=>text(v,195,mid-155+i*31,14,ink,'',0,false))
      btn(195,mid+179,190,45,home?'返回设置':'继续涮锅',home?openPause:resume,'hot')
    }else if(dialog==='win'){
      const last=level===R.count,chapter=level===s.rule.last
      const next=last?'再玩本关':chapter?'下一关 · '+R.mode(level+1).title:'下一关'
      const earn=!daily&&flavor.prize(M,s)
      panel(daily?'挑战完成':last?'全部通关':chapter?s.rule.title+'通关！':earn?'悬赏达成！':'这锅齐了！',386)
      for(let i=0;i<3;i++)food([2,1,0][i],129+i*66,mid-91+(i===1?-7:0),i===1?82:64,i*.17)
      text(earn?'第 '+level+' 关   ·   含悬赏 '+earn+' 金币':'第 '+level+' 关   ·   完成 '+s.total/3+' 单',195,mid-16,19)
      text((unlock>=0?'解锁'+biz.pots[unlock]+'锅':daily<0?duelResult():daily?'今日最高 '+biz.today().score+' 分':best+' 连击')+(award?'   金币 +'+award:''),195,mid+20,16,'#a43d17')
      btn(195,mid+76,236,50,daily<0?'邀请好友同桌':daily?'分享挑战':next,daily<0?inviteTable:daily?()=>share(true):()=>startLevel(last?level:level+1),'hot','',20)
      if(!daily&&s.marks.length){
        btn(119,mid+141,134,41,'返回大厅',lobby,'plain','',16)
        btn(269,mid+141,145,41,'邀好友比连击',inviteTable,'green','',15)
      }else btn(195,mid+141,150,41,'返回大厅',lobby,'plain','',16)
    }else if(dialog==='fail'){
      panel('本关未完成',320)
      if(s.misses>=3){
        panda(195,mid-61,92,3)
        text('点火失手三次，换一盘再试吧',195,mid+2,16)
      }else{
      const wrong=R.locate(s,actions[actions.length-1]).item.f
      panda(125,mid-61,85,3);plate(232,mid-64,91,83)
      food(wrong,232,mid-64,70)
      text('备菜碟已满，'+R.names[wrong]+'不在当前订单里',195,mid+2,16)
      }
      text('第 '+level+' 关   ·   已下锅 '+s.done+' / '+s.total+' 份',195,mid+39,15,'#955027')
      btn(195,mid+100,232,49,'重新开始本关',()=>startLevel(level),'hot','',19)
    }else if(dialog==='stuck'){
      panel(s.tray.length===s.capacity?'小碟满了':'暂时卡住了',304,resume)
      text('可以重新挑战本关，次数不会重置',195,mid-61,15)
      btn(195,mid-7,220,43,'重新挑战',()=>startLevel(level),'hot')
      if(ads&&used.undo<limit&&undoIndex()>=0)btn(195,mid+48,220,40,'看视频撤销 · 剩 '+(limit-used.undo)+' 次',()=>offer('undo'),'plain','',15)
      if(ads&&used.skill<limit)btn(195,mid+101,220,40,'掌勺技能 · 剩 '+(limit-used.skill)+' 次',()=>dialog='skills','green','',15)
    }else{
      panel('重新开始？',244)
      text('本关重新摆盘，已用次数不会恢复。',195,mid-12,15)
      btn(126,mid+59,118,45,'取消',openPause)
      btn(264,mid+59,118,45,'确定',()=>startLevel(level),'hot')
    }
  }
  function draw(){
    now=Date.now();buttons=[]
    if(grill.active()){grill.draw(H,width/scale,top,foot,now);return}
    if(fair.active()){fair.draw(H,width/scale,top,foot,now);return}
    if(night.active()){night.draw(H,width/scale,top,foot,now);return}
    if(dialog==='demo'){
      adTime+=Math.max(0,Math.min(200,now-adLast));adLast=now
      if(adTime>=5000){grant('complete');return}
    }
    if(focus&&now>focus.end)focus=null
    const t=now/1000
    if(home)drawHome(t)
    else{
    table(-X/scale-1,top-1,width/scale+2,height/scale+2,trayY+25)
    if(has(6))box(-X/scale,trayY+26,width/scale,foot-trayY,0,'rgba(150,12,16,.26)')
    cloth(trayY+29)
    drawTop(t)
    plateRow()
    const by=H-31
    if(ads){
      ;[['undo',69,'plain'],['hint',195,'hot'],['skill',321,'green']].forEach(([id,x,style])=>{
        const left=limit-used[id],enabled=left>0&&(id!=='undo'||undoIndex()>=0)
        btn(x,by,114,42,labels[id]+' '+left+'/3',()=>{
          if(id==='skill'&&left)dialog='skills'
          else offer(id)
        },enabled?style:'muted',id,15)
        if(enabled)videoBadge(x+44,by-17)
      })
    }else{
      btn(69,by,114,42,'闯关路线',()=>{dialog='route';page=R.chapters.findIndex(ch=>level<=ch.last)},'plain','',16)
      btn(195,by,114,42,'怎么玩',()=>dialog='help','hot','',16)
      btn(321,by,114,42,'重新开始',()=>dialog='confirm','green','',16)
    }
    drawFx()
    }
    if(dialog&&(dialog!=='win'||now>=winAt))modal()
    else if(dialog)buttons=[]
    if(now<noticeAt){box(28,H-95,334,39,13,'#54250f');text(notice,195,H-75,14,'#fff3d8')}
  }
  // 按实际绘制角度逆转触点，避免点击空白边角时误选相邻菜品。
  function visible(h,x,y){
    const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy)
    if(h.f===undefined)return d<h.size*.51
    if(d<h.size*.21)return true
    const cos=Math.cos(h.a),sin=Math.sin(h.a)
    const ix=Math.floor(12+24*(dx*cos+dy*sin)/h.size)
    const iy=Math.floor(12+24*(dy*cos-dx*sin)/h.size)
    for(let j=iy-1;j<=iy+1;j++)for(let i=ix-1;i<=ix+1;i++){
      if(i>=0&&i<24&&j>=0&&j<24&&(shape[h.f][j]&(1<<i)))return true
    }
    return false
  }
  function tap(px,py){
    if(!running)return
    if(env.music)env.music(M.music)
    const x=(px-X)/scale,y=(py-Y)/scale
    now=Date.now()
    if(fair.active())fair.advance(now)
    if(night.playing()){
      night.advance(now)
      if(!night.playing()){draw();return}
    }
    const b=buttons.find(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(y-a.y)<=a.h/2)
    if(b)b.act()
    else if(!home&&!dialog&&y>=start-8&&y<end+7){
      let bestHit=null,dist=Infinity
      for(const h of hits){
        if(h.y<start-6)continue
        const d=Math.hypot(h.x-x,h.y-y)
        if(d<dist&&visible(h,x,y)){
          bestHit=h;dist=d
        }
      }
      if(bestHit)take(bestHit.id,bestHit)
    }
    if(grill.active())grill.down(x,y)
    draw()
  }
  function loop(gen){
    if(!running||gen!==loopId)return
    const t=Date.now()
    const busy=flights.length||bursts.length||t-slideTime<410||t-popAt<1200
    if(t<last)last=0
    if((!dialog||dialog==='rank'||dialog==='fire'||noticeAt>=last||dialog==='demo'||dialog==='win'&&last<=winAt)&&t-last>=(busy?15:39)){
      draw();last=now
    }
    env.frame(()=>loop(gen))
  }
  if(Number.isInteger(env.viewPot)&&!s.failed){dialog='pot';detail=env.viewPot}
  if(env.invite&&!s.failed)dialog='daily'
  if(invite&&R.allowed(invite.level,invite.deal)&&!s.failed)dialog='duel'
  if(data&&data.lostDaily&&[biz.day(),-1].includes(data.lostDaily.daily)&&!s.failed){
    try{
      const d=data.lostDaily,restored=R.replay(d.level,d.actions,d.deal)
      if(restored.failed){
        campaign={s,actions,level,used,best,award,unlock};daily=d.daily
        level=d.level;s=restored;actions=d.actions;best=d.best;used=d.used||biz.today().used||emptyUses()
      }
    }catch(e){}
  }
  if(s.failed){home=false;dialog='fail'}
  if(env.previewFire)enter()
  else if(env.previewOrder)enter()
  else if(env.night&&home&&!dialog)night.show()
  else if(env.fair==='grill'&&home&&!dialog)grill.show()
  else if(['cook','versus','atlas'].includes(env.fair)&&home&&!dialog)fair.show(env.fair)
  resize();draw();loop(loopId)
  return {tap,multi:fair.multi,drag(x,y,end){
    if(running&&grill.active()&&grill.drag((x-X)/scale,(y-Y)/scale,end))draw()
  },cancel:grill.cancel,resize(){grill.cancel();resize();draw()},pause(){
    grill.cancel()
    if(fair.active())fair.pause()
    if(night.active())night.pause()
    if(running&&!dialog&&!home)dialog='pause'
    running=false
  },resume(query){
    const table=query&&{level:Number(query.duel),deal:Number(query.deal),best:Number(query.best)}
    if(table&&R.allowed(table.level,table.deal)){
      if(home&&!s.failed&&!night.active()&&!fair.active()&&!grill.active()){invite=table;dialog='duel'}
      else if(!rival||rival.deal!==table.deal||rival.level!==table.level){
        pendingInvite=table;notice='收到好友挑战，回大厅后可查看';noticeAt=Date.now()+2500
      }
    }
    if(!running){running=true;adLast=Date.now();resize();draw();loop(++loopId)}}}
}
if(typeof module!=='undefined')module.exports=runHotpot
else window.RunHotpot=runHotpot
