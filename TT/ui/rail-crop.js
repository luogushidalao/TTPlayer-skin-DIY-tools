// Retain originals separately from the cropped canvases, including painted artwork.
function setRailPicture(draft,part,image){
 draft[part]=image
 draft[part+'Original']=image
 delete draft[part+'Box']
}
function applyRailCrop(draft,part,box){
 let source=draft[part+'Original']||draft[part]
 if(!source)return
 draft[part+'Original']=source
 let {x,y,w,h}=box
 let v=canvas(w,h)
 v.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h)
 draft[part]=v;draft[part+'Box']={...box}
}
function initRailCrop(){
 let dlg=$('trimDialog'),v=$('trimCanvas'),part,source,box,drag
 let fields={x:'trimX',y:'trimY',w:'trimW',h:'trimH'}
 function full(){return {x:0,y:0,w:source.width,h:source.height}}
 function redraw(){
  let W=source.width,H=source.height
  box.x=clamp(box.x,0,W-1);box.y=clamp(box.y,0,H-1)
  box.w=clamp(box.w,1,W-box.x);box.h=clamp(box.h,1,H-box.y)
  for(let [key,id] of Object.entries(fields))$(id).value=box[key]
  let c=v.getContext('2d'),sx=v.width/W,sy=v.height/H
  let x=box.x*sx,y=box.y*sy,w=box.w*sx,h=box.h*sy
  c.clearRect(0,0,v.width,v.height);c.drawImage(source,0,0,v.width,v.height)
  c.fillStyle='#071f2db0'
  c.beginPath();c.rect(0,0,v.width,v.height);c.rect(x,y,w,h);c.fill('evenodd')
  c.strokeStyle='#ffffff';c.lineWidth=3;c.strokeRect(x,y,w,h)
  c.strokeStyle='#0a9674';c.lineWidth=1;c.strokeRect(x,y,w,h)
  c.fillStyle='#ff9c3d';c.fillRect(x+w-7,y+h-7,8,8)
 }
 for(let [key,id] of Object.entries(fields))$(id).onchange=()=>{box[key]=+val(id);redraw()}
 for(let name of ['railPic','knobPic'])$(name+'Crop').onclick=()=>{
  part=name;source=railDraft[name+'Original']||railDraft[name]
  if(!source)return
  let s=Math.min(680/source.width,350/source.height)
  v.width=Math.max(1,Math.round(source.width*s));v.height=Math.max(1,Math.round(source.height*s))
  v.style.width=v.width+'px';v.style.height='auto'
  box={...(railDraft[name+'Box']||full())}
  $('trimTitle').textContent=(name==='railPic'?'轨道':'滑块')+'裁剪 · '+source.width+' × '+source.height
  $('trimMove').checked=false;redraw();dlg.showModal()
 }
 function point(e){
  let r=v.getBoundingClientRect()
  return [clamp((e.clientX-r.left)*source.width/r.width,0,source.width),clamp((e.clientY-r.top)*source.height/r.height,0,source.height)]
 }
 v.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();v.setPointerCapture(e.pointerId)
  let [x,y]=point(e),r=v.getBoundingClientRect()
  let size=Math.abs(x-box.x-box.w)*r.width/source.width<=10&&Math.abs(y-box.y-box.h)*r.height/source.height<=10
  drag={x,y,base:{...box},size,move:$('trimMove').checked}
 }
 v.onpointermove=e=>{
  if(!drag)return
  let [x,y]=point(e),a=drag.base
  if(drag.size)box={...a,w:x-a.x,h:y-a.y}
  else if(drag.move)box={...a,x:clamp(a.x+x-drag.x,0,source.width-a.w),y:clamp(a.y+y-drag.y,0,source.height-a.h)}
  else box={x:Math.min(x,drag.x),y:Math.min(y,drag.y),w:Math.abs(x-drag.x),h:Math.abs(y-drag.y)}
  redraw()
 }
 v.onpointerup=v.onlostpointercapture=v.onpointercancel=()=>drag=null
 $('trimFull').onclick=()=>{box=full();redraw()}
 $('trimUse').onclick=()=>{applyRailCrop(railDraft,part,box);dlg.close();previewRail()}
 dlg.onclose=()=>{drag=null;source=null}
}