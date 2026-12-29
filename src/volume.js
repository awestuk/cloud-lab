const volumeData = VOLUMES,
  volumeShader = SHADER;
const species = [
  [
    0,
    'Cumulus',
    'A broad, almost level base marks the height where pockets of rising air first saturate. Orbit underneath to see it.',
  ],
  [
    2,
    'Towering cumulus',
    'Look for the tall updraft and cauliflower top. A deep cloud has room for droplets to grow into raindrops.',
  ],
  [
    3,
    'Cumulonimbus',
    'The rising column spreads sideways near the stable top of the troposphere. Rotate above it to see the anvil.',
  ],
  [
    4,
    'Lenticular clouds',
    'Look along the narrow edge. Each smooth lens traces the crest of a wave in a moist layer of air.',
  ],
  [
    5,
    'Layer cloud',
    'Gentle lift over a wide area can make a broad sheet. Try changing the density to see how it blocks sunlight.',
  ],
  [
    6,
    'Cap cloud',
    'Moist air flows over a summit. This view isolates the cloud so you can inspect its shallow profile.',
  ],
  [
    7,
    'Fluctus',
    'You’re looking at a single breaking crest. Wind shear rolls the cloud over itself. Try looking along its axis.',
  ],
];
const shapes = {
  cu: 0,
  clear: 0,
  shower: 2,
  virga: 2,
  storm: 3,
  lens: 4,
  layer: 5,
  steady: 5,
  fog: 5,
  cap: 6,
  wave: 7,
};
const initialView = () => ({ angle: 0.235, pitch: 0.095, zoom: 1, gain: 1, dusk, spin: false });
const vertex =
  '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
