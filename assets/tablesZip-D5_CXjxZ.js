import{s as i,c as m,t as e,z as g}from"./index-4b1dbe16.js?core-runtime-v2";import"./react-Bi8-4sak.js?core-runtime-v2";const s=`Bảng dữ liệu Vạn Kiếp Tu Tiên (bản {version})

Mỗi file CSV là một loại nội dung, mỗi dòng một mục. Mở bằng Excel / Google Sheets / LibreOffice.
- Ô số, chữ ghi thẳng; danh sách ghi a|b|c; trường lồng ghi JSON.
- Cột _file: file gốc của mục, chỉ để tra.

Sửa cho mod: chép những dòng / cột muốn đổi sang một file CSV mới, đặt vào content/bang/ của gói mod.
- Dòng có id đã có: chỉ sửa các ô có chữ, ô trống giữ nguyên, ô ~ xóa trường.
- Dòng id mới dạng <tiền tố>.<id mod>_<tên>: thêm mục mới (phải đủ trường bắt buộc).
- Cột kiểu roi.0.linh_thach sửa sâu; cột chieu+ nối thêm vào danh sách.
- Excel: lưu "CSV UTF-8 (Comma delimited)".
Chi tiết (tiếng Anh): docs/api/tables.md trong gói mod mẫu (nút "Tải mod mẫu" ở màn Mods).
`;function d(c,o){const n={"doc-truoc.txt":i(s.replace("{version}",o))};for(const t of m(c))n[`${t.name}.csv`]=i(e(t));return g(n)}export{d as tablesZip};
