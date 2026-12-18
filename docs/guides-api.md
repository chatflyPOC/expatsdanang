# Guides API — đăng bài Guide tự động

`POST /api/guides` tạo mới hoặc cập nhật một bài Guide (editorial) mà không cần vào `/admin`.
Dùng được từ script, cron, n8n, Make, Zapier…

Code: [app/api/guides/route.ts](../app/api/guides/route.ts)

## Cài đặt

1. Tạo một key ngẫu nhiên (tối thiểu 32 ký tự):

   ```bash
   openssl rand -hex 32
   ```

2. Đặt biến môi trường `GUIDES_API_KEY` = key đó:
   - Local: trong `.env.local`
   - Production: Vercel → Project → Settings → Environment Variables (Production), rồi redeploy.

   Chưa đặt key (hoặc key ngắn hơn 32 ký tự) thì endpoint trả `503` và không làm gì.

3. Server cần sẵn `SUPABASE_SERVICE_ROLE_KEY` (đã có, dùng chung với các route khác).

Key này chỉ dùng được cho endpoint này. Bị lộ thì tạo key mới, thay trên Vercel, redeploy.

## Gọi API

```bash
curl -X POST https://expatsdanang.com/api/guides \
  -H "Authorization: Bearer $GUIDES_API_KEY" \
  -H "Content-Type: application/json" \
  -d @guide.json
```

`guide.json`:

```json
{
  "title": "Best SIM cards for expats in Da Nang",
  "excerpt": "Viettel, Mobifone or Vinaphone? Prices, coverage and where to buy a SIM in Da Nang.",
  "category": "Lifestyle",
  "content_html": "<h2>Which network?</h2><p>…</p><h2>Where to buy</h2><p>…</p>",
  "status": "published",
  "meta_title": "Best SIM Cards in Da Nang (2026)",
  "meta_description": "Compare Viettel, Mobifone and Vinaphone SIM plans for expats in Da Nang.",
  "focus_keyword": "sim card da nang",
  "author_name": "Nam Tran",
  "key_takeaways": ["Viettel has the best coverage outside the city"],
  "faqs": [{ "q": "Do I need a passport?", "a": "Yes, SIMs must be registered to a passport." }],
  "sources": [{ "title": "Viettel — prepaid plans", "url": "https://viettel.vn" }]
}
```

**Thử trước, không ghi gì:** thêm `?dry_run=1` vào URL. API kiểm tra dữ liệu và trả về bản ghi
sẽ được lưu, kèm `"action": "create"` hoặc `"update"`.

## Các trường

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `title` | ✓ | 5–200 ký tự |
| `excerpt` | ✓ | 20–500 ký tự, hiện trên thẻ bài ở `/guides` |
| `category` | ✓ | Một trong: `Banking`, `Visas`, `Housing`, `Transport`, `Lifestyle`, `Health` |
| `content_html` | ✓ | HTML của bài, từ 300 ký tự. Bắt đầu các mục bằng `<h2>` (xem quy tắc bên dưới) |
| `slug` | | Bỏ trống thì tự tạo từ `title`. Chỉ chữ thường, số và dấu gạch ngang |
| `status` | | `draft` (mặc định khi tạo mới) hoặc `published` |
| `published_at` | | ISO 8601, ví dụ `2026-12-18T08:00:00+07:00`. Bỏ trống thì lấy lúc publish lần đầu |
| `meta_title`, `meta_description`, `focus_keyword` | | SEO |
| `og_image_url` | | URL ảnh http(s) |
| `read_time` | | Bỏ trống thì tự tính, ví dụ `"6 min read"` |
| `author_name`, `author_title`, `author_bio`, `author_avatar_url` | | Byline |
| `reviewed_at` | | Ngày kiểm tra lại nội dung, `2026-12-18` |
| `key_takeaways` | | Mảng chuỗi, tối đa 10 |
| `faqs` | | Mảng `{ "q", "a" }`, tối đa 20. Từ 2 câu trở lên thì có FAQ schema |
| `sources` | | Mảng `{ "title", "url" }`, tối đa 20 |

Gửi trường lạ (ví dụ `contentHtml`) sẽ bị báo lỗi chứ không bị bỏ qua.

### Quy tắc cho `content_html`

Bị từ chối nếu có:
- `<h1>`: trang đã hiển thị `title` làm h1. Dùng `<h2>`, `<h3>`.
- `<script>`, `<iframe>`, `<style>`, `<form>` và các thẻ tương tự.
- Thuộc tính sự kiện như `onclick=`, `onerror=`.
- Link `javascript:`, `vbscript:`, `data:`.

