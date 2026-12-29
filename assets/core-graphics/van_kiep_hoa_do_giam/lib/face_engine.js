// SINH TỰ ĐỘNG bởi tools/tach_engine.cjs từ mod cũ v1.9.1. Đừng sửa tay: sửa trong tools rồi sinh lại.
const MOD_ID = 'van_kiep_hoa_do_giam';
// --- mod cũ 216-980 ---
const CATALOG = [
  // 1. Yêu tộc hóa hình (18 mẫu)
  { id: 'yt_ho_nu_1', cat: 'Yêu tộc', label: 'Hồ tộc nữ' },
  { id: 'yt_ho_nu_2', cat: 'Yêu tộc', label: 'Hồ tộc yêu hậu' },
  { id: 'yt_lang_nu_1', cat: 'Yêu tộc', label: 'Lang tộc nữ' },
  { id: 'yt_xa_nu_1', cat: 'Yêu tộc', label: 'Xà tộc nữ' },
  { id: 'yt_dieu_nu_1', cat: 'Yêu tộc', label: 'Hạc / Điểu tộc nữ' },
  { id: 'yt_giao_nu_1', cat: 'Yêu tộc', label: 'Giao / Ngư nhân nữ' },
  { id: 'yt_mieu_nu_1', cat: 'Yêu tộc', label: 'Miêu / Báo tộc nữ' },
  { id: 'yt_loc_nu_1', cat: 'Yêu tộc', label: 'Lộc tộc nữ' },
  { id: 'yt_yeu_vuong_nu_1', cat: 'Yêu tộc', label: 'Nữ Yêu Vương' },
  { id: 'yt_lang_nam_1', cat: 'Yêu tộc', label: 'Lang tộc nam' },
  { id: 'yt_lang_vuong_1', cat: 'Yêu tộc', label: 'Lang Vương' },
  { id: 'yt_ho_nam_1', cat: 'Yêu tộc', label: 'Hồ tộc nam' },
  { id: 'yt_xa_nam_1', cat: 'Yêu tộc', label: 'Xà tộc nam' },
  { id: 'yt_giao_nam_1', cat: 'Yêu tộc', label: 'Giao / Long tộc nam' },
  { id: 'yt_ho_tuong_1', cat: 'Yêu tộc', label: 'Hổ / Hùng tộc nam' },
  { id: 'yt_dieu_nam_1', cat: 'Yêu tộc', label: 'Ưng / Bằng tộc nam' },
  { id: 'yt_quy_lao_1', cat: 'Yêu tộc', label: 'Quy / Lão Yêu' },
  { id: 'yt_yeu_vuong_nam_1', cat: 'Yêu tộc', label: 'Nam Yêu Vương' },

  // 2. Hợp Hoan Tông & Ma nữ quyến rũ (22 mẫu)
  { id: 'hh2_nu_1', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan đỏ vàng' },
  { id: 'hh2_nu_2', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan trễ vai hồng' },
  { id: 'hh2_nu_3', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan hắc hồng' },
  { id: 'hh2_nu_4', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan tử lụa' },
  { id: 'hh2_nu_5', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan vũ cơ vàng' },
  { id: 'hh2_nu_6', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan phỉ thúy' },
  { id: 'hh2_nu_7', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan nhung đỏ' },
  { id: 'hh2_nu_8', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan san hô đào' },
  { id: 'hh2_nu_9', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan phượng tím' },
  { id: 'hop_hoan_nu_1', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan 1' },
  { id: 'hop_hoan_nu_2', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan trưởng lão' },
  { id: 'hh_nu_g1', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan lụa hồng' },
  { id: 'hh_nu_g2', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan đỏ rượu' },
  { id: 'hh_ma_g3', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan bỉ ngạn' },
  { id: 'hh_nu_g4', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan nguyệt tử' },
  { id: 'hh_nu_g5', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan đào hoa' },
  { id: 'hh_nu_g6', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan lục ngọc' },
  { id: 'hh_quy_g7', cat: 'Hợp Hoan & Ma nữ', label: 'Quý phi phượng trâm' },
  { id: 'hh_nu_g8', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan mị trưởng lão' },
  { id: 'hh_nu_g9', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan cung trang' },
  { id: 'ma_nu_1', cat: 'Hợp Hoan & Ma nữ', label: 'Nữ ma tu' },
  { id: 'doc_nu_g6', cat: 'Hợp Hoan & Ma nữ', label: 'Nữ độc tu' },

  // 3. Nữ trung niên quý phái đầy đặn (19 mẫu)
  { id: 'nt2_1', cat: 'Nữ trung niên', label: 'Quý phụ tử y' },
  { id: 'nt2_2', cat: 'Nữ trung niên', label: 'Chưởng quỹ hổ phách' },
  { id: 'nt2_3', cat: 'Nữ trung niên', label: 'Phu nhân đỏ vàng' },
  { id: 'nt2_4', cat: 'Nữ trung niên', label: 'Tộc mẫu khổng tước' },
  { id: 'nt2_5', cat: 'Nữ trung niên', label: 'Thành chủ lam bạc' },
  { id: 'nt2_6', cat: 'Nữ trung niên', label: 'Thương phụ cam vàng' },
  { id: 'nt2_7', cat: 'Nữ trung niên', label: 'Đường chủ hồng ngà' },
  { id: 'nt2_8', cat: 'Nữ trung niên', label: 'Trưởng lão huyền y' },
  { id: 'nt2_9', cat: 'Nữ trung niên', label: 'Phu nhân phỉ thúy' },
  { id: 'nu_trung_1', cat: 'Nữ trung niên', label: 'Thành chủ quý phái' },
  { id: 'nu_trung_2', cat: 'Nữ trung niên', label: 'Chưởng quỹ mặn mà' },
  { id: 'nu_trung_g1', cat: 'Nữ trung niên', label: 'Nữ quý tộc tím' },
  { id: 'nu_trung_g2', cat: 'Nữ trung niên', label: 'Bà chủ quán trà' },
  { id: 'nu_trung_g3', cat: 'Nữ trung niên', label: 'Tộc mẫu áo lam' },
  { id: 'nu_trung_g4', cat: 'Nữ trung niên', label: 'Quý phu nhân đỏ' },
  { id: 'nu_trung_g6', cat: 'Nữ trung niên', label: 'Nữ học sĩ' },
  { id: 'nu_trung_g7', cat: 'Nữ trung niên', label: 'Nữ thương nhân' },
  { id: 'nu_trung_g8', cat: 'Nữ trung niên', label: 'Nữ y sư trung niên' },
  { id: 'nu_trung_g9', cat: 'Nữ trung niên', label: 'Nữ đường chủ' },

  // 4. Nữ trẻ theo hệ (27 mẫu)
  { id: 'nu_tre_1', cat: 'Nữ trẻ', label: 'Nữ kiếm tu 1' },
  { id: 'nu_kiem_g1', cat: 'Nữ trẻ', label: 'Nữ kiếm tu 2' },
  { id: 'nu_kiem_g2', cat: 'Nữ trẻ', label: 'Nữ kiếm tu 3' },
  { id: 'nu2_8', cat: 'Nữ trẻ', label: 'Nữ kiếm khách nón lá' },
  { id: 'nu_tre_2', cat: 'Nữ trẻ', label: 'Nữ hỏa tu 1' },
  { id: 'nu_hoa_g1', cat: 'Nữ trẻ', label: 'Nữ hỏa tu 2' },
  { id: 'nu2_1', cat: 'Nữ trẻ', label: 'Nữ võ tu tóc tết' },
  { id: 'nu2_2', cat: 'Nữ trẻ', label: 'Nữ thể tu tóc ngắn' },
  { id: 'nu_tre_3', cat: 'Nữ trẻ', label: 'Nữ thủy/pháp 1' },
  { id: 'nu2_3', cat: 'Nữ trẻ', label: 'Nữ thủy tu chuông bạc' },
  { id: 'nu_bang_g1', cat: 'Nữ trẻ', label: 'Nữ băng tu' },
  { id: 'nu2_5', cat: 'Nữ trẻ', label: 'Nữ kiếm tu tóc sọc bạc' },
  { id: 'nu_loi_g1', cat: 'Nữ trẻ', label: 'Nữ lôi tu' },
  { id: 'nu_dao_g1', cat: 'Nữ trẻ', label: 'Nữ đạo cô' },
  { id: 'dan_nu_1', cat: 'Nữ trẻ', label: 'Nữ đan tu 1' },
  { id: 'nu_dan_g1', cat: 'Nữ trẻ', label: 'Nữ đan tu 2' },
  { id: 'nu2_6', cat: 'Nữ trẻ', label: 'Nữ dược tu áo ngọc' },
  { id: 'nu2_4', cat: 'Trẻ con', label: 'Thiếu nữ bím tóc đôi áo vàng' },
  { id: 'nu2_7', cat: 'Nữ trẻ', label: 'Tiểu thư mẫu đơn' },
  { id: 'nu2_9', cat: 'Nữ trẻ', label: 'Nữ học sĩ áo lam đậm' },
  { id: 'nu_cam_g1', cat: 'Nữ trẻ', label: 'Nữ cầm tu' },
  { id: 'nu_tran_g1', cat: 'Nữ trẻ', label: 'Nữ trận sư' },
  { id: 'ngu_thu_nu_1', cat: 'Nữ trẻ', label: 'Nữ ngự linh 1' },
  { id: 'ngulinh_nu_g4', cat: 'Nữ trẻ', label: 'Nữ ngự linh 2' },
  { id: 'amsat_nu_g8', cat: 'Nữ trẻ', label: 'Nữ thích khách' },
  { id: 'dao_lu_nu_1', cat: 'Nữ trẻ', label: 'Nữ đạo lữ 1' },
  { id: 'tien_nu_g9', cat: 'Nữ trẻ', label: 'Tiên nữ bạch kim' },

  // 5. Nam trẻ theo hệ (22 mẫu)
  { id: 'nam_tre_1', cat: 'Nam trẻ', label: 'Nam kiếm tu 1' },
  { id: 'nam_kiem_g1', cat: 'Nam trẻ', label: 'Nam kiếm tu 2' },
  { id: 'nm2_1', cat: 'Nam trẻ', label: 'Kiếm tu tóc bạc' },
  { id: 'nm2_6', cat: 'Nam trẻ', label: 'Kiếm khách bịt mắt' },
  { id: 'nm2_8', cat: 'Nam trẻ', label: 'Thương tu áo đỏ đen' },
  { id: 'nam_tre_2', cat: 'Nam trẻ', label: 'Nam công tử 1' },
  { id: 'nam_phap_g1', cat: 'Nam trẻ', label: 'Nam pháp tu 2' },
  { id: 'nm2_4', cat: 'Nam trẻ', label: 'Công tử cầm quạt' },
  { id: 'nm2_3', cat: 'Nam trẻ', label: 'Trận sư lập dị' },
  { id: 'nam_tre_3', cat: 'Nam trẻ', label: 'Nam thể tu 1' },
  { id: 'nam_the_g1', cat: 'Nam trẻ', label: 'Nam thể tu 2' },
  { id: 'nm2_2', cat: 'Nam trẻ', label: 'Nam thương nhân trẻ' },
  { id: 'ma_nam_1', cat: 'Nam trẻ', label: 'Nam ma tu 1' },
  { id: 'nam_ma_g1', cat: 'Nam trẻ', label: 'Nam ma tu 2' },
  { id: 'quy_nam_g7', cat: 'Nam trẻ', label: 'Nam quỷ tu' },
  { id: 'am_sat_nam_1', cat: 'Nam trẻ', label: 'Thích khách 1' },
  { id: 'nam_amsat_g1', cat: 'Nam trẻ', label: 'Thích khách 2' },
  { id: 'nam_hoa_g1', cat: 'Nam trẻ', label: 'Nam hỏa tu' },
  { id: 'nam_dan_g1', cat: 'Nam trẻ', label: 'Nam đan sư' },
  { id: 'nam_quy_g1', cat: 'Nam trẻ', label: 'Hoàng tử / Công tử' },
  { id: 'nam_ngulinh_g1', cat: 'Nam trẻ', label: 'Nam ngự linh 1' },
  { id: 'ngulinh_nam_g5', cat: 'Nam trẻ', label: 'Nam ngự linh 2' },

  // 6. Nam trung niên (14 mẫu)
  { id: 'nam_trung_1', cat: 'Nam trung niên', label: 'Tông chủ trung niên' },
  { id: 'nam_trung_2', cat: 'Nam trung niên', label: 'Chủ quán 1' },
  { id: 'nam_trung_g1', cat: 'Nam trung niên', label: 'Thành chủ áo xanh' },
  { id: 'nam_trung_g2', cat: 'Nam trung niên', label: 'Thương nhân 2' },
  { id: 'nam_vo_g3', cat: 'Nam trung niên', label: 'Võ tướng sẹo mặt' },
  { id: 'nm2_5', cat: 'Nam trung niên', label: 'Thể tu cơ bắp' },
  { id: 'nm2_7', cat: 'Nam trung niên', label: 'Giám định sư đeo kính' },
  { id: 'nm2_9', cat: 'Nam trung niên', label: 'Đạo sĩ nón lá' },
  { id: 'nam_kiem_trung_g4', cat: 'Nam trung niên', label: 'Kiếm tôn trung niên' },
  { id: 'nam_quy_trung_g5', cat: 'Nam trung niên', label: 'Gia chủ quý tộc' },
  { id: 'nam_quan_g6', cat: 'Nam trung niên', label: 'Quan lại triều đình' },
  { id: 'nam_tho_g7', cat: 'Nam trung niên', label: 'Thợ rèn râu rậm' },
  { id: 'nam_ma_trung_g8', cat: 'Nam trung niên', label: 'Ma trưởng lão' },
  { id: 'nam_dao_trung_g9', cat: 'Nam trung niên', label: 'Đạo trưởng' },

  // 7. Tăng / Ni (5 mẫu)
  { id: 'tang_nam_1', cat: 'Tăng & Ni', label: 'Võ tăng 1' },
  { id: 'tang_nam_g1', cat: 'Tăng & Ni', label: 'Võ tăng 2' },
  { id: 'tang_lao_g2', cat: 'Tăng & Ni', label: 'Phương trượng' },
  { id: 'ni_nu_g3', cat: 'Tăng & Ni', label: 'Ni cô' },
  { id: 'nu_ni_lao_g9', cat: 'Tăng & Ni', label: 'Lão ni cô' },

  // 8. Lão giả & Lão bà (12 mẫu)
  { id: 'nam_lao_1', cat: 'Lão giả & Lão bà', label: 'Trưởng lão hạc bào' },
  { id: 'nam_lao_2', cat: 'Lão giả & Lão bà', label: 'Lão đạo sĩ' },
  { id: 'nam_lao_g1', cat: 'Lão giả & Lão bà', label: 'Thái thượng trưởng lão' },
  { id: 'nam_lao_g2', cat: 'Lão giả & Lão bà', label: 'Lão dược sư' },
  { id: 'nam_kiem_lao_g3', cat: 'Lão giả & Lão bà', label: 'Kiếm tổ tóc bạc' },
  { id: 'nam_thuong_lao_g4', cat: 'Lão giả & Lão bà', label: 'Lão chưởng quỹ' },
  { id: 'nam_ma_lao_g5', cat: 'Lão giả & Lão bà', label: 'Lão ma đầu' },
  { id: 'nu_lao_1', cat: 'Lão giả & Lão bà', label: 'Lão bà trưởng lão 1' },
  { id: 'nu_lao_g5', cat: 'Lão giả & Lão bà', label: 'Lão bà áo lục' },
  { id: 'nu_lao_g6', cat: 'Lão giả & Lão bà', label: 'Thái thượng lão bà' },
  { id: 'nu_pham_lao_g7', cat: 'Lão giả & Lão bà', label: 'Bà lão thôn quê' },
  { id: 'nu_quy_lao_g8', cat: 'Lão giả & Lão bà', label: 'Lão phu nhân quý phái' },

  // 9. Trẻ con & Thiếu niên (11 mẫu)
  { id: 'tre_con_nam_1', cat: 'Trẻ con', label: 'Tiểu đồng 1' },
  { id: 'tre_nam_g1', cat: 'Trẻ con', label: 'Tiểu đồng 2' },
  { id: 'tre_nam_g2', cat: 'Trẻ con', label: 'Bé trai thôn quê' },
  { id: 'tre_nam_g3', cat: 'Trẻ con', label: 'Tiểu công tử' },
  { id: 'tre_nam_g4', cat: 'Trẻ con', label: 'Tiểu học đồ' },
  { id: 'tre_nam_g5', cat: 'Trẻ con', label: 'Thiếu niên kiếm khách' },
  { id: 'tre_con_nu_1', cat: 'Trẻ con', label: 'Tiểu cô nương 1' },
  { id: 'tre_nu_g6', cat: 'Trẻ con', label: 'Tiểu cô nương 2' },
  { id: 'tre_nu_g7', cat: 'Trẻ con', label: 'Bé gái áo lam' },
  { id: 'tre_nu_g8', cat: 'Trẻ con', label: 'Tiểu thư áo hồng' },
  { id: 'tre_nu_g9', cat: 'Trẻ con', label: 'Thiếu nữ đệ tử' },
  // 10. Bộ mặt đa dạng cấu trúc (36 mẫu mới v6.0.0)
  { id: 'df_nu_1', cat: 'Trẻ con', label: 'Bé gái buộc tóc chỏm má lúm' },
  { id: 'df_nu_2', cat: 'Nữ trẻ', label: 'Mỹ nữ mắt phượng' },
  { id: 'df_nu_3', cat: 'Nữ trẻ', label: 'Nữ võ tu da ngăm' },
  { id: 'df_nu_4', cat: 'Nữ trẻ', label: 'Tiểu thư mắt buồn' },
  { id: 'df_nu_5', cat: 'Nữ trẻ', label: 'Mỹ nữ Tây Vực' },
  { id: 'df_nu_6', cat: 'Nữ trẻ', label: 'Nữ tướng vết sẹo' },
  { id: 'df_nu_7', cat: 'Trẻ con', label: 'Bé gái tròn trĩnh buộc tóc chỏm' },
  { id: 'df_nu_8', cat: 'Hợp Hoan & Ma nữ', label: 'Quỷ nữ u ám' },
  { id: 'df_nu_9', cat: 'Trẻ con', label: 'Bé gái tàn nhang tóc rối' },
  { id: 'df_hh_1', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan Tây Vực' },
  { id: 'df_hh_2', cat: 'Hợp Hoan & Ma nữ', label: 'Mị nữ mắt mèo' },
  { id: 'df_hh_3', cat: 'Nữ trung niên', label: 'Bà chủ quán vui tính' },
  { id: 'df_hh_4', cat: 'Nữ trung niên', label: 'Nữ hoàng kiêu kỳ' },
  { id: 'df_hh_5', cat: 'Hợp Hoan & Ma nữ', label: 'Mỹ nhân mắt mơ màng' },
  { id: 'df_hh_6', cat: 'Hợp Hoan & Ma nữ', label: 'Mỹ nữ Nam Cương' },
  { id: 'df_hh_7', cat: 'Nữ trung niên', label: 'Quý phụ hiền hậu' },
  { id: 'df_hh_8', cat: 'Hợp Hoan & Ma nữ', label: 'Góa phụ lạnh lùng' },
  { id: 'df_hh_9', cat: 'Hợp Hoan & Ma nữ', label: 'Tiểu yêu nữ tinh nghịch' },
  { id: 'df_nam_1', cat: 'Nam trẻ', label: 'Thương nhân mập vui' },
  { id: 'df_nam_2', cat: 'Nam trung niên', label: 'Mưu sĩ mắt cáo' },
  { id: 'df_nam_3', cat: 'Nam trung niên', label: 'Võ phu mũi gãy' },
  { id: 'df_nam_4', cat: 'Nam trẻ', label: 'Kiếm khách Tây Vực' },
  { id: 'df_nam_5', cat: 'Nam trẻ', label: 'Túy tiên phóng khoáng' },
  { id: 'df_nam_6', cat: 'Nam trung niên', label: 'Khổ tu hốc hác' },
  { id: 'df_nam_7', cat: 'Nam trẻ', label: 'Công tử thư sinh' },
  { id: 'df_nam_8', cat: 'Nam trung niên', label: 'Ma đạo sẹo mặt' },
  { id: 'df_nam_9', cat: 'Nam trẻ', label: 'Thanh niên thôn quê' },
  { id: 'df_lao_1', cat: 'Lão giả & Lão bà', label: 'Lão chưởng quỹ hói' },
  { id: 'df_lao_2', cat: 'Nam trung niên', label: 'Quan lại mũi diều hâu' },
  { id: 'df_lao_3', cat: 'Lão giả & Lão bà', label: 'Lão ngư phu nón lá' },
  { id: 'df_lao_4', cat: 'Lão giả & Lão bà', label: 'Nữ trưởng lão vết sẹo' },
  { id: 'df_lao_5', cat: 'Lão giả & Lão bà', label: 'Bà lão phúc hậu' },
  { id: 'df_lao_6', cat: 'Lão giả & Lão bà', label: 'Lão tổ mày trắng' },
  { id: 'df_lao_7', cat: 'Nam trung niên', label: 'Thợ rèn mặt đỏ' },
  { id: 'df_lao_8', cat: 'Lão giả & Lão bà', label: 'Lão phu nhân sắc sảo' },
  { id: 'df_lao_9', cat: 'Lão giả & Lão bà', label: 'Lão đan sư lập dị' },
  // 11. Bộ mở rộng v9.3.0 — Yêu tộc, Cao thủ Hệ tu & Đa dạng khuôn mặt (27 mẫu)
  { id: 'yt_bach_ho_nu', cat: 'Yêu tộc', label: 'Bạch Hổ nữ chiến thần' },
  { id: 'yt_kim_bang_nam', cat: 'Yêu tộc', label: 'Kim Bằng công tử' },
  { id: 'yt_huyen_xa_lao', cat: 'Yêu tộc', label: 'Huyền Xà trưởng lão' },
  { id: 'yt_cuu_vi_nu', cat: 'Yêu tộc', label: 'Cửu Vĩ Bạch Hồ' },
  { id: 'yt_hac_bao_nam', cat: 'Yêu tộc', label: 'Hắc Báo thích khách' },
  { id: 'yt_linh_loc_nu', cat: 'Yêu tộc', label: 'Linh Lộc thiếu nữ' },
  { id: 'yt_giao_long_nu', cat: 'Yêu tộc', label: 'Giao Long nữ tướng' },
  { id: 'yt_thanh_khau_lao', cat: 'Yêu tộc', label: 'Thanh Khâu lão tổ' },
  { id: 'yt_kim_o_tre', cat: 'Yêu tộc', label: 'Kim Ô thiếu niên' },
  { id: 'ct_huyet_ma_nu', cat: 'Hợp Hoan & Ma nữ', label: 'Huyết Ma nữ tôn' },
  { id: 'ct_kiem_tien_nu', cat: 'Nữ trẻ', label: 'Bạch Phát kiếm tiên nữ' },
  { id: 'ct_the_tu_nam', cat: 'Nam trung niên', label: 'Kim Thân thể tu' },
  { id: 'ct_loi_de_nam', cat: 'Nam trung niên', label: 'Lôi Đế trung niên' },
  { id: 'ct_bang_hoang_nu', cat: 'Nữ trung niên', label: 'Băng Hoàng tiên tử' },
  { id: 'ct_dan_ton_lao', cat: 'Lão giả & Lão bà', label: 'Đan Tôn cổ quái' },
  { id: 'ct_tran_de_nam', cat: 'Nam trẻ', label: 'Trận Đế thư sinh' },
  { id: 'ct_cam_ma_nam', cat: 'Nam trẻ', label: 'Cầm Ma u sầu' },
  { id: 'ct_doc_phi_nu', cat: 'Hợp Hoan & Ma nữ', label: 'Độc Phi quyến rũ' },
  { id: 'v8_hh_tayvuc_nu', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan Tây Vực lục nhãn' },
  { id: 'v8_hh_truonglao_nu', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan trưởng lão đỏ đen' },
  { id: 'v8_thuong_nu_trung', cat: 'Nữ trung niên', label: 'Nữ thương nhân Tây Vực' },
  { id: 'v8_quy_phu_nu', cat: 'Nữ trung niên', label: 'Quý phu nhân mắt phượng' },
  { id: 'v8_tong_chu_nam', cat: 'Nam trung niên', label: 'Tông chủ râu quai nón' },
  { id: 'v8_an_may_lao', cat: 'Lão giả & Lão bà', label: 'Ẩn sĩ lão ăn mày' },
  { id: 'v8_duoc_dong_nu', cat: 'Trẻ con', label: 'Dược đồng nữ má hồng' },
  { id: 'v8_kiem_mu_nam', cat: 'Nam trung niên', label: 'Độc nhãn kiếm khách' },
  { id: 'v8_dao_co_ngan_nu', cat: 'Nữ trẻ', label: 'Nữ đạo sĩ tóc ngắn' },

  // 12. Bộ mở rộng v12.0.0 — Trẻ con, Phàm nhân, Tán tu, Cao thủ, Lão tổ, Tăng/Ni & Yêu tộc (252 mẫu)
  { id: 'v10_tre_pham_nu_1', cat: 'Trẻ con', label: 'Bé gái thôn quê áo lục' },
  { id: 'v10_tre_pham_nu_2', cat: 'Trẻ con', label: 'Bé gái áo nâu rụt rè' },
  { id: 'v10_tre_pham_nu_3', cat: 'Trẻ con', label: 'Bé gái buộc nơ đỏ cầm chong chóng' },
  { id: 'v10_tre_pham_nu_4', cat: 'Trẻ con', label: 'Bé gái phụ quán trà' },
  { id: 'v10_tre_pham_nu_5', cat: 'Trẻ con', label: 'Bé gái má hồng bầu bĩnh' },
  { id: 'v10_tre_pham_nu_6', cat: 'Trẻ con', label: 'Bé gái nhà buôn áo đào' },
  { id: 'v10_tre_pham_nu_7', cat: 'Trẻ con', label: 'Tiểu nha hoàn tết tóc' },
  { id: 'v10_tre_pham_nu_8', cat: 'Trẻ con', label: 'Bé gái đồng quê đội nón' },
  { id: 'v10_tre_pham_nu_9', cat: 'Trẻ con', label: 'Bé gái cài hoa nhỏ' },
  { id: 'v10_tre_pham_nam_1', cat: 'Trẻ con', label: 'Bé trai thôn quê nghịch ngợm' },
  { id: 'v10_tre_pham_nam_2', cat: 'Trẻ con', label: 'Bé chăn trâu nón lá' },
  { id: 'v10_tre_pham_nam_3', cat: 'Trẻ con', label: 'Bé học trò trường làng' },
  { id: 'v10_tre_pham_nam_4', cat: 'Trẻ con', label: 'Tiểu nhị quán trọ nhỏ' },
  { id: 'v10_tre_pham_nam_5', cat: 'Trẻ con', label: 'Bé trai mũm mĩm vui vẻ' },
  { id: 'v10_tre_pham_nam_6', cat: 'Trẻ con', label: 'Thiếu gia nhỏ áo gấm xanh' },
  { id: 'v10_tre_pham_nam_7', cat: 'Trẻ con', label: 'Bé trai làng chài da ngăm' },
  { id: 'v10_tre_pham_nam_8', cat: 'Trẻ con', label: 'Tiểu học đồ áo xám' },
  { id: 'v10_tre_pham_nam_9', cat: 'Trẻ con', label: 'Bé trai lang thang áo vá' },
  { id: 'v10_tre_tu_nu_1', cat: 'Trẻ con', label: 'Tiểu đạo đồng nữ áo thanh' },
  { id: 'v10_tre_tu_nu_2', cat: 'Trẻ con', label: 'Tiểu dược đồng đeo hồ lô' },
  { id: 'v10_tre_tu_nu_3', cat: 'Trẻ con', label: 'Thiếu nữ kiếm đồng' },
  { id: 'v10_tre_tu_nu_4', cat: 'Trẻ con', label: 'Tiểu đệ tử ngoại môn áo hồng' },
  { id: 'v10_tre_tu_nu_5', cat: 'Trẻ con', label: 'Tiểu phù đồng áo tím nhạt' },
  { id: 'v10_tre_tu_nu_6', cat: 'Trẻ con', label: 'Tiểu ngự linh nữ tinh nghịch' },
  { id: 'v10_tre_tu_nu_7', cat: 'Trẻ con', label: 'Tiểu thư tu tiên gia tộc' },
  { id: 'v10_tre_tu_nu_8', cat: 'Trẻ con', label: 'Tiểu hái dược nữ' },
  { id: 'v10_tre_tu_nu_9', cat: 'Trẻ con', label: 'Tiểu băng tu đệ tử' },
  { id: 'v10_tre_tu_nam_1', cat: 'Trẻ con', label: 'Tiểu đạo đồng nam áo thanh' },
  { id: 'v10_tre_tu_nam_2', cat: 'Trẻ con', label: 'Tiểu dược đồng đeo túi thuốc' },
  { id: 'v10_tre_tu_nam_3', cat: 'Trẻ con', label: 'Thiếu niên kiếm đồng' },
  { id: 'v10_tre_tu_nam_4', cat: 'Trẻ con', label: 'Tiểu đệ tử ngoại môn áo lục' },
  { id: 'v10_tre_tu_nam_5', cat: 'Trẻ con', label: 'Tiểu trận đồng áo lam' },
  { id: 'v10_tre_tu_nam_6', cat: 'Trẻ con', label: 'Tiểu công tử tu tiên' },
  { id: 'v10_tre_tu_nam_7', cat: 'Trẻ con', label: 'Tiểu hòa thượng' },
  { id: 'v10_tre_tu_nam_8', cat: 'Trẻ con', label: 'Thiếu niên thể tu' },
  { id: 'v10_tre_tu_nam_9', cat: 'Trẻ con', label: 'Thiếu niên tán tu áo choàng' },
  { id: 'v10_pham_nu_tre_1', cat: 'Phàm nhân', label: 'Phụ nữ thôn quê áo chàm' },
  { id: 'v10_pham_nu_tre_2', cat: 'Phàm nhân', label: 'Cô gái quán trà' },
  { id: 'v10_pham_nu_tre_3', cat: 'Phàm nhân', label: 'Cô thợ thêu áo xanh' },
  { id: 'v10_pham_nu_tre_4', cat: 'Phàm nhân', label: 'Nha hoàn áo xám lam' },
  { id: 'v10_pham_nu_tre_5', cat: 'Phàm nhân', label: 'Phụ nữ làng chài khăn hoa' },
  { id: 'v10_pham_nu_tre_6', cat: 'Phàm nhân', label: 'Cô bán hàng chợ phiên' },
  { id: 'v10_pham_nu_tre_7', cat: 'Phàm nhân', label: 'Con gái thương gia giản dị' },
  { id: 'v10_pham_nu_tre_8', cat: 'Phàm nhân', label: 'Nữ đầu bếp quán trọ' },
  { id: 'v10_pham_nu_tre_9', cat: 'Phàm nhân', label: 'Cô gái hái thuốc sơn cước' },
  { id: 'v10_pham_nam_tre_1', cat: 'Phàm nhân', label: 'Nông dân áo vải nâu' },
  { id: 'v10_pham_nam_tre_2', cat: 'Phàm nhân', label: 'Ngư phu buộc khăn trán' },
  { id: 'v10_pham_nam_tre_3', cat: 'Phàm nhân', label: 'Tiều phu tráng kiện' },
  { id: 'v10_pham_nam_tre_4', cat: 'Phàm nhân', label: 'Thư sinh áo vải xanh' },
  { id: 'v10_pham_nam_tre_5', cat: 'Phàm nhân', label: 'Tiểu nhị vắt khăn vai' },
  { id: 'v10_pham_nam_tre_6', cat: 'Phàm nhân', label: 'Thợ mộc trẻ áo xám' },
  { id: 'v10_pham_nam_tre_7', cat: 'Phàm nhân', label: 'Bộ khoái trẻ nha môn' },
  { id: 'v10_pham_nam_tre_8', cat: 'Phàm nhân', label: 'Tiêu sư phong sương' },
  { id: 'v10_pham_nam_tre_9', cat: 'Phàm nhân', label: 'Anh bán hàng rong' },
  { id: 'v10_pham_nu_trung_1', cat: 'Phàm nhân', label: 'Phụ nữ thôn quê hiền hậu' },
  { id: 'v10_pham_nu_trung_2', cat: 'Phàm nhân', label: 'Bà chủ quán trọ mộc mạc' },
  { id: 'v10_pham_nu_trung_3', cat: 'Phàm nhân', label: 'Bà bán vải áo lam' },
  { id: 'v10_pham_nu_trung_4', cat: 'Phàm nhân', label: 'Y bà dân gian' },
  { id: 'v10_pham_nu_trung_5', cat: 'Phàm nhân', label: 'Nữ ngư dân trung niên' },
  { id: 'v10_pham_nu_trung_6', cat: 'Phàm nhân', label: 'Bà bán bánh vui tính' },
  { id: 'v10_pham_nu_trung_7', cat: 'Phàm nhân', label: 'Bà chủ tiệm thuốc nhỏ' },
  { id: 'v10_pham_nu_trung_8', cat: 'Phàm nhân', label: 'Bà mai cài hoa đỏ' },
  { id: 'v10_pham_nu_trung_9', cat: 'Phàm nhân', label: 'Vợ nông dân áo nâu' },
  { id: 'v10_pham_nam_trung_1', cat: 'Phàm nhân', label: 'Ông chủ quán rượu' },
  { id: 'v10_pham_nam_trung_2', cat: 'Phàm nhân', label: 'Thợ rèn làng quê' },
  { id: 'v10_pham_nam_trung_3', cat: 'Phàm nhân', label: 'Nông dân trung niên nón lá' },
  { id: 'v10_pham_nam_trung_4', cat: 'Phàm nhân', label: 'Lý trưởng thôn trấn' },
  { id: 'v10_pham_nam_trung_5', cat: 'Phàm nhân', label: 'Chủ tiệm cầm đồ' },
  { id: 'v10_pham_nam_trung_6', cat: 'Phàm nhân', label: 'Thợ săn áo da thú' },
  { id: 'v10_pham_nam_trung_7', cat: 'Phàm nhân', label: 'Thầy đồ trường làng' },
  { id: 'v10_pham_nam_trung_8', cat: 'Phàm nhân', label: 'Bộ đầu nha môn' },
  { id: 'v10_pham_nam_trung_9', cat: 'Phàm nhân', label: 'Người lái đò trung niên' },
  { id: 'v10_pham_nu_lao_1', cat: 'Phàm nhân', label: 'Bà lão thôn quê tóc bạc' },
  { id: 'v10_pham_nu_lao_2', cat: 'Phàm nhân', label: 'Bà lão bán rau khăn đen' },
  { id: 'v10_pham_nu_lao_3', cat: 'Phàm nhân', label: 'Bà lão dệt vải áo bông' },
  { id: 'v10_pham_nu_lao_4', cat: 'Phàm nhân', label: 'Bà lão sơn cước áo gai' },
  { id: 'v10_pham_nu_lao_5', cat: 'Phàm nhân', label: 'Bà lão quán trà áo tím nhạt' },
  { id: 'v10_pham_nu_lao_6', cat: 'Phàm nhân', label: 'Bà lão cười hiền má hồng' },
  { id: 'v10_pham_nu_lao_7', cat: 'Phàm nhân', label: 'Bà lão thầy lang dân gian' },
  { id: 'v10_pham_nu_lao_8', cat: 'Phàm nhân', label: 'Bà lão ăn mày áo vá' },
  { id: 'v10_pham_nu_lao_9', cat: 'Phàm nhân', label: 'Lão bà gia đình thường dân' },
  { id: 'v10_pham_nam_lao_1', cat: 'Phàm nhân', label: 'Ông lão nông dân râu bạc' },
  { id: 'v10_pham_nam_lao_2', cat: 'Phàm nhân', label: 'Lão ngư ông đội nón' },
  { id: 'v10_pham_nam_lao_3', cat: 'Phàm nhân', label: 'Lão tiều phu râu xám' },
  { id: 'v10_pham_nam_lao_4', cat: 'Phàm nhân', label: 'Lão thầy đồ áo xanh' },
  { id: 'v10_pham_nam_lao_5', cat: 'Phàm nhân', label: 'Ông lão ăn mày vui vẻ' },
  { id: 'v10_pham_nam_lao_6', cat: 'Phàm nhân', label: 'Lão chưởng quỹ tiệm trà' },
  { id: 'v10_pham_nam_lao_7', cat: 'Phàm nhân', label: 'Lão thợ mộc áo xám' },
  { id: 'v10_pham_nam_lao_8', cat: 'Phàm nhân', label: 'Lão thợ rèn râu trắng' },
  { id: 'v10_pham_nam_lao_9', cat: 'Phàm nhân', label: 'Lão thầy bói dân gian' },
  { id: 'v10_tantu_nu_1', cat: 'Nữ trẻ', label: 'Nữ đệ tử ngoại môn áo thanh' },
  { id: 'v10_tantu_nu_2', cat: 'Nữ trẻ', label: 'Nữ tán tu áo choàng bụi' },
  { id: 'v10_tantu_nu_3', cat: 'Nữ trẻ', label: 'Nữ kiếm tu tập sự' },
  { id: 'v10_tantu_nu_4', cat: 'Nữ trẻ', label: 'Nữ đệ tử Dược Đường' },
  { id: 'v10_tantu_nu_5', cat: 'Nữ trẻ', label: 'Nữ phù tu cấp thấp' },
  { id: 'v10_tantu_nu_6', cat: 'Nữ trẻ', label: 'Nữ thể tu tập sự' },
  { id: 'v10_tantu_nu_7', cat: 'Nữ trẻ', label: 'Nữ tán tu đội nón lá' },
  { id: 'v10_tantu_nu_8', cat: 'Nữ trẻ', label: 'Nữ thủy tu ngoại môn' },
  { id: 'v10_tantu_nu_9', cat: 'Nữ trẻ', label: 'Nữ hỏa tu ngoại môn' },
  { id: 'v10_tantu_nam_1', cat: 'Nam trẻ', label: 'Nam đệ tử ngoại môn áo thanh' },
  { id: 'v10_tantu_nam_2', cat: 'Nam trẻ', label: 'Nam tán tu phong trần' },
  { id: 'v10_tantu_nam_3', cat: 'Nam trẻ', label: 'Nam kiếm tu tập sự' },
  { id: 'v10_tantu_nam_4', cat: 'Nam trẻ', label: 'Nam đệ tử Đan Đường' },
  { id: 'v10_tantu_nam_5', cat: 'Nam trẻ', label: 'Nam phù tu cấp thấp' },
  { id: 'v10_tantu_nam_6', cat: 'Nam trẻ', label: 'Nam thể tu tập sự' },
  { id: 'v10_tantu_nam_7', cat: 'Nam trẻ', label: 'Nam tán tu nón lá' },
  { id: 'v10_tantu_nam_8', cat: 'Nam trẻ', label: 'Nam hỏa tu ngoại môn' },
  { id: 'v10_tantu_nam_9', cat: 'Nam trẻ', label: 'Nam đạo sĩ tập sự' },
  { id: 'v10_he_nu_1', cat: 'Nữ trẻ', label: 'Nữ băng tu trâm băng' },
  { id: 'v10_he_nu_2', cat: 'Nữ trẻ', label: 'Nữ lôi tu áo tím' },
  { id: 'v10_he_nu_3', cat: 'Nữ trẻ', label: 'Nữ hỏa tu áo đỏ lửa' },
  { id: 'v10_he_nu_4', cat: 'Nữ trẻ', label: 'Nữ trận sư cầm la bàn' },
  { id: 'v10_he_nu_5', cat: 'Nữ trẻ', label: 'Nữ cầm tu áo tím trắng' },
  { id: 'v10_he_nu_6', cat: 'Nữ trẻ', label: 'Nữ độc tu trâm ngài bạc' },
  { id: 'v10_he_nu_7', cat: 'Nữ trẻ', label: 'Nữ ngự thú áo lông' },
  { id: 'v10_he_nu_8', cat: 'Nữ trẻ', label: 'Nữ thích khách bịt mặt' },
  { id: 'v10_he_nu_9', cat: 'Nữ trẻ', label: 'Nữ đạo cô thanh tịnh' },
  { id: 'v10_he_nam_1', cat: 'Nam trẻ', label: 'Nam băng tu áo lam bạc' },
  { id: 'v10_he_nam_2', cat: 'Nam trẻ', label: 'Nam lôi tu áo tím đậm' },
  { id: 'v10_he_nam_3', cat: 'Nam trẻ', label: 'Nam hỏa tu áo đỏ vàng' },
  { id: 'v10_he_nam_4', cat: 'Nam trẻ', label: 'Nam trận sư áo thanh' },
  { id: 'v10_he_nam_5', cat: 'Nam trẻ', label: 'Nam âm luật thổi sáo' },
  { id: 'v10_he_nam_6', cat: 'Nam trẻ', label: 'Nam độc tu áo lục đen' },
  { id: 'v10_he_nam_7', cat: 'Nam trẻ', label: 'Nam quỷ tu sắc mặt tái' },
  { id: 'v10_he_nam_8', cat: 'Nam trẻ', label: 'Nam ngự linh mang linh thú' },
  { id: 'v10_he_nam_9', cat: 'Nam trẻ', label: 'Nam thích khách áo xám đen' },
  { id: 'v10_ct_nu_tre_1', cat: 'Cao thủ & Đại năng', label: 'Kiếm Tiên nữ áo trắng vàng' },
  { id: 'v10_ct_nu_tre_2', cat: 'Cao thủ & Đại năng', label: 'Băng Đế tiên tử' },
  { id: 'v10_ct_nu_tre_3', cat: 'Cao thủ & Đại năng', label: 'Lôi Tiên tử áo tím bạc' },
  { id: 'v10_ct_nu_tre_4', cat: 'Cao thủ & Đại năng', label: 'Hỏa Phượng thánh nữ' },
  { id: 'v10_ct_nu_tre_5', cat: 'Cao thủ & Đại năng', label: 'Đan Hoàng nữ tôn' },
  { id: 'v10_ct_nu_tre_6', cat: 'Cao thủ & Đại năng', label: 'Tinh Trận tiên nữ' },
  { id: 'v10_ct_nu_tre_7', cat: 'Cao thủ & Đại năng', label: 'Thiên Cầm tiên tử' },
  { id: 'v10_ct_nu_tre_8', cat: 'Cao thủ & Đại năng', label: 'Ngự Linh thánh nữ' },
  { id: 'v10_ct_nu_tre_9', cat: 'Cao thủ & Đại năng', label: 'Thanh Liên đạo tôn nữ' },
  { id: 'v10_ct_nam_tre_1', cat: 'Cao thủ & Đại năng', label: 'Kiếm Tôn áo trắng xanh' },
  { id: 'v10_ct_nam_tre_2', cat: 'Cao thủ & Đại năng', label: 'Lôi Quân áo tím vàng' },
  { id: 'v10_ct_nam_tre_3', cat: 'Cao thủ & Đại năng', label: 'Hỏa Đế áo đỏ vàng' },
  { id: 'v10_ct_nam_tre_4', cat: 'Cao thủ & Đại năng', label: 'Băng Tôn tóc bạc' },
  { id: 'v10_ct_nam_tre_5', cat: 'Cao thủ & Đại năng', label: 'Pháp Tôn đạo bào vàng xanh' },
  { id: 'v10_ct_nam_tre_6', cat: 'Cao thủ & Đại năng', label: 'Đan Hoàng công tử' },
  { id: 'v10_ct_nam_tre_7', cat: 'Cao thủ & Đại năng', label: 'Tinh Trận đế quân' },
  { id: 'v10_ct_nam_tre_8', cat: 'Cao thủ & Đại năng', label: 'Ma Quân áo đen đỏ' },
  { id: 'v10_ct_nam_tre_9', cat: 'Cao thủ & Đại năng', label: 'Kim Thân võ tôn' },
  { id: 'v10_ct_nu_trung_1', cat: 'Cao thủ & Đại năng', label: 'Chính đạo nữ tông chủ' },
  { id: 'v10_ct_nu_trung_2', cat: 'Cao thủ & Đại năng', label: 'Kiếm Đường nữ chủ' },
  { id: 'v10_ct_nu_trung_3', cat: 'Cao thủ & Đại năng', label: 'Băng Cung nữ chủ' },
  { id: 'v10_ct_nu_trung_4', cat: 'Cao thủ & Đại năng', label: 'Đan Các nữ trưởng lão' },
  { id: 'v10_ct_nu_trung_5', cat: 'Cao thủ & Đại năng', label: 'Ma Cung nữ chủ' },
  { id: 'v10_ct_nu_trung_6', cat: 'Cao thủ & Đại năng', label: 'Hợp Hoan thái thượng nữ' },
  { id: 'v10_ct_nu_trung_7', cat: 'Cao thủ & Đại năng', label: 'Độc Cốc nữ cốc chủ' },
  { id: 'v10_ct_nu_trung_8', cat: 'Cao thủ & Đại năng', label: 'Trận Tông nữ trưởng lão' },
  { id: 'v10_ct_nu_trung_9', cat: 'Cao thủ & Đại năng', label: 'Tiên Thành nữ thành chủ' },
  { id: 'v10_ct_nam_trung_1', cat: 'Cao thủ & Đại năng', label: 'Chính phái chưởng môn' },
  { id: 'v10_ct_nam_trung_2', cat: 'Cao thủ & Đại năng', label: 'Kiếm Thánh trung niên' },
  { id: 'v10_ct_nam_trung_3', cat: 'Cao thủ & Đại năng', label: 'Hỏa Đường đường chủ' },
  { id: 'v10_ct_nam_trung_4', cat: 'Cao thủ & Đại năng', label: 'Lôi Tông tông chủ' },
  { id: 'v10_ct_nam_trung_5', cat: 'Cao thủ & Đại năng', label: 'Ma Tông bá chủ' },
  { id: 'v10_ct_nam_trung_6', cat: 'Cao thủ & Đại năng', label: 'Quỷ Vương trưởng lão' },
  { id: 'v10_ct_nam_trung_7', cat: 'Cao thủ & Đại năng', label: 'Đan Tông tông chủ' },
  { id: 'v10_ct_nam_trung_8', cat: 'Cao thủ & Đại năng', label: 'Kim Thân thể tôn' },
  { id: 'v10_ct_nam_trung_9', cat: 'Cao thủ & Đại năng', label: 'Phật Tông cao tăng' },
  { id: 'v10_laoto_nam_1', cat: 'Lão giả & Lão bà', label: 'Kiếm Tổ tóc bạc' },
  { id: 'v10_laoto_nam_2', cat: 'Lão giả & Lão bà', label: 'Đạo Tổ tiên phong' },
  { id: 'v10_laoto_nam_3', cat: 'Lão giả & Lão bà', label: 'Đan Tổ cổ quái' },
  { id: 'v10_laoto_nam_4', cat: 'Lão giả & Lão bà', label: 'Trận Tổ tinh bào' },
  { id: 'v10_laoto_nam_5', cat: 'Lão giả & Lão bà', label: 'Ma Tổ mắt đỏ' },
  { id: 'v10_laoto_nam_6', cat: 'Lão giả & Lão bà', label: 'Quỷ Tổ âm u' },
  { id: 'v10_laoto_nam_7', cat: 'Lão giả & Lão bà', label: 'Lôi Tổ mày trắng' },
  { id: 'v10_laoto_nam_8', cat: 'Lão giả & Lão bà', label: 'Hỏa Tổ râu bạc' },
  { id: 'v10_laoto_nam_9', cat: 'Lão giả & Lão bà', label: 'Thể Tổ cơ bắp' },
  { id: 'v10_laoto_nu_1', cat: 'Lão giả & Lão bà', label: 'Tiên Bà hiền từ' },
  { id: 'v10_laoto_nu_2', cat: 'Lão giả & Lão bà', label: 'Kiếm Bà sắc bén' },
  { id: 'v10_laoto_nu_3', cat: 'Lão giả & Lão bà', label: 'Đan Bà trưởng lão' },
  { id: 'v10_laoto_nu_4', cat: 'Lão giả & Lão bà', label: 'Băng Cung lão tổ' },
  { id: 'v10_laoto_nu_5', cat: 'Lão giả & Lão bà', label: 'Ma Bà uy nghiêm' },
  { id: 'v10_laoto_nu_6', cat: 'Lão giả & Lão bà', label: 'Độc Bà trâm rắn' },
  { id: 'v10_laoto_nu_7', cat: 'Lão giả & Lão bà', label: 'Hợp Hoan lão tổ' },
  { id: 'v10_laoto_nu_8', cat: 'Lão giả & Lão bà', label: 'Trận Bà tinh bào' },
  { id: 'v10_laoto_nu_9', cat: 'Lão giả & Lão bà', label: 'Lão thái quân tu tiên' },
  { id: 'v10_tang_ni_1', cat: 'Tăng & Ni', label: 'Tiểu tăng trẻ' },
  { id: 'v10_tang_ni_2', cat: 'Tăng & Ni', label: 'Võ tăng tràng hạt' },
  { id: 'v10_tang_ni_3', cat: 'Tăng & Ni', label: 'Cao tăng cà sa vàng' },
  { id: 'v10_tang_ni_4', cat: 'Tăng & Ni', label: 'Khổ hạnh tăng' },
  { id: 'v10_tang_ni_5', cat: 'Tăng & Ni', label: 'Mật Tông tăng nhân' },
  { id: 'v10_tang_ni_6', cat: 'Tăng & Ni', label: 'Ni cô trẻ áo xám' },
  { id: 'v10_tang_ni_7', cat: 'Tăng & Ni', label: 'Ni cô trung niên' },
  { id: 'v10_tang_ni_8', cat: 'Tăng & Ni', label: 'Lão sư thái' },
  { id: 'v10_tang_ni_9', cat: 'Tăng & Ni', label: 'Phương trượng đắc đạo' },
  { id: 'v10_yt_nu_a_1', cat: 'Yêu tộc', label: 'Cửu Vĩ Bạch Hồ nữ' },
  { id: 'v10_yt_nu_a_2', cat: 'Yêu tộc', label: 'Thanh Hồ yêu nữ' },
  { id: 'v10_yt_nu_a_3', cat: 'Yêu tộc', label: 'Hỏa Hồ quý nữ' },
  { id: 'v10_yt_nu_a_4', cat: 'Yêu tộc', label: 'Linh Miêu thiếu nữ' },
  { id: 'v10_yt_nu_a_5', cat: 'Yêu tộc', label: 'Tuyết Báo nữ chiến sĩ' },
  { id: 'v10_yt_nu_a_6', cat: 'Yêu tộc', label: 'Ngọc Thỏ yêu nữ' },
  { id: 'v10_yt_nu_a_7', cat: 'Yêu tộc', label: 'Linh Lộc tiên nữ' },
  { id: 'v10_yt_nu_a_8', cat: 'Yêu tộc', label: 'Bạch Hổ nữ tướng' },
  { id: 'v10_yt_nu_a_9', cat: 'Yêu tộc', label: 'Ngân Lang nữ chiến sĩ' },
  { id: 'v10_yt_nu_b_1', cat: 'Yêu tộc', label: 'Thanh Xà yêu nữ' },
  { id: 'v10_yt_nu_b_2', cat: 'Yêu tộc', label: 'Bạch Xà tiên tử' },
  { id: 'v10_yt_nu_b_3', cat: 'Yêu tộc', label: 'Giao Nhân hải tộc nữ' },
  { id: 'v10_yt_nu_b_4', cat: 'Yêu tộc', label: 'Long Tộc công chúa' },
  { id: 'v10_yt_nu_b_5', cat: 'Yêu tộc', label: 'Khổng Tước yêu nữ' },
  { id: 'v10_yt_nu_b_6', cat: 'Yêu tộc', label: 'Bạch Hạc tiên nữ' },
  { id: 'v10_yt_nu_b_7', cat: 'Yêu tộc', label: 'Phượng Hoàng yêu hậu' },
  { id: 'v10_yt_nu_b_8', cat: 'Yêu tộc', label: 'Linh Điệp thiếu nữ' },
  { id: 'v10_yt_nu_b_9', cat: 'Yêu tộc', label: 'Chu Tước nữ tướng' },
  { id: 'v10_yt_nam_a_1', cat: 'Yêu tộc', label: 'Ngân Lang thanh niên' },
  { id: 'v10_yt_nam_a_2', cat: 'Yêu tộc', label: 'Hắc Lang thủ lĩnh' },
  { id: 'v10_yt_nam_a_3', cat: 'Yêu tộc', label: 'Bạch Hổ nam tướng' },
  { id: 'v10_yt_nam_a_4', cat: 'Yêu tộc', label: 'Hắc Hùng yêu tướng' },
  { id: 'v10_yt_nam_a_5', cat: 'Yêu tộc', label: 'Thông Tý Viên hầu' },
  { id: 'v10_yt_nam_a_6', cat: 'Yêu tộc', label: 'Ngưu Ma chiến sĩ' },
  { id: 'v10_yt_nam_a_7', cat: 'Yêu tộc', label: 'Hắc Báo thích khách' },
  { id: 'v10_yt_nam_a_8', cat: 'Yêu tộc', label: 'Kim Sư Yêu Vương' },
  { id: 'v10_yt_nam_a_9', cat: 'Yêu tộc', label: 'Xích Hồ công tử' },
  { id: 'v10_yt_nam_b_1', cat: 'Yêu tộc', label: 'Thanh Long công tử' },
  { id: 'v10_yt_nam_b_2', cat: 'Yêu tộc', label: 'Giao Vương hải tộc' },
  { id: 'v10_yt_nam_b_3', cat: 'Yêu tộc', label: 'Xích Xà yêu nam' },
  { id: 'v10_yt_nam_b_4', cat: 'Yêu tộc', label: 'Thanh Xà công tử' },
  { id: 'v10_yt_nam_b_5', cat: 'Yêu tộc', label: 'Kim Bằng chiến tướng' },
  { id: 'v10_yt_nam_b_6', cat: 'Yêu tộc', label: 'Bạch Hạc công tử' },
  { id: 'v10_yt_nam_b_7', cat: 'Yêu tộc', label: 'Hắc Ưng yêu tướng' },
  { id: 'v10_yt_nam_b_8', cat: 'Yêu tộc', label: 'Thiên Hồ công tử' },
  { id: 'v10_yt_nam_b_9', cat: 'Yêu tộc', label: 'Kim Ô hỏa tướng' },
  { id: 'v10_yt_tl_1', cat: 'Yêu tộc', label: 'Tiểu Bạch Hồ nữ' },
  { id: 'v10_yt_tl_2', cat: 'Yêu tộc', label: 'Tiểu Miêu yêu nữ' },
  { id: 'v10_yt_tl_3', cat: 'Yêu tộc', label: 'Tiểu Linh Lộc nữ' },
  { id: 'v10_yt_tl_4', cat: 'Yêu tộc', label: 'Tiểu Lang yêu nam' },
  { id: 'v10_yt_tl_5', cat: 'Yêu tộc', label: 'Tiểu Hổ yêu nam' },
  { id: 'v10_yt_tl_6', cat: 'Yêu tộc', label: 'Tiểu Long đồng tử' },
  { id: 'v10_yt_tl_7', cat: 'Yêu tộc', label: 'Quy Tộc lão tổ' },
  { id: 'v10_yt_tl_8', cat: 'Yêu tộc', label: 'Bạch Hồ lão tổ' },
  { id: 'v10_yt_tl_9', cat: 'Yêu tộc', label: 'Long Vương lão tổ' },
  { id: 'v10_ma_quy_1', cat: 'Hợp Hoan & Ma nữ', label: 'Huyết Ma công tử' },
  { id: 'v10_ma_quy_2', cat: 'Nam trung niên', label: 'Bạch Cốt ma tu' },
  { id: 'v10_ma_quy_3', cat: 'Hợp Hoan & Ma nữ', label: 'U Minh quỷ nữ' },
  { id: 'v10_ma_quy_4', cat: 'Nam trung niên', label: 'Thi Quỷ đạo nhân' },
  { id: 'v10_ma_quy_5', cat: 'Hợp Hoan & Ma nữ', label: 'Độc Chu ma nữ' },
  { id: 'v10_ma_quy_6', cat: 'Nam trẻ', label: 'Ma Tông thiếu chủ' },
  { id: 'v10_ma_quy_7', cat: 'Hợp Hoan & Ma nữ', label: 'Huyết Sát nữ tu' },
  { id: 'v10_ma_quy_8', cat: 'Nam trung niên', label: 'Quỷ Miện trưởng lão' },
  { id: 'v10_ma_quy_9', cat: 'Hợp Hoan & Ma nữ', label: 'Hắc Bào ma nữ trưởng lão' },
  { id: 'v10_hh_dl_1', cat: 'Hợp Hoan & Ma nữ', label: 'Đạo lữ hoa đào' },
  { id: 'v10_hh_dl_2', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan liên hoa ấn' },
  { id: 'v10_hh_dl_3', cat: 'Nữ trẻ', label: 'Thanh y đạo lữ' },
  { id: 'v10_hh_dl_4', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan vũ cơ san hô' },
  { id: 'v10_hh_dl_5', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan tử y trưởng lão' },
  { id: 'v10_hh_dl_6', cat: 'Nữ trẻ', label: 'Tử lụa đạo lữ' },
  { id: 'v10_hh_dl_7', cat: 'Nam trẻ', label: 'Hợp Hoan công tử áo hồng' },
  { id: 'v10_hh_dl_8', cat: 'Nam trẻ', label: 'Thanh y đạo lữ nam' },
  { id: 'v10_hh_dl_9', cat: 'Nam trẻ', label: 'Hợp Hoan công tử áo tím' },
  // 13. Bộ mở rộng v12.0.0 — 36 Mỹ nhân Yêu tộc, Hợp Hoan & Đạo lữ quyến rũ cổ phong
  { id: 'v10_yt_sexy_a_1', cat: 'Yêu tộc', label: 'Cửu Vĩ Hồ yêu hậu cung trang' },
  { id: 'v10_yt_sexy_a_2', cat: 'Yêu tộc', label: 'Hỏa Hồ mị nữ trễ vai' },
  { id: 'v10_yt_sexy_a_3', cat: 'Yêu tộc', label: 'Tuyết Báo nữ tướng cổ lông' },
  { id: 'v10_yt_sexy_a_4', cat: 'Yêu tộc', label: 'Linh Miêu mị nữ lục y' },
  { id: 'v10_yt_sexy_a_5', cat: 'Yêu tộc', label: 'Ngân Lang nữ vương tử y' },
  { id: 'v10_yt_sexy_a_6', cat: 'Yêu tộc', label: 'Ngọc Thỏ tiên tử lụa hồng' },
  { id: 'v10_yt_sexy_a_7', cat: 'Yêu tộc', label: 'Bạch Hổ yêu hậu kim bào' },
  { id: 'v10_yt_sexy_a_8', cat: 'Yêu tộc', label: 'Linh Lộc mỹ nhân trễ vai' },
  { id: 'v10_yt_sexy_a_9', cat: 'Yêu tộc', label: 'Hồ Ly Tây Vực trâm vàng' },
  { id: 'v10_yt_sexy_b_1', cat: 'Yêu tộc', label: 'Thanh Xà mị nữ ngọc lục' },
  { id: 'v10_yt_sexy_b_2', cat: 'Yêu tộc', label: 'Bạch Xà tiên tử trễ vai' },
  { id: 'v10_yt_sexy_b_3', cat: 'Yêu tộc', label: 'Giao Nhân hải hậu trân châu' },
  { id: 'v10_yt_sexy_b_4', cat: 'Yêu tộc', label: 'Long Nữ công chúa lam kim' },
  { id: 'v10_yt_sexy_b_5', cat: 'Yêu tộc', label: 'Khổng Tước yêu cơ lục kim' },
  { id: 'v10_yt_sexy_b_6', cat: 'Yêu tộc', label: 'Phượng Hoàng nữ đế hồng bào' },
  { id: 'v10_yt_sexy_b_7', cat: 'Yêu tộc', label: 'Chu Tước mỹ nhân đỏ rực' },
  { id: 'v10_yt_sexy_b_8', cat: 'Yêu tộc', label: 'Linh Điệp tiên tử tử hồng' },
  { id: 'v10_yt_sexy_b_9', cat: 'Yêu tộc', label: 'Bạch Hạc tiên tử cung trang' },
  { id: 'v10_hh_sexy_1', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan thánh nữ đỏ vàng' },
  { id: 'v10_hh_sexy_2', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan tử lụa trâm bạc' },
  { id: 'v10_hh_sexy_3', cat: 'Hợp Hoan & Ma nữ', label: 'Huyết Ma nữ tôn hắc hồng' },
  { id: 'v10_hh_sexy_4', cat: 'Hợp Hoan & Ma nữ', label: 'Độc Phi phỉ thúy' },
  { id: 'v10_hh_sexy_5', cat: 'Hợp Hoan & Ma nữ', label: 'Mỹ nhân Tây Vực hồng y' },
  { id: 'v10_hh_sexy_6', cat: 'Hợp Hoan & Ma nữ', label: 'Đào Hoa thánh nữ sa hồng' },
  { id: 'v10_hh_sexy_7', cat: 'Hợp Hoan & Ma nữ', label: 'Hợp Hoan trưởng lão phượng quan' },
  { id: 'v10_hh_sexy_8', cat: 'Hợp Hoan & Ma nữ', label: 'U Minh quỷ mị tử y' },
  { id: 'v10_hh_sexy_9', cat: 'Hợp Hoan & Ma nữ', label: 'Vũ cơ san hô kim tuyến' },
  { id: 'v10_dl_sexy_1', cat: 'Nữ trẻ', label: 'Đạo lữ cung trang đào hồng' },
  { id: 'v10_dl_sexy_2', cat: 'Cao thủ & Đại năng', label: 'Băng Cung tiên tử cổ lông' },
  { id: 'v10_dl_sexy_3', cat: 'Cao thủ & Đại năng', label: 'Kiếm Tiên mỹ nhân bạch lam' },
  { id: 'v10_dl_sexy_4', cat: 'Nữ trung niên', label: 'Đan Các quý phụ lục kim' },
  { id: 'v10_dl_sexy_5', cat: 'Nữ trẻ', label: 'Thiên Cầm mỹ nhân tử y' },
  { id: 'v10_dl_sexy_6', cat: 'Nữ trung niên', label: 'Tiên Thành nữ chủ phượng bào' },
  { id: 'v10_dl_sexy_7', cat: 'Nữ trung niên', label: 'Phú thương phu nhân kim y' },
  { id: 'v10_dl_sexy_8', cat: 'Cao thủ & Đại năng', label: 'Nguyệt Bạch tiên tử' },
  { id: 'v10_dl_sexy_9', cat: 'Nữ trung niên', label: 'Thanh Y nữ tông chủ' },
];

// === PHÂN NHÓM POOL CHUẨN THEO GIỚI TÍNH, ĐỘ TUỔI, TU VI, HỆ TU, PHÀM NHÂN & CHỦNG TỘC ===

const NU_TRUNG_ALL = [
  'v10_dl_sexy_4', 'v10_dl_sexy_6', 'v10_dl_sexy_7', 'v10_dl_sexy_9', 'v10_ct_nu_trung_1', 'v10_ct_nu_trung_2', 'v10_ct_nu_trung_3', 'v10_ct_nu_trung_5', 'v10_ct_nu_trung_6', 'v10_ct_nu_trung_7', 'v10_ct_nu_trung_8', 'v10_ct_nu_trung_9',
  'ct_bang_hoang_nu', 'v8_thuong_nu_trung', 'v8_quy_phu_nu', 'df_hh_3', 'df_hh_4', 'df_hh_7', 'df_hh_8', 'df_lao_4', 'df_lao_8',
  'nt2_1', 'nt2_2', 'nt2_3', 'nt2_4', 'nt2_5', 'nt2_6', 'nt2_7', 'nt2_8', 'nt2_9',
  'nu_trung_1', 'nu_trung_2', 'nu_trung_g1', 'nu_trung_g2', 'nu_trung_g3',
  'nu_trung_g4', 'nu_trung_g6', 'nu_trung_g7', 'nu_trung_g8', 'nu_trung_g9',
];

const HH_NU_YOUNG = [
  'v10_hh_sexy_1', 'v10_hh_sexy_2', 'v10_hh_sexy_4', 'v10_hh_sexy_5', 'v10_hh_sexy_6', 'v10_hh_sexy_8', 'v10_hh_sexy_9', 'v10_hh_dl_1', 'v10_hh_dl_2', 'v10_hh_dl_4', 'v10_hh_dl_6',
  'v8_hh_tayvuc_nu', 'ct_doc_phi_nu', 'df_hh_1', 'df_hh_2', 'df_hh_5', 'df_hh_6', 'df_hh_9', 'df_nu_5',
  'hh2_nu_1', 'hh2_nu_2', 'hh2_nu_3', 'hh2_nu_4', 'hh2_nu_5', 'hh2_nu_6', 'hh2_nu_7', 'hh2_nu_8', 'hh2_nu_9',
  'hop_hoan_nu_1', 'hh_nu_g1', 'hh_nu_g4', 'hh_nu_g5', 'hh_nu_g6', 'hh_nu_g9', 'hh_ma_g3',
];

const HH_NU_MATURE = [
  'v10_hh_sexy_7', 'v10_hh_sexy_3', 'v10_hh_sexy_4', 'v10_ct_nu_trung_6', 'v10_hh_dl_5',
  'v8_hh_truonglao_nu', 'ct_huyet_ma_nu', 'df_hh_1', 'df_hh_2', 'df_hh_4', 'df_hh_6', 'df_hh_8',
  'hh2_nu_1', 'hh2_nu_3', 'hh2_nu_7', 'hh2_nu_9', 'hop_hoan_nu_2', 'hh_nu_g2', 'hh_nu_g8', 'hh_quy_g7', 'nt2_3', 'nt2_1',
];

// Tu sĩ nữ cấp thấp (Luyện Khí / Trúc Cơ / Tán tu — giản dị, không trộn cao thủ đại năng)
const NU_TRE_LOW = [
  'v10_tantu_nu_1', 'v10_tantu_nu_2', 'v10_tantu_nu_3', 'v10_tantu_nu_4', 'v10_tantu_nu_5', 'v10_tantu_nu_6', 'v10_tantu_nu_7', 'v10_tantu_nu_8', 'v10_tantu_nu_9',
  'v10_he_nu_1', 'v10_he_nu_2', 'v10_he_nu_3', 'v10_he_nu_4', 'v10_he_nu_5', 'v10_he_nu_6', 'v10_he_nu_7', 'v10_he_nu_8', 'v10_he_nu_9',
  'v8_dao_co_ngan_nu', 'df_nu_2', 'df_nu_3', 'df_nu_4', 'df_nu_6',
  'nu_tre_1', 'nu_kiem_g1', 'nu_kiem_g2', 'nu2_8', 'nu_tre_2', 'nu_hoa_g1', 'nu2_1', 'nu2_2',
  'nu_tre_3', 'nu2_3', 'nu_bang_g1', 'nu_loi_g1', 'nu_dao_g1', 'dan_nu_1', 'nu_dan_g1',
  'nu2_6', 'nu2_9', 'nu_cam_g1', 'nu_tran_g1', 'ngu_thu_nu_1', 'ngulinh_nu_g4', 'amsat_nu_g8',
];

// Nữ cao thủ trú nhan (Kết Đan / Nguyên Anh / Hóa Thần / Luyện Hư+)
const NU_TRE_HIGH = [
  'v10_dl_sexy_1', 'v10_dl_sexy_2', 'v10_dl_sexy_3', 'v10_dl_sexy_5', 'v10_dl_sexy_8', 'v10_ct_nu_tre_1', 'v10_ct_nu_tre_2', 'v10_ct_nu_tre_3', 'v10_ct_nu_tre_4', 'v10_ct_nu_tre_5', 'v10_ct_nu_tre_6', 'v10_ct_nu_tre_7', 'v10_ct_nu_tre_8', 'v10_ct_nu_tre_9',
  'ct_kiem_tien_nu', 'ct_bang_hoang_nu', 'tien_nu_g9', 'v10_hh_dl_3', 'v10_hh_dl_6', 'dao_lu_nu_1', 'nu2_5', 'nu2_7', 'df_nu_2', 'df_nu_5',
];

const NU_TRE_ALL = [...NU_TRE_LOW, ...NU_TRE_HIGH];

// Tu sĩ nam cấp thấp (Luyện Khí / Trúc Cơ / Tán tu)
const NAM_TRE_LOW = [
  'v10_tantu_nam_1', 'v10_tantu_nam_2', 'v10_tantu_nam_3', 'v10_tantu_nam_4', 'v10_tantu_nam_5', 'v10_tantu_nam_6', 'v10_tantu_nam_7', 'v10_tantu_nam_8', 'v10_tantu_nam_9',
  'v10_he_nam_1', 'v10_he_nam_2', 'v10_he_nam_3', 'v10_he_nam_4', 'v10_he_nam_5', 'v10_he_nam_6', 'v10_he_nam_7', 'v10_he_nam_8', 'v10_he_nam_9',
  'df_nam_4', 'df_nam_5', 'df_nam_7', 'df_nam_9',
  'nam_tre_1', 'nam_kiem_g1', 'nm2_6', 'nm2_8', 'nam_tre_2', 'nam_phap_g1', 'nm2_4',
  'nm2_3', 'nam_tre_3', 'nam_the_g1', 'nm2_2', 'nam_hoa_g1', 'nam_dan_g1',
  'nam_ngulinh_g1', 'ngulinh_nam_g5', 'am_sat_nam_1', 'nam_amsat_g1',
];

// Nam cao thủ trú nhan (Kết Đan / Nguyên Anh / Hóa Thần / Luyện Hư+)
const NAM_TRE_HIGH = [
  'v10_ct_nam_tre_1', 'v10_ct_nam_tre_2', 'v10_ct_nam_tre_3', 'v10_ct_nam_tre_4', 'v10_ct_nam_tre_6', 'v10_ct_nam_tre_7', 'v10_ct_nam_tre_8', 'v10_ct_nam_tre_9',
  'ct_tran_de_nam', 'ct_cam_ma_nam', 'v10_hh_dl_7', 'v10_hh_dl_8', 'v10_hh_dl_9', 'nm2_1', 'nam_quy_g1', 'v10_ma_quy_1', 'v10_ma_quy_6',
];

const NAM_TRE_ALL = [...NAM_TRE_LOW, ...NAM_TRE_HIGH];

const NAM_TRUNG_LOW = [
  'df_nam_2', 'df_nam_3', 'df_nam_6', 'df_nam_8', 'df_lao_2', 'df_lao_7',
  'nam_trung_2', 'nam_trung_g2', 'nam_vo_g3', 'nm2_5', 'nm2_7', 'nm2_9',
  'nam_tho_g7', 'nam_dao_trung_g9', 'v8_kiem_mu_nam', 'v10_ma_quy_2', 'v10_ma_quy_4', 'v10_ma_quy_8',
];

const NAM_TRUNG_HIGH = [
  'v10_ct_nam_trung_1', 'v10_ct_nam_trung_2', 'v10_ct_nam_trung_3', 'v10_ct_nam_trung_4', 'v10_ct_nam_trung_5', 'v10_ct_nam_trung_6', 'v10_ct_nam_trung_7', 'v10_ct_nam_trung_8', 'v10_ct_nam_trung_9',
  'ct_the_tu_nam', 'ct_loi_de_nam', 'v8_tong_chu_nam', 'nam_trung_1', 'nam_trung_g1', 'nam_kiem_trung_g4', 'nam_quy_trung_g5', 'nam_quan_g6', 'nam_ma_trung_g8',
];

const NAM_TRUNG_ALL = [...NAM_TRUNG_HIGH, ...NAM_TRUNG_LOW];

const NU_LAO_HIGH = [
  'v10_laoto_nu_1', 'v10_laoto_nu_2', 'v10_laoto_nu_3', 'v10_laoto_nu_4', 'v10_laoto_nu_5', 'v10_laoto_nu_6', 'v10_laoto_nu_7', 'v10_laoto_nu_8', 'v10_laoto_nu_9',
  'v10_ct_nu_trung_4', 'nu_lao_1', 'nu_lao_g5', 'nu_lao_g6', 'nu_quy_lao_g8', 'df_lao_4', 'df_lao_8',
];

const NAM_LAO_HIGH = [
  'v10_laoto_nam_1', 'v10_laoto_nam_2', 'v10_laoto_nam_3', 'v10_laoto_nam_4', 'v10_laoto_nam_5', 'v10_laoto_nam_6', 'v10_laoto_nam_7', 'v10_laoto_nam_8', 'v10_laoto_nam_9',
  'v10_ct_nam_tre_5', 'ct_dan_ton_lao', 'nam_lao_1', 'nam_lao_2', 'nam_lao_g1', 'nam_lao_g2', 'nam_kiem_lao_g3', 'df_lao_6', 'df_lao_9',
];

const POOLS = {
  yeu_toc: {
    tre: {
      nu: ['v10_yt_tl_1', 'v10_yt_tl_2', 'v10_yt_tl_3'],
      nam: ['v10_yt_tl_4', 'v10_yt_tl_5', 'v10_yt_tl_6', 'yt_kim_o_tre'],
    },
    lao: {
      nu: ['yt_yeu_vuong_nu_1', 'yt_ho_nu_2', 'v10_yt_nu_b_7'],
      nam: ['v10_yt_tl_7', 'v10_yt_tl_8', 'v10_yt_tl_9', 'yt_quy_lao_1', 'yt_huyen_xa_lao', 'yt_thanh_khau_lao'],
    },
    nu_all: [
      'v10_yt_sexy_a_1', 'v10_yt_sexy_a_2', 'v10_yt_sexy_a_3', 'v10_yt_sexy_a_4', 'v10_yt_sexy_a_5', 'v10_yt_sexy_a_6', 'v10_yt_sexy_a_7', 'v10_yt_sexy_a_8', 'v10_yt_sexy_a_9', 'v10_yt_sexy_b_1', 'v10_yt_sexy_b_2', 'v10_yt_sexy_b_3', 'v10_yt_sexy_b_4', 'v10_yt_sexy_b_5', 'v10_yt_sexy_b_6', 'v10_yt_sexy_b_7', 'v10_yt_sexy_b_8', 'v10_yt_sexy_b_9',
      'yt_ho_nu_1', 'yt_ho_nu_2', 'yt_lang_nu_1', 'yt_xa_nu_1', 'yt_dieu_nu_1', 'yt_giao_nu_1', 'yt_mieu_nu_1', 'yt_loc_nu_1', 'yt_yeu_vuong_nu_1',
      'yt_bach_ho_nu', 'yt_cuu_vi_nu', 'yt_linh_loc_nu', 'yt_giao_long_nu',
      'v10_yt_nu_a_1', 'v10_yt_nu_a_2', 'v10_yt_nu_a_3', 'v10_yt_nu_a_4', 'v10_yt_nu_a_5', 'v10_yt_nu_a_6', 'v10_yt_nu_a_7', 'v10_yt_nu_a_8', 'v10_yt_nu_a_9',
      'v10_yt_nu_b_1', 'v10_yt_nu_b_2', 'v10_yt_nu_b_3', 'v10_yt_nu_b_4', 'v10_yt_nu_b_5', 'v10_yt_nu_b_6', 'v10_yt_nu_b_7', 'v10_yt_nu_b_8', 'v10_yt_nu_b_9',
    ],
    nam_all: [
      'yt_lang_nam_1', 'yt_lang_vuong_1', 'yt_ho_nam_1', 'yt_xa_nam_1', 'yt_giao_nam_1', 'yt_ho_tuong_1', 'yt_dieu_nam_1', 'yt_quy_lao_1', 'yt_yeu_vuong_nam_1',
      'yt_kim_bang_nam', 'yt_huyen_xa_lao', 'yt_hac_bao_nam', 'yt_thanh_khau_lao', 'yt_kim_o_tre',
      'v10_yt_nam_a_1', 'v10_yt_nam_a_2', 'v10_yt_nam_a_3', 'v10_yt_nam_a_4', 'v10_yt_nam_a_5', 'v10_yt_nam_a_6', 'v10_yt_nam_a_7', 'v10_yt_nam_a_8', 'v10_yt_nam_a_9',
      'v10_yt_nam_b_1', 'v10_yt_nam_b_2', 'v10_yt_nam_b_3', 'v10_yt_nam_b_4', 'v10_yt_nam_b_5', 'v10_yt_nam_b_6', 'v10_yt_nam_b_7', 'v10_yt_nam_b_8', 'v10_yt_nam_b_9',
    ],
  },
  tre_con: {
    pham: {
      nu: [
        'v10_tre_pham_nu_1', 'v10_tre_pham_nu_2', 'v10_tre_pham_nu_3', 'v10_tre_pham_nu_4', 'v10_tre_pham_nu_5',
        'v10_tre_pham_nu_6', 'v10_tre_pham_nu_7', 'v10_tre_pham_nu_8', 'v10_tre_pham_nu_9',
        'tre_con_nu_1', 'tre_nu_g7', 'df_nu_1', 'df_nu_7', 'df_nu_9', 'nu2_4',
      ],
      nam: [
        'v10_tre_pham_nam_1', 'v10_tre_pham_nam_2', 'v10_tre_pham_nam_3', 'v10_tre_pham_nam_4', 'v10_tre_pham_nam_5',
        'v10_tre_pham_nam_6', 'v10_tre_pham_nam_7', 'v10_tre_pham_nam_8', 'v10_tre_pham_nam_9',
        'tre_con_nam_1', 'tre_nam_g2',
      ],
    },
    tu: {
      nu: [
        'v10_tre_tu_nu_1', 'v10_tre_tu_nu_2', 'v10_tre_tu_nu_3', 'v10_tre_tu_nu_4', 'v10_tre_tu_nu_5',
        'v10_tre_tu_nu_6', 'v10_tre_tu_nu_7', 'v10_tre_tu_nu_8', 'v10_tre_tu_nu_9',
        'v8_duoc_dong_nu', 'tre_nu_g6', 'tre_nu_g8', 'tre_nu_g9',
      ],
      nam: [
        'v10_tre_tu_nam_1', 'v10_tre_tu_nam_2', 'v10_tre_tu_nam_3', 'v10_tre_tu_nam_4', 'v10_tre_tu_nam_5',
        'v10_tre_tu_nam_6', 'v10_tre_tu_nam_7', 'v10_tre_tu_nam_8', 'v10_tre_tu_nam_9',
        'tre_nam_g1', 'tre_nam_g3', 'tre_nam_g4', 'tre_nam_g5',
      ],
    },
    nu: [
      'v10_tre_pham_nu_1', 'v10_tre_pham_nu_2', 'v10_tre_pham_nu_3', 'v10_tre_pham_nu_4', 'v10_tre_pham_nu_5',
      'v10_tre_pham_nu_6', 'v10_tre_pham_nu_7', 'v10_tre_pham_nu_8', 'v10_tre_pham_nu_9',
      'v10_tre_tu_nu_1', 'v10_tre_tu_nu_2', 'v10_tre_tu_nu_3', 'v10_tre_tu_nu_4', 'v10_tre_tu_nu_5',
      'v10_tre_tu_nu_6', 'v10_tre_tu_nu_7', 'v10_tre_tu_nu_8', 'v10_tre_tu_nu_9',
      'v8_duoc_dong_nu', 'tre_con_nu_1', 'tre_nu_g6', 'tre_nu_g7', 'tre_nu_g8', 'tre_nu_g9',
    ],
    nam: [
      'v10_tre_pham_nam_1', 'v10_tre_pham_nam_2', 'v10_tre_pham_nam_3', 'v10_tre_pham_nam_4', 'v10_tre_pham_nam_5',
      'v10_tre_pham_nam_6', 'v10_tre_pham_nam_7', 'v10_tre_pham_nam_8', 'v10_tre_pham_nam_9',
      'v10_tre_tu_nam_1', 'v10_tre_tu_nam_2', 'v10_tre_tu_nam_3', 'v10_tre_tu_nam_4', 'v10_tre_tu_nam_5',
      'v10_tre_tu_nam_6', 'v10_tre_tu_nam_7', 'v10_tre_tu_nam_8', 'v10_tre_tu_nam_9',
      'tre_con_nam_1', 'tre_nam_g1', 'tre_nam_g2', 'tre_nam_g3', 'tre_nam_g4', 'tre_nam_g5',
    ],
  },
  dao_lu: {
    nu: [
      'v10_dl_sexy_1', 'v10_dl_sexy_2', 'v10_dl_sexy_5', 'v10_dl_sexy_8', 'v10_hh_sexy_1', 'v10_hh_sexy_6', 'v10_hh_dl_1', 'v10_hh_dl_2', 'v10_hh_dl_3', 'v10_hh_dl_4', 'v10_hh_dl_6',
      'dao_lu_nu_1', 'tien_nu_g9', 'hh2_nu_2', 'hh2_nu_5', 'hh2_nu_8', 'hh_nu_g1', 'hh_nu_g5', 'nu2_7', 'nu_bang_g1', 'nu_cam_g1',
    ],
    nam: [
      'v10_hh_dl_7', 'v10_hh_dl_8', 'v10_hh_dl_9',
      'nam_tre_1', 'nm2_1', 'nam_tre_2', 'nm2_4', 'nam_phap_g1', 'nam_quy_g1', 'nam_kiem_g1',
    ],
  },
  su_phu: {
    nu: {
      tre: ['v10_ct_nu_tre_1', 'v10_ct_nu_tre_5', 'v10_ct_nu_tre_9', 'nt2_1', 'nt2_5', 'nu_trung_1', 'tien_nu_g9', 'nu2_5', 'nu2_9'],
      trung: NU_TRUNG_ALL,
      lao: NU_LAO_HIGH,
    },
    nam: {
      tre: ['v10_ct_nam_tre_1', 'v10_ct_nam_tre_6', 'nam_trung_1', 'nam_kiem_trung_g4', 'nm2_9', 'nam_dao_trung_g9'],
      trung: NAM_TRUNG_HIGH,
      lao: NAM_LAO_HIGH,
    },
  },
  pham: {
    nu: {
      tre: [
        'v10_pham_nu_tre_2', 'v10_pham_nu_tre_3', 'v10_pham_nu_tre_4', 'v10_pham_nu_tre_6', 'v10_pham_nu_tre_7', 'v10_pham_nu_tre_8', 'v10_pham_nu_tre_9',
      ],
      trung: [
        'v10_pham_nu_trung_1', 'v10_pham_nu_trung_2', 'v10_pham_nu_trung_3', 'v10_pham_nu_trung_4', 'v10_pham_nu_trung_5',
        'v10_pham_nu_trung_6', 'v10_pham_nu_trung_7', 'v10_pham_nu_trung_8', 'v10_pham_nu_trung_9',
        'v10_pham_nu_tre_1', 'v10_pham_nu_tre_5', 'df_hh_3', 'df_hh_7', 'nu_trung_g2', 'nu_trung_g7',
      ],
      lao: [
        'v10_pham_nu_lao_1', 'v10_pham_nu_lao_2', 'v10_pham_nu_lao_3', 'v10_pham_nu_lao_4', 'v10_pham_nu_lao_5',
        'v10_pham_nu_lao_6', 'v10_pham_nu_lao_7', 'v10_pham_nu_lao_8', 'v10_pham_nu_lao_9',
        'nu_pham_lao_g7', 'df_lao_5',
      ],
    },
    nam: {
      tre: [
        'v10_pham_nam_tre_3', 'v10_pham_nam_tre_4', 'v10_pham_nam_tre_5', 'v10_pham_nam_tre_6', 'v10_pham_nam_tre_7', 'v10_pham_nam_tre_9',
        'df_nam_9', 'df_nam_1', 'nm2_2',
      ],
      trung: [
        'v10_pham_nam_trung_1', 'v10_pham_nam_trung_2', 'v10_pham_nam_trung_3', 'v10_pham_nam_trung_4', 'v10_pham_nam_trung_5',
        'v10_pham_nam_trung_6', 'v10_pham_nam_trung_7', 'v10_pham_nam_trung_8', 'v10_pham_nam_trung_9',
        'v10_pham_nam_tre_1', 'v10_pham_nam_tre_2', 'v10_pham_nam_tre_8', 'nam_trung_2', 'nam_trung_g2', 'nam_tho_g7', 'df_lao_7',
      ],
      lao: [
        'v10_pham_nam_lao_1', 'v10_pham_nam_lao_2', 'v10_pham_nam_lao_3', 'v10_pham_nam_lao_4', 'v10_pham_nam_lao_5',
        'v10_pham_nam_lao_6', 'v10_pham_nam_lao_7', 'v10_pham_nam_lao_8', 'v10_pham_nam_lao_9',
        'df_lao_1', 'df_lao_3', 'nam_thuong_lao_g4', 'v8_an_may_lao',
      ],
    },
  },
  chung: {
    nu: {
      tre_low: NU_TRE_LOW,
      tre_high: NU_TRE_HIGH,
      tre: NU_TRE_ALL,
      trung: NU_TRUNG_ALL,
      lao: NU_LAO_HIGH,
    },
    nam: {
      tre_low: NAM_TRE_LOW,
      tre_high: NAM_TRE_HIGH,
      tre: NAM_TRE_ALL,
      trung_low: NAM_TRUNG_LOW,
      trung_high: NAM_TRUNG_HIGH,
      trung: NAM_TRUNG_ALL,
      lao: NAM_LAO_HIGH,
    },
  },
};

function stripVi(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}


// --- mod cũ 1079-1415 ---
function sanitizeNpcContext(ctxText) {
  if (!ctxText) return '';
  const lines = String(ctxText).split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const kept = [];
  let skipNextValue = false;
  const kvNoisyLabels = /^(hao cam|moc ke|gap|gap lan dau|tin gan nhat|cho o|chi duong|bien nien|so thich|can cot|su mon|mang theo|tat|luc gap nam|theo tin nam)\b/;
  const standaloneNoisy = /^(do can cot|thu lam do de|giao tiep|tro chuyen|tang qua|chi diem|doi dau|ti thi|uy hiep|ra tay|dong|chon mot viec|viec|nho va|co viec|nhan mach|ket giao|do de|0 nam|\d+[.,]?\d*\s*nam)\b/;
  const protectedLine = /^(tuoi|canh gioi|gioi tinh)\s*:/;
  for (const line of lines) {
    // Bỏ qua các dòng thoại có dấu ngoặc kép (vd: Hề Lan: "Tiên nhân có biết bay không?...")
    if (/[“"”«»]/.test(line)) continue;
    const low = stripVi(line);
    if (protectedLine.test(low)) {
      skipNextValue = false;
      kept.push(line);
      continue;
    }
    if (standaloneNoisy.test(low)) {
      skipNextValue = false;
      continue;
    }
    if (kvNoisyLabels.test(low)) {
      skipNextValue = !line.includes(':') && low.split(/\s+/).length <= 3;
      continue;
    }
    if (skipNextValue) {
      skipNextValue = false;
      continue;
    }
    kept.push(line);
  }
  return kept.join('\n');
}

function isHumanRace(race) {
  const r = stripVi(race || '').trim();
  if (!r) return true;
  return /^(nhan|nhan toc|nguoi|human|pham|pham nhan)$/.test(r);
}

// 16 tộc yêu của game (content.tocYeu, bỏ tiền tố "toc.") → nhóm mặt của mod
const RACE_TRIBE = {
  lang: 'lang', ho: 'ho', giao: 'giao', bang: 'bang', hung: 'hung', ho_cop: 'ho_cop', hat: 'hat', vien: 'vien',
  xa: 'xa', ung: 'ung', quy: 'quy', thu: 'thu', hac: 'hac', thiem: 'thiem', chu: 'chu', ngu_nhan: 'ngu',
};

function detectTribe(parts, contextText, npcName, chiTag) {
  let cleanCtx = sanitizeNpcContext(contextText || '');
  // v1.6.6: TÊN không quyết định tộc (vd "Mị Ngưu" là Hồ tộc, từng ra mặt trâu vì chữ "Ngưu" trong tên) → bỏ tên khỏi chữ
  const tenBo = String(npcName || '').trim();
  if (tenBo.length >= 2) { const lo = tenBo.toLowerCase(); let i; while ((i = cleanCtx.toLowerCase().indexOf(lo)) >= 0) cleanCtx = cleanCtx.slice(0, i) + ' ' + cleanCtx.slice(i + lo.length); }
  const rawLow = cleanCtx.toLowerCase();
  const t = stripVi(cleanCtx);
  const isTocFile = parts[0] === 'toc' || parts.includes('thu_linh');
  const isElite = parts.includes('thu_linh') || /\b(yeu vuong|toc truong|yeu hau|yeu de|yeu ton)\b/.test(t);
  // v1.0.13: khóa tộc của game (npc.race / người qua đường .race, mod ghi "yêu tộc <khóa>") → loài, không đoán theo chữ
  const raceHit = /y[eê]u t[ộo]c\s+([a-z_]+)\b/i.exec(contextText || '');
  if (raceHit && RACE_TRIBE[raceHit[1].toLowerCase()]) return { tribe: RACE_TRIBE[raceHit[1].toLowerCase()], elite: isElite };
  // v1.6.6: game ghi rõ "<Loài> tộc" (vd "Hồ tộc · hóa hình") thì loài theo đúng chữ đó, đi trước mọi chữ lẻ khác trên thẻ
  if (!chiTag) {
    const tagToc = /(?:^|[\s·•,(])((?:viên|hầu|hùng|ngưu|sư|hổ|hồ|báo|miêu|lang|xà|mãng|long|hải|điểu|ưng|bằng|hạc|thỏ|điệp|lộc|hạt|thử|chu|thiềm|quy) tộc|giao nhân)/i.exec(rawLow);
    if (tagToc) {
      const r = detectTribe([], 'yêu hóa hình ' + tagToc[1], '', true);
      if (r) return { tribe: r.tribe, elite: isElite };
    }
  }
  const hasExplicitTribeTag = /(?:viên tộc|hầu tộc|hùng tộc|ngưu tộc|sư tộc|hổ tộc|hồ tộc|báo tộc|miêu tộc|lang tộc|xà tộc|mãng tộc|long tộc|giao nhân|hải tộc|điểu tộc|ưng tộc|hạc tộc|thỏ tộc|điệp tộc|lộc tộc|quy tộc)/i.test(rawLow);
  const hasBeastHint = isTocFile || hasExplicitTribeTag || /\b(yeu toc|yeu hoa hinh|hoa hinh|ban yeu|yeu vuong|yeu hau|yeu thu|tieu yeu|lao yeu|bo lac)\b/.test(t);

  // TUYỆT ĐỐI KHÔNG nhận diện Yêu Tộc cho người thường (vd: họ Trâu, họ Hồ, họ Phượng, tên Long/Hùng...)
  // Chỉ khi file ảnh gốc là toc.* HOẶC thông số/UI ghi rõ Yêu hóa hình / Yêu tộc / <Loài> tộc!
  if (!hasBeastHint) return null;

  const joined = `${parts.join(' ')} ${t}`;

  // Đã chắc chắn là Yêu Tộc -> phân đúng loài theo Hán Việt có dấu (Hổ vs Hồ, Thỏ vs Thọ, Quy vs Quỷ, Hầu vs Hậu)
  if (/(?:viên tộc|hầu tộc|thông tý viên|linh viên|ma viên|kim hầu|hầu vương|viên yêu|hầu yêu|vượn|khỉ)/i.test(rawLow) ||
      /(?:^|[\s·•,(])(?:viên|hầu)(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && (parts.includes('vien') || parts.includes('hau')))) {
    return { tribe: 'vien', elite: isElite };
  }
  if (/(?:hùng tộc|hắc hùng|bạch hùng|thiết hùng|cuồng hùng|hùng yêu|hùng vương|gấu)/i.test(rawLow) ||
      /(?:^|[\s·•,(])hùng(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('hung'))) {
    return { tribe: 'hung', elite: isElite };
  }
  if (/(?:ngưu tộc|ngưu ma|thanh ngưu|thiết ngưu|man ngưu|tê ngưu|ngưu yêu|ngưu vương|trâu)/i.test(rawLow) ||
      /(?:^|[\s·•,(])ngưu(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('nguu'))) {
    return { tribe: 'nguu', elite: isElite };
  }
  if (/(?:sư tộc|kim sư|thanh sư|sư tử|sư vương|sư yêu)/i.test(rawLow) ||
      /(?:^|[\s·•,(])sư tử(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('su'))) {
    return { tribe: 'su', elite: isElite };
  }
  if (/(?:bạch hổ|mãnh hổ|hắc hổ|cuồng hổ|hổ tộc|hổ yêu|hổ tướng|hổ vương|tiểu hổ|cọp)/i.test(rawLow) ||
      /(?:^|[\s·•,(])hổ(?=$|[\s·•,)])/i.test(rawLow)) {
    return { tribe: 'ho_cop', elite: isElite };
  }
  if (/(?:hồ tộc|hồ ly|cửu vĩ|thiên hồ|thanh khâu|bạch hồ|thanh hồ|hỏa hồ|xích hồ|tuyết hồ|huyền hồ|tiểu hồ|cáo)/i.test(rawLow) ||
      /(?:^|[\s·•,(])hồ(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('ho'))) {
    return { tribe: 'ho', elite: isElite };
  }
  if (/(?:báo tộc|tuyết báo|hắc báo|kim báo|ảnh báo|linh báo|báo yêu|báo vương)/i.test(rawLow) ||
      /(?:^|[\s·•,(])báo(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('bao'))) {
    return { tribe: 'bao', elite: isElite };
  }
  if (/(?:miêu tộc|linh miêu|huyền miêu|cửu mệnh miêu|miêu yêu|mèo)/i.test(rawLow) ||
      /(?:^|[\s·•,(])miêu(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('mieu'))) {
    return { tribe: 'mieu', elite: isElite };
  }
  if (/\b(lang toc|soi yeu|ngan lang|hac lang|thien lang|lang vuong|lang|soi|khuyen)\b/.test(joined)) {
    return { tribe: 'lang', elite: isElite };
  }
  if (/\b(xa toc|mang toc|mang xa|thanh xa|bach xa|xich xa|huyen xa|doc xa|xa|mang|ran)\b/.test(joined)) {
    return { tribe: 'xa', elite: isElite };
  }
  if (/\b(ngu nhan|hai toc)\b/.test(joined)) {
    return { tribe: 'ngu', elite: isElite };
  }
  if (/\b(giao nhan|long toc|thanh long|giao long|long vuong|giao|long|ngu|kinh)\b/.test(joined)) {
    return { tribe: 'giao', elite: isElite };
  }
  if (/(?:hạc tộc|bạch hạc|tiên hạc|đan đỉnh hạc|hạc yêu|hạc vương)/i.test(rawLow) ||
      /(?:^|[\s·•,(])hạc(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('hac'))) {
    return { tribe: 'hac', elite: isElite };
  }
  // v1.8.1: Tuyết Bằng / Ưng có mặt riêng (yt_bang_*, yt_ung_*), không lẫn vào bể chim chung toàn phượng / công
  if (/(?:tuyết bằng|bằng tộc|đại bằng|bằng yêu|bằng vương)/i.test(rawLow)) return { tribe: 'bang', elite: isElite };
  if (/(?:ưng tộc|chim ưng|thiết ưng|phong ưng|liệt không ưng|hải đông thanh|ưng yêu|ưng vương)/i.test(rawLow)) return { tribe: 'ung', elite: isElite };
  if (/\b(phuong hoang|chu tuoc|kim o|kim bang|khong tuoc|dieu toc|ung toc|o nha|ung|dieu|phuong|bang|loan|chim)\b/.test(joined)) {
    return { tribe: 'dieu', elite: isElite };
  }
  if (/(?:thỏ tộc|ngọc thỏ|nguyệt thỏ|thỏ tinh|thỏ yêu)/i.test(rawLow) ||
      /(?:^|[\s·•,(])thỏ(?=$|[\s·•,)])/i.test(rawLow)) {
    return { tribe: 'tho', elite: isElite };
  }
  if (/(?:điệp tộc|linh điệp|điệp yêu|bướm)/i.test(rawLow) || /\b(diep|buom)\b/.test(joined)) {
    return { tribe: 'diep', elite: isElite };
  }
  if (/(?:lộc tộc|linh lộc|bạch lộc|lộc yêu|hươu)/i.test(rawLow) ||
      /(?:^|[\s·•,(])(?:lộc|hươu)(?=$|[\s·•,)])/i.test(rawLow)) {
    return { tribe: 'loc', elite: isElite };
  }
  // v1.1.0: Hạt (bọ cạp), Thử (chuột), Chu (nhện), Thiềm (cóc) đã có mặt riêng
  if (/(?:hạt tộc|bọ cạp|hạt yêu|độc hạt)/i.test(rawLow)) return { tribe: 'hat', elite: isElite };
  if (/(?:thử tộc|thử yêu|chuột|thử vương)/i.test(rawLow)) return { tribe: 'thu', elite: isElite };
  if (/(?:chu tộc|nhện|chu yêu|tri chu)/i.test(rawLow)) return { tribe: 'chu', elite: isElite };
  if (/(?:thiềm tộc|thiềm thừ|kim thiềm|cóc)/i.test(rawLow)) return { tribe: 'thiem', elite: isElite };
  if (/(?:quy tộc|huyền quy|kim quy|linh quy|huyền vũ|quy lão|rùa)/i.test(rawLow) ||
      /(?:^|[\s·•,(])quy(?=$|[\s·•,)])/i.test(rawLow) ||
      (isTocFile && parts.includes('quy'))) {
    return { tribe: 'quy', elite: isElite };
  }

  return { tribe: 'chung', elite: isElite };
}

function pickTribePool(info, gender, age, isChild, realmTier) {
  const { tribe, elite } = info;
  const highRank = elite || realmTier >= 3;

  // Trẻ con Yêu tộc
  if (isChild) {
    if (gender === 'nu') {
      if (tribe === 'ho') return ['v10_yt_tl_1', 'v10_yt_tl_2'];
      if (tribe === 'ho_cop' || tribe === 'bao' || tribe === 'mieu') return ['v10_yt_tl_2', 'v10_yt_tl_1'];
      if (tribe === 'loc') return ['v10_yt_tl_3', 'v10_yt_tl_1'];
      return POOLS.yeu_toc.tre.nu;
    }
    if (tribe === 'lang') return ['v10_yt_tl_4', 'v10_yt_tl_5'];
    if (tribe === 'ho_cop' || tribe === 'bao' || tribe === 'su') return ['v10_yt_tl_5', 'v10_yt_tl_4'];
    if (tribe === 'giao') return ['v10_yt_tl_6', 'v10_yt_tl_4'];
    if (tribe === 'dieu' || tribe === 'bang' || tribe === 'ung') return ['yt_kim_o_tre', 'v10_yt_tl_6'];
    return POOLS.yeu_toc.tre.nam;
  }
  // v1.8.1: Tuyết Bằng / Ưng: chỉ mặt riêng của tộc (đủ trẻ / trung / lão, nam / nữ); bậc tuổi lọc ở khối mặt mới
  if (tribe === 'bang' || tribe === 'ung') {
    const rieng = matMoiLoc((m) => m.toc === tribe && m.g === gender);
    if (rieng.length) return rieng;
  }

  // v2.2.3: Ngư nhân có mặt riêng (yt_ngu_*); thiếu thì mượn mặt Giao như cũ
  if (tribe === 'ngu') {
    const rieng = matMoiLoc((m) => m.toc === 'ngu' && m.g === gender);
    if (rieng.length) return rieng;
    return pickTribePool({ ...info, tribe: 'giao' }, gender, age, isChild, realmTier);
  }

  // Lão Yêu (v1.0.13: đúng loài trước, đúng tuổi sau; loài không có mặt già thì dùng mặt trưởng thành cùng loài ở dưới)
  if (age === 'lao') {
    if (gender === 'nam') {
      if (tribe === 'ho') return ['v10_yt_tl_8', 'yt_thanh_khau_lao'];
      if (tribe === 'giao') return ['v10_yt_tl_9'];
      if (tribe === 'xa') return ['yt_huyen_xa_lao'];
      if (tribe === 'quy') return ['v10_yt_tl_7', 'yt_quy_lao_1'];
      if (tribe === 'chung') return POOLS.yeu_toc.lao.nam;
    } else {
      if (tribe === 'ho') return ['yt_ho_nu_2', 'v10_yt_sexy_a_1'];
      if (tribe === 'chung') return POOLS.yeu_toc.lao.nu;
    }
  }

  if (gender === 'nu') {
    if (tribe === 'ho') return highRank ? ['v10_yt_sexy_a_1', 'v10_yt_sexy_a_2', 'v10_yt_sexy_a_9', 'yt_cuu_vi_nu', 'v10_yt_nu_a_1', 'v10_yt_nu_a_3', 'yt_ho_nu_2'] : ['v10_yt_sexy_a_2', 'v10_yt_sexy_a_9', 'v10_yt_sexy_a_1', 'yt_ho_nu_1', 'v10_yt_nu_a_2', 'v10_yt_nu_a_1', 'v10_yt_nu_a_3'];
    if (tribe === 'lang') return ['v10_yt_sexy_a_5', 'yt_lang_nu_1', 'v10_yt_nu_a_9'];
    if (tribe === 'xa') return ['v10_yt_sexy_b_1', 'v10_yt_sexy_b_2', 'yt_xa_nu_1', 'v10_yt_nu_b_1', 'v10_yt_nu_b_2'];
    if (tribe === 'giao') return ['v10_yt_sexy_b_3', 'v10_yt_sexy_b_4', 'yt_giao_nu_1', 'yt_giao_long_nu', 'v10_yt_nu_b_3', 'v10_yt_nu_b_4'];
    if (tribe === 'hac') return ['v10_yt_nu_b_6', 'v10_yt_sexy_b_9'];
    if (tribe === 'dieu') return highRank ? ['v10_yt_sexy_b_6', 'v10_yt_sexy_b_7', 'v10_yt_sexy_b_5', 'v10_yt_sexy_b_9', 'v10_yt_nu_b_7', 'v10_yt_nu_b_9'] : ['v10_yt_sexy_b_5', 'v10_yt_sexy_b_9', 'v10_yt_sexy_b_7', 'yt_dieu_nu_1', 'v10_yt_nu_b_5', 'v10_yt_nu_b_6'];
    if (tribe === 'ho_cop') return ['v10_yt_sexy_a_7', 'v10_yt_nu_a_8', 'yt_bach_ho_nu'];
    if (tribe === 'bao') return ['v10_yt_sexy_a_3', 'v10_yt_nu_a_5'];
    if (tribe === 'mieu') return ['v10_yt_sexy_a_4', 'v10_yt_nu_a_4', 'yt_mieu_nu_1'];
    if (tribe === 'su') return ['v10_yt_sexy_a_7', 'yt_bach_ho_nu', 'v10_yt_nu_a_8'];
    if (tribe === 'vien' || tribe === 'hung' || tribe === 'nguu') return ['yt_yeu_vuong_nu_1']; // v1.0.13: chưa có mặt nữ của loài này, đừng mượn mặt miêu
    if (tribe === 'loc') return ['v10_yt_sexy_a_8', 'yt_loc_nu_1', 'yt_linh_loc_nu', 'v10_yt_nu_a_7'];
    if (tribe === 'tho') return ['v10_yt_sexy_a_6', 'v10_yt_nu_a_6'];
    if (tribe === 'diep') return ['v10_yt_sexy_b_8', 'v10_yt_nu_b_8'];
    if (tribe === 'quy') return ['yt_giao_nu_1', 'v10_yt_nu_b_3', 'yt_loc_nu_1'];
    if (highRank) return ['yt_yeu_vuong_nu_1', 'v10_yt_nu_b_7', 'yt_cuu_vi_nu', 'yt_bach_ho_nu', 'yt_giao_long_nu', 'v10_yt_nu_b_4', 'yt_ho_nu_2'];
    return POOLS.yeu_toc.nu_all;
  }

  // Nam Yêu tộc (chuẩn từng loài Hán Việt!)
  if (tribe === 'vien') return ['v10_yt_nam_a_5'];
  if (tribe === 'hung') return ['v10_yt_nam_a_4'];
  if (tribe === 'nguu') return ['v10_yt_nam_a_6'];
  if (tribe === 'su') return ['v10_yt_nam_a_8'];
  if (tribe === 'ho_cop') return ['v10_yt_nam_a_3', 'yt_ho_tuong_1'];
  if (tribe === 'bao' || tribe === 'mieu') return ['v10_yt_nam_a_7', 'yt_hac_bao_nam'];
  if (tribe === 'lang') return highRank ? ['yt_lang_vuong_1', 'v10_yt_nam_a_2', 'yt_lang_nam_1'] : ['yt_lang_nam_1', 'v10_yt_nam_a_1', 'v10_yt_nam_a_2', 'yt_lang_vuong_1'];
  if (tribe === 'ho') return ['yt_ho_nam_1', 'v10_yt_nam_b_8', 'v10_yt_nam_a_9', 'yt_thanh_khau_lao'];
  if (tribe === 'xa') return ['yt_xa_nam_1', 'v10_yt_nam_b_3', 'v10_yt_nam_b_4', 'yt_huyen_xa_lao'];
  if (tribe === 'giao') return ['yt_giao_nam_1', 'v10_yt_nam_b_1', 'v10_yt_nam_b_2', 'v10_yt_tl_9'];
  if (tribe === 'hac') return ['v10_yt_nam_b_6'];
  if (tribe === 'dieu') return ['yt_dieu_nam_1', 'yt_kim_bang_nam', 'v10_yt_nam_b_5', 'v10_yt_nam_b_6', 'v10_yt_nam_b_7', 'v10_yt_nam_b_9', 'yt_kim_o_tre'];
  if (tribe === 'quy') return ['yt_quy_lao_1', 'v10_yt_tl_7'];
  if (highRank) return ['yt_yeu_vuong_nam_1', 'v10_yt_nam_a_8', 'yt_lang_vuong_1', 'yt_ho_tuong_1', 'v10_yt_nam_a_3', 'v10_yt_nam_b_2', 'v10_yt_nam_b_5', 'yt_kim_bang_nam'];
  return POOLS.yeu_toc.nam_all;
}

// v1.6.0: NGHỀ quyết định MẶT, HỆ TU quyết định VIỀN.
// Danh phận game (role.<id>, 39 vai) → nhóm mặt; vai tu sĩ chung (tán tu, đệ tử tông…) không có nghề → mặt theo hệ.
const ROLE_NGHE = {
  kho_hanh: 'tang', duoc_si: 'dan', hai_thuoc: 'dan', tho_ren: 'khi', tho_mo: 'tho',
  quan_binh: 'quan', ly_truong: 'quan', tran_truong: 'quan', thanh_chu: 'quan',
  thuong_nhan: 'thuong', hai_thuong: 'thuong', chu_quan_tra: 'thuong', chu_khach_diem: 'thuong', chu_tiem: 'thuong', chu_cho: 'thuong',
};
// chữ nghề (bỏ dấu); KHÔNG gồm chữ hệ tu (kiếm tu, lôi tu…) vì hệ chỉ dùng cho viền
const NGHE_RE = [
  [/\b(thay thuoc|y su|y nu|duoc su|lang trung|luyen dan su|dan su)\b/, 'dan'],
  [/\b(tho ren|luyen khi su|khi su)\b/, 'khi'],
  [/\b(phu su|ve phu)\b/, 'phu'],
  [/\b(tran su|tran phap su)\b/, 'tran'],
  [/\b(khoi loi su)\b/, 'khoi_loi'],
  [/\b(thich khach|sat thu)\b/, 'am_sat'],
  [/\b(ngu thu su|ngu linh su|thu su)\b/, 'ngu_thu'],
  [/\b(nhac su|cam su|ca co)\b/, 'cam'],
  [/\b(ni co|su thai)\b/, 'ni'],
  [/\b(hoa thuong|kho hanh tang|tang nhan|thien su|phuong truong)\b/, 'tang'],
  [/\b(thuong nhan|chu tiem|chuong quy|chu quan|chu khach diem)\b/, 'thuong'],
  [/\b(bo khoai|bo dau|ly truong|thanh chu|quan binh|tran truong)\b/, 'quan'],
  [/\b(tho mo|tho moc)\b/, 'tho'],
];
// nghề của người trên thẻ: danh phận → nghề / vai / danh phận của NPC cố định (content.npc) → chữ trên thẻ (bỏ dòng hệ tu, thế lực)
function ngheCuaNguoi(fiberNpc, recSave, rawCtxText, content) {
  const role = String(fiberNpc?.role || '').replace(/^role\./, '');
  if (ROLE_NGHE[role]) return ROLE_NGHE[role];
  let txt = '';
  try {
    const tpl = recSave?.goc && content?.npc?.get?.(recSave.goc);
    if (tpl) txt += ` ${tpl.nghe || ''} ${tpl.vai || ''} ${tpl.danh_phan || ''}`;
  } catch (_) {}
  const dong = String(rawCtxText || '').split(/\n+/).filter((l) => !/^\s*(he tu|the luc|tong mon|phai)\b/.test(stripVi(l)));
  txt += ' ' + dong.join(' ');
  const t = stripVi(txt);
  for (const [re, c] of NGHE_RE) if (re.test(t)) return c;
  return null;
}

function detectClass(contextText) {
  if (!contextText) return null;
  const t = stripVi(sanitizeNpcContext(contextText));
  if (!t) return null;

  if (/\bhop hoan\b/.test(t)) return 'hop_hoan';
  if (/\b(doc tu|doc mon|co doc|doc coc)\b/.test(t)) return 'doc';
  // Ưu tiên Phật môn / Tăng lữ / Ni cô TRƯỚC Ma/Quỷ (tránh "Võ tăng trừ tà" bị nhầm thành Ma tu!)
  if (/\b(ni co|su co|su thai|phat nu|ni am|ni vien)\b/.test(t)) return 'ni';
  if (/\b(vo tang|tieu tang|tang nhan|tang lu|hoa thuong|thien su|phat tu|phat dao|phat mon|phuong truong|cao tang|kho hanh tang|la han|la han duong|kim cuong tu|thien vien|dai su|sa di|thanh tang|tang coi|thu toa)\b/.test(t)) return 'tang';
  if (/\b(thi quy|quy tu|quy dao|am hon|thi tu|u minh|quy tong|cuu cot|bach cot|thi vuong|quy vuong)\b/.test(t)) return 'quy';
  if (/\b(ma tu|huyet tu|huyet ma|ta tu|ma dao|huyet sat|ma mon|ma dau|ma cung|ma tong)\b/.test(t)) return 'ma';
  if (/\b(am sat|thich khach|sat thu)\b/.test(t)) return 'am_sat';
  if (/\b(ngu linh|ngu thu|thu tu)\b/.test(t)) return 'ngu_thu';
  if (/\b(dan tu|luyen dan|duoc su|y su|thay thuoc|dan su)\b/.test(t)) return 'dan';
  if (/\b(bang tu|bang phap|bang cung)\b/.test(t)) return 'bang';
  if (/\b(loi tu|loi phap|loi tong)\b/.test(t)) return 'loi';
  if (/\b(hoa tu|hoa phap|hoa duong)\b/.test(t)) return 'hoa';
  if (/\b(cam tu|am luat|cam tong)\b/.test(t)) return 'cam';
  if (/\b(khoi loi)\b/.test(t)) return 'khoi_loi';
  if (/\b(phu tu|phu su|phu luc su|phu tong)\b/.test(t)) return 'phu';
  if (/\b(luyen khi su|khi tong|khi su tong)\b/.test(t)) return 'khi';
  if (/\b(tran tu|tran phap|tran su|tran tong)\b/.test(t)) return 'tran';
  if (/\b(kiem tu|kiem khach|kiem phap|kiem tong|kiem duong)\b/.test(t)) return 'kiem';
  if (/\b(thuy tu|moc tu|phap tu)\b/.test(t)) return 'phap';
  if (/\b(the tu|luyen the|vo phu|vo si|vo tuong|kim than)\b/.test(t)) return 'the_tu';
  if (/\b(thuong nhan|chu quan|chuong quy|lu khach|tieu nhi|tiem cam do)\b/.test(t)) return 'thuong';
  if (/\b(quan lai|quan phu|ly truong|bo khoai|bo dau|thanh chu|hoang toc)\b/.test(t)) return 'quan';
  if (/\b(tho ren|tho mo|tho moc)\b/.test(t)) return 'tho';
  return null;
}

function mapSchoolToClass(school) {
  const s = stripVi(school || '').replace(/[-\s.]+/g, '_');
  if (!s) return null;
  const toks = new Set(s.split('_').filter(Boolean));
  const has = (...words) => words.some((w) => toks.has(w));
  const hasPhrase = (...phrases) => phrases.some((p) => s.includes(p));

  if (hasPhrase('hop_hoan', 'mieu_hoan', 'song_tu')) return 'hop_hoan';
  if (has('doc', 'co_doc')) return 'doc';
  // Ưu tiên Phật/Tăng/Ni TRƯỚC Ma/Tà để "vo_tang_tru_ta" (Võ Tăng Trừ Tà) KHÔNG BAO GIỜ bị nhầm thành Ma tu!
  if (has('ni', 'ni_co') || hasPhrase('ni_co', 'su_co', 'su_thai')) return 'ni';
  if (has('phat', 'tang', 'thien', 'la_han') || hasPhrase('vo_tang', 'tieu_tang', 'hoa_thuong', 'kim_cuong_tu', 'la_han')) return 'tang';
  if (has('quy', 'thi') || hasPhrase('am_hon', 'u_minh', 'cuu_cot', 'bach_cot')) return 'quy';
  if (has('ma', 'huyet') || (has('ta') && !hasPhrase('tru_ta'))) return 'ma';
  if (hasPhrase('am_sat', 'thich_khach') || has('thich', 'sat')) return 'am_sat';
  if (hasPhrase('ngu_linh', 'ngu_thu', 'thu_tu')) return 'ngu_thu';
  if (hasPhrase('khoi_loi')) return 'khoi_loi'; // v1.1.0: có bể mặt riêng (chữ "loi" không thành Lôi tu)
  if (has('dan', 'duoc')) return 'dan';
  if (has('bang')) return 'bang';
  if (has('loi')) return 'loi';
  if (has('hoa')) return 'hoa';
  if (s === 'am' || has('cam', 'am_luat')) return 'cam'; // v1.0.13: phái "am" của game = Nhạc tu
  if (s === 'phu' || hasPhrase('phu_tu', 'phu_su')) return 'phu'; // v1.1.0: Phù tu tách khỏi Trận
  if (s === 'khi' || hasPhrase('khi_su', 'luyen_khi_su')) return 'khi';
  if (has('tran') || hasPhrase('tran_phap')) return 'tran';
  if (has('kiem')) return 'kiem';
  if (has('thuy', 'moc', 'phap')) return 'phap';
  if (has('the', 'vo')) return 'the_tu';
  return null;
}

// --- mod cũ 1770-2499 ---
function pickClassPool(cls, gender, age, realmTier) {
  if (!cls) return null;
  if (cls === 'phu') cls = 'tran'; // mặt cũ: phù tu mượn mặt trận sư (mặt mới riêng thêm ở getCandidatePool)
  const high = realmTier >= 3; // Kết Đan / Nguyên Anh / Hóa Thần / Luyện Hư+
  const isMortal = realmTier === 0;

  if (cls === 'hop_hoan') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_7', 'v10_ct_nu_trung_6', 'nu_quy_lao_g8'];
      return age === 'tre' ? HH_NU_YOUNG : HH_NU_MATURE;
    }
    return age === 'tre'
      ? ['v10_hh_dl_7', 'v10_hh_dl_9', 'nam_quy_g1', 'nm2_4', 'nam_tre_2', 'nam_phap_g1']
      : ['nam_quy_trung_g5', 'nam_trung_1', 'v10_hh_dl_9'];
  }

  if (cls === 'doc') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_6', 'nu_lao_1', 'nu_lao_g5'];
      if (age === 'trung') return ['v10_ct_nu_trung_7', 'ct_doc_phi_nu', 'doc_nu_g6'];
      return ['v10_he_nu_6', 'v10_ma_quy_5', 'ct_doc_phi_nu', 'doc_nu_g6', 'hh2_nu_6', 'hh_nu_g6'];
    }
    return age === 'lao' ? ['v10_laoto_nam_6', 'nam_ma_lao_g5'] : ['v10_he_nam_6', 'nam_ma_g1', 'nam_ma_trung_g8', 'quy_nam_g7'];
  }

  if (cls === 'quy') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_5', 'v10_laoto_nu_6', 'nu_lao_1'];
      if (age === 'trung') return ['v10_ma_quy_9', 'v10_ct_nu_trung_5', 'hh_nu_g8'];
      return ['v10_ma_quy_3', 'ct_huyet_ma_nu', 'df_nu_8', 'ma_nu_1', 'hh_ma_g3', 'hh2_nu_3'];
    }
    if (age === 'lao') return ['v10_laoto_nam_6', 'nam_ma_lao_g5'];
    if (age === 'trung') return ['v10_ct_nam_trung_6', 'v10_ma_quy_2', 'v10_ma_quy_4', 'v10_ma_quy_8', 'nam_ma_trung_g8'];
    return ['v10_he_nam_7', 'quy_nam_g7', 'ma_nam_1', 'nm2_6'];
  }

  if (cls === 'ma') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_5', 'nu_lao_1', 'nu_quy_lao_g8'];
      if (age === 'trung') return ['v10_ct_nu_trung_5', 'v10_ma_quy_9', 'nt2_8', 'hh_nu_g8', 'df_hh_8'];
      return high
        ? ['ct_huyet_ma_nu', 'v10_ma_quy_7', 'v10_ma_quy_3', 'v10_ct_nu_trung_5', 'hh_ma_g3', 'ma_nu_1']
        : ['v10_ma_quy_7', 'v10_ma_quy_3', 'df_nu_8', 'ma_nu_1', 'hh2_nu_3', 'hh_ma_g3', 'hh_nu_g2', 'doc_nu_g6'];
    }
    if (age === 'lao') return ['v10_laoto_nam_5', 'nam_ma_lao_g5'];
    if (age === 'trung') return high ? ['v10_ct_nam_trung_5', 'nam_ma_trung_g8', 'df_nam_8'] : ['df_nam_8', 'nam_ma_trung_g8', 'v10_ma_quy_2'];
    return high ? ['v10_ct_nam_tre_8', 'v10_ma_quy_1', 'v10_ma_quy_6', 'ma_nam_1'] : ['v10_ma_quy_1', 'v10_ma_quy_6', 'ma_nam_1', 'nam_ma_g1', 'quy_nam_g7', 'nm2_6'];
  }

  if (cls === 'ni' && gender === 'nam') cls = 'tang';
  if (cls === 'ni' || (cls === 'tang' && gender === 'nu')) {
    if (age === 'lao') return ['v12_ni_nu_7', 'v12_ni_nu_8', 'v12_ni_nu_9', 'v10_tang_ni_8', 'nu_ni_lao_g9'];
    if (age === 'trung') return ['v12_ni_nu_4', 'v12_ni_nu_5', 'v12_ni_nu_6', 'v10_tang_ni_7', 'ni_nu_g3', 'v12_ni_nu_2'];
    return ['v12_ni_nu_1', 'v12_ni_nu_2', 'v12_ni_nu_3', 'v10_tang_ni_6', 'ni_nu_g3', 'v12_ni_nu_4', 'v12_ni_nu_6'];
  }

  if (cls === 'tang' && gender === 'nam') {
    if (age === 'lao') return ['v12_tang_nam_7', 'v12_tang_nam_8', 'v12_tang_nam_9', 'v10_tang_ni_9', 'tang_lao_g2'];
    if (age === 'trung') return high
      ? ['v12_tang_nam_4', 'v12_tang_nam_5', 'v12_tang_nam_6', 'v12_tang_nam_7', 'v10_ct_nam_trung_9', 'v10_tang_ni_3', 'v10_tang_ni_2']
      : ['v12_tang_nam_4', 'v12_tang_nam_5', 'v12_tang_nam_6', 'v10_tang_ni_2', 'v10_tang_ni_4', 'v10_tang_ni_5', 'tang_nam_1'];
    return ['v12_tang_nam_2', 'v12_tang_nam_3', 'v12_tang_nam_5', 'v12_tang_nam_1', 'v10_tang_ni_1', 'v10_tang_ni_5', 'tang_nam_1', 'tang_nam_g1', 'v12_tang_nam_4'];
  }

  if (cls === 'am_sat') {
    if (gender === 'nam') return age === 'lao' ? ['v10_laoto_nam_5', 'nam_ma_lao_g5'] : ['v10_he_nam_9', 'am_sat_nam_1', 'nam_amsat_g1', 'nm2_6'];
    return age === 'lao' ? ['v10_laoto_nu_2', 'nu_lao_1'] : ['v10_he_nu_8', 'amsat_nu_g8', 'nu2_5', 'ma_nu_1', 'nu2_2'];
  }

  if (cls === 'ngu_thu') {
    if (gender === 'nu') {
      if (age === 'tre') return high ? ['v10_ct_nu_tre_8', 'ngu_thu_nu_1', 'ngulinh_nu_g4'] : ['v10_he_nu_7', 'ngu_thu_nu_1', 'ngulinh_nu_g4', 'nu2_2'];
      return ['nt2_4', 'nu_trung_g3', 'nu_trung_1'];
    }
    return age === 'tre' ? ['v10_he_nam_8', 'nam_ngulinh_g1', 'ngulinh_nam_g5', 'nam_tre_3'] : ['nam_vo_g3', 'nam_tho_g7', 'nm2_5'];
  }

  if (cls === 'dan') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_3', 'v10_ct_nu_trung_4', 'nu_lao_g5', 'nu_lao_1'];
      if (age === 'trung') return ['v10_ct_nu_trung_4', 'nt2_7', 'nt2_9', 'nu_trung_g8', 'df_hh_7'];
      return high ? ['v10_ct_nu_tre_5', 'dan_nu_1', 'nu_dan_g1', 'nu2_6'] : ['v10_tantu_nu_4', 'dan_nu_1', 'nu_dan_g1', 'nu2_6', 'nu_dao_g1'];
    }
    if (age === 'lao') return ['v10_laoto_nam_3', 'ct_dan_ton_lao', 'df_lao_9', 'nam_lao_g2', 'nam_lao_2'];
    if (age === 'trung') return high ? ['v10_ct_nam_trung_7', 'nam_dao_trung_g9', 'nm2_7'] : ['df_nam_6', 'nm2_7', 'nam_dao_trung_g9'];
    return high ? ['v10_ct_nam_tre_6', 'nam_dan_g1', 'nm2_4'] : ['v10_tantu_nam_4', 'nam_dan_g1', 'nam_tre_2', 'nm2_4'];
  }

  if (cls === 'bang') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_4', 'nu_lao_g6'];
      if (age === 'trung') return ['v10_ct_nu_trung_3', 'ct_bang_hoang_nu', 'nt2_5', 'nu_trung_g3'];
      return high ? ['v10_ct_nu_tre_2', 'ct_bang_hoang_nu', 'tien_nu_g9', 'nu_bang_g1'] : ['v10_he_nu_1', 'nu_bang_g1', 'nu2_3', 'nu_tre_3'];
    }
    if (age === 'lao') return ['v10_laoto_nam_1', 'nam_lao_g1'];
    return age === 'tre'
      ? (high ? ['v10_ct_nam_tre_4', 'nm2_1', 'v10_he_nam_1'] : ['v10_he_nam_1', 'nm2_1', 'nam_phap_g1'])
      : ['nam_kiem_trung_g4', 'nam_trung_g1'];
  }

  if (cls === 'loi') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_8', 'nu_lao_g6'];
      if (age === 'trung') return ['nt2_1', 'nt2_5', 'nu_trung_g1', 'nu_trung_1'];
      return high ? ['v10_ct_nu_tre_3', 'v10_he_nu_2', 'nu_loi_g1'] : ['v10_he_nu_2', 'nu_loi_g1', 'nu2_9', 'nu2_5'];
    }
    if (age === 'lao') return ['v10_laoto_nam_7', 'nam_lao_g1'];
    if (age === 'trung') return ['v10_ct_nam_trung_4', 'ct_loi_de_nam', 'nam_trung_1'];
    return high ? ['v10_ct_nam_tre_2', 'v10_he_nam_2', 'nam_quy_g1', 'nm2_1'] : ['v10_he_nam_2', 'nam_tre_1', 'nm2_8'];
  }

  if (cls === 'hoa') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_9', 'nu_quy_lao_g8'];
      if (age === 'trung') return ['nt2_3', 'nt2_6', 'nu_trung_g4', 'v10_ct_nu_trung_9'];
      return high ? ['v10_ct_nu_tre_4', 'v10_he_nu_3', 'nu_hoa_g1', 'nu_tre_2'] : ['v10_he_nu_3', 'v10_tantu_nu_9', 'nu_tre_2', 'nu_hoa_g1', 'nu2_1'];
    }
    if (age === 'lao') return ['v10_laoto_nam_8', 'nam_lao_1'];
    if (age === 'trung') return ['v10_ct_nam_trung_3', 'nam_quy_trung_g5', 'nam_trung_1'];
    return high ? ['v10_ct_nam_tre_3', 'v10_he_nam_3', 'nam_hoa_g1'] : ['v10_he_nam_3', 'v10_tantu_nam_8', 'nam_hoa_g1', 'nm2_8'];
  }

  if (cls === 'cam') {
    if (gender === 'nu') {
      if (age === 'trung') return ['nt2_1', 'nt2_7', 'nu_trung_g6'];
      return high ? ['v10_ct_nu_tre_7', 'nu_cam_g1', 'dao_lu_nu_1'] : ['v10_he_nu_5', 'nu_cam_g1', 'nu2_3', 'nu_tre_3'];
    }
    return ['v10_he_nam_5', 'ct_cam_ma_nam', 'nm2_4', 'nam_tre_2', 'nam_phap_g1'];
  }

  if (cls === 'tran') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_8', 'nu_lao_g6'];
      if (age === 'trung') return ['v10_ct_nu_trung_8', 'nt2_8', 'nt2_5', 'nu_trung_g9'];
      return high ? ['v10_ct_nu_tre_6', 'v10_he_nu_4', 'nu_tran_g1'] : ['v10_he_nu_4', 'v10_tantu_nu_5', 'nu_tran_g1', 'nu2_9', 'nu_dao_g1'];
    }
    if (age === 'lao') return ['v10_laoto_nam_4', 'nam_lao_1', 'nam_lao_g1'];
    if (age === 'trung') return ['ct_tran_de_nam', 'nm2_7', 'nm2_9', 'nam_dao_trung_g9'];
    return high ? ['v10_ct_nam_tre_7', 'ct_tran_de_nam', 'v10_he_nam_4'] : ['v10_he_nam_4', 'v10_tantu_nam_5', 'nm2_3', 'nm2_4', 'nam_phap_g1'];
  }

  if (cls === 'kiem') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_2', 'df_lao_4', 'nu_lao_1', 'nu_lao_g6'];
      if (age === 'trung') return ['v10_ct_nu_trung_2', 'df_lao_4', 'nt2_8', 'nu_trung_1', 'nu_trung_g9'];
      return high
        ? ['v10_ct_nu_tre_1', 'ct_kiem_tien_nu', 'nu2_5', 'nu_kiem_g1', 'nu_kiem_g2']
        : ['v10_tantu_nu_3', 'v8_dao_co_ngan_nu', 'nu_tre_1', 'nu_kiem_g1', 'nu_kiem_g2', 'nu2_8', 'df_nu_2', 'df_nu_6'];
    }
    if (age === 'lao') return ['v10_laoto_nam_1', 'df_lao_6', 'nam_kiem_lao_g3', 'nam_lao_1'];
    if (age === 'trung') return ['v10_ct_nam_trung_2', 'nam_kiem_trung_g4', 'v8_kiem_mu_nam', 'nam_trung_1'];
    return high
      ? ['v10_ct_nam_tre_1', 'nm2_1', 'nam_kiem_g1', 'nam_tre_1']
      : ['v10_tantu_nam_3', 'df_nam_4', 'df_nam_5', 'nam_tre_1', 'nam_kiem_g1', 'nm2_6', 'nm2_8'];
  }

  if (cls === 'phap') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_laoto_nu_1', 'nu_lao_g6', 'nu_lao_1'];
      if (age === 'trung') return ['v10_ct_nu_trung_1', 'nt2_5', 'nt2_1', 'nu_trung_g6', 'nu_trung_1'];
      return high
        ? ['v10_ct_nu_tre_9', 'tien_nu_g9', 'v10_hh_dl_3', 'nu_dao_g1', 'nu2_9']
        : ['v10_tantu_nu_1', 'v10_tantu_nu_8', 'v10_he_nu_9', 'nu_tre_3', 'nu2_3', 'nu_dao_g1'];
    }
    if (age === 'lao') return ['v10_laoto_nam_2', 'v10_ct_nam_tre_5', 'nam_lao_g1', 'nam_lao_1'];
    if (age === 'trung') return ['v10_ct_nam_trung_1', 'nam_dao_trung_g9', 'nm2_9', 'nam_trung_g1'];
    return high
      ? ['v10_ct_nam_tre_1', 'v10_hh_dl_8', 'nam_quy_g1', 'nam_phap_g1']
      : ['v10_tantu_nam_1', 'v10_tantu_nam_9', 'nam_tre_2', 'nam_phap_g1', 'nm2_4'];
  }

  if (cls === 'the_tu') {
    if (gender === 'nam') {
      if (age === 'lao') return ['v10_laoto_nam_9', 'nam_kiem_lao_g3'];
      if (age === 'trung') return high ? ['v10_ct_nam_trung_8', 'ct_the_tu_nam', 'nm2_5', 'nam_vo_g3'] : ['df_nam_3', 'df_lao_7', 'nm2_5', 'nam_vo_g3', 'nam_tho_g7'];
      return high ? ['v10_ct_nam_tre_9', 'ct_the_tu_nam', 'nam_the_g1', 'nm2_5'] : ['v10_tantu_nam_6', 'nam_tre_3', 'nam_the_g1', 'df_nam_3', 'nm2_8'];
    }
    return age === 'tre' ? ['v10_tantu_nu_6', 'df_nu_3', 'df_nu_6', 'nu2_2', 'nu2_1', 'nu2_8', 'nu_kiem_g2'] : ['df_lao_4', 'nt2_8', 'nu_trung_g9', 'nu_trung_1'];
  }

  if (cls === 'thuong') {
    if (gender === 'nu') {
      if (age === 'lao') return ['v10_pham_nu_lao_5', 'v10_pham_nu_lao_9', 'df_lao_5', 'nu_quy_lao_g8'];
      if (age === 'trung') return ['v10_pham_nu_trung_2', 'v10_pham_nu_trung_3', 'v10_pham_nu_trung_6', 'v10_pham_nu_trung_7', 'df_hh_3', 'nu_trung_g2', 'nu_trung_g7'];
      return ['v10_pham_nu_tre_2', 'v10_pham_nu_tre_6', 'v10_pham_nu_tre_7', 'v10_dl_sexy_7'];
    }
    if (age === 'lao') return ['v10_pham_nam_lao_6', 'df_lao_1', 'nam_thuong_lao_g4'];
    if (age === 'trung') return ['v10_pham_nam_trung_1', 'v10_pham_nam_trung_5', 'df_nam_2', 'nm2_7', 'nam_trung_2', 'nam_trung_g2'];
    return ['v10_pham_nam_tre_5', 'v10_pham_nam_tre_9', 'df_nam_1', 'nm2_2', 'nm2_4'];
  }

  if (cls === 'quan') {
    if (gender === 'nu') return ['v10_ct_nu_trung_9', 'nt2_1', 'nt2_3', 'nt2_4', 'nt2_5', 'nt2_9', 'nu_trung_1', 'nu_trung_g3', 'nu_trung_g4'];
    if (age === 'lao') return ['df_lao_1', 'nam_lao_g1', 'nam_thuong_lao_g4'];
    if (age === 'tre') return ['v10_pham_nam_tre_7', 'v10_pham_nam_tre_4', 'nam_quy_g1'];
    return ['v10_pham_nam_trung_4', 'v10_pham_nam_trung_8', 'nam_quan_g6', 'df_lao_2', 'nam_trung_g1'];
  }

  if (cls === 'tho') {
    if (gender === 'nam') {
      if (age === 'lao') return ['v10_pham_nam_lao_7', 'v10_pham_nam_lao_8'];
      if (age === 'tre') return ['v10_pham_nam_tre_6', 'v10_pham_nam_tre_3'];
      return ['v10_pham_nam_trung_2', 'df_lao_7', 'df_nam_3', 'nam_tho_g7', 'nm2_5'];
    }
    return ['v10_pham_nu_tre_3', 'v10_pham_nu_trung_2', 'nu_trung_2'];
  }

  return null;
}

function detectRealmTier(ctxText) {
  const raw = stripVi(ctxText || '');
  if (!raw) return -1;
  const parseStr = (s) => {
    if (/\b(luyen hu|hop the|dai thua|do kiep|chan tien)\b/.test(s)) return 6;
    if (/\bhoa than\b/.test(s)) return 5;
    if (/\bnguyen anh\b/.test(s)) return 4;
    if (/\b(ket dan|kim dan)\b/.test(s)) return 3;
    if (/\btruc co\b/.test(s)) return 2;
    if (/\bluyen khi\b/.test(s)) return 1;
    if (/\bpham nhan\b/.test(s)) return 0;
    return -1;
  };
  // Ưu tiên tuyệt đối dòng "Cảnh giới: ..." nếu có để không bao giờ bị tên tông môn/địa danh làm sai cảnh giới!
  const lines = raw.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    if (/^canh gioi\b/.test(lines[i])) {
      const r1 = parseStr(lines[i]);
      if (r1 >= 0) return r1;
      if (i + 1 < lines.length) {
        const r2 = parseStr(lines[i + 1]);
        if (r2 >= 0) return r2;
      }
    }
  }
  return parseStr(raw);
}

function detectExplicitAge(ctxText) {
  const t = stripVi(ctxText || '');
  if (!t) return null;
  const m = t.match(/\btuoi\s*:?\s*(\d{1,5})\b/);
  return m ? parseInt(m[1], 10) : null;
}

function guessGenderFromName(npcName) {
  if (!npcName) return null;
  const parts = npcName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return null;
  const last = parts[parts.length - 1];
  if (parts.length >= 2 && parts.slice(1).includes('thi')) return 'nu';
  const femaleEnds = new Set([
    'lan', 'mai', 'cuc', 'truc', 'dao', 'hoa', 'lien', 'huong', 'ngoc', 'tuyet',
    'nhung', 'tram', 'diep', 'nhi', 'linh', 'my', 'nga', 'yen', 'van', 'thu',
    'xuan', 'ha', 'chi', 'hanh', 'thuy', 'uyen', 'vy', 'nhu', 'nguyet', 'oanh',
    'quynh', 'suong', 'thao', 'trinh', 'tu', 'khanh', 'nha', 'phuong', 'diem',
    'bich', 'ngan', 'huyen', 'chau', 'hang', 'duyen', 'anh', 'dung', 'loan', 'le',
  ]);
  const maleEnds = new Set([
    'cuong', 'hung', 'dung', 'manh', 'long', 'ho', 'bao', 'phong', 'vu', 'kiet',
    'huy', 'khoi', 'minh', 'nam', 'bac', 'dong', 'son', 'hai', 'binh', 'duc',
    'thinh', 'tri', 'tin', 'nghia', 'nhan', 'quang', 'tuan', 'khai', 'kien',
    'thong', 'dat', 'phat', 'loc', 'tai', 'thang', 'toan', 'trung', 'vinh', 'tien',
  ]);
  if (femaleEnds.has(last)) return 'nu';
  if (maleEnds.has(last)) return 'nam';
  return null;
}

function detectGender(parts, ctxText, npcName) {
  const clean = sanitizeNpcContext(ctxText || '');
  const t = stripVi(clean);
  // Ưu tiên 1: Giới tính tường minh từ stateNpc hoặc UI
  if (/(?:[·•|]\s*nu\b|\bgioi tinh\s*:?\s*nu\b)/.test(t)) return 'nu';
  if (/(?:[·•|]\s*nam\b|\bgioi tinh\s*:?\s*nam\b)/.test(t)) return 'nam';
  // Ưu tiên 2: Bám trực tiếp file ảnh gốc của game (đồng nhất 100% ngoài danh sách & popup)
  if (parts.includes('nu')) return 'nu';
  if (parts.includes('nam')) return 'nam';
  // Ưu tiên 3: Từ khóa giới tính trong nhãn vai trò
  if (/\b(lao ba|ba lao|phu nhan|co nuong|tien tu|ni co|su co|su thai|yeu hau|tieu thu|be gai|thon nu|nha hoan|nu tu|nu de tu|thanh nu|dao co|ma nu|yeu nu|y ba|ba mai|ba chu)\b/.test(t)) return 'nu';
  if (/\b(lao gia|lao ong|ong lao|cong tu|vo tang|hoa thuong|phuong truong|dao si|dao truong|be trai|thieu nien|tieu tu|nam tu|nam de tu|thu sinh|tieu nhi|tieu phu|ngu phu|nong phu|tho ren|tho moc|bo khoai|bo dau|tuong quan|su huynh|su de|ong chu|ly truong)\b/.test(t)) return 'nam';
  // Ưu tiên 4: Đoán từ tên riêng cho NPC sự kiện không ghi giới tính
  const byName = guessGenderFromName(npcName);
  if (byName) return byName;
  return 'nam';
}

const YOUTH_PILL_RE = /(?:hoi[_ ]nhan|duong[_ ]nhan|dinh[_ ]nhan|tru[_ ]nhan|dung nhan tre lai|tre lai nhu xua|giu mai dung nhan|thanh xuan vinh tru)/;

function detectYouthPillInState(stateNpc, ctxText) {
  if (ctxText && YOUTH_PILL_RE.test(stripVi(ctxText))) return true;
  if (!stateNpc || typeof stateNpc !== 'object') return false;
  for (const k of ['dinhNhan', 'hoiNhan', 'duongNhan', 'truNhan', 'dungNhan', 'tuoiNhan', 'youthLock', 'rejuvenated']) {
    if (stateNpc[k]) return true;
  }
  const annals = stateNpc.annals || stateNpc.bienNien || stateNpc.effects || stateNpc.buffs || stateNpc.status;
  if (Array.isArray(annals)) {
    for (let i = 0; i < annals.length; i++) {
      const item = annals[i];
      const s = typeof item === 'string' ? item : JSON.stringify(item || '');
      if (YOUTH_PILL_RE.test(stripVi(s))) return true;
    }
  }
  return false;
}


// v1.0.18: bộ "Semi-realistic xianxia manhua" là bộ chân dung duy nhất (ui/faces). 47 mặt riêng của bộ này (không có trong CATALOG cũ)
// + 2 mặt mà ảnh manhua khác giới với mặt gốc cùng mã (nam_kiem_trung_g4 → nữ kiếm tu, yt_quy_lao_1 → bà lão Quy tộc).
// Thuộc tính gắn sau khi xem từng ảnh: g giới, t tuổi (tre / trung / lao), y loài yêu (rỗng = người), c nhóm hệ / nghề được vào bể,
// hh = hợp hoan / ma nữ (phàm nhân không nhận), tang = tăng / ni.
const MH_EXTRA = {
  nam_kiem_trung_g4: { g: 'nu', t: 'trung', y: '', c: ['kiem'], hh: false, tang: false }, // ảnh manhua: nữ kiếm tu tóc trắng tết bím
  yt_quy_lao_1: { g: 'nu', t: 'lao', y: 'quy', c: [], hh: false, tang: false }, // ảnh manhua: bà lão Quy tộc trùm khăn tím
  mh_amethyst_xianxia_sorceress_portrait_10: { g: 'nu', t: 'trung', y: '', c: ['ma','hop_hoan'], hh: true, tang: false }, // Amethyst Xianxia Sorceress Portrait-10
  mh_ancient_turtle_spirit_sage_18: { g: 'nam', t: 'lao', y: 'quy', c: [], hh: false, tang: false }, // Ancient Turtle Spirit Sage-18
  mh_aquamarine_merfolk_sea_queen_portrait_6: { g: 'nu', t: 'trung', y: 'giao', c: [], hh: false, tang: false }, // Aquamarine Merfolk Sea Queen Portrait-6
  mh_aubergine_topknot_demon_cultivator_3: { g: 'nam', t: 'trung', y: '', c: ['ma'], hh: false, tang: false }, // Aubergine Topknot Demon Cultivator-3
  mh_blind_elder_swordmaster_portrait_11: { g: 'nam', t: 'lao', y: '', c: ['kiem'], hh: false, tang: false }, // Blind elder swordmaster portrait-11
  mh_crimson_and_gold_hehuan_priestess_11: { g: 'nu', t: 'trung', y: '', c: ['hop_hoan'], hh: true, tang: false }, // Crimson and Gold Hehuan Priestess-11
  mh_crimson_crowned_nine_tailed_fox_empress_1: { g: 'nu', t: 'trung', y: 'ho', c: [], hh: false, tang: false }, // Crimson-crowned nine-tailed fox empress-1
  mh_cyan_eyed_ghost_cultivator_4: { g: 'nam', t: 'tre', y: '', c: ['quy'], hh: false, tang: false }, // Cyan-Eyed Ghost Cultivator-4
  mh_delighted_jade_rabbit_immortal_6: { g: 'nu', t: 'tre', y: 'tho', c: [], hh: false, tang: false }, // Delighted jade rabbit immortal-6
  mh_elegant_jade_rabbit_immortal_12: { g: 'nu', t: 'tre', y: 'tho', c: [], hh: false, tang: false }, // Elegant jade rabbit immortal-12
  mh_emerald_eyed_spirit_cat_courtier_5: { g: 'nu', t: 'tre', y: 'mieu', c: [], hh: false, tang: false }, // Emerald-Eyed Spirit Cat Courtier-5
  mh_freckled_deer_spirit_portrait_14: { g: 'nu', t: 'tre', y: 'loc', c: [], hh: false, tang: false }, // Freckled Deer Spirit Portrait-14
  mh_garnet_clad_sword_cultivator_12: { g: 'nam', t: 'trung', y: '', c: ['kiem'], hh: false, tang: false }, // Garnet-clad sword cultivator-12
  mh_golden_roc_spirit_portrait_19: { g: 'nam', t: 'lao', y: 'dieu', c: [], hh: false, tang: false }, // Golden Roc Spirit Portrait-19
  mh_heterochromic_calico_cat_spirit_22: { g: 'nu', t: 'tre', y: 'mieu', c: [], hh: false, tang: false }, // Heterochromic Calico Cat Spirit-22
  mh_indigo_veiled_elder_ghost_cultivator_2: { g: 'nu', t: 'lao', y: '', c: ['quy'], hh: false, tang: false }, // Indigo-Veiled Elder Ghost Cultivator-2
  mh_jade_poison_consort_portrait_8: { g: 'nu', t: 'trung', y: '', c: ['doc'], hh: true, tang: false }, // Jade Poison Consort Portrait-8
  mh_jade_poison_consorts_defiant_portrait_7: { g: 'nu', t: 'trung', y: '', c: ['doc'], hh: true, tang: false }, // Jade poison consort’s defiant portrait-7
  mh_jade_serpent_enchantress_portrait_9: { g: 'nu', t: 'tre', y: 'xa', c: [], hh: false, tang: false }, // Jade serpent enchantress portrait-9
  mh_jade_eyed_panther_spirit_13: { g: 'nam', t: 'tre', y: 'bao', c: [], hh: false, tang: false }, // Jade-eyed panther spirit-13
  mh_jade_horned_water_dragon_spirit_17: { g: 'nu', t: 'tre', y: 'giao', c: [], hh: false, tang: false }, // Jade-horned water dragon spirit-17
  mh_laughing_fire_fox_in_profile_8: { g: 'nu', t: 'tre', y: 'ho', c: [], hh: false, tang: false }, // Laughing Fire Fox in Profile-8
  mh_mischievous_hehuan_priestess_in_scarlet_and_amber_10: { g: 'nu', t: 'tre', y: '', c: ['hop_hoan'], hh: true, tang: false }, // Mischievous Hehuan Priestess in Scarlet and Amber-10
  mh_nine_tailed_queen_in_red_silk_1: { g: 'nu', t: 'trung', y: 'ho', c: [], hh: false, tang: false }, // Nine-Tailed Queen in Red Silk-1
  mh_pearl_wrapped_sea_queen_9: { g: 'nu', t: 'trung', y: 'giao', c: [], hh: false, tang: false }, // Pearl-Wrapped Sea Queen-9
  mh_phoenix_empress_with_auburn_crown_7: { g: 'nu', t: 'trung', y: 'dieu', c: [], hh: false, tang: false }, // Phoenix Empress with Auburn Crown-7
  mh_resolute_bald_martial_monk_avatar_9: { g: 'nam', t: 'trung', y: '', c: ['tang'], hh: false, tang: true }, // Resolute Bald Martial Monk Avatar-9
  mh_russet_fox_spirit_portrait_15: { g: 'nam', t: 'tre', y: 'ho', c: [], hh: false, tang: false }, // Russet Fox Spirit Portrait-15
  mh_russet_fox_spirit_in_silk_4: { g: 'nu', t: 'tre', y: 'ho', c: [], hh: false, tang: false }, // Russet Fox Spirit in Silk-4
  mh_saffron_robed_buddhist_pilgrim_portrait_8: { g: 'nam', t: 'tre', y: '', c: ['tang'], hh: false, tang: true }, // Saffron-robed Buddhist pilgrim portrait-8
  mh_serene_buddhist_nun_avatar_10: { g: 'nu', t: 'tre', y: '', c: ['ni','tang'], hh: false, tang: true }, // Serene Buddhist Nun Avatar-10
  mh_silver_wolf_queen_portrait_2: { g: 'nu', t: 'trung', y: 'lang', c: [], hh: false, tang: false }, // Silver Wolf Queen Portrait-2
  mh_silver_wolf_queen_in_violet_velvet_2: { g: 'nu', t: 'trung', y: 'lang', c: [], hh: false, tang: false }, // Silver Wolf Queen in Violet Velvet-2
  mh_silver_braided_serpent_elder_20: { g: 'nam', t: 'lao', y: 'xa', c: [], hh: false, tang: false }, // Silver-Braided Serpent Elder-20
  mh_silver_eared_wolf_king_portrait_21: { g: 'nam', t: 'trung', y: 'lang', c: [], hh: false, tang: false }, // Silver-Eared Wolf King Portrait-21
  mh_sinister_crimson_cultivator_portrait_7: { g: 'nu', t: 'trung', y: '', c: ['ma'], hh: true, tang: false }, // Sinister Crimson Cultivator Portrait-7
  mh_smiling_blue_robed_sword_cultivator_1: { g: 'nam', t: 'tre', y: '', c: ['kiem'], hh: false, tang: false }, // Smiling Blue-Robed Sword Cultivator-1
  mh_smirking_jade_serpent_enchantress_5: { g: 'nu', t: 'tre', y: 'xa', c: [], hh: false, tang: false }, // Smirking Jade Serpent Enchantress-5
  mh_snow_leopard_guard_over_her_shoulder_3: { g: 'nu', t: 'tre', y: 'bao', c: [], hh: false, tang: false }, // Snow Leopard Guard Over Her Shoulder-3
  mh_steel_haired_snow_leopard_general_3: { g: 'nu', t: 'trung', y: 'bao', c: [], hh: false, tang: false }, // Steel-haired snow leopard general-3
  mh_stern_phoenix_empress_in_flame_red_cape_12: { g: 'nu', t: 'trung', y: 'dieu', c: [], hh: false, tang: false }, // Stern phoenix empress in flame-red cape-12
  mh_teal_peacock_spirit_portrait: { g: 'nu', t: 'tre', y: 'dieu', c: [], hh: false, tang: false }, // Teal Peacock Spirit Portrait
  mh_veiled_amethyst_sorceress_in_profile_11: { g: 'nu', t: 'trung', y: '', c: ['ma','hop_hoan'], hh: true, tang: false }, // Veiled Amethyst Sorceress in Profile-11
  mh_weathered_saffron_monk_portrait_5: { g: 'nam', t: 'lao', y: '', c: ['tang'], hh: false, tang: true }, // Weathered Saffron Monk Portrait-5
  mh_white_tiger_spirit_portrait_16: { g: 'nu', t: 'tre', y: 'ho_cop', c: [], hh: false, tang: false }, // White tiger spirit portrait-16
  mh_white_braided_sword_cultivator_6: { g: 'nu', t: 'trung', y: '', c: ['kiem'], hh: false, tang: false }, // White-Braided Sword Cultivator-6
  mh_winking_emerald_cat_woman_in_jade_silk_4: { g: 'nu', t: 'tre', y: 'mieu', c: [], hh: false, tang: false }, // Winking Emerald Cat Woman in Jade Silk-4
};
let _styleManhua = true; // v1.0.18: chỉ còn một bộ chân dung

// v1.1.0: bộ mặt mới (375 ảnh, cùng phong cách manhua). Thuộc tính đọc thẳng từ tên file, không khai tay:
//   <hệ>_<giới>_<tuổi>_<n> · pham_<nghề>_<giới>_<tuổi>_<n> · yt_<tộc>_<giới>_<tuổi>_<n>
// Thêm ảnh mới đúng mẫu tên vào ui/faces rồi thêm tên vào chuỗi dưới (cong-cu/nhap_anh.py in sẵn) là tự vào đúng bể.
const MAT_MOI_DS = 'am_sat_nam_lao_1 am_sat_nam_tre_1 am_sat_nam_tre_2 am_sat_nam_tre_3 am_sat_nam_tre_4 am_sat_nam_trung_1 am_sat_nam_trung_2 am_sat_nu_lao_1 am_sat_nu_tre_1 am_sat_nu_tre_2 am_sat_nu_tre_3 am_sat_nu_tre_4 am_sat_nu_trung_1 am_sat_nu_trung_2 bang_nam_lao_1 bang_nam_tre_1 bang_nam_tre_2 bang_nam_tre_3 bang_nam_tre_4 bang_nam_trung_1 bang_nam_trung_2 bang_nu_lao_1 bang_nu_tre_1 bang_nu_tre_2 bang_nu_tre_3 bang_nu_tre_4 bang_nu_trung_1 bang_nu_trung_2 dan_nam_lao_1 dan_nam_tre_1 dan_nam_tre_2 dan_nam_tre_3 dan_nam_tre_4 dan_nam_trung_1 dan_nam_trung_2 dan_nu_lao_1 dan_nu_tre_1 dan_nu_tre_2 dan_nu_tre_3 dan_nu_tre_4 dan_nu_trung_1 dan_nu_trung_2 doc_nam_lao_1 doc_nam_tre_1 doc_nam_tre_2 doc_nam_tre_3 doc_nam_tre_4 doc_nam_trung_1 doc_nam_trung_2 doc_nu_lao_1 doc_nu_tre_1 doc_nu_tre_2 doc_nu_tre_3 doc_nu_tre_4 doc_nu_trung_1 doc_nu_trung_2 hoa_nam_lao_1 hoa_nam_tre_1 hoa_nam_tre_2 hoa_nam_tre_3 hoa_nam_tre_4 hoa_nam_trung_1 hoa_nam_trung_2 hoa_nu_lao_1 hoa_nu_tre_1 hoa_nu_tre_2 hoa_nu_tre_3 hoa_nu_tre_4 hoa_nu_trung_1 hoa_nu_trung_2 hoa_than_nam_lao_1 hoa_than_nam_lao_2 hoa_than_nam_lao_3 hoa_than_nam_lao_4 hoa_than_nam_tre_1 hoa_than_nam_tre_2 hoa_than_nam_tre_3 hoa_than_nam_tre_4 hoa_than_nam_trung_1 hoa_than_nam_trung_2 hoa_than_nam_trung_3 hoa_than_nam_trung_4 hoa_than_nu_lao_1 hoa_than_nu_lao_2 hoa_than_nu_lao_3 hoa_than_nu_lao_4 hoa_than_nu_tre_1 hoa_than_nu_tre_2 hoa_than_nu_tre_3 hoa_than_nu_tre_4 hoa_than_nu_trung_1 hoa_than_nu_trung_2 hoa_than_nu_trung_3 hoa_than_nu_trung_4 hop_hoan_nam_lao_1 hop_hoan_nam_lao_2 hop_hoan_nam_trung_1 hop_hoan_nam_trung_2 hop_hoan_nam_trung_3 hop_hoan_nam_trung_4 hop_hoan_nu_trung_1 hop_hoan_nu_trung_2 hop_hoan_nu_trung_3 hop_hoan_nu_trung_4 khi_nam_lao_1 khi_nam_lao_2 khi_nam_lao_3 khi_nam_tre_1 khi_nam_tre_2 khi_nam_tre_3 khi_nam_tre_4 khi_nam_tre_5 khi_nam_tre_6 khi_nam_trung_1 khi_nam_trung_2 khi_nam_trung_3 khi_nam_trung_4 khi_nu_lao_1 khi_nu_lao_2 khi_nu_lao_3 khi_nu_tre_1 khi_nu_tre_2 khi_nu_tre_3 khi_nu_tre_4 khi_nu_tre_5 khi_nu_tre_6 khi_nu_trung_1 khi_nu_trung_2 khi_nu_trung_3 khi_nu_trung_4 khoi_loi_nam_lao_1 khoi_loi_nam_lao_2 khoi_loi_nam_tre_1 khoi_loi_nam_tre_2 khoi_loi_nam_trung_1 khoi_loi_nam_trung_2 khoi_loi_nu_lao_1 khoi_loi_nu_lao_2 khoi_loi_nu_tre_1 khoi_loi_nu_tre_2 khoi_loi_nu_trung_1 khoi_loi_nu_trung_2 kiem_nam_lao_1 kiem_nam_tre_1 kiem_nam_tre_2 kiem_nam_tre_3 kiem_nam_tre_4 kiem_nam_trung_1 kiem_nam_trung_2 kiem_nu_lao_1 kiem_nu_tre_1 kiem_nu_tre_2 kiem_nu_tre_3 kiem_nu_tre_4 kiem_nu_trung_1 kiem_nu_trung_2 loi_nam_lao_1 loi_nam_tre_1 loi_nam_tre_2 loi_nam_tre_3 loi_nam_tre_4 loi_nam_trung_1 loi_nam_trung_2 loi_nu_lao_1 loi_nu_tre_1 loi_nu_tre_2 loi_nu_tre_3 loi_nu_tre_4 loi_nu_trung_1 loi_nu_trung_2 ma_nam_lao_1 ma_nam_tre_1 ma_nam_tre_2 ma_nam_tre_3 ma_nam_tre_4 ma_nam_trung_1 ma_nam_trung_2 ma_nu_lao_1 ma_nu_tre_1 ma_nu_tre_2 ma_nu_tre_3 ma_nu_tre_4 ma_nu_trung_1 ma_nu_trung_2 ngu_thu_nam_lao_1 ngu_thu_nam_tre_1 ngu_thu_nam_tre_2 ngu_thu_nam_tre_3 ngu_thu_nam_tre_4 ngu_thu_nam_trung_1 ngu_thu_nam_trung_2 ngu_thu_nu_lao_1 ngu_thu_nu_tre_1 ngu_thu_nu_tre_2 ngu_thu_nu_tre_3 ngu_thu_nu_tre_4 ngu_thu_nu_trung_1 ngu_thu_nu_trung_2 nhac_nam_lao_1 nhac_nam_tre_1 nhac_nam_tre_2 nhac_nam_tre_3 nhac_nam_tre_4 nhac_nam_trung_1 nhac_nam_trung_2 nhac_nu_lao_1 nhac_nu_tre_1 nhac_nu_tre_2 nhac_nu_tre_3 nhac_nu_tre_4 nhac_nu_trung_1 nhac_nu_trung_2 pham_duoc_nam_lao_1 pham_duoc_nam_lao_2 pham_duoc_nam_lao_3 pham_duoc_nam_tre_1 pham_duoc_nam_tre_2 pham_duoc_nam_tre_3 pham_duoc_nam_trung_1 pham_duoc_nam_trung_2 pham_duoc_nam_trung_3 pham_lao_dong_nam_lao_1 pham_lao_dong_nam_lao_2 pham_lao_dong_nam_lao_3 pham_lao_dong_nam_lao_4 pham_lao_dong_nam_tre_1 pham_lao_dong_nam_tre_2 pham_lao_dong_nam_tre_3 pham_lao_dong_nam_tre_4 pham_lao_dong_nam_trung_1 pham_lao_dong_nam_trung_2 pham_lao_dong_nam_trung_3 pham_lao_dong_nam_trung_4 pham_lao_dong_nu_lao_1 pham_lao_dong_nu_lao_2 pham_lao_dong_nu_lao_3 pham_lao_dong_nu_lao_4 pham_lao_dong_nu_tre_1 pham_lao_dong_nu_tre_2 pham_lao_dong_nu_tre_3 pham_lao_dong_nu_tre_4 pham_lao_dong_nu_trung_1 pham_lao_dong_nu_trung_2 pham_lao_dong_nu_trung_3 pham_lao_dong_nu_trung_4 pham_quan_nu_lao_1 pham_quan_nu_lao_2 pham_quan_nu_lao_3 pham_quan_nu_tre_1 pham_quan_nu_tre_2 pham_quan_nu_tre_3 pham_quan_nu_trung_1 pham_quan_nu_trung_2 pham_quan_nu_trung_3 pham_tho_nu_tre_1 pham_tho_nu_tre_2 pham_tho_nu_tre_3 pham_tho_nu_trung_1 pham_tho_nu_trung_2 pham_tho_nu_trung_3 phap_nam_lao_1 phap_nam_tre_1 phap_nam_tre_2 phap_nam_tre_3 phap_nam_tre_4 phap_nam_trung_1 phap_nam_trung_2 phap_nu_lao_1 phap_nu_tre_1 phap_nu_tre_2 phap_nu_tre_3 phap_nu_tre_4 phap_nu_trung_1 phap_nu_trung_2 phu_nam_lao_1 phu_nam_lao_2 phu_nam_tre_1 phu_nam_tre_2 phu_nam_trung_1 phu_nam_trung_2 phu_nu_lao_1 phu_nu_lao_2 phu_nu_tre_1 phu_nu_tre_2 phu_nu_trung_1 phu_nu_trung_2 quy_nam_lao_1 quy_nam_tre_1 quy_nam_tre_2 quy_nam_tre_3 quy_nam_tre_4 quy_nam_trung_1 quy_nam_trung_2 quy_nu_lao_1 quy_nu_tre_1 quy_nu_tre_2 quy_nu_tre_3 quy_nu_tre_4 quy_nu_trung_1 quy_nu_trung_2 the_nam_lao_1 the_nam_tre_1 the_nam_tre_2 the_nam_tre_3 the_nam_tre_4 the_nam_trung_1 the_nam_trung_2 the_nu_lao_1 the_nu_tre_1 the_nu_tre_2 the_nu_tre_3 the_nu_tre_4 the_nu_trung_1 the_nu_trung_2 tran_nam_lao_1 tran_nam_tre_1 tran_nam_tre_2 tran_nam_tre_3 tran_nam_tre_4 tran_nam_trung_1 tran_nam_trung_2 tran_nu_lao_1 tran_nu_tre_1 tran_nu_tre_2 tran_nu_tre_3 tran_nu_tre_4 tran_nu_trung_1 tran_nu_trung_2 yt_chu_nam_lao_1 yt_chu_nam_tre_1 yt_chu_nam_trung_1 yt_chu_nu_tre_1 yt_chu_nu_tre_2 yt_chu_nu_trung_1 yt_hac_nam_lao_1 yt_hac_nam_tre_1 yt_hac_nam_trung_1 yt_hac_nu_tre_1 yt_hac_nu_trung_1 yt_hat_nam_tre_1 yt_hat_nam_tre_2 yt_hat_nam_trung_1 yt_hat_nu_tre_1 yt_hat_nu_tre_2 yt_hat_nu_trung_1 yt_ho_cop_nam_tre_1 yt_ho_cop_nam_trung_1 yt_ho_cop_nu_tre_1 yt_ho_cop_nu_trung_1 yt_hung_nam_lao_1 yt_hung_nam_tre_1 yt_hung_nam_trung_1 yt_hung_nu_tre_1 yt_hung_nu_tre_2 yt_hung_nu_trung_1 yt_quy_nam_lao_1 yt_quy_nam_trung_1 yt_quy_nu_lao_1 yt_quy_nu_tre_1 yt_thiem_nam_lao_1 yt_thiem_nam_trung_1 yt_thiem_nu_tre_1 yt_thiem_nu_trung_1 yt_thu_nam_lao_1 yt_thu_nam_tre_1 yt_thu_nam_tre_2 yt_thu_nu_tre_1 yt_thu_nu_tre_2 yt_thu_nu_trung_1 yt_vien_nam_lao_1 yt_vien_nam_tre_1 yt_vien_nam_trung_1 yt_vien_nu_tre_1 yt_vien_nu_tre_2 yt_vien_nu_trung_1 yt_bang_nam_lao_1 yt_bang_nam_tre_1 yt_bang_nam_tre_2 yt_bang_nam_tre_3 yt_bang_nam_trung_1 yt_bang_nam_trung_2 yt_bang_nu_lao_1 yt_bang_nu_tre_1 yt_bang_nu_tre_2 yt_bang_nu_tre_3 yt_bang_nu_tre_4 yt_bang_nu_trung_1 yt_bang_nu_trung_2 yt_bang_nu_trung_3 yt_ung_nam_lao_1 yt_ung_nam_tre_1 yt_ung_nam_tre_2 yt_ung_nam_tre_3 yt_ung_nam_trung_1 yt_ung_nam_trung_2 yt_ung_nu_lao_1 yt_ung_nu_tre_1 yt_ung_nu_tre_2 yt_ung_nu_tre_3 yt_ung_nu_tre_4 yt_ung_nu_trung_1 yt_ung_nu_trung_2 yt_ung_nu_trung_3 yt_giao_nam_trung_7 yt_giao_nam_tre_7 yt_giao_nu_tre_7 yt_hac_nu_tre_7 yt_ho_cop_nam_tre_7 yt_ho_cop_nu_tre_7 yt_ho_nam_lao_7 yt_ho_nam_tre_7 yt_ho_nu_tre_7 yt_lang_nam_trung_7 yt_lang_nam_lao_7 yt_lang_nu_trung_7 yt_lang_nu_lao_7 yt_quy_nam_trung_7 yt_quy_nu_trung_7 yt_thiem_nam_tre_7 yt_thiem_nu_tre_7 yt_xa_nam_trung_7 yt_xa_nam_tre_7 yt_xa_nu_trung_7 yt_xa_nu_tre_7 yt_giao_nam_lao_1 yt_ngu_nam_tre_1 yt_ngu_nam_trung_1 yt_ngu_nam_lao_1 yt_ngu_nu_tre_1 yt_ngu_nu_trung_1 yt_ngu_nu_lao_1 yt_quy_nam_lao_2 yt_xa_nam_lao_1 yt_chu_nu_lao_1 yt_giao_nu_lao_1 yt_hac_nu_lao_1 yt_hat_nam_lao_1 yt_hat_nu_lao_1 yt_ho_cop_nam_lao_1 yt_ho_cop_nu_lao_1 yt_ho_nam_trung_1 yt_ho_nu_lao_1 hop_hoan_nam_tre_1 hop_hoan_nu_lao_1 yt_hung_nu_lao_1 yt_lang_nam_tre_1 yt_lang_nu_tre_1 pham_duoc_nu_lao_1 pham_duoc_nu_tre_1 pham_duoc_nu_trung_1 pham_quan_nam_lao_1 pham_quan_nam_tre_1 pham_quan_nam_trung_1 pham_tho_nam_tre_1 pham_tho_nam_trung_1 pham_tho_nu_lao_1 yt_quy_nam_tre_1 yt_thiem_nu_lao_1 yt_thu_nam_trung_1 yt_thu_nu_lao_1 yt_vien_nu_lao_1 yt_xa_nu_lao_1';
// tiền tố hệ của tên file → nhóm hệ của mod (nhac = Nhạc tu = 'cam', the = Thể tu = 'the_tu'; khi / phu / khoi_loi / hoa_than là bể mới)
const MAT_MOI_HE = { nhac: 'cam', the: 'the_tu' };
const MAT_MOI = new Map();
for (const id of MAT_MOI_DS.split(' ')) {
  const m = /^(.+)_(nam|nu)_(tre|trung|lao)_\d+$/.exec(id);
  if (!m) continue;
  const goc = m[1];
  const r = { g: m[2], t: m[3], he: '', nghe: '', toc: '' };
  if (goc.startsWith('pham_')) r.nghe = goc.slice(5);
  else if (goc.startsWith('yt_')) r.toc = goc.slice(3);
  else r.he = MAT_MOI_HE[goc] || goc;
  MAT_MOI.set(id, r);
}
function matMoiLoc(f) {
  const out = [];
  for (const [id, m] of MAT_MOI) if (f(m)) out.push(id);
  return out;
}
// Nhóm nghề phàm nhân của game (ảnh gốc pham.<nhóm>.<giới>.<tuổi>.<n>, content.personRoles[].chan_dung)
const NGHE_GAME = new Set(['lao_dong', 'thi_dan', 'quan', 'tho', 'duoc']);
const CLS_NGHE = { thuong: 'thi_dan', quan: 'quan', tho: 'tho', dan: 'duoc' };
// 54 mặt phàm nhân cũ xếp theo nghề (theo nhãn CATALOG)
const PHAM_NGHE_CU = (() => {
  const o = {};
  const gan = (nghe, ds) => { for (const x of ds.split(' ')) o[`v10_pham_${x}`] = nghe; };
  gan('lao_dong', 'nu_tre_1 nu_tre_5 nam_tre_1 nam_tre_2 nam_tre_3 nu_trung_5 nu_trung_9 nam_trung_3 nam_trung_6 nam_trung_9 nu_lao_1 nu_lao_4 nam_lao_1 nam_lao_2 nam_lao_3');
  gan('thi_dan', 'nu_tre_2 nu_tre_3 nu_tre_4 nu_tre_6 nu_tre_7 nu_tre_8 nam_tre_4 nam_tre_5 nam_tre_8 nam_tre_9 nu_trung_1 nu_trung_2 nu_trung_3 nu_trung_6 nu_trung_8 nam_trung_1 nam_trung_5 nam_trung_7 nu_lao_2 nu_lao_3 nu_lao_5 nu_lao_6 nu_lao_8 nu_lao_9 nam_lao_4 nam_lao_5 nam_lao_6 nam_lao_9');
  gan('quan', 'nam_tre_7 nam_trung_4 nam_trung_8');
  gan('tho', 'nam_tre_6 nam_trung_2 nam_lao_7 nam_lao_8');
  gan('duoc', 'nu_tre_9 nu_trung_4 nu_trung_7 nu_lao_7');
  return o;
})();

// ==================== v1.0.13: THUỘC TÍNH THẬT CỦA TỪNG MẶT + LỚP CHẶN CUỐI ====================
// Đã xem ảnh cả 528 mặt (cong-cu/ra-mat). Mọi bể mặt (theo hệ, theo nghề, Hóa Thần, dự phòng) đều phải qua locMatHopLe():
// đúng giới tính, trẻ con chỉ nhận mặt trẻ con, tăng / ni chỉ cho Phật môn (và Phật môn chỉ nhận tăng / ni), yêu chỉ cho yêu tộc,
// lão nhân nhận mặt già, người trẻ không nhận mặt già, phàm nhân không nhận mặt cao thủ / hợp hoan, cao thủ không nhận mặt phàm nhân.
const _MAT_TANG = new Set(['tang_lao_g2', 'tang_nam_1', 'tang_nam_g1', 'v10_ct_nam_trung_9', 'v10_tang_ni_1', 'v10_tang_ni_2', 'v10_tang_ni_3', 'v10_tang_ni_4', 'v10_tang_ni_5', 'v10_tang_ni_9', 'v10_tre_tu_nam_7',
  'v12_tang_nam_1', 'v12_tang_nam_2', 'v12_tang_nam_3', 'v12_tang_nam_4', 'v12_tang_nam_5', 'v12_tang_nam_6', 'v12_tang_nam_7', 'v12_tang_nam_8', 'v12_tang_nam_9']);
const _MAT_NI = new Set(['ni_nu_g3', 'nu_ni_lao_g9', 'v10_tang_ni_6', 'v10_tang_ni_7', 'v10_tang_ni_8',
  'v12_ni_nu_1', 'v12_ni_nu_2', 'v12_ni_nu_3', 'v12_ni_nu_4', 'v12_ni_nu_5', 'v12_ni_nu_6', 'v12_ni_nu_7', 'v12_ni_nu_8', 'v12_ni_nu_9']);
// mặt trông già (xem ảnh), ngoài nhóm "Lão giả & Lão bà" và phàm nhân *_lao_*
const _MAT_LAO_THEM = new Set(['v10_ct_nam_tre_5', 'v10_tang_ni_3', 'v10_tang_ni_4', 'v10_tang_ni_8', 'v10_tang_ni_9', 'tang_lao_g2', 'nu_ni_lao_g9',
  'v12_tang_nam_7', 'v12_tang_nam_8', 'v12_tang_nam_9', 'v12_ni_nu_7', 'v12_ni_nu_8', 'v12_ni_nu_9', 'v12_hoathan_nam_3', 'v12_hoathan_nam_5', 'v12_hoathan_nu_4',
  'v10_yt_tl_7', 'v10_yt_tl_8', 'v10_yt_tl_9', 'yt_quy_lao_1', 'yt_huyen_xa_lao', 'yt_thanh_khau_lao']);
// mặt nữ / nam mà tên tệp không nói rõ
const _MAT_NU_THEM = new Set(['v10_yt_tl_1', 'v10_yt_tl_2', 'v10_yt_tl_3', 'v10_hh_dl_1', 'v10_hh_dl_2', 'v10_hh_dl_3', 'v10_hh_dl_4', 'v10_hh_dl_5', 'v10_hh_dl_6', 'df_lao_4', 'df_lao_5', 'df_lao_8', 'ct_kiem_tien_nu',
  'v10_laoto_nu_1', 'v10_laoto_nu_2', 'v10_laoto_nu_3', 'v10_laoto_nu_4', 'v10_laoto_nu_5', 'v10_laoto_nu_6', 'v10_laoto_nu_7', 'v10_laoto_nu_8', 'v10_laoto_nu_9']);
const _MAT_NAM_THEM = new Set(['v10_yt_tl_4', 'v10_yt_tl_5', 'v10_yt_tl_6', 'v8_an_may_lao', 'ct_dan_ton_lao', 'yt_thanh_khau_lao', 'yt_lang_vuong_1', 'yt_ho_tuong_1', 'yt_quy_lao_1', 'yt_huyen_xa_lao', 'yt_kim_o_tre', 'v10_yt_tl_7', 'v10_yt_tl_8', 'v10_yt_tl_9', 'v10_hh_dl_7', 'v10_hh_dl_8', 'v10_hh_dl_9', 'v10_ma_quy_1', 'v10_ct_nam_tre_8', 'nam_quy_g1', 'df_lao_1', 'df_lao_2', 'df_lao_3', 'df_lao_6', 'df_lao_7', 'df_lao_9']);
const _MAT_CAT = new Map(CATALOG.map((c) => [c.id, c.cat]));
const _matInfoCache = new Map();
function thuocTinhMat(id) {
  if (_matInfoCache.has(id)) return _matInfoCache.get(id);
  const k = String(id || '');
  const mm = MAT_MOI.get(k);
  if (mm) {
    const info = {
      gioi: mm.g, treCon: false, lao: mm.t === 'lao', tang: false, yeu: Boolean(mm.toc),
      pham: Boolean(mm.nghe), caoThu: mm.he === 'hoa_than', hh: mm.he === 'hop_hoan' && mm.g === 'nu', loai: mm.toc, tuoi: mm.t,
    };
    _matInfoCache.set(id, info);
    return info;
  }
  const mh = MH_EXTRA[k];
  if (mh) {
    const info = { gioi: mh.g, treCon: false, lao: mh.t === 'lao', tang: Boolean(mh.tang), yeu: Boolean(mh.y), pham: false, caoThu: false, hh: Boolean(mh.hh), loai: mh.y || '' };
    _matInfoCache.set(id, info);
    return info;
  }
  const cat = _MAT_CAT.get(k) || '';
  let gioi = '';
  if (_MAT_NI.has(k) || _MAT_NU_THEM.has(k)) gioi = 'nu';
  else if (_MAT_TANG.has(k) || _MAT_NAM_THEM.has(k)) gioi = 'nam';
  else if (/(^|_)(nu|nt2|hh2|hh)(_|\d|$)|_nu_|_nu$|sexy|df_hh|df_nu|hop_hoan_nu|ma_nu|doc_nu|amsat_nu|tien_nu|dao_lu_nu|ngu_thu_nu|ngulinh_nu|dan_nu|nu\d_|^nu2_|_ma_quy_[3579]$/.test(k)) gioi = 'nu';
  else if (/(^|_)(nam|nm2)(_|\d|$)|_nam_|_nam$|df_nam|ma_nam|^nm2_|quy_nam|am_sat_nam|ngulinh_nam|_ma_quy_[1246]$|_ma_quy_8$/.test(k)) gioi = 'nam';
  else if (cat === 'Nữ trẻ' || cat === 'Nữ trung niên' || cat === 'Hợp Hoan & Ma nữ') gioi = 'nu';
  else if (cat === 'Nam trẻ' || cat === 'Nam trung niên') gioi = 'nam';
  const info = {
    gioi,
    treCon: cat === 'Trẻ con' || k === 'v8_duoc_dong_nu' || /^v10_yt_tl_[1-6]$/.test(k),
    lao: cat === 'Lão giả & Lão bà' || /pham_(nam|nu)_lao/.test(k) || _MAT_LAO_THEM.has(k),
    tang: _MAT_TANG.has(k) || _MAT_NI.has(k),
    yeu: cat === 'Yêu tộc' || /^(v10_)?yt_/.test(k),
    pham: cat === 'Phàm nhân' || /pham/.test(k),
    caoThu: cat === 'Cao thủ & Đại năng' || /^v12_hoathan|laoto/.test(k),
    hh: cat === 'Hợp Hoan & Ma nữ',
  };
  _matInfoCache.set(id, info);
  return info;
}

// yc = { gender, treCon, phat, yeu, lao, realmTier, mortal }; buoc = mức nới (0 = đủ luật)
function _matHopLe(id, yc, buoc) {
  if (String(id).startsWith('custom:')) return true; // ảnh người chơi tự thêm theo nhóm
  const t = thuocTinhMat(id);
  if (t.gioi && yc.gender && t.gioi !== yc.gender) return false;
  if (t.treCon !== yc.treCon) return false;
  if (t.yeu !== yc.yeu) return false;
  if (t.tang && !yc.phat) return false;
  if (buoc >= 3) return true;
  if (yc.phat && !yc.treCon && !t.tang) return false;
  if (buoc >= 2) return true;
  if (!yc.treCon && !yc.yeu) {
    if (yc.lao && !t.lao) return false;
    if (!yc.lao && t.lao) return false;
  }
  if (buoc >= 1) return true;
  if (yc.mortal && (t.caoThu || t.hh)) return false;
  if (!yc.mortal && yc.realmTier >= 3 && t.pham) return false;
  return true;
}

// Lấy bể đầu tiên còn mặt hợp lệ; ít hơn 4 mặt thì bù thêm mặt hợp lệ (cùng mức luật) từ các bể dự phòng để đỡ trùng mặt.
function locMatHopLe(pool, yc, duPhong) {
  const nguon = [pool, ...duPhong].filter((a) => Array.isArray(a) && a.length);
  for (let buoc = 0; buoc <= 3; buoc++) {
    for (let i = 0; i < nguon.length; i++) {
      const ok = nguon[i].filter((id) => _matHopLe(id, yc, buoc));
      if (!ok.length) continue;
      // v1.5.3: chỉ bù khi bể đúng hệ còn dưới 3 mặt (trước là 4 → hệ có 3 mặt bị chen mặt chung, vd thích khách ra mặt lão tổ)
      if (ok.length < 3 && !yc.yeu) { // yêu tộc: đúng loài quan trọng hơn đa dạng, không bù mặt loài khác
        const da = new Set(ok);
        for (let j = 0; j < nguon.length && da.size < 3; j++) {
          if (j === i) continue;
          for (const id of nguon[j]) {
            if (da.size >= 3) break;
            if (!da.has(id) && _matHopLe(id, yc, buoc)) { da.add(id); ok.push(id); }
          }
        }
      }
      return ok;
    }
  }
  return pool;
}

function getCandidatePool(origFile, includeTribe, cls, ctxText, npcName, forceYouth, tuoiGame) {
  const clean = decodeURIComponent(String(origFile || '')).toLowerCase();
  const stem = clean.replace(/\.[a-z0-9]+$/i, '').replace(/[\/\\]+/g, '.');
  const parts = stem.split('.').filter(Boolean);

  const isTocFile = parts[0] === 'toc' || parts.includes('thu_linh');
  if (!includeTribe && isTocFile) return null;

  const sanitized = sanitizeNpcContext(ctxText || '');
  const t = stripVi(sanitized);
  const gender = detectGender(parts, ctxText, npcName);
  const rawRealmTier = detectRealmTier(sanitized);
  const realmTier = rawRealmTier >= 0 ? rawRealmTier : (parts.includes('pham') ? 0 : -1);
  const explicitAge = detectExplicitAge(sanitized);
  const hasSeniorTitle = /\b(thanh chu|tong chu|truong lao|chuong mon|gia chu|lao to|thai thuong|yeu vuong|yeu hau|phu nhan|thuong nhan|chuong quy|su phu|dao lu|phuong truong|su thai|ly truong)\b/.test(t);

  // Phát hiện trẻ con từ CẢ tên file gốc, nhãn vai trò trên UI (vd: "Trẻ con", "Đồng tử") VÀ tuổi thực (< 16)
  const rawChildFile = parts.includes('tre_con') || parts.includes('hai_nhi');
  const hasChildText = /\b(tre con|thieu nhi|hai nhi|hai dong|nhi dong|dong tu|tieu dong|be trai|be gai|tieu co nuong|duoc dong|kiem dong|tieu hoa thuong|tieu ni co)\b/.test(t);
  const isChildByAge = explicitAge !== null && explicitAge < 16;

  // Nếu UI hoặc vai trò ghi rõ "Trẻ con" / "Đồng tử" (và Phàm nhân / Luyện Khí), ưu tiên tuyệt đối
  // kể cả khi save cũ có namSinh bị lệch tuổi >= 16!
  const allowChild =
    !hasSeniorTitle &&
    realmTier <= 1 &&
    (
      hasChildText ||
      isChildByAge ||
      (rawChildFile && (explicitAge === null || explicitAge < 16))
    );

  // Xác định nhóm tuổi trưởng thành (tre / trung / lao)
  // Bám chặt nhóm tuổi theo ảnh gốc của game (parts) để ngoài danh sách và trong popup luôn đồng nhất 100%
  const hasElderText = /\b(lao to|thai thuong|lao gia|lao ba|ba lao|ong lao|lao ong|phuong truong|su thai|lao yeu)\b/.test(t);
  let age = parts.includes('lao') ? 'lao' : parts.includes('trung') ? 'trung' : (hasElderText ? 'lao' : 'tre');

  if ((rawChildFile || hasChildText) && !allowChild) {
    // Đã lên Trúc Cơ / Kết Đan / Nguyên Anh / Hóa Thần hoặc >= 16 tuổi: tuyệt đối bỏ mặt trẻ con
    if (hasElderText) age = 'lao';
    else if (realmTier >= 4 || (explicitAge !== null && explicitAge >= 40) || hasSeniorTitle) age = 'trung';
    else age = 'tre';
  } else if (explicitAge !== null && !allowChild) {
    if (realmTier === 0) {
      // Phàm nhân: theo tuổi thực
      if (explicitAge >= 55) age = 'lao';
      else if (explicitAge >= 35) age = 'trung';
      else age = 'tre';
    } else if (realmTier === 1) {
      // Luyện Khí: thọ ~100 tuổi
      if (explicitAge >= 75) age = 'lao';
      else if (explicitAge >= 45) age = 'trung';
      else age = 'tre';
    } else if (realmTier === 2 || realmTier === 3) {
      // Trúc Cơ / Kết Đan: thọ 200-500 tuổi
      if (explicitAge >= 260) age = 'lao';
      else if (explicitAge >= 80 && age === 'tre') age = 'trung';
    } else if (realmTier >= 4) {
      // Nguyên Anh / Hóa Thần trở lên: trú nhan cao thủ hoặc lão tổ
      if (explicitAge >= 800 && (parts.includes('lao') || hasElderText)) age = 'lao';
      else if (explicitAge >= 200 && age === 'tre' && hasSeniorTitle) age = 'trung';
    }
  }

  if (forceYouth && !allowChild) {
    age = 'tre';
  }
  // v1.1.0: có tuổi dung mạo của game (faceAge: < 30 trẻ, 30–59 trung niên, ≥ 60 lão, đã tính trú nhan / định nhan)
  // thì theo đúng game, bỏ mọi phỏng đoán theo tuổi thật ở trên.
  if (tuoiGame && !allowChild) age = tuoiGame;

  const isMortal = realmTier === 0 || parts.includes('pham');
  const isHighRealm = realmTier >= 3;

  let pool = null;
  let fallback = isMortal
    ? POOLS.pham[gender][age]
    : (age === 'tre'
      ? (isHighRealm ? POOLS.chung[gender].tre_high : POOLS.chung[gender].tre_low)
      : (age === 'trung' && gender === 'nam'
        ? (isHighRealm ? POOLS.chung.nam.trung_high : POOLS.chung.nam.trung_low)
        : POOLS.chung[gender][age]));
  let tag = cls || (isMortal ? 'pham' : (isHighRealm ? 'caothu' : ''));

  // 1. Yêu tộc (ưu tiên kiểm tra trước, hỗ trợ cả Tiểu Yêu & Lão Yêu)
  if (includeTribe) {
    const tribeInfo = detectTribe(parts, ctxText, npcName);
    if (tribeInfo) {
      pool = pickTribePool(tribeInfo, gender, age, allowChild, realmTier);
      fallback = allowChild
        ? POOLS.yeu_toc.tre[gender]
        : (gender === 'nu' ? POOLS.yeu_toc.nu_all : POOLS.yeu_toc.nam_all);
      tag = `toc:${tribeInfo.tribe}:${tribeInfo.elite ? '1' : '0'}`;
    }
  }

  // 2. Nhân tộc: Trẻ con → Hệ tu → Danh phận đặc biệt → Phàm nhân → Tu sĩ chung theo cảnh giới
  if (!pool) {
    if (allowChild) {
      const isChildCultivator = !isMortal && (Boolean(cls) || realmTier === 1 || /\b(dong tu|duoc dong|kiem dong|de tu|tu si|dao dong)\b/.test(t));
      pool = isChildCultivator ? POOLS.tre_con.tu[gender] : POOLS.tre_con.pham[gender];
      fallback = POOLS.tre_con[gender];
      tag = isChildCultivator ? 'tre_tu' : 'tre_pham';
    } else {
      // v1.5.3: bể tiên nhân Hóa Thần chỉ cho người không rõ hệ / pháp tu chung; có hệ riêng (thích khách, kiếm tu…) thì giữ mặt đúng hệ
      const isHoaThanImmortal = realmTier >= 5 && (!cls || cls === 'phap');
      const classPool = pickClassPool(cls, gender, age, realmTier);
      if (cls === 'tang' || cls === 'ni') {
        pool = classPool;
        fallback = gender === 'nu'
          ? ['v12_ni_nu_1', 'v12_ni_nu_2', 'v12_ni_nu_3', 'v12_ni_nu_4', 'v12_ni_nu_5', 'v12_ni_nu_6', 'v12_ni_nu_7', 'v12_ni_nu_8', 'v12_ni_nu_9', 'v10_tang_ni_6', 'v10_tang_ni_7', 'v10_tang_ni_8', 'ni_nu_g3', 'nu_ni_lao_g9']
          : ['v12_tang_nam_2', 'v12_tang_nam_3', 'v12_tang_nam_4', 'v12_tang_nam_5', 'v12_tang_nam_6', 'v12_tang_nam_7', 'v12_tang_nam_8', 'v12_tang_nam_9', 'v10_tang_ni_1', 'v10_tang_ni_2', 'v10_tang_ni_3', 'v10_tang_ni_4', 'v10_tang_ni_5', 'v10_tang_ni_9', 'tang_nam_1', 'tang_nam_g1', 'tang_lao_g2', 'v12_tang_nam_1'];
      } else if (isHoaThanImmortal) {
        pool = gender === 'nu'
          ? ['v12_hoathan_nu_1', 'v12_hoathan_nu_2', 'v12_hoathan_nu_3', 'v12_hoathan_nu_4', 'v10_laoto_nu_1', 'v10_laoto_nu_2', 'v10_ct_nu_tre_9']
          : ['v12_hoathan_nam_1', 'v12_hoathan_nam_2', 'v12_hoathan_nam_3', 'v12_hoathan_nam_4', 'v12_hoathan_nam_5', 'v10_laoto_nam_1', 'v10_laoto_nam_2'];
        fallback = pool;
        tag = 'hoa_than';
      } else if (classPool) {
        pool = classPool;
      } else if (parts.includes('dao_lu') || /\bdao lu\b/.test(t)) {
        pool = POOLS.dao_lu[gender];
      } else if (parts.includes('su_phu') || /\bsu phu\b/.test(t)) {
        pool = POOLS.su_phu[gender][age];
      } else if (isMortal) {
        pool = POOLS.pham[gender][age];
      } else if (age === 'tre') {
        pool = isHighRealm ? POOLS.chung[gender].tre_high : POOLS.chung[gender].tre_low;
      } else if (age === 'trung' && gender === 'nam') {
        pool = isHighRealm ? POOLS.chung.nam.trung_high : POOLS.chung.nam.trung_low;
      } else {
        pool = POOLS.chung[gender][age];
      }
    }
  }

  const ageBucket = allowChild ? 'tre_con' : age;
  let pathFx = '';
  if (realmTier >= 3) {
    if (cls && CLS_FX[cls]) pathFx = CLS_FX[cls];
    else if (tag.startsWith('toc:')) pathFx = 'yeu_toc';
    else pathFx = 'chung';
  }

  let customCat = 'chung';
  if (tag.startsWith('toc:')) customCat = 'yeu_toc';
  else if (ageBucket === 'tre_con') customCat = gender === 'nu' ? 'tre_con_nu' : 'tre_con_nam';
  else if (isMortal) customCat = gender === 'nu' ? 'pham_nu' : 'pham_nam';
  else if (cls === 'hop_hoan' && gender === 'nu') customCat = 'hop_hoan';
  else if (ageBucket === 'lao') customCat = gender === 'nu' ? 'nu_lao' : 'nam_lao';
  else if (ageBucket === 'trung') customCat = gender === 'nu' ? 'nu_trung' : 'nam_trung';
  else customCat = gender === 'nu' ? 'nu_tre' : 'nam_tre';

  // v1.0.13: lớp chặn cuối, bể nào cũng phải đúng thuộc tính
  const isTribeTag = tag.startsWith('toc:');
  const yc = {
    gender,
    treCon: ageBucket === 'tre_con',
    phat: (cls === 'tang' || cls === 'ni') && !isTribeTag,
    yeu: isTribeTag,
    lao: age === 'lao',
    realmTier,
    mortal: isMortal,
  };
  const macDinh = yc.treCon
    ? [POOLS.tre_con.pham[gender], POOLS.tre_con.tu[gender], POOLS.tre_con[gender]]
    : yc.yeu
      ? [gender === 'nu' ? POOLS.yeu_toc.nu_all : POOLS.yeu_toc.nam_all, POOLS.yeu_toc.lao[gender]]
      : yc.phat
        ? [pickClassPool(gender === 'nu' ? 'ni' : 'tang', gender, age, realmTier), pickClassPool(gender === 'nu' ? 'ni' : 'tang', gender, 'trung', realmTier)]
        : [
          isMortal ? POOLS.pham[gender][age] : null,
          age === 'lao' ? (gender === 'nu' ? NU_LAO_HIGH : NAM_LAO_HIGH) : null,
          age === 'lao' ? POOLS.pham[gender].lao : null,
          gender === 'nu' ? (realmTier >= 3 ? NU_TRE_HIGH : NU_TRE_LOW) : (realmTier >= 3 ? NAM_TRE_HIGH : NAM_TRE_LOW),
          gender === 'nu' ? NU_TRUNG_ALL : NAM_TRUNG_ALL,
          POOLS.pham[gender][age],
        ];
  // v1.0.17: thêm mặt riêng của bộ manhua vào đúng bể (người: đúng hệ / nghề; yêu: đúng loài), rồi vẫn qua lớp chặn
  if (_styleManhua && Array.isArray(pool)) {
    const tocNay = isTribeTag ? tag.split(':')[1] : '';
    const them = Object.keys(MH_EXTRA).filter((k) => {
      const m = MH_EXTRA[k];
      if (yc.yeu) return Boolean(m.y) && m.y === tocNay && (m.t !== 'lao' || yc.lao);
      if (m.y || yc.treCon) return false;
      return Boolean(cls) && m.c.includes(cls);
    });
    if (them.length) pool = [...pool, ...them.filter((k) => !pool.includes(k))];
  }
  // v1.1.0: bộ mặt mới theo tên file — đúng hệ / nghề / tộc, đúng giới, đúng bậc tuổi
  if (Array.isArray(pool) && !yc.treCon) {
    const hop = (m) => m.g === gender;
    let moi = [];
    let thay = false; // true = bể cũ không đúng nhóm (chỉ là bể chung), dùng hẳn mặt mới
    if (yc.yeu) {
      const tocNay = tag.split(':')[1];
      const cung = matMoiLoc((m) => m.toc === tocNay && hop(m));
      moi = cung.filter((id) => MAT_MOI.get(id).t === age);
      if (!moi.length) moi = cung.filter((id) => (MAT_MOI.get(id).t === 'lao') === (age === 'lao'));
      if (!moi.length) moi = cung;
      thay = ['hat', 'thu', 'chu', 'thiem', 'bang', 'ung', 'ngu'].includes(tocNay) && moi.length > 0;
    } else if (!yc.phat) {
      if (tag === 'hoa_than') {
        moi = matMoiLoc((m) => m.he === 'hoa_than' && hop(m) && m.t === age);
      } else if (isMortal) {
        const ngheFile = parts[0] === 'pham' && NGHE_GAME.has(parts[1]) ? parts[1] : '';
        const nghe = ngheFile || CLS_NGHE[cls] || '';
        moi = matMoiLoc((m) => m.nghe === (nghe || 'lao_dong') && hop(m) && m.t === age);
        if (nghe) {
          // nghề rõ (ảnh gốc của game ghi nhóm): mặt mới + mặt cũ cùng nghề, thiếu mới bù bể phàm chung
          const cu = (POOLS.pham[gender][age] || []).filter((id) => PHAM_NGHE_CU[id] === nghe);
          const dung = [...moi, ...cu];
          if (dung.length >= 3) { pool = dung; moi = []; }
        }
      } else if (cls) {
        moi = matMoiLoc((m) => m.he === cls && hop(m) && m.t === age);
        thay = (cls === 'khi' || cls === 'khoi_loi' || cls === 'phu') && moi.length >= 2;
      }
    }
    if (moi.length) pool = thay ? moi : [...moi, ...pool.filter((k) => !moi.includes(k))];
  }
  pool = locMatHopLe(pool, yc, [fallback, ...macDinh]);
  fallback = locMatHopLe(fallback, yc, [pool, ...macDinh]);

  return { stem, gender, age, ageBucket, realmTier, pathFx, customCat, tag, pool, fallback, yc };
}

// --- mod cũ 2643-2648 ---
const CLS_FX = {
  doc: 'doc', ma: 'ma', quy: 'quy', kiem: 'kiem', the_tu: 'the', hoa: 'hoa', bang: 'bang', loi: 'loi',
  hop_hoan: 'hop_hoan', dan: 'dan', tran: 'tran', cam: 'am', tang: 'phat', ni: 'phat', am_sat: 'am_sat', ngu_thu: 'ngu_thu',
  phu: 'phu', khi: 'khi', khoi_loi: 'khoi_loi', phap: 'chung',
};

export { CATALOG, POOLS, MAT_MOI, MH_EXTRA, stripVi, hashStr, getCandidatePool, mapSchoolToClass, ROLE_NGHE, RACE_TRIBE, thuocTinhMat, detectRealmTier };
