import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function replaceOnce(source, target, replacement, label) {
  const index = source.indexOf(target);
  if (index < 0 || source.indexOf(target, index + target.length) >= 0) {
    throw new Error(`Expected exactly one anchor for ${label}`);
  }
  return source.slice(0, index) + replacement + source.slice(index + target.length);
}

const bundlePath = path.join(root, 'assets', 'index-4b1dbe16.js');
let out = await readFile(bundlePath, 'utf8');

// 1. Add xepHang panel to zmn, qKn, and Moa
out = replaceOnce(
  out,
  'zmn=["nhanVat","nhanMach","nguLinh"]',
  'zmn=["nhanVat","nhanMach","nguLinh","xepHang"]',
  'zmn panels list',
);
out = replaceOnce(
  out,
  'function qKn(n){return{...n,nhatKy:!1,theCuc:!1,nhanMach:!1,nguLinh:!1,banDo:!1,chuGiai:!1,mapNotes:!1}}',
  'function qKn(n){return{...n,nhatKy:!1,theCuc:!1,nhanMach:!1,nguLinh:!1,xepHang:!1,banDo:!1,chuGiai:!1,mapNotes:!1}}',
  'qKn panel reset',
);
out = replaceOnce(
  out,
  'const n={nhanVat:!1,nhatKy:!1,theCuc:!1,nhanMach:!1,nguLinh:!1,banDo:!1,chuGiai:!1,mapNotes:!1};',
  'const n={nhanVat:!1,nhatKy:!1,theCuc:!1,nhanMach:!1,nguLinh:!1,xepHang:!1,banDo:!1,chuGiai:!1,mapNotes:!1};',
  'Moa initial panels',
);

// 2. Remove Thiên Kiêu Bảng from Nhân mạch tabs (moved to Xếp hạng)
out = replaceOnce(
  out,
  'const xba=[{key:"tree",label:S("Sơ đồ")},{key:"family",label:S("Gia phả")},{key:"board",label:S("Thiên Kiêu Bảng")},{key:"power",label:S("Bảng thế lực")},{key:"chronicle",label:S("Nhân vật chí")}]',
  'const xba=[{key:"tree",label:S("Sơ đồ")},{key:"family",label:S("Gia phả")},{key:"power",label:S("Bảng thế lực")},{key:"chronicle",label:S("Nhân vật chí")}]',
  'Nhân mạch tabs without Thiên Kiêu Bảng',
);

// 3. Add "Xếp hạng" button in top-right HUD toolbar right after Tỉ thí (and before Cấu hình)
const trophyBtn = `u.jsxs("button",{className:v("xepHang")?"dang-mo":"","aria-pressed":v("xepHang"),title:y?h("Xếp hạng"):void 0,onClick:()=>{p(!1),qn.getState().togglePanel("xepHang")},children:[a.ui==="an"?u.jsx("span",{className:"icon",style:{background:"var(--chu-do)",color:"var(--giay)",borderColor:"var(--chu-do)"},children:u.jsx("svg",{viewBox:"0 0 24 24",width:"15",height:"15",fill:"currentColor","aria-hidden":"true",children:u.jsx("path",{d:"M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"})})}):u.jsx("span",{className:"icon",children:"榜"}),h("Xếp hạng")]})`;

out = replaceOnce(
  out,
  'o&&!f&&u.jsxs("button",{title:y?h("Tỉ thí"):void 0,onClick:()=>{p(!1),G6e(i)},children:[a.ui==="an"?u.jsx(XS,{an:"chien_dau"}):u.jsx("span",{className:"icon",children:"武"}),h("Tỉ thí"),u.jsx(Mh,{k:Ml.tiThi})]}),u.jsxs("button",{title:y?h("Cấu hình")',
  `o&&!f&&u.jsxs("button",{title:y?h("Tỉ thí"):void 0,onClick:()=>{p(!1),G6e(i)},children:[a.ui==="an"?u.jsx(XS,{an:"chien_dau"}):u.jsx("span",{className:"icon",children:"武"}),h("Tỉ thí"),u.jsx(Mh,{k:Ml.tiThi})]}),o&&${trophyBtn},u.jsxs("button",{title:y?h("Cấu hình")`,
  'HUD toolbar Xếp hạng button',
);

