// Process source pixels once per edit. The saved silhouette remains independent of canvas size.
let cutouts={},cutSource=null,cutResult=null,cutIndex=0
function extractSubject(source,mode,tolerance,edges,key,threshold){
 const scale=Math.min(1,2048/Math.max(source.width,source.height))
 const w=Math.max(1,Math.round(source.width*scale)),h=Math.max(1,Math.round(source.height*scale))
 const work=canvas(w,h),c=work.getContext('2d')
 c.drawImage(source,0,0,w,h)
 const im=c.getImageData(0,0,w,h),p=im.data,n=w*h
 let target=key.slice(1).match(/../g).map(s=>parseInt(s,16))
 if(mode==='auto'){
  let corners=[0,w-1,n-w,n-1].map(j=>p.slice(j*4,j*4+4))
  if(corners.some(a=>a[3]<threshold))mode='alpha'
  else{
   target=[0,1,2].map(k=>corners.map(a=>a[k]).sort((a,b)=>a-b)[1])
   mode=target[1]-Math.max(target[0],target[2])>60?'green':'key'
  }
 }
 if(mode==='white')target=[255,255,255]
 const mask=new Uint8Array(n)
 for(let j=0;j<n;j++){
  let t=j*4,r=p[t],g=p[t+1],b=p[t+2]
  let match=mode==='green'?g>60&&g-Math.max(r,b)>Math.max(8,90-tolerance):
   mode!=='alpha'&&Math.max(Math.abs(r-target[0]),Math.abs(g-target[1]),Math.abs(b-target[2]))<=tolerance
  if(p[t+3]<threshold||match)mask[j]=1
 }
 if(edges&&mode!=='alpha'){
  // Only flood through pixels that match the background, preserving enclosed details.
  let queue=new Uint32Array(n),tail=0
  function visit(j){if(mask[j]===1){mask[j]=2;queue[tail++]=j}}
  for(let x=0;x<w;x++){visit(x);visit(n-w+x)}
  for(let y=0;y<n;y+=w){visit(y);visit(y+w-1)}
  for(let head=0;head<tail;head++){
   let j=queue[head]
   if(j%w)visit(j-1)
   if(j%w!==w-1)visit(j+1)
   if(j>=w)visit(j-w)
   if(j<n-w)visit(j+w)
  }
 }else edges=false
 let l=w,t=h,r=-1,b=-1
 for(let j=0;j<n;j++){
  let a=j*4+3
  if(p[a]<threshold||mask[j]===(edges?2:1)){p[a]=0;continue}
  p[a]=255
  let x=j%w,y=Math.floor(j/w)
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<l)return null
 c.putImageData(im,0,0)
 let out=canvas(r-l+1,b-t+1)
 out.getContext('2d').drawImage(work,-l,-t)
 return out
}
function cutOptions(){
 return {mode:val('cutMode'),tol:+val('cutTol'),edge:$('cutEdge').checked,key:val('cutKey'),threshold:+val('cutAlpha'),stretch:$('cutStretch').checked,art:$('cutArt').checked}
}
function previewCut(){
 let o=cutOptions(),v=$('cutPreview'),c=v.getContext('2d')
 $('cutTolOut').textContent=o.tol;$('cutAlphaOut').textContent=o.threshold
 $('cutKeyRow').hidden=o.mode!=='key';$('cutColorOptions').hidden=o.mode==='alpha'
 c.clearRect(0,0,v.width,v.height)
 cutResult=cutSource&&extractSubject(cutSource,o.mode,o.tol,o.edge,o.key,o.threshold)
 $('cutApply').disabled=!cutResult
 $('cutInfo').textContent=!cutSource?'选择一张图片后自动提取主体。':!cutResult?'没有检测到主体，请更换底色模式或降低容差。':cutResult.width+' × '+cutResult.height+' px · 已裁去外围空白'
 if(cutResult){
  let s=Math.min(v.width/cutResult.width,v.height/cutResult.height)
  c.drawImage(cutResult,(v.width-cutResult.width*s)/2,(v.height-cutResult.height*s)/2,cutResult.width*s,cutResult.height*s)
 }
}
function openCut(i){
 cutIndex=i
 let current=cutouts[i],o=current?.options
 cutSource=current?.source||(i===0?photo:extras[i])||null
 $('cutTitle').textContent=labels[i]+' · 窗口形状'
 $('cutMode').value=o?.mode||'auto';$('cutTol').value=o?.tol??32
 $('cutAlpha').value=o?.threshold??128;$('cutEdge').checked=o?.edge??true
 $('cutKey').value=o?.key||'#00ff00';$('cutStretch').checked=o?.stretch??false
 $('cutArt').checked=o?.art??true
 $('cutRestore').disabled=!current
 previewCut();$('cutDialog').showModal()
}
function initCut(){
 for(let i=0;i<5;i++){
  let el=document.createElement('button')
  el.id='cutBtn'+i;el.textContent='异形窗口 · 一键抠图';el.onclick=()=>openCut(i)
  $('window'+i).append(el)
 }
 let timer
 $('cutSettings').oninput=()=>{clearTimeout(timer);$('cutApply').disabled=true;timer=setTimeout(previewCut,100)}
 $('cutFile').onchange=async e=>{
  let file=e.target.files[0];e.target.value=''
  if(!file)return
  $('cutApply').disabled=true
  try{let img=await importPicture(file);if(img)cutSource=img;previewCut()}
  catch{$('cutInfo').textContent='图片无法读取，请换用 PNG、WebP 或 JPG。'}
 }
 $('cutApply').onclick=()=>{
  if(!cutResult)return
  // Keep a private copy in case the photo or banner is replaced later.
  let s=Math.min(1,2048/Math.max(cutSource.width,cutSource.height))
  let src=canvas(Math.max(1,Math.round(cutSource.width*s)),Math.max(1,Math.round(cutSource.height*s)))
  src.getContext('2d').drawImage(cutSource,0,0,src.width,src.height)
  cutouts[cutIndex]={source:src,image:cutResult,options:cutOptions()}
  $('cutDialog').close();render()
 }
 $('cutRestore').onclick=()=>{delete cutouts[cutIndex];$('cutDialog').close();render()}
 $('cutDialog').onclose=()=>{clearTimeout(timer);cutSource=cutResult=null}
}
function cutLayer(i){
 let item=cutouts[i]
 if(!item)return null
 let {width:w,height:h}=views[i],box=i?[0,0,w,h]:model.box
 let signature=[w,h,...box].join(',')
 if(signature===item.signature)return item.layer
 let v=canvas(w,h),c=v.getContext('2d'),img=item.image
 let [x,y,W,H]=box,s=Math.min(W/img.width,H/img.height)
 let dw=item.options.stretch?W:Math.max(1,Math.round(img.width*s)),dh=item.options.stretch?H:Math.max(1,Math.round(img.height*s))
 c.drawImage(img,Math.round(x+(W-dw)/2),Math.round(y+(H-dh)/2),dw,dh)
 let im=c.getImageData(0,0,w,h)
 for(let j=3;j<im.data.length;j+=4)im.data[j]=im.data[j]>=128?255:0
 c.putImageData(im,0,0)
 item.signature=signature;item.layer=v;item.pixels=im.data
 return v
}
function clipSkin(c,i){
 let layer=cutLayer(i)
 if(!layer)return
 c.save();c.globalCompositeOperation='destination-in';c.drawImage(layer,0,0);c.restore()
}
function skinArt(c,i){
 if(cutouts[i]?.options.art)c.drawImage(cutLayer(i),0,0)
}
function updateCutStatus(i,win){
 let enabled=!!cutouts[i]
 $('cutBtn'+i).textContent=enabled?'编辑异形轮廓 · 已应用':'异形窗口 · 一键抠图'
 views[i].classList.toggle('checker',enabled)
 if(!i)$('actual').classList.toggle('checker',enabled)
 let tip=$('cutTip'+i)
 tip.hidden=!enabled
 if(!enabled)return
 let layer=cutLayer(i),pixels=cutouts[i].pixels
 let outside=[]
 for(let el of win.children){
  if(!el.hasAttribute('position')||el.tagName==='pause')continue
  let [x,y,r,b]=el.getAttribute('position').split(',').map(Number)
  if(el.tagName==='icon'&&(!model.items.icon||i))continue
  if(!pixels[4*(Math.floor((y+b)/2)*layer.width+Math.floor((x+r)/2))+3])outside.push(titles[el.tagName]||nativeNames[el.tagName]||el.tagName)
 }
 tip.textContent=outside.length?'中心落在透明区，请检查 '+outside.join('、'):'棋盘格为透明区，请将按键保留在主体内。'
}