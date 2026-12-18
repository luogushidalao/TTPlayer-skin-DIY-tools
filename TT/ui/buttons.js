const stock={},keys=['prev','play','pause','stop','next','open','playlist','equalizer','lyric','mute','browser'],paths={
mute:'M0 3H2L5 0V10L2 7H0ZM6 3L7 2L8 4L9 2L10 3L9 5L10 7L9 8L8 6L7 8L6 7L7 5Z',
browser:'M0 1H10V9H0ZM1 4V8H9V4Z',
play:'M3 1L10 5L3 9Z',pause:'M2 1H4V9H2ZM6 1H8V9H6Z',stop:'M1 1H9V9H1Z',
prev:'M1 1H3V9H1ZM9 1L3 5L9 9Z',next:'M7 1H9V9H7ZM1 1L7 5L1 9Z',open:'M0 6L5 1L10 6ZM1 7H9V9H1Z',
playlist:'M0 1H2V3H0ZM3 1H10V3H3ZM0 4H2V6H0ZM3 4H10V6H3ZM0 7H2V9H0ZM3 7H10V9H3Z',
equalizer:'M0 4H2V9H0ZM4 0H6V9H4ZM8 2H10V9H8Z',
lyric:'M4 2L9 0V3L5.5 4V7C5.5 10 0 11 0 8C0 6 2 5 4 5Z'}
function drawButtons(){
let style=val('preset'),color=val('tint'),rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16))
$('state').disabled=false
for(let key of shapeKeys){
if(!keys.includes(key)&&!uploads[key])continue
let paint=buttonPaint(key);rgb=(paint.face||color).slice(1).match(/../g).map(x=>parseInt(x,16));let name=key+'.bmp'
if(uploads[key]){
 name='upload_'+key+'.bmp'
 assets[name]=uploads[key].bitmap
 files[name]=bmp(assets[name].getContext('2d'),assets[name].width,assets[name].height,true)
 continue
}
if(style==='stock'&&!optionalControls[key]){
 if(stock[name]){assets[name]=stock[name];files[name]=bytes(data[name])}else{delete files[name];delete assets[name]}
 continue
}
let [,,w,h]=base[key==='pause'?'play':key]||optionalControls[key],v=canvas(4*w,h),c=v.getContext('2d')
for(let f=0;f<4;f++){
 c.save();c.translate(f*w,0)
 let col=rgb.map(n=>Math.round(n*[1,.87,.68,1][f]+[0,33,0,0][f])),ink=col[0]*.299+col[1]*.587+col[2]*.114>154?'#14252e':'white'
 if(style!=='plain'){
 c.beginPath();c.roundRect(.5,.5,w-1,h-1,style==='tile'?3:h/2)
 c.fillStyle='rgb('+col.join(',')+')'
 if(style==='metal'){let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,f===2?'#8a96a3':'white');g.addColorStop(.52,'#dce3e8');g.addColorStop(1,f===2?'white':'#8496a7');c.fillStyle=g;ink=f===1?'#007187':'#172939'}
 if(f===3){c.fillStyle='#9ba6ae';ink='#f4f7fa'}
 c.fill();c.strokeStyle=style==='metal'?'#65717c':'#0003';c.stroke()
 }else ink=f===3?'#808991':f===1?'#006a86':f===2?'#111822':'#24303d'
 if(f!==3&&paint.symbol)ink=paint.symbol
 let size=style==='plain'?w-3:w-5
 c.translate((w-size)/2,(h-size)/2+(f===2?1:0));c.scale(size/10,size/10);c.fillStyle=ink;c.fill(new Path2D(paths[key]));c.restore()
}
let im=c.getImageData(0,0,v.width,h)
for(let j=3;j<im.data.length;j+=4)im.data[j]=im.data[j]<120?0:255
c.putImageData(im,0,0);assets[name]=v;files[name]=bmp(c,v.width,h,true)
}
let c=$('strip').getContext('2d');c.clearRect(0,0,c.canvas.width,48);c.imageSmoothingEnabled=false
keys.forEach((key,j)=>{let a=assets[buttonSource(key)],w=a.width/4;c.drawImage(a,+val('state')*w,0,w,a.height,j*46+23-w,24-a.height,2*w,2*a.height)})
}
const titles={visual:'频谱 / 波形',progress:'进度条',volume:'音量条',info:'曲目信息',led:'计时器',status:'播放状态',stereo:'声道',play:'播放 / 暂停',prev:'上一曲',next:'下一曲',stop:'停止',open:'打开文件',playlist:'播放列表',equalizer:'均衡器',lyric:'歌词',minimize:'最小化',minimode:'迷你模式',exit:'关闭'}
