# Bản game chính đã tích hợp đồ họa

Ba gói đồ họa được nạp tự động cùng lõi game, không còn là mod bật/tắt trong Cấu hình → Mods:

- Vạn Kiếp Họa Đồ Giám: ảnh NPC, nhân vật, quái và linh thú.
- Đồ Họa Pixel: sân đấu pixel, cảnh nền theo vùng và hai mẫu nhân vật Pixel trong bộ chọn Tạo hình nhân vật.
- Sơn Hà Đồ: tile màu cho nền bản đồ; không đổi dữ liệu bản đồ hay save.

Để tránh chồng hình, Họa Đồ Giám nạp trước Pixel và giữ các móc ảnh nhân vật/quái; Pixel dùng móc phối hợp cho hai mẫu nhân vật, đồng thời giữ các quy tắc hiệu ứng/nhịp chiêu gốc. Skill 3D của Họa Đồ Giám vẫn tắt. Sơn Hà Đồ chỉ thay URL tile nền. Tài nguyên đồ họa nằm trong `assets/core-graphics` và được nạp từ cùng máy chủ.

Trong Cấu hình lõi có một nút rất nhỏ để mở công cụ nhập ID số tối đa 5 chữ số và số lượng vật phẩm. Danh sách ID, tên và mô tả nằm trong `data/danh-sach-vat-pham.xlsx`; ID được quản lý bằng `data/item-id-registry.json` và có thể tạo lại bằng `python .\scripts\generate_item_catalog.py`. Nút ẩn chỉ là giao diện; đây không phải cơ chế bảo vệ chống chỉnh sửa dữ liệu ở phía trình duyệt.

Hai chiêu Băng Quỷ và Vạn Cổ có hiệu ứng riêng theo ID, dùng sprite sheet PVFX Foundry CC0 trong `assets/core-graphics/do_hoa_pixel/fx/pvfx`; giấy phép gốc nằm cùng thư mục. Cơ chế hiến tế chỉ tác động lên Quỷ Hồn đang xuất trận, không hiến tế Linh Thú.

Tâm pháp U Minh và Vạn Cổ dùng đồ họa tâm pháp có sẵn. Mức giảm Ngự lực riêng của chúng được áp dụng theo loại triệu hồi, lấy mức tâm pháp cao nhất cùng loại và không giảm Ngự lực cho Linh Thú.

Phần Quyết là mod tùy chọn trong Cấu hình → Mods. Cài gói `phan_quyet.zip` ở đó rồi bật/tắt theo ý muốn; chế độ test mặc định tắt. Gói và ảnh đi kèm được phục vụ từ `mods/` và đăng ký tại `mods/index.json`.

## Chạy local

Từ thư mục dự án:

```powershell
python .\serve_local.py
```

Lệnh này phục vụ thư mục `live-recovery` tại http://127.0.0.1:8000/ và nén các file văn bản lớn (JS/JSON/CSS) bằng gzip. Nếu chỉ tải riêng thư mục `live-recovery`, có thể chạy `python -m http.server 8000 --bind 127.0.0.1 --directory .\live-recovery`; server chuẩn không bật gzip.

## Deploy

Chọn `live-recovery` làm thư mục gốc của Cloudflare Pages hoặc Vercel. Không cần build command. `index.html` tải các gói đồ họa lõi trước bundle game; `mods/index.json` chỉ liệt kê mod Phần Quyết để cài tùy chọn.
