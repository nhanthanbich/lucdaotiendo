# Bản game chính đã tích hợp đồ họa

Ba gói đồ họa tích hợp được đăng ký trong `mods/index.json` và có thể bật/tắt tại Cấu hình → Mods:

- Vạn Kiếp Họa Đồ Giám: ảnh NPC, nhân vật, quái và các phần giao diện/ảnh của mod.
- Đồ Họa Pixel: cảnh chiến đấu pixel, nền trận theo vùng và hiệu ứng pixel; hai mẫu nhân vật Pixel nằm trong cùng bộ chọn Tạo hình nhân vật với Vạn Kiếp.
- Sơn Hà Đồ: thay nền bản đồ thế giới bằng bộ tile có màu; chỉ đổi lớp ảnh nền, giữ nguyên dữ liệu bản đồ và save.

Ô Mã Quà Tặng nằm trong Cấu hình lõi, không còn là mod riêng. Danh sách mã phát hành hiện đang trống nên ô nhập sẽ báo chưa có mã hợp lệ.

Để hai lớp không vẽ đè nhau, phần Skill 3D của Họa Đồ Giám bị tắt trong gói tích hợp; Pixel sở hữu phần sân đấu và diễn hoạt chiến đấu. Khi cả Họa Đồ Giám và Pixel bật, Họa Đồ Giám sở hữu các móc ảnh trận; Pixel cung cấp ảnh hai mẫu nhân vật qua móc phối hợp, không đăng ký móc chân dung trùng. Sơn Hà Đồ chỉ đổi tile nền bản đồ. Tự cập nhật từ máy chủ riêng của Họa Đồ Giám đã bỏ, nên gói dùng tài nguyên đi kèm.

## Chạy local

Từ thư mục dự án:

```powershell
python .\serve_local.py
```

Lệnh này phục vụ thư mục `live-recovery` tại http://127.0.0.1:8000/ và nén các file văn bản lớn (JS/JSON/CSS) bằng gzip. Nếu chỉ tải riêng thư mục `live-recovery`, có thể chạy `python -m http.server 8000 --bind 127.0.0.1 --directory .\live-recovery`; server chuẩn không bật gzip.

## Deploy

Chọn `live-recovery` làm thư mục gốc của Cloudflare Pages hoặc Vercel. Không cần build command.

Bản này chứa đủ 4.182 mục trong manifest cùng các chunk JS được import. Ba gói ngôn ngữ được khôi phục riêng sau khi phát hiện thiếu. Mod loader và các URL map quan trọng đã được kiểm tra qua HTTP local.
