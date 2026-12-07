export const socketCount = 4;
export const isStrip = kind => kind === 'stripMaster' || kind === 'stripIndividual';
export const isMonitor = kind => ['monitor24','monitor27','monitor32'].includes(kind);

export function wiringDevices(parts = {}) {
  const devices = Object.entries(parts).filter(([, part]) => part && !part.hidden);
  const ids = predicate => devices.filter(([, part]) => predicate(part.kind)).map(([id]) => id);
  return {strips: ids(isStrip), monitors: ids(isMonitor), laptop: !parts.laptop?.hidden};
}

// Validate same-seat references and allocate each socket and HDMI output at most once.
export function normalizeWiring(value, parts, outletTypes) {
  const {strips, monitors, laptop} = wiringDevices(parts);
  const used = new Set();
  const power = [];
  for (const link of Array.isArray(value?.power) ? value.power : []) {
    if (!link || (!monitors.includes(link.device) && !(laptop && link.device === 'laptop'))) continue;
    if (!strips.includes(link.strip) || !Number.isInteger(link.socket) ||
        link.socket < 0 || link.socket >= socketCount) continue;
    const key = JSON.stringify([link.strip, link.socket]);
    if (used.has(key) || power.some(item => item.device === link.device)) continue;
    used.add(key);
    power.push({device: link.device, strip: link.strip, socket: link.socket});
  }
  const switches = Object.fromEntries(strips.filter(id => Object.hasOwn(value?.switches ?? {}, id)).map(id => {
    const saved = value.switches[id];
    return [id, parts[id].kind === 'stripMaster' ? saved === true :
      Array.from({length: socketCount}, (_, i) => saved?.[i] === true)];
  }));
  const hdmi = laptop && monitors.includes(value?.hdmi) ? value.hdmi : null;
  const supply=[];const ports=outletTypes??['blank','power','blank','blank'];
  const available=ports.flatMap((t,slot)=>t==='power'?[{slot,socket:0},{slot,socket:1}]:[]);
  for(const l of Array.isArray(value?.supply)?value.supply: strips.map((strip,i)=>({...available[i],strip}))){if(l&&strips.includes(l.strip)&&available.some(a=>a.slot===l.slot&&a.socket===l.socket)&&!supply.some(a=>a.strip===l.strip||(a.slot===l.slot&&a.socket===l.socket)))supply.push({strip:l.strip,slot:l.slot,socket:l.socket});}
  return {power, switches, hdmi, supply};
}

export function socketOn(wiring, parts, strip, socket) {
  const setting = Object.hasOwn(wiring.switches, strip) ? wiring.switches[strip] : undefined;
  return parts[strip].kind === 'stripMaster' ? setting === true : setting?.[socket] === true;
}

export function devicePowered(wiring, parts, device) {
  const link = wiring.power.find(item => item.device === device);
  return !!link && socketOn(wiring, parts, link.strip, link.socket);
}

export function toggleSocket(wiring, parts, strip, socket) {
  const on = !socketOn(wiring, parts, strip, socket);
  const settings = {...wiring.switches};
  if (parts[strip].kind === 'stripMaster') wiring.switches = {...settings, [strip]:on};
  else {
    const next = Array.from({length: socketCount}, (_, i) => socketOn(wiring, parts, strip, i));
    next[socket] = on;
    wiring.switches = {...settings, [strip]:next};
  }
}

export function connectPower(wiring, parts, device, strip, socket) {
  if (wiring.power.some(link => link.device !== device && link.strip === strip && link.socket === socket)) return false;
  const next = normalizeWiring({
    ...wiring, power: [{device, strip, socket}, ...wiring.power.filter(link => link.device !== device)]
  }, parts);
  if (!next.power.some(link => link.device === device && link.strip === strip && link.socket === socket)) return false;
  wiring.power = next.power;
  return true;
}
