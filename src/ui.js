const uk = {
  cu: [
    'Very common',
    'Look inland on a sunny morning. Small puffs often build as the ground warms towards lunchtime.',
    'clouds/low-level-clouds',
  ],
  shower: [
    'Common',
    'Watch the horizon on a day of sunshine and showers. You can often see dark shafts under one tower and blue sky beside it.',
    'rain/rain-and-showers',
  ],
  steady: [
    'Common',
    'Passing Atlantic fronts often bring a solid grey sky with long spells of rain across a wide area.',
    'rain/rain-and-showers',
  ],
  layer: [
    'Common',
    'A familiar grey blanket, especially when moist air moves over cool ground or sea. Look for low bases brushing the hills.',
    'clouds/low-level-clouds',
  ],
  storm: [
    'Occasional',
    'UK storms are possible year-round. The most severe ones tend to follow hot, humid summer weather.',
    'thunder-and-lightning',
  ],
  fog: [
    'Seasonal',
    'Look into sheltered valleys on calm autumn and winter mornings. Cold air pools in hollows overnight.',
    'fog',
  ],
  cap: [
    'Local to hills',
    'Look for a summit wearing a cloud hat in a moist wind. Cross Fell in Cumbria has a famous example called the Helm.',
    'wind/helm-wind',
  ],
  lens: [
    'Unusual',
    'Look downwind of upland ridges when strong winds blow across them. A smooth lens can stay in place even in a gale.',
    'clouds/unusual-cloud-formations',
  ],
  wave: [
    'Extremely rare',
    'Look for a row of breaking curls along a cloud’s upper edge. The wave pattern can disappear in minutes.',
    'clouds/unusual-cloud-formations/kelvin-helmholtz',
  ],
  virga: [
    'Sometimes visible',
    'Look for streaks that fade before reaching the horizon. Low sunlight from the side helps them stand out against darker sky.',
    'clouds/unusual-cloud-formations',
  ],
};
const spot = (k) => icon('pin', 14) + 'UK · ' + uk[k][0];
function spotting(k) {
  let a = uk[k],
    back = $('modal').open;
  modal(
    guideData[k][0] + ' in the UK',
    '<p>' +
      spot(k) +
      '</p><h3>Where to look</h3><p>' +
      a[1] +
      '</p><h3>How to read the labels</h3><p>These are broad spotting tips for the UK. They describe how often you might recognise a formation, which varies with season, terrain and your view of the sky. They are not measured national frequencies.</p><br><a href="https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/' +
      a[2] +
      '" target="_blank" rel="noopener">Read more at the Met Office ↗</a>' +
      (back ? '<br><br><button class="textlink" onclick="library()">Back to field guide</button>' : ''),
  );
}
const paths = {
  barometer:
    'M4 19a10 10 0 1 1 16 0H4ZM12 6v2M6 10l1.5 1m10.5-1-6 5M13.5 15a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  rise: 'M3 20h18M7 16V5m-4 4 4-4 4 4m6 7V3m-4 4 4-4 4 4',
  cube: 'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5m-10 5v10',
  pin: 'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  sunset: 'M2 18h20M6 21h12M6 15a6 6 0 0 1 12 0M2 14h1m18 0h1M5 8 3 6m16 2 2-2M12 5V2',
  cloud: 'M5 16a4.5 4.5 0 1 1 .4-9A6.2 6.2 0 0 1 17 8a4 4 0 1 1 1.5 8H9m-6 3h11m-6 3h10',
  reset: 'M3 4v6h6M3.5 10a8.6 8.6 0 1 1 1 7',
  book: 'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
  wind: 'M2 8h9a3 3 0 1 0-3-3M4 12h15a3 3 0 1 0-3-3M2 16h11a3 3 0 1 1-3 3',
  therm: 'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0M12 11v7M17 5h3m-3 4h2',
  drop: 'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0C19 10 14 6 12 2ZM8 15q0 3 3 3',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  shear: 'M3 7h18m-4-4 4 4-4 4M3 17h12m-4-4 4 4-4 4',
  mountain: 'm1 20 9-16 5 9 3-5 6 12H1ZM6 12l3-1 2 2 2-3m2 3 2 4',
  front: 'M2 11q5-6 10 0t10 0M3 10Q3 3 9 8m3 3 1 5 4-2M2 17q4-3 7 0t8 1',
  pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
  play: 'm7 4 12 8-12 8z',
  sliders: 'M2 7h4m4 0h12M2 17h12m4 0h4M6 4h4v6H6zM14 14h4v6h-4z',
  rain: 'M6 14a4.5 4.5 0 0 1 0-9 6 6 0 0 1 11 3 3.5 3.5 0 1 1 1 7m-9-2-1 4m5-4-2 8m6-4-1 4',
  base: 'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6H6ZM3 20h18',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M11 11h1v6h1M12 7v.5',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'm6 15 6-6 6 6',
  x: 'm6 6 12 12M6 18 18 6',
  tick: 'm4 13 5 5L20 6',
};
function icon(k, size = 20) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (k === 'pause' || k === 'play' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="' +
    (k === 'cloud' ? 1.65 : 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
for (let [k, n, m] of [
  ['follow', 'rise', 16],
  ['volume', 'cube', 16],
  ['book', 'book'],
  ['light', 'sunset'],
  ['flow', 'wind'],
  ['ridge', 'mountain', 28],
  ['front', 'front', 28],
  ['atitle', 'sliders', 18],
  ['wtitle', 'mountain', 19],
])
  $(k).insertAdjacentHTML('afterbegin', icon(n, m));
$('read').insertAdjacentHTML('beforeend', icon('up', 16));
$('dewt').innerHTML = icon('drop', 15) + 'Dew point';
$('baset').innerHTML = icon('base', 15) + 'Cloud base';
$('prect').innerHTML = icon('rain', 15) + 'Precipitation';
function arc(d) {
  return 50 + Math.sin((d * Math.PI) / 180) * 46 + ',' + (50 - Math.cos((d * Math.PI) / 180) * 46);
}
let marks = '';
for (let i = 0; i <= 30; i++)
  marks +=
    '<path transform="rotate(' +
    (-135 + i * 9) +
    ' 50 50)" d="M50 10v' +
    (i % 5 === 0 ? 4.5 : 2.7) +
    '" stroke="' +
    (i % 5 === 0 ? '#a9bece' : '#688294') +
    '" stroke-width="1.2"/>';
function dial(k, n, lo, hi, unit, col, ico, help) {
  let box = document.createElement('div');
  box.className = 'dial';
  box.id = 'box' + k;
  box.style.setProperty('--tone', col);
  box.innerHTML =
    '<div class="control" tabindex="0" aria-label="' +
    n +
    '" aria-valuemin="' +
    lo +
    '" aria-valuemax="' +
    hi +
    '" role="slider" aria-orientation="vertical"><svg viewBox="0 0 100 100">' +
    marks +
    '<path d="M' +
    arc(-135) +
    ' A46 46 0 1 1 ' +
    arc(135) +
    '" fill="none" stroke="#0c1722" stroke-width="4.5"/><path class="glow" d="M' +
    arc(-135) +
    ' A46 46 0 1 1 ' +
    arc(135) +
    '" stroke="' +
    col +
    '" fill="none" stroke-linecap="round" stroke-width="3.5" pathLength="100"/></svg><div class="knob"><b></b></div></div><output></output><button title="How ' +
    n.toLowerCase() +
    ' works" class="label">' +
    icon(ico, 16) +
    n +
    '</button>';
  $('dials').append(box);
  let el = box.firstChild;
  box.querySelector('button').onclick = () =>
    modal(n, '<p>' + help + '</p><h3>Right now · ' + s[k] + unit + '</h3><p>' + purpose(w.id) + '</p>');
  let drag;
  el.onpointerdown = (e) => {
    e.preventDefault();
    el.focus({ preventScroll: true });
    drag = { x: e.clientX, y: e.clientY, v: s[k] };
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = (e) => {
    if (!drag) return;
    let diff = drag.y - e.clientY + e.clientX - drag.x;
    if (Math.abs(diff) > 2 || drag.moved) {
      drag.moved = true;
      set(k, Math.round(clamp(drag.v + (diff * (hi - lo)) / (e.shiftKey ? 680 : 164), lo, hi)));
    }
  };
  el.onpointerup = (e) => {
    if (!drag) return;
    if (!drag.moved) {
      let r = el.getBoundingClientRect(),
        x = e.clientX - r.x - r.width / 2,
        y = e.clientY - r.y - r.height / 2;
      if (Math.hypot(x, y) > r.width * 0.18)
        set(k, Math.round(lo + (hi - lo) * clamp(0.5 + (Math.atan2(x, -y) * 180) / Math.PI / 270)));
      else box.querySelector('button').click();
    }
    drag = null;
  };
  el.onlostpointercapture = () => (drag = null);
  el.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      set(k, clamp(s[k] - Math.sign(e.deltaY) * (e.shiftKey ? 1 : 2), lo, hi));
    },
    { passive: false },
  );
  el.onkeydown = (e) => {
    let v = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1,
      PageUp: 10,
      PageDown: -10,
      Home: -999,
      End: 999,
    }[e.key];
    if (v) {
      e.preventDefault();
      set(k, clamp(s[k] + v, lo, hi));
    }
  };
}
knobs.forEach((a) => dial(...a));
function set(k, v) {
  let d = v - s[k];
  if (!d) return;
  if (k === 'temp') {
    s.rh = humidityAfterTemperature(s.temp, s.rh, v);
  }
  s[k] = v;
  refresh(k, d);
}
let step,
  completed = false;
