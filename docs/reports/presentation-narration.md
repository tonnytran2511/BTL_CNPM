# Lời dẫn video thuyết trình — BTL CNPM CC01 nhóm 4

Bản nháp ngày 07/12/2026, theo ứng viên `codex/final-closing`. Phân vai dưới đây là đề xuất để nhóm review/thu âm, không xác nhận từng người đã trình bày. Theo lựa chọn của Tường, nhóm sẽ tự thu âm phần thuyết trình. Giữ khai báo giọng tổng hợp Linh cho đoạn demo đã có. Thời lượng là mục tiêu tập dượt, chưa phải kết quả ghi âm. Video demo 3 phút được phát nguyên đoạn tại phần 9. Nội dung kỹ thuật đối chiếu với system-report.md, final-closing.md và các execution logs; không thay biên nhận nộp LMS.

| Phần | Slide                 | Thời lượng mục tiêu | Phần phụ trách đề xuất   |
| ---- | --------------------- | ------------------- | ------------------------ |
| 1    | Giới thiệu            | 00:00–00:35         | Minh Tường               |
| 2    | Người dùng và phạm vi | 00:35–01:45         | Minh Tường               |
| 3    | Kiến trúc             | 01:45–03:35         | Minh Tường               |
| 4    | Thuê xe               | 03:35–05:55         | Duy Tân                  |
| 5    | Đỗ và sạc             | 05:55–08:25         | Mai Anh                  |
| 6    | Vận hành              | 08:25–10:25         | Quỳnh Anh                |
| 7    | What-if               | 10:25–13:05         | Minh Khuê                |
| 8    | Kiểm thử              | 13:05–15:30         | Minh Tường và chủ module |
| 9    | Demo                  | 15:30–18:30         | Phát video quay sẵn      |
| 10   | Đánh giá và AI        | 18:30–20:00         | Minh Tường và cả nhóm    |

## Cách thu âm và kiểm tra

- Mỗi người đọc, sửa câu chữ cho tự nhiên và xác minh phần mình trước khi thu. Mốc bảng là giới hạn tập dượt; chưa có đo thời lượng hoặc xác nhận đã trình bày.
- Thu slide 1–8 và 10 theo người phụ trách; chèn video demo 180 giây ở phần 9 với âm thanh gốc. Khi dùng PowerPoint để xuất video, chèn MP4 vào slide 9 và kiểm tra video thực sự phát trong file xuất; không chỉ để tên file trên slide.
- Không đọc lại mã nguồn, đường dẫn hoặc mọi con số trên slide. Dành khoảng nghỉ để chỉ sơ đồ, trạng thái và ví dụ; nếu vượt 20 phút, ưu tiên quy tắc, transaction, lỗi đã tái hiện và giới hạn kiểm chứng.
- Sau ghép, xem từ đầu đến cuối: nghe rõ, không lệch slide/giọng, demo phát đủ, không có credentials; lưu tên người nói/phần đã review và thời lượng thực. Chỉ xác nhận đóng góp sau khi có nội dung ghi thật.

## 01 — Giới thiệu

Kính chào thầy. Chúng em trình bày dự án Smart E-Mobility Hub, bài tập lớn Công nghệ phần mềm, lớp CC01, nhóm 4. Hệ thống hỗ trợ điều phối xe điện dùng chung, chỗ đỗ và cổng sạc trong khu đô thị Đại học Quốc gia Thành phố Hồ Chí Minh.

Bài trình bày đi qua phạm vi, kiến trúc, nghiệp vụ, mô phỏng, kiểm thử và demo quay sẵn. Nhóm khai báo việc dùng AI trong phần cuối; phần demo dùng giọng tổng hợp Linh. Nội dung kỹ thuật và bản trình bày cuối vẫn do các thành viên kiểm tra, giải thích và chịu trách nhiệm.

## 02 — Người dùng và phạm vi

Hệ thống có hai vai trò. Sinh viên tìm xe tại các Hub, lọc theo loại và mức pin, đặt giữ, nhận rồi trả xe. Với xe cá nhân, sinh viên đăng ký xe, đặt thời gian đỗ, xác nhận vào hoặc rời chỗ và gửi nhu cầu sạc. Reservation, trip và xe cá nhân được bảo vệ theo quyền sở hữu.

