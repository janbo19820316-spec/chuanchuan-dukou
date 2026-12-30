'use strict'
const run=require('./app.js')
const rules=require('./rules.js')
const paint=require('./art.js')
const video=require('./reward.js')(wx)
const canvas=wx.createCanvas()
const context=canvas.getContext('2d')
const audio={},img={}
let app,failed=false,hidden=false,batch=0
function fx(name){
  try{
    if(!audio[name]){
      const a=wx.createInnerAudioContext()
      a.src='assets/'+name+'.wav'
      a.volume=.4
      audio[name]=a
    }
    const a=audio[name]
    if(!a.paused)a.stop()
    a.play()
  }catch(e){}
}
function size(){
  const v=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
  const safe=v.safeArea||{}
  const width=v.windowWidth||v.screenWidth||390,height=v.windowHeight||v.screenHeight||844
  let top=(safe.top||v.statusBarHeight||0)+40
  try{
    const menu=wx.getMenuButtonBoundingClientRect()
    if(menu&&menu.bottom>0)top=menu.bottom+3
  }catch(e){}
  return {width,height,dpr:v.pixelRatio||2,top,bottom:Math.max(5,height-(safe.bottom||height))}
}
function notice(message){
  const v=size()
  canvas.width=Math.round(v.width*2);canvas.height=Math.round(v.height*2)
  context.setTransform(2,0,0,2,0,0);context.fillStyle='#ffe6b4'
  context.fillRect(0,0,v.width,v.height)
  context.fillStyle='#6e2c14';context.font='bold 18px sans-serif';context.textAlign='center'
  context.fillText(message,v.width/2,v.height/2)
}
function boot(){
  const id=++batch
  failed=false
  notice('正在摆盘…')
  const files=['food','food2','food3','pot','table','soups','panda','pots','shop','props','guests']
  let left=files.length
  files.forEach(key=>{
    const image=wx.createImage()
    image.onerror=err=>{
      if(id!==batch)return
      failed=true;console.error('图片载入失败',key,err);notice('图片载入失败，点一下重试')
    }
    image.onload=()=>{
      if(id!==batch||failed)return
      img[key]=image
      if(--left===0){
        try{
          app=run({canvas,size,fx,video,...require('./social.js')(wx,img),frame:cb=>requestAnimationFrame(cb),
            read:k=>wx.getStorageSync(k),write:(k,v)=>wx.setStorageSync(k,v)},rules,paint,img)
          if(hidden)app.pause()
        }catch(e){failed=true;console.error('启动失败',e);notice('启动失败，点一下重试')}
      }
    }
    image.src='assets/'+key+(key==='table'||key==='shop'?'.jpg':'.png')
  })
}
wx.onTouchStart(e=>{
  if(failed)return boot()
  if(!app)return
  if(app.multi()){
    const touches=e.changedTouches||e.touches
    for(const p of touches){if(!app.multi())break;app.tap(p.clientX,p.clientY)}
  }else if(e.touches.length===1){
    const p=e.touches[0];app.tap(p.clientX,p.clientY)
  }
})
if(wx.onTouchMove)wx.onTouchMove(e=>{
  if(!app||e.touches.length!==1)return
  const p=e.touches[0];app.drag(p.clientX,p.clientY,false)
})
if(wx.onTouchEnd)wx.onTouchEnd(e=>{
  if(!app)return
  const p=e.changedTouches&&e.changedTouches[0]
  if(p&&(!e.touches||!e.touches.length))app.drag(p.clientX,p.clientY,true)
  else app.cancel()
})
if(wx.onTouchCancel)wx.onTouchCancel(()=>{if(app)app.cancel()})
wx.onHide(()=>{hidden=true;if(app)app.pause()})
wx.onShow(options=>{hidden=false;if(app)app.resume(options&&options.query)})
if(wx.onWindowResize)wx.onWindowResize(()=>{if(app)app.resize()})
boot()
