# Bản đồ đô thị mới

Website nghiên cứu thị trường khu đô thị mới và chung cư:

1. **Tổng quan**: chỉ số thị trường, biểu đồ giá và quy mô, tin mới nhất.
2. **Tin dự án**: tin khởi công, xây dựng, mở bán lấy từ RSS các báo, hai lần mỗi ngày.
3. **Khu đô thị**: danh mục có ảnh và bộ lọc, mỗi khu có hồ sơ riêng (`#du-an/<id>`).
4. **Chung cư**: từng tòa hoặc phân khu trong khu đô thị, bảng sắp xếp được, so sánh tối đa 4 dự án (`#can-ho/<id>`).
5. **Loại căn hộ**: so sánh studio tới 4 phòng ngủ theo diện tích, số phòng tắm, giá một căn và bản vẽ mặt bằng.
6. **So sánh**: chọn dự án gốc hoặc nhập dự án của mình, xem đối thủ theo concept, phân khúc giá, khu vực và diện tích cho thuê.
7. **Thế giới**: đặt dự án Việt Nam cạnh sáu đô thị quốc tế.

Ô tìm kiếm ở đầu trang tìm trong tất cả các mục, không cần gõ dấu.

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
| Khu đô thị, chỉ số thị trường, tỷ giá | `data/projects.json` |
| Quận, huyện cũ (`cu`: tỉnh và quận huyện trước 1/7/2025, địa bàn chính ghi đầu; chung cư trong khu đô thị tự lấy theo khu) | `data/projects.json`, `data/apartments.json` |
| Chung cư (`kdt` là id khu đô thị, `null` nếu độc lập) | `data/apartments.json` |
| Loại căn và mặt bằng (theo id chung cư) | `data/units.json` |
| Dự án thế giới | `data/world.json` |
| Tin tức (tin có `"curated": true` không bị xóa) | `data/news.json` |
| Số liệu máy tự điền và dự án mới phát hiện (không sửa tay; muốn thay số thì nhập vào `data/projects.json`) | `data/auto.json` |
| Nguồn báo RSS | `scripts/sources.json` |
| Ngưỡng phân khúc giá | `SEG` trong `js/app.js` |

Giá tính bằng triệu đồng/m², vốn bằng tỷ đồng. Để `null` khi chưa có nguồn, và luôn ghi link vào `src`.

## Ảnh

Mỗi dự án có trường `img` gồm `url`, `credit`, `link` (trang gốc) và `cap` (chú thích). Ảnh trong nước hiển thị trực tiếp từ bài báo và luôn ghi nguồn, không sao chép về kho. Khi có ảnh chính thức từ chủ đầu tư, bỏ file vào `img/` rồi đổi `url` thành `img/ten-file.jpg`. Ảnh dự án quốc tế trong `img/` theo giấy phép Creative Commons ghi ở `data/world.json`.

## Loại căn và mặt bằng

Trong `data/units.json`, mỗi chung cư có `types` và `plans`. Với `types`: `t` là loại căn (`S`, `1`, `1+`, `2`, `2+`, `3`, `3+`, `4`, `D` cho căn hai tầng), `a` là diện tích m², `wc` là số phòng tắm, `ws` là cách biết số phòng tắm (`bv` đếm trên bản vẽ, `src` nguồn ghi, `rao` theo tin rao), `p` là giá một căn, tỷ đồng. Với `plans`: `t` là các loại căn có trong bản vẽ, `floor` là bản vẽ cả tầng, `pdf` là file PDF, `z` là mức phóng của ảnh nhỏ.