Các thẻ editor của admin dùng đều được: `h2`, `h3`, `p`, `ul/ol/li`, `strong`, `em`, `a`, `img`,
`blockquote`, `table`…

## Tạo mới hay cập nhật

Bài được nhận diện theo `slug`:
- Slug chưa có → **tạo mới** (`201`).
- Slug đã có → **cập nhật** (`200`). Chỉ các trường được gửi bị thay đổi; `status` giữ nguyên nếu
  không gửi; ngày publish đầu tiên giữ nguyên.

Vì vậy gửi lại cùng một bài (retry) không tạo bài trùng. Ngược lại, nếu hai bài khác nhau ra
cùng slug thì bài sau ghi đè bài trước: nên tự đặt `slug` hoặc dùng `dry_run` để xem
`action` trước.

Không ghi được vào:
- 12 trang guide dựng tay trong `app/guides/<slug>/` → `409`.
- Bài sponsored (trả phí) → `409`, chỉ sửa trong admin.

## Kết quả

```json
{
  "action": "created",
  "id": "…",
  "slug": "best-sim-cards-for-expats-in-da-nang",
  "status": "published",
  "published_at": "2026-12-18T01:00:00.000Z",
  "updated_at": "2026-12-18T01:00:00.000Z",
  "url": "https://expatsdanang.com/guides/best-sim-cards-for-expats-in-da-nang",
  "revalidated": true
}
```

Khi bài ở trạng thái `published` (hoặc vừa bị chuyển về `draft`), cache của `/guides`, trang bài
và các mục "Related" được xoá, nên thay đổi hiện ngay ở lần truy cập tiếp theo (đã đo trên
production). Bài mới đăng qua API nằm sau các bài có sẵn ở `/guides`, mới nhất trước.

**`/sitemap.xml` cập nhật chậm hơn, trong vòng 1 giờ.** Trên Vercel, sitemap không bị xoá cache
theo yêu cầu (đã thử nhiều cách, xem ghi chú trong `app/api/guides/route.ts`), mà chỉ làm mới theo
chu kỳ ISR 1 giờ (`revalidate` trong `app/sitemap.ts`). Với SEO thì không sao: Google cũng chỉ đọc
lại sitemap theo lịch của họ, và trang `/guides` đã link tới bài ngay lập tức.

## Kiểm tra sau khi release hoặc sau khi đăng bài

Script [scripts/check-guides-api.mjs](../scripts/check-guides-api.mjs) có 2 chế độ. Script đọc key từ
biến môi trường, nếu không có thì đọc `.env.local`.

**Smoke test toàn bộ (sau mỗi lần release):** tạo một bài tạm `zz-api-smoke-…`, publish, sửa,
unpublish rồi xoá. Ở mỗi bước, script kiểm tra trang bài, `/guides` và sitemap. Bài tạm chỉ hiện
trên site khoảng 20 giây. Trên production, sitemap sẽ báo cảnh báo (`!`) chứ không báo lỗi,
vì sitemap chỉ cập nhật trong vòng 1 giờ.

```bash
GUIDES_API_KEY=<key production> node scripts/check-guides-api.mjs --base https://www.expatsdanang.com
```

**Kiểm tra một bài đã đăng (sau mỗi lần đăng):** không ghi gì. Script kiểm tra:
- trang trả 200, có đúng một h1;
- title, meta description, canonical và JSON-LD;
- link nội bộ và ảnh trong bài;
- bài có trong `/guides` và sitemap (sitemap chỉ báo cảnh báo nếu bài mới đăng chưa tới 1 giờ).

```bash
node scripts/check-guides-api.mjs --base https://www.expatsdanang.com --slug best-sim-cards-for-expats-in-da-nang
```

Exit code 0 nghĩa là không có lỗi (có thể có cảnh báo), 1 là có bước lỗi. Danh sách lỗi in ở
cuối. Có thể dùng exit code trong cron để báo động.

## Mã trả về

| Mã | Ý nghĩa |
|---|---|
| `200` / `201` | Đã cập nhật / đã tạo |
| `400` | Dữ liệu sai; `issues` liệt kê từng trường |
| `401` | Thiếu hoặc sai key |
| `409` | Slug thuộc trang dựng tay hoặc bài sponsored |
| `500` | Lỗi database |
| `503` | Server chưa đặt `GUIDES_API_KEY` |
