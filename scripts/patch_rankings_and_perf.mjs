import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundlePath = path.join(root, 'assets', 'index-4b1dbe16.js');
let out = await readFile(bundlePath, 'utf8');

function replaceOnce(source, target, replacement, label) {
  const index = source.indexOf(target);
  if (index < 0 || source.indexOf(target, index + target.length) >= 0) {
    throw new Error(`Expected exactly one anchor for ${label}`);
  }
  return source.slice(0, index) + replacement + source.slice(index + target.length);
}

// 1. Eliminate 8-second hang on mobile/autosave caused by missing saveSealer.worker-CvyVo4lN.js
out = replaceOnce(
  out,
  'function dRi(){if(py!==void 0)return py;try{return typeof Worker>"u"?py=null:(py=new Worker(new URL("/assets/saveSealer.worker-CvyVo4lN.js",import.meta.url),{type:"module"}),py.onmessage=n=>{const e=A_n.get(n.data.id);e&&(A_n.delete(n.data.id),clearTimeout(e.timer),n.data.encoded!==void 0?(X1r=0,e.resolve(n.data.encoded)):(k0n=void 0,e.reject(new Error(n.data.error??"seal"))))},py.onerror=()=>_Ut("save worker lỗi"),py)}catch{return py=null}}',
  'function dRi(){return null}',
  'Disable missing saveSealer worker to prevent 8s save stall',
);

// 2. Upgrade XepHangModal: Top 20 display + player rank ("Vô hạng"), Tiên Đế lock message, Ngự Linh labels, and richer image fallbacks
const modalStart = out.indexOf('function XepHangModal(){');
const modalEnd = out.indexOf('function n5i(){', modalStart);
if (modalStart < 0 || modalEnd <= modalStart) {
  throw new Error('Missing XepHangModal boundaries');
}

