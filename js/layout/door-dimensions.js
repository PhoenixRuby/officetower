export function doorDimensions(width) {
  const jamb = Math.min(.14, width / 8);
  return {jamb, leafWidth: width / 2 - jamb - .004, hingeDepth: .06};
}