// 4. Add native XepHangModal component and render it alongside Nhân mạch
const xepHangModalCode = `
function XepHangModal(){
  const n=Nn(o=>o.run),t=En(),[tab,setTab]=P.useState("thien_kieu");
  if(!n)return null;
  const api=globalThis.__tuTienRankings;
  const boards=(api&&api.boards)||[
    {id:"thien_kieu",title:"Thiên Kiêu"},{id:"tiem_long",title:"Tiềm Long"},
    {id:"nhan_hoang",title:"Nhân Hoàng"},{id:"tien_de",title:"Tiên Đế"},
    {id:"di_hoa",title:"Dị Hỏa"},{id:"yeu_thu",title:"Yêu Thú"},
    {id:"phap_khi",title:"Pháp Khí"},{id:"cong_phap",title:"Công Pháp"},
    {id:"ngu_linh",title:"Ngự Linh"},{id:"tong_mon",title:"Tông Môn"}
  ];
  const cached=n.modData&&n.modData.xep_hang&&n.modData.xep_hang.snapshot;
  const snapshot=P.useMemo(()=>{
    if(cached&&Object.keys(cached).length)return cached;
    return api&&typeof api.compute==="function"?api.compute({run:n,content:t.env.content,world:t.env.world}):{};
  },[n,cached,t]);
  const entries=(snapshot&&snapshot[tab])||[];
  const resolveSrc=(row)=>{
    if(row.image)return row.image;
    if(["thien_kieu","tiem_long","nhan_hoang","tien_de"].includes(tab)){
      const npc=n.npc&&n.npc[row.id];
      if(npc){
        const age=(npc.song?n.nam:(npc.namMat??n.nam))-npc.namSinh;
        return E_(Cw(row.id,npc),npc.gioiTinh,z_(npc,age),npc.danhPhan,Mw(npc,age),PT(t.env.content,npc));
      }
      if(row.id==="player"||row.id===n.nhanVat.id){
        const d=n.nhanVat;
        return UW(d.canhGioi,d.gioiTinh,uj(d),{school:ac({run:n,content:t.env.content}).combat,he:d.linhCan&&d.linhCan.he});
      }
    }
    if(["di_hoa","phap_khi","cong_phap","ngu_linh"].includes(tab))return op(row.id);
    if(tab==="yeu_thu"){
      const en=t.env.content.enemies.get(row.id);
      return en?KC(t.env.content,{id:en.id,ten:en.ten,loai:en.loai,...en.chung?{chung:en.chung}:{}}):yE("enemy",row.id);
    }
    if(tab==="tong_mon")return _Ue(row.placeId||row.id);
    return void 0;
  };
  const renderAvatar=(row)=>{
    const src=resolveSrc(row);
    const initials=String(row.ten||"?").trim().split(/\\s+/).slice(-2).map(w=>[...w][0]||"").join("");
    return src
      ? u.jsx("img",{src,alt:"",loading:"lazy",style:{width:"40px",height:"40px",borderRadius:"50%",objectFit:"cover",border:"1px solid var(--vien-hud, #cbb994)",background:"#1c1915",flexShrink:0}})
      : u.jsx("span",{style:{width:"40px",height:"40px",borderRadius:"50%",display:"grid",placeItems:"center",background:"#45445f",color:"#fff8df",fontWeight:700,fontSize:"13px",flexShrink:0},children:initials||"?"});
  };
  const detailText=(row)=>{
    if(row.power!==void 0)return \`Sức mạnh \${Math.round(row.power)} · \${row.members??0} thành viên\`;
    if(row.pham_cap!==void 0)return \`Phẩm \${row.pham_cap}\`;
    if(row.canhGioi!==void 0||row.canh_gioi!==void 0){
      const cg=Number(row.canhGioi??row.canh_gioi)||0;
      const realmName=(ki[cg]&&ki[cg].ten)||\`Cảnh giới \${cg}\`;
      return row.age!==void 0&&Number.isFinite(row.age)?\`\${realmName} · \${Math.floor(row.age)} tuổi\`:realmName;
    }
    return row.hinh_thai||"";
  };
  return u.jsxs(He,{
    title:h("Bảng xếp hạng"),
    size:"lg",
    className:"ui-relations",
    onClose:()=>qn.getState().dongPanel("xepHang"),
    closeOnBackdrop:!0,
    ariaLabel:h("Bảng xếp hạng"),
    children:[
      u.jsx(Qo,{items:boards.map(b=>({key:b.id,label:b.title})),value:tab,onChange:setTab}),
      u.jsxs("div",{className:"rel-body",style:{maxHeight:"62vh",overflowY:"auto",padding:"8px 4px"},children:[
        entries.length===0
          ? u.jsx("div",{className:"rel-trong hud-phu",children:h("Chưa có ứng viên phù hợp trong dữ liệu hiện tại.")})
          : u.jsx("div",{style:{display:"grid",gap:"6px"},children:entries.map((row,idx)=>{
              const isPlayer=row.id==="player"||(n.nhanVat&&row.id===n.nhanVat.id);
              const rank=row.rank||(idx+1);
              return u.jsxs("div",{
                style:{
                  display:"grid",
                  gridTemplateColumns:"44px 44px minmax(0,1fr) auto",
                  alignItems:"center",
                  gap:"10px",
                  padding:"8px 10px",
                  borderRadius:"4px",
                  border:isPlayer?"1px solid var(--chu-do, #991b1b)":"1px solid var(--vien-hud, #cbb994)",
                  background:isPlayer?"rgba(163,29,29,0.08)":"rgba(255,255,255,0.35)"
                },
                children:[
                  u.jsx("span",{style:{textAlign:"center",fontWeight:700,color:rank<=3?"var(--chu-do, #991b1b)":"inherit",fontSize:rank<=3?"15px":"13px"},children:\`#\${rank}\`}),
                  renderAvatar(row),
                  u.jsxs("div",{style:{minWidth:0},children:[
                    u.jsxs("div",{style:{fontWeight:600,overflowWrap:"anywhere"},children:[row.ten,isPlayer&&u.jsx("span",{style:{marginLeft:"6px",fontSize:"11px",padding:"1px 5px",borderRadius:"3px",background:"var(--chu-do,#991b1b)",color:"#fff"},children:"Ta"})]}),
                    u.jsx("div",{className:"hud-phu",style:{fontSize:"12px"},children:detailText(row)})
                  ]}),
                  u.jsx("span",{className:"hud-phu",style:{fontSize:"12px",whiteSpace:"nowrap"},children:rank<=3?["Đệ Nhất","Đệ Nhị","Đệ Tam"][rank-1]:""})
                ]
              },row.id||idx);
            })})
      ]})
    ]
  });
}
`;

