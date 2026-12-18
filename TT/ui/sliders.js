const sliderLabels={progress:'播放进度',volume:'音量',preamp:'前置放大',eqfactor:'均衡器频段'}
let rails={},railDraft,railKey
const defaultRail=()=>({style:'stock',track:'#215a62',knob:'#fbf8ec',thickness:38,size:100,length:100,manual:false,stretch:false})
function railPath(c,x,y,w,h,r,color){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function railTrack(c,k,x,y,w,h,o=rails[k]||defaultRail()){
 let vertical=k==='eqfactor'||k==='preamp'
 let length=railSpan(vertical?h:w,o)
 if(vertical){y+=Math.floor((h-length)/2);h=length}
 else{x+=Math.floor((w-length)/2);w=length}
 if(o.railPic){
  let thick=Math.max(1,Math.round((vertical?w:h)*o.thickness/100))
  if(vertical)c.drawImage(o.railPic,x+Math.floor((w-thick)/2),y,thick,h)
  else c.drawImage(o.railPic,x,y+Math.floor((h-thick)/2),w,thick)
  return
 }
 c.save();c.translate(x,y)
 if(vertical){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
 let t=Math.max(1,Math.round(h*o.thickness/100)),top=Math.floor((h-t)/2)
 if(o.style==='stock'){
  let color=vertical?($('eqAuto').checked?val('tint'):val('eqColor')):k==='progress'?'#ffffffaa':val('tint')
  c.fillStyle=color;c.fillRect(0,Math.floor(h/2)-1,w,vertical?3:2)
 }else if(o.style==='steps'){
  let count=Math.max(1,Math.round(w/(t+2)))
  for(let j=0;j<count;j++)railPath(c,j*w/count,top,Math.max(1,w/count-1),t,1,o.track)
 }else{
  let fill=o.track
  if(o.style==='steel'){
   fill=c.createLinearGradient(0,top,0,top+t)
   fill.addColorStop(0,'#334453');fill.addColorStop(.55,o.track);fill.addColorStop(1,'#d7e3ea')
  }
  railPath(c,0,top,w,t,t/2,fill)
  if(o.style==='glow'){
   c.shadowBlur=t;c.shadowColor=o.track
   railPath(c,0,top,w,t,t/2,fill)
   railPath(c,1,top+Math.floor(t/2),Math.max(1,w-2),1,0,'#ffffff88')
  }
 }
 c.restore()
}
function knobStrip(o,w,h){
 if(o.knobPic)return buttonImage(o.knobPic,w,h,false,o.stretch)
 let v=canvas(w*4,h),c=v.getContext('2d')
 for(let f=0;f<4;f++){
  c.save();c.translate(f*w,0)
  let color=f===3?'#a0a9af':f===2?o.track:f===1?'#ffffff':o.knob
  let radius=o.style==='steps'?1:o.style==='steel'?2:Math.min(w,h)/2
  railPath(c,0,0,w,h,radius,f===2?o.knob:o.track)
  if(w>2&&h>2){
   if(o.style==='steel'&&f<3){
    let g=c.createLinearGradient(0,1,0,h-1)
    g.addColorStop(0,'#ffffff');g.addColorStop(.5,color);g.addColorStop(1,'#89949d');color=g
   }
   railPath(c,1,1,w-2,h-2,Math.max(0,radius-1),color)
   if(o.style==='glow'||o.style==='steel')railPath(c,Math.floor(w/2),1,1,h-2,0,o.track)
  }
  c.restore()
 }
 let im=c.getImageData(0,0,v.width,h)
 for(let j=3;j<im.data.length;j+=4)im.data[j]=im.data[j]<110?0:255
 c.putImageData(im,0,0)
 return v
}
function railSpan(full,o){
 return clamp(full*(o.length??100)/100,Math.min(full,2),full)
}
function railDimensions(k,o){
 const vertical=k==='eqfactor'||k==='preamp'
 let [x,y,w,h]=vertical?[k==='preamp'?25:82,38,6,62]:model.items[k]||base[k]
 const length=railSpan(vertical?h:w,o),side=Math.round((vertical?w:h)*o.size/100)
 let tw=vertical?w:side,th=vertical?side:h
 if(o.style==='stock'&&!o.knobPic){
  let a=stock[original.querySelector(k).getAttribute('thumb_image')]
  if(vertical){tw=a.width/4;th=a.height}
  else tw=Math.round(h*a.width/4/a.height)
 }
 let [left,top,W,H]=vertical?[0,0,275,116]:model.box
 if(o.manual){tw=o.tw;th=o.th}
 tw=clamp(tw,1,vertical?(k==='eqfactor'?17:40):Math.max(1,length-1))
 th=clamp(th,1,vertical?Math.max(1,length-1):Math.min(128,H))
 let bx=vertical?Math.round(x+(w-tw)/2):x+Math.floor((w-length)/2)
 let by=vertical?y+Math.floor((h-length)/2):clamp(y+(h-th)/2,top,top+H-th)
 return {x,y,w,h,tw,th,vertical,length,rect:[bx,by,bx+(vertical?tw:length),by+(vertical?length:th)]}
}
function makeSliderStrip(k,o,tw,th){
 if(o.style!=='stock'||o.knobPic)return knobStrip(o,tw,th)
 let a=stock[original.querySelector(k).getAttribute('thumb_image')]
 return buttonImage(a,tw,th,true,true)
}
function railThumb(el,k){
 let o=rails[k]
 if(!o)return false
 let {tw,th,rect}=railDimensions(k,o)
 el.setAttribute('position',rect.join(','))
 if(k==='eqfactor')el.parentNode.setAttribute('eq_interval',18-tw)
 let v=makeSliderStrip(k,o,tw,th)
 let name='rail_'+k+'.bmp'
 assets[name]=v;files[name]=bmp(v.getContext('2d'),v.width,v.height,true)
 el.setAttribute('thumb_image',name)
 return true
}
function previewRail(){
 let o=railDraft,k=railKey,c=$('railSample').getContext('2d')
 let {w,h,tw,th,vertical,length}=railDimensions(k,o)
 c.clearRect(0,0,360,112)
 let s=Math.min(336/Math.max(w,tw),94/Math.max(h,th))
 c.save();c.translate(180,56);c.scale(s,s);c.imageSmoothingEnabled=false
 railTrack(c,k,-w/2,-h/2,w,h,o)
 let img=makeSliderStrip(k,o,tw,th)
 c.drawImage(img,0,0,tw,th,-tw/2,-th/2,tw,th)
 c.restore()
 $('lengthOut').textContent=o.length+'% · '+length+' px'
 $('thumbFields').hidden=!o.manual;$('knobSize').disabled=o.manual
 $('railReport').textContent=(o.railPic?'图片轨道':'预设轨道')+' · '+(o.knobPic?'图片滑块':'预设滑块')+' '+tw+' × '+th+' px'+(o.manual&&(tw!==o.tw||th!==o.th)?'（已按可用范围限制）':'')
 for(let part of ['railPic','knobPic'])$(part+'Crop').disabled=$(part+'Reset').disabled=!o[part]
 if(!o.manual){$('thumbW').value=tw;$('thumbH').value=th}
}
const railFields={length:'railLength',style:'railStyle',track:'railColor',knob:'knobColor',size:'knobSize',thickness:'railThickness'}
function openRail(k){
 railKey=k;railDraft={...(rails[k]||defaultRail())}
 $('railTitle').textContent=sliderLabels[k]+' · 滑杆设计'
 for(let [field,id] of Object.entries(railFields))$(id).value=railDraft[field]
 let dims=railDimensions(k,railDraft)
 $('manualThumb').checked=railDraft.manual;$('thumbStretch').checked=railDraft.stretch
 $('thumbW').value=railDraft.tw??dims.tw;$('thumbH').value=railDraft.th??dims.th
 $('railPair').checked=false
 $('railPairText').textContent=['progress','volume'].includes(k)?'同步到进度和音量':'同步到全部均衡滑杆'
 previewRail();$('railDialog').showModal()
}
function initRails(){
 initRailPainter();initRailCrop()
 for(let id of ['manualThumb','thumbStretch','thumbW','thumbH'])$(id).oninput=()=>{
  railDraft.manual=$('manualThumb').checked;railDraft.stretch=$('thumbStretch').checked
  railDraft.tw=clamp(+val('thumbW'),1,128);railDraft.th=clamp(+val('thumbH'),1,128)
  previewRail()
 }
 for(let [k,label] of Object.entries(sliderLabels)){
  let b=document.createElement('button');b.textContent=label;b.onclick=()=>openRail(k)
  $(['progress','volume'].includes(k)?'mainRails':'eqRails').append(b)
 }
 for(let [field,id] of Object.entries(railFields))$(id).oninput=()=>{
  railDraft[field]=$(id).type==='range'?+val(id):val(id)
  if(!['style','length'].includes(field)&&railDraft.style==='stock'&&!(field==='thickness'&&railDraft.railPic))$('railStyle').value=railDraft.style='round'
  previewRail()
 }
 for(let field of ['railPic','knobPic']){
  $(field).onchange=async e=>{
   let f=e.target.files[0],draft=railDraft;e.target.value=''
   if(!f)return
   try{
    let image=await importPicture(f);if(!image||draft!==railDraft)return
    setRailPicture(draft,field,image)
    if(field==='railPic'){draft.thickness=100;$('railThickness').value=100}
    previewRail()
   }
   catch{$('railReport').textContent='图片读取失败，请重新选择。'}
  }
  $(field+'Reset').onclick=()=>{delete railDraft[field];delete railDraft[field+'Original'];delete railDraft[field+'Box'];previewRail()}
 }
 $('railApply').onclick=()=>{
  let pair=['progress','volume'].includes(railKey)?['progress','volume']:['preamp','eqfactor']
  for(let k of $('railPair').checked?pair:[railKey])rails[k]={...railDraft}
  $('railDialog').close();render()
 }
 $('railReset').onclick=()=>{delete rails[railKey];$('railDialog').close();render()}
}
function initRailPainter(){
 let board=$('paintBoard'),c=board.getContext('2d',{willReadFrequently:true})
 let drafts={},history=[],last=null
 function snapshot(){
  let v=canvas(board.width,board.height)
  v.getContext('2d').drawImage(board,0,0)
  return v
 }
 function save(){
  history.push(snapshot());if(history.length>24)history.shift()
  $('paintUndo').disabled=false
 }
 function change(){
  if(board.dataset.part)drafts[board.dataset.part]=snapshot()
  let part=val('paintPart')
  board.dataset.part=part;board.width=part==='railPic'?480:144;board.height=part==='railPic'?64:144
  if(drafts[part])c.drawImage(drafts[part],0,0)
  history=[];$('paintUndo').disabled=true;last=null
 }
 $('paintRail').onclick=()=>{
  drafts={};delete board.dataset.part;change();$('drawDialog').showModal()
 }
 $('paintPart').onchange=change
 $('paintUndo').onclick=()=>{
  if(!history.length)return
  c.clearRect(0,0,board.width,board.height);c.drawImage(history.pop(),0,0)
  $('paintUndo').disabled=!history.length
 }
 $('paintClear').onclick=()=>{save();c.clearRect(0,0,board.width,board.height)}
 function stroke(e){
  let rect=board.getBoundingClientRect(),x=(e.clientX-rect.left)*board.width/rect.width,y=(e.clientY-rect.top)*board.height/rect.height
  c.save();c.globalCompositeOperation=$('eraser').checked?'destination-out':'source-over'
  c.fillStyle=c.strokeStyle=val('brushColor');c.lineWidth=+val('brushWidth');c.lineCap='round'
  c.beginPath()
  if(last){c.moveTo(...last);c.lineTo(x,y);c.stroke()}
  else{c.arc(x,y,c.lineWidth/2,0,2*Math.PI);c.fill()}
  c.restore();last=[x,y]
 }
 board.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();board.setPointerCapture(e.pointerId);last=null;save();stroke(e)}
 board.onpointermove=e=>{if(last)stroke(e)}
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=()=>last=null
 $('paintUse').onclick=()=>{
  drafts[val('paintPart')]=snapshot()
  for(let [part,v] of Object.entries(drafts)){
   if(!v.getContext('2d').getImageData(0,0,v.width,v.height).data.some((x,j)=>j%4===3&&x))continue
   if(part==='railPic'&&['preamp','eqfactor'].includes(railKey)){
    let rotated=canvas(v.height,v.width),ctx=rotated.getContext('2d')
    ctx.translate(v.height,0);ctx.rotate(Math.PI/2);ctx.drawImage(v,0,0);v=rotated
   }
   setRailPicture(railDraft,part,v)
   if(part==='railPic'){railDraft.thickness=100;$('railThickness').value=100}
  }
  $('drawDialog').close();previewRail()
 }
}
