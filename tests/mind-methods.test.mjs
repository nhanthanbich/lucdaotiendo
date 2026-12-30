import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(
  new URL('../assets/core-graphics/mind-methods.js', import.meta.url),
  'utf8',
);
const { installMindMethodRules } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
);

function setup(techniques) {
  const patches = new Map();
  globalThis.__tuTienPatch = {
    'core/familiar/slots': [
      'familiarTechniques',
      () => [(owner, content) => techniques],
    ],
  };

  installMindMethodRules({
    patch(module, name, wrapper) {
      patches.set(`${module}:${name}`, wrapper);
    },
  });
  return patches;
}

function mindMethod(kind, discount, explicitDiscount) {
  return {
    kind,
    role: 'tam_phap',
    discount,
    item: {
      id: `item.${kind}`,
      loai: 'cong_phap',
      ngu_linh: {
        loai: kind,
        ...(explicitDiscount === undefined ? {} : { giam_ngu_luc: explicitDiscount }),
      },
    },
  };
}

test('mind-method discounts replace the same-kind baseline and keep other sources additive', () => {
  const methods = [
    mindMethod('hon', 0.3, 0.45),
    mindMethod('hon', 0.2, 0.4),
    { kind: 'hon', role: 'bao_vat', discount: 0.1, item: { id: 'artifact' } },
  ];
  const patches = setup(methods);
  const owner = {};
  const content = {};

  const discount = patches.get('core/familiar/slots:familiarDiscount')(
    (currentOwner, currentContent, kind) => {
      assert.equal(currentOwner, owner);
      assert.equal(currentContent, content);
      assert.equal(kind, 'hon');
      return 0.4;
    },
  );

  assert.equal(discount(owner, content, 'hon'), 0.55);
});

test('mind-method discounts do not affect pets or unrelated familiar kinds', () => {
  const methods = [mindMethod('hon', 0.3, 0.45), mindMethod('trung', 0.3, 0.45)];
  const patches = setup(methods);
  const discount = patches.get('core/familiar/slots:familiarDiscount')(
    (_owner, _content, kind) => (kind === 'linh_thu' ? 0 : 0.3),
  );

  assert.equal(discount({}, {}, 'linh_thu'), 0);
  assert.equal(discount({}, {}, 'hon'), 0.45);
  assert.equal(discount({}, {}, 'trung'), 0.45);
});

test('item details display the configured Ngự lực discount instead of the tier default', () => {
  const item = mindMethod('hon', 0.3, 0.45).item;
  const patches = setup([]);
  const fixedRows = patches.get('hud/screens/character/itemRows:fixedItemRows')(
    () => [['Ngự lực', 'Quỷ Hồn −30% · không giảm cho Linh Thú · lấy mức cao nhất']],
  );

  assert.deepEqual(fixedRows(item), [
    ['Ngự lực', 'Quỷ Hồn −45% · không giảm cho Linh Thú · lấy mức cao nhất'],
  ]);
});
