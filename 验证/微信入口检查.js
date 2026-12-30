async ({width,height,top,bottom,dpr,source,level})=>{
  const surface=document.createElement('canvas'), ev={},save={},r=HotpotRules
  const key='chuanchuan.tongguo.v3'
  save[key]=JSON.stringify({schema:4,level,actions:[],cleared:level-1})
  let buffer=[],drawn=[],endBoot,failBoot
  const ready=new Promise((resolve,reject)=>{endBoot=resolve;failBoot=reject})
  const wx={
    createCanvas:()=>surface,
    createImage:()=>new Image(),
    createInnerAudioContext:()=>({play(){},stop(){},paused:true}),
    getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:dpr,safeArea:{bottom:height-bottom}}),
    getMenuButtonBoundingClientRect:()=>({bottom:top-3}),
    getStorageSync:k=>save[k],setStorageSync:(k,v)=>save[k]=v,
    onTouchStart:f=>ev.tap=f,onHide:f=>ev.hide=f,onShow:f=>ev.show=f,onWindowResize:f=>ev.resize=f,
    onTouchMove:f=>ev.move=f,onTouchEnd:f=>ev.end=f,onTouchCancel:f=>ev.cancel=f
  }
  const modules={'./social.js':()=>({}),'./reward.js':()=>({mode:'demo'}),'./rules.js':r,'./app.js':RunHotpot,'./art.js':(c,im)=>{
    const art=HotpotArt(c,im),fn=art.food
    art.food=(f,x,y,size,a)=>{drawn.push({f,x,y,size});fn(f,x,y,size,a)}
    return art
  }}
  const timeout=setTimeout(()=>failBoot(Error('入口加载超时')),5000)
  Function('wx','require','requestAnimationFrame',source)(wx,k=>modules[k],cb=>{buffer.push(cb);endBoot()})
  await ready;clearTimeout(timeout)
  const state=()=>JSON.parse(save[key]), pose=()=>r.replay(level,state().actions,state().deal)
  const k=Math.min(width/390,(height-top-bottom)/625),H=Math.min(858,(height-top-bottom)/k)
  const tap=(x,y)=>{drawn=[];ev.tap({touches:[{clientX:width/2+(x-195)*k,clientY:top+(height-top-bottom)/2+(y-H/2)*k}]})}
  const assert=(b,why)=>{if(!b)throw Error(why)}
  const tray=Math.max(51,Math.min(63,H*.076))+Math.max(151,Math.min(212,H*.251))+22
  const shot=()=>surface.toDataURL('image/jpeg',.9)
  const lobby=shot()
  tap(195,H-63);tap(195,H*.84)
  const dragTo={clientX:width/2+122*k,clientY:top+(height-top-bottom)/2}
  tap(73,H*.5);ev.move({touches:[dragTo]});ev.cancel()
  assert(state().business.grill.current.steps===0,'取消拖动未生效')
  tap(73,H*.5);ev.move({touches:[dragTo]});ev.end({touches:[],changedTouches:[dragTo]})
  assert(state().business.grill.current.steps===1,'未完成换签')
  tap(358,H/790*36);tap(356,39)
  assert(state().level===level&&state().actions.length===0,'退出串串铺影响主线')
  let duel
  const match=HotpotFlavor.match,realNow=Date.now
  HotpotFlavor.match=(...args)=>duel=match(...args)
  try{
    tap(271,H-63)
    Date.now=()=>realNow()-2500
    tap(195,H*.65)
    assert(duel&&duel.level===-1,'未进入双人拼桌')
    Date.now=realNow
    ev.resize()
    const touch=(index,sign)=>({clientX:width/2+sign*(index%3-1)*119*k,clientY:top+(height-top-bottom)/2+sign*(.4+Math.floor(index/3)*.315)*H*k/2})
    const correct=duel.board.indexOf(duel.target[0])
    const points=[touch((correct+1)%6,1),touch(correct,-1)]
    ev.tap({touches:points,changedTouches:points})
    assert(duel.cool[0]>duel.t&&duel.score[1]===1,'微信多点触控未分别响应')
    ev.hide();ev.show()
    tap(195,H/2+129);tap(356,39)
    assert(state().level===level&&state().actions.length===0,'退出拼桌影响主线')
  }finally{HotpotFlavor.match=match;Date.now=realNow}
  tap(195,H*.73)
  const start=shot()
  tap(305,tray);tap(195,H/2+58);tap(195,H/2+167)
  assert(pose().capacity===5,'跳过不应扩容')
  ev.hide();ev.show();ev.resize()
  tap(195,H/2-78)
  const old=buffer;buffer=[];old.forEach(cb=>cb())
  assert(buffer.length===1,'恢复后绘制循环重复')
  if(level!==1){tap(195,H-31);tap(195,H/2+112);assert(!pose().mixes,'提示应可取消');return {start}}
  function clickFood(id){
    const board=pose().board.filter(Boolean).flatMap(p=>p.items)
    const i=board.findIndex(a=>a.id===id),coords=drawn.filter(b=>b.y>tray+45)
    assert(i>=0&&coords.length>=board.length,'未找到菜 '+id)
    const f=coords[i];tap(f.x,f.y)
    assert(state().actions.slice(-1)[0]===id,'点菜不匹配 '+id+' '+JSON.stringify(state().actions))
  }
  const step=dt=>new Promise(res=>setTimeout(()=>{let callbacks=buffer;buffer=[];drawn=[];callbacks.forEach(cb=>cb());res()},dt))
  ev.resize()
  for(const id of [0,4]){
    clickFood(id)
    await step(455)
  }
  assert(pose().tray.length===0&&pose().done===2,'第一关直接下锅')
  const session=shot()
  while(pose().done<pose().total){
    const id=r.suggest(pose())
    assert(typeof id==='number','提示不可达')
    const d=r.locate(pose(),id)
    clickFood(id)
    await step(d.p.items.length===1?450:45)
  }
  await step(815)
  assert(state().cleared===1,'未通关')
  const win=shot()
  tap(195,H/2+141)
  tap(195,H*.73)
  tap(195,H/2+76);assert(state().level===2,'大厅返回结算后应能继续下一关')
  assert(state().used.undo===0&&state().used.hint===0&&state().used.skill===0,'进入新关刷新次数')
  return {lobby,start,session,win}
}
