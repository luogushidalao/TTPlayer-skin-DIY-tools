function groupSettings(parent,label,items,open=false){
 let section=document.createElement('details'),title=document.createElement('summary')
 section.className='settingGroup';section.open=open;title.textContent=label
 section.append(title,...items);parent.append(section)
 return section
}
function arrangeSettings(){
 let main=$('window0'),eq=$('window1'),mini=$('window4'),keysPanel=$('window5')
 const sliderGroup=(root,id)=>{
  let row=document.createElement('div');row.className='railLinks';row.id=id
  groupSettings(root,'滑杆 · 轨道与滑块',[row],true)
 }
 let palette=$('mainStyle'),tint=$('tint').parentElement
 groupSettings(main,'照片与构图',[...main.children].filter(n=>n!==tint&&n!==palette&&!n.id.startsWith('cutBtn')),true)
 let mainGroup=groupSettings(main,'主题与文字',[tint,...[...palette.querySelector('details').children].slice(1)])
 mainGroup.oninput=render;palette.remove()
 sliderGroup(main,'mainRails')
 let header=$('headerFont').parentElement
 sliderGroup(eq,'eqRails')
 groupSettings(eq,'原版轨道颜色',[$('eqColor').parentElement,$('eqAuto').parentElement])
 eq.append(header)
 groupSettings(mini,'背景与按键',[$('miniAuto').parentElement,$('miniColor').parentElement,$('editKeys')],true)
 keysPanel.append($('shapeOpen'))
 for(let i of [2,3]){
  let root=$('window'+i),block=$('options'+i).closest('.extra'),colors=block.querySelector('details')
  let title=$('title'+i).parentElement
  groupSettings(root,'背景与横幅',[block],true)
  let body=groupSettings(root,'正文与配色',[$('size'+i).parentElement,$('font'+i),...[...colors.children].slice(1)])
  colors.remove()
  if(i===2){
   let fs=root.querySelector('fieldset')
   groupSettings(root,'列表工具栏',[...fs.children].slice(1));fs.remove()
  }
  root.append(title)
  body.oninput=e=>{if(e.target.type==='color')render()}
 }
 for(let i=0;i<5;i++){
  let root=$('window'+i),tip=document.createElement('small')
  tip.id='cutTip'+i;tip.className='cutTip';tip.hidden=true
  root.append($('cutBtn'+i),tip)
 }
 $('railSelected').onclick=()=>openRail(selected)
 $('railEqSelected').onclick=()=>openRail(pane(1).key)
 initRails()
}