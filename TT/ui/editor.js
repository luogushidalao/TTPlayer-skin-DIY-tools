const decorations={topbar:[0,0,275,20],caption:[10,32,118,22],picture:[15,20,70,60],rotator:[40,40,150,24]}
const kind=k=>k.split('_')[0],custom=k=>Object.hasOwn(decorations,kind(k)),typ=k=>['caption','topbar','rotator','status','info','stereo','led'].includes(kind(k))
let serial=0,images={},frame=0
function look(k){
 let type=kind(k),bar=type==='topbar'
 return {alpha:100,fill:bar||type==='visual'?'#142535':'#ffffff',opacity:bar?85:type==='visual'?35:['status','stereo','info','led'].includes(type)?68:0,ink:bar?'#ffffff':val(type==='status'?'hi0':'fg0'),family:'Microsoft YaHei',fs:custom(k)?13:11,align:type==='led'?'center':'left',copy:bar?'TTPLAYER':type==='rotator'?'午后电台\n正在播放 · 私人歌单':'自定义文字',seconds:3,pickLine:1,fitMode:'contain',...model.styles[k]}
}
const controls=['alpha','fill','opacity','ink','family','fs','align','copy','seconds','pickLine','fitMode']
function inspect(){
 let list=$('layersList'),names=mainKeys().reverse()
 if(list.dataset.names!==names.join(',')){list.dataset.names=names.join(',');list.replaceChildren(new Option('选择图层',''),...names.map(k=>new Option(titles[k],k)))}
 list.value=selected;list.onchange=()=>{selected=list.value;cropping=false;refresh()}
 let k=selected,a=look(k)
 $('ins').hidden=!model.items[k]||cropping
 $('typography').hidden=!typ(k);$('words').hidden=!custom(k)||!typ(k);$('pic').hidden=kind(k)!=='picture';$('cycle').hidden=kind(k)!=='rotator'
 for(let id of controls)if(document.activeElement!==$(id))$(id).value=a[id]
 $('railSelected').hidden=!['progress','volume'].includes(k)
 $('alphaOut').textContent=a.alpha+'%'
 let group=mainKeys().filter(n=>custom(n)===custom(k))
 $('mainLower').disabled=group.indexOf(k)<=0
 $('mainRaise').disabled=group.indexOf(k)>=group.length-1
 $('percent').textContent=a.opacity+'%'
 $('pickLine').max=a.copy.split('\n').length
 let grid=$('gridLayer'),step=clamp(+val('step'),2,100)
 grid.hidden=!$('grid').checked;grid.style.backgroundSize=100*step/model.W+'% '+100*step/model.H+'%'
}
function format(c,k,str,x,y,w,h){
 let a=look(k);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.font=a.fs+'px "'+a.family+'"';c.fillStyle=a.ink;c.textBaseline='middle';c.textAlign=a.align;c.fillText(str,x+(a.align==='left'?2:a.align==='center'?w/2:w-2),y+h/2);c.restore()
}
function sentence(k,live){let a=look(k),lines=a.copy.split('\n');return lines[kind(k)!=='rotator'?0:live?Math.floor(frame/a.seconds)%lines.length:clamp(a.pickLine-1,0,lines.length-1)]}
function surface(c,k,x,y,w,h,live=false){
 let a=look(k);c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.globalAlpha=a.opacity*a.alpha/10000;c.fillStyle=a.fill;c.fillRect(x,y,w,h);c.globalAlpha=a.alpha/100
 if(custom(k)&&typ(k))format(c,k,sentence(k,live),x,y,w,h)
 if(kind(k)==='picture'){let img=images[a.id];if(img){let s=(a.fitMode==='contain'?Math.min:Math.max)(w/img.width,h/img.height),W=a.fitMode==='stretch'?w:img.width*s,H=a.fitMode==='stretch'?h:img.height*s;c.drawImage(img,x+(w-W)/2,y+(h-H)/2,W,H)}else if(live){c.fillStyle='#17464888';c.fillRect(x,y,w,h);c.fillStyle='white';c.font='11px Arial';c.fillText('选择图片',x+3,y+14)}}
 c.restore()
}
function resizeAsset(el,k,w,h){
 if((k==='progress'||k==='volume')&&railThumb(el,k,w,h))return
 let which=el.hasAttribute('thumb_image')?'thumb_image':'image',src=assets[el.getAttribute(which)]
 if(!src)return
 let led=k==='led',a=look(k),name='main_'+el.tagName+'.bmp',n=led?12:4
 if(which==='thumb_image')w=Math.min(w,Math.max(2,Math.round(h*src.width/4/src.height)))
 if(led)w=Math.max(1,Math.floor(w/5))
 let v=canvas(n*w,h),c=v.getContext('2d')
 for(let j=0;j<n;j++){
  if(led)format(c,k,'0123456789:-'[j],j*w,0,w,h)
  else c.drawImage(src,j*src.width/n,0,src.width/n,src.height,j*w,0,w,h)
 }
 let im=c.getImageData(0,0,v.width,h);for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]<105?0:255;c.putImageData(im,0,0)
 files[name]=bmp(c,v.width,h,true);assets[name]=v;el.setAttribute(which,name)
}
function extrasInit(){
 for(let id of controls){let el=$(id);el.onfocus=()=>{if(selected)remember()};el.oninput=()=>{
 if(!selected)return
 let a=model.styles[selected]??={},v=el.value
 if(el.type==='number'||el.type==='range')v=clamp(+v,+el.min,+el.max||999)
 a[id]=v;if(id==='fill'&&!look(selected).opacity)a.opacity=100
 render()};el.onblur=inspect}
 $('clearStyle').onclick=()=>{remember();let {id,order}=look(selected);model.styles[selected]={id,order};render()}
 $('local').onchange=async e=>{let k=selected,f=e.target.files[0];e.target.value='';if(!f)return
 try{let img=await importPicture(f);if(!img)return;if(!model.items[k]){img.close();return;}remember();images[++serial]=img;(model.styles[k]??={}).id=serial;render()}catch{$('notice').textContent='图片读取失败，请重新选择。'}}
 $('grid').onchange=inspect;$('step').oninput=inspect
 $('scale').onclick=()=>{
 let s=clamp(+val('ratio'),10,500)/100,W=Math.round(model.W*s),H=Math.round(model.H*s)
 if(W<160||W>960||H<80||H>640){$('notice').textContent='缩放后超出画布范围，请调整比例。宽 160–960，高 80–640。';return}
 remember();model.W=W;model.H=H
 let scale=([x,y,w,h])=>[Math.round(x*s),Math.round(y*s),Math.round((x+w)*s)-Math.round(x*s),Math.round((y+h)*s)-Math.round(y*s)]
 model.box=scale(model.box)
 for(let k in model.items){model.items[k]=fit(k,scale(model.items[k]));if(typ(k))(model.styles[k]??={}).fs=clamp(look(k).fs*s,5,144)}
 sync()}
 setInterval(()=>{frame++;if(!drag&&Object.keys(model.items).some(k=>kind(k)==='rotator'&&frame%look(k).seconds===0))render()},1000)
}

