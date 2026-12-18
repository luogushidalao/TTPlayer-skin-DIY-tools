window.verifyStudio=async function(){
 try{
 for(let i of [1,2,3,4,5,0]){
 document.querySelector('.panel[data-index=\"'+i+'\"] summary').click();if(page!==i)throw Error('Pane '+i)
 if(i>0&&i<5&&!$('large').contains(views[i]))throw Error('Window '+i)
 }
 $('symbol').value='#ff2211';$('symbol').oninput();$('target').value='pause';$('symbol').value='#22ff11';$('symbol').oninput()
 render()
 for(let key of ['play','pause']){
 let arr=files['main_'+key+'.bmp'],found=false
 for(let i=54;i<arr.length-2;i+=3)if(arr[i]===17&&arr[i+1]===(key==='play'?34:255)&&arr[i+2]===(key==='play'?255:34))found=true
 if(!found)throw Error('Color '+key)
 }
 const skin=()=>new DOMParser().parseFromString(new TextDecoder().decode(files['Skin.xml']),'text/xml')
 if(skin().querySelector('player_window mute,player_window browser'))throw Error('Optional controls on by default')
 for(let key of Object.keys(optionalControls))add(key)
 for(let id of ['toolInk','toolBg']){
  $(id).value=id==='toolInk'?'#123456':'#654321'
  $(id).oninput()
 }
 const toolbar=files['playlist_toolbar.bmp']
 let counts=[0,0]
 for(let y=0;y<16;y++)for(let x=0;x<259;x++){
  let j=54+y*780+x*3
  let color=toolbar[j]+256*toolbar[j+1]+65536*toolbar[j+2]
  if(color===0x123456)counts[0]++
  if(color===0x654321)counts[1]++
 }
 if(counts[0]!==747||counts[1]!==3397)throw Error('Toolbar '+counts)
 const toolbarOriginal=bytes(data['playlist_toolbar.bmp'])
 $('toolReset').click()
 if(files['playlist_toolbar.bmp'].some((b,i)=>b!==toolbarOriginal[i]))throw Error('Toolbar reset')
 for(let k of ['stock','metal','plain','tile','round']){$('preset').value=k;render()
  for(let key of Object.keys(optionalControls)){
   let el=skin().querySelector('player_window '+key)
   if(!el||el.getAttribute('position').startsWith('500,'))throw Error(key)
   if(key!=='icon'&&files[el.getAttribute('image')]?.[18]!==64)throw Error(k+' '+key)
  }
 }
 verifyDesign(skin)
 verifyWindows(skin)
 verifyVersionTwo(skin)
 await verifyImageTools(skin)
 let doc=new DOMParser().parseFromString(new TextDecoder().decode(files['Skin.xml']),'text/xml')
 for(let a of doc.querySelectorAll('*'))for(let attr of a.attributes)if(attr.name.endsWith('image')&&!files[attr.value])throw Error(attr.value)
 return 'PASS 2.0 '+zip().size+' fonts='+$('family').options.length
 }catch(e){return String(e.stack||e)}
}

