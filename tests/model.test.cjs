const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const scope = vm.createContext({ document: { getElementById: () => ({}) } });
const run = (js) => vm.runInContext(js, scope);
for (let file of ['model', 'air']) run(fs.readFileSync('src/' + file + '.js', 'utf8'));
test('The ten field guide presets produce their named formations', () => {
  assert.equal(run('entries.length'), 10);
  for (let name of run('entries')) assert.equal(run('weather(preset("' + name + '")).id'), name);
});
test('The starting cloud forms at 890 m, where the two temperatures meet', () => {
  run('s={...defaults}; w=weather(s)');
  assert.equal(run('w.lcl'), 890);
  assert.equal(run('parcel(w.lcl)[0]===parcel(w.lcl)[1]'), true);
  assert.equal(run('Math.round(pressureAt(w.lcl))'), 913);
});
test('Temperature, dew point and pressure stay physically ordered during ascent', () => {
  run(`for(let pressure of [950,1013,1050])for(let temp=-10;temp<=40;temp+=2)for(let rh=10;rh<=100;rh+=2){
 s={...defaults,pressure,temp,rh};w=weather(s)
 for(let z of [0,w.lcl/2,w.lcl,w.lcl+500]){
 let [t,d]=parcel(z)
 if(!Number.isFinite(t+d+pressureAt(z))||t<d||(z>=w.lcl&&t!==d)||t>temp+.01||pressureAt(z)>pressure)throw Error(JSON.stringify([s,z,t,d]))
 }
 }`);
});
test('Surface pressure affects cooling after saturation', () => {
  run('s={...defaults,pressure:950};w=weather(s)');
  let low = run('parcel(1600)[0]');
  run('s.pressure=1050;w=weather(s)');
  assert.equal(run('w.lcl'), 890);
  assert.ok(run('parcel(1600)[0]') < low);
});
test('Rain, virga, snow and dry lee waves remain distinct', () => {
  assert.equal(run("weather(preset('shower')).local"), true);
  assert.equal(run("weather(preset('steady')).local"), false);
  assert.equal(run("weather(preset('virga')).rate"), 0);
  assert.equal(run("weather({...preset('steady'),temp:-2}).precip"), 'Steady snow');
  let dry = run("weather({...preset('lens'),rh:20})");
  assert.equal(dry.waves, true);
  assert.equal(dry.id, 'clear');
});
test('Small temperature steps preserve dew point until saturation or a dial limit', () => {
  run(`s={...defaults};
 for(let n=0;n<15;n++)s.rh=humidityAfterTemperature(s.temp,s.rh,++s.temp)`);
  const split = run('weather(s)');
  assert.ok(Math.abs(split.dew - run('weather(defaults).dew')) < 1e-8);
  assert.equal(run('humidityAfterTemperature(20,70,0)'), 100);
});
test('A dry front cannot suppress a thermal that already reached saturation', () => {
  const r = run('weather({...defaults,temp:32,rh:12,front:1,heat:100,stable:0})');
  assert.ok(r.lcl > r.broad && r.lift > r.lcl);
  assert.notEqual(r.id, 'clear');
  run(`for (let h=10;h<=100;h+=2)for(let e=0;e<=100;e+=10)for(let b of [0,40,80])for(let f of [0,1]){
 const v=weather({...defaults,rh:h,heat:e,stable:b,front:f})
 if((v.id==='clear')!==(v.lift<v.lcl))throw Error(JSON.stringify(v))
 }`);
});