function gpuView(cv) {
  const gl = cv.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
  });
  if (!gl || gl.getParameter(gl.MAX_3D_TEXTURE_SIZE) < 272) return;
  let prog = gl.createProgram();
  function attach(type, code) {
    let shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, volumeShader);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  let tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, tex);
  for (let q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
    gl.texParameteri(gl.TEXTURE_3D, q, gl.CLAMP_TO_EDGE);
  for (let q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_3D, q, gl.LINEAR);
  const u = (k) => gl.getUniformLocation(prog, k);
  return {
    load(vox, h) {
      gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 272, 130, h, 0, gl.RED, gl.UNSIGNED_BYTE, vox);
      gl.uniform3f(u('boxSize'), 2, h / 136, 130 / 136);
    },
    draw(v, fast) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u('screen'), cv.width, cv.height);
      for (let k of ['eye', 'rightVec', 'upVec']) gl.uniform3fv(u(k), v[k]);
      gl.uniform1f(u('optics'), v.optics);
      gl.uniform1f(u('gain'), v.gain);
      gl.uniform1f(u('evening'), +v.dusk);
      gl.uniform1f(u('stride'), fast ? 0.019 : 0.0072);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    release() {
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
    },
  };
}
// A smaller CPU ray marcher for browsers without WebGL 2. The same field is sampled in both views.
function cpuView(cv) {
  let vox,
    h,
    c = cv.getContext('2d', { alpha: false });
  return {
    load(data, height) {
      vox = data;
      h = height;
    },
    draw(v, fast) {
      const width = cv.width,
        height = cv.height,
        frame = c.createImageData(width, height),
        out = frame.data;
      let { eye: e, rightVec: r, upVec: u, dusk: night, gain: g } = v;
      const sample = (x, y, z) =>
        x < 0 || y < 0 || z < 0 || x >= 272 || y >= h || z >= 130
          ? 0
          : vox[(x | 0) + 272 * ((z | 0) + 130 * (y | 0))] / 255;
      const xx = e[0] * 462 + 136,
        yy = e[1] * 462 + h / 2,
        zz = e[2] * 462 + 65;
      for (let j = 0, o = 0; j < height; j++)
        for (let i = 0; i < width; i++, o += 4) {
          let a = ((2 * i - width) * v.optics) / Math.min(width, height),
            b = ((height - 2 * j) * v.optics) / Math.min(width, height);
          let x = -e[0] + r[0] * a + u[0] * b,
            y = -e[1] + r[1] * a + u[1] * b,
            z = -e[2] + r[2] * a + u[2] * b;
          let ax = -xx / x,
            bx = (272 - xx) / x,
            ay = -yy / y,
            by = (h - yy) / y,
            az = -zz / z,
            bz = (130 - zz) / z;
          let first = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz)),
            last = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz));
          let R = 0,
            G = 0,
            B = 0,
            tr = 1,
            step = fast ? 3 : 1.25;
          for (let k = first; k < last && tr > 0.006; k += step) {
            let X = xx + x * k,
              Y = yy + y * k,
              Z = zz + z * k,
              d = sample(X, Y, Z);
            if (!d) continue;
            let sh = 0;
            for (let t = 2; t < 104; t *= 1.8)
              sh += t * sample(X - t * 0.7, Y + t * (night ? 0.2 : 1), Z + t * (night ? -0.38 : 0.5));
            let f = Math.exp(-sh * 0.023 * Math.sqrt(g)),
              w = tr * (1 - Math.exp(-d * 0.24 * step * g)),
              l = (Y / h) * 23;
            R += w * ((night ? 42 : 79) + f * (night ? 228 : 180) + l);
            G += w * ((night ? 26 : 104) + f * (night ? 137 : 149) + l);
            B += w * ((night ? 67 : 132) + f * (night ? 54 : 105) + l);
            tr -= w;
          }
          let f = clamp(0.43 + y * 1.3);
          out[o] = R + tr * (night ? 255 - 191 * f : 209 - 170 * f);
          out[o + 1] = G + tr * (night ? 168 - 107 * f : 235 - 126 * f);
          out[o + 2] = B + tr * (night ? 109 + 26 * f : 251 - 56 * f);
        }
      c.putImageData(frame, 0, 0);
    },
    release() {
      vox = null;
    },
  };
}
function openVolume() {
  const startShape = shapes[w.id];
  modal(
    '3D cloud viewer',
    '<div id="viewport"><canvas tabindex="0" aria-label="Cloud volume. Drag or use arrow keys to rotate. Use plus and minus to zoom." id="vc"></canvas><div id="vcWait">Lighting the cloud…</div><div class="vtools"><button id="orbit" title="Auto rotate" aria-label="Auto rotate" aria-pressed="false">' +
      icon('reset', 19) +
      '</button><button id="vlight" title="Sunset" aria-label="Sunset">' +
      icon('sunset', 19) +
      '</button><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button></div></div><div id="volumeControls"><div class="spread"><select id="shape" aria-label="Cloud shape">' +
      species.map(([n, name]) => '<option value="' + n + '">' + name + '</option>').join('') +
      '</select><label>Density <input type="range" min="12" max="220" value="100" id="density"></label><button id="homeView">Reset view</button></div><p id="vExplain"></p><small>Drag to orbit · Pinch or scroll to zoom · Changes here stay in this viewer</small></div>',
    true,
  );
  let dlg = $('modal'),
    cv = $('vc'),
    v = initialView(),
    renderer,
    gpu = true,
    live = false,
    closed = false,
    batch = 0,
    refine,
    raf = 0,
    last = 0;
  dlg.classList.add('volumetric');
  try {
    renderer = gpuView(cv);
  } catch (err) {
    console.warn(err.message);
  }
  if (!renderer) {
    gpu = false;
    let clone = cv.cloneNode();
    cv.replaceWith(clone);
    cv = clone;
    renderer = cpuView(cv);
  }
  function draw(fast = false) {
    if (!live || closed) return;
    let size = cv.getBoundingClientRect(),
      fac = Math.min(devicePixelRatio, (gpu ? (fast ? 568 : 1380) : fast ? 225 : 620) / size.width);
    let ww = Math.round(size.width * fac),
      hh = Math.round(size.height * fac);
    if (!ww || !hh) return;
    if (cv.width !== ww || cv.height !== hh) {
      cv.width = ww;
      cv.height = hh;
    }
    const A = Math.sin(v.angle),
      B = Math.cos(v.angle),
      C = Math.cos(v.pitch),
      D = Math.sin(v.pitch);
    v.eye = [A * C, D, B * C];
    v.rightVec = [B, 0, -A];
    v.upVec = [-A * D, C, -B * D];
    v.optics =
      ((+$('shape').value === 2 || +$('shape').value === 3 ? 0.31 : 0.235) / v.zoom) *
      Math.max(1, (1.48 * hh) / ww);
    renderer.draw(v, fast);
  }
  function move() {
    if (raf || closed) return;
    raf = requestAnimationFrame((now) => {
      raf = 0;
      if (closed) return;
      if (v.spin) v.angle += Math.min(0.075, (now - last) / 1000) * 0.38;
      last = now;
      draw(true);
      clearTimeout(refine);
      if (v.spin) move();
      else refine = setTimeout(() => draw(), 135);
    });
  }
  function sync() {
    $('vlight').setAttribute('aria-pressed', v.dusk);
    $('orbit').setAttribute('aria-pressed', v.spin);
    $('density').value = Math.round(v.gain * 100);
  }
  async function changeShape() {
    let n = +$('shape').value,
      seq = ++batch;
    let message = species.find((row) => row[0] === n)[2];
    if (w.id === 'clear' && n === 0)
      message = 'The valley is clear, so this is a sample cumulus. ' + message;
    if (w.id === 'virga' && n === 2)
      message = 'Here is the cloud that feeds virga. The falling streaks are visible in the valley view.';
    if (w.id === 'fog' && n === 5)
      message =
        'Fog is a layer of cloud touching the ground. This view lifts the layer out of the valley for inspection.';
    $('vExplain').textContent = message;
    $('vcWait').hidden = false;
    live = false;
    try {
      let bin = Uint8Array.from(atob(volumeData[n]), (s) => s.charCodeAt(0));
      let buffer = await new Response(
        new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip')),
      ).arrayBuffer();
      if (closed || batch !== seq) return;
      renderer.load(new Uint8Array(buffer), buffer.byteLength / (272 * 130));
      live = true;
      draw();
      $('vcWait').hidden = true;
    } catch (error) {
      if (!closed) $('vcWait').textContent = 'Please open this file in a recent browser to explore 3D.';
      console.warn(error.message);
    }
  }
  $('shape').value = startShape;
  $('shape').onchange = changeShape;
  $('density').oninput = (e) => {
    v.gain = e.target.value / 100;
    move();
  };
  $('vlight').onclick = () => {
    v.dusk = !v.dusk;
    sync();
    draw();
  };
  $('orbit').onclick = () => {
    v.spin = !v.spin;
    sync();
    move();
  };
  $('homeView').onclick = () => {
    v = initialView();
    sync();
    draw();
  };
  const zoom = (q) => {
    v.zoom = clamp(v.zoom * q, 0.55, 4);
    move();
  };
  $('plus').onclick = () => zoom(1.25);
  $('minus').onclick = () => zoom(0.8);
  cv.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.002));
  };
  const contacts = new Map();
  const distance = () => {
    let [a, b] = contacts.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };
  cv.onpointerdown = (e) => {
    v.spin = false;
    sync();
    cv.setPointerCapture(e.pointerId);
    contacts.set(e.pointerId, e);
  };
  cv.onlostpointercapture = cv.onpointercancel = cv.onpointerup = (e) => contacts.delete(e.pointerId);
  cv.onpointermove = (e) => {
    let a = contacts.get(e.pointerId);
    if (!a) return;
    let d = contacts.size === 2 ? distance() : 0;
    contacts.set(e.pointerId, e);
    if (d > 0) zoom(distance() / d);
    else {
      v.angle -= (e.clientX - a.clientX) * 0.008;
      v.pitch = clamp(v.pitch + (e.clientY - a.clientY) * 0.008, -1.54, 1.54);
      move();
    }
  };
  cv.onkeydown = (e) => {
    let k = e.key;
    if (k === '+' || k === '=') zoom(1.2);
    else if (k === '-') zoom(1 / 1.2);
    else if (k.startsWith('Arrow')) {
      v.angle += k === 'ArrowLeft' ? 0.15 : k === 'ArrowRight' ? -0.15 : 0;
      v.pitch = clamp(v.pitch + (k === 'ArrowDown' ? -0.15 : k === 'ArrowUp' ? 0.15 : 0), -1.54, 1.54);
      move();
    } else return;
    e.preventDefault();
  };
  let resize = new ResizeObserver(() => draw());
  resize.observe(cv);
  dlg.addEventListener(
    'close',
    () => {
      closed = true;
      clearTimeout(refine);
      cancelAnimationFrame(raf);
      resize.disconnect();
      renderer.release();
      dlg.classList.remove('volumetric');
      $('body').replaceChildren();
    },
    { once: true },
  );
  sync();
  changeShape();
}
$('volume').onclick = openVolume;