function verifyDesign(skin){
 function check(ok,label){if(!ok)throw Error(label)}
 if(window.chrome?.webview)check(window.localFamilies?.length>0,'Windows fonts')
 for(let id of ['family','font2','font3','artFont','headerFont'])check($(id).options.length>1,id)
 $('shapeOpen').click()
 for(let key of shapeKeys){$('shapeKey').value=key;uploadStatus();check(assets[buttonSource(key)],'Preview '+key)}
 $('shapes').close()
 let v=canvas(40,10),ctx=v.getContext('2d')
 for(let [j,color] of ['#ff0000','#00ff00','#0000ff','#ffffff'].entries()){
  ctx.fillStyle=color;ctx.fillRect(10*j,0,10,10)
 }
 uploads.play={bitmap:buttonImage(v,18,18,true),name:'test'}
 uploads.pause={bitmap:buttonImage(v,18,18,false),name:'test'}
 render()
 for(let name of ['player','mini']){
  let btn=skin().querySelector(name+'_window play'),img=assets[btn.getAttribute('image')]
  for(let j=0;j<4;j++)check(img.getContext('2d').getImageData(9+j*18,9,1,1).data[j]===255,name+' frame '+j)
  check(files[skin().querySelector(name+'_window pause').getAttribute('image')],'pause upload')
 }
 selected='play';refresh();$('mainRaise').click()
 check([...skin().querySelector('player_window').children].findIndex(e=>e.tagName==='play')>mainKeys().indexOf('play')-1,'Main order')
 $('alpha').value=42;$('alpha').oninput()
 check(skin().querySelector('player_window play').getAttribute('image')==='layer0_play.bmp','Main opacity')
 delete uploads.play;delete uploads.pause;delete model.styles.play.alpha
 for(let i of [1,2,3,4]){
  showPage(i)
  if(i===2||i===3){
   extras[i]=v;$('kind'+i).value='under';render()
   check(views[i].height===116,'Background '+i)
   $('kind'+i).value='banner';render()
   let content=skin().querySelector(windows[i]+'_window '+windows[i])
   check(+content.getAttribute('position').split(',')[1]===(i===2?29:13)+64,'Banner '+i)
   delete extras[i];$('reserve'+i).checked=true
  }
  createArt(i);let p=pane(i),first=p.key
  let solid=canvas(8,8),c=solid.getContext('2d');c.fillStyle='#ab1234';c.fillRect(0,0,8,8)
  createArt(i,solid)
  let a=layerArt(p);Object.assign(a,{x:2,y:14,w:8,h:8});render()
  let arr=files[skin().querySelector(windows[i]+'_window').getAttribute('image')]
  let j=54+(views[i].height-1-16)*((3*views[i].width+3)&~3)+12
  check(arr[j]===52&&arr[j+1]===18&&arr[j+2]===171,'Artwork export '+i)
  $('artLower').click();check(p.art[1].key===first,'Art order '+i)
  $('artAlpha').value=0;$('artAlpha').oninput()
  check(a.alpha===0,'Art opacity '+i)
  $('artRemove').click();$('artRemove').click()
  if(i===2||i===3)$('reserve'+i).checked=false
 }
 showPage(0);render()
}

function verifyWindows(skin){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 for(let i of [2,3,4]){
  showPage(i)
  let w=i===4?234:360,h=i===4?48:180
  $('paneW').value=w;$('paneH').value=h;$('scalePane').checked=i===4;$('paneApply').click()
  let p=pane(i),win=()=>skin().querySelector(windows[i]+'_window')
  check(views[i].width===w&&views[i].height===h,'Canvas '+i)
  let header=new DataView(files[win().getAttribute('image')].buffer)
  check(header.getInt32(18,true)===w&&header.getInt32(22,true)===h,'Background size '+i)
  if(i!==4){
   let [l,t,r,b]=win().getAttribute('position').split(',').map(Number)
   check(r-l===w&&b-t===h,'Window XML '+i)
   $('artList').value=windows[i];$('artList').onchange()
   $('nativeFont').value='Arial';$('nativeFont').oninput()
   $('nativeSize').value=17;$('nativeSize').oninput()
   let text=new TextDecoder().decode(files[i===2?'Playlist.xml':'Lyric.xml'])
   check(text.includes('Font="-17,')&&text.includes(',Arial"'),'Font XML '+i)
   let sample=canvas(8,8),c=sample.getContext('2d')
   c.fillStyle='#ff0000';c.fillRect(0,0,8,8)
   extras[i]=sample;$('kind'+i).value='under';$('fade'+i).value=50;render()
   let bytes=files[win().getAttribute('image')],pos=54+(h-61)*((3*w+3)&~3)+60
   check(bytes[pos]>=120&&bytes[pos]<=130&&bytes[pos+2]>235,'Blend '+i)
   delete extras[i];$('fade'+i).value=0
   if(i===2){
    $('artList').value='toolbar';$('artList').onchange()
    $('nativeSize').value=14;$('nativeSize').oninput()
    check($('toolTypeset').checked&&assets['playlist_toolbar.bmp'].width===344,'Toolbar typesetting')
   }
  }
  let k=i===4?'play':i===3?'ontop':'close',a=p.rects[k],before={...a}
  let board=$('large'),rect=views[i].getBoundingClientRect()
  function pointer(x,y,size=false){
   return {button:0,preventDefault(){},clientX:rect.left+x*rect.width/w,clientY:rect.top+y*rect.height/h,target:size?$('artHandle'):views[i]}
  }
  let x=a.x+2,y=a.y+2
  board.onpointerdown(pointer(x,y));board.onpointermove(pointer(x-4,y+2));board.onpointerup()
  check(p.key===k&&a.x===before.x-4&&a.y===before.y+2,'Drag '+i)
  board.onpointerdown(pointer(x,y,true));board.onpointermove(pointer(x+3,y+3));board.onpointerup()
  let el=win().querySelector(k),file=files[el.getAttribute('image')]
  check(a.w===before.w+3&&new DataView(file.buffer).getUint32(18,true)===a.w*4,'Sprite '+i)
  check(el.getAttribute('position')===[a.x,a.y,a.x+a.w,a.y+a.h].join(','),'Rect XML '+i)
  if(i===4)check(win().querySelector('pause').getAttribute('position')===el.getAttribute('position'),'Pause bounds')
  $('paneUndo').click()
  check(p.rects[k].w===before.w,'Undo '+i)
  $('paneReset').click()
 }
 $('scalePane').checked=false;$('toolReset').click();showPage(0);render()
}