out = replaceOnce(
  out,
  'function n5i(){',
  `${xepHangModalCode}function n5i(){`,
  'XepHangModal definition',
);

out = replaceOnce(
  out,
  'u.jsx(Kz,{id:"nhanMach",needRun:!0,children:u.jsx(n5i,{})})',
  'u.jsx(Kz,{id:"nhanMach",needRun:!0,children:u.jsx(n5i,{})}),u.jsx(Kz,{id:"xepHang",needRun:!0,children:u.jsx(XepHangModal,{})})',
  'Mount XepHangModal in HUD',
);

// 5. Filter built-in core modules out of the Mod puzzle tray (mod-fab) and hide the puzzle button when no external mods exist
out = replaceOnce(
  out,
  'd=Noa(n),m=n.docks.filter(T=>n.pins.includes(T.key)),_=n.docks.filter(T=>!n.pins.includes(T.key)),p=n.fabHidden;',
  'd=Noa(n).filter(T=>!(globalThis.__tuTienCoreModIds||[]).includes(T.modId)),m=n.docks.filter(T=>!(globalThis.__tuTienCoreModIds||[]).includes(T.modId)&&n.pins.includes(T.key)),_=n.docks.filter(T=>!(globalThis.__tuTienCoreModIds||[]).includes(T.modId)&&!n.pins.includes(T.key)),p=n.fabHidden||(!d.length&&!m.length&&!_.length);',
  'Hide core modules from Mod puzzle tray',
);

await writeFile(bundlePath, out, 'utf8');
console.log('Patched native Xếp hạng modal, toolbar button, and Mod tray filter cleanly.');
