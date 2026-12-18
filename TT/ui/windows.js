// Coordinates in the editor include the reserved banner. XML uses right/bottom edges.
const editableWindow=i=>i>=2&&i<=4
const windowSize=i=>{
 let p=pane(i)
 return [p.width??(i===4?117:275),(p.height??(i===4?24:116))+offset(i)]
}
function windowRects(i){
 let p=pane(i),dy=offset(i)
 if(!p.rects){
  p.rects={};p.dy=0
  for(let el of original.querySelector(windows[i]+'_window').children){
   if(!el.hasAttribute('position')||['icon','pause'].includes(el.tagName))continue
   let [x,y,r,b]=el.getAttribute('position').split(',').map(Number)
   p.rects[el.tagName]={key:el.tagName,x,y,w:r-x,h:b-y}
  }
  if(i!==4)p.rects.heading={key:'heading',x:7,y:0,w:210,h:13}
 }
 if(dy!==p.dy){
  for(let k of ['playlist','toolbar','lyric']){
   let a=p.rects[k]
   if(a&&i!==4)a.y+=dy-p.dy
  }
  p.dy=dy
 }
 return p.rects
}
function windowGeometry(doc){
 for(let i of [2,3,4]){
  let win=doc.querySelector(windows[i]+'_window'),[w,h]=windowSize(i),rects=windowRects(i)
  for(let el of win.children){
   let a=rects[nodeKey(el)]
   if(!a)continue
   fitRect(a,w,h)
   el.setAttribute('position',[a.x,a.y,a.x+a.w,a.y+a.h].join(','))
  }
  if(i===4){
   // Keep the template's hidden icon outside enlarged mini windows.
   win.querySelector('icon').setAttribute('position',[w+1,1,w+25,22].join(','))
  }else{
   let a=rects[windows[i]],y=a.y+Math.floor(a.h/3)
   win.setAttribute('resize_rect',[a.x,y,a.x+a.w,Math.min(y+2,a.y+a.h)].join(','))
  }
 }
}
function fitRect(a,w,h){
 a.w=clamp(a.w,2,w);a.h=clamp(a.h,2,h)
 a.x=clamp(a.x,0,w-a.w);a.y=clamp(a.y,0,h-a.h)
}
function activeRect(p){return layerArt(p)||p.rects?.[p.key]}
function rememberWindow(i){
 let p=pane(i)
 p.history??=[]
 p.history.push({width:p.width,height:p.height,dy:p.dy,rects:structuredClone(p.rects),art:p.art.map(a=>({...a})),key:p.key,order:[...p.order],sorted:p.sorted})
 if(p.history.length>40)p.history.shift()
}
function resizeWindow(i,reset=false){
 let p=pane(i),[ow,oh]=windowSize(i),dy=offset(i)
 rememberWindow(i)
 delete $('paneTools').dataset.size
 if(reset){
  delete p.width;delete p.height;delete p.rects
  windowRects(i)
 }else{
  let w=clamp(+val('paneW'),i===4?64:120,960),h=clamp(+val('paneH'),(i===4?16:64)+dy,640)
  p.width=w;p.height=h-dy
  for(let a of [...Object.values(p.rects),...p.art]){
   if($('scalePane').checked){
    a.x=Math.round(a.x*w/ow);a.w=Math.round(a.w*w/ow)
    a.y=Math.round(a.y*h/oh);a.h=Math.round(a.h*h/oh)
   }else if(!p.art.includes(a)){
    if(['close','ontop'].includes(a.key))a.x+=w-ow
    if(['toolbar','playlist','heading'].includes(a.key)||i===3&&a.key==='lyric')a.w+=w-ow
    if(i!==4&&a.key===windows[i])a.h+=h-oh
   }
   fitRect(a,w,h)
  }
 }
 render()
}
function typeFields(i,k){
 if(i!==2&&i!==3)return null
 if(k==='heading')return ['titleFont'+i,'titleSize'+i,'titleInk'+i,'窗口标题']
 if(k==='toolbar')return ['toolFont','toolSize','toolInk','工具栏文字']
 if(k===windows[i])return ['font'+i,'size'+i,'fg'+i,'正文']
 return null
}
function syncType(i,k){
 let fields=typeFields(i,k)
 $('nativeType').hidden=!fields
 if(!fields)return
 let [font,size,ink,label]=fields
 $('nativeLabel').textContent=label
 if($('nativeFont').dataset.source!==font||$('nativeFont').options.length!==$(font).options.length){
  $('nativeFont').replaceChildren(...Array.from($(font).options,o=>new Option(o.text,o.value)))
  $('nativeFont').dataset.source=font
 }
 $('nativeSize').min=$(size).min;$('nativeSize').max=$(size).max
 for(let [id,target] of [['nativeFont',font],['nativeSize',size],['nativeInk',ink]])if(document.activeElement!==$(id))$(id).value=val(target)
}
function initWindowTools(){
 ;['nativeFont','nativeSize','nativeInk'].forEach((id,j)=>$(id).oninput=()=>{
  let target=typeFields(page,pane(page).key)[j]
  $(target).value=val(id)
  if(target==='toolInk')$(target).dataset.custom='1'
  if(target==='toolFont'||target==='toolSize')$('toolTypeset').checked=true
  render()
 })
 $('paneApply').onclick=()=>resizeWindow(page)
 $('paneReset').onclick=()=>resizeWindow(page,true)
 $('paneUndo').onclick=()=>{
  let p=pane(page),state=p.history?.pop()
  if(state){Object.assign(p,state);render()}
 }
 $('paneRestore').onclick=()=>{
  let p=pane(page),k=p.key
  if(!p.rects?.[k])return
  rememberWindow(page)
  let current=p.rects;delete p.rects
  current[k]=windowRects(page)[k];p.rects=current
  fitArt(current[k],page);render()
 }
 document.addEventListener('keydown',e=>{
  if(!editableWindow(page)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||document.querySelector('dialog[open]'))return
  if(e.ctrlKey&&e.key==='z'){e.preventDefault();$('paneUndo').click();return}
  let a=activeRect(pane(page))
  if(!a||!e.key.startsWith('Arrow'))return
  e.preventDefault();if(!e.repeat)rememberWindow(page)
  a[['ArrowUp','ArrowDown'].includes(e.key)?'y':'x']+=(e.shiftKey?5:1)*(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)
  fitArt(a,page);render()
 })
 for(let i of [2,3]){
  let section=$('window'+i)
  section.insertAdjacentHTML('beforeend','<details><summary>窗口标题</summary><input id=title'+i+' value="'+(i===2?'PLAYLIST':'LYRICS')+'"><select id=titleFont'+i+'><option>Arial</option></select><label class=row>字号 <input type=number min=5 max=96 value=9 id=titleSize'+i+'><input type=color value=#ffffff id=titleInk'+i+'></label></details>')
  for(let id of ['title','titleFont','titleInk','titleSize'])$(id+i).oninput=render
 }
 for(let id of ['toolFont','toolSize','toolTypeset'])$(id).oninput=()=>{
  if(id!=='toolTypeset')$('toolTypeset').checked=true
  render()
 }
}
function syncWindowTools(i){
 $('paneTools').hidden=!editableWindow(i)
 if(!editableWindow(i))return
 let p=pane(i),[w,h]=windowSize(i)
 $('paneUndo').disabled=!p.history?.length
 let signature=[i,w,h].join(':')
 if($('paneTools').dataset.size!==signature){
  $('paneTools').dataset.size=signature
  $('paneW').value=w;$('paneH').value=h
 }
 $('large').style.maxWidth=Math.min(900,w*(i===4?4:3),Math.round(520*w/h))+'px'
}
function drawWindowBase(c,i,w,h,dy){
 let r=windowRects(i),body=r[windows[i]],title=r.heading
 c.save()
 c.fillStyle='#0005';c.fillRect(0,0,w,13)
 c.fillStyle=val('bg'+i);c.fillRect(body.x,body.y,body.w,body.h)
 let img=extras[i]
 if(img){
  let {x,y,w:pw,h:ph}=val('kind'+i)==='banner'?{x:7,y:13,w:w-14,h:dy}:body
  let s=Math.max(pw/img.width,ph/img.height)*Number(val('zoom'+i))/100
  c.save();c.beginPath();c.rect(x,y,pw,ph);c.clip();paintPhoto(c,i,x,y,pw,ph)
  c.drawImage(img,x+(pw-img.width*s)*val('fx'+i)/100,y+(ph-img.height*s)*val('fy'+i)/100,img.width*s,img.height*s)
  c.restore()
 }
 skinArt(c,i)
 c.beginPath();c.rect(title.x,title.y,title.w,title.h);c.clip()
 c.globalAlpha=(pane(i).alpha.heading??100)/100
 c.font=clamp(+val('titleSize'+i),5,96)+'px "'+val('titleFont'+i)+'"'
 c.fillStyle=val('titleInk'+i);c.textBaseline='middle'
 c.fillText(val('title'+i),title.x,title.y+title.h/2)
 c.restore()
}
function drawRows(c,i){
 let {x,y,w,h}=windowRects(i)[windows[i]],size=clamp(+val('size'+i),6,72),step=Math.max(19,size+6)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.globalAlpha=(pane(i).alpha[windows[i]]??100)/100
 c.font=size+'px "'+val('font'+i)+'"';c.textBaseline='middle'
 if(i===2){
  let songs=['Morning Light','Summer Rain','Blue Hour','Afterglow']
  for(let j=0;j*step<h;j++){
   if(j===1){c.fillStyle=val('sel2');c.fillRect(x,y+j*step,w,step)}
   c.fillStyle=val(j===1?'hi2':'fg2')
   c.fillText(String(j+1).padStart(2,'0')+'   '+songs[j%4],x+7,y+(j+.5)*step)
  }
 }else{
  c.textAlign='center'
  ;['当晚风轻轻吹过','听见远方的回声','夜色落在窗边'].forEach((s,j)=>{
   c.fillStyle=val(j===1?'hi3':'fg3');c.fillText(s,x+w/2,y+h/2+(j-1)*step)
  })
 }
 c.restore()
}