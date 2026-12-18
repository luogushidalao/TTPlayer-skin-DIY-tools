function auto(){if(!photo){$('tint').value='#387c86'}else{let c=canvas(32,32).getContext('2d');c.drawImage(photo,0,0,32,32);let p=c.getImageData(0,0,32,32).data;$('tint').value='#'+[0,1,2].map(k=>{let sum=0;for(let j=k;j<p.length;j+=4)sum+=p[j];return Math.round(20+sum/1450).toString(16).padStart(2,'0')}).join('')}render()}
function reset(){for(let id of ['x','y'])$(id).value=50;$('zoom').value=100;$('mode').selectedIndex=0}
async function load(f){if(!f)return;try{let next=await importPicture(f);if(!next)return;photo?.close();photo=next;reset();auto();$('pick').textContent='更换 · '+f.name;$('msg').textContent='已生成五个窗口，可调整构图后导出。'}catch{$('msg').textContent='无法读取图片，请换用 JPG 或 PNG。'}}
async function init(){
await Promise.all(Object.entries(data).map(async ([name,s])=>{if(['Skin.xml','player_skin.bmp','mini_skin.bmp','ck.bmp'].includes(name))return
files[name]=bytes(s);let a=new Image();a.src='data:image/bmp;base64,'+s;await a.decode();let v=canvas(a.width,a.height),c=v.getContext('2d');c.drawImage(a,0,0);let im=c.getImageData(0,0,a.width,a.height),p=im.data;for(let i=0;i<p.length;i+=4)if(p[i]===255&&!p[i+1]&&p[i+2]===255)p[i+3]=0;c.putImageData(im,0,0);assets[name]=v}))
initEditor();Object.assign(stock,assets);$('preset').onchange=render;$('state').onchange=drawButtons;setup();initWindowTools();initDesign();desktop();initCut();arrangeSettings();render();$('msg').textContent='当前为示例，选择一张照片即可替换。'
$('pick').onclick=()=>$('file').click();$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''}
ondragover=e=>e.preventDefault();ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])}
for(let k of ['mode','x','y','zoom','tint'])$(k).oninput=render
$('auto').onclick=auto;$('reset').onclick=()=>{photo?.close();rails={};cutouts={};resetToolbar();for(let i of [2,3])$('titleFont'+i).selectedIndex=0;$('scalePane').checked=false;$('reserve2').checked=$('reserve3').checked=false;resetLayers();for(let k in uploads)delete uploads[k];defaults();paints={};$('target').value='all';$('eqAuto').checked=$('miniAuto').checked=true;historyStack=[];$('cw').value=275;$('ch').value=116;photo=null;$('preset').value="round";paletteState();$('state').value=0;clearExtra(2);clearExtra(3);$('kind2').selectedIndex=$('kind3').selectedIndex=0;$('headerFont').selectedIndex=$('font2').selectedIndex=$('font3').selectedIndex=0;for(let el of document.querySelectorAll('details input'))el.value=el.defaultValue;reset();auto();paletteState();showPage(0);$('pick').textContent='＋ 选择或拖入照片';$('msg').textContent='已恢复示例。'}
$('save').onclick=saveSkin

}
init().then(()=>{window.ready=true}).catch(e=>{$('msg').textContent='加载失败 '+e;window.fault=String(e)})
