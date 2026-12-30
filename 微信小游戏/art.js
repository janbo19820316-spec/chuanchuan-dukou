'use strict'
function paint(c,img){
  const ink='#492415',edge='#733516',light='#fff1bf'
  const tau=Math.PI*2
  function fill(color,border,lw=1.5){
    if(color){c.fillStyle=color;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke()}
  }
  function fade(g,colors){colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
  function linear(y,h,...colors){return fade(c.createLinearGradient(0,y,0,y+h),colors)}
  function radial(x,y,r,...colors){return fade(c.createRadialGradient(x,y,0,x,y,r),colors)}
  function box(x,y,w,h,r,color,border,lw){
    if(r===0&&!border){c.fillStyle=color;c.fillRect(x,y,w,h);return}
    r=Math.min(r,w/2,h/2)
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();fill(color,border,lw)
  }
  function disk(x,y,r,color,border,lw){
    c.beginPath();c.arc(x,y,r,0,tau);fill(color,border,lw)
  }
  function path(pts,color,border,w=2,closed=true){
    c.beginPath()
    pts.forEach((p,i)=>{
      if(!i)c.moveTo(p[0],p[1])
      else if(p.length===2)c.lineTo(p[0],p[1])
      else if(p.length===4)c.quadraticCurveTo(p[0],p[1],p[2],p[3])
      else c.bezierCurveTo(p[0],p[1],p[2],p[3],p[4],p[5])
    })
    if(closed)c.closePath()
    fill(color,border,w)
  }
  const stroke=(pts,color,w)=>path(pts,null,color,w,false)
  function local(x,y,sx,sy,a,fn){
    c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);fn();c.restore()
  }
  function text(s,x,y,size,col=ink,outline='',lw=3,bold=true){
    c.textAlign='center';c.textBaseline='middle'
    c.font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.strokeText(String(s),x,y)}
    c.fillStyle=col;c.fillText(String(s),x,y)
  }
  function shadow(x,y,w,h,alpha=.46){
    local(x,y,w/2,h/2,0,()=>disk(0,0,1,radial(0,0,1,'rgba(79,25,3,'+alpha+')','rgba(79,25,3,'+alpha+')','rgba(70,21,2,0)')))
  }
  const fx=[0,312,623,937,1254],fy=[0,319,625,936,1254]
  function food(f,x,y,size,a=0,shade=true){
    if(!Number.isInteger(f)||!img.food)return
    const col=f%4,row=(f%16)>>2
    const atlas=f<16?img.food:f<32?img.food2:img.food3
    const xs=f<16?fx:[0,313,627,941,1254],ys=f<16?fy:[0,313,627,938,1254]
    if(shade)shadow(x+1,y+size*.2,size*.99,size*.64,.36)
    local(x,y,1,1,a,()=>c.drawImage(atlas,xs[col],ys[row],xs[col+1]-xs[col],ys[row+1]-ys[row],-size/2,-size/2,size,size))
  }
  // 小碟和大盘使用相同的釉色。缓存渐变，避免每次沸腾动画都重建。
  const glaze={}
  function plate(x,y,w,h,a=0,locked=false){
    shadow(x+2,y+h*.092,w*1.22,h*1.16,.48)
    local(x,y,w/120,h/120,a,()=>{
      const id=locked?'black':'white'
      if(!glaze[id])glaze[id]=locked?
        [linear(-59,118,'#30211d','#9f816a','#49342a'),linear(-59,118,'#50433c','#372723','#877269'),radial(-8,-10,64,'#594e44','#392e2c')]:
        [linear(-60,120,'#f3aa62','#ffebc2','#bd7944'),linear(-60,120,'#fffaf0','#fff6dc','#f6d6a0','#fff9e8'),radial(4,10,61,'#fffaf0','#fff6e1','#f3dfbd','#d7ae74')]
      const g=glaze[id]
      disk(0,3,59.2,g[0],ink,2)
      disk(0,0,59,g[1],ink,1.65)
      disk(0,0,55.9,null,locked?'#a78c73':'#ffffff',1.6)
      disk(0,0,53.9,null,locked?'#342724':'#c65527',1.55)
      disk(0,0,51.4,null,locked?'#a28974':'#e3ab6c',.8)
      disk(0,0,46.8,g[2],locked?'#43352c':'#f9e0ae',1.4)
      c.beginPath();c.arc(0,0,47,0.2,2.82);fill(null,locked?'#796252':'#fffdf1',1.8)
      if(locked){
        stroke([[-12,0],[12,0]],'#eaca92',5)
        stroke([[0,-12],[0,12]],'#eaca92',5)
      }
    })
  }
  function cover(x,y,w,h){
    local(x,y,w/120,h/120,0,()=>{
      disk(0,0,58,linear(-58,112,'#432313','#fff2b7','#9c4b1d','#ffcf78'),ink,2)
      disk(0,0,53,radial(-15,-22,82,'#a69685','#534944','#221d1a','#5d4531'),'#ffb649',2)
      c.beginPath();c.arc(0,0,45,3.8,4.48);fill(null,'#ddd6b9',4)
      disk(0,-15,13,linear(-24,19,'#fff4b1','#d0903d','#8c4521'),ink,2)
      text('?',0,14,36,'#ffedac',ink,4)
    })
  }
  function table(x,y,w,h,lip){
    const a=img.table
    if(!a){box(x,y,w,h,0,'#e7a451');return}
    c.drawImage(a,0,0,a.width,596,x,y,w,lip-y)
    c.drawImage(a,0,596,a.width,a.height-596,x,lip-.5,w,y+h-lip+1)
    box(x,y,w,Math.max(20,lip-y),0,linear(y,lip-y,'rgba(255,246,215,.22)','rgba(255,255,235,.3)'))
  }
  function pot(y,w,h,t){
    shadow(195,y+h*.84,w*.93,h*.46,.62)
    c.drawImage(img.pot,195-w/2,y,w,h)
    for(let i=0;i<24;i++){
      const ang=i*2.4+t*.18,p=(t*(.72+i%3*.2)+i*.119)%1
      const cx=195+Math.cos(ang)*w*(.21+.085*(i%3)/2),cy=y+h*(.426+Math.sin(ang)*(.22+.056*(i%3)))
      if(Math.abs(cx-195)<.155*w&&cy<y+h*.62)continue
      c.globalAlpha=.82*Math.sin(p*Math.PI)
      disk(cx,cy-p*3,p*3.6+.3,'rgba(255,190,55,.65)','#ffec95',.8)
      disk(cx-.7,cy-p*3-1,1,'#fffad5')
    }
    c.globalAlpha=1
    for(let j=0;j<5;j++){
      const p=(t*.56+j*.2)%1
      const xx=195+(j-2)*w*.101+Math.sin(t*2+j)*5
      const yy=y+h*(j===2?.25:.42)-p*h*.3
      c.globalAlpha=.38*Math.sin(Math.PI*p)
      disk(xx,yy,8+p*16,radial(xx,yy,8+p*16,'#fffdf1','rgba(255,248,215,0)'))
    }
    c.globalAlpha=1
  }
  function ticket(x,y,w,h,order,done,selected){
    const left=x<195,k=left?1:-1
    const border=selected?'#eba108':done?'#538039':'#6b341a'
    const bg=done?'#e7ffd4':'#fff6d5'
    shadow(x,y+4,w*1.28,h*1.32,.32)
    box(x-w/2,y-h/2+3,w,h,11,'#cd8548',ink,1.5)
    box(x-w/2,y-h/2,w,h,11,linear(y-h/2,h,'#fffdf0',bg,done?'#cced92':'#ffe6b2'),border,selected?3:1.85)
    box(x-w/2+4,y-h/2+4,w-8,h-8,8,null,done?'#85bc47':'#eabb73',1)
    const px=x+k*w/2
    path([[px-k*1.3,y-9],[px+k*11,y+3],[px-k*1.3,y+9]],bg)
    stroke([[px,y-9],[px+k*11,y+3],[px,y+9]],border,1.8)
    if(done)stroke([[x-16,y],[x-5,y+11],[x+16,y-12]],'#58a629',7)
    else if(order){
      food(order.f,x-6,y-4,Math.min(w*.7,h*.78))
      text('×'+order.left,x+w*.255,y+h*.276,19,'#461b0f','#fff9e5',3.2)
    }
  }
  function icon(name,x,y,scale=1,color=ink){
    local(x,y,scale,scale,0,()=>{
      const ln=(p,w=2.6)=>stroke(p,color,w)
      if(name==='pause'){
        for(const v of [-5,5])box(v-2.5,-9,5,18,2,color)
      }else if(name==='undo'){
        ln([[-10,-4],[1,-4],[11,-4,11,9,0,9],[-4,9]],3)
        ln([[-4,-10],[-11,-4],[-4,2]],3)
      }else if(name==='hint'){
        path([[-4,4],[-4,1,-9,0,-8,-5],[-7,-14,7,-14,8,-5],[9,0,4,1,4,4]],'#ffca36',color,2)
        ln([[-3,7],[3,7]]);ln([[-1,10],[1,10]],2)
        ln([[-11,-8],[-13,-10]],2);ln([[11,-8],[13,-10]],2)
      }else if(name==='skill'){
        path([[0,-13],[3.6,-4.5],[12,-3.5],[5.7,3.2],[7.8,12],[0,7.2],[-7.8,12],[-5.7,3.2],[-12,-3.5],[-3.6,-4.5]],'#ffce50',color,1.9)
      }else if(name==='mix'){
        ln([[-11,-6],[-5,-6],[4,6],[10,6]])
        ln([[-11,6],[-5,6],[4,-6],[10,-6]])
        for(const a of [-6,6])ln([[7,a-3],[11,a],[7,a+3]])
      }else if(name==='on'||name==='off'){
        path([[-10,-4],[-6,-4],[0,-10],[0,10],[-6,4],[-10,4]],color,color,1.3)
        if(name==='on'){ln([[4,-5],[9,0,4,5]],2.3);ln([[8,-9],[17,0,8,9]],2.1)}
        else{ln([[4,-4],[12,4]]);ln([[4,4],[12,-4]])}
      }else if(name==='close'){
        ln([[-6,-6],[6,6]]);ln([[-6,6],[6,-6]])
      }
    })
  }
  function roundButton(x,y,name,on=true){
    disk(x,y+2,19.5,'#924721',ink,1.6)
    disk(x,y,19.5,linear(y-20,40,'#fff7d9','#f2bd6e'),edge,1.6)
    disk(x,y,16.6,null,'#fff8d3',1.4)
    icon(name,x,y,.88,on?ink:'#8e6147')
  }
  function button(x,y,w,h,label,style='plain',sym='',size=17){
    const hot=style==='hot',green=style==='green',muted=style==='muted'
    const edgeColor=hot?'#812814':green?'#11382d':'#683019'
    const bg=hot?['#ff8a35','#e43b19']:green?['#54ab80','#197058']:muted?['#edd3ae','#d3a278']:['#fff4cf','#ffcd78']
    const col=hot||green?'#fff7d5':muted?'#926642':ink
    box(x-w/2,y-h/2+3,w,h,h*.41,hot?'#af2a0a':green?'#084435':'#bb652c',ink,1.7)
    box(x-w/2,y-h/2,w,h,h*.41,linear(y-h/2,h,...bg),edgeColor,1.7)
    box(x-w/2+3,y-h/2+3,w-6,h-6,h*.35,null,hot?'#ffb93d':green?'#81c794':'#fff4c4',1.3)
    if(sym)icon(sym,x-w/2+20,y,.84,col)
    text(label,x+(sym?11:0),y+.5,size,col)
  }
  return {ink,edge,light,box,disk,stroke,path,text,shadow,linear,radial,local,food,plate,cover,table,pot,ticket,roundButton,button}
}
if(typeof module!=='undefined')module.exports=paint
else window.HotpotArt=paint
