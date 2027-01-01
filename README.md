# Bản game chính đã tích hợp mod lõi

Các gói lõi được nạp tự động, không xuất hiện trong Cấu hình → Mods và không có nút bật/tắt:

- Vạn Kiếp Họa Đồ Giám: ảnh NPC, nhân vật, quái và linh thú.
- Đồ Họa Pixel: sân đấu pixel, cảnh nền theo vùng và hai mẫu nhân vật Pixel trong bộ chọn Tạo hình nhân vật.
- Sơn Hà Đồ: tile màu cho nền bản đồ; không đổi dữ liệu bản đồ hay save.

Để tránh chồng hình, Họa Đồ Giám nạp trước Pixel và giữ các móc ảnh nhân vật/quái; Pixel dùng móc phối hợp cho hai mẫu nhân vật. Hiệu ứng đấu pháp vẫn dùng sprite riêng, còn luật đấu pháp và tâm pháp nằm trong mô-đun lõi gameplay, không gắn vào mod đồ họa. Skill 3D của Họa Đồ Giám vẫn tắt. Sơn Hà Đồ chỉ thay URL tile nền. Tài nguyên đồ họa nằm trong `assets/core-graphics` và được nạp từ cùng máy chủ.

Không mod nào khóa Tỉ thí. Khi cập nhật bundle game, chạy `node .\scripts\patch_core_mod_runtime.mjs` để tạo bundle lõi và đồng bộ URL cache mới cho các chunk dùng chung.

Trong Cấu hình lõi có một nút rất nhỏ để mở công cụ nhập ID số tối đa 5 chữ số và số lượng vật phẩm. Danh sách ID, tên và mô tả nằm trong `data/danh-sach-vat-pham.xlsx`; ID được quản lý bằng `data/item-id-registry.json` và có thể tạo lại bằng `python .\scripts\generate_item_catalog.py`. Danh mục gồm vật phẩm game, vật phẩm Hồng Trần Tiên và vật phẩm Phần Quyết; Phần Quyết vẫn cần cài trong Cấu hình → Mods trước khi dùng vật phẩm của mod. Nút ẩn chỉ là giao diện; đây không phải cơ chế bảo vệ chống chỉnh sửa dữ liệu ở phía trình duyệt.

Băng Quỷ Bạo Táng, Vạn Cổ Phệ Huyết Vũ, U Minh Táng Hồn Lục và Vạn Cổ Chân Linh Chú được đăng ký trong lõi từ `assets/core-graphics/core-mod-items.js`. Hai chiêu Băng Quỷ và Vạn Cổ có hiệu ứng riêng theo ID, dùng sprite sheet PVFX Foundry CC0 trong `assets/core-graphics/do_hoa_pixel/fx/pvfx`; giấy phép gốc nằm cùng thư mục. Cơ chế hiến tế chỉ tác động lên Quỷ Hồn đang xuất trận, không hiến tế Linh Thú.

Tâm pháp U Minh và Vạn Cổ dùng đồ họa tâm pháp có sẵn. Mức giảm Ngự lực riêng của chúng được áp dụng theo loại triệu hồi, lấy mức tâm pháp cao nhất cùng loại và không giảm Ngự lực cho Linh Thú.

Phần Quyết là mod tùy chọn trong Cấu hình → Mods. Cài gói `phan_quyet.zip` ở đó rồi bật/tắt theo ý muốn; chế độ test mặc định tắt. Gói và ảnh đi kèm được phục vụ từ `mods/` và đăng ký tại `mods/index.json`.

## Chạy local

Từ thư mục dự án:

```powershell
python .\serve_local.py
```

Lệnh này phục vụ thư mục `live-recovery` tại http://127.0.0.1:8000/ và nén các file văn bản lớn (JS/JSON/CSS) bằng gzip. Nếu chỉ tải riêng thư mục `live-recovery`, có thể chạy `python -m http.server 8000 --bind 127.0.0.1 --directory .\live-recovery`; server chuẩn không bật gzip.

## Deploy

Chọn `live-recovery` làm thư mục gốc của Cloudflare Pages hoặc Vercel. Không cần build command. `index.html` tải các mô-đun lõi trước bundle game; `mods/index.json` chỉ liệt kê mod Phần Quyết để cài tùy chọn.

Bundle game hiện là tệp build sẵn. Khi thay bằng bundle mới, chạy `node .\scripts\patch_core_mod_runtime.mjs .\assets\<bundle-moi>.js`, rồi cập nhật `src` trong `index.html` sang tệp đầu ra để lõi chính thức được ẩn khỏi danh sách mod và không khóa Tỉ thí.
