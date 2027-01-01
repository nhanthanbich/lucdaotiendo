import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const asset = path => readFileSync(new URL('../assets/' + path, import.meta.url), 'utf8');
const bundle = asset('index-4b1dbe16.js');
const selector = asset('core-graphics/van_kiep_hoa_do_giam/lib/tao_nhan_vat.js');

test('Mounted viewport follows active template and clears aura on exit or ordinary realms', () => {
  const hook = bundle.match(/await f\.mount\(document\.getElementById\("map"\)\),(\(\(\)=>\{const viewport=.*?\}\)\(\)),Mu\("map-build"/);
  assert.ok(hook);
  const viewport = {dataset: {}};
  const state = {run: {realmTrip: { template: 'bc.dai.hong_tran_tien_tien_vuc' }}};
  let sync;
  runInNewContext(hook[1], {document: {getElementById(id) { assert.equal(id, 'map'); return viewport; }}, p: {state}, qn: {subscribe(fn) {sync = fn;}}});
  assert.equal(viewport.dataset.ldtRealm, 'celestial');
  for (const [trip, expected] of [[null, undefined], [{templateId: 'bc.khuon.hong_tran_tien_tien_vuc_sinh_ton'}, 'celestial'], [{template:'bc.dai.other'}, undefined], [{template:{id:'bc.dai.hong_tran_tien_gioi_hai_tinh_tho'}}, 'celestial']]) {
    state.run.realmTrip = trip;
    sync();
    assert.equal(viewport.dataset.ldtRealm, expected);
  }
  state.run = null;
  sync();
  assert.equal(viewport.dataset.ldtRealm, undefined);
});

test('Only first newRun emits the creation signal; missing run and reincarnation do not', () => {
  assert.equal(bundle.split('ldt:first-life-created').length, 2);
  const hook = bundle.match(/const bn=uJn\(I\),ldtFirstLife=.*?;const Cn=n\.env\.content\.origins/);
  assert.ok(hook);
  for (const [kiep, run, expected] of [[0,{seed:42},['42']], [1,{seed:43},[]], [0,null,[]]]) {
    const events = [];
    const t = {kiep};
    const n = {state:{}, newRun() { t.kiep++; this.state.run = run; }};
    runInNewContext('(()=>{' + hook[0].split(';const Cn=')[0] + '})()', {
      t, n, k:null, I:'', N:'normal', C:'nam', uJn:()=>'', IUi(){}, joa(){},
      CustomEvent: class { constructor(type, options) { assert.equal(type,'ldt:first-life-created'); this.detail=options.detail; } },
      window:{dispatchEvent(event){events.push(event.detail);}}
    });
    assert.deepEqual(events, expected);
  }
});

test('Appearance confirmation is gated, resetting on gender change; manual editing skips intro', async () => {
  const start = selector.indexOf('let dangMo = false;');
  const end = selector.indexOf('// Tự mở', start);
  assert.ok(start >= 0 && end > start);
  const code = selector.slice(start,end).replace("import('../../../awakening-intro.mjs')", 'mockImport()');
  assert.notEqual(code, selector.slice(start,end));
  const calls = [];
  const buttons = [];
  let apply, created;
  const run = {seed:42, nhanVat:{ten:'An'}};
  const open = runInNewContext(`(()=>{${code}\nreturn moBang})()`, {
    run:()=>run, seedHienTai:()=>String(run.seed), asset:null, heroIds:['hero'], MOD_ID:'van_kiep_hoa_do_giam',
    window:{addEventListener(type,fn){assert.equal(type,'ldt:first-life-created');created=fn;}},
    document:{body:{appendChild(){}},createElement(tag){const el={style:{},append(){},replaceChildren(){},classList:{toggle(){}},remove(){}};if(tag==='button')buttons.push(el);return el;}},
    mountHeroSelectorPanel(el,tt,opts){apply=opts.onApplied;}, onApplied(){}, resolveActiveHeroId:()=> 'hero', saveActiveHeroId(){}, danhDauXong(){},
    tt:{game:{modAction(id,action,args){assert.equal(args.heroId,'hero');calls.push(action);}},ui:{toast(){}}},
    mockImport:()=>({showAwakening(){calls.push('intro');}})
  });
  const button = name => buttons.find(b=>b.textContent===name);
  created({detail:'different'});
  assert.equal(buttons.length,0);
  created({detail:'42'});
  assert.equal(button('Để sau'),undefined);
  const confirm = button('Xác nhận và bắt đầu');
  assert.ok(confirm.disabled);
  await confirm.onclick();
  assert.deepEqual(calls,[]);
  apply();
  assert.equal(confirm.disabled,false);
  button('Nữ').onclick();
  assert.ok(confirm.disabled);
  apply();
  await Promise.all([confirm.onclick(),confirm.onclick()]);
  assert.deepEqual(calls,['tao_nhan_vat','intro']);
  open();
  assert.ok(button('Để sau'));
  await button('Bắt đầu tu tiên').onclick();
  assert.deepEqual(calls,['tao_nhan_vat','intro','tao_nhan_vat']);
});
