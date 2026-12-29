# Bản game chính đã tích hợp đồ họa

Ba gói đồ họa được nạp tự động cùng lõi game, không còn là mod bật/tắt trong Cấu hình → Mods:

- Vạn Kiếp Họa Đồ Giám: ảnh NPC, nhân vật, quái và linh thú.
- Đồ Họa Pixel: sân đấu pixel, cảnh nền theo vùng và hai mẫu nhân vật Pixel trong bộ chọn Tạo hình nhân vật.
- Sơn Hà Đồ: tile màu cho nền bản đồ; không đổi dữ liệu bản đồ hay save.

Để tránh chồng hình, Họa Đồ Giám nạp trước Pixel và giữ các móc ảnh nhân vật/quái; Pixel dùng móc phối hợp cho hai mẫu nhân vật, đồng thời giữ các quy tắc hiệu ứng/nhịp chiêu gốc. Skill 3D của Họa Đồ Giám vẫn tắt. Sơn Hà Đồ chỉ thay URL tile nền. Tài nguyên đồ họa nằm trong `assets/core-graphics` và được nạp từ cùng máy chủ.

Ô Mã Quà Tặng nằm trong Cấu hình lõi. Mã `AM999` hiện có thể đổi thưởng một lần.

## Chạy local

Từ thư mục dự án:

```powershell
python .\serve_local.py
```

Lệnh này phục vụ thư mục `live-recovery` tại http://127.0.0.1:8000/ và nén các file văn bản lớn (JS/JSON/CSS) bằng gzip. Nếu chỉ tải riêng thư mục `live-recovery`, có thể chạy `python -m http.server 8000 --bind 127.0.0.1 --directory .\live-recovery`; server chuẩn không bật gzip.

## Deploy

Chọn `live-recovery` làm thư mục gốc của Cloudflare Pages hoặc Vercel. Không cần build command. `index.html` tải các gói đồ họa lõi trước bundle game; `mods/index.json` không liệt kê chúng như mod tùy chọn.
