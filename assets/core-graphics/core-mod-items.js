export const CORE_MOD_ITEM_CONTENT = JSON.parse(String.raw`{
  "items/heaven_defying/battle.yaml": [
    {
      "id": "item.bang_quy_bao_tang",
      "ten": "Băng Quỷ Bạo Táng",
      "loai": "cong_phap",
      "pham_cap": 8,
      "canh_gioi": 2,
      "he": ["bang"],
      "hinh": [".X.", "XXX", "X.."],
      "chieu": {
        "ten": "Băng Quỷ Bạo Táng",
        "phi": 13,
        "hoi": 2,
        "uy": 0.36,
        "dang": "cong",
        "scope": "all",
        "devour": true,
        "effects": [
          { "kind": "chill", "turns": 3, "ratio": 0.1, "chance": 0.75 },
          { "kind": "decay", "turns": 2, "ratio": 0.25, "chance": 0.6 }
        ]
      },
      "tag": ["di_bao", "ngu_linh", "quy"],
      "theo_kiep": true,
      "gia": 10000,
      "mo_ta": "Cấm thuật Quỷ tu Bắc Vực thất truyền nghìn năm. Hiến tế toàn bộ Quỷ Hồn đang xuất trận, không ảnh hưởng Linh Thú; mỗi hồn cộng sát thương bằng 15% khí huyết hiện tại, tối đa +18 sát thương ở pháp lực 100. Chỉ thi triển được khi có Quỷ Hồn trên sân.",
      "goi_y": "Tương truyền từng chôn sống cả một tông môn dưới lớp băng vĩnh cửu.",
      "ngu_linh": { "loai": "hon" }
    },
    {
      "id": "item.van_co_phe_huyet_vu",
      "ten": "Vạn Cổ Phệ Huyết Vũ",
      "loai": "cong_phap",
      "pham_cap": 8,
      "canh_gioi": 2,
      "he": ["thuy"],
      "hinh": [".X.", "XXX", "..X"],
      "chieu": {
        "ten": "Vạn Cổ Phệ Huyết Vũ",
        "phi": 13,
        "hoi": 2,
        "uy": 0.36,
        "dang": "cong",
        "scope": "all",
        "devour": true,
        "effects": [
          { "kind": "poison", "turns": 3, "ratio": 0.45, "chance": 0.75 },
          { "kind": "regen", "scope": "self", "turns": 3, "ratio": 0.375, "chance": 1 }
        ]
      },
      "tag": ["di_bao", "ngu_linh", "doc"],
      "theo_kiep": true,
      "gia": 10000,
      "mo_ta": "Cấm thuật thực chiến của Cổ Độc Môn Nam Cương. Ở pháp lực 100, mỗi địch trúng độc mất khoảng 13 khí huyết mỗi lượt trong 3 lượt; người thi triển hồi 4,5% khí huyết tối đa mỗi lượt trong 3 lượt. Tỉ lệ hiệu ứng xấu bị giảm một nửa khi đánh diện rộng.",
      "goi_y": "Hàng vạn huyết cổ hóa thành mưa độc, tinh huyết kẻ địch bị cuốn ngược về người thi triển.",
      "ngu_linh": { "loai": "trung" }
    }
  ],
  "items/familiar_events/souls.yaml": [
    {
      "id": "item.u_minh_tang_hon_luc",
      "ten": "U Minh Táng Hồn Lục",
      "loai": "cong_phap",
      "tag": ["di_bao", "ngu_linh", "quy"],
      "pham_cap": 8,
      "canh_gioi": 2,
      "he": ["bang"],
      "hinh": ["XXX", "XXX", "X.X"],
      "linh_luc": 4.7,
      "bi_dong": { "toc_do": 0.45, "dot_pha": 0.08, "khang_tam_ma": 0.06 },
      "ngu_linh": { "loai": "hon", "giam_ngu_luc": 0.45 },
      "gia": 11000,
      "mo_ta": "Ngự lực: Quỷ Hồn giảm 45%; không giảm cho Linh Thú. Tâm pháp cùng loại không cộng dồn, chỉ lấy mức cao nhất. Tâm pháp người Bắc Vực khắc lên hàn ngọc, chôn dưới vực băng trước khi tông môn diệt. Đọc tới cuối mới thấy không dạy thành tiên, chỉ ghi cách giữ thần thức khỏi bị vạn quỷ nuốt.",
      "goi_y": "Tâm pháp khắc lên hàn ngọc, giữ thần thức khỏi bị vạn quỷ nuốt."
    }
  ],
  "items/familiar_events/gu.yaml": [
    {
      "id": "item.van_co_chan_linh_chu",
      "ten": "Vạn Cổ Chân Linh Chú",
      "loai": "cong_phap",
      "tag": ["di_bao", "ngu_linh", "doc"],
      "pham_cap": 8,
      "canh_gioi": 2,
      "he": ["thuy"],
      "hinh": ["XX.", "XXX", "XXX"],
      "linh_luc": 3.8,
      "bi_dong": { "toc_do": 0.5, "chi_so": { "ngo_tinh": 3 } },
      "ngu_linh": { "loai": "trung", "giam_ngu_luc": 0.45 },
      "gia": 11000,
      "mo_ta": "Ngự lực: Trùng giảm 45%; không giảm cho Linh Thú. Tâm pháp cùng loại không cộng dồn, chỉ lấy mức cao nhất. Kinh văn không chép giấy mà luyện thẳng vào chân linh. Bát canh Mạnh Bà xóa được tên họ, không xóa được ấn ký sai khiến vạn trùng.",
      "goi_y": "Kinh văn luyện vào chân linh, lưu ấn ký sai khiến vạn trùng."
    }
  ]
}`);
