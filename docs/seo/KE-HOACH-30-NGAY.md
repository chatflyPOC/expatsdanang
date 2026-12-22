# Kế hoạch SEO 30 ngày: 23/12/2026 – 21/01/2027

Lập ngày 22/12/2026. Job hằng ngày đọc file này và ghi kết quả vào [NHAT-KY.md](NHAT-KY.md).

## Nguyên tắc

1. **Không bịa số liệu.** Số nào cũng phải có nguồn. Chưa có GSC thì ghi "chưa có dữ liệu".
2. **Không tự xuất bản, không chi tiền.** Bài mới nằm ở `content/drafts/` với `status: "draft"`. Không đẩy lên `main`, không gọi API guide thật, không gửi email outreach khi Nam chưa duyệt.
3. **Bài về luật, visa, y tế** cần nguồn chính thức hoặc báo lớn, và phải đọc được nguồn. Không điền `reviewed_at` thay Nam.
4. Không thêm trang mới cho từ khóa đã có trang. Sửa trang cũ trước.

## Mục tiêu và cách đo

Chưa có số nền, nên chưa đặt mục tiêu bằng con số. Khi có GSC, tuần đầu tiên dùng để chốt số nền.

| Mục tiêu | Chỉ số | Nguồn |
|---|---|---|
| Traffic quốc tế | Click, impression không chứa tên thương hiệu, tách theo quốc gia | GSC |
| Khách thuê căn hộ | Click vào `/housing` và các guide nhà ở | GSC |
| Khách thuê xe máy | Click vào `/motorbike-rental` và các guide xe | GSC |
| Liên hệ WhatsApp | Lượt bấm link `wa.me`; tin nhắn mở đầu có tên trang | GA4 (outbound click), Clarity, WhatsApp |
| Thương hiệu | Impression của truy vấn chứa "expats da nang" | GSC |

Nút WhatsApp trong guide và trang dịch vụ điền sẵn tên trang khách đang đọc, nên đếm được trang nào mang khách về ngay trong hộp thư.

## Audit ngày 22/12/2026

**Site thật (www.expatsdanang.com):** 141 URL trong sitemap đều trả 200, có một H1, canonical đúng, không noindex, không trùng title. Không thấy link nội bộ hỏng. Có 24 guide đang hiển thị (12 tĩnh, 12 từ cơ sở dữ liệu).

**Cần sửa gấp:** 6 guide đang hiển thị có thông tin sai về e-visa và IDP. Bản sửa từng câu: `content/drafts/SUA-6-GUIDE-DANG-HIEN-THI.md`.

**Số liệu GSC duy nhất hiện có** lấy từ commit bc4771e, 24/11–19/12/2026: trang Yamaha XMAX 300 có 209 impression, vị trí trung bình 5,9. Bốn trang Kawasaki Z300, Yamaha MT-03, Honda CB150X và KTM Duke 390 đã có click. Người dùng tìm theo tên mẫu xe, nên các trang này được ưu tiên.

Phần dưới đo trên bản build của nhánh, với cơ sở dữ liệu giả.

**Đạt:** 12 guide tĩnh, trang chủ, FAQ, `/housing`, `/motorbike-rental` và 4 trang dịch vụ đều trả 200, có đúng một H1, có JSON-LD và không tràn ngang ở khổ 390px.

**Đã sửa trên nhánh:**

- Visa và ngân hàng: thông tin cũ trái với guide của chính site (mức phạt quá hạn, gia hạn e-visa, phí thẻ tạm trú).
- FAQ: điều kiện mở tài khoản, gia hạn visa, bằng lái.
- Trang dịch vụ: title có "Da Nang" và đúng nhu cầu tìm; thêm nút WhatsApp; hiện đủ nội dung tình huống.
- Guide lưu trong cơ sở dữ liệu: thêm nút WhatsApp và kiểu hiển thị cho bảng.

