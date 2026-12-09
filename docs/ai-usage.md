# Nhật ký hỗ trợ AI

09/12/2026 — Theo yêu cầu Tường tích hợp commit campus song ngữ của Mai Anh vào main, Codex cập nhật script kiểm tra UI theo luồng chọn Hub trước, thêm kiểm tra chuyển VI/EN và lưu lựa chọn, đồng bộ form sự cố theo phiên sạc hiện tại, bổ sung hồi quy HTTP/PostgreSQL cho hồ sơ, hỗ trợ công khai và đóng tài khoản. Các kiểm tra tự động và CI không thay review hay nghiệm thu của thành viên.

07/12/2026 — bổ sung bàn giao trình bày: Tường xác nhận chưa có video thuyết trình/biên nhận và chọn nhóm tự thu âm. Codex chuẩn bị lời dẫn và mốc 20 phút (gồm demo 3 phút), đưa vào speaker notes; không bàn giao video thuyết trình giọng tổng hợp thay nhóm. Bằng chứng review T27 của Claude được tải qua UI, đọc log và đối chiếu lại tree merge `b7593e3`; giữ là bằng chứng supplemental của bản main+T27, không dùng thay CI có T28.

07/12/2026: Theo yêu cầu Tường hoàn tất BTL và phối hợp Claude, Codex đọc master plan/GitHub/Gmail trường qua phiên đăng nhập đúng người, đồng bộ main, tích hợp evidence T27, tái hiện/sửa T28 tại repository/service thuê xe và chạy regression/cài mới. Claude được giao review chỉ đọc qua ứng dụng, không sửa file cùng Codex. Codex đồng bộ report/PPTX/demo/ZIP, ghi giới hạn và các gate đóng góp/video thuyết trình/LMS tại docs/reports/final-closing.md. Không dùng tài khoản Drive/Gmail Vy Châu làm nguồn của Tường; không giả xác nhận thành viên, buổi trình bày hoặc biên nhận nộp. Các mục bên dưới ghi trạng thái tại execution lịch sử, không thay trạng thái Git hiện tại.

05/11/2026: Theo yêu cầu Mai Anh hoàn thành T27 trên BTL_T27_Work, Codex bổ sung kiểm thử chéo Simulation T22 với projection đỗ/sạc qua HTTP/PostgreSQL tạm, oracle chỉ số, tính bất biến 19 bảng, đề xuất và revalidation điều chuyển cũ. Phát hiện/sửa đường dừng demo Windows bằng IPC và giới hạn số test file đồng thời để tránh tranh tài nguyên PostgreSQL; không sửa engine/quy tắc vận hành khi chưa thấy defect. Báo cáo/evidence tại docs/test-runs/2026-11-05-t27-cross-simulation.md. Chưa peer review, commit, merge hoặc push; thành viên cần tự đọc, demo và giải thích.

25/10/2026: Theo yêu cầu Minh Khuê, Codex triển khai T22 sau khi T19/T20/T21 đã có trên nền 8b93438, sau đó làm T36. Thêm projection read-only do chủ module sở hữu, engine ba kịch bản/metrics/recommendations, history và retry key, UI/hook/API/model riêng, migration 007, kiểm thử PostgreSQL/HTTP, 60 seeds × 3 scenarios và regression frontend. Codex tự review và sửa history race, ghi rõ giả định parking/charging và hạn chế visual verification. Không tự thực thi recommendation hoặc cập nhật worksheet; chưa peer review/commit/push. Minh Khuê cần đọc, demo và giải thích trước tích hợp; execution tại docs/test-runs/2026-10-25-t22-t36.md.

23/10/2026: Theo yêu cầu Minh Tường hoàn tất sau T35, Codex review bản PR #13 đã merge, thêm regression HTTP/PostgreSQL (đặc biệt incident/delete đồng thời), chạy build/test và demo UI trên DB tạm; xác minh TXT tải thực tế, lưu ảnh/báo cáo và cập nhật tài liệu T14. Không triển khai thay T16/T19–T22/T37, không tự xác nhận peer review hoặc khả năng giải thích của thành viên.

