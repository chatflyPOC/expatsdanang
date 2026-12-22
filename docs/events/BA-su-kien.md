# Phân tích nghiệp vụ: Sự kiện cho expats ở Đà Nẵng

Ngày 22/12/2026. Thiết kế đi kèm: https://claude.ai/artifact/FMb863vJApWRYgp9JovENw

## 1. Kết luận

- **Nên làm.** Site đang giúp expats tìm nhà, xe, giấy tờ, tức những việc chỉ làm một lần. Sự kiện là lý do để họ quay lại mỗi tuần.
- **Dùng lại được luồng trả phí hiện có** (form, VietQR, admin duyệt, email). Phần mới là dữ liệu sự kiện, gói 50 lượt và ba trang công khai.
- **Rủi ro lớn nhất là lịch trống**, không phải kỹ thuật. Cần có sẵn khoảng 20 sự kiện sắp diễn ra trước khi mở tab.
- **Mỗi buổi tính một lượt.** Quán có nhiều sự kiện hằng tuần sẽ hết gói nhanh, xem mục 4 và mục 10.

## 2. Yêu cầu của bạn và cách hiểu

| Yêu cầu | Cách hiểu trong bản này |
|---|---|
| Tab sự kiện cho expats | Tab `Events`, đường dẫn `/events`, tiêu đề trang "What's on in Da Nang for expats" |
| Hiển thị cách điệu | Mô-típ "tờ lịch bloc", poster tự vẽ theo loại sự kiện |
| Đơn vị đăng ký, phí $2 mỗi lần | Một buổi: $2, tức 53,000 VND theo tỷ giá và cách làm tròn đang dùng trong code |
| Gói 1 năm $30, tối đa 50 sự kiện | Year pass: $30, tức 789,000 VND, 50 lượt trong 12 tháng |
| Học bố cục Reality | Học thứ tự thông tin; giữ màu, font và nút của site mình |
| Thay section "Where to live" bằng danh mục sự kiện | Section mới gồm lịch hôm nay, 4 sự kiện nổi bật và 8 loại sự kiện |

## 3. Học gì từ app.realitydn.com

| Reality làm | Mình làm |
|---|---|
| Bảng "Tonight" nằm trên cùng, trước cả lời giới thiệu | Giữ. Đưa vào tờ lịch lớn ghi ngày hôm nay |
| "Up next": 1 poster lớn và 4 poster nhỏ | Giữ |
| "Coming up": danh sách dòng, mỗi dòng lặp lại ngày | Gom theo ngày, mỗi ngày một tờ lịch, đỡ lặp |
| Lịch tuần chia theo giờ | Lịch tuần xếp chồng theo ngày. Cách chia giờ làm chữ vỡ khi nhiều sự kiện trùng giờ, mà lịch cả thành phố còn trùng nhiều hơn một quán |
| Trang chi tiết: poster trái, thông tin và nút phải | Giữ |
| Đăng nhập Google để RSVP, theo dõi chuỗi sự kiện | Chưa làm, vì site chưa có tài khoản người dùng. Thay bằng "Ask the host on WhatsApp" và "Add to calendar" |
| Ảnh các buổi trước | Giai đoạn 2 |

Khác biệt gốc: Reality là một địa điểm tự làm poster, còn mình gom nhiều đơn vị. Vì vậy cần thêm khu vực, đơn vị tổ chức, ngôn ngữ, và poster dự phòng cho đơn vị không có ảnh đẹp.

## 4. Quy tắc bán hàng

Điều 1 đã chốt, các điều còn lại là đề xuất.

1. **Mỗi buổi tính một lượt** (bạn chốt ngày 22/12/2026). Một sự kiện nhiều buổi vẫn dùng chung một trang, nhưng trả tiền theo số buổi: 1 buổi $2 (53,000 VND), 2 buổi $4 (106,000 VND), 4 buổi $8 (211,000 VND).
2. **Gói có lợi từ buổi thứ 16.** 15 buổi lẻ đã bằng $30. Dùng hết 50 lượt thì còn $0.60 mỗi buổi. Một sự kiện hằng tuần chạy cả năm cần 52 lượt, nên gói gần như chỉ đủ cho một sự kiện hằng tuần. Đơn vị được mua thêm gói khi hết lượt.
3. Gói tính 12 tháng từ ngày xác nhận tiền. Lượt không dùng sẽ hết hạn, không cộng dồn.
4. Sự kiện phải gửi trước khi gói hết hạn và diễn ra trong vòng 90 ngày kể từ ngày gửi.
5. Sự kiện bị từ chối: đơn lẻ được hoàn 100%, gói được trả lại toàn bộ lượt của các buổi đó.
6. Đơn vị tự huỷ một buổi đã đăng: không hoàn tiền, không trả lượt. Sửa giờ, địa điểm, ảnh thì miễn phí.
7. Gửi trước giờ bắt đầu ít nhất 48 giờ, cam kết duyệt trong 24 giờ. Cam kết "2 ngày làm việc" đang dùng cho listing quá chậm với sự kiện.
8. Nội dung trả phí phải ghi rõ do đơn vị đăng, giống listing. Không bán huy hiệu verified.
9. Giá sự kiện không thuộc đợt ưu đãi đến 20/01/2027.