**Còn lại:**

| Trang | Vấn đề | Việc cần làm |
|---|---|---|
| `car-with-driver`, `day-trips`, `vietnamese-driving-licence`, `expat-groups`, `cost-of-living`, `healthcare` | Title 70–75 ký tự (tính cả tên site), dễ bị cắt | Rút còn khoảng 60 |
| `self-drive-car`, `car-with-driver`, `making-friends` | Meta description 183–196 ký tự | Rút còn khoảng 155 |
| `/housing` | Phần chữ mỏng (257 từ khi chưa có tin đăng) | Thêm giá, cọc, quy trình thuê, câu hỏi thường gặp; số lấy từ tin đăng thật |
| 5 trang xe đang có người tìm (XMAX 300, Z300, MT-03, CB150X, Duke 390) | Thiếu thông số, nội dung gần giống nhau | Bổ sung dung tích, năm, màu, tầm giá thuê từ dữ liệu của Nam |
| 4 trang xe máy (`motorbike-rental-da-nang`, `scooter-…`, `monthly-…`, trang `/motorbike-rental`) | Trùng ý định tìm kiếm | Chờ GSC, giữ trang mạnh nhất rồi redirect 301 |
| 5 trang nhà ở, 2 trang khu vực sống | Trùng ý định tìm kiếm | Như trên |
| `content/international-driving-permit-2026.md` | Nói IDP 1949 (Mỹ, AAA) được chấp nhận hoàn toàn: **sai**, trái với guide bằng lái | Viết lại. Bài chưa hiển thị (site trả 404) |
| `content/big-bike-rental-legal-guide.md` | Có khẳng định pháp lý chưa kiểm chứng | Không xuất bản khi chưa kiểm tra |

## Từ khóa và khoảng trống nội dung

Chưa có số lượng tìm kiếm. Thứ tự dưới đây dựa trên kết quả tìm kiếm quan sát được và mức gần với doanh thu.

| Ưu tiên | Chủ đề | Từ khóa chính | Phục vụ | Trạng thái |
|---|---|---|---|---|
| 1 | Thuê nhà, thuê xe dịp Tết 2027 | tet 2027 da nang rent | Căn hộ, xe | Đã viết |
| 1 | Đặt cọc xe và hộ chiếu | motorbike rental deposit da nang passport | Xe | Đã viết |
| 2 | Tiền cọc và số tháng trả trước khi thuê nhà | da nang apartment deposit | Căn hộ | Tuần 1 |
| 2 | Bằng nước nào được lái xe máy | can i ride a motorbike in da nang | Xe | Tuần 2, viết lại bài IDP |
| 2 | Hết hạn e-visa: ra và vào lại | vietnam visa run da nang | Visa | Tuần 2 |
| 3 | Đăng ký tạm trú khi thuê căn hộ | temporary residence registration da nang | Căn hộ | Tuần 3, cập nhật bài cũ |
| 3 | Thuê căn hộ theo tháng cho người làm từ xa | monthly apartment rental da nang | Căn hộ | Tuần 3, cập nhật bài cũ |
| 3 | Chi phí thật khi thuê xe theo tháng | monthly motorbike rental da nang | Xe | Tuần 4, cập nhật bài cũ |

Đối thủ gặp trong kết quả tìm kiếm: rentdanang.app, danangbikes, motorbikedanang.com, motorvina, originvietnam, basedanang, expat.com, vietnamtourism.com. Bài về cọc xe họ thường viết chung chung. Nghiên cứu ngày 22/12 không thấy bài nào về thuê nhà dịp Tết 2027.

## Lịch

