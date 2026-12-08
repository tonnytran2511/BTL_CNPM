# Quy ước giao diện web (design pass 08/12/2026)

Mục tiêu: giao diện đọc như một công cụ vận hành do người làm, không như template landing page. Áp dụng cho `apps/web`; không đổi hợp đồng API, hook hay quy tắc nghiệp vụ.

## Kết luận rút ra từ tham khảo

Nguồn: GOV.UK Design System (summary list, table), các bài phân tích "giao diện trông như AI làm" (saasui.design, dev.to), đánh giá ứng dụng Citi Bike và Transit.

1. **Không dùng nhãn viết hoa giãn chữ (eyebrow) trên mọi tiêu đề.** Đây là dấu hiệu template phổ biến nhất. Tiêu đề tự đủ nghĩa; nhãn phụ chỉ giữ khi mang thông tin (ví dụ "Bước 1/3").
2. **Không khẩu hiệu.** Bỏ "Một mạng lưới. Nhiều điểm đến.", slogan chân trang, mũi tên trang trí ↗ → ↻. Chữ trên giao diện nói đúng việc người dùng làm được.
3. **Một hệ màu nhỏ.** Nền giấy ấm, nền trắng cho vùng làm việc, một màu nhấn xanh đậm cho hành động chính, cam/đỏ chỉ cho cảnh báo/lỗi. Không phân biệt khu vực bằng nền pastel (xanh lá, xanh dương, be).
4. **Không thẻ nào "nổi" hơn chỉ để trang trí.** Bỏ thẻ chỉ số đầu tiên tô đậm; bốn chỉ số là một dải chia bằng đường kẻ.
5. **Viền mảnh, bo góc nhỏ (4–6px), không đổ bóng.** Danh sách xe/đặt xe là các dòng kẻ ngang như bảng, không phải chồng thẻ bo tròn.
6. **Số liệu canh cột** (`tabular-nums`); mã xe dùng font monospace để dễ dò.
7. **Nút theo kích thước nội dung**, không kéo hết chiều ngang form; mỗi khu vực một hành động chính.
8. **Khoảng cách theo nhóm**: chặt trong nhóm, thoáng giữa nhóm; mép trái của thanh trên cùng thẳng hàng với cột nội dung.
9. **Trạng thái rỗng là chữ hướng dẫn**, viền đứt nhạt, không chiếm như một thẻ nội dung.
10. **Tên đối tượng là liên kết** (tên Hub mở chi tiết), thay cho nút "Chi tiết ↗" đứng riêng.

## Token

Định nghĩa trong lớp cuối `apps/web/src/styles.css`: `--ink`, `--ink-2`, `--muted`, `--paper`, `--surface`, `--line`, `--line-strong`, `--green`, `--green-tint`, `--warn(-tint)`, `--danger(-tint)`, `--radius`, `--radius-box`. Thêm màu mới thì thêm token, không viết mã hex rời.

Font giữ Be Vietnam Pro (thiết kế cho tiếng Việt), cỡ nền 15px, tiêu đề đậm 650, không giãn chữ âm mạnh.
