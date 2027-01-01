import{d as w,a as k,m as T,b as p,u as d,s as u,z as v,l as D,A as $,i as j,e as y,f as _,g as x,h as C,O as N,j as V}from"./index-4b1dbe16.js?core-runtime-v2";import"./react-Bi8-4sak.js?core-runtime-v2";let g;function E(){return g??(g=Promise.all(N.map(async n=>[n,await V(n)])).then(n=>Object.fromEntries(n.filter(([,a])=>a)))),g.catch(()=>g=void 0),g}async function m(n){const a=await fetch(n);if(!a.ok)throw new Error(`${n}: HTTP ${a.status}`);return await a.json()}async function K(n,a){var r;const[t,o]=await Promise.all([m("/data/dia-danh.json"),m("/data/quoc-gia.json")]),i=l=>Object.fromEntries(l.map(s=>[s.id,s.ten])),e=a==="vi"?void 0:await m(`/data/ten-${a}.json`).catch(()=>{}),c=(r=T().find(l=>l.code===n))==null?void 0:r.placeNames;return{vi:{dia_danh:i(t),quoc_gia:i(o)},reference:e,mod:c}}async function O(n,a,t=!0){const o=C();if(!o)throw new Error(k("Nội dung game chưa tải xong."));const i=await E(),e=a==="vi"?void 0:i[a],c=e?y(e).ui:void 0,r=d(n),l=new Set;for(const s of Object.values(i))for(const h of Object.keys(y(s).ui))l.add(h);for(const s of _())if(s!==n)for(const h of d(s))for(const b of Object.keys(h))l.add(b);return x({code:n,docs:o.merged??o.base,official:Object.values(i),reference:[...e?[e]:[],...a==="vi"?[]:p(a).map(s=>s.files)],referenceUi:[...c?[c]:[],...a==="vi"?[]:d(a)],mod:p(n).map(s=>s.files),modUi:r,uiKeys:l,places:t?await K(n,a):void 0})}const L=n=>`lang_${n.toLowerCase().replace(/[^a-z0-9]+/g,"_")}`;function S(n,a){const t=[`id: ${L(n)}`,`name: ${JSON.stringify(`${n} translation`)}`,"version: 0.1.0",`description: ${JSON.stringify(`Translation (${n}) for Vạn Kiếp Tu Tiên ${$.version}`)}`];return j(n)||t.push("language:",`  code: ${n}`,`  name: ${JSON.stringify(n)}   # your language's own name, e.g. Русский`,`  fallback: ${a}`,`  placeNames: i18n/${n}/_places.json`),t.join(`
`)+`
`}function U(n,a,t,o){const i=t.stats,e=i.uiTotal-i.uiDone,c=i.fieldTotal-i.fieldDone,r=i.dropped.length?i.dropped.map(l=>`  - ${l}`).join(`
`):"  (none / không có)";return`Translation kit "${n}" — Vạn Kiếp Tu Tiên ${$.version}
Bộ dịch "${n}" — Vạn Kiếp Tu Tiên ${$.version}

Reference / bản tham chiếu: ${a}
UI strings / câu giao diện: ${i.uiTotal} (translated / đã dịch ${i.uiDone}, # TODO ${e})
Content fields / field nội dung: ${i.fieldTotal} (translated / đã dịch ${i.fieldDone}, # TODO ${c})
Dropped (no longer in the game) / bị bỏ (game không còn):
${r}

== English ==
1. Translate the files in i18n/${n}/. Lines marked "# TODO" are not translated yet: they are prefilled with the
   ${a==="vi"?"Vietnamese original":`"${a}" text`}; "# vi:" shows the Vietnamese original. Remove "# TODO" when done (optional).
   _ui.yaml: interface sentences (key = Vietnamese sentence, keep it unchanged). Other .yaml: id -> { field path -> text }.
   _places.json: map place names (dia_danh) and countries (quoc_gia).
2. Keep {variables} exactly, keep RichText tags (<b>…</b>…), keep line breaks (\\n).
3. ${o?"mod.yaml: set language.name to your language's own name (e.g. Русский); change id / name / author if you like.":`Your mod already declares "${n}": copy the files into its i18n/${n}/ folder.`}
4. Zip the folder (mod.yaml at the top) and install it: Settings -> Mods -> Install mod. Or use "Open working folder"
   (Chrome / Edge) to test while editing. Then pick the language in Settings -> Interface -> Language.
5. When the game updates: download the kit again with your code while your mod is enabled. Your text is kept, new lines get "# TODO",
   lines the game no longer has are dropped (listed above).

== Tiếng Việt ==
1. Dịch các file trong i18n/${n}/. Dòng có "# TODO" là chưa dịch: đang điền sẵn ${a==="vi"?"chữ Việt gốc":`chữ "${a}"`};
   "# vi:" là chữ Việt gốc để đối chiếu. Dịch xong có thể xóa "# TODO".
   _ui.yaml: câu giao diện (khóa là câu Việt, giữ nguyên). File .yaml khác: id -> { đường field -> chữ }.
   _places.json: tên địa danh (dia_danh) và nước (quoc_gia) trên bản đồ.
2. Giữ nguyên {biến}, thẻ RichText (<b>…</b>…), xuống dòng (\\n).
3. ${o?"mod.yaml: đặt language.name là tên tự gọi của ngôn ngữ (vd Русский); đổi id / name / author tùy ý.":`Mod của bạn đã khai "${n}": chép các file vào thư mục i18n/${n}/ của nó.`}
4. Nén thư mục (mod.yaml ở ngoài cùng) rồi cài: Cấu hình -> Mods -> Cài mod. Hoặc dùng "Mở thư mục đang làm" (Chrome / Edge) để
   thử ngay khi sửa. Rồi chọn ngôn ngữ ở Cấu hình -> Giao diện -> Ngôn ngữ.
5. Game ra bản mới: bật mod, tải lại bộ dịch với mã của mình. Chữ đã dịch được giữ, câu mới có "# TODO", câu game không còn bị bỏ
   (liệt kê ở trên).
`}function M(n,a,t){const o=!T().some(e=>e.code===n)&&!p(n).length&&!d(n).length,i={"README.txt":u(U(n,a,t,o))};o&&(i["mod.yaml"]=u(S(n,a)));for(const[e,c]of Object.entries(t.files))i[`i18n/${n}/${e}`]=u(c);return v(i)}async function A(n,a){const t=await O(n,a);await w(new Blob([M(n,a,t)],{type:"application/zip"}),`lang_${n}.zip`)}const f=new Map;function F(n){let a=f.get(n);return a||(a=O(n,D(n).baseLang,!1).then(({stats:t})=>({done:t.uiDone+t.fieldDone,total:t.uiTotal+t.fieldTotal})),a.catch(()=>f.delete(n)),f.set(n,a)),a}export{A as downloadTranslationKit,L as kitModId,O as prepareTranslationKit,M as translationKitZip,F as translationProgress};