20/10/2026: Theo yêu cầu Minh Tường làm T14, Codex tích hợp PR #11, chạy demo Chrome trên Nest/Vite/PostgreSQL riêng cho thuê xe, đặt/check-in/out, queue sạc và simulation; kiểm tra API T12 và hash 13 bảng trước/sau simulation. Bổ sung runner demo database tạm, báo cáo T14, bằng chứng JSON, defect/gap log và cập nhật use case/thiết kế. Minh Tường chọn ghi T35 là phụ thuộc còn chờ, không triển khai thay owner; chưa nghiệm thu đủ T14. Không xác nhận video, peer review hoặc TXT download khi chưa có bằng chứng.

20/10/2026: Theo yêu cầu Minh Tường thực hiện task tuần 2 từ bảng phân công, Codex hỗ trợ T15: rà polling/auth/error, xác minh danh tính/role trước refresh, xử lý dashboard 403 và sự kiện online, che message nội bộ 5xx; bổ sung regression tests frontend và kiểm tra API/PostgreSQL xuyên module đặt/hủy xe. Codex hỗ trợ soạn execution log và phần báo cáo tuần 2 T24, ghi rõ các gate T23/T25 chưa đủ điều kiện. Kiểm thử tự động không thay thế peer review, demo và khả năng giải thích của Minh Tường; không tự cập nhật tiến độ bảng Google Sheets.

14/10/2026: Codex hỗ trợ dự thảo yêu cầu/thiết kế, đề xuất stack, khởi tạo code nền tảng, migration/seed, auth/dashboard và integration test. Nội dung trong repository được AI tạo/chỉnh sửa với chỉ dẫn của nhóm trưởng.

Nhóm cần tự review, chỉnh sửa và chạy lại; ghi rõ các phần đã được thành viên kiểm tra hoặc phát triển thêm. Không coi nhật ký này là khai báo báo cáo cuối đã hoàn tất, và không khẳng định review của sinh viên khi chưa thực hiện.

15/10/2026: Codex hỗ trợ soạn 15 use case, hai source UML use-case diagram, kế hoạch 36 testcase tích hợp và traceability. Đây là tài liệu thiết kế/test plan; chưa phải bằng chứng chạy case hoặc review của sinh viên.

15/10/2026: Codex hỗ trợ T15/T29: sửa lifecycle polling/session/chi tiết Hub, giữ mã lỗi API, thêm test frontend với Vitest/jsdom và regression test quyền tài khoản trên PostgreSQL thật; ghi execution log. Nhóm trưởng đã xác nhận cả nhóm đồng ý phần T01–T05 trước thay đổi này. Code bổ sung trong branch dashboard vẫn cần review; không coi xác nhận cũ là review code mới.

15/10/2026: Codex tiếp tục thêm deadline request từ cấu hình công khai, kiểm thử timeout/cancellation/recovery, session rotation/hash/cookie và rate limit trên API instance riêng. Kiểm tra Chrome mất kết nối/phục hồi bằng mô phỏng mạng riêng cho tab, sau đó trả mạng về bình thường. Cập nhật yêu cầu Node >=22.13 cho dependency test; code mới vẫn chờ review.
15/10/2026: Theo yêu cầu của Mai Anh, Codex hỗ trợ viết code local T09–T11: migration đỗ/sạc, MobilityModule/service allocation, API client/hooks/UI, test tích hợp và tài liệu. Đồng thời sửa cấu hình UTF-8 khi tạo PostgreSQL local trên Windows và retry cleanup test. Chưa commit/push GitHub theo yêu cầu của Mai Anh; chưa có peer review/merge. Mai Anh cần đọc, chạy demo và giải thích được phần mình trước bàn giao.

