/*LOCAL_FONTS*/
// Local font families come from Windows at launch, or the browser on request.
function addFonts(names){
 for(let id of ['family','headerFont','font2','font3','artFont','titleFont2','titleFont3','toolFont']){
  let el=$(id),seen=new Set([...el.options].map(o=>o.value))
  for(let name of [...new Set(names)].sort((a,b)=>a.localeCompare(b,'zh-CN'))){
   if(!name||seen.has(name)||name.startsWith('@'))continue
   el.add(new Option(name,name))
  }
 }
}
function xmlFont(id){
 return val(id).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
}
const uploads={},shapeKeys=[...keys,'minimize','minimode','exit']
function buttonSource(k){
 if(uploads[k])return 'upload_'+k+'.bmp'
 if(!keys.includes(k)||val('preset')==='stock'&&!optionalControls[k])return original.querySelector('player_window '+k).getAttribute('image')
 return k+'.bmp'
}
function buttonImage(source,w,h,strip,stretch=false){
 let v=canvas(w*4,h),c=v.getContext('2d'),sw=source.width/(strip?4:1)
 let s=Math.min(w/sw,h/source.height),W=stretch?w:sw*s,H=stretch?h:source.height*s
 for(let j=0;j<4;j++){
  c.save();c.beginPath();c.rect(j*w,0,w,h);c.clip()
  if(!strip)c.filter=['none','brightness(120%)','brightness(80%)','grayscale(100%)'][j]
  c.drawImage(source,strip?j*sw:0,0,sw,source.height,j*w+(w-W)/2,(h-H)/2,W,H)
  c.restore()
 }
 let im=c.getImageData(0,0,v.width,h),p=im.data
 for(let j=0;j<p.length;j+=4)p[j+3]=p[j+3]<120||p[j]===255&&!p[j+1]&&p[j+2]===255?0:255
 c.putImageData(im,0,0)
 return v
}
function uploadStatus(){
 let k=val('shapeKey')
 $('shapeStatus').textContent=uploads[k]?.name||'使用当前预设'
 $('forgetShape').disabled=!uploads[k]
 let v=$('shapePreview'),c=v.getContext('2d'),src=assets[buttonSource(k)]
 c.clearRect(0,0,v.width,v.height)
 if(src){
  let w=src.width/4,h=src.height,s=60/Math.max(w,h)
  for(let j=0;j<4;j++)c.drawImage(src,j*w,0,w,h,80*j+40-w*s/2,40-h*s/2,w*s,h*s)
 }
}
function initDesign(){
 addFonts(window.localFamilies||[])
 $('scanFonts').onclick=async()=>{
  try{
   if(!window.queryLocalFonts)throw Error()
   addFonts((await window.queryLocalFonts()).map(f=>f.family))
   $('fontMsg').textContent='已更新字体列表'
  }catch{$('fontMsg').textContent='浏览器未开放字体列表，请使用桌面版或手动输入字体名。'}
 }
 $('addFont').onclick=()=>{
  let name=$('fontName').value.trim()
  if(name){addFonts([name]);$('fontMsg').textContent='已添加 '+name+'，请在字体列表中选择。'}
 }
 for(let k of shapeKeys)$('shapeKey').add(new Option(k==='play'?'播放':k==='pause'?'暂停':titles[k],k))
 $('shapeOpen').onclick=()=>{$('shapeKey').value=val('target')==='all'?'play':val('target');uploadStatus();$('shapes').showModal()}
 $('shapeKey').onchange=uploadStatus
 $('forgetShape').onclick=()=>{delete uploads[val('shapeKey')];render();uploadStatus()}
 $('shapeFile').onchange=async e=>{
  let f=e.target.files[0],k=val('shapeKey'),strip=$('four').checked
  e.target.value=''
  if(!f)return
  try{
   let img=await importPicture(f);if(!img)return
   if(strip&&img.width%4){img.close();throw Error()}
   let [,,w,h]=base[k==='pause'?'play':k]||optionalControls[k]
   uploads[k]={name:f.name,bitmap:buttonImage(img,w,h,strip)}
   img.close();render();uploadStatus()
  }catch{$('shapeStatus').textContent='无法读取图片，四帧图宽度需为 4 的倍数。'}
 }
 initLayers()
}