function alignRect(k,rect,size,alt){
 let layer=$('lines');layer.replaceChildren()
 let others=Object.entries(model.items).filter(([id])=>id!==k).map(([,r])=>r),threshold=5*model.W/$('board').clientWidth,mag=$('snap').checked&&!alt
 for(let d=0;d<2;d++){
 let axis=d?model.H:model.W,len=rect[d+2],start=rect[d],hits=[]
 function add(delta,p,gap){if(Math.abs(delta)<=threshold)hits.push({delta,p,gap})}
 if($('guides').checked)for(let a of [[0,0,model.W,model.H],model.box,...others])for(let f of size?[1]:[0,.5,1])for(let v of [0,.5,1]){
 if((v===.5)!==(f===.5))continue
 let p=a[d]+a[d+2]*v;add(p-start-len*f,p)}
 if($('equal').checked&&!size){
 let row=others.filter(a=>a[1-d]<rect[1-d]+rect[3-d]&&a[1-d]+a[3-d]>rect[1-d]).sort((a,b)=>a[d]-b[d])
 for(let j=1;j<row.length;j++){
 let a=row[j-1],b=row[j],l=a[d]+a[d+2],r=b[d],g=r-l;if(g<0)continue
 if(g>=len)add(l+(g-len)/2-start,l+(g-len)/2,(g-len)/2)
 let p=b[d]+b[d+2]+g;add(p-start,p,g);p=a[d]-g-len;add(p-start,p,g)
 }}
 if($('grid').checked){let s=clamp(+val('step'),2,100),q=start+(size?len:0),p=Math.round(q/s)*s;add(p-q,p)}
 hits.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||Number(b.gap!=null)-Number(a.gap!=null))
 if(!hits.length)continue
 let hit=hits[0];if(mag)rect[d+(size?2:0)]+=hit.delta
 for(let h of hits.filter(item=>Math.abs(item.delta-(mag?hit.delta:0))<.51).slice(0,5)){
 let n=document.createElement('span');n.style.cssText='position:absolute;background:'+(h.gap!=null?'#df3179':'#00e9ff')+';'+(d?'left:0;width:100%;height:1px;top:':'top:0;height:100%;width:1px;left:')+h.p/axis*100+'%'
 if(h.gap!=null){let tag=document.createElement('em');tag.textContent='等距 '+Math.round(h.gap)+' px';n.append(tag)}
 layer.append(n)}
 }
 return fit(k,rect)
}
const base={}
for(let k in titles){let [x,y,r,b]=original.querySelector('player_window '+k).getAttribute('position').split(',').map(Number);base[k]=[x,y,r-x,b-y]}
// Optional TTPlayer tags absent from the visible PixOS layout.
const optionalControls={mute:[86,55,16,16],browser:[181,89,16,16],icon:[2,1,16,16]}
Object.assign(titles,{mute:'静音',browser:'浏览器（实验）',icon:'播放器图标'})
let model,selected='',cropping=false,drag=null,historyStack=[]
Object.assign(titles,{topbar:'顶部栏',caption:'＋ 文本',picture:'＋ 图片',rotator:'＋ 文本轮播'})
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Math.round(n))),flex=k=>true
function remember(){historyStack.push(JSON.stringify(model));if(historyStack.length>60)historyStack.shift()}
function defaults(){model={styles:{},W:275,H:116,box:[0,0,275,116],items:structuredClone(base)};selected='';drag=null;cropping=false}
function fit(k,[x,y,w,h]){
let {W,H}=model
w=clamp(w,2,W);h=clamp(h,2,H)

return [clamp(x,0,W-w),clamp(y,0,H-h),w,h]}
function positionEditor(doc){
let win=doc.querySelector('player_window')
for(let k of ['mute','browser']){
 if(!model.items[k])continue
 let el=doc.createElement(k)
 el.setAttribute('image',buttonSource(k))
 win.appendChild(el)
}
for(let e of [...win.children]){
 let k=e.tagName==='pause'?'play':e.tagName
 if(k==='icon'&&!model.items.icon)continue
 if(!model.items[k]){e.remove();continue}
 let [x,y,w,h]=model.items[k];e.setAttribute('position',[x,y,x+w,y+h].join(','))
 if(['status','info','stereo'].includes(k)){let a=look(k);for(let [attr,v] of Object.entries({color:a.ink,font:a.family,font_size:a.fs,align:a.align}))e.setAttribute(attr,v)}
 resizeAsset(e,k,w,h)
}
arrange(win,0)
for(let i=1;i<5;i++)arrange(doc.querySelector(windows[i]+'_window'),i)
return doc}
function exportLayout(doc){
let out=doc.cloneNode(true),[x,y,w,h]=model.box
for(let e of out.querySelector('player_window').children)if(e.tagName!=='icon'||model.items.icon)e.setAttribute('position',e.getAttribute('position').split(',').map((a,i)=>+a-(i%2?y:x)).join(','))
let l=out.querySelector('lyric_window'),p=out.querySelector('playlist_window'),q=out.querySelector('equalizer_window')
let [lw,lh]=windowSize(3),[pw,ph]=windowSize(2)
l.setAttribute('position',[0,h,lw,h+lh].join(','))
let left=Math.max(w,lw),top=pane(2).height==null?232+offset(2):ph
p.setAttribute('position',[left,0,left+pw,top].join(','));q.setAttribute('position',[left,top,left+275,top+116].join(','))
files['Skin.xml']=enc(new XMLSerializer().serializeToString(out))}
function refresh(){
 let {W,H,box,items}=model,[x,y,w,h]=box
 let issue=Object.keys(items).filter(k=>{let [a,b,c,d]=items[k];return a<x||b<y||a+c>x+w||b+d>y+h})
 $('save').disabled=!!issue.length||cropping||!Object.keys(items).length
 $('notice').textContent=issue.length?'裁剪超出范围的控件：'+issue.map(k=>titles[k]).join('、')+'。请移入框内或取消裁剪。':!Object.keys(items).length?'请从控件库拖入一个控件。':!items.exit?'未放置关闭键。可从右侧添加。':''
 $('dims').textContent=w+' × '+h+' px'
let a=$('actual');a.width=w;a.height=h;a.getContext('2d').drawImage(views[0].final||views[0],x,y,w,h,0,0,w,h)
 function rect(id,[l,t,r,b]){Object.assign($(id).style,{left:100*l/W+'%',top:100*t/H+'%',width:100*r/W+'%',height:100*b/H+'%'})}
 rect('outline',box);$('mark').hidden=!items[selected]||cropping
 let k=cropping?'':selected,ar=cropping?box:items[k]
 if(items[k]){rect('mark',ar);$('mark').firstChild.hidden=!flex(k)}
 $('what').textContent=cropping?'裁剪框':titles[k]||'未选中'
 ;['px','py','pw','ph'].forEach((id,j)=>{let el=$(id);el.value=ar?ar[j]:'';el.disabled=!ar});inspect()
 $('remove').disabled=!items[k];$('crop').textContent=cropping?'完成裁剪':'框选窗口';$('crop').classList.toggle('active',cropping)
 $('undo').disabled=!historyStack.length
 $('hint').textContent=selected&&kind(selected)==='picture'&&!look(selected).id?'请在样式面板选择图片，空占位不会导出。':cropping?'在画布上拖出矩形，或输入精确坐标和尺寸，再点完成裁剪。':'绿色表示已放置。拖动橙色框移动控件，拖右下角调整大小。'
 for(let el of $('palette').children)el.className=el.dataset.k===k?'active':items[el.dataset.k]?'used':''
}
function point(e){let r=$('board').getBoundingClientRect();return [(e.clientX-r.left)*model.W/r.width,(e.clientY-r.top)*model.H/r.height]}
function add(k,pt){
 if(!Object.hasOwn(titles,k)||k.includes('_'))return
 cropping=false;selected=k
 if(custom(k)&&k!=='topbar'){let id=k+'_'+(++serial);titles[id]=titles[k].replace('＋ ','')+' '+serial;selected=k=id}
 if(pt||!model.items[k]){remember();let [x,y,w,h]=model.items[k]||base[k]||optionalControls[k]||decorations[kind(k)];if(k==='topbar')w=model.W;if(pt){x=pt[0]-w/2;y=pt[1]-h/2}model.items[k]=fit(k,[x,y,w,h])}
 render()}