**Tuần 1 (23–29/12): nền và bài gấp**
- [ ] Nam duyệt bản sửa 6 guide đang hiển thị
- [ ] Nam duyệt và xuất bản 2 bài đã viết. Bài Tết cần lên trước: nghỉ Tết từ 4 đến 10/2/2027
- [ ] Nam kết nối GSC; job lấy số nền 90 ngày
- [x] Kiểm tra site thật: sitemap, robots, bài đang hiển thị, link hỏng
- [ ] Rút title và meta description các guide trong bảng audit
- [ ] Viết bài tiền cọc thuê nhà

**Tuần 2 (30/12–5/1): xe máy và visa**
- [ ] Viết lại bài IDP
- [ ] Viết bài ra và vào lại khi e-visa hết hạn
- [ ] Bổ sung 5 trang mẫu xe đang có người tìm

**Tuần 3 (6–12/1): căn hộ**
- [ ] Bổ sung `/housing`
- [ ] Cập nhật bài tạm trú và bài thuê theo tháng
- [ ] Soạn sẵn nội dung giới thiệu cho backlink nhóm A

**Tuần 4 (13–21/1): gộp trang và đánh giá**
- [ ] Đề xuất gộp trang trùng lặp dựa trên GSC
- [ ] Cập nhật bài thuê xe theo tháng
- [ ] Báo cáo 30 ngày và kế hoạch tháng sau

## Liên kết nội bộ

- Guide về xe dẫn tới `/motorbike-rental`; guide về nhà dẫn tới `/housing`. Mỗi bài có ít nhất một link trong thân bài.
- Hai bài mới đã khai báo sẵn trong `lib/internal-links.ts`. Link tự hiện khi bài được xuất bản, trước đó không tạo link hỏng.
- Bài mới phải được ít nhất 2 trang cũ dẫn tới.

## Backlink

Không mua link, không spam diễn đàn. Job chỉ soạn nội dung, Nam là người gửi.

| Nhóm | Nơi | Cách làm |
|---|---|---|
| A. Tự đăng ký | Google Business Profile, expat.com (danh bạ doanh nghiệp), expatexchange | Khai cùng tên, địa chỉ, số điện thoại như footer. Kiểm tra phí trước, có phí thì hỏi Nam |
| B. Đối tác | Chủ nhà, tiệm xe, coworking, quán đang có trong danh bạ của site | Xin link từ website của họ về trang giới thiệu họ |
| C. Hữu ích | Diễn đàn expat.com, nhóm expat Đà Nẵng | Trả lời câu hỏi thật về cọc xe, Tết; chỉ đính link khi trả lời đúng câu hỏi |
| D. Biên tập | Vietnam Coracle và các trang trong `content/BACKLINK_STRATEGY.md` | Đề nghị bổ sung nguồn, sau khi bài đã lên |

Mục tiêu "50+ backlink trong tháng đầu" ở file chiến lược cũ không có cơ sở. Bỏ mục tiêu đó, chỉ đếm link thật có được.

## Đánh giá hằng tuần (thứ Hai)

1. Lấy GSC 7 ngày và so với 7 ngày trước: click, impression, CTR, vị trí theo trang, truy vấn, quốc gia. Chưa kết nối thì ghi rõ là chưa có.
2. Điều chỉnh:
   - Vị trí 8–20, nhiều impression: bổ sung nội dung và link nội bộ cho trang đó.
   - Vị trí tốt, CTR thấp: viết lại title và description.
   - Hai trang cùng nhận một truy vấn: đưa vào danh sách gộp.
   - Bài có index nhưng 28 ngày không có impression: xem lại ý định tìm kiếm, không viết thêm bài cùng loại.
3. Đổi thứ tự lịch nếu số liệu cho thấy cần, ghi lý do vào nhật ký.

## Cần Nam xác nhận

- Giá đón sân bay: chỗ ghi "from $12", bảng giá lại bắt đầu từ $15.
- Các tuyên bố "200+ expats", lời đánh giá 5 sao và cứu hộ 24/7: có bằng chứng không? Không có thì nên bỏ.
- Quy trình kiểm tra bằng lái khi giao xe cho người nước ngoài.