function nextStep() {
  if (!guide) return;
  let target = preset(guide),
    order = [
      'front',
      'ridge',
      'temp',
      ...Object.keys(guideData[guide][3]),
      'rh',
      'heat',
      'stable',
      'wind',
      'shear',
    ];
  if (guide === 'layer' && s.front) return 'front';
  if (guide === 'shower' && w.id === 'virga') return 'rh';
  for (let k of order) if (s[k] !== target[k] && weather({ ...target, [k]: s[k] }).id !== guide) return k;
  return order.find((k) => s[k] !== target[k]);
}
function updateNotes() {
  let id = w.id,
    active = guide && id !== guide,
    goal = guideData[guide];
  if (guide === 'layer' && s.front) active = true;
  if (guide && !active) {
    completed = true;
    guide = null;
    goal = null;
    change = '';
  }
  step = nextStep();
  document.querySelectorAll('.target').forEach((el) => el.classList.remove('target'));
  $('kind').textContent = nameOf(id);
  $('uk').hidden = !uk[id] || active || (id === 'layer' && s.front);
  if (uk[id]) {
    $('uk').innerHTML = spot(id);
    $('uk').onclick = () => spotting(id);
  }
  $('status').innerHTML =
    '<i class="dot"></i>' +
    (active
      ? 'Guide · ' + (guide === 'steady' ? 'Steady rain' : goal[0])
      : completed
        ? 'Challenge complete'
        : running
          ? 'Live observation'
          : 'Sky paused');
  $('more').innerHTML = icon(active ? 'x' : 'info', 19);
  $('more').title = active ? 'End guide' : 'How this sky works';
  $('more').setAttribute('aria-label', $('more').title);
  $('more').onclick = active
    ? () => {
        guide = null;
        change = '';
        updateNotes();
      }
    : details;
  $('desc').textContent = change || purpose(id);
  $('goal').hidden = !active;
  if (active) {
    let target = preset(guide)[step];
    let text =
      step === 'front'
        ? (target ? 'Switch on' : 'Turn off') + ' the weather front'
        : step === 'ridge'
          ? target
            ? 'Raise mountains to ' + fmt(target)
            : 'Remove the mountains'
          : (target > s[step] ? 'Raise ' : 'Lower ') +
            fields[step][1].toLowerCase() +
            ' to ' +
            target +
            fields[step][4];
    $(step === 'front' ? 'frontEnv' : step === 'ridge' ? 'mountEnv' : 'box' + step).classList.add(
      'target',
    );
    $('goal').textContent = text;
    let reasons = {
      ridge: target
        ? 'A ridge forces moving air uphill. As the air rises, it cools and can form a cloud.'
        : 'Remove the ridge to isolate what heating and wind do over level ground.',
      front: target
        ? 'A weather front lifts air over a wide area. With enough moisture this can give hours of steady precipitation.'
        : 'Take away the front so local heating or hills can shape the clouds.',
      temp: 'Return to a mild surface temperature so water can reach the valley as rain.',
      rh:
        target > s.rh
          ? 'Add vapour to bring the dew point closer to the air temperature. The cloud base will drop.'
          : 'Drier air raises the cloud base. Falling drops will have a longer journey through air that can evaporate them.',
      heat:
        target > s.heat
          ? 'Heat the ground to send bubbles of warm air higher. They cool as they expand and can grow into deep clouds.'
          : 'Gentle heating keeps convection shallow and lets the air settle.',
      stable:
        target > s.stable
          ? 'Stable air resists vertical motion. It can form layers or bounce in waves after crossing a mountain.'
          : 'Less stable air makes it easier for warm pockets to keep climbing and feed tall clouds.',
      shear:
        target > s.shear
          ? 'Speed up the upper air. It can pull the top of a slower cloud layer into breaking curls.'
          : 'Reduce the difference in wind speeds to smooth out the cloud layer.',
      wind:
        target > s.wind
          ? 'Give the air enough speed to flow over the ridge. Look for a crest just beyond the summit.'
          : 'Gentler winds reduce mixing and the strength of mountain waves.',
    };
    $('desc').textContent =
      guide === 'shower' && id === 'virga'
        ? 'Add moisture beneath the cloud. The falling drops lose less water to evaporation and can reach the station as a shower.'
        : guide === 'lens' && step === 'wind'
          ? 'A strong wind across the range sets up lee waves. Watch for a stationary lens at each crest.'
          : reasons[step];
    $('suggest').innerHTML = icon('sliders', 17) + 'Set this for me' + icon('arrow', 18);
  } else {
    let next = id === 'cu' ? 'virga' : guideData[id][4];
    $('suggest').innerHTML = icon('bulb', 18) + verb[next] + icon('arrow', 18);
  }
}
function refresh(k, d) {
  last = w;
  w = weather(s);
  const target = growthTarget(w);
  if (!last || !target || !running || reducedSky.matches) growth = target;
  else if (w.id !== last.id) {
    // Keep a rain-bearing cloud above the shaft during the transition.
    growth = target > 246 ? clamp(growth, 210, Math.min(target, 324)) : clamp(growth, 12, target);
  }
  if (!last || last.id !== w.id) {
    drift = 0.105;
    if (w.id !== 'clear' && !(s.front && w.id === 'layer')) {
      seen.add(w.id);
      try {
        localStorage.cloudLabBook = JSON.stringify([...seen]);
      } catch {}
    }
  }
  if (!k || k === 'ridge') requestLand = true;
  completed = false;
  change = k && last && w.id === last.id ? explain(k, d) : '';
  if (k !== 'pressure' && w.waves && w.id === 'clear') change = purpose(w.id);
  else if (w.id === 'clear' && k && k !== 'pressure')
    change =
      (change ? change + ' ' : '') +
      'Air still needs ' +
      fmt(w.base - w.lift) +
      ' more lift to form a cloud.';
  for (let [key, n, lo, hi, u] of knobs) {
    let el = $('box' + key),
      p = (s[key] - lo) / (hi - lo);
    el.querySelector('.glow').setAttribute('stroke-dasharray', p * 100 + ' 100');
    el.querySelector('.knob b').style.transform = 'rotate(' + (-135 + 270 * p) + 'deg)';
    const value = key === 'rh' && s.rh < 100 ? Math.min(99.9, Math.round(s.rh * 10) / 10) : s[key];
    el.querySelector('output').innerHTML = value + '<small>' + u + '</small>';
    el.firstChild.setAttribute('aria-valuenow', value);
    el.firstChild.setAttribute('aria-valuetext', value + u);
  }
  $('alt').textContent = fmt(s.ridge);
  $('height').value = s.ridge;
  $('range').hidden = !s.ridge;
  for (let key of ['ridge', 'front']) {
    $(key).parentNode.classList.toggle('on', !!s[key]);
    $(key).setAttribute('aria-checked', !!s[key]);
  }
  $('dew').textContent = w.dew.toFixed(1) + ' °C';
  $('base').textContent = w.id === 'clear' ? 'None' : fmt(w.base);
  $('prec').textContent = w.precip;
  $('sky').setAttribute(
    'aria-label',
    nameOf(w.id) + ' above a ' + (s.ridge ? 'mountain ' : '') + 'valley. ' + w.precip + '.',
  );
  updateNotes();
  paint();
  reading();
  plotAir();
}
function reading() {
  $('gauge').textContent = gauge.toFixed(1) + ' mm/h';
  $('rainnote').textContent = w.local
    ? 'Watch the peaks and dry spells as each shower passes.'
    : w.id === 'virga'
      ? 'Falling rain or ice turns to vapour. None reaches the gauge.'
      : w.rate
        ? 'A broad layer keeps feeding the gauge.'
        : 'No precipitation is reaching the ground.';
  let c = $('graph').getContext('2d');
  c.clearRect(0, 0, 760, 136);
  for (let j = 0; j < 5; j++) {
    c.fillStyle = '#93d5f025';
    c.fillRect(0, j * 31 + 5, 760, 2);
  }
  let max = Math.max(4, Math.ceil(Math.max(...history) / 5) * 5);
  history.forEach((v, i) => {
    c.fillStyle = '#79e7d6';
    let h = (124 * v) / max;
    c.fillRect((150 - history.length + i) * 5, 128 - h, 5, h + 3);
  });
}
function station(show) {
  if (show && tracing) traceMode(false);
  $('station').classList.toggle('open', show);
  $('chart').hidden = !show;
  $('read').setAttribute('aria-expanded', show);
}
$('read').onclick = () => station($('chart').hidden);
$('height').oninput = () => set('ridge', +$('height').value);
$('ridge').onclick = () => set('ridge', s.ridge ? 0 : 1800);
$('front').onclick = () => set('front', 1 - s.front);
function playing(yes) {
  running = yes;
  $('play').innerHTML = icon(running ? 'pause' : 'play', 18);
  $('play').title = running ? 'Pause sky' : 'Play sky';
  $('play').setAttribute('aria-label', $('play').title);
  updateNotes();
  if (tracing) tracePosition();
}
function airflow(yes) {
  flow = yes;
  $('flow').setAttribute('aria-pressed', flow);
  paint();
}
$('light').onclick = () => {
  dusk = !dusk;
  $('light').setAttribute('aria-pressed', dusk);
  change = dusk
    ? w.id === 'steady' || w.id === 'layer' || w.id === 'fog'
      ? 'A thick layer blocks much of the low sunlight. Turn off the front or try broken clouds to reveal more of the sunset.'
      : 'Low sunlight passes through more air. Much of the blue light scatters away, so exposed clouds catch warm reds and golds. Compare this sky with a thick rain layer.'
    : '';
  updateNotes();
  paint();
};
$('flow').onclick = () => airflow(!flow);
$('play').onclick = () => playing(!running);
$('reset').onclick = () => {
  traceMode(false);
  s = { ...defaults };
  guide = null;
  station(false);
  history = [];
  elapsed = miles = 0;
  dusk = false;
  $('light').setAttribute('aria-pressed', false);
  flow = false;
  drift = 0.105;
  refresh();
  playing(true);
  airflow(false);
};
function start(k, instant = false) {
  traceMode(false);
  $('modal').close();
  change = '';
  completed = false;
  guide = instant ? null : k;
  if (instant) {
    s = { ...preset(k), pressure: s.pressure };
    drift = 0.105;
    refresh();
  } else updateNotes();
  if (['steady', 'virga', 'shower', 'storm'].includes(k) && W >= 940) station(true);
  if (k === 'lens' || k === 'cap' || k === 'wave') airflow(true);
  else if (instant) airflow(false);
  if (!['steady', 'virga', 'shower', 'storm'].includes(k)) station(false);
}
$('suggest').onclick = () => {
  if (guide && step) set(step, preset(guide)[step]);
  else start(w.id === 'cu' ? 'virga' : guideData[w.id][4]);
};
function modal(title, body, wide = false) {
  $('heading').textContent = title;
  $('body').innerHTML = body;
  $('modal').style.width = wide ? '' : 'min(520px,94vw)';
  if (!$('modal').open) $('modal').showModal();
  $('modal').scrollTop = 0;
}
document.querySelector('.close').onclick = () => $('modal').close();
$('modal').onclick = (e) => {
  if (e.target === $('modal') && e.target.getBoundingClientRect().top < e.clientY) {
    let r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) $('modal').close();
  }
};
function details() {
  modal(
    nameOf(w.id),
    '<p>' +
      purpose(w.id) +
      '</p>' +
      (w.id === 'lens'
        ? '<h3>Watch the air, then the cloud</h3><p>Switch on Airflow. Each dashed line traces a stream of air. Follow it through successive lenses. On the way down, increasing pressure warms the air and the droplets disappear. The next climb cools the same air again. These stationary waves can also be invisible if the air is too dry.</p>'
        : '') +
      '<h3>Follow a pocket of air</h3><p>The air starts at ' +
      s.temp +
      ' °C. Its dew point is ' +
      w.dew.toFixed(1) +
      ' °C. As it rises into lower pressure, it expands and cools. At about ' +
      fmt(w.lcl) +
      ', it reaches saturation and water can condense on tiny airborne particles.</p><p>Here, heating provides roughly ' +
      fmt(w.thermal) +
      ' of lift.' +
      (s.ridge ? ' The ridge provides ' + fmt(w.hill) + ' of lift.' : '') +
      (s.front ? ' The front lifts a broad layer up to 3,300 m.' : '') +
      (w.id === 'lens'
        ? ' The lens forms higher up, in the crest of a mountain wave. Lower humidity until the clouds vanish, then follow the arrows. The waves are still there.'
        : '') +
      '</p><br><button class="primary" onclick="$(\'modal\').close();traceMode(true)">Follow the air ↗</button><h3>Try an experiment</h3><p>Turn humidity down, then up. Watch the estimated cloud base move. Switch on Airflow to trace how wind and terrain lift the air.</p><br><button class="textlink" onclick="science()">How the simulator works →</button>',
  );
}
function science() {
  modal(
    'About Cloud Lab',
    '<p>This is a teaching model. Temperature and relative humidity give an estimated dew point using the Magnus formula. The pressure dial sets the valley reading in hPa. We estimate pressure aloft with a standard temperature gradient, then use that pressure to estimate the cooling rate inside cloud. The estimated condensation height is 125 metres for each degree Celsius between temperature and dew point. Changing temperature holds vapour pressure roughly constant, within the humidity dial’s limits.</p><h3>What is simplified?</h3><p>Heating and stability are relative scales. The percentage settings are experiment controls, not measured probabilities. They set a notional lifting height. We compare that with the condensation height and use rules for wind, terrain, fronts and shear to draw one dominant formation. A mountain lens uses a separate wave height. Real clouds can coexist and depend on the full atmospheric profile.</p><p>Sunset changes the lighting while keeping the weather fixed. Blue light scatters out of the long path through the air, leaving reds and oranges. Clouds in shadow stay cooler in colour. Time, height and motion are illustrative. Shower cells repeat and evolve even in calm air. Showers come from convective clouds and can be light or heavy. Steady rain usually falls from layers. Rates are examples in water equivalent. Surface humidity alone cannot diagnose virga. Precipitation becomes snow here at 0 °C, though real snow depends on temperatures all the way down. This is not a forecast.</p><h3>Further reading</h3><p>' +
      [
        [
          'https://weather.metoffice.gov.uk/learn-about/weather/how-weather-works/high-and-low-pressure',
          'Met Office · Pressure systems',
        ],
        [
          'https://web.ics.purdue.edu/~dchavas/teaching/interactive/moist-adiabatic.html',
          'Purdue · Cooling inside a cloud',
        ],
        [
          'https://web.ics.purdue.edu/~dchavas/teaching/interactive/cloud-formation.html',
          'Purdue · Cloud formation',
        ],
        [
          'https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/rain/rain-and-showers',
          'Met Office · Rain and showers',
        ],
        [
          'https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/unusual-cloud-formations',
          'Met Office · Virga and other unusual clouds',
        ],
        [
          'https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/wind/lee-waves',
          'Met Office · Lee waves',
        ],
        ['https://www.weather.gov/hfo/lenticular', 'National Weather Service · Mountain waves'],
        ['https://www.weather.gov/fgz/SkyBlue', 'National Weather Service · Sunset colours'],
        ['https://cloudatlas.wmo.int/en/clouds-supplementary-features-fluctus.html', 'WMO · Fluctus'],
      ]
        .map(([url, t]) => '<a target="_blank" rel="noopener" href="' + url + '">' + t + '</a>')
        .join('<br>') +
      '</p><br><button class="textlink" onclick="library()">Back to field guide</button>',
  );
}
function library() {
  modal(
    'Field guide',
    '<div class="spread"><p>' +
      seen.size +
      ' of ' +
      entries.length +
      ' formations seen</p><button class="textlink" onclick="science()">How it works</button></div><p style="margin-top:9px">Follow a guide with the dials, or load a sky instantly. Select a dial’s name to learn what it does.</p><div id="gallery">' +
      entries
        .map((k, i) => {
          let a = guideData[k];
          return (
            '<section class="article"><div class="thumb" id="thumb' +
            k +
            '">' +
            (seen.has(k) ? '<i>✓ Seen</i>' : '') +
            '<img alt="" src="' +
            preview(k) +
            '"></div><h3>' +
            a[0] +
            '</h3><p>' +
            a[1] +
            '</p><button class="uk" data-uk="' +
            k +
            '">' +
            spot(k) +
            '</button><div class="actions"><button data-guide="' +
            k +
            '">Guide me</button><button data-load="' +
            k +
            '">Load</button></div></section>'
          );
        })
        .join('') +
      '</div>',
    true,
  );
  document.querySelectorAll('[data-uk]').forEach((b) => (b.onclick = () => spotting(b.dataset.uk)));
  document.querySelectorAll('[data-guide]').forEach((b) => (b.onclick = () => start(b.dataset.guide)));
  document
    .querySelectorAll('[data-load]')
    .forEach((b) => (b.onclick = () => start(b.dataset.load, true)));
}
$('book').onclick = library;
window.addEventListener('resize', () => {
  fit();
  paint();
  placeLine();
});
fit();
refresh();
playing(true);
Promise.all([skyVolumes.ready, ...clouds.map((im) => im.decode())]).then(() => {
  paint();
  requestAnimationFrame(frame);
});
