import {createSmallModel} from './small-models.js';
import {create as createFileSorter} from './fileSorter/index.js';
import {getModel} from '../objects/model-registry.js';
import {buildMonitor} from './seat-monitor.js';
import {socketCount} from "../layout/seat-wiring.js";
import {socketX} from "./seat-cables.js";
export const accessoryTypes={stripMaster:'總開關延長線',stripIndividual:'獨立開關延長線',monitor24:'24 吋螢幕',monitor27:'27 吋螢幕',monitor32:'32 吋螢幕',mouse:'滑鼠',membrane:'薄膜鍵盤',keypad:'數字小鍵盤',mechanical:'機械鍵盤',trayStack:'三層文件盤',fileSorter:'直立文件分類架'};
export function accessory(T,kind,box,material,part){const cached=createSmallModel(T,kind);if(cached){cached.userData.surface='top';return cached;}return proceduralAccessory(T,kind,box,material,part);}
export function proceduralAccessory(T,kind,box,material,part){if(getModel('seat:'+kind)?.architecture==='v6'){if(kind==='fileSorter')return createFileSorter(T);throw Error('Missing embedded provider: '+kind);}const g=new T.Group();const b=(x,y,z,w,h,d,c)=>box(g,x,y,z,w,h,d,c);const dark=0x30363c,white=0xe8e6df;let surface='top';if(kind.startsWith('strip')){b(0,.018,0,.28,.036,.065,white).userData.stripPaint="body";for(let i=0;i<socketCount;i++){const x=socketX(i);b(x,.037,0,.049,.002,.05,0xc7c8c5).userData.stripPaint="face";for(const dx of [-.008,.008])b(x+dx,.039,-.006,.004,.002,.012,dark);b(x,.039,.011,.007,.002,.007,dark);if(kind==='stripIndividual')b(x,.041,.023,.022,.006,.009,0xb54b40).userData.socketSwitch=i}if(kind==='stripMaster')b(.122,.041,0,.018,.008,.025,0xb54b40).userData.socketSwitch=0}else if(kind.startsWith('monitor')){buildMonitor(T,g,kind,part,box)}
 else if(kind==='trayStack'){
   for(const x of [-.137,.137]) b(x,.08,0,.010,.16,.257,0x49535c);
   for(const y of [.008,.063,.118]){
     b(0,y,0,.27,.009,.247,dark);
     b(0,y+.015,-.119,.264,.028,.009,0x49535c);
     for(const x of [-.128,.128])b(x,y+.014,0,.009,.027,.24,0x49535c);
     b(0,y+.006,-.013,.211,.002,.183,0xeae6d8);
   }
 }else if(kind==='mouse'){const m=new T.Mesh(new T.SphereGeometry(1,20,12),material(dark));m.scale.set(.032,.022,.058);m.position.y=.022;g.add(m);b(0,.044,-.022,.008,.004,.015,0x92999c)}else{const cols=kind==='keypad'?4:kind==='mechanical'?15:19,rows=kind==='keypad'?5:6,p=.019,w=cols*p+.016,d=rows*p+.016,h=kind==='mechanical'?.025:.012;b(0,h/2,0,w,h,d,dark);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)b((c-(cols-1)/2)*p,h+.003,(r-(rows-1)/2)*p,.016,kind==='mechanical'?.009:.004,.016,0x60666b)}g.userData.surface=surface;return g}
