import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function replaceExactlyOnce(source, original, replacement, label) {
  const index = source.indexOf(original);
  if (index < 0 || source.indexOf(original, index + original.length) >= 0) {
    throw new Error(`Expected exactly one ${label} anchor in the game bundle.`);
  }
  return source.slice(0, index) + replacement + source.slice(index + original.length);
}

export function patchVoidShatterBundle(source) {
  let out = source;

  // Fix missing localized language chunk filenames to match bundled files.
  out = replaceExactlyOnce(out, 'lang-en-DlLKFyH5.json', 'lang-en-DrHwrlV0.json', 'lang-en URL');
  out = replaceExactlyOnce(out, 'lang-zh-CBi7Bjci.json', 'lang-zh-74DQhhJe.json', 'lang-zh URL');
  out = replaceExactlyOnce(out, 'lang-zh-Hant-BiZ9yrUB.json', 'lang-zh-Hant-QzymK1Y-.json', 'lang-zh-Hant URL');

  // Allow built-in core modules (__tuTienCoreModIds) to register core item IDs without a mod-id prefix.
  out = replaceExactlyOnce(
    out,
    'else if(!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);',
    'else if(!(globalThis.__tuTienCoreModIds||[]).includes(p.id)&&!C.startsWith(`${O}.${p.id}_`))b(h("id mới phải dạng {prefix}.{mod}_<tên>",{prefix:O,mod:p.id}),C,w);',
    'core mod content ID prefix exemption',
  );

  // Allow assets.set() to accept built-in core module asset paths (/assets/core-mods/ and /assets/core-graphics/).
  out = replaceExactlyOnce(
    out,
    'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/)/;',
    'const uua=/^(data:|blob:|https:|\\/mods\\/|\\/img\\/|\\/assets\\/core-(?:mods|graphics)\\/)/;',
    'assets.set core-mods URL allowlist',
  );

  // Allow pha_toai_hu_khong ending even when immortal dev flag is enabled.
  out = replaceExactlyOnce(
    out,
    'e!=="phi_thang"&&e!=="tu_bo"',
    'e!=="phi_thang"&&e!=="tu_bo"&&e!=="pha_toai_hu_khong"',
    'qm immortal guard',
  );

  // Add shatterVoid() and triggerVoidShatterEnding() to GameController.
  out = replaceExactlyOnce(
    out,
    'giveUp(){this.act(e=>qm(e,"tu_bo"))}',
    'giveUp(){this.act(e=>qm(e,"tu_bo"))}shatterVoid(){this.act(e=>{e.run&&!e.run.ketThuc&&e.run.nhanVat.canhGioi>=ke&&qm(e,"pha_toai_hu_khong")})}triggerVoidShatterEnding(){const e=this.state.run;e&&!e.ketThuc&&!e.realmTrip&&!e.active&&!e.tran&&e.nhanVat.canhGioi>=ke&&import("./void-shatter-ending.mjs").then(t=>t.showVoidShatterEnding()).then(t=>{t&&this.shatterVoid()}).catch(()=>{})}',
    'GameController ending methods',
  );

  // Ending chronicle & verdict strings.
  out = replaceExactlyOnce(
    out,
    'case"phi_thang":return h("{nam}, {ten} ngồi xuống trước Thiên Môn, chờ ngày phi thăng.",{nam:ra(i,r),ten:e});',
    'case"phi_thang":return h("{nam}, {ten} ngồi xuống trước Thiên Môn, chờ ngày phi thăng.",{nam:ra(i,r),ten:e});case"pha_toai_hu_khong":return h("{nam}, {ten} phá toái hư không, bước qua khe nứt trở về cố hương.",{nam:ra(i,r),ten:e});',
    'chronicle line',
  );
  out = replaceExactlyOnce(
    out,
    '(s==null?void 0:s.lyDo)==="phi_thang"?h("Đường tu ở nhân gian tới đây là trọn."):',
    '(s==null?void 0:s.lyDo)==="phi_thang"?h("Đường tu ở nhân gian tới đây là trọn."):(s==null?void 0:s.lyDo)==="pha_toai_hu_khong"?h("Vạn kiếp tu hành, rốt cuộc tìm được đường về nhà."):',
    'summary line',
  );
  out = replaceExactlyOnce(
    out,
    'case"phi_thang":return{verdict:h("Chờ phi thăng"),kind:"ascended",tone:"gold"};',
    'case"phi_thang":return{verdict:h("Chờ phi thăng"),kind:"ascended",tone:"gold"};case"pha_toai_hu_khong":return{verdict:h("Phá toái hư không"),kind:"ascended",tone:"gold"};',
    'verdict',
  );
  out = replaceExactlyOnce(
    out,
    'phi_thang:S("Chờ phi thăng")',
    'phi_thang:S("Chờ phi thăng"),pha_toai_hu_khong:S("Phá toái hư không")',
    'eWt map',
  );
  out = replaceExactlyOnce(
    out,
    'e.lyDo==="phi_thang"?h("{ten} đang chờ trước Thiên Môn",{ten:Q(t.nhanVat)}):h("Một đời của {ten} đã hết",{ten:Q(t.nhanVat)})',
    'e.lyDo==="phi_thang"?h("{ten} đang chờ trước Thiên Môn",{ten:Q(t.nhanVat)}):e.lyDo==="pha_toai_hu_khong"?h("{ten} đã phá toái hư không, trở về nhà",{ten:Q(t.nhanVat)}):h("Một đời của {ten} đã hết",{ten:Q(t.nhanVat)})',
    'ending h1',
  );
  out = replaceExactlyOnce(
    out,
    'e.lyDo==="phi_thang"?h("Ngồi lại trước Thiên Môn"):eWt[e.lyDo]',
    'e.lyDo==="phi_thang"?h("Ngồi lại trước Thiên Môn"):e.lyDo==="pha_toai_hu_khong"?h("Phá rách hư không trở về cố hương"):eWt[e.lyDo]',
    'ending subtitle',
  );

  // Replace breakthrough button with "Phá toái hư không" at max realm (default HUD).
  out = replaceExactlyOnce(
    out,
    'b&&u.jsx(An,{tip:l&&rVn(l),gach:!1,children:u.jsxs(un,{variant:"flat",size:"sm",block:!0,disabled:!c.canDotPha,onClick:()=>e.breakthrough(),children:[h("Đột phá"),u.jsx(Mh,{k:Ml.dotPha})]})})',
    'd.canhGioi>=ke?u.jsx(An,{tip:t.active||t.tran?h("Đang dở sự kiện hoặc chiến đấu"):void 0,gach:!1,children:u.jsxs(un,{variant:"flat",size:"sm",block:!0,disabled:!!(t.active||t.tran||t.ketThuc),onClick:()=>e.triggerVoidShatterEnding(),children:[h("Phá toái hư không"),u.jsx(Mh,{k:Ml.dotPha})]})}):b&&u.jsx(An,{tip:l&&rVn(l),gach:!1,children:u.jsxs(un,{variant:"flat",size:"sm",block:!0,disabled:!c.canDotPha,onClick:()=>e.breakthrough(),children:[h("Đột phá"),u.jsx(Mh,{k:Ml.dotPha})]})})',
    'HUD breakthrough button',
  );

  // Replace breakthrough button with "Phá toái hư không" at max realm (custom HUD props).
  out = replaceExactlyOnce(
    out,
    '...b?[v("breakthrough",h("Đột phá"),Ml.dotPha,c.canDotPha,l&&rVn(l),()=>e.breakthrough())]:[]',
    '...d.canhGioi>=ke?[v("void_shatter",h("Phá toái hư không"),Ml.dotPha,!(t.active||t.tran||t.ketThuc),t.active||t.tran?h("Đang dở sự kiện hoặc chiến đấu"):void 0,()=>e.triggerVoidShatterEnding())]:b?[v("breakthrough",h("Đột phá"),Ml.dotPha,c.canDotPha,l&&rVn(l),()=>e.breakthrough())]:[]',
    'Custom HUD breakthrough button',
  );

  // Keyboard shortcut D ("dotPha") triggers void shatter at max realm.
  out = replaceExactlyOnce(
    out,
    'j.action==="dotPha"&&i.canDo("ev.dot_pha")?i.breakthrough():',
    'j.action==="dotPha"?i.state.run&&i.state.run.nhanVat.canhGioi>=ke?i.triggerVoidShatterEnding():i.canDo("ev.dot_pha")&&i.breakthrough():',
    'Keyboard shortcut dotPha',
  );

  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bundlePath = path.join(root, 'assets', 'index-4b1dbe16.js');
  const source = await readFile(bundlePath, 'utf8');
  const patched = patchVoidShatterBundle(source);
  await writeFile(bundlePath, patched, 'utf8');
  console.log('Patched', path.relative(root, bundlePath));
}