## 5. Người dùng và nhu cầu

| Ai | Cần gì | Đáp ứng bằng |
|---|---|---|
| Expat mới đến, đi một mình | Tối nay có gì, nói tiếng Anh được không, đi một mình có ngại không | Lịch hôm nay, dòng ngôn ngữ, dòng "Easy to join on your own" |
| Expat ở lâu, có gia đình | Cuối tuần này, có gì cho trẻ em | Lọc "This weekend", loại "Family & kids" |
| Quán, studio, câu lạc bộ | Đăng nhanh, không cần thiết kế, không cần tài khoản | Form một trang, poster tự vẽ, link quản lý gói qua email |
| Admin | Không đăng nhầm sự kiện ảo, không mất công với đơn $2 | Hàng chờ xếp theo giờ bắt đầu, giai đoạn 2 tự xác nhận tiền |

## 6. Phạm vi

**Giai đoạn 1**
- `/events`: danh sách, tuần, lọc theo ngày, loại, miễn phí
- `/events/[slug]`: chi tiết, thêm vào lịch, chia sẻ, chỉ đường, liên hệ
- `/advertise/event`: form, chọn $2 hoặc $30, xem trước poster
- `/advertise/pass/[token]`: số lượt còn lại, đăng mới, nhân bản sự kiện cũ
- Section trang chủ, tab menu, thẻ thứ ba ở `/advertise`
- Admin: tab Events (duyệt, sửa, huỷ, tự thêm sự kiện biên tập)

**Giai đoạn 2:** tự xác nhận chuyển khoản (SePay hoặc Casso), nhắc gia hạn gói, bản tin cuối tuần, ảnh buổi trước, trang riêng cho từng loại.

**Chưa làm:** bán vé, tài khoản expat, bình luận, đếm người tham gia.

## 7. Luồng và trạng thái

**Sự kiện lẻ:** điền form → quét VietQR → admin xác nhận tiền → admin duyệt → lên trang, gửi email → tự chuyển "đã kết thúc".

**Gói năm:** mua gói → admin xác nhận tiền → email chứa link quản lý → mỗi sự kiện gửi từ link vào thẳng hàng chờ duyệt, không trả tiền lại.

| Trạng thái hiển thị | Điều kiện | Trên web |
|---|---|---|
| Sắp diễn ra | Đã đăng, chưa tới giờ | Hiện bình thường |
| Đang diễn ra | Giữa giờ bắt đầu và kết thúc | Nhãn "On now", đứng đầu |
| Hết chỗ | Đơn vị báo | Vẫn hiện, nhãn "Full" |
| Đã huỷ | Đơn vị hoặc admin huỷ | Trang chi tiết báo "Cancelled", rời danh sách sau ngày diễn ra |
| Đã kết thúc | Qua buổi cuối cùng | Rời danh sách; trang còn mở, gợi ý sự kiện khác |

## 8. Yêu cầu và tiêu chí nghiệm thu

| Mã | Yêu cầu | Nghiệm thu |
|---|---|---|
| E1 | Lịch hôm nay | Đúng ngày giờ Việt Nam dù người xem ở múi giờ khác. Sự kiện 19:00–02:00 vẫn "On now" lúc 01:00 |
| E2 | Lọc | Kết hợp được ngày và loại. Không có kết quả thì hiện nút "Show all events" |
| E3 | Không có sự kiện hôm nay | Tờ lịch chuyển sang ngày gần nhất có sự kiện, ghi đúng ngày đó |
| E4 | Trang chủ | Dưới 3 sự kiện sắp tới thì ẩn section, không để khung trống |
| E5 | Thêm vào lịch | File .ics và link Google Calendar đúng giờ, đúng địa điểm |
| E6 | Đăng sự kiện | Giá do server quyết định. Giờ kết thúc phải sau giờ bắt đầu; qua nửa đêm được hiểu là hôm sau |
| E7 | Trừ lượt | Trừ đúng bằng số buổi. Không đủ lượt thì báo còn bao nhiêu và không trừ gì. Hai người gửi cùng lúc khi còn 1 lượt: chỉ một người thành công |
| E8 | Trả lượt | Bị từ chối thì toàn bộ lượt của sự kiện quay lại ngay |
| E13 | Sự kiện admin tự thêm | Trang chi tiết ghi "Added by our team" kèm link nguồn, không ghi "Posted and paid for by the host". Không tạo đơn hàng, không trừ lượt |
| E12 | Tính tiền nhiều buổi | Form hiện tổng USD và VND ngay khi thêm hoặc bớt buổi. Server tính lại theo số buổi |
| E9 | Poster | Không có ảnh thì dùng tranh theo loại. Ảnh dọc, ngang, vuông đều không che chữ |
| E10 | Sửa sự kiện đã đăng | Đổi ngày, giờ, địa điểm phải duyệt lại; bản cũ vẫn hiện trong lúc chờ |
| E11 | Báo sai | Link "Report a problem" gửi về admin |

