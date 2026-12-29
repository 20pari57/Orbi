export function space(canvas) {
  if (!canvas) return;
  const c = canvas.getContext("2d");
  let seed = 84;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    let i = Math.floor(x),
      j = Math.floor(y);
    x -= i;
    y -= j;
    const row = (k) => grid[k & 65535] * (1 - x) + grid[(k + 1) & 65535] * x;
    return row(i + j * 256) * (1 - y) + row(i + j * 256 + 256) * y;
  }
  c.scale(2, 2);
  function planet(x, y, r, ring, hue) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.32);
    const g = c.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.44);
    g.addColorStop(0, "#7565ff99");
    g.addColorStop(1, "#422be000");
    c.fillStyle = g;
    c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    function rings(side) {
      for (let i = 1.22; i < 2.24; i += 0.002) {
        c.beginPath();
        c.ellipse(0, 0, r * i, r * i * 0.185, 0, side, side + Math.PI);
        c.lineWidth = 0.42;
        c.strokeStyle =
          "rgba(195,177,255," +
          (i > 1.92 && i < 1.98
            ? 0.035
            : i > 2.13
              ? 0.08
              : i < 1.44
                ? 0.12
                : 0.44) *
            rand() +
          ")";
        c.stroke();
      }
      for (const i of [1.46, 1.91, 2.12, 2.6]) {
        c.beginPath();
        c.ellipse(0, 0, r * i, r * i * 0.185, 0, side, side + Math.PI);
        c.strokeStyle = i === 1.91 ? "#ffffffdc" : "#beadff99";
        c.lineWidth = i === 1.91 ? 1.3 : 0.6;
        c.shadowBlur = 12;
        c.shadowColor = "#ccbaff";
        c.stroke();
        c.shadowBlur = 0;
      }
    }
    if (ring) rings(Math.PI);
    const tmp = document.createElement("canvas"),
      n = r * 4;
    tmp.width = tmp.height = n;
    const ctx = tmp.getContext("2d"),
      img = ctx.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const a = ((i % n) * 2) / n - 1,
        b = (Math.floor(i / n) * 2) / n - 1,
        z = Math.sqrt(1 - a * a - b * b);
      if (!z) continue;
      let u = a / (z + 0.8),
        v = b - 0.19 * z;
      v += 0.055 * noise(u * 4, v * 8) + 0.012 * noise(u * 20, v * 33);
      const t =
        noise(u * 2, v * 17) * 0.34 +
        noise(u * 6, v * 60) * 0.16 +
        noise(u * 16, v * 210) * 0.09 +
        rand() * 0.04;
      const l = Math.max(0, 0.32 - a * 0.5 - b * 0.82 + z * 0.11);
      const f = l * (0.53 + t) + Math.pow(1 - z, 3) * 0.48;
      const rgb = [9 + 135 * f * f + 55 * f * b, 9 + 105 * f * f, 41 + 193 * f];
      img.data.set([...rgb, 255], 4 * i);
    }
    ctx.putImageData(img, 0, 0);
    c.filter = "hue-rotate(" + hue + "deg)";
    c.drawImage(tmp, -r, -r, r * 2, r * 2);
    c.filter = "none";
    if (ring) rings(0);
    c.restore();
  }
  planet(327, 145, 100, true, 0);
  planet(80, 94, 17, false, -28);
  planet(557, 184, 29, false, 29);
}
