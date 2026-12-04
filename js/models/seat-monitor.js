export function monitorSettings(part = {}) {
  const stand = ['fixed','lift','arm'].includes(part.stand) ? part.stand : 'fixed';
  return {
    stand,
    base: ["square","round","y"].includes(part.base)?part.base:"square",
    orientation: part.orientation === 'portrait' ? 'portrait' : 'landscape',
    height: stand === 'fixed' || !Number.isFinite(part.height) ? 0 : Math.max(0,Math.min(.18,part.height))
  };
}

export function buildMonitor(T, group, kind, part, box) {
  const {stand,orientation,height,base} = monitorSettings(part);
  const dark=0x30363c, metal=0x818990;
  const wide=Number(kind.slice(7))*.0254*16/Math.sqrt(337), short=wide*9/16;
  const y=Math.max(.23+short/2,orientation==='portrait'?wide/2+.065:0)+height;
  const b=(...args)=>box(group,...args);
  const panel=new T.Group();
  panel.position.set(0,y,-.035);
  panel.rotation.z=orientation==='portrait'?Math.PI/2:0;
  group.add(panel);
  box(panel,0,0,0,wide+.014,short+.014,.035,dark);
  const screen=box(panel,0,0,.020,wide,short,.004,0x22292d);
  screen.name='monitor-screen';
  screen.userData.monitorScreen=true;
  box(panel,0,0,-.019,.15,.103,.012,0x3f474c);
  for(const [id,x] of [['power',-.058],['hdmi',.058]]) {
    const socket=box(panel,x,-short*.42,-.019,.022,.013,.007,0x151b20);
    const port=new T.Object3D();
    port.position.copy(socket.position);
    port.position.z -= .006;
    panel.add(port);
    port.name='monitor-'+id;
  }
  if(stand==='arm') {
    b(0,.016,-.075,.12,.032,.096,dark);
    b(0,(y-.075)/2,-.101,.050,y-.075,.039,metal);
    b(0,y-.082,-.075,.053,.030,.071,dark);
    b(0,y-.026,-.074,.053,.131,.033,metal);
  } else {
    if(base==='round'){const m=new T.Mesh(new T.CylinderGeometry(.11,.11,.024,32),new T.MeshStandardMaterial({color:dark}));m.position.y=.012;group.add(m);}else if(base==='y'){for(const a of [0,2*Math.PI/3,4*Math.PI/3]){const leg=b(Math.sin(a)*.075,.012,Math.cos(a)*.075,.035,.024,.15,dark);leg.rotation.y=a;}}else b(0,.012,0,wide*.42,.024,.22,dark);
    if(stand==='lift') {
      b(0,.125,-.078,.065,.23,.065,dark);
      b(0,y/2,-.073,.031,y,.033,metal);
      b(0,y,-.061,.066,.042,.041,dark);
    } else b(0,y/2,-.058,.045,y,.050,dark);
  }
  group.userData.monitorConfig = [stand,orientation,height,base];
}
