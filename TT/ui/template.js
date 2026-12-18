
const $=id=>document.getElementById(id),data=PIXOS,assets={},files={},bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),enc=s=>new TextEncoder().encode(s)
let xml=new TextDecoder('gbk').decode(bytes(data['Skin.xml'])).replace(/<skin .*?>/,'<skin version="2" name="PhotoMix20" author="PixOS / ncncnc-ironger" transparent_color="#ff00ff">').replace('image="ck.bmp"','image="lyrics.bmp"').replace('image="ck.bmp"','image="eq.bmp"').replace('image="ck.bmp"','image="list.bmp"').replace('275,116,550,232','275,232,550,348').replaceAll('#00c000','#234546')
const val=id=>$(id).value
function stylePanel(i){
let fields=[['bg','底色',['#e0eceb','','#eaf5fa','#f4fbfe'][i]],['fg','普通文字',i?'#235271':'#153539'],['hi',i?'高亮文字':'播放状态',i?'#006997':'#234546']]
if(i===2)fields.push(['sel','选中行','#a4daef'])
return '<details><summary>透明度与文字颜色</summary><label>图片透明度 <output id="out'+i+'">0%</output></label><input type=range value=0 id="fade'+i+'">'+fields.map(([k,n,v])=>'<label class=row>'+n+'<input type=color id="'+k+i+'" value="'+v+'"></label>').join('')+'</details>'}
function paintPhoto(c,i,x,y,w,h){c.fillStyle=val('bg'+i);c.fillRect(x,y,w,h);c.globalAlpha=1-val('fade'+i)/100}
const extras={},offset=i=>[2,3].includes(i)&&($('reserve'+i).checked||extras[i]&&val('kind'+i)==='banner')?Number($('height'+i).value):0
function layout(){
 const fresh=new DOMParser().parseFromString(xml,'text/xml')
 windowGeometry(fresh)
 for(let n of fresh.querySelectorAll('player_window [color]'))n.setAttribute('color',val(n.tagName==='status'?'hi0':'fg0'))
 const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
 files['Lyric.xml']=enc(decl+'<ttplayer_lyric><Lyric Font="-'+clamp(+val('size3'),6,72)+',0,0,0,400,0,0,0,134,3,2,4,49,'+xmlFont('font3')+'" TextColor="'+val('fg3')+'" HilightColor="'+val('hi3')+'" BkgndColor="'+val('bg3')+'"/></ttplayer_lyric>')
 files['Playlist.xml']=enc(decl+'<ttplayer_playlist><PlayList Font="-'+clamp(+val('size2'),6,72)+',0,0,0,400,0,0,0,134,3,2,4,49,'+xmlFont('font2')+'" Color_Text="'+val('fg2')+'" Color_Hilight="'+val('hi2')+'" Color_Bkgnd="'+val('bg2')+'" Color_Number="'+val('fg2')+'" Color_Duration="'+val('fg2')+'" Color_Select="'+val('sel2')+'" Color_Bkgnd2="'+val('bg2')+'"/></ttplayer_playlist>')
 for(let k of shapeKeys)for(let e of fresh.querySelectorAll('player_window '+k+',mini_window '+k))e.setAttribute('image',buttonSource(k))
 for(let k of ['preamp','eqfactor'])railThumb(fresh.querySelector('equalizer_window '+k),k,6,62)
 return positionEditor(fresh)
}
async function extra(i,f){
 if(!f)return
 try{let a=await importPicture(f);if(!a)return;extras[i]?.close();extras[i]=a;$('options'+i).hidden=false;$('name'+i).textContent=f.name;render()}
 catch{$('msg').textContent='图片读取失败，请尝试 JPG 或 PNG。'}
}
function clearExtra(i){extras[i]?.close();delete extras[i];$('zoom'+i).value=100;$('fade'+i).value=0;$('options'+i).hidden=true;for(let k of ['fx','fy','height'])$(k+i).value=k==='height'?64:50}
function setup(){
for(let i of [2,3]){$('aux').insertAdjacentHTML('beforeend','<label>'+labels[i]+' <input id="size'+i+'" type=number min=6 max=72 value=12 style="width:52px"> px</label><select id="font'+i+'"><option>Microsoft YaHei</option><option>SimSun</option><option>KaiTi</option><option>Arial</option></select>')}
$('aux').parentElement.oninput=render
 $('mainStyle').innerHTML=stylePanel(0)

 for(let i of [3,2]){
 let d=document.createElement('div');d.className='extra'
 d.innerHTML='<div class=row>'+labels[i]+'<button>＋ 选择图片</button></div><input hidden type=file accept="image/jpeg,image/png,image/webp,image/bmp,image/gif"><div hidden id=options'+i+'><small id=name'+i+'></small>'+['fx','fy','height'].map((k,j)=>'<label>'+['水平焦点','垂直焦点','横幅高度'][j]+'<input type=range id='+k+i+(j===2?' min=32 max=128 value=64':' value=50')+'></label>').join('')+'<button>移除图片</button></div>'
 d.querySelector('[id^=options]').insertAdjacentHTML('afterbegin',i===3?'<select id=kind3><option value=banner>顶部横幅</option><option value=under>歌词底图</option></select><small id=warn hidden>若底图被遮住，可在歌词秀中尝试开启“使用背景色来透明”，取消“连皮肤也作为背景一起透明”。</small>':'<select id=kind2><option value=banner>顶部横幅</option><option value=under>列表底图</option></select><small>底图随列表正文的位置和尺寸调整。</small>')
 d.insertAdjacentHTML('beforeend','<label><input type=checkbox id=reserve'+i+'> 预留顶部图文区域</label>')
 d.append(d.querySelector('#height'+i).parentElement)
 d.insertAdjacentHTML('beforeend',stylePanel(i))
 let fade=d.querySelector('#fade'+i)
 d.querySelector('#options'+i).insertAdjacentHTML('beforeend','<label>放大比例 <output id=zoomOut'+i+'>100%</output><input type=range id=zoom'+i+' min=100 max=400 value=100></label>')
 d.querySelector('#options'+i).append(fade.previousElementSibling,fade)
 d.querySelector('summary').textContent='底色与正文颜色'
 d.oninput=()=>render()
 $('more').append(d);let input=d.querySelector('input')
 d.querySelector('button').onclick=()=>input.click();input.onchange=()=>{extra(i,input.files[0]);input.value=''}
 d.ondrop=e=>{e.preventDefault();e.stopPropagation();extra(i,e.dataTransfer.files[0])}
 d.querySelectorAll('button')[1].onclick=()=>{clearExtra(i);render()}
 for(let s of d.querySelectorAll('[type=range]'))s.oninput=render
 }
}
const original=new DOMParser().parseFromString(xml,'text/xml'),windows=['player','equalizer','playlist','lyric','mini'],labels=['主播放器','均衡器','播放列表','歌词','迷你模式']
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const views=windows.map((k,i)=>{let d=document.createElement('div'),v=canvas(i===4?117:275,i===4?24:116);d.append(labels[i],v);$('stage').append(d);return v})
let photo=null
