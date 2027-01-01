import test from 'node:test';
import assert from 'node:assert/strict';
import { awakeningLines, showAwakening } from '../assets/awakening-intro.mjs';

test('Awakening: single dialog, ordered monologue, cleanup and fresh next run', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original);
    else delete globalThis.document;
  });
  const mounted = new Set();
  globalThis.document = {
    body: { append(node) { mounted.add(node); } },
    createElement(tag) {
      assert.equal(tag, 'dialog');
      const nodes = { p: {}, button: {} };
      return {
        style: {}, setAttribute() {}, querySelector: selector => nodes[selector],
        showModal() { assert.ok(mounted.has(this)); },
        close() { this.onclose(); }, remove() { mounted.delete(this); }
      };
    }
  };
  assert.equal(awakeningLines.length, 5);
  assert.match(awakeningLines.join(' '), /xuyên không/);
  for (let run = 0; run < 2; run++) {
    const done = showAwakening();
    assert.equal(showAwakening(), done);
    assert.equal(mounted.size, 1);
    const [dialog] = mounted;
    for (const text of awakeningLines) {
      assert.ok(mounted.has(dialog));
      assert.equal(dialog.querySelector('p').textContent, text);
      dialog.querySelector('button').onclick();
    }
    assert.equal(mounted.size, 0);
    await done;
  }
});
