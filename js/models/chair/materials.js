const cache=new WeakMap();
export function chairMaterials(T){
 if(cache.has(T))return cache.get(T);
  const standard = (color, extra) => new T.MeshStandardMaterial({color, ...extra});
  const white = standard(0xf1f0e9, {roughness:.55});
  const black = standard(0x292a2b, {roughness:.84});
  const chrome = new T.MeshMatcapMaterial({matcap:silverReflection(T)});
  chrome.userData.officeChairChrome=true;
  const pixels = new Uint8Array(16 * 16 * 4);
  for (let y=0; y<16; y++) for (let x=0; x<16; x++) {
    const i = 4*(y*16+x);
    const ridge = Math.sin(y*Math.PI/2)*14 + Math.cos((x+Math.floor(y/4)*2)*Math.PI/2)*6;
    pixels.set([Math.round(154+ridge),Math.round(163+ridge),Math.round(178+ridge),
      y%4===0 && x%4<2 ? 92 : 255],i);
  }
  const weave = new T.DataTexture(pixels,16,16);
  weave.colorSpace = T.SRGBColorSpace;
  weave.wrapS = weave.wrapT = T.RepeatWrapping;
  weave.magFilter = T.LinearFilter;
  weave.minFilter = T.LinearMipmapLinearFilter;
  weave.generateMipmaps = true;
  weave.repeat.set(20,26);
  weave.needsUpdate = true;
  const fabric = standard(0x274364, {map:weave,roughness:.96});
  const binding = standard(0x172d48, {roughness:.96});
  const net = standard(0x274364, {map:weave,roughness:.96,transparent:true,
    opacity:.88,side:T.DoubleSide,depthWrite:false});

 const hubColor=standard(0x343638,{roughness:.78});
 const result={white,black,chrome,fabric,binding,net,hubColor};cache.set(T,result);return result;
}
function silverReflection(T) {
  const size=64, data=new Uint8Array(size*size*4);
  for(let row=0;row<size;row++) for(let col=0;col<size;col++){
    const x=2*col/(size-1)-1, y=2*row/(size-1)-1;
    const broad=Math.exp(-((y+.38-.26*x)**2)/.13);
    const bright=Math.exp(-((y-.21+.31*x)**2)/.012);
    const edge=Math.exp(-((x+.73)**2)/.036);
    const v=Math.min(255,Math.round(103+107*broad+151*bright+65*edge));
    data.set([v,v,Math.min(255,v+3),255],4*(row*size+col));
  }
  const texture=new T.DataTexture(data,size,size);
  texture.colorSpace=T.SRGBColorSpace;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
