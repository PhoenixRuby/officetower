export function buildCopier(T, root, box, toggle, resources) {
  const shell=0xefefea, porcelain=0xf7f7f1, navy=0x192a51, blue=0x23365c;
  const slot=0x111c2d, bezel=0x30383f, graphite=0x343b42;
  const b=(...args)=>box(root,...args);
  const roller=new T.CylinderGeometry(1,1,1,16);

  function button(group,x,y,z,r,h,color) {
    const item=box(group,x,y,z,r*2,h,r*2,color);
    item.geometry=roller;
    item.scale.set(r,h,r);
    return item;
  }
  function label(group,text,x,y,z,w,h,onPanel=false,color='#e0e4e6') {
    if(typeof document==='undefined') return;
    const cv=document.createElement('canvas');
    cv.width=256; cv.height=64;
    const ctx=cv.getContext('2d');
    ctx.font='600 38px Arial,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillStyle=color;ctx.fillText(text,128,32,244);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.15,depthWrite:false});
    const quad=new T.Mesh(new T.PlaneGeometry(w,h),material);
    quad.position.set(x,y,z);
    if(onPanel) quad.rotation.x=-Math.PI/2;
    group.add(quad);
    resources.push(quad.geometry,material,tex);
  }
  function shapedFace(group,shape,depth,x,y,z,color,wrapRadius=.004) {
    const item=box(group,x,y,z,1,1,1,color);
    item.geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:wrapRadius>0,bevelThickness:wrapRadius,
      bevelSize:wrapRadius,bevelSegments:2,curveSegments:6});
    resources.push(item.geometry);
    return item;
  }
  function outline(w,h,r,Path=T.Shape) {
    const p=new Path(),a=w/2,d=h/2;
    p.moveTo(-a+r,-d);p.lineTo(a-r,-d);p.quadraticCurveTo(a,-d,a,-d+r);
    p.lineTo(a,d-r);p.quadraticCurveTo(a,d,a-r,d);p.lineTo(-a+r,d);
    p.quadraticCurveTo(-a,d,-a,d-r);p.lineTo(-a,-d+r);p.quadraticCurveTo(-a,-d,-a+r,-d);
    return p;
  }
  function cord(color,r,points) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const cable=b(0,0,0,1,1,1,color);
    cable.geometry=new T.TubeGeometry(path,18,r,6,false);
    resources.push(cable.geometry);
  }

  // Chassis envelope matches the 640 × 699 × 1128 mm PFS specification.
  b(0,.035,-.009,.598,.042,.637,graphite);
  for(const x of [-.231,.232]) for(const z of [-.247,.234]) {
    const wheel=button(root,x,.028,z,.025,.025,0x25282a);
    wheel.rotation.z=Math.PI/2;
  }
  b(0,.249,-.307,.640,.435,.085,shell);
  for(const side of [-1,1]) {
    b(side*.300,.281,-.015,.040,.465,.627,shell);
    b(side*.308,.632,-.142,.024,.378,.376,shell);
  }
  b(0,.480,-.002,.632,.083,.654,shell);
  b(0,.522,.313,.622,.012,.046,porcelain);
  b(-.316,.424,-.029,.016,.286,.376,0xd6d8d0);
  b(-.324,.424,-.029,.010,.271,.352,shell);
  b(-.329,.529,.094,.004,.026,.078,0xc8ccc2);

  for(let i=0;i<4;i++) {
    const drawer=new T.Group();drawer.name='copier cassette '+(i+1);root.add(drawer);
    const y=.426-.104*i;
    const face=outline(.585,.097,.013);
    const grip=new T.Path();
    grip.moveTo(-.162,-.015);
    grip.quadraticCurveTo(-.104,.017,0,.015);
    grip.quadraticCurveTo(.104,.017,.162,-.015);
    grip.quadraticCurveTo(.094,-.006,0,-.007);
    grip.quadraticCurveTo(-.094,-.006,-.162,-.015);
    face.holes.push(grip);
    const front=shapedFace(drawer,face,.012,0,y,.319,porcelain,.002);
    const pocket=box(drawer,0,y-.001,.311,.36,.043,.012,0x94998f);
    box(drawer,0,y-.043,.032,.578,.014,.575,0xd9dad5);
    for(const x of [-.279,.279])box(drawer,x,y-.013,.04,.018,.058,.548,shell);
    const action=toggle(drawer,'z',.225);
    front.userData.action=pocket.userData.action=action;
    label(drawer,String(i+1),-.223,y+.011,.334,.026,.014,false,'#555956');
  }

  // The output cavity is open on the front, with a recessed back and two moulded shelves.
  b(.038,.679,-.239,.553,.32,.167,slot);
  b(-.267,.689,.093,.093,.347,.490,shell);
  b(-.258,.769,.341,.012,.046,.003,0x24272b);
  b(.291,.677,.065,.046,.326,.551,navy);
  b(-.205,.676,.065,.031,.316,.509,navy);
  b(.043,.557,.061,.512,.070,.539,navy);
  const lowerLip=new T.Shape();
  lowerLip.moveTo(-.244,-.034);
  lowerLip.lineTo(.246,-.034);
  lowerLip.quadraticCurveTo(.255,-.03,.255,-.021);
  lowerLip.lineTo(.255,.040);
  lowerLip.quadraticCurveTo(.12,.035,.033,.052);
  lowerLip.quadraticCurveTo(-.14,.081,-.244,.015);
  lowerLip.closePath();
  shapedFace(root,lowerLip,.056,.036,.572,.281,navy,.006);
  const tray=b(.043,.690,.024,.481,.019,.416,blue);tray.rotation.x=.055;
  for(const x of [-.172,.243]) b(x,.702,.022,.010,.017,.339,0x2d4267);
  label(root,'FUJI XEROX',.206,.555,.345,.102,.019,false,'#f0f3f4');
  for(let i=0;i<7;i++) b(.314,.565+i*.014,.139,.003,.003,.116,0x353e48);

  const panel=new T.Group();panel.name='sloped operator panel';root.add(panel);
  panel.position.set(.006,.846,.243);panel.rotation.x=.28;
  box(panel,0,0,0,.614,.050,.170,navy);
  box(panel,-.254,.008,0,.118,.046,.169,shell);
  box(panel,.007,.027,.003,.382,.009,.143,bezel);
  box(panel,-.018,.033,.002,.229,.005,.110,0x172530);
  box(panel,-.018,.036,.002,.213,.002,.095,0x93a8bb);
  for(let i=0;i<3;i++){
    box(panel,-.086+i*.067,.038,.01,.055,.001,.059,0xd7e4ec);
    label(panel,['1 → 1','1 → 2','2 → 2'][i],-.086+i*.067,.04,.01,.045,.024,true,'#344b62');
  }
  for(let row=0;row<4;row++) for(let col=0;col<3;col++){
    const x=.113+col*.023,z=-.041+row*.027;
    button(panel,x,.036,z,.008,.006,0x515962);
    label(panel,String((row*3+col+1)%10),x,.040,z,.012,.012,true);
  }
  for(let j=0;j<5;j++) button(panel,-.158,.035,-.045+j*.022,.007,.004,0x879098);
  for(let row=0;row<4;row++) for(let col=0;col<3;col++) {
    box(panel,-.285+col*.025,.034,-.05+row*.023,.019,.004,.014,0xd4d5cd);
  }
  button(panel,.211,.031,-.002,.010,.006,0xe2bb49);
  button(panel,.242,.031,.004,.010,.006,0xbe625b);
  const start=button(panel,.216,.033,.040,.019,.008,0x43b987);
  start.name='copier start';
  label(panel,'ApeosPort-V C3376',-.117,.003,.086,.192,.025);

  b(0,.904,-.023,.631,.074,.619,shell);
  b(0,.946,-.026,.535,.012,.497,0x719292);
  const lid=new T.Group();lid.name='automatic document feeder';root.add(lid);
  lid.position.set(0,.955,-.290);
  const lidAction=()=>{lid.userData.open=!lid.userData.open};
  lid.userData.tick=()=>{lid.rotation.x+=((lid.userData.open?-1.1:0)-lid.rotation.x)*.15};
  function feeder(...args) {
    const item=box(lid,...args);
    item.userData.action=lidAction;
    return item;
  }
  feeder(0,.018,.263,.603,.037,.520,porcelain);
  feeder(-.220,.083,.263,.157,.111,.510,shell);
  feeder(.275,.077,.262,.057,.092,.478,shell);
  feeder(.041,.078,.174,.417,.043,.285,shell);
  feeder(.040,.058,.374,.430,.014,.229,graphite);
  const feedTray=feeder(.054,.121,.324,.431,.020,.274,porcelain);feedTray.rotation.x=.10;
  for(const x of [-.091,.164]) feeder(x,.145,.318,.020,.020,.133,0xd8dad5);
  const feedLip=feeder(.054,.137,.472,.431,.014,.045,porcelain);feedLip.rotation.x=-.18;
  feeder(-.112,.087,.391,.021,.046,.134,0xd7d9d3);

  const shelf=b(.359,.861,-.029,.134,.014,.137,graphite);
  b(.325,.825,-.035,.025,.074,.059,graphite);
  const card=b(.372,.883,-.030,.085,.030,.081,porcelain);
  card.name='copier card reader';
  b(.370,.9,-.029,.032,.002,.021,0xd5dad3);
  const indicator=b(.391,.900,-.051,.009,.002,.009,0x6a8298);
  const locked=indicator.material;
  const unlocked=new T.MeshStandardMaterial({color:0x57b48b,roughness:.65});
  resources.push(unlocked);
  const flipCard=()=>{
    root.userData.authorized=!root.userData.authorized;
    indicator.material=root.userData.authorized?unlocked:locked;
  };
  card.userData.action=shelf.userData.action=flipCard;
  cord(0xe7e7dc,.002,[[.412,.883,-.04],[.42,.820,-.119],[.364,.739,-.149],[.317,.778,-.199]]);
  cord(0x25272a,.004,[[.315,.266,-.284],[.355,.216,-.309],[.364,.088,-.310],[.323,.016,-.316],[.221,.009,-.337]]);

  let count=0;
  start.userData.action=()=>{
    if(!root.userData.authorized||count>=8)return;
    const sheet=b(.047,.584+count*.003,-.06,.21,.002,.297,0xfffaf1);
    sheet.name='copier output sheet';
    sheet.userData.tick=()=>{sheet.position.z=Math.min(.173,sheet.position.z+.012)};
    sheet.userData.action=()=>{root.remove(sheet);count--};
    count++;
  };
  resources.push(roller);
}
