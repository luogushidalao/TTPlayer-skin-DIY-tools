function resetToolbar(){
 $('toolTypeset').checked=false;$('toolFont').selectedIndex=0;$('toolSize').value=12
 for(let id of ['toolInk','toolBg']){
  $(id).value=$(id).defaultValue
  delete $(id).dataset.custom
 }
}
function drawToolbar(){
 const name='playlist_toolbar.bmp',src=stock[name]
 const ink=$('toolInk').dataset.custom,bg=$('toolBg').dataset.custom
 if($('toolTypeset').checked){
  let {w,h}=windowRects(2).toolbar,v=canvas(w,h),c=v.getContext('2d')
  c.fillStyle=val('toolBg');c.fillRect(0,0,w,h)
  c.fillStyle=val('toolInk');c.font=clamp(+val('toolSize'),5,72)+'px "'+val('toolFont')+'"'
  c.textAlign='center';c.textBaseline='middle'
  ;['添加','删除','列表','排序','查找','编辑','模式'].forEach((s,j)=>c.fillText(s,(j+.5)*w/7,h/2,Math.max(1,w/7-2)))
  assets[name]=v;files[name]=bmp(c,w,h);return
 }
 if(!ink&&!bg){assets[name]=src;files[name]=bytes(data[name]);return}
 const v=canvas(src.width,src.height),c=v.getContext('2d')
 const im=src.getContext('2d').getImageData(0,0,v.width,v.height)
 const rgb=id=>val(id).slice(1).match(/../g).map(x=>parseInt(x,16))
 const text=rgb('toolInk'),fill=rgb('toolBg'),p=im.data
 // PixOS stores seven labels as cyan pixels on a green gradient.
 for(let i=0;i<p.length;i+=4){
  if(p[i]===203&&p[i+1]===255&&p[i+2]===255){
   if(ink)p.set(text,i)
  }else if(bg)p.set(fill,i)
 }
 c.putImageData(im,0,0)
 assets[name]=v
 files[name]=bmp(c,v.width,v.height,true)
}
function rank(k){
 let order=model.styles[k]?.order
 return custom(k)?-1000000+(order??(k==='topbar'?-3:kind(k)==='picture'?-2:-1)):order??0
}
function render(live=false){live=live===true;for(let key of Object.keys(files))if(/^(main_|layer\d_|upload_|rail_)/.test(key)){delete files[key];delete assets[key]}
drawButtons()
drawToolbar()
for(let i of [0,2,3])$('out'+i).textContent=val('fade'+i)+'%'
$('warn').hidden=val('kind3')==='banner'
for(let j of [2,3]){
 $('height'+j).parentElement.hidden=!offset(j)
 $('zoomOut'+j).textContent=val('zoom'+j)+'%'
}

let t=$('tint').value,doc=layout()
for(let [i,v] of views.entries()){
let dy=offset(i);[v.width,v.height]=i?windowSize(i):[model.W,model.H]
let c=v.getContext('2d'),w=v.width,h=v.height,g=c.createLinearGradient(0,0,0,h),win=doc.querySelector(windows[i]+'_window')
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function txt(s,x,y,size=10,color='#153539'){c.font=(i>=2&&i<=3&&y>12?clamp(+val('size'+i),6,72)+'px '+val('font'+i):size+'px Arial, sans-serif');c.fillStyle=color;c.fillText(s,x,y)}
g.addColorStop(0,t);g.addColorStop(.55,'#e1edec');g.addColorStop(1,t);box(0,0,w,h,g);box(1,1,w-2,h-2,'#ffffff60')
if(i===0){
let H=$('mode').selectedIndex?Math.round(h*.62):h
if(photo){let z=Math.max(w/photo.width,H/photo.height)*$('zoom').value/100;c.save();c.beginPath();c.rect(0,0,w,H);c.clip();paintPhoto(c,0,0,0,w,H);c.drawImage(photo,(w-photo.width*z)*$('x').value/100,(H-photo.height*z)*$('y').value/100,photo.width*z,photo.height*z);c.restore()}
else{for(let j=0;j<6;j++){c.fillStyle=j%2?t+'99':'#fff6';c.beginPath();c.arc(40+j*48,104,80-j*5,0,7);c.fill()}}
skinArt(c,0)
let plain=c.getImageData(0,0,w,h)
function layers(live){
for(let [k,[x,y,r,b]] of Object.entries(model.items).sort(([a],[b])=>rank(a)-rank(b))){
 surface(c,k,x,y,r,b,live)


 if(k==='progress'||k==='volume'){c.save();c.globalAlpha=look(k).alpha/100;railTrack(c,k,x,y,r,b);c.restore()}
}}
layers(false);if(Object.keys(model.items).some(k=>['rotator','picture'].includes(kind(k)))){v.backdrop=()=>{c.putImageData(plain,0,0);layers(true)}}else v.backdrop=null
}else if(i===2||i===3){
drawWindowBase(c,i,w,h,dy)
}else if(i===1){
box(0,0,w,13,'#0005');c.save();c.font=clamp(+val('headerSize'),5,13)+'px '+val('headerFont');c.fillStyle=val('headerColor');c.textBaseline='middle';c.fillText(['','EQUALIZER','PLAYLIST','LYRICS'][i],7,6.5);c.restore()
box(7,13+dy,261,95,'#ffffffd9')
skinArt(c,i)
railTrack(c,'preamp',25,38,6,62)
for(let j=0;j<10;j++)railTrack(c,'eqfactor',82+j*18,38,6,62)
txt('−',47,98);txt('+',47,44)
}
if(i===4&&!$('miniAuto').checked)box(0,0,w,h,val('miniColor'))
if(i===4)skinArt(c,i)
if(i)drawArt(c,i)
clipSkin(c,i)
updateCutStatus(i,win)
prepareSprites(win,i,c)
if(i===0){let [l,u,W,H]=model.box,g=canvas(W,H).getContext('2d');g.drawImage(v,-l,-u);files['player_skin.bmp']=bmp(g,W,H,!!cutouts[i]);}
else files[win.getAttribute('image')]=bmp(c,w,h,!!cutouts[i])
function foreground(){for(let el of win.children){
if(el.tagName==='pause')continue
if(!i&&['icon','visual','info','stereo','status','led'].includes(el.tagName)){
 if(model.items[el.tagName])drawDynamic(el.tagName,model.items[el.tagName])
 continue
}
if((i===2||i===3)&&el.tagName===windows[i]){drawRows(c,i);continue}
let a=assets[el.getAttribute('image')||el.getAttribute('thumb_image')];if(!a||!el.hasAttribute('position')||el.tagName==='led')continue
let [x,y,r,b]=el.getAttribute('position').split(',').map(Number),sw=el.tagName==='toolbar'?a.width:a.width/4
if(['progress','volume'].includes(el.tagName))x+=Math.round((r-x-sw)*(el.tagName==='progress'?.32:.62));if(['eqfactor','preamp'].includes(el.tagName))y+=Math.round((b-y-a.height)/2)
for(let j=0;j<(el.tagName==='eqfactor'?10:1);j++)c.drawImage(a,0,0,sw,a.height,x+j*18,y,sw,a.height)
}
}
function drawDynamic(k,[x,y,r,b]){
c.save();c.globalAlpha=look(k).alpha/100;c.beginPath();c.rect(x,y,r,b);c.clip()
if(k==='icon'){c.fillStyle=t;c.fillRect(x,y,r,b);c.fillStyle='white';c.font=Math.min(r,b)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('♫',x+r/2,y+b/2)}
if(k==='visual'){let N=Math.max(4,Math.floor(r/4));for(let j=0;j<N;j++){let n=Math.round((.45+.23*Math.sin(j*5)+.15*Math.cos(j))*b);box(x+j*4,y+b-n,3,n,'white')}}
let str={status:'播放',stereo:'立体声',info:'01   Summer Rain',led:'02:17'}[k]
if(str)format(c,k,str,x,y,r,b)
c.restore()
}
foreground();clipSkin(c,i);if(!i){v.final=canvas(w,h);v.final.getContext('2d').drawImage(v,0,0);if(v.backdrop){v.backdrop();foreground();clipSkin(c,i)}}
}exportLayout(doc);refresh();updateDesktop()}
