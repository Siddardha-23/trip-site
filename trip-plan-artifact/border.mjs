// Approximate US-Mexico border, used only to show each stop's straight-line
// distance to it. Good to about a mile; not survey data.
// West to east: Pacific coast -> Colorado River -> along Arizona's border.
export const BORDER = [
  [32.5343, -117.1235], [32.5434, -117.0292], [32.5526, -116.938], [32.5765, -116.6275],
  [32.6175, -116.19], [32.6659, -115.4968], [32.7187, -114.7191],
  [32.4863, -114.8137], [31.8795, -112.8174], [31.3337, -111.0675], [31.3322, -110.9395], [31.334, -109.5],
];

// Miles from a point to the nearest part of the border line.
export function borderMiles(lat, lng) {
  const k = Math.cos((lat * Math.PI) / 180), R = 3958.8;
  const p = (la, ln) => [((ln - lng) * Math.PI / 180) * k * R, ((la - lat) * Math.PI / 180) * R];
  let best = Infinity;
  for (let i = 0; i < BORDER.length - 1; i++) {
    const [ax, ay] = p(...BORDER[i]), [bx, by] = p(...BORDER[i + 1]);
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}
