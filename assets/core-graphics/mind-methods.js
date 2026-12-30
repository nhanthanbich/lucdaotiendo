const MAX_MIND_METHOD_DISCOUNT = 0.9;

function readCoreExport(moduleId, exportName) {
  const moduleEntry = globalThis.__tuTienPatch?.[moduleId];
  if (!Array.isArray(moduleEntry) || typeof moduleEntry[0] !== 'string' || typeof moduleEntry[1] !== 'function') {
    throw new Error(`Core module "${moduleId}" is unavailable.`);
  }

  const exportIndex = moduleEntry[0].split(',').indexOf(exportName);
  if (exportIndex < 0) {
    throw new Error(`Core export "${exportName}" is unavailable in "${moduleId}".`);
  }

  return moduleEntry[1]()[exportIndex];
}

function mindMethodDiscount(item) {
  if (item?.loai !== 'cong_phap' || item.chieu || !item.ngu_linh) return undefined;

  const discount = item.ngu_linh.giam_ngu_luc;
  if (discount === undefined) return undefined;
  if (
    typeof discount !== 'number' ||
    !Number.isFinite(discount) ||
    discount < 0 ||
    discount > MAX_MIND_METHOD_DISCOUNT
  ) {
    throw new RangeError(`Mind method "${item.id}" has an invalid control-power discount.`);
  }
  return discount;
}

export function installMindMethodRules(mod) {
  if (!mod || typeof mod.patch !== 'function') {
    throw new TypeError('Mind-method rules require a valid mod handle.');
  }

  const familiarTechniques = readCoreExport('core/familiar/slots', 'familiarTechniques');
  if (typeof familiarTechniques !== 'function') {
    throw new TypeError('The familiar-technique query is not callable.');
  }

  mod.patch('core/familiar/slots', 'familiarDiscount', (original) => {
    if (typeof original !== 'function') {
      throw new TypeError('The familiar-discount hook is not callable.');
    }

    return function familiarDiscountWithMindMethods(owner, content, kind, ...args) {
      if (!owner || !content || typeof kind !== 'string') {
        throw new TypeError('Familiar discounts require an owner, content, and familiar kind.');
      }

      const totalDiscount = original(owner, content, kind, ...args);
      if (typeof totalDiscount !== 'number' || !Number.isFinite(totalDiscount)) {
        throw new TypeError('The core familiar discount is not a finite number.');
      }
      if (kind === 'linh_thu') return totalDiscount;

      const techniques = familiarTechniques(owner, content);
      if (!Array.isArray(techniques)) {
        throw new TypeError('The familiar-technique query did not return a list.');
      }

      let nativeMindDiscount = 0;
      let explicitMindDiscount = 0;
      for (const technique of techniques) {
        if (technique?.role !== 'tam_phap' || technique.kind !== kind) continue;
        if (typeof technique.discount !== 'number' || !Number.isFinite(technique.discount)) {
          throw new TypeError('A mind method has an invalid native control-power discount.');
        }

        nativeMindDiscount = Math.max(nativeMindDiscount, technique.discount);
        explicitMindDiscount = Math.max(
          explicitMindDiscount,
          mindMethodDiscount(technique.item) ?? 0,
        );
      }

      return totalDiscount - nativeMindDiscount + Math.max(nativeMindDiscount, explicitMindDiscount);
    };
  });

  mod.patch('hud/screens/character/itemRows', 'fixedItemRows', (original) => {
    if (typeof original !== 'function') {
      throw new TypeError('The item-detail hook is not callable.');
    }

    return function fixedItemRowsWithMindMethods(item, ...args) {
      const rows = original(item, ...args);
      const discount = mindMethodDiscount(item);
      if (discount === undefined) return rows;
      if (!Array.isArray(rows)) {
        throw new TypeError('The item-detail formatter did not return a list.');
      }

      let replaced = 0;
      const updatedRows = rows.map((row) => {
        if (!Array.isArray(row) || typeof row[1] !== 'string') return row;
        if (!/[\u2212-]\d+%/.test(row[1]) || !row[1].includes('·')) return row;

        replaced += 1;
        return [
          row[0],
          row[1].replace(/[\u2212-]\d+%/, `\u2212${Math.round(discount * 100)}%`),
          ...row.slice(2),
        ];
      });

      if (replaced !== 1) {
        throw new Error(`Expected one Ngự lực detail row for mind method "${item.id}", found ${replaced}.`);
      }
      return updatedRows;
    };
  });
}