17/10/2026: Theo yêu cầu Minh Khuê, Codex hỗ trợ T13: hợp đồng demand simulation, engine, validation/API, hook/UI, test và tài liệu giả định. Minh Khuê cần review, demo và giải thích model trước bàn giao; chưa coi là peer review hay phê duyệt giả định của nhóm.

17/10/2026: Codex hỗ trợ yêu cầu Minh Khuê tách trang mô phỏng, thêm điều hướng và hướng dẫn sử dụng tiếng Việt trong ứng dụng.

17/10/2026: Codex chuyển hướng dẫn thành popup trên trang simulation theo yêu cầu Minh Khuê, bổ sung giải thích seed cạnh ô nhập.

17/10/2026: Theo yêu cầu Minh Khuê, Codex tinh chỉnh layout simulation, bỏ nút đóng trùng và helper seed, thêm tải báo cáo TXT từ kết quả hoàn thành.

17/10/2026: Codex tách thiết lập cơ bản/nâng cao, seed mặc định 42 theo yêu cầu Minh Khuê và thêm nút về đầu trang.

17/10/2026: Codex giữ thanh điều hướng khi cuộn và bỏ nút về đầu trang theo yêu cầu Minh Khuê.

17/10/2026: Theo yêu cầu Minh Khuê, Codex bỏ mục thu gọn nâng cao, hiển thị trực tiếp Seed mặc định 42 với ghi chú ngắn.

17/10/2026: Codex thêm nút ngẫu nhiên tham số simulation theo yêu cầu Minh Khuê, tuân thủ giới hạn API và giữ Hub/kết quả cũ.

18/10/2026: Codex hỗ trợ nhóm trưởng giải quyết conflict và tích hợp tài liệu use case với main sau T13; giữ nguyên lịch sử hỗ trợ AI của các module.

18/10/2026: Codex hỗ trợ giải quyết conflict PR #2 sau T13, ghép API client có deadline dùng chung, giữ onRetry/session-expiry ở chi tiết Hub và chạy lại build/API/frontend tests. Không coi kiểm tra tự động là demo UI của sinh viên.

18/10/2026: Codex hỗ trợ nhóm trưởng tích hợp PR #6 với main sau #1/#2/#5; sửa hàm format trùng, tách orchestration/xác nhận khỏi UI, ngăn phản hồi mutation cũ ảnh hưởng phiên mới và bổ sung regression tests. Tác giả cần demo và giải thích phần T07.

18/10/2026: Codex hỗ trợ nhóm trưởng giải quyết conflict PR #7 với #1/#2/#5/#6, tách DTO/repository/service, chuyển cập nhật trạng thái xe qua RentalService trong cùng transaction, từ chối description trắng bằng 400 và thêm test PostgreSQL/HTTP cho T12/rental concurrency/rollback. Cập nhật tài liệu phạm vi chưa triển khai; không khẳng định peer review/demo của thành viên.

20/10/2026: Codex tiếp tục kiểm tra T15 trong IAB với Nest API/PostgreSQL tạm riêng: đặt/hủy, polling tự nhận thay đổi DB và đổi role operator về student làm UI reset. Đã dọn fixture; không dùng dữ liệu vận hành. Kiểm tra này không thay cho peer review/demo của thành viên.

20/10/2026: Theo yêu cầu tiếp tục của Minh Tường, Codex rà và chuẩn bị tích hợp PR #8/T08 lên nền T15: giải quyết conflict giữ nguyên simulation/dashboard/operations, tách điều phối và lựa chọn Hub khỏi UI, bảo vệ generation của mutation, hiển thị mọi chuyến active, cấu hình số Hub gợi ý và khóa Hub trước xe. Codex bổ sung test browser/API/PostgreSQL, cập nhật contract/sequence và ghi giới hạn. Giữ tác giả commit gốc T08; phần sửa tích hợp cần Minh Tường/Duy Tân review và giải thích.

