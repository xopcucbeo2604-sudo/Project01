#!/usr/bin/env python3
"""Lấy tin dự án từ RSS báo chí, phân loại rồi gộp vào data/news.json.

Chỉ dùng thư viện chuẩn. Chỉ lưu tiêu đề, trích đoạn ngắn và link về bài gốc.
Thêm hoặc bớt báo: sửa scripts/sources.json.
"""
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEWS = ROOT / "data" / "news.json"
VN = timezone(timedelta(hours=7))
KEEP_DAYS, KEEP_MAX = 180, 600

# Tiêu đề nhắc thẳng tới dự án, khu đô thị hoặc chủ đầu tư thì lấy.
PROJECT = re.compile(
    r"khu đô thị|\bkđt\b|đô thị mới|đại đô thị|siêu đô thị|đô thị biển|khu dân cư|khu nhà ở|khu nhà phố|dự án|phân khu|"
    r"nhà ở thương mại|trung tâm thương mại|\d ?ha\b|tòa tháp|\bcity\b|\bpark\b|residence|plaza|"
    r"vinhomes|sun group|masterise|novaland|nam long|ecopark|sunshine|geleximco|gamuda|capitaland|khang điền|phú mỹ hưng",
    re.I)
# Từ chung chung thì chỉ lấy khi tiêu đề có thêm dấu hiệu giai đoạn (mở bán, khởi công...).
GENERIC = re.compile(r"căn hộ|chung cư|biệt thự|nhà phố|nhà ở xã hội|\bnoxh\b|căn nhà xã hội|shophouse", re.I)
# Tin đời sống, tranh chấp, trang trí nhà, tài chính doanh nghiệp thường không phải tin dự án.
SKIP = re.compile(
    r"phần mộ|thua kiện|chữ ký|nội thất|trang trí|phong thủy|đường cong|cải tạo căn|ly hôn|thừa kế|nước 'bẩn'|vốn hóa|"
    r"lợi nhuận|thủy điện|mỏ sắt|cao tốc|quốc lộ|metro|sân bay|giáng sinh|bãi đỗ xe|tri ân|nên mua|người trẻ|môi giới|quan điểm|tồn kho|\d+ ?m2 (?:dành|được|có)", re.I)
# Thứ tự có ý nghĩa: nhóm khớp trước được chọn.
STAGES = [
    ("mo-ban", r"mở bán|ra mắt|ra hàng|bảng giá|nhận hồ sơ|công bố .*căn hộ|giới thiệu|bán hàng|đủ điều kiện bán|booking"),
    ("khoi-cong", r"khởi công|động thổ"),
    ("xay-dung", r"cất nóc|tiến độ|thi công|xây dựng|bàn giao|khánh thành|khai trương|giải phóng mặt bằng|hoàn thiện"),
    ("chap-thuan", r"chấp thuận|phê duyệt|duyệt|quy hoạch|chủ trương|đấu giá|đấu thầu|gọi đầu tư|nhà đầu tư|đề xuất"),
]
REGIONS = [
    ("Nam", r"tp\.? ?hcm|tphcm|hồ chí minh|thủ đức|thủ thiêm|cần giờ|bình dương|đồng nai|long an|tây ninh|vũng tàu|"
            r"cần thơ|an giang|phú quốc|cà mau|vĩnh long|đồng tháp|biên hòa|nhơn trạch|long thành"),
    ("Trung", r"đà nẵng|quảng nam|hội an|huế|nghệ an|hà tĩnh|thanh hóa|quảng trị|quảng ngãi|gia lai|bình định|quy nhơn|"
              r"đắk lắk|khánh hòa|nha trang|lâm đồng|đà lạt|bình thuận|phan thiết|buôn ma thuột"),
    ("Bắc", r"hà nội|đông anh|hải phòng|hưng yên|quảng ninh|hạ long|bắc ninh|bắc giang|ninh bình|hà nam|phú thọ|"
            r"vĩnh phúc|hòa bình|thái nguyên|lào cai|sa pa|sơn la|lạng sơn|hải dương|thái bình|nam định|tây hồ"),
]


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(s or "")))).strip()