**Trường bắt buộc:** tên (tối đa 60 ký tự), loại, ngày, giờ bắt đầu và kết thúc, địa điểm, khu vực, link bản đồ, giá, cách liên hệ, mô tả tiếng Anh, tên đơn vị, email. **Tuỳ chọn:** poster, ngôn ngữ, lặp lại, phù hợp đi một mình.

**Tám loại:** Social & language, Music & nightlife, Food & drink, Sport & outdoors, Arts & workshops, Wellness, Business & tech, Family & kids.

## 9. Tác động lên code hiện tại

- **Cache trang chủ:** `app/page.tsx` đang `revalidate = 86400`. Để nguyên thì "tonight" có thể là hôm qua. Cần giảm xuống khoảng 15 phút và tính nhãn "On now" ở trình duyệt.
- **Menu:** ghi chú trong `components/Navbar.tsx` nói thanh menu chỉ dư khoảng 10px ở bề ngang 1024–1279px. Thêm tab sẽ tràn, nên thiết kế thu nút WhatsApp còn biểu tượng ở khoảng đó.
- **Mất link SEO:** section cũ là chỗ duy nhất trên trang chủ dẫn thẳng tới bài chọn khu vực. Thiết kế giữ lại một dòng link ở cuối section mới.
- **`submissions`:** thêm `kind` là `event` và `event_pass`. `duration_months = 0` hiện nghĩa là trọn đời, nên câu chữ cho sự kiện phải tách riêng.
- **Bảng mới:** `events`, `event_dates` (mỗi buổi một dòng), `event_passes` (token, số lượt, ngày hết hạn). Trừ lượt bằng một hàm trong database để đạt E7.
- **Giới hạn gửi:** API đang cho 5 đơn mỗi giờ theo IP. Đơn vị có gói cần giới hạn riêng theo token.
- **Liên hệ riêng tư:** email và số điện thoại người đặt không được trả ra trang công khai.
- **SEO:** Google khuyên gắn dữ liệu Event ở trang của từng sự kiện, mỗi sự kiện một URL, không gắn ở trang danh sách. Chuỗi lặp dùng một trang và khai báo buổi gần nhất. ([Google Search Central](https://developers.google.com/search/docs/appearance/structured-data/event))

## 10. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Lịch trống lúc ra mắt | Admin tự thêm khoảng 20 sự kiện, có xin phép đơn vị và ghi nguồn. Tặng 5–10 đơn vị đầu tiên một số lượt miễn phí |
| Đơn $2 tốn công hơn tiền thu | Ưu tiên bán gói. Khi vượt khoảng 20 đơn lẻ một tháng thì làm tự xác nhận tiền |
| Quán có nhiều sự kiện hằng tuần thấy gói quá nhỏ (4 sự kiện mỗi tuần cần 208 lượt một năm) | Cho mua nhiều gói. Theo dõi số gói hết lượt trước 6 tháng để cân nhắc gói lớn hơn |
| Sự kiện ảo, huỷ không báo | Duyệt tay, bắt buộc có cách liên hệ, link báo sai. Tái phạm thì khoá gói |
| Giấy phép biểu diễn | Đơn vị cam kết tự chịu trách nhiệm. Quy định đang thay đổi: Bộ VHTTDL đề xuất chuyển từ chấp thuận sang thông báo ([Tạp chí Luật sư](https://lsvn.vn/bo-vh-tt-dl-de-xuat-chuyen-tu-chap-thuan-sang-thong-bao-trong-to-chuc-hoat-dong-nghe-thuat-bieu-dien-a180996.html)). Tôi chưa xác minh quy định đang áp dụng, nên hỏi luật sư |
| Sự kiện rượu bia, poker | Cấm cờ bạc như quy định hiện có. Quảng cáo rượu bia cần hỏi luật sư trước khi nhận |

## 11. Đo hiệu quả

Theo dõi trong 90 ngày đầu; các mốc là đề xuất, chưa có số liệu nền.

- Luôn có ít nhất 15 sự kiện trong 7 ngày tới
- Tỷ lệ người xem trang chi tiết bấm liên hệ, chỉ đường hoặc thêm vào lịch: từ 10%
- Số gói năm bán được: 10
- Thời gian duyệt trung vị: dưới 24 giờ

## 12. Quyết định đã chốt (22/12/2026)

1. Mỗi buổi tính một lượt, không gộp buổi lặp lại.
2. Admin được tự thêm sự kiện miễn phí để lấp lịch lúc đầu, có ghi rõ nguồn.
3. Giai đoạn 1 admin xác nhận tiền bằng tay như hiện nay. Tự xác nhận chuyển khoản để sang giai đoạn 2.
