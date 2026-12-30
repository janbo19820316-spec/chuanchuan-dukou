// 合成两段很短的非音乐音效，单声道 PCM。
const fs=require('fs'),path=require('path')
for(const ship of [false,true]){
  const rate=22050,n=Math.floor(rate*(ship?.46:.105)),a=Buffer.alloc(44+2*n)
  a.write('RIFF');a.writeUInt32LE(a.length-8,4);a.write('WAVEfmt ',8)
  a.writeUInt32LE(16,16);a.writeUInt16LE(1,20);a.writeUInt16LE(1,22)
  a.writeUInt32LE(rate,24);a.writeUInt32LE(rate*2,28);a.writeUInt16LE(2,32)
  a.writeUInt16LE(16,34);a.write('data',36);a.writeUInt32LE(2*n,40)
  for(let i=0;i<n;i++){
    const t=i/rate
    let v=0
    for(let j=0;j<(ship?6:1);j++){
      const x=t-j*.052
      if(x>=0)v+=Math.sin(6.283*x*((ship?410:610)+j*83+1700*x))*Math.exp(-x*38)*Math.min(1,x*300)
    }
    a.writeInt16LE(Math.round(v*17700),44+i*2)
  }
  fs.writeFileSync(path.join(__dirname,'../微信小游戏/assets',ship?'ship.wav':'tap.wav'),a)
}