function verifyVersionTwo(skin){
 function check(ok,label){if(!ok)throw Error(label)}
 const src=canvas(30,24),c=src.getContext('2d')
 const alpha=(v,x,y)=>v.getContext('2d').getImageData(x,y,1,1).data[3]
 for(let [mode,color] of [['alpha',null],['green','#00d229'],['key','#4040ef'],['white','#ffffff'],['auto','#ffffff']]){
  c.clearRect(0,0,30,24)
  if(color){c.fillStyle=color;c.fillRect(0,0,30,24)}
  c.fillStyle='#80304a';c.fillRect(5,6,20,12);c.fillRect(9,2,12,20)
  c.fillStyle='#ffffff';c.fillRect(12,9,4,4)
  let v=extractSubject(src,mode,32,true,'#4040ef',128)
  check(v?.width===20&&v.height===20&&!alpha(v,0,0)&&alpha(v,9,9)===255,'Cut '+mode)
 }
 check(!alpha(extractSubject(src,'white',32,false,'#ffffff',128),9,9),'Inner hole')
 check(!extractSubject(canvas(8,8),'alpha',0,true,'#000000',1),'Empty shape')
 for(let k of Object.keys(sliderLabels)){
  openRail(k);$('railDialog').close()
  for(let style of ['round','steel','steps','glow']){
   rails[k]={...defaultRail(),style};render()
   let el=skin().querySelector((['volume','progress'].includes(k)?'player':'equalizer')+'_window '+k)
   let file=files[el.getAttribute('thumb_image')]
   check(file&&new DataView(file.buffer).getUint32(18,true)%4===0,'Slider '+k+' '+style)
  }
 }
 openRail('preamp');$('paintRail').click()
 let board=$('paintBoard'),brush=board.getContext('2d')
 brush.fillStyle='#ff1122';brush.fillRect(0,10,480,40)
 $('paintUse').click()
 check(railDraft.railPic?.width===64,'Vertical painting')
 $('railApply').click()
 rails.progress={...defaultRail(),knobPic:src,railPic:src}
 render()
 check(files['rail_progress.bmp']?.length>54,'Custom thumb')
 let image=extractSubject(src,'white',32,true,'#ffffff',128)
 for(let i=0;i<5;i++){
  openCut(i);cutSource=src;$('cutMode').value='white';$('cutStretch').checked=true;previewCut()
  check(!$('cutApply').disabled,'Cut preview '+i)
  $('cutApply').click()
  let win=skin().querySelector(windows[i]+'_window')
  let file=files[win.getAttribute('image')],view=new DataView(file.buffer)
  let w=view.getUint32(18,true),h=view.getUint32(22,true)
  function transparent(x,y){
   let j=54+((3*w+3)&~3)*(h-1-y)+3*x
   return file[j]===255&&file[j+1]===0&&file[j+2]===255
  }
  check(transparent(0,0)&&!transparent(w>>1,h>>1),'BMP transparency '+i)
  check(!alpha(views[i],0,0),'Preview transparency '+i)
 }
 check(skin().documentElement.getAttribute('name')==='PhotoMix20','Version')
}

