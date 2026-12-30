export function checkTreeHit(bird, tr) {
  const bx = bird.x;
  const by = bird.y;
  const br = bird.radius;
  const hw = tr.w * 0.45;
  const l = tr.x - hw;
  const r = tr.x + hw;
  const topB = tr.gapY - tr.gapH * 0.5;
  const botT = tr.gapY + tr.gapH * 0.5;
  const hit = (rx, ry, rw, rh) => {
    const cx = Math.max(rx, Math.min(bx, rx + rw));
    const cy = Math.max(ry, Math.min(by, ry + rh));
    return ((bx - cx) ** 2 + (by - cy) ** 2) < br * br;
  };
  return hit(l, -100, r - l, topB + 100) || hit(l, botT, r - l, tr.height - botT);
}
