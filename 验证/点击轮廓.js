// 从现有透明图集读出各小图的可见范围，保留两像素左右的点击容差。
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs')
const root=path.join(__dirname,'../微信小游戏')
;(async()=>{
 const rows=[]
 for(let a=0;a<3;a++){
   const atlas=sharp(path.join(root,'assets/food'+(a?a+1:'')+'.png'))
   const xs=a?[0,313,627,941,1254]:[0,312,623,937,1254],ys=a?[0,313,627,938,1254]:[0,319,625,936,1254]
   for(let i=0;i<16;i++){
     const col=i%4,row=i>>2
     const alpha=await atlas.clone().extract({left:xs[col],top:ys[row],width:xs[col+1]-xs[col],height:ys[row+1]-ys[row]}).resize(24,24,{fit:'fill'}).ensureAlpha().extractChannel('alpha').raw().toBuffer()
     const mask=[]
     for(let y=0;y<24;y++){
       let line=0
       for(let x=0;x<24;x++)if(alpha[24*y+x]>70)line|=1<<x
       mask.push(line)
     }
     rows.push(mask)
   }
 }
 fs.writeFileSync(path.join(root,'shape.js'),"'use strict'\nconst foodShape="+JSON.stringify(rows)+"\nif(typeof module!=='undefined')module.exports=foodShape\nelse window.HotpotShape=foodShape\n")
})()
