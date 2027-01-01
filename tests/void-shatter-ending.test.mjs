import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { showVoidShatterEnding, voidShatterLines } from '../assets/void-shatter-ending.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = readFileSync(path.join(root, 'assets', 'index-4b1dbe16.js'), 'utf8');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');

function withMockDom(fn) {
  const previousDocument = globalThis.document;
  const dialogs = [];
  const createEl = (tag) => {
    const el = {
      tagName: tag.toUpperCase(),
      style: {},
      textContent: '',
      className: '',
      attributes: {},
      setAttribute(name, value) {
        this.attributes[name] = String(value);
      },
      remove() {
        el.removed = true;
      },
    };
    if (tag === 'dialog') {
      el.innerHTML = '';
      el._wrap = createEl('section');
      el._p = createEl('p');
      el._btn = createEl('button');
      el._btn.textContent = 'Tiếp tục';
      el._glow = createEl('div');
      el._path = createEl('path');
      el.querySelector = (sel) => {
        if (sel === '.vse-wrap') return el._wrap;
        if (sel === '.vse-line') return el._p;
        if (sel === '.vse-btn') return el._btn;
        if (sel === '.vse-glow') return el._glow;
        if (sel === '.vse-rift path') return el._path;
        return null;
      };
      el.showModal = () => {
        el.open = true;
      };
      el.close = () => {
        el.open = false;
        el.onclose?.();
      };
      dialogs.push(el);
    }
    return el;
  };
  globalThis.document = {
    body: {
      append(node) {
        node.appended = true;
      },
    },
    createElement: createEl,
  };
  return Promise.resolve().then(() => fn(dialogs)).finally(() => {
    globalThis.document = previousDocument;
  });
}

test('Void-shatter ending: single dialog, ordered emotional lines, cleanup, and replayable', async () => {
  assert.equal(voidShatterLines.length, 5);
  await withMockDom(async (dialogs) => {
    const p1 = showVoidShatterEnding();
    const p2 = showVoidShatterEnding();
    assert.equal(dialogs.length, 1);

    const dialog = dialogs[0];
    assert.equal(dialog.open, true);
    assert.equal(dialog._p.textContent, voidShatterLines[0]);
    assert.equal(dialog._btn.textContent, 'Tiếp tục');

    let cancelPrevented = false;
    dialog.oncancel({ preventDefault() { cancelPrevented = true; } });
    assert.equal(cancelPrevented, true);

    for (let i = 1; i < voidShatterLines.length; i++) {
      dialog._btn.onclick();
      assert.equal(dialog._p.textContent, voidShatterLines[i]);
    }
    assert.equal(dialog._btn.textContent, 'Trở về nhà');
    assert.equal(dialog.open, true);

    dialog._btn.onclick();
    assert.equal(await p1, true);
    assert.equal(await p2, true);
    assert.equal(dialog.removed, true);

    const p3 = showVoidShatterEnding();
    assert.equal(dialogs.length, 2);
    for (let i = 0; i < voidShatterLines.length; i++) dialogs[1]._btn.onclick();
    assert.equal(await p3, true);
  });
});

test('Bundle replaces breakthrough with Phá toái hư không at max realm and registers ending', () => {
  assert.ok(bundle.includes('shatterVoid(){this.act(e=>{e.run&&!e.run.ketThuc&&e.run.nhanVat.canhGioi>=ke&&qm(e,"pha_toai_hu_khong")})}'));
  assert.ok(bundle.includes('triggerVoidShatterEnding()'));
  assert.ok(bundle.includes('e!=="phi_thang"&&e!=="tu_bo"&&e!=="pha_toai_hu_khong"'));
  assert.ok(bundle.includes('d.canhGioi>=ke?u.jsx(An,'));
  assert.ok(bundle.includes('h("Phá toái hư không")'));
  assert.ok(bundle.includes('v("void_shatter",h("Phá toái hư không")'));
  assert.ok(bundle.includes('j.action==="dotPha"?i.state.run&&i.state.run.nhanVat.canhGioi>=ke?i.triggerVoidShatterEnding()'));
  assert.ok(bundle.includes('case"pha_toai_hu_khong":return{verdict:h("Phá toái hư không"),kind:"ascended",tone:"gold"}'));
  assert.ok(bundle.includes('!(globalThis.__tuTienCoreModIds||[]).includes(p.id)&&!C.startsWith(`${O}.${p.id}_`)'));
  assert.ok(bundle.includes('/assets\\/core-(?:mods|graphics)\\/'));
  const content = JSON.parse(readFileSync(path.join(root, 'assets', 'content-DqDVq01e-meridian-tuning-v1.json'), 'utf8'));
  const tiemLong = content['/content/items/pills.yaml']?.find((item) => item.id === 'item.tiem_long_dan');
  assert.ok(tiemLong && typeof tiemLong.goi_y === 'string' && tiemLong.goi_y.trim().length > 0);
});

test('Localized language chunks and JSON-LD metadata resolve cleanly', () => {
  for (const langFile of ['lang-en-DrHwrlV0.json', 'lang-zh-74DQhhJe.json', 'lang-zh-Hant-QzymK1Y-.json']) {
    assert.ok(bundle.includes(langFile), `Bundle should reference ${langFile}`);
    assert.ok(existsSync(path.join(root, 'assets', langFile)), `${langFile} must exist`);
  }
  const ldJsonMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldJsonMatch);
  const parsed = JSON.parse(ldJsonMatch[1]);
  assert.equal(parsed.name, 'Vạn Kiếp Tu Tiên');
});
