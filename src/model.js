const $ = (id) => document.getElementById(id),
  clamp = (x, l = 0, r = 1) => Math.max(l, Math.min(r, x)),
  fmt = (n) => Math.round(n).toLocaleString('en-GB') + ' m';
const defaults = {
  pressure: 1013,
  temp: 22,
  rh: 64,
  heat: 55,
  stable: 45,
  wind: 14,
  shear: 10,
  ridge: 0,
  front: 0,
};
let s = { ...defaults },
  last,
  w,
  guide = null,
  change = '',
  running = true,
  flow = false,
  elapsed = 0,
  seen = new Set();
try {
  seen = new Set(JSON.parse(localStorage.cloudLabBook || '[]'));
} catch {}
const knobs = [
  [
    'temp',
    'Temperature',
    -10,
    40,
    '°C',
    '#ffad73',
    'therm',
    'Here the temperature dial keeps vapour pressure fixed until humidity reaches 10% or 100%. Cooling raises relative humidity. In Updraft, the ground humidity dial stays fixed instead.',
  ],
  [
    'rh',
    'Humidity',
    10,
    100,
    '%',
    '#67ceff',
    'drop',
    'Relative humidity compares the water vapour in the air with the amount needed for saturation at this temperature. Add vapour to lower the cloud base.',
  ],
  [
    'heat',
    'Ground heating',
    0,
    100,
    '%',
    '#ffcc65',
    'sun',
    'Warm ground heats the air above it. Buoyant pockets of air called thermals can lift water vapour until it condenses. Try turning this up to grow taller clouds.',
  ],
  [
    'pressure',
    'Pressure',
    950,
    1050,
    ' hPa',
    '#f0a9d5',
    'barometer',
    'The weight of the air overhead sets surface pressure. Standard sea-level pressure is about 1013 hPa. Pressure falls as you climb. A surface reading alone cannot tell you how much air will rise. Use Follow the air to watch the drop.',
  ],
  [
    'stable',
    'Stability',
    0,
    100,
    '%',
    '#abacf9',
    'layers',
    'In stable air a rising pocket soon becomes cooler and denser than its surroundings and sinks back. Lower stability favours tall clouds. Stable air can ripple over a ridge.',
  ],
  [
    'wind',
    'Wind speed',
    0,
    80,
    ' km/h',
    '#63dfc8',
    'wind',
    'Wind moves clouds and showers past the valley. With a mountain range in its path, wind also pushes moist air uphill.',
  ],
  [
    'shear',
    'Wind shear',
    0,
    70,
    ' km/h',
    '#7bc5fe',
    'shear',
    'The difference in wind speed across a narrow layer. Fast air sliding over slower air can roll a moist boundary into breaking waves. Try strong shear in stable air.',
  ],
];
const fields = Object.fromEntries(knobs.map((k) => [k[0], k]));
fields.ridge = ['ridge', 'Mountain height', 0, 3200, ' m', '#74ebd5'];
fields.front = ['front', 'Weather front'];
// Keep full precision across dial steps so the dew point does not drift.
function humidityAfterTemperature(t, rh, next) {
  const lnSat = (x) => (17.62 * x) / (243.12 + x);
  return clamp(rh * Math.exp(lnSat(t) - lnSat(next)), 10, 100);
}
function weather(a) {
  let { temp: t, rh: h, heat: e, stable: b, wind: v, shear: q, ridge: r, front: f } = a;
  let g = Math.log(h / 100) + (17.62 * t) / (243.12 + t),
    dew = (243.12 * g) / (17.62 - g),
    base = Math.round((125 * (t - dew)) / 10) * 10;
  let thermal = Math.round(
    e * (14 + 42 * (1 - b / 100)) + Math.max(0, e - 64) * Math.max(0, 53 - b) * 1.8,
  );
  let hill = v < 5 ? 0 : Math.round(r * clamp(v / 10)),
    broad = f ? 3300 : 0,
    lift = Math.max(thermal, hill, broad),
    depth = thermal - base,
    snow = t <= 0;
  let waves = !!(!f && r >= 1200 && v >= 32 && b >= 62);
  let lcl = base,
    id = 'clear',
    rate = 0;
  if (f && base <= broad) {
    if (h >= 70) {
      id = 'steady';
      rate = 1.2 + (h - 70) * 0.19;
    } else id = 'layer';
  } else if (waves && h >= 48 && hill >= base) {
    id = 'lens';
  } else if (r && hill >= base && v >= 5 && thermal < hill + 500) id = 'cap';
  else if (h === 100 && v <= 9 && e <= 28) id = 'fog';
  else if (b >= 60 && q >= 42 && h >= 70 && depth >= 0) id = 'wave';
  else if (depth >= 3950 && h >= 70 && e >= 75 && b <= 32) {
    id = 'storm';
    rate = 26 + (e - 75) * 0.54;
  } else if (depth >= 2100 && b < 57 && h >= 34) {
    if (h < 49) id = 'virga';
    else {
      id = 'shower';
      rate = clamp(6 + (depth - 2100) / 190, 6, 24);
    }
  } else if (depth >= 0) id = b >= 65 && base < 2000 ? 'layer' : 'cu';
  else if (hill >= base && r && v >= 5) id = 'cap';
  // Follow the mechanism that actually reached saturation.
  if (id === 'fog') base = 0;
  if (id === 'lens') base = Math.max(base, r + 350);
  if (id === 'layer' && h >= 93) {
    rate = 0.28;
  }
  let local = ['shower', 'storm'].includes(id);
  let precip =
    id === 'virga'
      ? 'Virga'
      : rate
        ? local
          ? snow
            ? 'Snow showers'
            : id === 'storm'
              ? 'Heavy showers'
              : 'Showers'
          : snow
            ? 'Steady snow'
            : id === 'layer'
              ? 'Drizzle'
              : 'Steady rain'
        : 'Dry';
  return { id, lcl, waves, dew, base, lift, thermal, hill, depth, rate, local, precip, snow, broad };
}
const guideData = {
  cu: [
    'Cumulus',
    'Fair weather',
    'Warm air rises from the sunlit ground. As it expands and cools, water vapour condenses into tiny droplets, giving these clouds their flat bases.',
    { ...defaults },
    'shower',
  ],
  shower: [
    'Cumulus congestus',
    'Passing showers',
    'Strong thermals build tall towers. Drops grow heavy enough to fall in narrow shafts. Watch the gauge as a shower moves past the station.',
    { heat: 78, stable: 38, rh: 74, wind: 24 },
    'steady',
  ],
  steady: [
    'Nimbostratus',
    'Steady rain',
    'A weather front lifts moist air across the whole valley. A thick sheet of cloud keeps feeding rain to the same spot for much longer than a shower.',
    { heat: 24, stable: 75, rh: 86, front: 1 },
    'shower',
  ],
  storm: [
    'Cumulonimbus',
    'Thunderstorm',
    'In very unstable air, warm updrafts build a deep tower. Ice particles collide and separate charge. The top spreads into an anvil and a heavy shower falls below.',
    { rh: 84, stable: 20, heat: 90, wind: 25, shear: 27 },
    'virga',
  ],
  layer: [
    'Stratus',
    'Low cloud',
    'Stable air limits upward growth. Moisture spreads out into a low blanket. Try 93% in this example to see drizzle. Real drizzle depends on how droplets grow in the cloud.',
    { heat: 32, rh: 86, stable: 78 },
    'wave',
  ],
  fog: [
    'Valley fog',
    'At ground level',
    'The air is saturated right here on the ground. With little wind or heating to mix it away, a cloud can sit in the valley. Warm the air to lower its relative humidity and help the fog clear.',
    { heat: 10, wind: 5, rh: 100, stable: 86 },
    'cu',
  ],
  cap: [
    'Cap cloud',
    'Mountain lift',
    'Wind forces air up the slope. It expands and cools to its dew point. On the far side, sinking air warms and the droplets evaporate.',
    { heat: 30, wind: 22, ridge: 1600, rh: 70, stable: 70 },
    'lens',
  ],
  lens: [
    'Lenticular clouds',
    'Mountain lee waves',
    'Stable air oscillates downwind of the ridge. It cools as it rises and droplets form at each crest. They evaporate on descent, leaving gaps between the stationary lenses.',
    { ridge: 2000, stable: 78, wind: 48, heat: 32, rh: 66 },
    'wave',
  ],
  wave: [
    'Fluctus',
    'Breaking waves',
    'Fast air slides over a slower layer. The boundary curls like a breaking wave, and droplets make the rolling motion visible. These are Kelvin–Helmholtz waves.',
    { stable: 72, rh: 83, heat: 42, shear: 54, wind: 19 },
    'lens',
  ],
  virga: [
    'Virga',
    'Vanishing rain',
    'A tall cloud is dropping precipitation into dry air below. Watch the streaks fade as drops evaporate or ice turns directly to vapour before reaching the ground. The gauge stays dry.',
    { rh: 43, stable: 23, heat: 88, wind: 21 },
    'shower',
  ],
  clear: [
    'Clear sky',
    'No condensation',
    'The air stops rising before it cools to its dew point. Add moisture to bring that level down, or turn up ground heating to push the air higher.',
    { rh: 35, heat: 22 },
    'cu',
  ],
};
const entries = Object.keys(guideData).filter((k) => k !== 'clear');
function preset(k) {
  return { ...defaults, ...guideData[k][3] };
}
function nameOf(k) {
  if (k === 'layer' && s.front) return 'Frontal cloud';
  return guideData[k][0];
}
function purpose(k) {
  if (k === 'lens') return guideData.lens[2];
  if (w.waves && k === 'clear')
    return 'The air still ripples beyond the ridge, but the crests are too dry to see. Switch on Airflow, then add moisture to reveal the hidden waves.';
  if (k === 'layer' && s.front)
    return 'In this example a front is lifting a broad layer of air. It is moist enough to make a sheet of cloud. Try 70% for steady precipitation here. The real threshold depends on the whole layer.';
  if (w.snow && w.rate)
    return w.local
      ? 'Snow showers are shown here. In nature a warm layer on the way down can melt snow, even with freezing air at the surface.'
      : 'This example shows snow at 0°C and below. Snow can reach warmer ground, and a warm layer aloft can melt it before it arrives.';
  if (k === 'layer' && w.rate)
    return 'A shallow, saturated layer covers the valley. Little droplets merge into drops large enough to fall slowly as drizzle.';
  if (k === 'cu' && w.base > 2000)
    return 'Dry air lifts the condensation level. Only the strongest thermals cool enough to form these high-based puffs. Add moisture to lower their bases.';
  return guideData[k][2];
}
const verb = {
  cu: 'Make fair-weather clouds',
  shower: 'Make a passing shower',
  steady: 'Make steady rain',
  storm: 'Build a thunderstorm',
  fog: 'Fill the valley with fog',
  layer: 'Make a low blanket',
  cap: 'Put a cloud on a mountain',
  lens: 'Make a mountain lens',
  wave: 'Make breaking waves',
  virga: 'Make virga · vanishing rain',
};
function explain(k, delta) {
  let u = delta > 0,
    base = fmt(w.base),
    need = fmt(Math.max(0, w.base - w.lift));
  if (k === 'pressure')
    return (
      'At ' +
      s.pressure +
      ' hPa on the ground, pressure falls to about ' +
      Math.round(pressureAt(1000)) +
      ' hPa at 1 km. Try Follow the air. With temperature and humidity fixed, the estimated cloud base stays put.'
    );
  if (k === 'temp' && u && s.rh === 10)
    return 'The humidity dial has reached its lower limit. More warming now adds vapour to keep relative humidity at 10%.';
  if (k === 'temp')
    return u
      ? 'Warmer air needs more vapour to reach saturation. Relative humidity falls, so condensation needs more lift.'
      : s.rh === 100
        ? 'You cooled the air to saturation. Extra moisture condenses. Try gentle heating and very little wind for fog.'
        : 'Cooling brings the air closer to its dew point. Relative humidity rises and the condensation level drops.';
  if (k === 'rh')
    return s.rh === 100
      ? 'The air is saturated at ground level. Turn down ground heating and wind for a bank of fog.'
      : (u
          ? 'More vapour raises the dew point. Less cooling is needed'
          : 'Drier air needs more cooling') +
          ', so rising air now reaches saturation at about ' +
          fmt(w.lcl) +
          '.';
  if (k === 'heat')
    return (
      (u ? 'Stronger heating lifts warm air farther.' : 'Weaker heating reduces the reach of thermals.') +
      ' Here, thermals can climb roughly ' +
      fmt(w.thermal) +
      '.' +
      (s.front ? ' The front still provides broad lift.' : '')
    );
  if (k === 'stable')
    return (
      (u
        ? 'More stable air pushes rising pockets back down and favours flatter clouds.'
        : 'Less stable air lets buoyant pockets rise farther and build taller clouds.') +
      ' Thermals now reach about ' +
      fmt(w.thermal) +
      '.'
    );
  if (k === 'wind')
    return s.ridge
      ? 'Wind pushes air up the range. This gives about ' +
          fmt(w.hill) +
          ' of lift. Stable air and strong winds can set up waves beyond the peaks.'
      : s.wind === 0
        ? 'The air is calm. Clouds can still grow vertically, but no wind sweeps them across the valley.'
        : 'The wind carries clouds and showers ' +
          (u ? 'faster' : 'more slowly') +
          ' across the valley. Add mountains to turn horizontal motion into lift.';
  if (k === 'shear')
    return (
      'The upper wind now moves ' +
      s.shear +
      ' km/h faster than the lower wind. ' +
      (s.shear >= 42
        ? 'Strong shear can roll a stable, moist layer into waves.'
        : 'That difference tilts growing clouds. Stronger shear can roll the top of a layer into waves.')
    );
  if (k === 'ridge' && s.ridge)
    return s.wind < 5
      ? 'The ridge is in place. Give the air some wind to push it uphill.'
      : 'The ridge gives the air ' +
          fmt(w.hill) +
          ' of lift. ' +
          (w.hill >= 125 * (s.temp - w.dew)
            ? 'That is enough cooling to reach saturation on the slope.'
            : 'Raise the peaks or add moisture to reach saturation.');
  return purpose(w.id);
}

// The depth dial drives a sequence of actual density fields. Only a storm
// reaches the spreading crown at the end of the sequence.
function growthTarget(state) {
  if (state.id === 'storm') return 360;
  if (state.id === 'cu') return clamp(18 + state.depth * 0.127, 18, 246);
  if (state.local || state.id === 'virga') return clamp(246 + (state.depth - 2100) * 0.052, 246, 324);
  return 0;
}