def shorten(s, n=170):
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def image(it):
    """Ảnh đại diện mà báo gửi kèm trong RSS, chỉ lưu đường dẫn."""
    enc = it.find("enclosure")
    url = enc.get("url") if enc is not None else None
    if not url:
        m = re.search(r'<img[^>]+src="([^"]+)"', it.findtext("description") or "")
        url = html.unescape(m[1]) if m else None
    return url if url and url.startswith("https://") else None


def first(rules, *texts):
    """Ưu tiên tiêu đề, không khớp mới xét tới trích đoạn."""
    for t in texts:
        for key, pat in rules:
            if re.search(rf"(?<!\w)(?:{pat})(?!\w)", t, re.I):
                return key
    return None


def parse_date(s):
    try:
        d = parsedate_to_datetime(s)
    except (TypeError, ValueError):
        d = datetime.strptime(s, "%m/%d/%Y %I:%M:%S %p")  # kiểu của Tuổi Trẻ, giờ Việt Nam
    return d if d.tzinfo else d.replace(tzinfo=VN)


def parse(xml, source, now):
    out = []
    for it in ET.fromstring(xml).iter("item"):
        title, link = clean(it.findtext("title")), (it.findtext("link") or "").strip()
        desc = clean(it.findtext("description"))
        if not title or not link.startswith(("http://", "https://")):
            continue
        if SKIP.search(title) or not (PROJECT.search(title) or GENERIC.search(title) and first(STAGES, title)):
            continue
        try:
            d = parse_date((it.findtext("pubDate") or "").strip())
        except (TypeError, ValueError):
            continue  # không rõ ngày đăng thì bỏ, không tự đoán
        out.append({
            "title": title, "url": link, "source": source,
            "date": min(d, now).astimezone(VN).isoformat(timespec="seconds"),
            "stage": first(STAGES, title, desc) or "thi-truong",
            "region": first(REGIONS, title, desc), "summary": shorten(desc),
            **({"image": img} if (img := image(it)) else {}),
        })
    return out


def merge(old, new, now):
    by = {i["url"].split("?")[0]: i for i in new}
    by.update({i["url"].split("?")[0]: i for i in old})  # bản đã có, nhất là tin biên tập tay, được giữ
    for i in new:  # tin cũ chưa có ảnh thì bổ sung
        if i.get("image"):
            by[i["url"].split("?")[0]].setdefault("image", i["image"])
    cut = now - timedelta(days=KEEP_DAYS)
    items = [i for i in by.values() if i.get("curated") or datetime.fromisoformat(i["date"]) >= cut]
    return sorted(items, key=lambda i: datetime.fromisoformat(i["date"]), reverse=True)[:KEEP_MAX]


def main():
    now = datetime.now(VN)
    sources = json.loads((ROOT / "scripts" / "sources.json").read_text("utf-8"))
    data = json.loads(NEWS.read_text("utf-8"))
    new, ok = [], 0
    for s in sources:
        try:
            req = urllib.request.Request(s["url"], headers={"User-Agent": "Mozilla/5.0 (compatible; rss-reader)"})
            with urllib.request.urlopen(req, timeout=30) as r:
                got = parse(r.read(), s["name"], now)
            ok += 1
            new += got
            print(f"{s['name']}: {len(got)} tin phù hợp")
        except Exception as e:  # một báo lỗi không làm hỏng cả lượt
            print(f"::warning::{s['name']} lỗi: {e}")
    if not ok:
        sys.exit("Không đọc được nguồn nào, giữ nguyên dữ liệu cũ.")
    before = {i["url"] for i in data["items"]}
    data["items"] = merge(data["items"], new, now)
    data["updated"] = now.isoformat(timespec="seconds")
    NEWS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"Thêm {sum(i['url'] not in before for i in data['items'])} tin mới, tổng {len(data['items'])}.")


if __name__ == "__main__":
    main()
