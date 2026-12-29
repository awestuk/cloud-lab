let tracing = false,
  climbing = false,
  altitude = 0,
  ceiling = 0,
  hold = 0,
  airMax = 0,
  airLast = 0;
const deg = (x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1) + '°C';
// Barometric formula for an environment cooling by 6.5 K/km, anchored at the valley.
function pressureAt(z) {
  return s.pressure * Math.pow(1 - (0.0065 * z) / (273.15 + s.temp), 9.80665 / (287.05 * 0.0065));
}
// Liquid-water pseudoadiabat. Saturation mixing ratio uses hPa for both pressures.
function moistRate(t, z) {
  const e = 6.112 * Math.exp((17.62 * t) / (243.12 + t)),
    r = (0.622 * e) / (pressureAt(z) - e);
  const T = 273.15 + t,
    L = 2.5e6;
  return (9.81 * (1 + (L * r) / (287 * T))) / (1005 + (0.622 * L * L * r) / (287 * T * T));
}
function parcel(z) {
  let temp = s.temp - 0.0098 * Math.min(w.lcl, z);
  for (let h = w.lcl; h < z; h += 40) temp -= Math.min(40, z - h) * moistRate(temp, h);
  return [temp, z >= w.lcl ? temp : Math.min(temp, w.dew - 0.0018 * z)];
}
function traceMode(on) {
  tracing = on;
  $('profile').hidden = !on;
  $('notes').hidden = on;
  $('baseLine').hidden = !on;
  $('follow').setAttribute('aria-pressed', on);
  if (on) {
    station(false);
    airLast = 0;
    hold = 0;
    climbing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    altitude = climbing ? 0 : Math.min(w.lcl, w.lift);
    plotAir();
  } else climbing = false;
}
function plotAir() {
  if (!tracing) return;
  const base = w.lcl,
    wet = w.id !== 'clear',
    limit = !wet
      ? w.lift
      : s.front && w.lcl <= w.broad
        ? w.broad
        : ['lens', 'cap'].includes(w.id)
          ? w.hill
          : w.thermal;
  ceiling = Math.min(limit, base + Math.max(500, Math.min(1500, base * 0.8)));
  if (w.id === 'fog') ceiling = 0;
  const span = Math.max(500, ceiling, base * 1.2);
  const interval = span <= 1000 ? 250 : span <= 2000 ? 500 : span <= 5000 ? 1000 : 2000;
  airMax = Math.ceil(span / interval) * interval;
  let tmin = parcel(airMax)[0],
    tmax = s.temp;
  let x = (t) => 69 + (250 * (t - tmin)) / (tmax - tmin),
    y = (z) => 142 - (128 * z) / airMax;
  let point = (t, z) => x(t) + ',' + y(z);
  let ax = x(parcel(base)[0]),
    ay = y(base);
  let grid = '',
    tc = '#ffb679',
    dc = '#79d9ff',
    sat = '#8af5dc';
  let path = (p, col, dash, width = 2.5) =>
    '<path d="' +
    p +
    '" stroke="' +
    col +
    '" stroke-width="' +
    width +
    '" stroke-linecap="round" fill="none" stroke-dasharray="' +
    dash +
    '"/>';
  let text = (x, y, t, col = '#bfd3e4', anchor = 'end') =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" fill="' + col + '">' + t + '</text>';
  for (let h = 0; h <= airMax; h += interval) {
    grid += text(55, y(h) + 4, h ? fmt(h) : 'Ground');
    grid += path('M65 ' + y(h) + 'H324', '#ffffff30', '2 4', 1);
  }
  for (let j = 0; j <= 3; j++) {
    let a = tmin + ((tmax - tmin) * j) / 3;
    grid += text(x(a), 161, Math.round(a) + '°', '#bfd3e4', 'middle');
  }
  let curves = '';
  for (let j of [0, 1]) {
    let f = (h) => point(parcel(h)[j], h),
      end = Math.min(base, ceiling);
    curves += path('M' + f(0) + 'L' + f(end), j ? dc : tc, j ? '5 4' : 'none');
    if (!wet) curves += path('M' + f(end) + 'L' + f(base), j ? dc : tc, '2 5', 1.5);
  }
  if (ceiling > base) {
    let moist = 'M' + point(parcel(base)[0], base);
    for (let i = 1; i <= 16; i++) {
      let z = base + ((ceiling - base) * i) / 16;
      moist += 'L' + point(parcel(z)[0], z);
    }
    curves += path(moist, sat, 'none', 3);
  }
  let anchor = ax > 187 ? 'end' : 'start',
    pos = ax + (ax > 187 ? -12 : 12);
  let note = wet ? (base ? 'First droplets' : 'Saturated') : 'Needs more lift';
  curves +=
    '<circle cx="' +
    ax +
    '" cy="' +
    ay +
    '" r="6" fill="#12283c" stroke="' +
    sat +
    '" stroke-width="2.5"/>';
  curves += text(pos, ay - 6, note, sat, anchor);
  $('plot').innerHTML =
    grid +
    curves +
    '<g id="tracer"><path id="cursorLine" d="M65 0H324" stroke="#ffffff80"/><circle id="wetDot" r="4.8" fill="' +
    dc +
    '" stroke="#142538" stroke-width="1.5"/><circle id="dryDot" r="5.2" stroke="#142538" stroke-width="1.5"/></g>';
  $('plot').setAttribute(
    'aria-label',
    'Air temperature and dew point meet at ' +
      fmt(base) +
      ' above the ground. ' +
      (wet ? 'Condensation begins here.' : 'The air stops rising at ' + fmt(ceiling) + '.'),
  );
  $('liftZ').max = ceiling;
  $('liftZ').disabled = !ceiling;
  if (!ceiling || altitude >= ceiling) climbing = false;
  altitude = Math.min(altitude, ceiling);
  $('meet').textContent = (wet ? 'Condensation · ' : 'More lift needed · ') + fmt(base);
  $('meet').title = wet ? 'Jump to first droplets' : 'Jump to the highest reachable point';
  $('baseLine').textContent =
    (wet
      ? w.id === 'lens'
        ? 'Slope cloud'
        : base
          ? 'Cloud base'
          : 'Saturated at ground'
      : 'Would condense') +
    ' · ' +
    fmt(base);
  placeLine();
  tracePosition();
}
function placeLine() {
  if (!tracing) return;
  let y = 0.715 - 0.142 * Math.sqrt(w.lcl / 1000);
  if (w.id === 'steady') y = 0.48;
  else if (w.id === 'cap' || w.id === 'lens') y = 0.765 - (s.ridge * 0.089) / 680;
  else if (!w.lcl) y = 0.78;
  $('baseLine').style.top = Math.min(H * y, H - (W <= 760 ? 72 : 113)) + 'px';
}
function tracePosition() {
  if (!tracing) return;
  let [temp, dew] = parcel(altitude),
    sat = altitude >= w.lcl;
  let t0 = parcel(airMax)[0],
    x = (t) => 69 + (250 * (t - t0)) / (s.temp - t0);
  $('tracer').setAttribute('transform', 'translate(0 ' + (142 - (128 * altitude) / airMax) + ')');
  $('dryDot').setAttribute('cx', x(temp));
  $('dryDot').setAttribute('fill', sat ? '#81f3db' : '#ffb679');
  $('wetDot').setAttribute('cx', x(dew));
  $('airP').textContent = Math.round(pressureAt(altitude)) + ' hPa';
  $('airTemp').textContent = deg(temp);
  $('airDew').textContent = deg(dew);
  $('airZ').textContent = fmt(altitude);
  $('liftZ').value = altitude;
  $('liftZ').setAttribute(
    'aria-valuetext',
    fmt(altitude) +
      ' above ground, ' +
      $('airP').textContent +
      ', air ' +
      deg(temp) +
      ', dew point ' +
      deg(dew),
  );
  let label =
    climbing && running ? 'Pause ascent' : altitude >= ceiling ? 'Replay ascent' : 'Continue ascent';
  if ($('ascend').title !== label) {
    $('ascend').title = label;
    $('ascend').setAttribute('aria-label', label);
    $('ascend').innerHTML = icon(climbing ? 'pause' : altitude >= ceiling ? 'reset' : 'play', 16);
  }
  $('ascend').disabled = !ceiling;
  let desc =
    'Lower pressure lets rising air expand. It cools by about 9.8°C per km, closing the gap to its dew point.';
  if (w.id === 'clear')
    desc =
      'Lift stops at ' +
      fmt(ceiling) +
      ', about ' +
      fmt(w.lcl - ceiling) +
      ' short. The dotted lines show what more lift could do. Try adding humidity.';
  else if (!w.lcl)
    desc =
      'The air is already saturated at ground level. Warm it slightly to raise the condensation level.';
  else if (w.id === 'lens')
    desc =
      'Valley air can first condense on the slope at ' +
      fmt(w.lcl) +
      '. A different layer can form the lenses higher up as it rises over wave crests.';
  else if (sat)
    desc =
      altitude === w.lcl
        ? 'The two temperatures meet. Water vapour begins to condense into droplets. This is the cloud base.'
        : 'Condensation releases heat, so the rising air cools more slowly. At this height it cools by about ' +
          (1000 * moistRate(temp, altitude)).toFixed(1) +
          '°C per km.';
  $('airText').textContent = desc;
}
function stepAir(now) {
  if (!tracing || !climbing || !running || $('modal').open) {
    airLast = 0;
    return;
  }
  let dt = airLast ? Math.min(80, now - airLast) : 0;
  airLast = now;
  if (hold > 0) {
    hold -= dt;
    return;
  }
  let z = Math.min(ceiling, altitude + (dt * ceiling) / 7200);
  if (altitude < w.lcl && z >= w.lcl) {
    z = w.lcl;
    hold = 2300;
  }
  altitude = z;
  if (altitude >= ceiling) climbing = false;
  tracePosition();
}
$('follow').onclick = () => traceMode(!tracing);
$('airClose').onclick = () => {
  traceMode(false);
  $('follow').focus({ preventScroll: true });
};
$('ascend').onclick = () => {
  if (altitude >= ceiling) altitude = 0;
  if (!running) {
    playing(true);
    climbing = true;
  } else climbing = !climbing;
  hold = 0;
  tracePosition();
};
$('liftZ').oninput = (e) => {
  climbing = false;
  altitude = +e.target.value;
  hold = 0;
  tracePosition();
};
$('meet').onclick = () => {
  climbing = false;
  altitude = Math.min(ceiling, w.lcl);
  tracePosition();
};
$('airInfo').onclick = () =>
  modal(
    'Why rising air cools',
    '<p>Imagine following a small pocket of air as it rises. Air pressure falls, so the pocket expands and uses some of its energy to push the surrounding air aside. This cools it even without exchanging heat with its surroundings.</p><h3>Before a cloud forms</h3><p>The orange line cools by about 9.8°C per kilometre. The blue dew point falls more slowly, about 1.8°C per kilometre. Their gap closes by about 8°C per kilometre.</p><p>At the ground here, that gap is ' +
      (s.temp - w.dew).toFixed(1) +
      '°C. So this air needs about ' +
      fmt(w.lcl) +
      ' of lift to reach saturation.</p><h3>Inside the cloud</h3><p>Condensation releases heat. The mint line estimates this slower cooling over the first part of the climb in cloud. The calculation uses liquid water, even below freezing, and leaves out ice and mixing with other air.</p><h3>Pressure on the climb</h3><p>Pressure falls from ' +
      s.pressure +
      ' hPa here to about ' +
      Math.round(pressureAt(1000)) +
      ' hPa at 1 km. Try turning the pressure dial while keeping temperature and humidity fixed. The line inside cloud changes slightly, while the estimated height of first condensation stays the same.</p><h3>What about the surrounding air?</h3><p>The standard atmosphere gets about 6.5°C cooler per kilometre in the lower atmosphere. Local conditions can differ. The graph follows one rising pocket. The sky is an illustration and the graph gives the height scale.</p><br><a target="_blank" rel="noopener" href="https://web.ics.purdue.edu/~dchavas/teaching/interactive/cloud-formation.html">More on cloud formation at Purdue ↗</a>',
  );