async function verifyImageTools(skin){
 function check(v,label){if(!v)throw Error(label)}
 let gif=Uint8Array.from([71,73,70,56,57,97,2,0,1,0,128,0,0,255,0,0,0,255,0,
  33,249,4,4,10,0,0,0,44,0,0,0,0,2,0,1,0,0,2,2,4,10,0,
  33,249,4,4,10,0,0,0,44,1,0,0,0,1,0,1,0,0,2,2,76,1,0,59])
 let parts=gifParts(gif)
 check(parts.frames.length===2,'GIF count')
 function verifyPixels(img){
  let c=canvas(2,1).getContext('2d');c.drawImage(img,0,0)
  let p=c.getImageData(0,0,2,1).data
  check(p[0]===255&&p[5]===255&&p[4]===0,'GIF composite '+p)
 }
 let transparent=gif.slice(0,parts.frames[0].end+1)
 transparent[transparent.length-1]=59;transparent[22]=5
 let still=await importPicture(new File([transparent],'still.gif',{type:'image/gif'}))
 let testPixel=canvas(2,1).getContext('2d');testPixel.drawImage(still,0,0)
 check(testPixel.getImageData(0,0,1,1).data[3]===0,'GIF transparency');still.close()
 let fallback=await composeGif(parts,1);verifyPixels(fallback);fallback.close()
 let pick=importPicture(new File([gif],'test.gif',{type:'image/gif'}))
 async function wait(){
  for(let i=0;i<100;i++){
   if($('gifDialog').open&&!$('gifUse').disabled)return
   await new Promise(r=>setTimeout(r,20))
  }
  throw Error('GIF picker '+$('gifStatus').textContent)
 }
 await wait();$('gifNext').click();await wait();$('gifUse').click()
 let img=await pick;verifyPixels(img)
 openRail('progress')
 setRailPicture(railDraft,'knobPic',img);previewRail()
 $('knobPicCrop').click();$('trimX').value=1;$('trimX').onchange();$('trimUse').click()
 check(railDraft.knobPic.width===1,'Knob crop')
 $('knobPicCrop').click();$('trimFull').click();$('trimUse').click()
 check(railDraft.knobPic.width===2,'Undo crop')
 $('manualThumb').checked=true;$('thumbW').value=19;$('thumbH').value=13;$('manualThumb').oninput()
 $('railLength').value=60;$('railLength').oninput();$('railApply').click()
 let header=new DataView(files['rail_progress.bmp'].buffer)
 check(header.getUint32(18,true)===76&&header.getUint32(22,true)===13,'Thumb dimensions')
 let [x,y,r,b]=skin().querySelector('player_window progress').getAttribute('position').split(',').map(Number)
 check(b-y===13&&r-x===Math.round(model.items.progress[2]*.6),'Track length')
 openRail('eqfactor')
 setRailPicture(railDraft,'railPic',img)
 applyRailCrop(railDraft,'railPic',{x:1,y:0,w:1,h:1})
 check(railDraft.railPic.getContext('2d').getImageData(0,0,1,1).data[1]===255,'Track crop')
 Object.assign(railDraft,{manual:true,tw:12,th:9,length:80})
 $('railApply').click()
 let eq=skin().querySelector('equalizer_window')
 let dims=eq.querySelector('eqfactor').getAttribute('position').split(',').map(Number)
 check(dims[2]-dims[0]===12&&dims[3]-dims[1]===50&&eq.getAttribute('eq_interval')==='6','Equalizer geometry')
 let eqBmp=new DataView(files['rail_eqfactor.bmp'].buffer)
 check(eqBmp.getUint32(18,true)===48&&eqBmp.getUint32(22,true)===9,'Vertical thumb')
}