Người vận hành theo dõi toàn mạng, cấu hình Hub và sức chứa, điều phối hàng chờ sạc, xử lý sự cố, tạo lệnh điều chuyển và xem nhật ký. Vai trò này có thể chạy What-if để so sánh tình huống giả định. Đề xuất chỉ hỗ trợ quyết định, không tự giữ tài nguyên hoặc thay đổi vận hành.

Phạm vi gồm web, API, database và simulation. Nhóm sử dụng dữ liệu giả lập qua seed có cấu hình. Sau khởi tạo, giao diện đọc trạng thái qua API và database; seed không thay kết quả thao tác. Thanh toán, IoT thật, mobile riêng, bản đồ ba chiều và dự báo học máy nằm ngoài phạm vi nhóm chọn.

Ưu tiên xuyên suốt là quyền và tính nhất quán của tài nguyên. Một thông báo UI chưa đủ để kết luận thành công: server phải kiểm tra điều kiện và dữ liệu sau transaction.

## 03 — Kiến trúc và quyền quyết định

Frontend dùng React, TypeScript và Vite. Backend dùng NestJS và TypeScript. PostgreSQL lưu dữ liệu qua pg và migration SQL. Simulator cũng dùng TypeScript để chia sẻ hợp đồng dữ liệu và kiểm thử với backend.

Nhóm chọn một backend theo module. Các module có thể phối hợp trong cùng transaction khi nhận trả xe, sạc hoặc điều chuyển. So với các dịch vụ độc lập, cách này giảm chi phí triển khai và giao dịch phân tán. Đánh đổi là phải thống nhất model, migration, thứ tự khóa và quyền sở hữu dữ liệu.

Component và page chỉ hiển thị, nhận props và nối sự kiện với handler. Hook giữ trạng thái giao diện, gọi API client; model tách riêng. Client có deadline và gửi cookie phiên. Khi lỗi tạm, giao diện có thể giữ dữ liệu đã tải với thông tin thời gian để người dùng nhận biết dữ liệu cũ.

Backend guard xác thực và kiểm tra quyền; controller kiểm tra đầu vào. Service hoặc domain quyết định nghiệp vụ, repository giữ SQL và transaction. Utils là phép tính thuần. Vì vậy, khả năng đặt xe được quyết định ở server, không phụ thuộc một nút có hiện trên UI hay không.

TripService gọi AllocationPort để cấp hoặc giải phóng chỗ. Operations gọi service rental khi giữ hoặc di chuyển xe. Luồng sạc dùng service công bố cho xe thuê và sự cố cổng. Các lời gọi dùng cùng kết nối transaction để lỗi giữa chừng rollback toàn bộ.

Token phiên ngẫu nhiên nằm trong cookie HttpOnly; database lưu hash token. Mật khẩu dùng scrypt và salt. Mỗi request được kiểm tra quyền hiện tại; mutation có cookie còn kiểm tra Origin. UI theo vai trò giúp điều hướng, backend quyết định cuối cùng.

## 04 — Vòng đời thuê xe

Luồng thuê gồm tìm, đặt, nhận và trả. Khi tìm, server chỉ trả xe available tại Hub active, đủ pin theo cấu hình và không có incident xe đang mở. Người dùng được nâng yêu cầu pin, không được hạ ngưỡng tối thiểu. Hub, xe, pin và trạng thái trên UI đều là dữ liệu động.

Khi đặt, backend khóa hàng xe rồi kiểm tra lại điều kiện. Xe hợp lệ chuyển reserved và có reservation active, với thời hạn từ settings. Các thay đổi commit cùng nhau. Unique constraint cho reservation active bảo vệ bổ sung: hai người đặt cùng xe chỉ một request thành công.

Hủy hoặc hết hạn giải phóng quyền giữ xe. Hết hạn dùng đồng hồ database và kiểm tra lại khi nhiều request cùng quan sát một lượt quá hạn. Reservation kết thúc không quay lại active. Cập nhật xe có điều kiện để không ghi đè trạng thái của workflow khác.

Nhận xe kiểm tra chủ lượt đặt, thời hạn, Hub, pin và incident sau khi khóa. Reservation thành fulfilled, trip active được tạo, xe sang in use và chỗ nguồn được giải phóng trong cùng transaction. Một bước lỗi thì tất cả rollback; không tách thành các request cập nhật rời rạc.

