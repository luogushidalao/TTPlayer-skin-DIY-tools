// Desktop navigation and shared transport-button palette.
let page=0,paints={}
function buttonPaint(key){return {...paints.all,...paints[key]}}
function paletteState(){
 const target=val('target'),a=buttonPaint(target),stockMode=val('preset')==='stock'
 $('paintTools').hidden=stockMode;$('stockNote').hidden=!stockMode
 $('face').value=a.face||val('tint');$('symbol').value=a.symbol||'#ffffff'
 $('faceRow').hidden=!['round','tile'].includes(val('preset'))
 $('paintNote').textContent=(a.symbol?'图形自定':'图形自动')+($('faceRow').hidden?'':a.face?' · 底色自定':' · 跟随主题')
}
function showPage(i){
 moving=null;page=i
 for(const p of document.querySelectorAll('.panel'))p.open=+p.dataset.index===i
 $('primary').hidden=i!==0&&i!==5
 $('secondary').hidden=i===0||i===5
 $('sample').hidden=i!==0&&i!==5&&i!==4
 $('deskName').textContent=i===5?'按键设计':i===0?'编辑工作台':labels[i]+'预览'
 if(i>0&&i<5){
 $('large').replaceChildren(views[i])
 $('large').insertAdjacentHTML('beforeend','<div id=artMark hidden><i id=artHandle></i></div>')
 updateLayers()
 if(i===1)$('large').style.maxWidth='825px'
 $('sizeInfo').textContent=views[i].width+' × '+views[i].height+' px'
 $('note').textContent=['','滑轨按 18 px 间距绘制。滑块位置由播放器控制。','拖动工具栏、正文或关闭键调整布局。正文与工具栏字体可在左侧分别设置。','拖动歌词区域、置顶或关闭键。底图跟随歌词区域。','播放与暂停共用位置。造型跟随主播放器，位置与尺寸可独立调整。'][i]
 }
 if($('worktop').getBoundingClientRect().top<0||window.scrollY>180)$('worktop').scrollIntoView({block:'start'})
}
function desktop(){
 for(let id of ['toolInk','toolBg'])$(id).oninput=()=>{$(id).dataset.custom='1';render()}
 $('toolReset').onclick=()=>{resetToolbar();render()}
 const panels=document.querySelectorAll('.panel')
 for(const p of panels)p.querySelector('summary').onclick=e=>{e.preventDefault();if(p.open)p.open=false;else showPage(+p.dataset.index)}
 for(let i of [2,3]){
 let block=$('options'+i).closest('.extra'),font=$('font'+i),label=$('size'+i).parentNode
 label.firstChild.textContent='正文大小 '
 $('window'+i).append(block,label,font)
 $('window'+i).append($('title'+i).parentElement)
 font.onchange=render;$('size'+i).oninput=render
 }
 let names=['上一曲','播放','暂停','停止','下一曲','打开文件','播放列表','均衡器','歌词','静音','浏览器']
 keys.forEach((key,j)=>$('target').add(new Option(names[j],key)))
 $('target').onchange=paletteState
 for(let id of ['symbol','face'])$(id).oninput=()=>{let key=val('target');(paints[key]??={})[id]=val(id);paletteState();render()}
 $('restorePaint').onclick=()=>{delete paints[val('target')];paletteState();render()}
 $('restoreAll').onclick=()=>{paints={};paletteState();render()}
 $('preset').onchange=()=>{paletteState();render()}
 for(let id of ['eqColor','miniColor','miniAuto','eqAuto'])$(id).oninput=()=>{
 if(id==='eqColor')$('eqAuto').checked=false
 if(id==='miniColor')$('miniAuto').checked=false
 render()}
 $('back').onclick=()=>showPage(0)
 $('editKeys').onclick=()=>showPage(5)
 $('savedesk').onclick=()=>$('save').click()
 paletteState();showPage(0)
}
function updateDesktop(){
 updateLayers()
 $('savedesk').disabled=$('save').disabled;paletteState()
 if(page>0&&page<5)$('sizeInfo').textContent=views[page].width+' × '+views[page].height+' px'
 if(!buttonPaint(val('target')).face)$('face').value=val('tint')
}
async function saveSkin(){
 const blob=zip()
 if(window.chrome?.webview){
  let reader=new FileReader()
  reader.onload=()=>window.chrome.webview.postMessage(reader.result.split(',')[1])
  reader.readAsDataURL(blob)
 }else{
  let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='PhotoMix20.skn';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);$('msg').textContent='已请求下载 PhotoMix20.skn'
 }
}
