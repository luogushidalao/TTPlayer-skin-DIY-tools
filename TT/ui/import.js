// Read GIF image blocks locally. WebView2 can decode each block as a still
// image even in offline contexts without the WebCodecs ImageDecoder API.
function gifParts(data){
 let word=i=>data[i]|data[i+1]<<8
 let width=word(6),height=word(8),frames=[]
 let table=bits=>bits&128?3*(2<<(bits&7)):0
 let start=13+table(data[10]),at=start,control=null
 function blocks(){
  while(at<data.length){
   let size=data[at++]
   if(!size)return
   at+=size
  }
  throw Error('GIF 数据不完整')
 }
 while(at<data.length){
  let pos=at,tag=data[at++]
  if(tag===59)break
  if(tag===33){
   let type=data[at++];blocks()
   if(type===249)control=data.slice(pos,at)
  }else if(tag===44){
   let x=word(at),y=word(at+2),w=word(at+4),h=word(at+6)
   if(!w||!h||x+w>width||y+h>height)throw Error('GIF 帧尺寸无效')
   at+=10+table(data[at+8]);blocks()
   frames.push({x,y,w,h,pos,end:at,control,disposal:control?(control[3]>>2)&7:0})
   control=null
  }else if(tag!==0)throw Error('GIF 格式无效')
 }
 if(!frames.length)throw Error('GIF 无图像')
 return {data,width,height,start,frames}
}
async function composeGif(g,index,valid=()=>true){
 let {width,height,data,start,frames}=g
 let v=canvas(width,height),c=v.getContext('2d',{willReadFrequently:true})
 for(let j=0;j<=index;j++){
  if(!valid())return null
  let {x,y,w,h,pos,end,control,disposal}=frames[j]
  let head=data.slice(0,start),descriptor=data.slice(pos,pos+10)
  head.set(descriptor.slice(5,9),6)
  descriptor.fill(0,1,5)
  let tile=await createImageBitmap(new Blob([head,control||new Uint8Array(),descriptor,data.subarray(pos+10,end),Uint8Array.of(59)],{type:'image/gif'}))
  let prior=disposal===3&&j<index?c.getImageData(x,y,w,h):null
  c.drawImage(tile,x,y);tile.close()
  if(j===index)return createImageBitmap(v)
  if(disposal===2)c.clearRect(x,y,w,h)
  if(prior)c.putImageData(prior,x,y)
 }
}
async function importPicture(file){
 let magic=new TextDecoder().decode(await file.slice(0,6).arrayBuffer())
 if(!/^GIF8[79]a$/.test(magic))return createImageBitmap(file)
 let g=gifParts(new Uint8Array(await file.arrayBuffer()))
 if(g.frames.length===1)return createImageBitmap(file)
 let dlg=$('gifDialog'),slider=$('gifFrame'),num=$('gifNumber'),v=$('gifStill')
 if(dlg.open)return null
 let url=URL.createObjectURL(file),token=0,chosen=null
 $('gifMotion').src=url
 slider.max=num.max=g.frames.length;slider.value=num.value=1
 $('gifCount').textContent='共 '+g.frames.length+' 帧'
 v.width=g.width;v.height=g.height
 let decoder=null
 if(window.ImageDecoder){
  try{
   decoder=new ImageDecoder({type:'image/gif',data:g.data})
   await decoder.tracks.ready
  }catch{decoder?.close();decoder=null}
 }
 function choose(n){
  let id=++token,index=clamp(n,1,g.frames.length)-1
  slider.value=num.value=index+1
  $('gifUse').disabled=true;$('gifStatus').textContent='读取第 '+(index+1)+' 帧…'
  clearTimeout(choose.timer)
  choose.timer=setTimeout(async()=>{
   try{
    let img
    if(decoder){
     try{
      let {image}=await decoder.decode({frameIndex:index})
      try{img=await createImageBitmap(image)}finally{image.close()}
     }catch{}
    }
    if(!img)img=await composeGif(g,index,()=>id===token)
    if(id!==token){img?.close();return}
    chosen?.close();chosen=img
    let c=v.getContext('2d');c.clearRect(0,0,v.width,v.height);c.drawImage(img,0,0)
    $('gifUse').disabled=false;$('gifStatus').textContent='将使用第 '+(index+1)+' 帧'
   }catch{if(id===token)$('gifStatus').textContent='此帧无法读取，请选择其他帧。'}
  },45)
 }
 return new Promise(resolve=>{
  slider.oninput=()=>choose(+slider.value);num.onchange=()=>choose(+num.value)
  $('gifPrev').onclick=()=>choose(+slider.value-1)
  $('gifNext').onclick=()=>choose(+slider.value+1)
  $('gifUse').onclick=()=>dlg.close('use')
  dlg.returnValue=''
  dlg.onclose=()=>{
   token++;clearTimeout(choose.timer);decoder?.close()
   $('gifMotion').removeAttribute('src');URL.revokeObjectURL(url)
   if(dlg.returnValue!=='use'){chosen?.close();chosen=null}
   v.width=v.height=1
   slider.oninput=num.onchange=$('gifPrev').onclick=$('gifNext').onclick=dlg.onclose=null
   resolve(chosen)
  }
  dlg.showModal();choose(1)
 })
}