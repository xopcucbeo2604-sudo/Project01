# Bản đồ đô thị mới

Website nghiên cứu thị trường khu đô thị mới, gồm ba cửa sổ:

1. **Tin dự án**: tin khởi công, xây dựng, mở bán lấy từ RSS các báo, hai lần mỗi ngày.
2. **So sánh trong nước**: chọn dự án gốc hoặc nhập dự án của mình, xem đối thủ theo concept, phân khúc giá, khu vực và diện tích cho thuê.
3. **So sánh thế giới**: đặt dự án Việt Nam cạnh sáu đô thị quốc tế.

## Chạy trên máy

```
python3 -m http.server
```

Mở http://localhost:8000.

## Đăng lên GitHub Pages

Vào **Settings → Pages → Source**, chọn **GitHub Actions**. Sau đó mỗi lần đẩy lên `main` website tự cập nhật.

## Sửa dữ liệu

| Việc | File |
| --- | --- |
| Dự án trong nước, tỷ giá | `data/projects.json` |
| Dự án thế giới | `data/world.json` |
| Tin tức (tin có `"curated": true` không bị xóa) | `data/news.json` |
| Nguồn báo RSS | `scripts/sources.json` |
| Ngưỡng phân khúc giá | `SEG` trong `js/app.js` |

Giá tính bằng triệu đồng/m², vốn bằng tỷ đồng. Để `null` khi chưa có nguồn, và luôn ghi link vào `src`.
