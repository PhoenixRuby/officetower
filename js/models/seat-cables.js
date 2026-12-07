import {devicePowered, normalizeWiring, socketOn} from '../layout/seat-wiring.js';

export const grommetXs = [-.43, .43];
export const grommetZ = .065;
const rearZ = .096;
const belowDesktopY = .64;
export const outletY = .10;
export const outletBoxDepth = .100;
export const outletBoxFront = .0095 + outletBoxDepth;
export const outletZ = outletBoxFront + .009;
export const outletOffsets = [-.036, .036];
export const outletTurn = Math.PI / 2;
export const socketX = index => -.105 + index * .06;

export function seatCables(T, root, spec, box, material, lids) {
  const cables = new T.Group();
  cables.userData.skipCollision = true;
  root.add(cables);
  const segment = new T.CylinderGeometry(.0035, .0035, 1, 8);
  const up = new T.Vector3(0, 1, 0);
  let signature;
  const cableColor = 0x242931;
  const hdmiColor = 0x334a67;
  const point = (x, y, z) => new T.Vector3(x, y, z);

  function lead(points, color = cableColor) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const direction = b.clone().sub(a);
      if (direction.lengthSq() < 1e-10) continue;
      const mesh = new T.Mesh(segment, material(color));
      mesh.raycast = () => {};
      mesh.position.copy(a).lerp(b, .5);
      mesh.scale.y = direction.length();
      mesh.quaternion.setFromUnitVectors(up, direction.normalize());
      cables.add(mesh);
    }
  }

  function connector(p, color = cableColor, size = [.021, .014, .022], angle = 0, grounded = false) {
    const plug = new T.Group();
    plug.position.copy(p);
    plug.rotation.y = angle;
    cables.add(plug);
    box(plug, 0, size[1] / 2, 0, ...size, color).raycast = () => {};
    if (grounded) {
      for (const [x, z] of [[-.008, -.006], [.008, -.006], [0, .011]]) {
        box(plug, x, -.003, z, .003, .006, .005, 0x979c9d).raycast = () => {};
      }
    }
    return plug;
  }

  function refresh(parts = spec.parts, state = spec.wiring, layer = 'all', outletTypes=spec.outletTypes) {
    const wiring = normalizeWiring(state, parts, outletTypes);
    const devices = new Map(root.children.filter(o => o.userData.movablePart)
      .map(o => [o.userData.movablePart, o]));
    const key = JSON.stringify([wiring, outletTypes, parts, layer, [...devices].map(([id, o]) =>
      [id, o.position.toArray(), o.rotation.y, o.visible, o.userData.monitorConfig])]);
    if (signature === key) return;
    signature = key;
    cables.clear();
    const needsHole = new Set();
    const port = (o, x, y, z) => point(x, y, z).applyAxisAngle(up, o.rotation.y).add(o.position);
    const monitorPort = (o, id) => root.worldToLocal(o.getObjectByName('monitor-'+id).getWorldPosition(point()));
    const hole = x => x < 0 ? grommetXs[0] : grommetXs[1];
    const through = x => {
      needsHole.add(x);
      return [point(x, .732, grommetZ), point(x, belowDesktopY, grommetZ)];
    };

    const outlets = root.children.find(o=>o.userData.kickplate)?.children.filter(o=>o.isGroup).map(o=>({position:o.position.clone(),slot:o.userData.wallSlot,socket:o.userData.wallSocket}))??[];
    const usedOutlets=new Set();
    for (const [id, o] of devices) {
      o.traverse(child => {
        const paint=child.userData.stripPaint;
        if(paint){const palette=({white:[0xf5f6f7,0xe7ebed],gray:[0x969da3,0xc1c7cc],black:[0x202327,0x353a40]})[parts?.[id]?.wireColor]??[0xf5f6f7,0xe7ebed];child.material=material(palette[paint==='body'?0:1]);}
        const index = child.userData.socketSwitch;
        if (index !== undefined) {
          child.material = material(socketOn(wiring, parts, id, index) ? 0x53b77b : 0xb54b40);
        }
        if (child.userData.monitorScreen) {
          child.material = material(!devicePowered(wiring, parts, id) ? 0x22292d :
            wiring.hdmi === id ? 0x536c83 : 0x55405c);
        }
        if (child.userData.chargeLight) {
          child.material = material(devicePowered(wiring, parts, id) ? 0x49c480 : 0x99a7ba);
        }
      });
      if (!parts?.[id]?.kind?.startsWith('strip')) continue;
      const a = port(o, -.14, .021, 0);
      const x = hole(a.x);
      const onTop = o.userData.surface === 'top';
      const link=wiring.supply.find(l=>l.strip===id);const wall=outlets.find(p=>p.slot===link?.slot&&p.socket===link?.socket)?.position;
      if(!wall)continue;
      usedOutlets.add(wall);
      const front=wall.z+.055;
      const path=onTop?[...through(x),point(x,.55,front),point(wall.x,.23,front)]:[point(a.x,.20,front),point(wall.x,.23,front)];
      if(o.visible||layer==='under'){
        const color=({white:0xf2f2ee,gray:0x85878a,black:0x242931})[parts[id].wireColor]??0xf2f2ee;
        lead([a,...path,point(wall.x,wall.y,front),point(wall.x,wall.y,wall.z+.018)],color);
        connector(wall,color,[.026,.018,.024],0,true).rotation.set(Math.PI/2,0,outletTurn,'ZXY');
      }
    }

    for (const {device, strip, socket} of wiring.power) {
      const from = devices.get(device), to = devices.get(strip);
      if (!from || !to || (!from.visible && !to.visible && layer !== 'under')) continue;
      const start = device === 'laptop' ? port(from, -.184, .71, -.045) : monitorPort(from,'power');
      const end = port(to, socketX(socket), .04, 0);
      const under = to.userData.surface === 'under';
      const x = hole(under ? end.x : start.x);
      const middle = [];
      if (device === 'laptop') {
        const brick = point(x * .68, .715, .126);
        connector(point(brick.x, .7, brick.z), cableColor, [.085, .028, .046]);
        middle.push(point(brick.x + .044, brick.y, brick.z), point(brick.x - .044, brick.y, brick.z));
      }
      if (under) middle.push(...through(x), point(x, .09, rearZ), point(end.x, .09, end.z));
      lead([start, ...middle, point(end.x, end.y + .024, end.z), end]);
      connector(end, cableColor, [.027, .018, .028], to.rotation.y, true);
    }

    const laptop = devices.get('laptop'), monitor = devices.get(wiring.hdmi);
    if (laptop?.visible && monitor?.visible) {
      const start = port(laptop, .184, .71, -.044);
      const end = monitorPort(monitor,'hdmi');
      lead([start, point(start.x + .028, .718, start.z),
        point(end.x, .717, end.z - .026), end], hdmiColor);
      connector(start, hdmiColor);
      connector(end, hdmiColor);
    }
    for (const lid of lids) lid.visible = !needsHole.has(lid.position.x) && layer !== 'under';
  }

  // Desk models own their cable geometry. Temporary part factories can skip this allocation.
  root.userData.refreshWiring = refresh;
  root.userData.disposeWiring = () => segment.dispose();
  refresh();
}
