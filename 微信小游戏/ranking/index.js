'use strict'
const canvas=wx.getSharedCanvas(),c=canvas.getContext('2d')
let sequence=0
function label(t,x,y,align='center'){
  c.textAlign=align;c.textBaseline='middle';c.fillStyle='#662b13';c.font='bold 29px sans-serif'
  c.fillText(t,x,y)
}
wx.onMessage(({status,day,index})=>{
  const id=++sequence
  const info=t=>{c.clearRect(0,0,600,570);label(t,300,210)}
  if(status==='loading')return info('读取好友成绩中…')
  if(status==='denied')return info('需要好友互动权限才能查看')
  if(status!=='show')return info('同步失败，请稍后重试')
  wx.getFriendCloudStorage({keyList:['ferry110'],success({data}){
    if(id!==sequence)return
    const rows=[]
    for(const item of data||[]){
      try{
        const score=JSON.parse(item.KVDataList.find(a=>a.key==='ferry110').value)
        if(index===3&&score[4]!==day)continue
        if(Number.isFinite(score[index]))rows.push([String(item.nickname||item.nickName||'小掌柜').slice(0,10),score[index]])
      }catch(e){}
    }
    if(!rows.length)return info('还没有好友成绩')
    c.clearRect(0,0,600,570)
    rows.sort((a,b)=>b[1]-a[1]).slice(0,8).forEach(([name,value],i)=>{
      const y=i*70+36
      c.fillStyle=i<3?'#ffdf99':'#fffae7';c.fillRect(5,y-28,590,60)
      label(String(i+1),47,y);label(name,97,y,'left');label(String(value),552,y,'right')
    })
  },fail(){if(id===sequence)info('好友榜加载失败，请重试')}})
})
