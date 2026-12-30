'use strict'
const cloud=require('wx-server-sdk')
cloud.init({env:cloud.DYNAMIC_CURRENT_ENV})
exports.main=async event=>{
  const {OPENID}=cloud.getWXContext()
  if(!OPENID)return {ok:false}
  const db=cloud.database(),collection=db.collection('hotpotSaves')
  if(event.action==='get'){
    const r=await collection.where({_id:OPENID}).limit(1).get()
    return {ok:true,save:r.data.length?r.data[0].save:null}
  }
  const s=event.save
  if(event.action!=='put'||!s||s.schema!==4||!Number.isInteger(s.cleared)||s.cleared<0||s.cleared>1020||
    !Number.isInteger(s.level)||s.level<1||s.level>1020||s.level>s.cleared+1||
    !Array.isArray(s.actions)||s.actions.length>420||!s.business||JSON.stringify(s).length>30000)return {ok:false}
  await collection.doc(OPENID).set({data:{save:s,updated:db.serverDate()}})
  return {ok:true}
}
