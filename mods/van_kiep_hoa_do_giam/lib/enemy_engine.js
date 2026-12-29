// SINH TỰ ĐỘNG bởi tools/tach_quai.cjs từ mod cũ v1.9.1 (bộ giải quyết ảnh quái / linh thú theo dữ liệu, không đọc DOM).
const MOD_ID='van_kiep_hoa_do_giam';
  const ART_KEYS = [
    // Beasts, Spirits, Plants, Elementals (32)
    'yeu_thu_vien', 'yeu_thu_hung', 'yeu_thu_ho', 'yeu_thu_xa', 'yeu_thu_lang',
    'yeu_thu_ho_ly', 'yeu_thu_trung', 'yeu_thu_dieu', 'yeu_thu_quy_nguu', 'yeu_thu_thuy',
    'yeu_moc_linh', 'yeu_thach_linh', 'yeu_hoa_bang_linh', 'yeu_linh_loc',
    'yeu_thiem', 'yeu_thu_chuot', 'yeu_ngu_nhan', 'yeu_hac',
    'yeu_duoc_tinh', 'yeu_khi_linh', 'yeu_giac_thu', 'yeu_bien_buc',
    'yeu_linh_mieu', 'yeu_sa_tich',
    // New v7.0.3 Special Beasts & Elementals (8)
    'yeu_giao_long', 'yeu_phuong_hoang', 'yeu_hung_thu', 'yeu_ky_lan',
    'yeu_ngoc_tho', 'yeu_nhen_doc', 'yeu_ngo_cong', 'yeu_loi_linh', 'yeu_cuu_vi_ho', 'yeu_bach_ho_than', 'yeu_huyen_vu', 'yeu_tam_bao_dieu', 'yeu_thanh_long', 'yeu_kim_si_dieu', 'yeu_ung',
    // Undead & Puppets (5)
    'cuong_thi', 'ta_vat_u_hon', 'ta_vat_bach_cot', 'ta_vat_quy_nu', 'khoi_loi',
    // Enemy Cultivators, Martial Guards & NPC Full-Body Sync (21: 9 old + 12 new v7.0.3)
    'tu_si_kiem_dich', 'phu_su', 'tu_si_lao_dich', 'vo_tang_dich',
    'nu_tu_dich', 'tu_si_hop_hoan_nu', 'thich_khach', 'boss_ma_ton', 'tu_si_quan_binh',
    'nu_kiem_tu', 'nu_bang_phap', 'nu_ma_doc', 'nu_thich_khach', 'nu_lao_to',
    'nam_the_tu', 'nam_hoa_loi', 'nam_bang_phap', 'nam_dan_nhac',
    'nam_ma_tre', 'nam_quy_tu', 'nam_son_tac',
    // Hóa Hình Nhân Dạng cho Linh Thú Ngũ Giai / Hóa Thần (8)
    'hh_kim_si_nam', 'hh_thanh_long_nam', 'hh_cuu_vi_nu', 'hh_phuong_hoang_nu',
    'hh_bach_ho_nam', 'hh_huyen_vu_nam', 'hh_ngoc_tho_nu', 'hh_doc_trung_nu'
  ];

  // v1.1.0: mọi khóa có ảnh trong ui/enemy_body (73 cũ vẽ lại + 72 nhóm mới), sinh lúc đóng gói
  const ART_KEYS_CO = 'boss_doc_lao boss_hop_hoan boss_huyet_ma boss_ma_ton cuong_thi hh_bach_ho_nam hh_cuu_vi_nu hh_doc_trung_nu hh_huyen_vu_nam hh_kim_si_nam hh_ngoc_tho_nu hh_phuong_hoang_nu hh_thanh_long_nam khoi_loi khoi_loi_dong khoi_loi_thu nam_bang_phap nam_bo_khoai nam_chuong_mon nam_co_su nam_dan_nhac nam_dan_su nam_dao_tac nam_de_tu nam_hoa_loi nam_hoa_su nam_hop_hoan nam_khi_su nam_khoi_loi_su nam_loi_su nam_ma_tre nam_nhac_su nam_quy_tu nam_son_tac nam_the_tu nam_thuat_si nam_thuy_tac nam_tieu_su nam_tran_su nam_tuong_quan nu_bang_phap nu_chuong_mon nu_dan_su nu_de_tu nu_doc_tu nu_hoa_su nu_khi_su nu_khoi_loi_su nu_kiem_tu nu_lao_to nu_loi_su nu_ma_doc nu_ma_tu nu_nhac_su nu_ni_co nu_phap_tu nu_phu_su nu_quy_tu nu_the_tu nu_thich_khach nu_tran_su nu_tu_dich phu_su ta_vat_am_binh ta_vat_bach_cot ta_vat_chi_nhan ta_vat_nga_quy ta_vat_quy_nu ta_vat_quy_vuong ta_vat_thuy_quy ta_vat_u_hon thi_khuyen thi_phi_cuong thi_thuy thich_khach tu_si_hop_hoan_nu tu_si_kiem_dich tu_si_lao_dich tu_si_quan_binh vo_tang_dich yeu_bach_ho_than yeu_bang_phach yeu_bao yeu_bien_buc yeu_co_trung yeu_cuu_vi_ho yeu_diep yeu_duoc_tinh yeu_duong yeu_giac_thu yeu_giai yeu_giao_long yeu_hac yeu_han_giao yeu_hat yeu_hoa_bang_linh yeu_hoa_linh yeu_hoa_yeu yeu_hung_thu yeu_huyen_vu yeu_ke yeu_khi_linh yeu_kieu yeu_kim_si_dieu yeu_kim_trung yeu_kinh_ngu yeu_ky_lan yeu_linh_loc yeu_linh_mieu yeu_loan yeu_loi_linh yeu_ly_long yeu_moc_linh yeu_nghi yeu_ngo_cong yeu_ngoc_tho yeu_ngoc_tinh yeu_ngu_nhan yeu_nguu yeu_nhen_doc yeu_phong yeu_phong_yeu yeu_phuong_hoang yeu_sa_tich yeu_sa_trung yeu_tam_bao_dieu yeu_te yeu_thach_linh yeu_thanh_long yeu_thiem yeu_thu_chuot yeu_thu_dieu yeu_thu_ho yeu_thu_ho_ly yeu_thu_hung yeu_thu_lang yeu_thu_quy_nguu yeu_thu_thuy yeu_thu_trung yeu_thu_vien yeu_thu_xa yeu_thuy_linh yeu_tru yeu_tuong yeu_ung'.split(' ');
  for (const k of ART_KEYS_CO) if (!ART_KEYS.includes(k)) ART_KEYS.push(k);

  // v1.1.0: tách các nhóm từng dùng chung một ảnh (bảng 5.4 của kế hoạch vẽ). Khớp theo tên có dấu, (^|\s)…(\s|$) thay cho \b.
  // [biểu thức, khóa, phạm vi]: 'thu' = thú / yêu / tà vật (không phải tu sĩ người), 'nguoi' = tu sĩ người, 'all' = mọi loại
  const W = (s) => new RegExp(`(^|\\s)(${s})(\\s|$)`, 'i');
  const NEW_ART_RULES = [
    [W('âm binh|âm tướng|quỷ tốt'), 'ta_vat_am_binh', 'all'],
    [W('quỷ vương|vạn oán quỷ|hồn vương'), 'ta_vat_quy_vuong', 'all'],
    [W('ngạ quỷ|sơn quỷ|điếu tử quỷ'), 'ta_vat_nga_quy', 'all'],
    [W('thủy quỷ|nịch hồn|trầm giang quỷ|hải u linh'), 'ta_vat_thuy_quy', 'all'],
    [W('chỉ nhân'), 'ta_vat_chi_nhan', 'all'],
    [W('phi cương|hạn bạt|cương thi tướng|bất hóa cốt'), 'thi_phi_cuong', 'all'],
    [W('thủy thi|trầm uyên thi|băng thi'), 'thi_thuy', 'all'],
    [W('thi khuyển'), 'thi_khuyen', 'all'],
    [/khôi xạ thủ|chiến khôi|đồng giáp khôi|thanh đồng cự khôi|đồng sa khôi/i, 'khoi_loi_dong', 'all'],
    [W('mộc hầu khôi|mộc lang khôi|đồng hạc khôi|hầu khôi|lang khôi|hạc khôi'), 'khoi_loi_thu', 'all'],
    [W('hạt|hạt vương|hạt hoàng'), 'yeu_hat', 'thu'],
    [/hoàng phong|kim sí phong|phong hậu|phi hoàng|huyết văn/i, 'yeu_phong', 'thu'],
    [W('nghĩ|nghĩ hậu|hỏa nghĩ'), 'yeu_nghi', 'thu'],
    [/tằm cổ|độc cổ|huyết cổ|cổ mẫu|cổ vương|kim tằm/i, 'yeu_co_trung', 'thu'],
    [/kim giáp trùng|phệ kim trùng|xuyên giáp|kim trùng/i, 'yeu_kim_trung', 'thu'],
    [/sa trùng|cự trùng|huyết đỉa|(^|\s)đỉa(\s|$)/i, 'yeu_sa_trung', 'thu'],
    [W('điệp|huyễn điệp'), 'yeu_diep', 'thu'],
    [W('giải|kiềm giải'), 'yeu_giai', 'thu'],
    [W('báo|báo vương'), 'yeu_bao', 'thu'],
    [/tê ngưu|(^|\s)tê(\s|$)|tê vương/i, 'yeu_te', 'thu'],
    [/quỳ ngưu|cự ngưu/i, 'yeu_nguu', 'thu'],
    [W('trư|trư vương'), 'yeu_tru', 'thu'],
    [W('dương|dương vương'), 'yeu_duong', 'thu'],
    [W('tượng|cự tượng'), 'yeu_tuong', 'thu'],
    [/(^|\s)loan(\s|$)|ấu sồ|tất phương/i, 'yeu_loan', 'thu'],
    [W('kê|kê vương'), 'yeu_ke', 'thu'],
    [W('kiêu'), 'yeu_kieu', 'thu'],
    [/hàn giao|băng giao/i, 'yeu_han_giao', 'thu'],
    [/kình/i, 'yeu_kinh_ngu', 'thu'],
    [/ly long/i, 'yeu_ly_long', 'thu'],
    [/^thủy linh$/i, 'yeu_thuy_linh', 'thu'],
    [/hỏa tinh|dung nham linh/i, 'yeu_hoa_linh', 'thu'],
    [/phách(\s|$)|băng lăng tinh|băng tuyết cự linh/i, 'yeu_bang_phach', 'thu'],
    [/toàn phong yêu|vụ yêu|chướng khí yêu/i, 'yeu_phong_yeu', 'thu'],
    [/thực nhân hoa|đào hoa tinh|kinh cức tinh|đằng yêu|thanh trúc tinh/i, 'yeu_hoa_yeu', 'thu'],
    [/ngọc tủy tinh|huyết ngọc tinh/i, 'yeu_ngoc_tinh', 'thu'],
    [/huyết hải lão ma|huyết ma trưởng lão|huyết ma hộ pháp/i, 'boss_huyet_ma', 'nguoi'],
    [/ngũ độc trưởng lão/i, 'boss_doc_lao', 'nguoi'],
    [/hợp hoan lão quái/i, 'boss_hop_hoan', 'nguoi'],
    [/hợp hoan công tử|song tu đệ tử/i, 'nam_hop_hoan', 'nguoi'],
    [/cổ sư|dưỡng cổ|luyện cổ|miếu chúc/i, 'nam_co_su', 'nguoi'],
    [/đan sư|đan tôn|thanh nang/i, 'nam_dan_su', 'nguoi'],
    [/nhạc sư|nhạc tôn|thiên lại/i, 'nam_nhac_su', 'nguoi'],
    [/hỏa sư|hỏa tôn|ly hỏa chân/i, 'nam_hoa_su', 'nguoi'],
    [/lôi sư|lôi tôn|kinh lôi chân/i, 'nam_loi_su', 'nguoi'],
    [/trận sư|trận tôn|chu thiên chân/i, 'nam_tran_su', 'nguoi'],
    [/khôi (lỗi )?sư|thiên cơ khôi/i, 'nam_khoi_loi_su', 'nguoi'],
    [/khí sư|khí tôn|thiên công chân/i, 'nam_khi_su', 'nguoi'],
    [/chưởng môn|chấp pháp/i, 'nam_chuong_mon', 'nguoi'],
    [/tạp dịch|ký danh|đệ tử|chấp sự|nội môn|chân truyền/i, 'nam_de_tu', 'nguoi'],
    [/thuật sĩ|đạo nhân|tán nhân/i, 'nam_thuat_si', 'nguoi'],
    [/bộ khoái|bộ đầu|nha dịch|đề hình|đề kỵ/i, 'nam_bo_khoai', 'nguoi'],
    [/(^|\s)tướng(\s|$)|thống lĩnh|biên úy|tuần biên sứ/i, 'nam_tuong_quan', 'nguoi'],
    [/tiêu sư|tiêu đầu|hộ viện|liệp yêu|song câu/i, 'nam_tieu_su', 'nguoi'],
    [/thủy tặc|hải khấu|thuyền chủ|hải diêm la|tiềm giang/i, 'nam_thuy_tac', 'nguoi'],
    [/đạo tặc|lương thượng|xuyên tường|phi diêm|đạo mộ/i, 'nam_dao_tac', 'nguoi'],
  ];
  // khóa người nam → bản nữ khi quái là nữ
  const NU_CUA = {
    nam_dan_su: 'nu_dan_su', nam_nhac_su: 'nu_nhac_su', nam_hoa_su: 'nu_hoa_su', nam_loi_su: 'nu_loi_su', nam_tran_su: 'nu_tran_su',
    nam_khi_su: 'nu_khi_su', nam_khoi_loi_su: 'nu_khoi_loi_su', nam_de_tu: 'nu_de_tu', nam_chuong_mon: 'nu_chuong_mon',
    nam_hop_hoan: 'tu_si_hop_hoan_nu', nam_co_su: 'nu_doc_tu', nam_quy_tu: 'nu_quy_tu', nam_the_tu: 'nu_the_tu',
  };
  function resolveNewArt(e) {
    const ten = String(e.ten || '').normalize('NFC');
    if (!ten) return null;
    const laNguoi = e.loai === 'tu_si' && !e.toc && e.chung !== 'yeu';
    for (const [re, key, pv] of NEW_ART_RULES) {
      if (pv === 'thu' && laNguoi) continue;
      if (pv === 'nguoi' && !laNguoi) continue;
      if (!re.test(ten)) continue;
      // đệ tử / chưởng môn của tà phái giữ ảnh tà phái (Ma Môn Tạp Dịch, Cản Thi Đệ Tử…)
      if ((key === 'nam_de_tu' || key === 'nam_chuong_mon') && (e.kieu === 'ma' || e.chung === 'ma') || (key === 'nam_de_tu' || key === 'nam_chuong_mon') && ['ma', 'thi', 'quy', 'doc', 'hop_hoan', 'am_sat'].includes(String(e.phai || '').replace(/^school\./, ''))) return null;
      // Hợp Hoan Lão Quái của game là nam: ảnh trùm hợp hoan (nữ) chỉ cho bản nữ
      if (key === 'boss_hop_hoan') return e.gioi === 'nu' ? key : 'nam_hop_hoan';
      if (e.gioi === 'nu' && laNguoi) return NU_CUA[key] || (key.startsWith('boss_') ? key : 'nu_tu_dich');
      return key;
    }
    return null;
  }
  // Ảnh tu sĩ theo phái của game [nam, nữ] (NPC có tên khi đánh nhau, quái tu sĩ có phái)
  const PHAI_ART = {
    kiem: ['tu_si_kiem_dich', 'nu_kiem_tu'], the: ['nam_the_tu', 'nu_the_tu'], phat: ['vo_tang_dich', 'nu_ni_co'],
    am: ['nam_nhac_su', 'nu_nhac_su'], dan: ['nam_dan_su', 'nu_dan_su'], khi: ['nam_khi_su', 'nu_khi_su'],
    phu: ['phu_su', 'nu_phu_su'], tran: ['nam_tran_su', 'nu_tran_su'], ngu_thu: ['nam_tieu_su', 'nu_tu_dich'],
    khoi_loi: ['nam_khoi_loi_su', 'nu_khoi_loi_su'], ma: ['nam_ma_tre', 'nu_ma_tu'], thi: ['nam_quy_tu', 'nu_quy_tu'],
    quy: ['nam_quy_tu', 'nu_quy_tu'], doc: ['nam_co_su', 'nu_doc_tu'], hop_hoan: ['nam_hop_hoan', 'tu_si_hop_hoan_nu'],
    hoa_phap: ['nam_hoa_su', 'nu_hoa_su'], loi_phap: ['nam_loi_su', 'nu_loi_su'], bang_phap: ['nam_bang_phap', 'nu_bang_phap'],
    am_sat: ['thich_khach', 'nu_thich_khach'],
  };
  // Nữ tu địch: ảnh chung cũ (nu_tu_dich / nu_ma_doc) → ảnh nữ đúng hệ
  const KIEU_NU = { phap: 'nu_phap_tu', the_tu: 'nu_the_tu', ma: 'nu_ma_tu', tang: 'nu_ni_co', pham: 'nu_tu_dich', kiem: 'nu_kiem_tu' };
  function nuTheoHe(e) {
    const phai = String(e.phai || '').replace(/^school\./, '');
    if (PHAI_ART[phai]) return PHAI_ART[phai][1];
    const he = String((Array.isArray(e.he) && e.he[0]) || '');
    if (/hoa/.test(he)) return 'nu_hoa_su';
    if (/loi/.test(he)) return 'nu_loi_su';
    if (/bang|thuy/.test(he)) return 'nu_bang_phap';
    return KIEU_NU[String(e.kieu || '')] || '';
  }

  // v1.1.0: mẫu phụ <khóa>_m2.._m4 (chỉ khóa có file thật, sinh lúc đóng gói) kèm mô tả màu từ danh_sach.txt của lô ảnh
  const MAU_CO = {"cuong_thi":{"1":"cương thi quan phục","2":"mao cương lông trắng trắng xám","3":"hắc cương đen tím","4":"thi đằng lục rêu"},"khoi_loi":{"1":"mộc nhân thô","2":"khôi trúc xanh trúc","3":"khôi xác sắt xám đen"},"khoi_loi_dong":{"1":"khôi đồng giáp","2":"cự khôi thanh đồng xanh đồng","3":"khôi xạ thủ đồng vàng"},"khoi_loi_thu":{"1":"khỉ gỗ","2":"mộc hầu khôi nâu gỗ","3":"đồng hạc khôi đồng vàng"},"ta_vat_am_binh":{"1":"âm binh","2":"thiết giáp âm binh xám thép","3":"quỷ tốt cửu u lam đen"},"ta_vat_bach_cot":{"1":"khô lâu trắng","2":"khô lâu xương đỏ đỏ xương","3":"cốt ma tướng giáp đen ngà"},"ta_vat_nga_quy":{"1":"ngạ quỷ bụng phình","2":"quỷ treo cổ xám"},"ta_vat_quy_nu":{"1":"quỷ tân nương áo đỏ","2":"họa bì quỷ tím xám","3":"huyết mị đỏ sẫm"},"ta_vat_quy_vuong":{"1":"quỷ vương sừng","2":"hồn vương lửa âm lam đen"},"ta_vat_thuy_quy":{"1":"thủy quỷ","2":"nịch hồn lục nhạt","3":"u linh biển lam lục"},"ta_vat_u_hon":{"1":"oán linh tóc rũ","2":"cô hồn áo trắng trắng","3":"hồn đèn sông lam vàng","4":"ma trơi lân hỏa lam lục"},"thi_phi_cuong":{"1":"phi cương","2":"hạn bạt khí đỏ đỏ sẫm","3":"cương thi tướng xám bạc"},"thi_thuy":{"1":"thủy thi","2":"băng thi trắng lam"},"yeu_bang_phach":{"1":"băng tinh nhọn","2":"sương phách lam nhạt","3":"cự linh băng tuyết trắng băng"},"yeu_bao":{"1":"báo đen","2":"báo vân mây nâu vàng","3":"báo vằn sét tím đen"},"yeu_bien_buc":{"1":"dơi máu","2":"dơi cánh đỏ đỏ rượu","3":"dơi đen đen"},"yeu_co_trung":{"1":"tằm vàng","2":"độc cổ bảy màu đa sắc","3":"huyết cổ đỏ sẫm"},"yeu_duoc_tinh":{"1":"nhân sâm","2":"linh chi đỏ nâu","3":"tuyết liên trắng"},"yeu_duong":{"1":"dê sừng đá","2":"thạch giác dương vương xám bạc"},"yeu_giao_long":{"1":"lam biển sâu","2":"giao vương vảy đỏ đỏ máu","3":"giao già râu rong xanh lam lục"},"yeu_hac":{"1":"hạc non","2":"thanh vũ hạc, lông xanh xanh ngọc","3":"hạc non mào đỏ trắng ngà"},"yeu_han_giao":{"1":"giao hộ vệ","2":"huyền băng giao chàm băng","3":"hàn giao hộ vệ bạc lam"},"yeu_hat":{"1":"xanh lục độc","2":"bọ cạp đỏ máu đỏ","3":"bọ cạp cát vàng cát","4":"bọ cạp giáp sắt đen"},"yeu_hoa_linh":{"1":"linh lửa","2":"dung nham linh đen cam"},"yeu_hoa_yeu":{"1":"hoa ăn thịt","2":"đào hoa tinh hồng đào","3":"dây gai trúc tinh xanh rêu"},"yeu_hung_thu":{"1":"thao thiết (miệng lớn)","2":"cùng kỳ, hổ có cánh và sừng nâu đỏ","3":"cửu anh, chín đầu rắn lam xám","4":"toan nghê, sư tử bờm khói xám đồng"},"yeu_ke":{"1":"gà lửa","2":"xích vũ kê vương đỏ vàng"},"yeu_khi_linh":{"1":"chuông / ấn cổ","2":"khí linh kiếm cổ đồng","3":"khí linh gương đồng xanh đồng","4":"khí linh ấn ngọc lục ngọc"},"yeu_kim_si_dieu":{"1":"chim non (bằng sồ)","2":"bằng tuyết, cánh bạc trắng","3":"bằng gió, lông xanh xanh lam","4":"bằng già, lông xơ xác xám"},"yeu_kim_trung":{"1":"bọ giáp vàng","2":"bọ cánh sắt xám bạc","3":"bọ chúa vàng đồng"},"yeu_kinh_ngu":{"1":"cá voi lục","2":"thôn giang kình vương lục ngọc"},"yeu_ky_lan":{"1":"bạch trạch trắng","2":"kỳ lân lửa đỏ lửa","3":"kỳ lân non trắng ngà"},"yeu_linh_loc":{"1":"hươu sừng bạc","2":"hươu gạc lửa đỏ cam","3":"lộc thục vằn hổ cam nâu"},"yeu_loan":{"1":"loan lửa","2":"thanh loan xanh ngọc","3":"tất phương một chân xanh lam"},"yeu_loi_linh":{"1":"cầu sét","2":"trụ sét tím","3":"lôi linh thái cổ xám tím"},"yeu_moc_linh":{"1":"cổ thụ vương khổng lồ","2":"hòe âm khí, mắt nhạt tím đen","3":"tùng già, tán kim xanh rêu","4":"cây cháy sét, lõi than hồng đen"},"yeu_ngo_cong":{"1":"rết độc đen đỏ","2":"rết sáu cánh đỏ sẫm","3":"rết chín cánh tím đen"},"yeu_ngoc_tinh":{"1":"ngọc trắng","2":"huyết ngọc tinh đỏ thẫm"},"yeu_ngu_nhan":{"1":"thợ săn đinh ba","2":"ngư tướng giáp sò xanh biển","3":"ngư cơ giữ vỏ ốc lam cobalt"},"yeu_nguu":{"1":"trâu khổng lồ một sừng","2":"trâu núi xám đen"},"yeu_nhen_doc":{"1":"góa phụ đen","2":"nhện mặt quỷ đen ngà","3":"nhện mẹ tơ bạc bạc"},"yeu_phong":{"1":"ong vàng","2":"ong chúa cánh vàng vàng","3":"muỗi máu đỏ"},"yeu_phong_yeu":{"1":"lốc xoáy","2":"vụ yêu xám trắng","3":"chướng khí yêu xanh lục"},"yeu_sa_tich":{"1":"cá sấu trắng","2":"cá sấu nước đen đen","3":"thằn lằn vảy lửa đỏ vàng"},"yeu_sa_trung":{"1":"giun cát khổng lồ","2":"đỉa máu đỏ","3":"đỉa mẹ tím xám"},"yeu_te":{"1":"tê giáp sắt","2":"tê sừng vàng xám vàng","3":"tê vương nứt đất xám đá"},"yeu_thach_linh":{"1":"người đá rêu","2":"tượng đá thủ môn cầm kiếm xám đá","3":"người đá nứt ánh lửa xám cam","4":"sa linh, thân sa thạch vàng cát"},"yeu_thiem":{"1":"cóc ba chân vàng","2":"cóc nuốt trăng chàm","3":"cóc bùn nâu lục"},"yeu_thu_chuot":{"1":"chuột trộm mộ","2":"chuột độn đất nâu xám","3":"chuột cát vàng cát"},"yeu_thu_dieu":{"1":"chim linh","2":"điêu lông sắt xám thép","3":"quạ đen đen chàm"},"yeu_thu_ho":{"1":"vàng vằn đen (ban văn)","2":"hổ hắc sát, sọc than đen","3":"hổ kim trảo, móng ánh kim vàng","4":"tàn hồn hổ hoàng, vằn sáng lam bạc"},"yeu_thu_ho_ly":{"1":"đỏ lá phong (hồng diệp)","2":"ngân hồ đuôi bạc bạc","3":"mị hồ, dấu trán tím hồng tím","4":"hồ hoang tai khuyết nâu"},"yeu_thu_hung":{"1":"gấu núi khổng lồ (bàn sơn / thái nhạc)","2":"hắc hùng, đốm ngực bạc đen","3":"kim bối, bờm vai vàng vàng nâu","4":"thiết bì, da giáp sắt xám sắt"},"yeu_thu_lang":{"1":"xám hoang (dã lang / lang vương)","2":"sói hắc phong, bờm khói đen","3":"sói xích diễm, vệt than hồng đỏ lửa","4":"sói huyết nguyệt, dấu trăng trên trán đỏ sẫm"},"yeu_thu_quy_nguu":{"1":"rùa núi đá trên lưng","2":"rùa mai vân mây xanh ngọc","3":"rùa mai giáp đá xám đá","4":"bí hí đầu rồng xanh biển"},"yeu_thu_thuy":{"1":"cá trê sét","2":"cá một sừng xanh ngọc","3":"cá răng sắt xám lam"},"yeu_thu_vien":{"1":"vượn trắng mày bạc (bạch mi)","2":"vượn kim cương, vòng giáp vàng vàng đất","3":"khỉ nước, bờm ướt xanh lam","4":"vượn thông tý, tay dài xám"},"yeu_thu_xa":{"1":"rắn miếu khói hương","2":"rắn bích lân, mào lá xanh lục","3":"rắn kim lân, bụng ngà vàng","4":"rắn huyền lân, mắt tím đen"},"yeu_tru":{"1":"lợn nanh sắt","2":"hắc tông trư vương đen"},"yeu_ung":{"1":"ưng mắt vàng","2":"ưng xanh xanh ngọc","3":"ưng máu đỏ sẫm"}};
  const MAU_TEN = [
    [/(^|\s)hắc(\s|$)/i, ['đen', 'hắc', 'huyền']], [/(^|\s)bạch(\s|$)/i, ['trắng', 'bạch', 'tuyết', 'bạc']],
    [/(^|\s)(xích|hỏa|viêm)(\s|$)/i, ['đỏ', 'xích', 'lửa', 'cam']], [/(^|\s)huyết(\s|$)/i, ['huyết', 'máu', 'đỏ']],
    [/(^|\s)kim(\s|$)/i, ['vàng', 'kim']], [/(^|\s)(thanh|bích)(\s|$)/i, ['xanh', 'thanh', 'bích', 'lục']],
    [/(^|\s)tử(\s|$)/i, ['tím', 'tử']], [/(^|\s)ngân(\s|$)/i, ['bạc', 'ngân']], [/(^|\s)(băng|hàn|sương)(\s|$)/i, ['băng', 'lam', 'tuyết', 'hàn']],
  ];
  // Chọn mẫu: cố định theo khóa trận + mã đơn vị + id quái; tên có chữ màu thì ưu tiên mẫu ghi màu đó
  function chonMau(key, khoaTran, ten) {
    const ds = MAU_CO[key];
    if (!ds) return key;
    let ung = Object.keys(ds);
    const t = String(ten || '').normalize('NFC');
    const tu = [];
    for (const [re, w] of MAU_TEN) if (re.test(t)) tu.push(...w);
    if (tu.length) {
      const hop = ung.filter((n) => tu.some((w) => new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'iu').test(ds[n])));
      if (hop.length) ung = hop;
    }
    const n = ung[hashStr(String(khoaTran)) % ung.length];
    return n === '1' ? key : `${key}_m${n}`;
  }

  // v1.1.0: 57 linh thú của game → { loài ảnh, dạng 1–3 } (0 = theo cảnh giới; '+' = loài 2 bậc, lên dạng 3 từ Nguyên Anh)
  const PET_FORM = (() => {
    const o = {};
    const ds = {
      linh_ho: 'bach_linh_ho=1 nhi_vi_linh_ho=2 tam_vi_linh_ho=2 cuu_vi_thien_ho=3',
      nguyet_lang: 'ngan_nguyet_au_lang=1 ban_nguyet_lang=2 nguyet_anh_lang=2 ngan_nguyet_lang=3',
      bach_van_ho: 'bach_van_au_ho=1 bach_van_thieu_ho=2 bach_van_ho=3 bach_van_manh_ho=4 bach_ngach_ho=4',
      kim_thu: 'kim_mao_thu=1 giao_kim_thu=1 thuc_kim_thu=2 tang_kim_thu=2 thon_kim_thu_ton=3',
      thanh_lan: 'thanh_ngoc_linh_xa=1 thanh_lan_xa=2 thanh_lan_giao=3',
      bach_hac: 'bach_hac_linh=1 lang_van_hac=2 dan_dinh_hac=2 cuu_cao_tien_hac=3',
      kim_o: 'hoa_nha=1 xich_vu_nha=1 tam_tuc_xich_nha=2 xich_kim_o=2 kim_o_huyet_due=3',
      linh_mieu: 'mac_ngoc_linh_mieu=1 tam_menh_linh_mieu=2 luc_menh_linh_mieu=2 cuu_menh_huyen_mieu=3',
      thanh_nguu: 'thanh_nguu_au_tu=1 thanh_nguu_doc=2 thanh_giac_nguu=2 thanh_nguu=3',
      cam_ly: 'cam_ly_au_ngu=1 cam_ly=2+', tam_bao_dieu: 'tam_bao_au_dieu=1 tam_bao_dieu=2+',
      xich_diem_cau: 'xich_diem_au_cau=1 xich_diem_cau=2+', tu_dien_hau: 'tu_dien_au_hau=1 tu_dien_hau=2+',
      thanh_dieu: 'thanh_dieu_au_so=1 thanh_dieu=2+', thuc_thiet_thu: 'thuc_thiet_au_thu=1 thuc_thiet_thu=2+',
      bach_trach: 'bach_trach_au_thu=1 bach_trach=2+', huyen_duc_buc: 'huyen_duc_au_buc=1 huyen_duc_buc=2+',
      ngan_giac_loc: 'ngan_giac_loc=0', ngoc_tho: 'ngoc_tho=0', da_anh_kieu: 'da_anh_kieu=0',
    };
    for (const [loai, s] of Object.entries(ds)) {
      for (const x of s.split(' ')) {
        const m = /^([a-z_]+)=(\d)(\+?)$/.exec(x);
        if (m) o[`enemy.${m[1]}`] = { l: loai, d: Number(m[2]), len: m[3] === '+' };
      }
    }
    return o;
  })();
  const HH_CHUNG = { nam: ['hh_kim_si_nam', 'hh_thanh_long_nam', 'hh_bach_ho_nam', 'hh_huyen_vu_nam'], nu: ['hh_cuu_vi_nu', 'hh_phuong_hoang_nu', 'hh_ngoc_tho_nu', 'hh_doc_trung_nu'] };

  const HOA_HINH_FORMS = [
    { key: 'hh_kim_si_nam',     label: 'Kim Sí Bằng Vương (Nam)' },
    { key: 'hh_thanh_long_nam', label: 'Thanh Long Công Tử (Nam)' },
    { key: 'hh_bach_ho_nam',    label: 'Bạch Hổ Chiến Thần (Nam)' },
    { key: 'hh_huyen_vu_nam',   label: 'Huyền Vũ Đạo Tôn (Nam)' },
    { key: 'hh_cuu_vi_nu',      label: 'Cửu Vĩ Yêu Cơ (Nữ)' },
    { key: 'hh_phuong_hoang_nu',label: 'Phượng Hoàng Tiên Tử (Nữ)' },
    { key: 'hh_ngoc_tho_nu',    label: 'Nguyệt Thố Tiên Tử (Nữ)' },
    { key: 'hh_doc_trung_nu',   label: 'Vạn Độc Yêu Nữ (Nữ)' },
  ];

  function defaultHoaHinhForArt(artKey) {
    const k = String(artKey || '');
    if (/(kim_si|thu_dieu|tam_bao|yeu_ung)/.test(k)) return 'hh_kim_si_nam';
    if (/(phuong_hoang|hac)/.test(k)) return 'hh_phuong_hoang_nu';
    if (/(thanh_long|giao_long|thu_xa|sa_tich|thu_thuy)/.test(k)) return 'hh_thanh_long_nam';
    if (/(cuu_vi|ho_ly)/.test(k)) return 'hh_cuu_vi_nu';
    if (/(bach_ho|thu_ho|thu_lang|thu_hung|hung_thu|linh_mieu|thu_vien)/.test(k)) return 'hh_bach_ho_nam';
    if (/(huyen_vu|quy_nguu|thach_linh|giac_thu)/.test(k)) return 'hh_huyen_vu_nam';
    if (/(ngoc_tho|linh_loc|ky_lan|duoc_tinh|moc_linh)/.test(k)) return 'hh_ngoc_tho_nu';
    if (/(ngo_cong|nhen_doc|thu_trung|bien_buc|thiem|thu_chuot)/.test(k)) return 'hh_doc_trung_nu';
    return 'hh_kim_si_nam';
  }

  // Tier 1: Exact e.id overrides for mixed-species ho_quai & iconic named entities
  const EXACT_ID_MAP = {
    // Tree & Plant spirits inside non-moc families
    'enemy.loi_kich_moc_linh': 'yeu_moc_linh',
    'enemy.am_hoe_thu_ma': 'yeu_moc_linh',

    // True Dragons & Flood Dragons
    'enemy.ly_long': 'yeu_giao_long',
    'enemy.ly_long_au_tu': 'yeu_giao_long',
    'enemy.giao_hoang': 'yeu_giao_long',
    'enemy.long_huyet_giao_vuong': 'yeu_giao_long',

    // Phoenixes, Vermilion Birds & Three-Legged Sun Crows
    'enemy.hoa_loan': 'yeu_phuong_hoang',
    'enemy.hoa_loan_au_so': 'yeu_phuong_hoang',
    'enemy.thanh_loan': 'yeu_phuong_hoang',
    'enemy.thanh_loan_au_so': 'yeu_phuong_hoang',
    'enemy.tat_phuong': 'yeu_phuong_hoang',
    'enemy.hoa_nha': 'yeu_phuong_hoang',
    'enemy.xich_vu_nha': 'yeu_phuong_hoang',
    'enemy.tam_tuc_xich_nha': 'yeu_phuong_hoang',
    'enemy.xich_kim_o': 'yeu_phuong_hoang',
    'enemy.kim_o_huyet_due': 'yeu_phuong_hoang',
    'enemy.xich_vu_ke_vuong': 'yeu_phuong_hoang',

    // Primordial Fiends (Thượng Cổ Hung Thú)
    'enemy.cung_ky': 'yeu_hung_thu',
    'enemy.thao_thiet_du_due': 'yeu_hung_thu',
    'enemy.dao_ngot_du_due': 'yeu_hung_thu',
    'enemy.cuu_anh': 'yeu_hung_thu',
    'enemy.toan_nghe': 'yeu_hung_thu',
    'enemy.trao_phong': 'yeu_hung_thu',
    'enemy.phi_liem': 'yeu_hung_thu',

    // Flame Qilin & Bai Ze
    'enemy.hoa_lan_thu': 'yeu_ky_lan',
    'enemy.hoa_lan_au_tu': 'yeu_ky_lan',
    'enemy.bach_trach': 'yeu_ky_lan',
    'enemy.bach_trach_au_thu': 'yeu_ky_lan',

    // Jade Rabbit
    'enemy.ngoc_tho': 'yeu_ngoc_tho',

    // Venom Spiders & Giant Centipedes (separated from Scorpions/Beetles)
    'enemy.hac_qua_chu': 'yeu_nhen_doc',
    'enemy.huyen_ti_chu': 'yeu_nhen_doc',
    'enemy.van_ti_chu_mau': 'yeu_nhen_doc',
    'enemy.chu_rung': 'yeu_nhen_doc',
    'enemy.chu_hang': 'yeu_nhen_doc',
    'enemy.doc_ngo_cong': 'yeu_ngo_cong',
    'enemy.luc_duc_ngo_cong': 'yeu_ngo_cong',
    'enemy.cuu_duc_thien_ngo': 'yeu_ngo_cong',

    // Aquatic fish/whales/leeches/crabs
    'enemy.cam_ly': 'yeu_thu_thuy',
    'enemy.cam_ly_au_ngu': 'yeu_thu_thuy',
    'enemy.doc_giac_ly': 'yeu_thu_thuy',
    'enemy.thiet_xi_ngu': 'yeu_thu_thuy',
    'enemy.bich_thuy_kinh_ngu': 'yeu_thu_thuy',
    'enemy.thon_giang_kinh_vuong': 'yeu_thu_thuy',
    'enemy.loi_tu_niem': 'yeu_thu_thuy',
    'enemy.huyet_dia': 'yeu_thu_trung',
    'enemy.huyet_dia_mau': 'yeu_thu_trung',
    'enemy.thiet_kiem_giai': 'yeu_thu_trung',

    // Horned oxen / rhinos / boars
    'enemy.thanh_nguu': 'yeu_giac_thu',
    'enemy.thanh_nguu_au_tu': 'yeu_giac_thu',
    'enemy.thanh_nguu_doc': 'yeu_giac_thu',
    'enemy.thanh_giac_nguu': 'yeu_giac_thu',
    'enemy.quy_nguu': 'yeu_giac_thu',
    'enemy.thiet_giap_te': 'yeu_giac_thu',

    // Spirit deer / horses
    'enemy.xich_diem_cau': 'yeu_linh_loc',
    'enemy.xich_diem_au_cau': 'yeu_linh_loc',
    'enemy.ngan_giac_loc': 'yeu_linh_loc',
    'enemy.loc_thuc': 'yeu_linh_loc',

    // Apes / monkeys
    'enemy.tu_dien_hau': 'yeu_thu_vien',
    'enemy.tu_dien_au_hau': 'yeu_thu_vien',
    'enemy.thuy_hau': 'yeu_thu_vien',

    // Birds / rocs / owls / pheasants
    'enemy.thanh_dieu': 'yeu_thu_dieu',
    'enemy.thanh_dieu_au_so': 'yeu_thu_dieu',
    'enemy.hoa_vu_ke': 'yeu_thu_dieu',
    'enemy.thiet_vu_dieu': 'yeu_thu_dieu',
    'enemy.hac_nha': 'yeu_thu_dieu',
    'enemy.da_anh_kieu': 'yeu_thu_dieu',
    'enemy.quy_dien_kieu': 'yeu_thu_dieu',

    // Bats
    'enemy.huyet_bien_buc': 'yeu_bien_buc',
    'enemy.huyet_si_bien_buc': 'yeu_bien_buc',
    'enemy.huyen_duc_buc': 'yeu_bien_buc',
    'enemy.huyen_duc_au_buc': 'yeu_bien_buc',

    // Foxes / martens
    'enemy.bach_linh_ho': 'yeu_thu_ho_ly',
    'enemy.tam_vi_linh_ho': 'yeu_thu_ho_ly',
    'enemy.tam_bao_dieu': 'yeu_tam_bao_dieu', // v1.0.14: có ảnh Tầm Bảo Điêu riêng
    'enemy.tam_bao_au_dieu': 'yeu_tam_bao_dieu',
    'enemy.cuu_vi_thien_ho': 'yeu_cuu_vi_ho',
    'enemy.huyen_quy': 'yeu_huyen_vu',
    'enemy.son_ly': 'yeu_thu_ho_ly',
    'enemy.ho_hon': 'yeu_thu_ho_ly',

    // Spirit cats
    'enemy.mac_ngoc_linh_mieu': 'yeu_linh_mieu',
    'enemy.tam_menh_linh_mieu': 'yeu_linh_mieu',
    'enemy.luc_menh_linh_mieu': 'yeu_linh_mieu',
    'enemy.cuu_menh_huyen_mieu': 'yeu_linh_mieu',

    // Bears / pandas
    'enemy.thuc_thiet_thu': 'yeu_thu_hung',
    'enemy.thuc_thiet_au_thu': 'yeu_thu_hung',

    // Rats
    'enemy.kim_mao_thu': 'yeu_thu_chuot',

    // Wolves / hounds
    'enemy.ngan_nguyet_au_lang': 'yeu_thu_lang',
    'enemy.thien_cau': 'yeu_thu_lang',

    // Fierce tigers
    'enemy.bach_van_ho': 'yeu_thu_ho',
    'enemy.bach_van_au_ho': 'yeu_thu_ho',
    'enemy.ho_hoang_tan_hon': 'yeu_thu_ho',

    // Serpents
    'enemy.thanh_ngoc_linh_xa': 'yeu_thu_xa',

    // Lizards / crocs / sand worms
    'enemy.huy': 'yeu_sa_tich',
    'enemy.sa_tich': 'yeu_sa_tich',
    'enemy.viem_lan_sa_tich': 'yeu_sa_tich',
    'enemy.kim_lan_sa_tich': 'yeu_sa_tich',
    'enemy.bach_ngac': 'yeu_sa_tich',
    'enemy.hac_thuy_huyen_ngac': 'yeu_sa_tich',
    'enemy.sa_trung': 'yeu_thu_trung',
    'enemy.sa_trung_vuong': 'yeu_thu_trung',
    'enemy.thon_sa_cu_trung': 'yeu_thu_trung',
    'enemy.kim_tam_co': 'yeu_thu_trung',

    // Tortoises
    'enemy.bi_hi': 'yeu_thu_quy_nguu',
    'enemy.huyen_quy_au_tu': 'yeu_thu_quy_nguu',

    // Specific ghosts / undead
    'enemy.quy_mau': 'ta_vat_quy_nu',
    'enemy.quy_tan_nuong': 'ta_vat_quy_nu',
    'enemy.hoa_bi_quy': 'ta_vat_quy_nu',
    'enemy.hoa_bi': 'ta_vat_quy_nu',
    'enemy.van_kiem_oan_hon': 'yeu_khi_linh',
    'enemy.doan_thien_chien_hon': 'ta_vat_bach_cot',
    'enemy.ngu_to_tan_tran': 'ta_vat_bach_cot',
    'enemy.am_hoa_hon_vuong': 'ta_vat_u_hon'
  };

  // Tier 2: Exact e.toc (16 tocYeu)
  const TOC_MAP = {
    ho_cop: 'yeu_thu_ho',
    xa: 'yeu_thu_xa',
    giao: 'yeu_giao_long',
    lang: 'yeu_thu_lang',
    ho: 'yeu_thu_ho_ly',
    hat: 'yeu_hat',            // v1.1.0: bọ cạp có ảnh riêng
    chu: 'yeu_nhen_doc',
    bang: 'yeu_kim_si_dieu', // v1.0.14: Tuyết Bằng → ảnh đại bằng riêng
    ung: 'yeu_ung',          // v1.0.14: Ưng tộc → ảnh ưng riêng
    vien: 'yeu_thu_vien',
    hung: 'yeu_thu_hung',
    thu: 'yeu_thu_chuot',
    quy: 'yeu_thu_quy_nguu',
    hac: 'yeu_hac',
    thiem: 'yeu_thiem',
    ngu_nhan: 'yeu_ngu_nhan'
  };

  // Tier 3: Exact e.ho_quai (42 enemyFamilies)
  const HO_QUAI_MAP = {
    'ho_quai.moc_tinh': 'yeu_moc_linh',
    'ho_quai.duoc_tinh': 'yeu_duoc_tinh',
    'ho_quai.doc_khuan': 'yeu_duoc_tinh',
    'ho_quai.thach_tinh': 'yeu_thach_linh',
    'ho_quai.ngoc_tinh': 'yeu_thach_linh',
    'ho_quai.sa_linh': 'yeu_thach_linh',
    'ho_quai.loi_linh': 'yeu_loi_linh',
    'ho_quai.bang_phach': 'yeu_hoa_bang_linh',
    'ho_quai.hoa_tinh': 'yeu_hoa_bang_linh',
    'ho_quai.thuy_linh': 'yeu_hoa_bang_linh',
    'ho_quai.phong_quai': 'yeu_hoa_bang_linh',
    'ho_quai.vu_yeu': 'yeu_hoa_bang_linh',
    'ho_quai.khi_linh': 'yeu_khi_linh',
    'ho_quai.cuong_thi': 'cuong_thi',
    'ho_quai.bach_cot': 'ta_vat_bach_cot',
    'ho_quai.am_binh': 'ta_vat_bach_cot',
    'ho_quai.hoa_bi': 'ta_vat_quy_nu',
    'ho_quai.huyet_anh': 'ta_vat_quy_nu',
    'ho_quai.oan_linh': 'ta_vat_u_hon',
    'ho_quai.thuy_quy': 'ta_vat_u_hon',
    'ho_quai.moc_khoi': 'khoi_loi',
    'ho_quai.dong_khoi': 'khoi_loi',
    'ho_quai.co_chien_khoi': 'khoi_loi',
    'ho_quai.thi_khoi': 'khoi_loi',
    'ho_quai.trung': 'yeu_thu_trung',
    'ho_quai.doc_trung': 'yeu_thu_trung',
    'ho_quai.giac_thu': 'yeu_giac_thu',
    'ho_quai.phuong_due': 'yeu_phuong_hoang',
    'ho_quai.duong_o': 'yeu_phuong_hoang',
    'ho_quai.duc_thu': 'yeu_thu_dieu',
    'ho_quai.bao': 'yeu_thu_ho',
    'ho_quai.thuy_thu': 'yeu_thu_thuy',
    'ho_quai.don_thu': 'yeu_sa_tich',
    'ho_quai.long_due': 'yeu_giao_long',
    'ho_quai.lan_due': 'yeu_ky_lan',
    'ho_quai.quy_due': 'yeu_thu_quy_nguu',
    'ho_quai.long_tu': 'yeu_hung_thu',
    'ho_quai.ho_chu_thu': 'yeu_linh_mieu',
    'ho_quai.tam_bao_thu': 'yeu_thu_ho_ly',
    'ho_quai.tuong_thu': 'yeu_linh_loc',
    'ho_quai.son_hai_di_thu': 'yeu_hung_thu',
    'ho_quai.thuong_co_hung_thu': 'yeu_hung_thu'
  };

  function normStr(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getRunState(tt) {
    try {
      if (!tt || !tt.state) return null;
      const st = typeof tt.state === 'function' ? tt.state() : tt.state;
      return (st && st.run) || null;
    } catch (_) {
      return null;
    }
  }

  function resolveCultivator(e, tenNorm) {
    const kieu = normStr(e.kieu || '');
    const gioi = normStr(e.gioi || '');
    const artHint = String(e.art || '').toLowerCase();
    const heArr = Array.isArray(e.he) ? e.he : [];
    const primaryHe = heArr[0] || '';
    const cg = typeof e.cg === 'number' ? e.cg : (typeof e.canh_gioi === 'number' ? e.canh_gioi : 1); // v1.0.14: game ghi canh_gioi

    // Bandits & Military Guards (kieu === 'pham' with empty gioi) should not fall into fairy nu_tu_dich just because default art is pham.nu.1.webp
    if (gioi !== 'nu' && /(son tac|luu khau|thuy tac|dao tac|hai khau|ma tac|con do|tac khoi|phi diem|xuyen tuong|luong thuong|phi vuong|hac diem|luc lam|dao mo|thuy trai dau muc)/.test(tenNorm)) {
      return 'nam_son_tac';
    }
    if (gioi !== 'nu' && kieu === 'pham' && /(bo khoai|bo dau|nha dich|don binh|don uy|no thu|thap truong|tham ma|tram yeu|tran quan|tuan bien|huyen giap|huyen thuan|han no|thu luy|de ky|de hinh|ho vien|tieu su|tieu dau|thu kho)/.test(tenNorm)) {
      return 'tu_si_quan_binh';
    }

    // Infer gender from e.gioi -> e.art path (.nu. / .nam.) -> Vietnamese name keywords
    const isFemale =
      gioi === 'nu' ||
      (gioi === '' && artHint.includes('.nu.')) ||
      /\b(nu|tien tu|co nuong|mi|su co|ni co|ba lao|lao mau|co ba|yeu nu|ma nu|phu nhan|cong chua|tieu thu|nuong|hong loan|thien mi)\b/.test(tenNorm);

    const isElder =
      e.isElder === true ||
      artHint.includes('.lao.') ||
      /\b(lao quai|lao ma|lao mau|lao nhan|lao ba|co ba|thai thuong|truong lao|to su|phuong truong|su thai)\b/.test(tenNorm);

    // v1.0.14: phái của game (e.phai) quyết định trước, rồi các danh xưng rõ nghề
    const phai = String(e.phai || '');
    if (phai) {
      if (phai === 'am_sat') return isFemale ? 'nu_thich_khach' : 'thich_khach';
      if (phai === 'bang_phap') return isFemale ? 'nu_bang_phap' : 'nam_bang_phap';
      if (phai === 'hoa_phap' || phai === 'loi_phap') return isFemale ? 'nu_tu_dich' : 'nam_hoa_loi';
      if (phai === 'am' || phai === 'dan') return isFemale ? 'nu_tu_dich' : 'nam_dan_nhac';
      if (phai === 'phu' || phai === 'tran' || phai === 'khi') return isFemale ? 'nu_tu_dich' : 'phu_su';
    }
    if (/(doan hon lau|thien dien khach|liep thuong|huyet thuong|dieu thu khach)/.test(tenNorm)) return isFemale ? 'nu_thich_khach' : 'thich_khach';
    if (!isFemale && /(hai diem la|hac pham thuyen|tiem giang khach|thuyen chu)/.test(tenNorm)) return 'nam_son_tac';
    if (!isFemale && /(lang trung|y su)/.test(tenNorm)) return 'nam_dan_nhac';
    if (!isFemale && /(thuat si|khoi loi su|khoi su)/.test(tenNorm)) return 'phu_su';
    if (/(tap dich|ky danh)/.test(tenNorm)) return isFemale ? 'nu_tu_dich' : 'phu_su'; // đệ tử hạng thấp của tông, không phải quan binh
    if (!isFemale && /du hiep/.test(tenNorm)) return 'tu_si_kiem_dich';

    // === FEMALE CULTIVATORS (7 distinct full-body cutouts) ===
    if (isFemale) {
      if (isElder && !/(hop hoan|mi |hong loan|thien mi)/.test(tenNorm)) {
        return 'nu_lao_to';
      }
      if (/(hop hoan|mi huong|hong loan|thien mi|song tu)/.test(tenNorm) || kieu === 'hop_hoan') {
        return 'tu_si_hop_hoan_nu';
      }
      if (kieu === 'ma' || kieu === 'quy' || e.chung === 'ma' || /(doc |co |huyet|ma nu|duong thi|duong quy|chieu hon|van co|co vuong)/.test(tenNorm)) {
        return 'nu_ma_doc'; // v1.0.14: thêm nữ quỷ / thi tu
      }
      if (kieu === 'am_sat' || artHint.includes('am_sat') || /(thich khach|sat thu|sat ton|vo anh|am sat)/.test(tenNorm)) {
        return 'nu_thich_khach';
      }
      if (kieu === 'kiem' || /(kiem|tuan son)/.test(tenNorm)) {
        return 'nu_kiem_tu';
      }
      if (kieu === 'bang' || primaryHe === 'bang' || primaryHe === 'thuy' || /(bang su|thai am|tuyet|han |thuy )/.test(tenNorm)) {
        return 'nu_bang_phap';
      }
      return 'nu_tu_dich';
    }

    // === MALE CULTIVATORS (14 distinct full-body cutouts) ===
    if (kieu === 'tang' || /(tang|hoa thuong|thien su|la han|phat|dau da)/.test(tenNorm)) {
      return 'vo_tang_dich';
    }
    if (kieu === 'am_sat' || artHint.includes('am_sat') || /(thich khach|sat thu|sat ton|vo anh|am sat|am tieu|hac y)/.test(tenNorm)) {
      return 'thich_khach';
    }
    // Bandits / Outlaws / Mortal rogues (distinct from military guards!)
    if (/(son tac|luu khau|thuy tac|dao tac|hai khau|ma tac|con do|tac khoi|phi diem|xuyen tuong|luong thuong|phi vuong|hac diem|luc lam|dao mo)/.test(tenNorm)) {
      return 'nam_son_tac';
    }
    // Ghost / Corpse / Soul cultivators
    if (kieu === 'quy' || /(luyen thi|can thi|ngu thi|thi vuong|luyen hon|nhiep hon|bach quy|chieu hon|quy tu|u minh)/.test(tenNorm)) {
      return 'nam_quy_tu';
    }
    // Demon / Blood / Joyous male cultivators
    if (kieu === 'ma' || kieu === 'hop_hoan' || e.chung === 'ma' || /(ma ton|ma dau|ma quan|huyet ma|lao ma|huyet y|huyet sat|hop hoan|song tu|co su|mieu chuc|ngu doc)/.test(tenNorm)) {
      if (isElder || cg >= 4 || /\b(ton|quan|chu|lao|vuong|ho phap|truong lao)\b/.test(tenNorm)) return 'boss_ma_ton';
      return 'nam_ma_tre';
    }
    // Body cultivators (Thể tu — distinct from armored town guards)
    if (kieu === 'the_tu' || /(ba the|thiet quyen|dong bi|tran nhac|huyen vu|the tu|luyen the)/.test(tenNorm)) {
      return 'nam_the_tu';
    }
    // Military Guards / Constables / Escort Masters
    if (kieu === 'pham' || /(bo khoai|bo dau|nha dich|don binh|don uy|no thu|thap truong|tham ma|tram yeu|tran quan|tuan bien|huyen giap|thu luy|de ky|de hinh|ho vien|tieu su|tieu dau|thu kho)/.test(tenNorm)) {
      return 'tu_si_quan_binh';
    }
    // Elders / Grand Ancestors
    if (isElder && !/(kiem|hoa|loi|bang)/.test(tenNorm)) {
      return 'tu_si_lao_dich';
    }
    // Sword cultivators
    if (kieu === 'kiem' || /(kiem|kiem khach|kiem tu|kiem si|kiem tam)/.test(tenNorm)) {
      return 'tu_si_kiem_dich';
    }
    // Alchemy & Music cultivators
    if (kieu === 'dan' || kieu === 'cam' || /(dan su|dan ton|nhac su|nhac ton|thien lai|thanh nang|lang trung)/.test(tenNorm)) {
      return 'nam_dan_nhac';
    }
    // Flame & Thunder cultivators
    if (kieu === 'hoa' || kieu === 'loi' || /(hoa su|hoa ton|ly hoa|xich ha|loi su|loi ton|kinh loi|phu su loi|phu su thien loi|phu ton)/.test(tenNorm) || ((primaryHe === 'hoa' || primaryHe === 'loi') && cg >= 3)) {
      return 'nam_hoa_loi';
    }
    // Ice & Water cultivators
    if (kieu === 'bang' || /(bang su|bang ton|ngung bang|han luy|tuan bien su)/.test(tenNorm) || primaryHe === 'bang') {
      return 'nam_bang_phap';
    }
    // Talisman / Array / Puppet / Dharma cultivators
    if (kieu === 'phap' || kieu === 'tran' || /(phu su|tran su|tran ton|chu thien|van trien|khoi loi|khoi su|phap su|dao nhan|dao si|thuat si)/.test(tenNorm)) {
      return 'phu_su';
    }
    if (isElder || cg >= 5) {
      return 'tu_si_lao_dich';
    }

    // Remaining tan_tu: deterministic variety across male cultivator styles
    const pool = ['tu_si_kiem_dich', 'phu_su', 'nam_dan_nhac', 'nam_bang_phap']; // v1.0.14: bỏ lão tổ khỏi bể ngẫu nhiên (lão chỉ khi già / cảnh giới cao)
    return pool[hashStr(e.id || tenNorm) % pool.length];
  }

  // Resolve 1-1 full-body art for a live NPC from run.npc (synced with Mod 1 attributes!)
  function resolveNpcFullBody(npc, curYear) {
    if (!npc) return null;
    const raceNorm = normStr(npc.race || '');
    // If NPC is a Yaozu beast-clan member, check TOC_MAP first!
    if (raceNorm && !/^(nhan|nhan toc|nguoi|human|pham)$/.test(raceNorm)) {
      // v1.0.14: khớp đúng khóa tộc trước ("hung" chứa "ung" từng ra ảnh chim ưng)
      if (TOC_MAP[raceNorm]) return TOC_MAP[raceNorm];
      for (const k of Object.keys(TOC_MAP).sort((x, y) => y.length - x.length)) {
        if (new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(raceNorm)) return TOC_MAP[k];
      }
      if (/(ho ly|cuu vi|thanh khau)/.test(raceNorm)) return 'yeu_thu_ho_ly';
      if (/(bach ho|(^|\s)ho(\s|$)|(^|\s)bao(\s|$))/.test(raceNorm)) return 'yeu_thu_ho';
      if (/(long|giao)/.test(raceNorm)) return 'yeu_giao_long';
      if (/(phuong|kim o|loan)/.test(raceNorm)) return 'yeu_phuong_hoang';
      if (/(lang|soi)/.test(raceNorm)) return 'yeu_thu_lang';
      if (/(xa|ran)/.test(raceNorm)) return 'yeu_thu_xa';
      if (/(loc|huou)/.test(raceNorm)) return 'yeu_linh_loc';
      if (/(mieu|meo)/.test(raceNorm)) return 'yeu_linh_mieu';
      if (/(tho)/.test(raceNorm)) return 'yeu_ngoc_tho';
    }

    const cg = typeof npc.canhGioi === 'number' ? npc.canhGioi : 1;
    const age = (curYear && typeof npc.namSinh === 'number') ? Math.max(1, Math.round(curYear - npc.namSinh)) : 28;
    const isElder = (cg === 0 && age >= 55) || (cg === 1 && age >= 75) || (cg >= 2 && age >= 240);

    const school = normStr(npc.school || npc.heTu || npc.dich || '');
    let kieu = '';
    // v1.0.14: khóa phái của game trước (khoi_loi chứa "loi" từng bị thành Lôi tu; am / khi chưa có)
    const SCHOOL_KIEU = { khoi_loi: 'phap', am: 'dan', khi: 'phap', phu: 'phap', tran: 'phap', dan: 'dan', ngu_thu: '', the: 'the_tu', kiem: 'kiem', phat: 'tang',
      ma: 'ma', thi: 'quy', quy: 'quy', doc: 'ma', hop_hoan: 'hop_hoan', hoa_phap: 'hoa', loi_phap: 'loi', bang_phap: 'bang', am_sat: 'am_sat' };
    const schoolKey = school.replace(/^school\./, '');
    if (Object.prototype.hasOwnProperty.call(SCHOOL_KIEU, schoolKey)) kieu = SCHOOL_KIEU[schoolKey] || (cg === 0 ? 'pham' : '');
    else if (school.includes('hop_hoan') || school.includes('song_tu')) kieu = 'hop_hoan';
    else if (school.includes('quy') || school.includes('thi')) kieu = 'quy';
    else if (school.includes('ma') || school.includes('huyet') || school.includes('doc')) kieu = 'ma';
    else if (school.includes('phat') || school.includes('tang')) kieu = 'tang';
    else if (school.includes('am_sat') || school.includes('thich')) kieu = 'am_sat';
    else if (school.includes('the') || school.includes('vo')) kieu = 'the_tu';
    else if (school.includes('kiem')) kieu = 'kiem';
    else if (school.includes('bang')) kieu = 'bang';
    else if (school.includes('hoa')) kieu = 'hoa';
    else if (school.includes('loi')) kieu = 'loi';
    else if (school.includes('dan') || school.includes('cam')) kieu = 'dan';
    else if (school.includes('tran') || school.includes('phu') || school.includes('phap')) kieu = 'phap';
    else if (cg === 0) kieu = 'pham';

    const gioi = (npc.gioiTinh === 'nu' || npc.gioiTinh === 'Nữ') ? 'nu' : 'nam';
    const tenNorm = normStr(`${npc.ten || ''} ${npc.danhPhan || ''} ${npc.vaiTro || ''} ${npc.theLuc || ''}`);
    // v1.1.0: người chưa già → ảnh đúng phái, đúng giới (19 phái của game)
    if (!isElder && cg > 0 && PHAI_ART[schoolKey]) return PHAI_ART[schoolKey][gioi === 'nu' ? 1 : 0];
    if (isElder && gioi === 'nu' && schoolKey === 'hop_hoan') return 'boss_hop_hoan';

    return resolveCultivator({
      id: npc.id || normStr(npc.ten || ''),
      ten: npc.ten || '',
      loai: 'tu_si',
      gioi,
      kieu,
      cg,
      isElder,
      he: []
    }, tenNorm);
  }

  // v1.0.3: Quy tắc Hán Việt — TỪ CUỐI của tên là LOÀI; các từ trước (hắc, bạch, phong, kim, thanh...) chỉ màu / hệ / đặc tính.
  // Dùng chữ CÓ DẤU (hổ ≠ hồ, hạc ≠ hắc, quy ≠ quỷ) nên không khớp nhầm kiểu bỏ dấu.
  const SPECIES_MULTI = {
    'giao long': 'yeu_giao_long', 'thanh long': 'yeu_thanh_long', 'hồ ly': 'yeu_thu_ho_ly', 'linh hồ': 'yeu_thu_ho_ly',
    'tử hồ': 'yeu_thu_ho_ly', 'ngô công': 'yeu_ngo_cong', 'sư tử': 'yeu_thu_ho', 'bạch hổ': 'yeu_thu_ho',
    'huyền vũ': 'yeu_huyen_vu', 'kỳ lân': 'yeu_ky_lan', 'phượng hoàng': 'yeu_phuong_hoang', 'kim sí': 'yeu_kim_si_dieu',
  };
  const SPECIES_STRONG = {
    'báo': 'yeu_thu_ho', 'hổ': 'yeu_thu_ho', 'cọp': 'yeu_thu_ho', 'lang': 'yeu_thu_lang', 'sói': 'yeu_thu_lang',
    'xà': 'yeu_thu_xa', 'mãng': 'yeu_thu_xa', 'rắn': 'yeu_thu_xa', 'hùng': 'yeu_thu_hung', 'gấu': 'yeu_thu_hung',
    'viên': 'yeu_thu_vien', 'hầu': 'yeu_thu_vien', 'vượn': 'yeu_thu_vien', 'ưng': 'yeu_ung', 'điêu': 'yeu_kim_si_dieu',
    'bằng': 'yeu_kim_si_dieu', 'hạc': 'yeu_hac', 'thiềm': 'yeu_thiem', 'ngạc': 'yeu_sa_tich', 'bức': 'yeu_bien_buc',
    'miêu': 'yeu_linh_mieu', 'lộc': 'yeu_linh_loc', 'thố': 'yeu_ngoc_tho', 'nhện': 'yeu_nhen_doc', 'yết': 'yeu_thu_trung',
    'ngưu': 'yeu_giac_thu', 'tê': 'yeu_giac_thu',
  };
  // Từ dễ trùng tên người (Phong, Long, Hồ...) chỉ tin khi dữ liệu nói rõ đây là yêu thú.
  const SPECIES_WEAK = { 'phong': 'yeu_thu_trung', 'ong': 'yeu_thu_trung', 'long': 'yeu_giao_long', 'hồ': 'yeu_thu_ho_ly', 'quy': 'yeu_thu_quy_nguu', 'điệp': 'yeu_thu_trung' };
  function speciesFromTail(raw, allowWeak) {
    const t = String(raw || '').normalize('NFC').toLowerCase().replace(/[\(\[].*?[\)\]]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    const w = t.split(' ');
    const last = w[w.length - 1];
    const last2 = w.slice(-2).join(' ');
    if (w.length >= 2 && SPECIES_MULTI[last2]) return SPECIES_MULTI[last2];
    if (SPECIES_STRONG[last]) return SPECIES_STRONG[last];
    if (allowWeak && SPECIES_WEAK[last]) return SPECIES_WEAK[last];
    return null;
  }

  // v1.0.4: Quỷ (có dấu hỏi, KHÁC Quý/Quy) ở bất kỳ vị trí nào trong tên → ảnh quỷ, không rơi vào nhóm tu sĩ thường
  function ghostArtFromName(raw, loai, chung) {
    const t = String(raw || '').normalize('NFC').toLowerCase().replace(/[\(\[].*?[\)\]]/g, ' ');
    const hasGhost = /(^|\s)quỷ(\s|$)/.test(t) || /(^|\s)(u hồn|âm hồn|oan hồn|oan linh|ma hồn|du hồn)(\s|$)/.test(t);
    if (chung === 'quy' || hasGhost) {
      if (/(ảnh|hồn|oan|linh|bóng|u |âm )/.test(t) || loai !== 'tu_si') return 'ta_vat_u_hon';
      return 'nam_quy_tu';
    }
    return null;
  }

  function resolveByNameFallback(tenNorm, chung) {
    const nFb = normStr(tenNorm || '');
    if (/(\bung\b|liet khong|thiet ung|phong ung|hai dong thanh|cuong ung|thanh ung|kim ung)/.test(nFb)) return 'yeu_ung';
    if (/(tam bao dieu|kim si|dai bang|cu dieu|loi dieu|thien dieu|tuyet dieu|tu dieu|linh dieu|kim dieu|hoang dieu|dieu)/.test(nFb)) return 'yeu_kim_si_dieu';
    if (/(thanh long|ung long|chan long|thien long|co long)/.test(nFb)) return 'yeu_thanh_long';
    if (/(kim si|dai bang|cu dieu|loi dieu|thien dieu)/.test(nFb)) return 'yeu_kim_si_dieu';
    // v1.0.3: Báo phải xét TRƯỚC các luật 'hac ' (hạc), 'phong'... nếu không Hắc Phong Báo thành chim/người
    if (/(^|\s)bao(\s|$)/.test(nFb) && !/(bao tu|bao ho|bao ve)/.test(nFb)) return 'yeu_thu_ho';

    if (chung === 'thi' || /(cuong thi|khoang thi|han bat|thi vuong|thi tuong|xac song)/.test(tenNorm)) return 'cuong_thi';
    if (/(khoi loi|co quan|moc nhan|dong nhan|thiet giap nhan)/.test(tenNorm)) return 'khoi_loi';
    if (/(bach cot|kho lau|am binh|cot tuong|chien hon|tan tran)/.test(tenNorm)) return 'ta_vat_bach_cot';
    if (/(quy tan nuong|hoa bi|quy mau|nu quy|huyet anh)/.test(tenNorm)) return 'ta_vat_quy_nu';
    if (chung === 'quy' || /(oan hon|oan linh|am hon|le quy|thuy quy|u hon|ma hon|hon vuong)/.test(tenNorm)) return 'ta_vat_u_hon';

    if (/(moc linh|thu ma|hoa yeu|co moc|co thu|lieu tinh|truc tinh|man da)/.test(tenNorm)) return 'yeu_moc_linh';
    if (/(sam tinh|duoc tinh|linh chi|tuyet lien|doc khuan|nam tinh|thao tinh)/.test(tenNorm)) return 'yeu_duoc_tinh';
    if (/(kiem linh|khi linh|co chung|dong dinh|co kinh|chi nhan|dao linh|thuong linh)/.test(tenNorm)) return 'yeu_khi_linh';
    if (/(thach linh|thach tinh|ngoc tinh|ngoc tuy|sa linh|nham linh|nui da)/.test(tenNorm)) return 'yeu_thach_linh';
    if (/(loi linh|cau loi|thai co loi)/.test(tenNorm)) return 'yeu_loi_linh';
    if (/(bang phach|suong phach|hoa tinh|dung nham|thuy linh|toan phong|vu yeu|chuong khi|nguyen to)/.test(tenNorm)) return 'yeu_hoa_bang_linh';

    if (/(giao long|ly long|thanh long|giao hoang|giao vuong|han giao|rong)/.test(tenNorm)) return 'yeu_giao_long';
    if (/(phuong hoang|hoa loan|thanh loan|kim o|xich nha|tat phuong)/.test(tenNorm)) return 'yeu_phuong_hoang';
    if (/(cung ky|thao thiet|dao ngot|cuu anh|toan nghe|trao phong|phi liem|hung thu)/.test(tenNorm)) return 'yeu_hung_thu';
    if (/(ky lan|hoa lan|bach trach)/.test(tenNorm)) return 'yeu_ky_lan';
    if (/(ngoc tho|tho tinh)/.test(tenNorm)) return 'yeu_ngoc_tho';
    if (/(chu |nhen|ti chu|qua chu)/.test(tenNorm)) return 'yeu_nhen_doc';
    if (/(ngo cong|thien ngo|ret )/.test(tenNorm)) return 'yeu_ngo_cong';
    if (/(vien|hau|khi |vuon|linh vien|da vien)/.test(tenNorm)) return 'yeu_thu_vien';
    if (/(thiem|coc |ech)/.test(tenNorm)) return 'yeu_thiem';
    if (/(thu |chuot|don dia thu|kim mao thu)/.test(tenNorm)) return 'yeu_thu_chuot';
    if (/(ngu nhan|hai ca|giao nhan)/.test(tenNorm)) return 'yeu_ngu_nhan';
    if (/(hac |bach hac|tien hac)/.test(tenNorm)) return 'yeu_hac';
    if (/(bien buc|doi |huyen duc buc)/.test(tenNorm)) return 'yeu_bien_buc';
    if (/(linh mieu|huyen mieu|meo)/.test(tenNorm)) return 'yeu_linh_mieu';
    if (/(sa tich|ngac |ca sau|than lan|ky da)/.test(tenNorm)) return 'yeu_sa_tich';
    if (/(te giac|kim giac te|cu nguu|thanh nguu|da tru|thiet nha tru|cu tuong|trau|bo |lon rung)/.test(tenNorm)) return 'yeu_giac_thu';
    if (/(hung|gau|thuc thiet)/.test(tenNorm)) return 'yeu_thu_hung';
    if (/(ho ly|linh ho|bach ho ly|tam bao dieu|son ly|cao )/.test(tenNorm)) return 'yeu_thu_ho_ly';
    if (/(lang|soi|thien cau|cho )/.test(tenNorm)) return 'yeu_thu_lang';
    if (/(ho |bao |su tu|cop)/.test(tenNorm)) return 'yeu_thu_ho';
    if (/(xa|mang|ran)/.test(tenNorm)) return 'yeu_thu_xa';
    if (/(dieu|bang|ung|nha|ke |kieu|chim|dai bang)/.test(tenNorm)) return 'yeu_thu_dieu';
    if (/(quy|rua|bi hi)/.test(tenNorm)) return 'yeu_thu_quy_nguu';
    if (/(cam ly|kinh ngu|ca |ngu |niem|thuy thu)/.test(tenNorm)) return 'yeu_thu_thuy';
    if (/(trung|bo cap|hat|tam co|dia |giai|cua |kien|ong)/.test(tenNorm)) return 'yeu_thu_trung';
    if (/(loc|huou|xich diem cau|ngua)/.test(tenNorm)) return 'yeu_linh_loc';

    return 'yeu_thu_ho';
  }

  function resolveEnemyArt(e) {
    // v1.0.14: \b không hiểu chữ có dấu ("Ngưng" bị nhận là "ưng"), nên đòi Ưng đứng riêng; chỉ cho thú / yêu
    if (e && e.ten && (e.loai !== 'tu_si' || e.chung === 'yeu' || e.toc) && /(^|\s)(ưng|liệt không|thiết ưng|phong ưng|hải đông thanh)(\s|$)/i.test(String(e.ten)) && !/ứng long/i.test(String(e.ten))) return 'yeu_ung';
    if (!e) return 'yeu_thu_ho';
    const id = String(e.id || '');
    const tenNorm = normStr(e.ten || '');

    // Tier 0 (v1.1.0): các nhóm mới tách riêng, trước cả bảng id cũ (bảng cũ gom chúng vào vài ảnh chung)
    { const na = resolveNewArt(e); if (na) return na; }
    // Tier 1: Exact ID
    if (EXACT_ID_MAP[id]) return EXACT_ID_MAP[id];

    {
      const gh = ghostArtFromName(e.ten, e.loai, e.chung);
      if (gh) {
        // v1.0.14: quỷ / hồn là nữ (giới nữ, tân nương, quỷ mẫu, họa bì) → ảnh quỷ nữ; nữ tu luyện quỷ → nữ ma tu
        const nuQuy = e.gioi === 'nu' || /(nương|mẫu|nữ|họa bì|mị)/i.test(String(e.ten || '')) || e.ho_quai === 'ho_quai.hoa_bi';
        if (nuQuy) return e.loai === 'tu_si' ? 'nu_ma_doc' : 'ta_vat_quy_nu';
        return gh;
      }
    }
    // v1.0.3: loài theo từ cuối tên (Hắc Phong Báo → Báo), trước cả nhóm tu sĩ
    // v1.0.14: chỉ cho thú / yêu ("Thích Khách Phong Hầu" là tước hầu, không phải khỉ)
    if (e.loai !== 'tu_si' || e.chung === 'yeu' || e.toc) {
      const tailArt = speciesFromTail(e.ten, e.loai === 'yeu_thu');
      if (tailArt) return tailArt;
    }
    // v1.0.3: yêu tộc / họ quái có ánh xạ riêng thì dùng ảnh thú, không rơi vào nhóm tu sĩ
    if (e.loai === 'tu_si' && e.chung === 'yeu') {
      if (e.toc && TOC_MAP[e.toc]) return TOC_MAP[e.toc];
      if (e.ho_quai && HO_QUAI_MAP[e.ho_quai]) return HO_QUAI_MAP[e.ho_quai];
      return resolveByNameFallback(tenNorm, 'yeu');
    }
    // Tier 2: Cultivators (21 full-body models)
    if (e.loai === 'tu_si') {
      const r = resolveCultivator(e, tenNorm);
      // v1.1.0: nữ tu địch nhận ảnh nữ đúng hệ thay vì vài ảnh nữ chung
      if (e.gioi === 'nu' && (r === 'nu_tu_dich' || r === 'nu_ma_doc')) return nuTheoHe(e) || r;
      return r;
    }

    // Tier 3: Exact tocYeu (16 tribes)
    if (e.toc && TOC_MAP[e.toc]) return TOC_MAP[e.toc];

    // Tier 4: Exact ho_quai (42 families)
    if (e.ho_quai && HO_QUAI_MAP[e.ho_quai]) return HO_QUAI_MAP[e.ho_quai];

    // Tier 5: Chung & Vietnamese name-stem
    return resolveByNameFallback(tenNorm, e.chung || '');
  }

  function resolveCultivatorFromSubtitle(nameText, subText) {
    const s = normStr(subText || '');
    const n = normStr(nameText || '');
    if (!s && !n) return null;
    const isFemale = /(nu tu|\bnu\b|tien tu|co nuong|su ty|su muoi|hop hoan|ma nu|phu nhan|thanh nu|yeu nu|\bnhi\b|tuyet|nguyet|\bnhu\b|ngoc|\blan\b|lien|quynh)/.test(s + ' ' + n)
      && !/(nam |lao to|lao quai|dao truong|thuc|\bba\b|huynh|\bde\b|vuong|tuong|su huynh)/.test(s + ' ' + n);
    const isElder = /(lao |truong lao|thai thuong|nguyen anh|hoa than|dai thua)/.test(s) && /(lao|truong|to|thuc|ba)/.test(n + ' ' + s);

    if (/(kiem tu|kiem khach|kiem dao)/.test(s)) return isFemale ? 'nu_kiem_tu' : 'tu_si_kiem_dich';
    if (/(hoa tu|loi tu|hoa phap|loi phap|luyen khi)/.test(s)) return isFemale ? 'nu_tu_dich' : 'nam_hoa_loi';
    if (/(bang tu|thuy tu|bang phap|thuy phap)/.test(s)) return isFemale ? 'nu_bang_phap' : 'nam_bang_phap';
    if (/(doc tu|ma tu|huyet tu|am tu|quy tu)/.test(s)) {
      if (isFemale) return 'nu_ma_doc';
      if (/(hoa than|dai thua|ma ton|ma chu|lao to)/.test(s + ' ' + n)) return 'boss_ma_ton';
      if (/(quy tu|am tu|hon|cot)/.test(s)) return 'nam_quy_tu';
      return 'nam_ma_tre';
    }
    if (/(hop hoan|song tu|my tu)/.test(s)) return 'tu_si_hop_hoan_nu';
    if (/(the tu|vo tu|luc tu|quyen tu)/.test(s)) return 'nam_the_tu';
    if (/(phu tu|tran tu|phu su|tran phap)/.test(s)) return 'phu_su';
    if (/(dan tu|y tu|nhac tu|cam tu|moc tu)/.test(s)) return isFemale ? 'nu_tu_dich' : 'nam_dan_nhac';
    if (/(phat tu|thien tu|tang |hoa thuong)/.test(s)) return 'vo_tang_dich';
    if (/(thich khach|sat thu|am sat)/.test(s)) return isFemale ? 'nu_thich_khach' : 'thich_khach';
    if (/(son tac|dao tac|cuop|thao khau|hai tac)/.test(s)) return 'nam_son_tac';
    if (/(quan binh|cam ve|tuong quan|ho ve)/.test(s)) return 'tu_si_quan_binh';
    if (/(tu si|luyen khi|truc co|ket dan|nguyen anh|hoa than|kim dan|phan than)/.test(s) && !/\byeu\b/.test(s)) {
      if (isFemale) return isElder ? 'nu_lao_to' : 'nu_tu_dich';
      return isElder ? 'tu_si_lao_dich' : 'tu_si_kiem_dich';
    }
    return null;
  }

  // === TIẾN HÓA LINH THÚ THEO TỪNG GIAI (NHẤT GIAI -> NGŨ GIAI+ THẦN THÚ) ===
  // v1.0.15: tiến hóa giữ đúng loài. Chỉ lên dạng cao hơn của CHÍNH loài đó (hoặc theo tích cổ cùng dòng:
  // xà hóa giao, giao hóa long; hổ thành Bạch Hổ; hồ thành Cửu Vĩ; quy thành Huyền Vũ). Loài chưa có ảnh dạng cao giữ nguyên ảnh.
  // Bản cũ đổi loài: Lang → Hổ → Hung thú → Bạch Hổ, Hạc → Kim Sí Điểu → Phượng, Hùng → Hung thú, Miêu → Bạch Hổ,
  // Lộc / Giác thú → Kỳ Lân, Sa tích → Giao Long, Ưng / Điểu → Kim Sí Điểu, Băng Hỏa linh → Lôi linh.
  const PET_EVOLUTION_CHAINS = {
    yeu_thu_ho_ly:    ['yeu_thu_ho_ly', 'yeu_thu_ho_ly', 'yeu_thu_ho_ly', 'yeu_cuu_vi_ho', 'yeu_cuu_vi_ho'],
    yeu_thu_ho:       ['yeu_thu_ho', 'yeu_thu_ho', 'yeu_thu_ho', 'yeu_bach_ho_than', 'yeu_bach_ho_than'],
    yeu_thu_quy_nguu: ['yeu_thu_quy_nguu', 'yeu_thu_quy_nguu', 'yeu_thu_quy_nguu', 'yeu_huyen_vu', 'yeu_huyen_vu'],
    yeu_thu_xa:       ['yeu_thu_xa', 'yeu_thu_xa', 'yeu_giao_long', 'yeu_giao_long', 'yeu_thanh_long'],
    yeu_giao_long:    ['yeu_giao_long', 'yeu_giao_long', 'yeu_giao_long', 'yeu_thanh_long', 'yeu_thanh_long'],
  };

  function detectPetTierFromText(txt) {
    const t = normStr(txt || '');
    if (!t) return 1;
    if (/(luc giai|that giai|bat giai|cuu giai|than thu|hoa than|dai thua|tien thu)/.test(t)) return 5;
    if (/(ngu giai|nguyen anh|yeu hoang)/.test(t)) return 5;
    if (/(tu giai|ket dan|kim dan|yeu vuong)/.test(t)) return 4;
    if (/(tam giai|truc co)/.test(t)) return 3;
    if (/(nhi giai|luyen khi)/.test(t)) return 2;
    return 1;
  }

  function detectPetTierFromObj(petObj, fallbackText) {
    if (petObj && typeof petObj === 'object') {
      for (const k of ['giai', 'bac', 'tier', 'canhGioi', 'stage', 'capGiai']) {
        const v = petObj[k];
        if (typeof v === 'number' && v >= 1) return Math.max(1, Math.min(5, Math.round(v)));
        if (typeof v === 'string' && v.trim()) {
          const parsed = detectPetTierFromText(v);
          if (parsed > 1) return parsed;
        }
      }
      if (typeof petObj.cap === 'number' && petObj.cap >= 1) {
        if (petObj.cap >= 5) return 5;
        return Math.max(1, Math.min(5, petObj.cap));
      }
    }
    return detectPetTierFromText(fallbackText);
  }

  function evolvePetArt(baseArtKey, tier) {
    const t = Math.max(1, Math.min(5, tier || 1));
    const chain = PET_EVOLUTION_CHAINS[baseArtKey];
    if (chain && chain[t - 1]) return chain[t - 1];
    return baseArtKey;
  }

  // Export resolver for Node audit testing if running outside browser
export { resolveEnemyArt, resolveCultivator, resolveNpcFullBody, evolvePetArt, detectPetTierFromObj, EXACT_ID_MAP, TOC_MAP, HO_QUAI_MAP, PET_EVOLUTION_CHAINS, normStr, PET_FORM, ART_KEYS, chonMau, nuTheoHe, MAU_CO };
