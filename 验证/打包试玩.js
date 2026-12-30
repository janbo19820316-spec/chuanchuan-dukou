const fs=require('fs'),path=require('path')
const root=path.join(__dirname,'..')
const read=name=>fs.readFileSync(path.join(root,name),'utf8')
const data={}
for(const name of ['guests.png','props.png','panda.png','pots.png','shop.jpg','food.png','food2.png','food3.png','pot.png','soups.png','table.jpg','tap.wav','ship.wav']){
  const type=name.endsWith('.png')?'image/png':name.endsWith('.jpg')?'image/jpeg':'audio/wav'
  data[name]='data:'+type+';base64,'+fs.readFileSync(path.join(root,'微信小游戏/assets',name)).toString('base64')
}
const html=read('双击试玩.html').replace(/<script src="([^"]+)"><\/script>/g,
  (_,name)=>'<script>\n'+read(name)+'\n</script>')
  .replace("const url=k=>'微信小游戏/assets/'+files[k]",'const data='+JSON.stringify(data)+';const url=k=>data[files[k]]')
if(html.includes('微信小游戏/'))throw Error('资源嵌入不完整')
fs.writeFileSync(path.join(root,'串串渡口-单文件试玩.html'),html)
for(const [name,hash] of [['串串铺','grill'],['百味坊','cook'],['双人拼桌','versus'],['掌柜悬赏','order']]){
  const href='串串渡口-单文件试玩.html#'+hash
  fs.writeFileSync(path.join(root,'直接体验'+name+'.html'),'<meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+href+'"><a href="'+href+'">进入'+name+'</a>')
}
fs.writeFileSync(path.join(root,'直接体验渡口夜市.html'),'<meta charset="utf-8"><meta http-equiv="refresh" content="0;url=串串渡口-单文件试玩.html#night"><a href="串串渡口-单文件试玩.html#night">进入渡口夜市</a>')