Trả xe chỉ hoàn tất khi Hub đích hoạt động và có chỗ cấp được. Sau khi chiếm chỗ, trip mới completed và xe về Hub đích. Đích đầy thì trip vẫn active. Gợi ý Hub khác lấy từ cấu hình và không giữ chỗ.

T28 tái hiện xe vừa trả nhưng còn incident mở vẫn được tìm và đặt lại. Pickup đã chặn, khiến người dùng giữ một lượt không thể nhận. Bản sửa lọc incident khi tìm và kiểm tra lại trong service đặt sau khóa xe, trước khi ghi dữ liệu.

Trả xe không đóng incident. Có hai sự cố thì xử lý một chưa đủ cho thuê lại. Regression kiểm tra chặn đặt, không tạo reservation mới, giữ history completed và phục hồi sau khi resolve hết. Cùng mã idempotency từng trả lỗi được gửi lại thành công sau khi sự cố được xử lý. Request chờ khóa cũng phải thấy incident vừa commit, thay vì dựa vào trạng thái trước khi chờ.

## 05 — Chỗ đỗ và vòng đời sạc

Module quản lý xe cá nhân, lịch đỗ, yêu cầu và phiên sạc. Thiết kế tách lịch tương lai khỏi trạng thái chiếm chỗ vật lý. Khoảng thời gian bao gồm lúc bắt đầu và không bao gồm lúc kết thúc: hai lịch tiếp giáp có thể hợp lệ, còn lịch giao nhau trên cùng tài nguyên phải bị chặn.

Chỗ occupied hoặc held còn hạn không được hứa tiếp khi chưa biết giờ rời. Check-in xác nhận chiếm chỗ, check-out giải phóng. Xe quá giờ chưa check-out vẫn occupied; hệ thống không tự xóa xe khỏi chỗ để lịch sau trở nên hợp lệ. Đây là chính sách bảo thủ được công bố.

Sức chứa, thời lượng đỗ và ngưỡng nghiệp vụ lấy từ cấu hình đã kiểm tra. Phân bổ chạy trong transaction với ràng buộc database. UI phản hồi lỗi và giữ thông tin cần sửa khi mutation thất bại.

Yêu cầu sạc queued là nhu cầu, chưa giữ cổng. Bộ điều phối xếp hàng theo thời gian chờ tối đa, thời điểm cần xe, pin thấp và tiêu chí phá hòa. Ngưỡng lấy từ settings. Thuật toán thứ tự là hàm thuần; service kiểm tra lại quyền và khả năng cấp cổng.

Khi phân bổ, hệ thống khóa Hub, xe, request và cổng theo thứ tự thống nhất; kiểm tra chủ xe, vị trí, pin, incident và trạng thái. Giữ cổng, đổi request allocated và tạo session scheduled là nguyên tử. Xe thuê sang charging ngay khi được giữ cho phiên scheduled để không bị cấp cho thuê hoặc điều chuyển khác.

Operator bắt đầu phiên và xác nhận pin quan sát khi kết thúc. Hệ thống không tự tăng pin theo thời gian hoặc giả số đo IoT. Hoàn tất cần đạt pin mục tiêu; request, session, cổng và xe được cập nhật cùng transaction.

Cổng hỏng trong phiên làm session interrupted, cổng failed và tạo incident/log. Pin quan sát được giữ. Nhu cầu chưa đạt quay queued nhưng giữ thời điểm chờ cũ. Sau repair có thể phân bổ phiên mới; phiên đã gián đoạn không được hồi sinh. Cổng failed hoặc có incident mở không nhận việc mới.

Test HTTP/PostgreSQL kiểm tra sức chứa, xung đột, rollback, owner và phục hồi. Kết quả có giới hạn theo các case đã chạy; không khẳng định bao phủ mọi lịch hoặc thứ tự đồng thời.

## 06 — Điều chuyển và nhật ký vận hành

Operator cấu hình Hub và tài nguyên, tạo hoặc xử lý incident, điều chuyển và tra cứu lịch sử. Giảm sức chứa phải kiểm tra chỗ occupied, hold còn hạn và dữ liệu tham chiếu; không xóa tài nguyên đang có cam kết.

