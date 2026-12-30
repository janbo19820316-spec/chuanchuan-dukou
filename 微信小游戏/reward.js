'use strict'
// 填入与该小游戏绑定的激励视频广告位。留空时只在开发和体验环境展示明确标识的演示短片。
const adUnitId=''
function createVideo(wx,unit=adUnitId){
  let kind='unknown'
  try{kind=wx.getAccountInfoSync().miniProgram.envVersion}catch(e){}
  if(!unit)return {mode:kind==='develop'||kind==='trial'?'demo':'off'}
  if(!wx.createRewardedVideoAd)return {mode:'off'}
  let ad=null,active=null
  function finish(status){
    const fn=active
    active=null
    if(fn)fn(status)
  }
  return {mode:'real',show(callback){
    if(active)return
    active=callback
    try{
      if(!ad){
        ad=wx.createRewardedVideoAd({adUnitId:unit})
        ad.onClose(res=>finish(res&&res.isEnded===true?'complete':'cancel'))
        ad.onError(()=>finish('error'))
      }
      Promise.resolve(ad.show()).catch(()=>{
        if(active!==callback)return
        return ad.load().then(()=>{if(active===callback)return ad.show()})
      }).catch(()=>{if(active===callback)finish('error')})
    }catch(e){finish('error')}
  }}
}
module.exports=createVideo
