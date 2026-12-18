// Bitmap artwork and TTPlayer controls occupy separate drawing planes.
let panels={},moving=null
const pane=i=>panels[i]??={art:[],order:[],alpha:{},key:''}
const nodeKey=el=>el.tagName==='pause'?'play':el.tagName
const nativeNames={heading:'窗口标题',close:'关闭',ontop:'置顶',toolbar:'工具栏',enabled:'启用',profile:'预设',reset:'重置',preamp:'前置放大',eqfactor:'均衡滑块'}
const layerArt=p=>p.art.find(a=>a.key===p.key)
function resetLayers(){
 for(let p of Object.values(panels))for(let a of p.art)a.img?.close?.()
 panels={};moving=null
}
function reorder(list,key,delta){
 let j=list.indexOf(key),to=j+delta
 if(j<0||to<0||to>=list.length)return false
 ;[list[j],list[to]]=[list[to],list[j]]
 return true
}
function mainKeys(){return Object.keys(model.items).sort((a,b)=>rank(a)-rank(b))}
function mainMove(delta){
 let list=mainKeys().filter(k=>custom(k)===custom(selected))
 if(!reorder(list,selected,delta))return
 remember()
 list.forEach((k,j)=>(model.styles[k]??={}).order=j)
 render()
}
function arrange(win,i){
 let order=i?pane(i).order:mainKeys()
 let els=[...win.children]
 if(i&&!order.length)for(let e of els){
  if(e.hasAttribute('position')&&e.tagName!=='icon'&&!order.includes(nodeKey(e)))order.push(nodeKey(e))
 }
 if(i?!pane(i).sorted:!Object.values(model.styles).some(s=>s.order!=null))return
 for(let k of order)for(let e of els)if(nodeKey(e)===k)win.appendChild(e)
}
function drawArt(c,i){
 for(let a of pane(i).art){
  fitArt(a,i)
  let {x,y,w,h}=a
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha=a.alpha/100
  if(a.img){
   let s=Math.min(w/a.img.width,h/a.img.height),W=a.img.width*s,H=a.img.height*s
   c.drawImage(a.img,x+(w-W)/2,y+(h-H)/2,W,H)
  }else{
   c.fillStyle=a.color;c.font=a.size+'px "'+a.font+'"';c.textBaseline='middle'
   c.fillText(a.text,x,y+h/2)
  }
  c.restore()
 }
}
function fitArt(a,i){
 let {width:w,height:h}=views[i]
 if(pane(i).rects?.[a.key])return fitRect(a,w,h)
 a.w=clamp(a.w,1,w);a.h=clamp(a.h,1,h)
 a.x=clamp(a.x,0,w-a.w);a.y=clamp(a.y,0,h-a.h)
}
function createArt(i,img){
 if(editableWindow(i))rememberWindow(i)
 let p=pane(i),key='art'+(++serial)
 let a={key,img,text:'自定义文字',color:'#193b42',font:'Microsoft YaHei',size:13,alpha:100,x:8,y:i===4?1:14,w:img?64:110,h:img?48:20}
 p.art.push(a);p.key=key;render()
}
function updateLayers(){
 if(page<1||page>4)return
 syncWindowTools(page)
 let p=pane(page),list=$('artList'),available=p.order.slice()
 if(p.rects?.heading)available.push('heading')
 let names=[...available,...p.art.map(b=>b.key)]
 if(!names.includes(p.key))p.key=names[0]
 let a=activeRect(p),art=layerArt(p)
 syncType(page,p.key)
 $('railEqSelected').hidden=page!==1||!['preamp','eqfactor'].includes(p.key)
 list.replaceChildren(...available.reverse().map(k=>new Option('控件 · '+(nativeNames[k]||titles[k]||k),k)),
 ...p.art.slice().reverse().map(b=>new Option((b.img?'图片':b.text)+' · '+b.key.slice(3),b.key)))
 list.value=p.key
 $('artFields').hidden=!a;$('artText').hidden=!art||!!a.img
 $('artRemove').hidden=!art;$('paneRestore').hidden=!!art||!a
 let opacity=art?art.alpha:p.alpha[p.key]??(page===4?look(p.key).alpha:100)
 $('artAlpha').value=opacity;$('artPercent').textContent=opacity+'%'
 $('inheritAlpha').hidden=page!==4||art!=null||p.alpha[p.key]==null
 let keys=art?p.art.map(b=>b.key):p.order
 $('artLower').disabled=keys.indexOf(p.key)<=0
 $('artRaise').disabled=keys.indexOf(p.key)<0||keys.indexOf(p.key)>=keys.length-1
 let mark=$('artMark');mark.hidden=!a
 if(a){
  let {width:w,height:h}=views[page]
  Object.assign(mark.style,{left:100*a.x/w+'%',top:100*a.y/h+'%',width:100*a.w/w+'%',height:100*a.h/h+'%'})
  for(let [field,id] of Object.entries(artFields))if(field in a&&document.activeElement!==$(id))$(id).value=a[field]
 }
}
const artFields={x:'artX',y:'artY',w:'artW',h:'artH',text:'artCopy',font:'artFont',size:'artSize',color:'artColor'}
function initLayers(){
 $('mainLower').onclick=()=>mainMove(-1);$('mainRaise').onclick=()=>mainMove(1)
 $('artAdd').onclick=()=>createArt(page)
 $('artPick').onclick=()=>$('artFile').click()
 $('artFile').onchange=async e=>{
  let i=page,f=e.target.files[0];e.target.value=''
  if(f)try{let img=await importPicture(f);if(img)createArt(i,img)}catch{$('note').textContent='无法读取图片，请换用 PNG 或 JPG。'}
 }
 $('artList').onchange=()=>{pane(page).key=val('artList');updateLayers()}
 $('artRemove').onclick=()=>{
  let p=pane(page);if(editableWindow(page))rememberWindow(page);else layerArt(p)?.img?.close?.();p.art=p.art.filter(b=>b.key!==p.key);p.key='';render()
 }
 for(let [id,d] of [['artLower',-1],['artRaise',1]])$(id).onclick=()=>{
  let p=pane(page),a=layerArt(p)
  if(editableWindow(page))rememberWindow(page)
  if(!a)p.sorted=true
  reorder(a?p.art:p.order,a||p.key,d);render()
 }
 $('inheritAlpha').onclick=()=>{let p=pane(4);delete p.alpha[p.key];render()}
 $('artAlpha').oninput=()=>{
  let p=pane(page),a=layerArt(p)
  if(a)a.alpha=+val('artAlpha');else p.alpha[p.key]=+val('artAlpha')
  render()
 }
 for(let [field,id] of Object.entries(artFields)){
  let el=$(id)
  el[el.type==='number'?'onchange':'oninput']=()=>{
   let a=activeRect(pane(page));if(!a)return
   if(editableWindow(page)&&['x','y','w','h'].includes(field))rememberWindow(page)
   a[field]=el.type==='number'?+el.value:el.value
   if('size' in a)a.size=clamp(a.size,5,144);fitArt(a,page);el.value=a[field];render()
  }
 }
 let board=$('large')
 function point(e){
  let r=views[page].getBoundingClientRect()
  return [(e.clientX-r.left)*views[page].width/r.width,(e.clientY-r.top)*views[page].height/r.height]
 }
 board.onpointerdown=e=>{
  if(e.button!==0)return
  let [x,y]=point(e),p=pane(page),size=e.target.id==='artHandle'
  let hit=b=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h
  let rects=p.rects||{},current=activeRect(p)
  let a=size?current:hit(layerArt(p))?current:[...p.order].reverse().map(k=>rects[k]).find(b=>hit(b)&&b.key!==windows[page])||
   [...p.art].reverse().find(hit)||[rects.heading,rects[windows[page]]].find(hit)
  if(!a)return
  e.preventDefault();if(e.pointerId!=null)board.setPointerCapture(e.pointerId);p.key=a.key
  moving={a,x,y,size,start:{...a}};updateLayers()
 }
 board.onpointermove=e=>{
  if(!moving)return
  let [x,y]=point(e),{a,start,size}=moving,dx=x-moving.x,dy=y-moving.y
  if(!moving.changed&&editableWindow(page)){rememberWindow(page);moving.changed=true}
  if(size){a.w=Math.min(views[page].width-a.x,start.w+dx);a.h=Math.min(views[page].height-a.y,start.h+dy)}
  else{a.x=start.x+dx;a.y=start.y+dy}
  fitArt(a,page);render()
 }
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=()=>moving=null
}
// TTPlayer uses a binary color key. Blend fixed sprites against their skin pixels.
function prepareSprites(win,i,background){
 for(let el of win.children){
  let k=nodeKey(el),attr=el.hasAttribute('thumb_image')?'thumb_image':'image'
  let src=assets[el.getAttribute(attr)]
  if(!src||!el.hasAttribute('position'))continue
  let alpha=i?pane(i).alpha[k]??(i===4?look(k).alpha:100):look(k).alpha
  let [x,y,r,b]=el.getAttribute('position').split(',').map(Number)
  let n=k==='toolbar'?1:k==='led'?12:4,w=editableWindow(i)?r-x:src.width/n,h=editableWindow(i)?b-y:src.height
  if(alpha===100&&i!==4&&w*n===src.width&&h===src.height)continue
  let v=canvas(w*n,h),c=v.getContext('2d')
  for(let j=0;j<n;j++)c.drawImage(src,j*src.width/n,0,src.width/n,src.height,j*w,0,w,h)
  let im=c.getImageData(0,0,v.width,h),p=im.data,bg=background.getImageData(x,y,w,h).data
  for(let j=0;j<p.length;j+=4){
   if(!alpha||p[j+3]<105){p[j+3]=0;continue}
   let z=4*(Math.floor(j/4/v.width)*w+(j/4)%w)
   for(let m=0;m<3;m++)p[j+m]=(p[j+m]*alpha+bg[z+m]*(100-alpha))/100
   p[j+3]=255
  }
  c.putImageData(im,0,0)
  let name='layer'+i+'_'+el.tagName+'.bmp'
  assets[name]=v;files[name]=bmp(c,v.width,h,true);el.setAttribute(attr,name)
 }
}