function sync(){selected='';cropping=false;$('cw').value=model.W;$('ch').value=model.H;render()}
function initEditor(){extrasInit();
 defaults();let board=$('board');board.prepend(views[0])
 for(let k in titles){let b=document.createElement('button');b.textContent=titles[k];b.dataset.k=k;b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',k);b.onclick=()=>add(k);$('palette').append(b)}
 board.ondragover=e=>e.preventDefault();board.ondrop=e=>{e.preventDefault();e.stopPropagation();if(e.dataTransfer.files.length)load(e.dataTransfer.files[0]);else add(e.dataTransfer.getData('text/plain'),point(e))}
 board.onpointerdown=e=>{
 if(e.button!==0)return;e.preventDefault();board.setPointerCapture(e.pointerId)
 let [x,y]=point(e),ar=model.items[selected],s=7*model.W/board.clientWidth
 let size=!cropping&&ar&&flex(selected)&&Math.abs(x-ar[0]-ar[2])<=s&&Math.abs(y-ar[1]-ar[3])<=s
 if(!size&&!cropping&&!(ar&&custom(selected)&&x>=ar[0]&&x<ar[0]+ar[2]&&y>=ar[1]&&y<ar[1]+ar[3]))selected=Object.keys(model.items).sort((a,b)=>rank(a)-rank(b)).reverse().find(k=>{let [a,b,w,h]=model.items[k];return x>=a&&y>=b&&x<a+w&&y<b+h})||''
 drag=cropping||selected?{x,y,size,ar:model.items[selected],changed:false}:null;refresh()}
 board.onpointermove=e=>{
 if(!drag)return
 let [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
 if(!drag.changed){if(Math.abs(dx)+Math.abs(dy)<.6)return;remember();drag.changed=true}
 if(cropping){let l=clamp(Math.min(x,drag.x),0,model.W-40),t=clamp(Math.min(y,drag.y),0,model.H-24);model.box=[l,t,clamp(Math.max(x,drag.x)-l,40,model.W-l),clamp(Math.max(y,drag.y)-t,24,model.H-t)]}
 else{let [a,b,w,h]=drag.ar;model.items[selected]=alignRect(selected,drag.size?[a,b,w+dx,h+dy]:[a+dx,b+dy,w,h],drag.size,e.altKey)}
 render()}
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=()=>{drag=null;$('lines').replaceChildren()}
 $('apply').onclick=()=>{remember();model.W=clamp(+$('cw').value,160,960);model.H=clamp(+$('ch').value,80,640);model.box=[0,0,model.W,model.H];for(let k in model.items)model.items[k]=fit(k,model.items[k]);sync()}
 $('crop').onclick=()=>{cropping=!cropping;selected='';refresh()}
 $('full').onclick=()=>{remember();model.box=[0,0,model.W,model.H];sync()}
 $('remove').onclick=()=>{if(selected){remember();delete model.items[selected];sync()}}
 $('undo').onclick=()=>{if(historyStack.length){model=JSON.parse(historyStack.pop());sync()}}
 $('blank').onclick=()=>{remember();model.items={};sync()}
 $('defaults').onclick=()=>{remember();defaults();sync()}
 ;['px','py','pw','ph'].forEach((id,j)=>$(id).onchange=()=>{if(!selected&&!cropping)return;remember();let a=[...(cropping?model.box:model.items[selected])];a[j]=+$(id).value
 if(cropping){let x=clamp(a[0],0,model.W-40),y=clamp(a[1],0,model.H-24);model.box=[x,y,clamp(a[2],40,model.W-x),clamp(a[3],24,model.H-y)]}else model.items[selected]=fit(selected,a);render()})
 document.onkeydown=e=>{if(document.querySelector('dialog[open]'))return;if(page!==0&&page!==5)return;if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.ctrlKey&&e.key==='z'){e.preventDefault();$('undo').click();return}if(!selected)return;if(e.key==='Delete')$('remove').click();if(e.key.startsWith('Arrow')){e.preventDefault();remember();let a=[...model.items[selected]];a[+(e.key==='ArrowUp'||e.key==='ArrowDown')]+=(e.shiftKey?5:1)*(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);model.items[selected]=fit(selected,a);render()}}
}
