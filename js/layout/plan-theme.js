// Display-only palette; never modify stored material colors.
const nightColors = Object.freeze({
 '#eee9df':'#111e2a','#eee9dfaa':'#111e2aaa','#c1c5c7':'#304452',
 '#aab0b3':'#405461','#899aa7':'#405969','#dce5eb':'#233543','#365e80':'#a9d4ef',
 '#eeeee5':'#89999f','#68776c':'#b0bec3','#536579':'#243846','#83965b':'#849d70',
 '#498da9':'#59a9cc','#315f73':'#9bc9dc','#38363c':'#b4c2cd','#6d7583':'#a4b5c5',
 '#2784d8':'#65c7ff','#f8dc8b':'#d6b76a','#d8a82e':'#65c7ff','#fff':'#dce9f4',
 '#666':'#a0b0bd','#52616c':'#243846','#b3bdc4':'#8396a4','#405c6833':'#b3d0e333',
 '#405c6855':'#b3d0e355','#267caa':'#65c7ff','#257c60':'#83dfb6',
 '#548fcb':'#65c7ff','#548fcb22':'#65c7ff22','#e6a023':'#ffd08a',
 '#168d65':'#83dfb6','#d99124':'#ffd08a','#234c52':'#18333e'
});
export function planColor(color,night){return night?(nightColors[color]??color):color;}
export function planWatermark(opacity,night){return `rgba(${night?'17,30,42':'244,246,247'},${opacity})`;}

// Default rail color is a 3D material, not a suitable 2D grid color.
export function planCeilingGrid(color,night){
 const base=typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)?color.toLowerCase():'#e5e5e2';
 if(base==='#e5e5e2')return night?'#647989':'#a2adb6';
 const target=night?[100,121,137]:[162,173,182];
 return '#'+target.map((v,i)=>Math.round(v*.75+parseInt(base.slice(1+i*2,3+i*2),16)*.25).toString(16).padStart(2,'0')).join('');
}
