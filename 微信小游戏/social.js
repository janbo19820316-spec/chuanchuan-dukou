'use strict'
// 填入已部署 hotpotSave 的微信云环境 ID 后启用手动备份和恢复。
const envId=''
module.exports=function social(wx,img){
  const api={}
  if(wx.vibrateShort)api.buzz=()=>wx.vibrateShort({type:'light',fail(){}})
  if(wx.showShareMenu)wx.showShareMenu({withShareTicket:false})
  if(wx.onShareAppMessage)wx.onShareAppMessage(()=>({title:'串串渡口 · 来吃一桌热腾腾的火锅'}))
  if(wx.shareAppMessage)api.share=(title,challenge,tip,pot,duel)=>{
    try{
      const query=duel?'duel='+duel.level+'&deal='+duel.deal+'&best='+duel.best:challenge?'table=daily':Number.isInteger(pot)?'pot='+pot:'table=lobby'
      const options={title,query}
      if(img&&Number.isInteger(pot)){
        try{
          const card=wx.createCanvas()
          card.width=600;card.height=480
          const ctx=card.getContext('2d'),a=img.pots,u=a.width/4,v=a.height/4
          ctx.drawImage(img.shop,0,0,img.shop.width,img.shop.height*.74,0,0,600,480)
          ctx.drawImage(a,pot%4*u,Math.floor(pot/4)*v,u,v,108,70,384,384)
          ctx.textAlign='center';ctx.font='bold 36px sans-serif';ctx.fillStyle='#fff0ab'
          ctx.fillText(title,300,54)
          options.imageUrl=card.toTempFilePathSync({fileType:'jpg',quality:.88})
        }catch(e){}
      }
      wx.shareAppMessage(options)
    }catch(e){tip('暂时无法分享，请稍后再试')}
  }
  try{const q=wx.getLaunchOptionsSync().query||{}
    api.invite=q.table==='daily'
    if(q.duel)api.duel={level:Number(q.duel),deal:Number(q.deal),best:Number(q.best)}
    if(/^([0-9]|1[0-5])$/.test(q.pot))api.viewPot=Number(q.pot)
  }catch(e){}
  api.feedback=tip=>{
    const manual=()=>tip('请用微信右上角菜单反馈问题')
    if(!wx.openCustomerServiceConversation)return manual()
    wx.openCustomerServiceConversation({sessionFrom:'feedback110',fail:manual})
  }
  if(wx.getOpenDataContext&&wx.setUserCloudStorage){
    try{
      const ctx=wx.getOpenDataContext()
      const sc=ctx.canvas
      sc.width=600;sc.height=570
      api.rankCanvas=sc
      let version=0
      api.hideRank=()=>{version++}
      api.rank=(index,scores)=>{
        const id=++version
        const post=status=>{if(version===id)ctx.postMessage({index,day:scores[4],status})}
        post('loading')
        const upload=()=>wx.setUserCloudStorage({KVDataList:[{key:'ferry110',value:JSON.stringify(scores)}],success:()=>post('show'),fail:()=>post('error')})
        if(wx.authorize)wx.authorize({scope:'scope.WxFriendInteraction',success:upload,fail:()=>post('denied')})
        else upload()
      }
    }catch(e){}
  }
  if(wx.cloud&&envId&&wx.restartMiniProgram){
    try{
      wx.cloud.init({env:envId,traceUser:false})
      api.cloud=async(action,save)=>{
        const {result}=await wx.cloud.callFunction({name:'hotpotSave',data:{action,save}})
        if(!result||!result.ok)throw Error('云存档操作失败')
        return result.save
      }
      api.restart=()=>wx.restartMiniProgram({})
    }catch(e){}
  }
  return api
}
