function bmp(c,w,h,keyed=false){
let stride=(3*w+3)&~3,a=new Uint8Array(54+h*stride),d=new DataView(a.buffer),p=c.getImageData(0,0,w,h).data
a.set([66,77]);for(let [k,v] of [[2,a.length],[10,54],[14,40],[18,w],[22,h],[34,h*stride]])d.setUint32(k,v,true)
a[26]=1;a[28]=24
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=4*(y*w+x),o=54+(h-1-y)*stride+3*x;a[o]=p[j+2];a[o+1]=p[j+1];a[o+2]=p[j];if(keyed&&!p[j+3]){a[o]=a[o+2]=255;a[o+1]=0;continue}if(a[o]===255&&!a[o+1]&&a[o+2]===255)a[o]=254}return a}
function zip(){
let parts=[],dir=[],pos=0,count=0
function head(...fields){let a=[];for(let v of fields){a.push(v&255,v>>>8&255);if(Array.isArray(v))a.push(v>>>16&255,v>>>24&255)}return Uint8Array.from(a)}
for(let [name,b] of Object.entries(files)){let n=enc(name),crc=-1
for(let v of b){crc^=v;for(let j=0;j<8;j++)crc=crc>>>1^(crc&1?0xedb88320:0)}
let args=[20,0,0,0,33,[~crc],[b.length],[b.length],n.length,0],l=head([0x04034b50],...args)
parts.push(l,n,b);dir.push(head([0x02014b50],20,...args,0,0,0,[0],[pos]),n);pos+=l.length+n.length+b.length;count++}
return new Blob([...parts,...dir,head([0x06054b50],0,0,count,count,[dir.reduce((s,b)=>s+b.length,0)],[pos],0)],{type:'application/zip'})}