20/10/2026: Theo yêu cầu Mai Anh, Codex chuyển phần T18 sang worktree riêng trên nền main c73dabe trong folder BTL_CNPM-main (2), giữ các module đã tích hợp. Bổ sung service/repository/model giữ cổng xe cá nhân nguyên tử, test PostgreSQL đồng thời/rollback và tài liệu. npm test trên nền tích hợp pass 54 API + 18 frontend tests. Không viết thay rental/incident; các contract chưa có được ghi rõ. T18 được lưu commit local để T19 kế thừa; chưa push, peer review/merge phần mới.

23/10/2026: Codex hỗ trợ Mai Anh cập nhật nhánh T18 với main a80ca54 trên folder (3)), giải quyết 5 xung đột giữ cả test/tài liệu hai phía; thêm 5 vòng phân bổ sạc/xóa cổng đồng thời. Build, 84 API + 40 frontend tests và format/diff checks pass. Chưa push, chưa peer review/merge bản cập nhật.

T19: Codex hỗ trợ điều phối sạc xe cá nhân, UI operator, kiểm thử và tài liệu. Quy tắc ưu tiên là đề xuất cần review; chưa tích hợp sạc xe thuê hoặc sự cố cổng.

20/10/2026 — Theo yêu cầu Mai Anh, Codex bổ sung RentalChargingService và nối sạc xe thuê vào T19, UI operator, kiểm thử tranh chấp/rollback và tài liệu. Không còn chờ tích hợp Duy Tân cho luồng này; T20 sự cố vẫn riêng.

23/10/2026: Theo yêu cầu Mai Anh, Codex cập nhật T19 với main e918f9d và T18 đã merge, giữ test/tài liệu của các module. Tách RentalChargingModule để tránh phụ thuộc vòng với T08, giữ các sửa đồng bộ/cuộn dọc và thêm thông tin T19 vào README. Build, 102 backend + 48 frontend tests và format/diff checks pass; chưa push T19/peer review.

23/10/2026: Theo yêu cầu Mai Anh, Codex triển khai T20 trên nhánh riêng kế thừa T19: service/repository/controller, tích hợp incident cùng PoolClient, gián đoạn và cập nhật pin/requeue, repair, UI hooks và kiểm thử PostgreSQL/HTTP/cạnh tranh/rollback. Khai báo này không thay peer review và giải thích của thành viên; chưa push/merge T20.

24/10/2026: Theo yêu cầu Minh Tường, Codex review T19/T20, tái hiện lỗi pin khi đổi cổng/phiên, kiểm tra bản sửa `225db0c` của Mai Anh và tích hợp T20 lên main đã có T19. Codex giải quyết conflict README, giữ hướng dẫn setup, cập nhật trạng thái tài liệu và chạy build/format cùng 103 test backend + 56 test frontend đều pass. Không thay xác nhận nghiệm thu hoặc giải thích của thành viên.

24/10/2026: Theo yêu cầu Minh Tường, Codex tích hợp main `0f1a10a` vào PR #17 của Quỳnh Anh, giải quyết conflict operations/rental/CSS và duplicate import. Codex nối actor của T20 sang operation log T37, bổ sung regression log đúng một lần và khóa Hub không chặn FK của reservation, cập nhật tài liệu và kiểm tra build/test/format. Giữ commit gốc thành viên; phần sửa tích hợp cần được thành viên hiểu và giải thích.

27/10/2026: Theo yêu cầu Minh Tường, Codex rà PR #16 và #18, kiểm tra bản sửa SQL idempotency của Duy Tân, tích hợp main vào nhánh Minh Khuê và chuyển truy vấn thời gian snapshot xuống HubsRepository. Codex review ranh giới module/snapshot, chạy build, format và test trên bản tích hợp; cập nhật bằng chứng và sheet theo kết quả đã merge. Không thay demo/nghiệm thu hoặc giải thích phần việc của thành viên.

