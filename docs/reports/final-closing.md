# BTL CNPM CC01 nhóm 4 — đối chiếu bàn giao 07/12/2026

Đây là kết quả kiểm tra kỹ thuật do Codex thực hiện, có Claude hỗ trợ review độc lập. Không thay xác nhận của thành viên hoặc biên nhận LMS. Lịch thuyết trình đã được Tường đánh dấu xử lý xong; không mở lại đầu việc đăng ký lịch.

## Master plan và GitHub

[Master plan](https://docs.google.com/spreadsheets/d/1z_K4Uaoy2dUGKJMkAiStlnrZ-ia73v0YJb8wn87KDRo/edit) được đọc trực tiếp ngày 07/12 qua phiên Chrome của Tường. Bảng hiển thị 33/38 task hoàn thành (86,84%); T27/T28 đang làm 0%, T30 90%, T32 80%, T34 20%. T26 ghi Hoàn thành nhưng 90%; T38 ghi Hoàn thành nhưng 0%. Các mốc phase và tab Nghiệm thu còn trạng thái cũ. Không suy tỷ lệ này thành nghiệm thu hệ thống.

Local ban đầu ở `91c4308`. Đã fast-forward tới main `0033d21cb7aa8a98ad871c83ae401a7741d7e620`, gồm PR #21–25; GitHub không có PR mở tại thời điểm kiểm tra. [CI main](https://github.com/tonnytran2511/BTL_CNPM/actions/runs/46630780043/job/142584426679) pass cài mới, format, build, test và năm luồng UI trên Ubuntu/Node 22. Bộ ZIP/Drive từ 29/10 không chứa các thay đổi tháng 11/12.

Ứng viên `codex/final-closing` giữ author commit T27 của Mai Anh `727129b`, bổ sung bản sửa T28, tài liệu và bộ trình bày được đồng bộ. Trạng thái PR/CI của ứng viên phải được đối chiếu riêng với main; không dùng CI main cũ để chứng nhận thay đổi mới.

[PR #26](https://github.com/tonnytran2511/BTL_CNPM/pull/26) được mở dạng nháp để review bộ cuối. Head kỹ thuật `e3b8a2d` có cả [push CI](https://github.com/tonnytran2511/BTL_CNPM/actions/runs/47869103489) và [PR CI](https://github.com/tonnytran2511/BTL_CNPM/actions/runs/47869295513) pass trên Ubuntu/Node 22, gồm cài mới/build/test và UI. Các thay đổi lời dẫn/speaker notes sau head này không thay code ứng dụng; CI head cuối vẫn cần được đọc riêng.

## T27 — evidence đã tìm thấy và tích hợp vào ứng viên

[Execution gốc](../test-runs/2026-11-05-t27-cross-simulation.md) và thư mục `t27-evidence/` có hai oracle engine, bốn subtest HTTP/PostgreSQL; kiểm tra ba scenario, history, giới hạn tài nguyên, đề xuất và bất biến 19 bảng vận hành. Bản gốc có kết quả Windows 140 API/62 web; đây là lịch sử execution, không phải số test của ứng viên mới.

Đợt này chạy lại ứng viên cùng T28 trên macOS trong thư mục sạch: **142 API và 63 web pass, không fail/skip**. Cài dependency, tạo cấu hình mới, format và build pass. Sáu case T27 nằm trong số 142, không cộng lại vào tổng.

Claude review runner/teardown và fixture, ghi nhận giới hạn Windows chưa được chạy lại. Giới hạn hai test file đồng thời không loại bỏ các request race bên trong suite. Đã bỏ phụ thuộc UUID thấp trong IT-36: test đọc source từ recommendation thật và ID xe đủ điều kiện từ snapshot đã lưu. Test cuối để lại lệnh `in_progress` trong cluster tạm rồi harness hủy toàn bộ DB; không tác động DB vận hành. Các thay đổi fixture hoặc thêm assertion seed sau T27 phải xem lại thứ tự chạy này. Chưa chứng minh đã loại hết EBUSY trên Windows; không diễn giải một lần retest xanh thành kết luận đó.

Đã kiểm tra mọi hash log gốc: cả 11 hash khớp khi chuyển LF đang lưu trong Git về CRLF của Windows. Giữ hash lịch sử, bổ sung `repositoryEvidenceSha256` cho đúng byte LF hiện tại. Các cờ chưa commit/push trong manifest là trạng thái tại execution gốc; ghi chú mới phân biệt với remote commit đã tồn tại. Chưa có xác nhận Mai Anh đã tự review/giải thích, nên không tự đánh T27 Hoàn thành trên master plan.

Gói review Claude đã tải về và được đọc lại: log Linux/Node 22 của main+T27, hash CRLF/LF và ví dụ donor khác làm fixture cũ fail. `git merge-tree` dựng lại đúng tree `b7593e36155752c890fc0e26ad8894f4c63041a2`. Bản sao chọn lọc tại [claude-review](../test-runs/2026-12-07-final-closing/claude-review/). Log này chưa có guard T28 mới, nên không dùng làm chứng cứ T28 đã pass; CI ứng viên và execution macOS kiểm chứng phần đó.

## T28 — xe đã trả nhưng còn sự cố mở

**T28-R01, P2:** tạo chuyến, báo sự cố khi xe `in_use`, trả xe thành công. Trip trở thành `completed` và xe về Hub đích, nhưng `/vehicles` vẫn liệt kê xe có incident `open`; thao tác đặt trực tiếp cũng thiếu guard incident. Pickup T17 có guard nên người dùng có thể bị kẹt ở lượt đặt không thể nhận.

Regression mới trong `tests/operations.test.mjs` thất bại trên main tại assertion tìm kiếm (`true !== false`). Lần bổ sung theo review đặt assertion API trước và tái hiện trực tiếp **201 thay vì 409** trên source main. Sửa RentalRepository lọc incident khi tìm và ReservationService kiểm tra lại qua RentalTx sau khóa xe, trả 409 trước ghi reservation. Operations vẫn sở hữu việc tạo/resolve incident. Không đổi trạng thái maintenance hoặc đóng sự cố thay module khác.

Sau sửa suite operations **14/14 pass**: xe trả còn incident bị ẩn/chặn đặt trực tiếp, không tạo reservation active; có hai incident thì resolve một vẫn bị chặn; resolve hết mới xuất hiện/đặt lại được; lịch sử trip cũ vẫn completed. Cùng key từng trả 409 được dùng lại thành công sau resolve. Race tất định giữ khóa xe ở client ghi incident, quan sát request đặt thực sự bị chặn qua PostgreSQL rồi commit incident; request đặt phải trả 409, xe vẫn available và không sinh reservation. Hồi quy đầy đủ 142 API/63 web pass. [Log trước/sau và cài mới](../test-runs/2026-12-07-final-closing/) giữ kết quả thực. Chưa giả xác nhận test chéo của Quỳnh Anh hoặc review của Duy Tân.

## Report, slide và video

Report Markdown/PDF và cả hai file PPTX được cập nhật theo kết quả mới; slide giữ 10 trang, speaker notes và phân vai. Video demo 3 phút được quay lại từ ứng viên trên DB/Chromium tạm, không dùng tài khoản hoặc DB vận hành. Manifest của bộ ZIP ghi commit và hash từng payload; script đóng gói từ chối working tree chưa commit để tránh nộp source cũ.

Phản hồi giảng viên ngày 01/12 trong Gmail trường đã được đọc trực tiếp: không còn slot tuần 50, nhóm có thể quay **video thuyết trình** rồi tải vào chỗ nộp report trên LMS để thầy xem xét. Video demo 3 phút chỉ là phần trình diễn, chưa phải video thuyết trình khoảng 20 phút theo rubric. Chưa xác minh có bản ghi thuyết trình đầy đủ của nhóm. Không tự tạo giọng thành viên hoặc coi giọng tổng hợp là bằng chứng từng người đã trình bày.

Tường xác nhận trong chat ngày 07/12: **chưa có video thuyết trình và biên nhận**; nhóm sẽ tự thu âm. Đã chuẩn bị [lời dẫn và thời lượng 20 phút](presentation-narration.md), phân vai đề xuất và speaker notes cho 10 slide. Demo chiếm ba phút tại 15:30–18:30. Chưa đánh dấu T32/video thuyết trình hoàn thành; cần bản ghi giọng thật và review của nhóm.

## Đóng góp thành viên và gate còn cần xác nhận

| Thành viên | Dấu vết kỹ thuật đã có                                                   | Xác nhận còn thiếu                                        |
| ---------- | ------------------------------------------------------------------------ | --------------------------------------------------------- |
| Minh Tường | Nền tảng/auth/dashboard, tích hợp, T23–25/T29–34; PR #19 và lịch sử main | Đọc/chốt bộ cuối, điều phối video và biên nhận nộp        |
| Duy Tân    | Rental T06–08/T16–17, test chéo parking/charging T26; PR #16/#20         | Review guard T28 và tự giải thích phần thuê xe            |
| Mai Anh    | Parking/charging T09–11/T18–20; commit T27 `727129b` và evidence         | Review T27, xác nhận phần sạc/simulation đã tự kiểm tra   |
| Quỳnh Anh  | Hub/vận hành T12/T21/T35/T37, T28; PR #17/#22/#24                        | Test chéo lại T28 sau sửa và giải thích sự cố/điều chuyển |
| Minh Khuê  | Simulation T13/T22/T36, T38; PR #18/#21/#23                              | Xác nhận phần simulation và nội dung trình bày            |

Không tự quy đổi số commit hoặc phần trăm task thành phần trăm đóng góp/điểm cá nhân. Chưa có xác nhận đầy đủ của năm người, buổi rehearsal hoặc bản ghi trình bày từng phần trong lần kiểm tra này.

## Xác minh nộp bài

Đã kiểm tra Gmail cá nhân và Gmail trường của Tường; thư liên quan xác nhận hướng nộp video qua LMS, không có biên nhận CNPM trong các kết quả tìm kiếm đã đọc. Đây không chứng minh nhóm chưa nộp. BK-LMS chuyển tới HCMUT SSO, chưa có phiên đăng nhập để mở đúng môn/bài nộp.

T34 giữ **chưa xác minh**: cần đăng nhập LMS, mở đúng CNPM CC01/nhóm 4, đọc hạn/định dạng/dung lượng và trạng thái submission, đối chiếu danh sách file thực; lưu biên nhận sau nộp. Không nộp vào nơi suy đoán hoặc dùng bộ ZIP/Drive như bằng chứng nộp LMS. Nếu đã nộp, kiểm tra bản nộp có source mới và video thuyết trình theo phản hồi 01/12 trước khi thay file.

Codex hỗ trợ truy xuất nguồn, code/test, review, tài liệu và đóng gói; Claude hỗ trợ review kỹ thuật qua ứng dụng trên máy theo phân công chỉ đọc. Kết quả chạy/CI có log riêng; nhận xét của AI không thay nghiệm thu hoặc phần trình bày của sinh viên.
