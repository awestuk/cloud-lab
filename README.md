# Cloud Lab

[Open Cloud Lab](https://awestuk.github.io/cloud-lab/) · [Updraft](https://awestuk.github.io/updraft/) · [Skew-T Explorer](https://awestuk.github.io/skew-t-explorer/)

Build a cloud over a river valley. Turn seven weather dials, raise a mountain range and watch air cool as it climbs. The field guide includes ten experiments, UK spotting notes and an explanation of what just changed.

**[Download the standalone simulator](https://raw.githubusercontent.com/awestuk/cloud-lab/main/index.html)** by saving the link as `index.html`, then open it in a current desktop or mobile browser. All scripts, illustrations, fonts and 3D volumes are embedded. The simulator works offline. Only the optional reading links need an internet connection.

![Temperature and dew point meeting at the base of a cumulus cloud](docs/ascent.jpg)

## Four things to try

1. **Find the first droplets.** Select **Follow the air** and watch the orange temperature line meet the blue dew point. Drag the height slider to retrace the ascent. Turn down humidity and see how much higher the air needs to rise.
2. **Make rain disappear.** Choose **Virga** in the field guide. Open the station readout to see the dry gauge. Add moisture until a shower reaches the ground, then compare the gauge history with **Nimbostratus**.
3. **Make a row of stationary clouds.** Load **Lenticular clouds** and switch on **Sunset**. Watch the air flow through each crest, then lower humidity until the waves become invisible.
4. **Look underneath.** Open **3D view**. Drag to orbit, pinch or scroll to zoom, and try changing density and lighting. The viewer starts with a representative shape from the valley and has its own controls.

Dials respond to drags, clicks, the wheel and arrow keys. Select a dial’s name for an explanation. Reset restores the weather and keeps your field guide discoveries when browser storage is available.

![An interactive, ray-marched cumulus volume](docs/viewer.jpg)

## About the model

Cloud Lab illustrates the physics of a rising pocket of air. The [condensation height estimate](https://web.ics.purdue.edu/~dchavas/teaching/interactive/cloud-formation.html) uses the surface temperature and dew point. The pressure dial sets local surface pressure in hPa. The atmospheric profile estimates pressure aloft, and the [cooling rate after saturation](https://web.ics.purdue.edu/~dchavas/teaching/interactive/moist-adiabatic.html) varies with temperature and pressure.

The valley illustrates one dominant formation at a time. Heating and stability use relative scales. Precipitation, the snow threshold, lift, airflow and lighting are simplified for teaching. Use the graph for height measurements. The UK labels are qualitative spotting tips. The simulator is unsuitable for weather forecasting.

Further reading from the Met Office covers [rain and showers](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/rain/rain-and-showers), [lee waves](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/wind/lee-waves) and [unusual clouds](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/unusual-cloud-formations).

## Build and test

With Node.js 22.2 or newer, run the following in the project directory. No package installation is necessary.

```sh
npm test
```

This rebuilds `index.html` from the files in `src/` and `assets/`, then runs the model checks. Use `npm run build` to rebuild on its own.

The 3D viewer ray marches compressed density fields in WebGL 2. It also includes a smaller software renderer. Both use the browser’s DecompressionStream API. The valley uses 72 pre-rendered stages of convective growth from Updraft and 11 new cloud decks. Changes in depth build new turrets and only a mature thunderstorm develops an anvil. The separate lens, cap and wave shapes retain their specialised volume renders.

The generated assets are checked in. To change the 3D viewer and specialised cloud shapes, edit the C++ sources in `scripts/`, then run `npm run render` followed by `npm test`. Regeneration requires a C++17 compiler and a Unix-like shell. Set `CXX` to choose a compiler. The high-resolution cloud sprites can take several minutes to render.

The bundled Inter font is distributed under the [SIL Open Font License](assets/inter/LICENSE).

The offline page blends neighbouring renders made from three-dimensional density fields with internal shadows. To rebuild those images after changing `scripts/volume.cpp`, install a C++17 compiler and libwebp, then run `node scripts/render-sky.cjs` and `npm test`. You can pass include and library search paths to the render script with `-I` and `-L`.