Lệnh đi qua pending, in progress, completed, hoặc được hủy trước khi chạy. Pending chưa giữ hay di chuyển xe. Start kiểm tra lại Hub, xe available tại nguồn và incident mở, vì điều kiện có thể đổi sau lúc tạo lệnh. Xe đang thuê hoặc sạc không thể được cấp thêm cho điều chuyển.

Start đổi toàn bộ xe đủ điều kiện sang redistributing trong transaction. Nếu một xe không hợp lệ, cả lệnh bị từ chối; không giữ một phần danh sách. Khóa Hub và xe phối hợp với rental để hai luồng không cùng cấp một xe.

Complete xác minh lại nguồn, đích, xe và incident; gọi allocation để giải phóng nguồn, chiếm chỗ đích; gọi rental cập nhật vị trí. Cùng transaction đóng lệnh và ghi log. Đích đầy thì rollback toàn bộ, giữ in progress và không ghi completed giả.

Log ghi loại và mã lệnh, action, actor, thời gian và trạng thái trước sau. Actor lấy từ session, không nhận tùy ý từ body. Đây là dấu vết đối chiếu thao tác đã commit.

Incident xe/Hub hiện không tự đổi maintenance/inactive và không cứu hộ trip. Cứu hộ và hủy điều chuyển đã chạy còn ngoài phạm vi. UI vận hành có polling; bản sửa T38 giữ lỗi thao tác khi tải dữ liệu mới thành công, để operator đọc cảnh báo và sửa điều kiện trước khi thử lại.

## 07 — What-if trên snapshot chỉ đọc

What-if lấy trạng thái ban đầu và tham số, chạy mô hình rồi so baseline với scenario. Ba kịch bản là tăng nhu cầu thuê, chiếm thêm chỗ đỗ và giả hỏng cổng sạc. Chúng thể hiện tác động trong giả định công bố, không phải dự báo nhu cầu đã hiệu chuẩn.

Snapshot đi qua service chủ dữ liệu trong transaction nhất quán chỉ đọc, gồm Hub, xe đủ điều kiện, chỗ cấp được, cổng, lịch và hàng chờ. Timestamp do database cấp. Simulation không sửa các bảng vận hành của module khác.

Engine là hàm thuần nhận snapshot, tham số, seed, limits và model version. Baseline và scenario dùng cùng snapshot/seed. Cùng toàn bộ đầu vào cho cùng kết quả. Request mới có snapshot khác có thể cho kết quả khác; seed không phải yếu tố duy nhất quyết định.

Backend kiểm tra horizon, bước thời gian, giới hạn số bước, lượng request và tài nguyên chọn. Limits lấy từ settings và được lưu với kết quả, để người đọc biết điều kiện mô hình.

Thuê và đỗ bảo toàn nhu cầu: demand bằng served cộng unserved; tài nguyên không âm. Xe thuê rời đi một lần trong horizon; chưa mô phỏng toàn bộ chuyến quay về, thời gian đi hay hao pin. Lịch đỗ giao horizon có thể loại chỗ khỏi khả năng cấp suốt run theo chính sách bảo thủ.

Sạc bảo toàn demand bằng served cộng queued; completed không lớn hơn served. Service time là tham số mô hình, không phải năng lượng theo pin hoặc công suất thật. Utilization dùng thời gian cổng bận trên tổng thời gian cổng lắp đặt. Chỉ số không áp dụng trả null.

Recommendation dựa trên thiếu hụt và tài nguyên của Hub active khác. Lượng điều chuyển giới hạn bởi xe nguồn, chỗ đích và nhu cầu thiếu. Không có phương án thì review capacity, không bịa Hub hoặc tài nguyên. Đề xuất có reason, timestamp và yêu cầu kiểm tra lại.

Để thực hiện, operator tạo lệnh nghiệp vụ thông thường. Backend revalidate nguồn khi start và chỗ khi complete. Một reservation mới hoặc đích đầy có thể khiến lệnh bị từ chối dù snapshot cũ hợp lệ. Recommendation không giữ tài nguyên.

History lưu snapshot, params, limits, model và result riêng. Mở history không chạy lại engine hay viết đè bản cũ. TXT cho phép đọc lại giả định/kết quả. T27 kiểm tra oracle độc lập, bất biến 19 bảng vận hành và revalidation khi thực hiện đề xuất cũ.