const newModal = `function XepHangModal(){
  const n=Nn(o=>o.run),t=En(),[tab,setTab]=P.useState("thien_kieu");
  if(!n)return null;
  const api=globalThis.__tuTienRankings;
  const boards=(api&&api.boards)||[
    {id:"thien_kieu",title:"Thiên Kiêu",isCultivator:!0},{id:"tiem_long",title:"Tiềm Long",isCultivator:!0},
    {id:"nhan_hoang",title:"Nhân Hoàng",isCultivator:!0},{id:"tien_de",title:"Tiên Đế",isCultivator:!0},
    {id:"di_hoa",title:"Dị Hỏa"},{id:"yeu_thu",title:"Yêu Thú"},
    {id:"phap_khi",title:"Pháp Khí"},{id:"cong_phap",title:"Công Pháp"},
    {id:"ngu_linh",title:"Ngự Linh"},{id:"tong_mon",title:"Tông Môn"}
  ];
  const inTienGioi=api&&typeof api.isTienGioi==="function"?api.isTienGioi(n):(n.nhanVat&&n.nhanVat.canhGioi>5);
  const npcCount=n&&n.npc?Object.keys(n.npc).length:0;
  const snapshot=P.useMemo(()=>{
    return api&&typeof api.compute==="function"?api.compute({run:n,content:t.env.content,world:t.env.world}):{};
  },[n.nam,npcCount,n.nhanVat&&n.nhanVat.canhGioi,n.nhanVat&&n.nhanVat.tuVi,inTienGioi,t]);
  const allEntries=(snapshot&&snapshot[tab])||[];
  const isCultivatorTab=["thien_kieu","tiem_long","nhan_hoang","tien_de"].includes(tab);
  const entries=isCultivatorTab?allEntries.slice(0,20):allEntries;
  const playerId=(n.nhanVat&&n.nhanVat.id)||"player";
  const playerEntry=isCultivatorTab?allEntries.find(r=>r.id==="player"||r.id===playerId):null;
  const resolveSrc=(row)=>{
    if(row.image)return row.image;
    if(isCultivatorTab){
      const npc=n.npc&&n.npc[row.id];
      if(npc){
        const age=(npc.song?n.nam:(npc.namMat??n.nam))-npc.namSinh;
        return E_(Cw(row.id,npc),npc.gioiTinh,z_(npc,age),npc.danhPhan,Mw(npc,age),PT(t.env.content,npc));
      }
      if(row.id==="player"||row.id===playerId){
        const d=n.nhanVat;
        return UW(d.canhGioi,d.gioiTinh,uj(d),{school:ac({run:n,content:t.env.content}).combat,he:d.linhCan&&d.linhCan.he});
      }
    }
    if(["di_hoa","phap_khi","cong_phap"].includes(tab)){
      const s=op(row.id);
      if(s)return s;
      if(tab==="di_hoa")return "/img/node/linh_hoa.webp";
      if(tab==="phap_khi")return "/img/node/phap_khi.webp";
      return "/img/node/cong_phap.webp";
    }
    if(tab==="yeu_thu"||tab==="ngu_linh"){
      const en=t.env.content.enemies.get(row.id);
      const s=en?KC(t.env.content,{id:en.id,ten:en.ten,loai:en.loai,...en.chung?{chung:en.chung}:{}}):yE("enemy",row.id);
      if(s)return s;
      const stem=String(row.id||"").replace(/^enemy\\./,"");
      if(stem)return \`/assets/core-graphics/van_kiep_hoa_do_giam/ui/enemy_avatar/\${stem}.webp\`;
    }
    if(tab==="tong_mon")return _Ue(row.placeId||row.id)||"/img/node/tong_mon.webp";
    return void 0;
  };
  const renderAvatar=(row)=>{
    const src=resolveSrc(row);
    const initials=String(row.ten||"?").trim().split(/\\s+/).slice(-2).map(w=>[...w][0]||"").join("");
    return src
      ? u.jsx("img",{src,alt:"",loading:"lazy",onError:ev=>{const img=ev.currentTarget;const span=document.createElement("span");span.style.cssText="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#45445f;color:#fff8df;font-weight:700;font-size:13px;flex-shrink:0";span.textContent=initials||"?";img.replaceWith(span);},style:{width:"40px",height:"40px",borderRadius:"50%",objectFit:"cover",border:"1px solid var(--vien-hud, #cbb994)",background:"#1c1915",flexShrink:0}})
      : u.jsx("span",{style:{width:"40px",height:"40px",borderRadius:"50%",display:"grid",placeItems:"center",background:"#45445f",color:"#fff8df",fontWeight:700,fontSize:"13px",flexShrink:0},children:initials||"?"});
  };
  const detailText=(row)=>{
    if(row.power!==void 0)return \`Sức mạnh \${Math.round(row.power)} · \${row.members??0} thành viên\`;
    if(row.pham_cap!==void 0)return \`Phẩm \${row.pham_cap}\`;
    if(row.ngu_linh_loai!==void 0){
      const cg=Number(row.canh_gioi)||0;
      const realmName=(ki[cg]&&ki[cg].ten)||\`Cảnh giới \${cg}\`;
      return \`\${row.ngu_linh_loai} · \${realmName}\`;
    }
    if(row.canhGioi!==void 0||row.canh_gioi!==void 0){
      const cg=Number(row.canhGioi??row.canh_gioi)||0;
      const realmName=(ki[cg]&&ki[cg].ten)||\`Cảnh giới \${cg}\`;
      return row.age!==void 0&&Number.isFinite(row.age)?\`\${realmName} · \${Math.floor(row.age)} tuổi\`:realmName;
    }
    return row.hinh_thai||"";
  };
  const renderRow=(row,idx,customRank)=>{
    const isPlayer=row.id==="player"||(n.nhanVat&&row.id===n.nhanVat.id);
    const rank=customRank!==void 0?customRank:(row.rank||(idx+1));
    return u.jsxs("div",{
      style:{
        display:"grid",
        gridTemplateColumns:"52px 44px minmax(0,1fr) auto",
        alignItems:"center",
        gap:"10px",
        padding:"8px 10px",
        borderRadius:"4px",
        border:isPlayer?"1px solid var(--chu-do, #991b1b)":"1px solid var(--vien-hud, #cbb994)",
        background:isPlayer?"rgba(163,29,29,0.08)":"rgba(255,255,255,0.35)"
      },
      children:[
        u.jsx("span",{style:{textAlign:"center",fontWeight:700,color:typeof rank==="number"&&rank<=3?"var(--chu-do, #991b1b)":"inherit",fontSize:typeof rank==="number"&&rank<=3?"15px":"13px"},children:typeof rank==="number"?\`#\${rank}\`:rank}),
        renderAvatar(row),
        u.jsxs("div",{style:{minWidth:0},children:[
          u.jsxs("div",{style:{fontWeight:600,overflowWrap:"anywhere"},children:[row.ten,isPlayer&&u.jsx("span",{style:{marginLeft:"6px",fontSize:"11px",padding:"1px 5px",borderRadius:"3px",background:"var(--chu-do,#991b1b)",color:"#fff"},children:"Ta"})]}),
          u.jsx("div",{className:"hud-phu",style:{fontSize:"12px"},children:detailText(row)})
        ]}),
        u.jsx("span",{className:"hud-phu",style:{fontSize:"12px",whiteSpace:"nowrap"},children:typeof rank==="number"&&rank<=3?["Đệ Nhất","Đệ Nhị","Đệ Tam"][rank-1]:""})
      ]
    },row.id||idx);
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
        tab==="tien_de"&&!inTienGioi
          ? u.jsx("div",{className:"rel-trong hud-phu",style:{padding:"28px 16px",textAlign:"center"},children:h("Thiên cơ bất khả lộ — Bước qua Tiên Môn sang Tiên Giới mới có thể dòm ngó.")})
          : u.jsxs("div",{style:{display:"grid",gap:"6px"},children:[
              isCultivatorTab&&n.nhanVat&&u.jsxs("div",{style:{marginBottom:"4px",paddingBottom:"8px",borderBottom:"1px dashed var(--vien-hud, #cbb994)"},children:[
                u.jsx("div",{className:"hud-phu",style:{fontSize:"11px",marginBottom:"4px"},children:playerEntry?h("Thứ hạng của ngươi (Top 100 · Hiển thị Top 20)"):h("Thứ hạng của ngươi: Vô hạng (chưa lọt Top 100 · Hiển thị Top 20)")}),
                renderRow({...n.nhanVat,id:playerId,age:Math.max(0,n.nam-(n.nhanVat.namSinh??(n.nam-(n.nhanVat.tuoi??12))))},-1,playerEntry?playerEntry.rank:"Vô hạng")
              ]}),
              entries.length===0
                ? u.jsx("div",{className:"rel-trong hud-phu",children:h("Chưa có ứng viên phù hợp trong dữ liệu hiện tại.")})
                : entries.map((row,idx)=>renderRow(row,idx))
            ]})
      ]})
    ]
  });
}
`;

out = out.slice(0, modalStart) + newModal + out.slice(modalEnd);
await writeFile(bundlePath, out, 'utf8');
console.log('Updated saveSealer worker fix and XepHangModal cleanly.');