## 28/10/2026 — T23/T24/T25 và phần leader tuần 3

Theo yêu cầu Minh Tường, Codex đọc bảng Công việc qua Chrome và đối chiếu hai PDF local, AGENTS/DESIGN cùng code main 376b160. Codex bổ sung regression HTTP/PostgreSQL xuyên rental/charging/incident/redistribution/simulation và ma trận quyền; kiểm tra Chrome; sửa tài liệu lỗi thời; soạn báo cáo tổng hợp, sơ đồ, coverage map, phân vai/rehearsal/storyboard và slide. Script verify:delivery kiểm tra cài mới/build/test trong thư mục cô lập cùng host. Kết quả thực và giới hạn lưu trong execution 28/10. Không nhận là sinh viên đã peer review/test chéo, quay video, rehearsal, chạy máy khác hay nộp bài. Nhóm phải đọc, xác nhận, giải thích và chịu trách nhiệm về nội dung trước nộp.

Bổ sung cùng ngày: Codex phát hiện demo runner treo khi shutdown còn HMR socket, sửa thứ tự đóng Vite/HTTP và bổ sung regression tiến trình/DB tạm thật. Giữ bằng chứng lỗi và retest ở execution/defect W23-R01.

Codex tiếp tục đọc diagnostics CI và sửa teardown fixture T16 (W23-T02), chạy lại 12 test. Khi Page không còn mở được trong phiên mới, xuất lại bộ slide cục bộ từ layout đã review, cập nhật count và kiểm tra package/layout/font/import; bản cục bộ thay bản Page trong manifest.

## 29/10/2026 — video và bộ bàn giao

Codex dùng Playwright trên Chromium/DB tạm theo ủy quyền Minh Tường để quay luồng thật, kiểm tra TXT/history và dữ liệu Hub không đổi. Có hỗ trợ dựng báo cáo PDF/UML, slide final, lời dẫn/phụ đề và gói ZIP/checksum. Video dùng giọng đọc tổng hợp macOS Linh, không clone giọng hoặc mạo danh người trình bày; rút ngắn đoạn chờ đến lịch đặt đỗ, không đổi đồng hồ/DB vượt điều kiện. Review kỹ thuật và CI không thay xác nhận kiểm thử chéo, rehearsal hoặc biên nhận nộp bài của sinh viên.

05/11/2026: Codex hỗ trợ Minh Khuê T38 trên baseline 91c4308: bổ sung ma trận biên recommendation và regression HTTP nối simulation với điều chuyển khi nguồn/đích thay đổi. Engine T13/T22/T36/T38 10/10 pass qua dist có sẵn; build và HTTP/PostgreSQL bị chặn ở dependency/runtime chưa hoàn tất. Chưa sửa production, chưa xác nhận T38 hoàn thành hoặc peer review. Chi tiết tại `docs/test-runs/2026-11-05-t38-cross-test.md`.

05/11/2026 (kiểm tra lại T38): Codex phục hồi dependency cloud placeholder từ npm cache có kiểm tra integrity; import runtime thành công. Targeted suite: 10 simulation pass, operations setup bị sandbox chặn listen 127.0.0.1 (EPERM). Build chưa hoàn tất khi đọc type dependency. Bổ sung checklist manual M01–M08; chưa tự xác nhận kết quả HTTP hoặc thao tác của Minh Khuê.

23/11/2026: Codex hỗ trợ Minh Khuê chạy lại T38 trên main `3478f56`, tái hiện lỗi mất cảnh báo điều chuyển khi polling, sửa hook, bổ sung regression và chạy checklist Chrome M01–M08 với PostgreSQL tạm. Kết quả và giới hạn tại [execution T38](test-runs/2026-11-23-t38-cross-test.md). Bản sửa chờ nhóm review/tích hợp.