## 08 — Kiểm thử và bằng chứng

Nhóm tách test plan khỏi execution. Kế hoạch tích hợp có 36 case cùng liên kết yêu cầu, use case và business rule. Case có trong kế hoạch chưa đồng nghĩa pass; lần chạy phải ghi môi trường, source, dữ liệu, lệnh, kết quả và giới hạn.

Kỹ thuật gồm phân lớp tương đương cho DTO/quyền, giá trị biên cho pin/thời gian/capacity, state transition cho reservation/trip/session/order. Concurrency kiểm tra tranh tài nguyên; fault injection kiểm tra rollback. Simulation dùng oracle, bảo toàn nhu cầu, seed và bất biến snapshot.

Cài mới ngày 07 tháng 12 trên macOS trong thư mục sạch, với cấu hình và database tạm, đã pass dependency, format, build, 142 backend và 63 frontend, không fail hoặc skip. Đây là một execution, không cộng nhiều lần chạy hoặc biến assertion thành test.

Ví dụ 32 nhóm endpoint với anonymous/student tạo 64 phản hồi trong một regression, không phải 64 test độc lập. Sáu case T27 đã nằm trong tổng 142 backend. Kết quả Windows cũ giữ riêng như lịch sử.

T28 trước sửa chứng minh đặt trực tiếp trả 201 thay vì 409 với xe đã trả còn incident. Sau sửa không có reservation mới, phải resolve hết incident, history completed giữ nguyên và cùng key retry được sau khi xử lý.

Race tất định giữ khóa xe ở client riêng, gửi request đặt thật rồi quan sát PostgreSQL xác nhận request đang chờ. Test ghi incident và commit; request đặt sau khóa phải thấy incident, trả 409, không sinh reservation. Nhờ vậy test kiểm tra cả điều kiện sau khi chờ transaction.

Runner Chromium dùng phiên student/operator riêng để kiểm tra năm luồng UI. Nó tải và đọc ba TXT, mở history, xác minh Hub không đổi sau simulation. Demo tiếp theo được quay từ luồng này trên DB tạm.

Chưa đo tải production, chưa pentest hoặc chứng minh mọi interleaving. Test và review AI không thay việc mỗi thành viên hiểu, tự kiểm tra và giải thích phần mình.

## 09 — Demo quay sẵn

Phát nguyên video `Smart-E-Mobility-Hub-demo.mp4`, dài khoảng 180 giây. Không đọc lời dẫn chồng lên âm thanh demo. Video có DB tạm, năm luồng UI thật, giọng tổng hợp Linh và rút ngắn đoạn chờ đặt đỗ. Sau video, chuyển sang phần đánh giá.

## 10 — Đánh giá, giới hạn và trách nhiệm

Dự án có bản tích hợp thuê xe, đỗ sạc, quản lý Hub, incident, điều chuyển và What-if, với dữ liệu động từ API/PostgreSQL. Nhóm tập trung kiểm tra quyền ở server, commit tài nguyên liên quan trong cùng transaction và revalidate đề xuất khi đưa vào vận hành.

Đánh đổi là simulation đơn giản, chưa hiệu chuẩn nhu cầu, chưa telemetry hoặc hao pin, chưa cứu hộ trip hay tự phân bổ sạc theo thời gian. Hệ thống chạy local; mục tiêu tải và các điều kiện production như giám sát, backup, HTTPS chưa được nghiệm thu trong phạm vi đã kiểm tra.

Bài học là thống nhất model, đơn vị, trạng thái, API và thứ tự khóa trước tích hợp. Snapshot cũ không bảo đảm tài nguyên còn hợp lệ. UI phải giữ phản hồi lỗi, không tạo thành công giả. Seed phục vụ đầu vào, không thay bằng chứng kết quả.

Codex hỗ trợ code, review, test, tài liệu; Claude hỗ trợ review độc lập. Demo dùng giọng tổng hợp Linh có khai báo. Thành viên review nội dung, tự giải thích phần được giao và xác nhận bản cuối. ZIP có commit/checksum để đối chiếu; biên nhận LMS được lưu sau nộp thành công.

Cảm ơn thầy đã theo dõi. Chúng em sẵn sàng giải thích thêm về thiết kế và các bằng chứng kiểm thử.
