export function chairSettings(part={}) {
  return {
    headrest:part.headrest!==false,
    seatHeight:Number.isFinite(part.seatHeight)?Math.max(.42,Math.min(.55,part.seatHeight)):.49
  };
}

