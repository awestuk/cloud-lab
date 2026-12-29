const canvas = $('sky'),
  ctx = canvas.getContext('2d'),
  clouds = assets.map((src) => Object.assign(new Image(), { src }));
let W,
  H,
  scale,
  drift = 0,
  miles = 0,
  gauge = 0,
  history = [],
  sample = 0,
  requestLand = true,
  focusX = 0,
  baseY = 0;
const rem = (x, p) => ((x % p) + p) % p;
function fit() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  scale = Math.min(devicePixelRatio, 2);
  canvas.width = W * scale;
  canvas.height = H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
let dusk = false,
  lit = [],
  thumbs = {};
function colourClouds() {
  if (lit.length || !clouds.every((im) => im.width)) return;
  lit = clouds.map((im) => {
    let v = document.createElement('canvas');
    v.width = im.width;
    v.height = im.height;
    let k = v.getContext('2d');
    k.drawImage(im, 0, 0);
    let frame = k.getImageData(0, 0, v.width, v.height),
      data = frame.data;
    for (let j = 0; j < data.length; j += 4) {
      if (!data[j + 3]) continue;
      let x = ((j / 4) % v.width) / v.width,
        y = Math.floor(j / 4 / v.width) / v.height;
      let f = clamp((data[j] - 119) / 134),
        l = clamp(0.71 * f + 0.4 * (1 - x) + 0.39 * Math.pow(y, 4) - 0.12);
      let hot = clamp((l - 0.54) * 2.4),
        haze = clamp((0.97 - data[j + 3] / 255) * 2);
      data[j] = 59 + 170 * l + 68 * hot + 80 * haze;
      data[j + 1] = 50 + 60 * l + 73 * hot + 35 * haze;
      data[j + 2] = 91 + 54 * l - 20 * hot - 21 * haze;
    }
    k.putImageData(frame, 0, 0);
    return v;
  });
}
function preview(key) {
  if (thumbs[key]) return thumbs[key];
  let v = document.createElement('canvas');
  v.width = 480;
  v.height = 204;
  let orig = [s, w, W, H, flow, dusk, gauge, drift, land, lc];
  W = v.width;
  H = v.height;
  flow = dusk = false;
  drift = 0.115;
  s = preset(key);
  w = weather(s);
  if (s.ridge !== orig[0].ridge) {
    land = document.createElement('canvas');
    lc = land.getContext('2d');
    requestLand = true;
  }
  paint(v.getContext('2d'), true);
  [s, w, W, H, flow, dusk, gauge, drift, land, lc] = orig;
  return (thumbs[key] = v.toDataURL('image/jpeg', 0.88));
}
function paint(c = ctx, thumb = false) {
  if (requestLand) {
    buildLand(s.ridge);
    requestLand = false;
  }
  let id = w.id,
    t = elapsed,
    wet = w.rate > 0,
    mobile = W < 740,
    layer = id === 'layer' || id === 'steady',
    dark = id === 'storm' || id === 'steady';
  let ybase = H * (0.715 - 0.142 * Math.sqrt(w.base / 1000)),
    mid = W * (mobile ? 0.53 : 0.606),
    unit = Math.min(W * (mobile ? 0.88 : 0.62), H * 1.41);
  let depth = clamp(w.depth / 2000);
  let sky = grad(
    c,
    0,
    0,
    H * 0.84,
    dark
      ? ['#40516b', '#687e93', '#aabac2', '#ebdfc8']
      : layer || id === 'fog'
        ? ['#6080a0', '#97b7ca', '#c7d6d8', '#f9ebd5']
        : ['#2167a8', '#4b9cd9', '#83c3eb', '#b4e0ef', '#ffefcf'],
  );
  if (dusk) {
    colourClouds();
    sky = grad(
      c,
      0,
      0,
      H * 0.82,
      layer || id === 'fog'
        ? ['#363957', '#755c79', '#ca8f91', '#ffd0a0']
        : ['#202957', '#504784', '#9e6099', '#e67b89', '#ffab65', '#ffe99e'],
    );
  }
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  function blob(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, '#fff6d000');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (dusk && !layer && id !== 'fog') {
    let X = W * (mobile ? 0.34 : 0.406),
      Y = H * 0.692;
    blob(X, Y, H * 0.62, '#ff942b9c');
    blob(X, Y, H * 0.27, '#ffdf70ee');
    blob(X, Y, H * 0.107, '#fff6aafa');
    c.fillStyle = '#fffee2';
    c.beginPath();
    c.arc(X, Y, H * 0.033, 0, 7);
    c.fill();
  } else if (!dark) blob(W * 0.08, H * 0.52, W * 0.62, '#fff6bf44');
  function puff(n, x, y, b, h, a = 1, br = 1, skew = 0) {
    let im = (dusk && lit.length ? lit : clouds)[n];
    if (!im.width) return;
    c.save();
    c.globalAlpha = clamp(a);
    c.translate(x, y);
    if (br !== 1) c.filter = 'brightness(' + br + ')';
    c.transform(1, 0, -skew, 1, 0, 0);
    c.drawImage(im, -b / 2, -h * (1 - (0.104 * im.width) / 2 / im.height), b, h);
    c.restore();
  }
  if (!layer && !['clear', 'lens', 'cap', 'fog', 'wave'].includes(id)) {
    for (let j = 0; j < 10; j++) {
      let k = j * 13.72,
        x = (rem(j * 0.417 + miles * 0.00013, 1.3) - 0.15) * W,
        z = 0.077 + 0.12 * (1 + Math.sin(k)) * 0.5;
      if (Math.abs(x / W - 0.55) > 0.18)
        puff(
          j % 2,
          x,
          H * (0.7 - 0.024 * Math.sin(k) - 0.026 * Math.sqrt(w.base / 1000)),
          z * W,
          H * (0.067 + 0.032 * Math.cos(k)),
          0.67,
        );
    }
  }
  function drawLand() {
    c.save();
    if (w.waves) {
      c.translate(-0.448 * W, 0);
      c.scale(1.448, 1);
    }
    if (dusk) c.filter = 'brightness(.76) saturate(.58) hue-rotate(22deg)';
    c.drawImage(land, 0, 0, W, H);
    c.restore();
  }
  if (s.ridge) {
    c.save();
    c.beginPath();
    c.rect(0, 0, W, 0.774 * H);
    c.clip();
    drawLand();
    c.restore();
  }
  let center = mid;
  if (w.local) center = W * (rem(0.6 + drift, 1.46) - 0.14);
  if (id === 'virga') center = W * (0.555 + 0.044 * Math.sin(miles * 0.005));
  let cycle = W * 1.46,
    at = W * 0.605;
  if (w.local || id === 'virga') {
    let hit = clamp(1 - Math.abs(at - center - W * 0.0008 * s.wind) / (0.15 * W));
    gauge = w.rate * clamp(hit * 1.65) * (0.91 + 0.09 * Math.cos(2 * t));
  } else gauge = w.rate;
  if (id === 'cu') {
    let x = mid + W * 0.032 * Math.sin(miles * 0.007),
      a = clamp(0.38 + depth * 2),
      size = unit * (0.52 + 0.54 * depth);
    focusX = x;
    puff(
      1,
      W * (0.075 + 0.064 * Math.sin(0.009 * miles)),
      ybase - H * 0.055,
      unit * 0.73,
      H * (mobile ? 0.14 : 0.252),
      a * 0.94,
    );
    puff(
      0,
      W * (1.014 + 0.06 * Math.sin(miles * 0.015)),
      ybase + H * 0.02,
      unit * 0.64,
      H * (mobile ? 0.17 : 0.282),
      a * 0.94,
    );
    puff(
      1,
      W * (0.275 + 0.053 * Math.sin(0.015 * miles)),
      ybase + H * 0.023,
      unit * 0.32,
      H * 0.117,
      a * 0.77,
    );
    puff(1, x + size * 0.21, ybase + H * 0.004, size * 0.76, H * (0.116 + 0.082 * depth), a);
    puff(
      0,
      x - size * 0.036,
      ybase,
      size,
      Math.min(ybase * 1.03, H * ((mobile ? 0.21 : 0.28) + 0.448 * depth + 0.009 * Math.sin(t * 0.68))),
      a,
      1,
      s.shear * 0.0024,
    );
  } else if (w.local || id === 'virga') {
    for (let x of [center - cycle, center, center + cycle]) {
      if (x < -0.45 * W || x > 1.45 * W) continue;
      let y = ybase;
      if (id === 'virga') {
        seed = 729;
        for (let j = 0; j < 590; j++) {
          let p = (random() - 0.5) * 2,
            r = H * (0.18 + 0.049 * Math.sin(10 * p + t * 0.35) + 0.05 * random()) * (1 - p * p * 0.74);
          let lx = x + p * 0.122 * W,
            d = (W * (0.01 + s.wind * 0.0018) * r) / (H * 0.19);
          let g = grad(
            c,
            x,
            y,
            y + r,
            dusk ? ['#ffbb7190', '#ffa37638', '#ffa07100'] : ['#424f6d39', '#5d728f26', '#7387a000'],
          );
          c.strokeStyle = g;
          c.lineWidth = random() * 2.5 + 0.4;
          c.beginPath();
          c.moveTo(lx, y - 12);
          c.bezierCurveTo(lx + d * 0.05, y + r * 0.34, lx + d * 0.35, y + r * 0.77, lx + d, y + r);
          c.stroke();
        }
      } else
        for (let j = 0; j < 60; j++) {
          let p = (j - 30) / 30,
            r = H * (id === 'virga' ? 0.11 + 0.2 * Math.abs(Math.cos(j * 1.45)) : 0.94) - p * p * H * 0.11;
          let g = grad(c, x, y, y + r, ['#334a6460', '#5166792c', '#64738600']);
          let lx = x + p * 0.138 * W;
          poly(
            c,
            [lx - W * 0.012, y - 14, lx + W * 0.012, y - 14, lx + W * 0.045, y + r, lx + W * 0.032, y + r],
            g,
          );
        }
      puff(
        id === 'storm' ? 3 : 2,
        x,
        y,
        Math.min(W * 1.05, H * (id === 'storm' ? 1.45 : 1.05)),
        y * (id === 'storm' ? 1.09 : 0.99),
        1,
        id === 'storm' ? 0.75 : 0.94,
        s.shear * 0.0028,
      );
      puff(1, x + cycle * 0.48, y + 5, W * 0.38, H * 0.175, 0.89);
      if (id === 'storm' && rem(t, 6.5) < 0.17 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        c.save();
        c.shadowColor = 'white';
        c.shadowBlur = 18;
        c.strokeStyle = '#f4f6ff';
        c.lineWidth = 2;
        c.beginPath();
        for (let j = 0; j < 17; j++)
          c.lineTo(x + W * 0.016 * Math.sin(j * 17) + j * 2, y + ((H * 0.87 - y) * j) / 16);
        c.stroke();
        c.restore();
      }
    }
  } else if (layer) {
    let y = id === 'steady' ? H * 0.48 : ybase;
    c.fillStyle = grad(
      c,
      0,
      0,
      y,
      dusk ? ['#343150', '#67506b', '#94677200'] : ['#516781', dark ? '#627386' : '#93aabd', '#b4c0c800'],
    );
    c.fillRect(0, 0, W, y);
    for (let j = 0; j < 6; j++)
      puff(
        5,
        W * (rem(j * 0.37 + miles * 0.00024, 2) - 0.5),
        y * 0.53 + H * 0.1 * Math.sin(j),
        W * 1.4,
        H * 0.64,
        0.28,
        0.89,
      );
    for (let j = 0; j < 9; j++) {
      let x = W * (rem(j * 0.448 + miles * 0.00055, 1.8) - 0.4);
      puff(5, x, y + H * 0.035 * Math.sin(j * 13), W * 0.83, H * 0.44, 0.91, dark ? 0.63 : 0.85);
    }
  } else if (id === 'cap' || id === 'lens') {
    let y = H * (0.748 - (s.ridge * 0.089) / 680);
    if (id === 'cap') puff(6, W * (w.waves ? 0.437 : 0.609), y + H * 0.026, unit * 0.78, H * 0.165, 0.97);
    if (id === 'lens') {
      puff(6, W * 0.437, y + H * 0.023, W * 0.188, H * 0.068, 0.88);
      for (let j = 0; j < 3; j++) {
        let x = 0.474 + j * 0.215,
          fade = clamp((s.rh - 42) / 21 + 0.31 - j * 0.106, 0.22, 1);
        let z = 1 - j * 0.14;
        puff(
          4,
          W * x,
          y - H * (0.055 - 0.038 * j) + H * 0.002 * Math.sin(t + j),
          W * 0.244 * z,
          Math.min(H * 0.158, W * 0.12) * z,
          fade,
        );
      }
    }
  } else if (id === 'wave') {
    let r = Math.min(W * 0.144, H * 0.22);
    for (let i = -2; i < W / r + 3; i++) {
      let x = (i + rem(miles * 0.0045, 1)) * r,
        y = ybase + H * 0.013 * Math.sin(i * 2.14 + t * 0.12);
      puff(
        7 + Math.abs(i % 2),
        x,
        y,
        r * 1.71,
        r * (1 + 0.12 * Math.sin(i * 4.6 + t * 0.4)),
        0.92,
        1,
        0.052 * Math.sin(t * 0.6),
      );
    }
  }
  baseY = ybase;
  c.save();
  if (s.ridge) {
    c.beginPath();
    c.rect(0, 0.773 * H, W, H * 0.23);
    c.clip();
  }
  drawLand();
  c.restore();
  if (dusk) {
    c.fillStyle = grad(c, 0, H * 0.65, H, ['#351f5900', '#49255321', '#15182c77', '#121427bd']);
    c.fillRect(0, 0, W, H);
  }
  if (wet) {
    c.fillStyle = dark ? '#1b2c4459' : '#33527724';
    c.fillRect(0, 0, W, H);
    if (w.local) {
      let g = c.createLinearGradient(center - 0.23 * W, 0, center + 0.23 * W, 0);
      g.addColorStop(0, '#69829600');
      g.addColorStop(0.56, '#7d96ada6');
      g.addColorStop(1, '#69829600');
      c.fillStyle = g;
      c.fillRect(center - 0.23 * W, ybase, W * 0.46, H - ybase);
    }
    seed = 14;
    c.lineCap = 'round';
    c.strokeStyle = '#e4f5ff91';
    c.lineWidth = (w.snow ? 2.6 : 1.05) * (thumb ? 0.45 : 1);
    c.beginPath();
    for (let j = 0; j < (w.local ? 640 : id === 'virga' ? 310 : id === 'layer' ? 570 : 1600); j++) {
      let y = id === 'steady' ? H * 0.35 : ybase - 5;
      let u = rem(random() + t * (w.snow ? 0.24 : 1.42) * (0.6 + random()), 1),
        p = random() - 0.5;
      let x = (layer ? W * 0.5 : center) + p * W * (layer ? 1.4 : 0.273) + s.wind * 0.002 * W * u;
      let yy = y + u * H * (id === 'virga' ? 0.24 * (1 - p * p * 3) : 1);
      if (w.snow) x += Math.sin(u * 6 + j) * 7;
      c.moveTo(x, yy);
      c.lineTo(x + (w.snow ? 0 : s.wind * 0.046), yy + (w.snow ? 1 : id === 'layer' ? 4 : 9));
    }
    c.stroke();
  }
  if (id === 'fog') {
    c.fillStyle = grad(c, 0, 0.32 * H, H, ['#e4edf300', '#ebf2f5de', '#e5edf3f8', '#f5f2e9c0']);
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++)
      puff(5, rem(i * 0.34 + miles * 0.0005, 1.7) * W - 0.4 * W, 0.91 * H, W * 0.8, 0.37 * H, 0.27);
  }
  if (!wet && id !== 'fog') {
    for (let i = 0; i < 6; i++) {
      let x = W * (0.786 + i * 0.021 + 0.048 * Math.cos(t * 0.12)),
        y = H * ((id === 'lens' ? 0.614 : 0.505) + Math.abs(i - 2) * 0.018) + 5 * Math.sin(i * 1.4 + t),
        r = (3 + (i % 3)) * Math.min(W / 850, 1);
      c.strokeStyle = '#1b384dc2';
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(x - r, y - 2);
      c.quadraticCurveTo(x - r * 0.2, y - 2, x, y + 0.65 * Math.cos(t * 4 + i));
      c.quadraticCurveTo(x + r * 0.2, y - 2, x + r, y - 2);
      c.stroke();
    }
  }
  if (flow) {
    c.save();
    for (let j = 0; j < 6; j++) {
      let z = 0.71 - j * 0.081,
        points = [],
        v = s.wind + (s.shear * j) / 5;
      function height(x) {
        let m = 0;
        if (w.waves) {
          let rise = 0.75 - (s.ridge * 0.089) / 680,
            dx = x - 0.474;
          let fall = 0.5 - 0.5 * Math.cos((dx * 2 * Math.PI) / 0.215);
          let dy =
            dx < 0 ? (1 - Math.exp(-((dx / 0.148) ** 2))) * (0.78 - rise) : fall * 0.111 + dx * 0.176;
          return H * (rise - 0.094 + dy - (j - 1) * 0.065);
        }
        if (s.ridge)
          m =
            (0.085 + s.ridge * 0.000126) * Math.exp(-(((x - 0.6) / 0.178) ** 2)) +
            (x > 0.6 ? Math.sin((x - 0.6) * 30) * 0.042 : 0);
        else if (s.front) m = x * 0.245;
        else m = s.heat * 0.0019 * Math.exp(-(((x - 0.56) / 0.119) ** 2));
        return H * (z - m * (1 - j * 0.11));
      }
      c.strokeStyle = '#0d4b684d';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 161; i++) c.lineTo((i * W) / 160, height(i / 160));
      c.stroke();
      c.lineWidth = 1.45;
      c.strokeStyle = '#f5ffffd9';
      c.setLineDash([12, 14]);
      c.lineDashOffset = -t * v * 1.8;
      c.stroke();
      c.setLineDash([]);
      for (let i = 0; i < 4; i++) {
        let x = rem(t * 0.0014 * v + i * 0.25 + j * 0.031, 1);
        c.save();
        c.translate(W * x, height(x));
        c.rotate(Math.atan2(height(x + 0.01) - height(x), 0.01 * W));
        poly(c, [-6, -4, 5, 0, -6, 4, -3, 0], '#fff');
        c.restore();
      }
    }
    c.restore();
  }
  if (thumb) return;
  $('marker').style.left = (w.local || id === 'virga' ? 60.5 : 0) + '%';
  $('marker').hidden = !w.local && id !== 'virga';
}
let prev = 0;
function frame(now) {
  if (now - prev < 26) {
    requestAnimationFrame(frame);
    return;
  }
  let dt = Math.min(0.08, (now - prev) / 1000);
  prev = now;
  stepAir(now);
  if (running && !$('modal').open && !document.hidden) {
    elapsed += dt;
    miles += dt * s.wind;
    drift += dt * (0.046 + s.wind * 0.0016);
    paint();
    sample += dt;
    if (sample >= 0.2) {
      sample -= 0.2;
      history.push(gauge);
      if (history.length > 150) history.shift();
      reading();
    }
  }
  requestAnimationFrame(frame);
}
