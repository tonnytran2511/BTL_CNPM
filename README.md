# Smart E-Mobility Hub

## T22 — simulation mở rộng (local chờ review)

Trang Mô phỏng có ba kịch bản tăng nhu cầu lấy xe, chiếm thêm chỗ đỗ và cổng sạc hỏng; so sánh baseline/scenario, timeline, impact, đề xuất tham khảo và lịch sử lưu PostgreSQL riêng. Chạy `npm run db:migrate` để áp dụng migration 007 trước khi dùng; không cần reset DB hoặc seed lại dữ liệu vận hành. Dropdown cho phép chọn T22 hoặc T13 cũ; hướng dẫn T13 nằm trong phần T13. Đọc [giả định và giới hạn T22](docs/scenarios.md) trước demo; service time sạc là tham số giả lập, không phải dự báo pin/năng lượng. Không tự áp dụng đề xuất vào vận hành.

Nền tảng bài tập lớn CNPM HK261, nhóm 5 người. Frontend React/TypeScript/Vite; backend NestJS/TypeScript; PostgreSQL với migration SQL và `pg`.

## Những phần đang chạy

- Đăng nhập/đăng xuất; session lưu database; quyền sinh viên/operator kiểm tra tại backend.
- Danh sách/chi tiết Hub, xe/mức pin, chỗ đỗ và cổng sạc từ database.
- Trang chủ gồm các lối tắt dịch vụ và dashboard cập nhật theo cấu hình server. Mục Mobility Hubs hiển thị trước hai Hub. Tìm theo tên hoặc vị trí, hoặc bấm Xem thêm Hub để mở danh sách tên theo chiều dọc. Bấm tên Hub để xem và đặt xe đang sẵn sàng ngay bên dưới.
- Snapshot nhất quán chỉ đọc để TV5 xây simulation.
- Seed giả lập từ JSON; migration, kiểm thử PostgreSQL riêng và kiểu API dùng chung.

Đã tích hợp thuê xe (tìm, đặt/hủy/hết hạn, nhận/trả, history, idempotency), xe cá nhân và lịch đỗ, phân bổ/phiên sạc và phục hồi cổng hỏng, Hub CRUD, sự cố/điều chuyển và operation log. Simulation có ba kịch bản, baseline/scenario, timeline, đề xuất và lịch sử lưu riêng. Mọi số liệu vận hành lấy từ API/database.

Bản bàn giao cập nhật 07/12: [báo cáo](docs/reports/system-report.md), [evidence T27/T28 và gate cuối](docs/reports/final-closing.md), [kết quả cài mới](docs/test-runs/2026-12-07-final-closing/). Lịch sử tuần 2–3 tại [bàn giao cũ](docs/reports/week2-week3-delivery.md). Các xác nhận demo của thành viên, video thuyết trình, rehearsal và biên nhận LMS ghi riêng; kiểm thử kỹ thuật không thay các xác nhận đó.

## Setup

Cần Node.js >=22.13 và npm. Phiên bản kiểm chứng ghi tại `docs/testing.md`.

Repository: https://github.com/tonnytran2511/BTL_CNPM

```sh
git clone https://github.com/tonnytran2511/BTL_CNPM.git
cd BTL_CNPM
```

```sh
npm ci
npm run setup:env
```

Lệnh setup tạo `.env` bằng mật khẩu ngẫu nhiên, không ghi đè file đã có. Chỉnh cấu hình tại đó; không commit/chia sẻ file `.env`. Xem `SEED_OPERATOR_EMAIL/PASSWORD` và `SEED_STUDENT_EMAIL/PASSWORD` để đăng nhập demo. Các biến `*_NAME` quyết định tên demo.

Chọn **một** cách chạy PostgreSQL:

```sh
# Docker Desktop phải đang chạy:
docker compose up -d
```

Hoặc PostgreSQL local qua package dev (không cần Docker):

```sh
npm run db:local
```

Giữ terminal database mở. Cả hai dùng `POSTGRES_*` trong `.env`; không chạy đồng thời trên cùng port. Local cluster lưu ở `.local/postgres`; Ctrl+C dừng database. Với database có sẵn, chỉnh `DATABASE_URL` rồi bỏ qua bước khởi động DB.

Trong terminal khác:

```sh
npm run db:migrate
npm run db:seed
npm run dev
```

Mở URL `WEB_ORIGIN` trong `.env` (mặc định `http://localhost:5173`). Vite proxy `/api` đến `API_PORT`; không có database credentials trong bundle frontend. Nếu đổi origin/port, khởi động lại dev server. `VITE_API_TIMEOUT_MS` là thời gian chờ tối đa mỗi request (ms, ví dụ trong `.env.example`); khi cập nhật từ bản cũ, bổ sung biến này vào `.env` trước khi build/dev. Giá trị được kiểm tra khi Vite khởi động và được đưa vào bundle; thay đổi cần restart/rebuild. Chỉ đưa cấu hình công khai vào biến `VITE_*`.

Seed là dữ liệu ví dụ do nhóm kiểm soát qua `SEED_DATA_FILE`; có thể thay JSON trước lần seed đầu. Chạy lại seed giữ nguyên user, Hub và trạng thái vận hành đã tồn tại; thay mật khẩu trong `.env` sau seed không tự đổi mật khẩu user cũ. Các thay đổi dữ liệu đang vận hành phải đi qua migration/service hoặc công cụ quản trị phù hợp.

`database/seed.campus.json` là bộ seed mặc định cho local, gồm 21 Hub đại diện cho các trường, khu dịch vụ và điểm giao thông tại Khu đô thị ĐHQG-HCM. Xe, pin, chỗ đỗ và cổng sạc là dữ liệu giả lập. Nếu bản local cũ đang dùng `database/seed.example.json`, đổi `SEED_DATA_FILE` trong `.env` sang `database/seed.campus.json` rồi chạy lại `npm run db:seed`. Bộ seed hai Hub tiếp tục phục vụ kiểm thử và demo T14.

## Ngôn ngữ giao diện

Chọn **VI** hoặc **EN** ở màn hình đăng nhập hoặc thanh đầu trang. Trình duyệt ghi nhớ lựa chọn. Thông báo, báo cáo TXT và tên hiển thị của các Hub trong bộ seed dùng ngôn ngữ đang chọn. Tên Hub do người dùng đặt và mô tả sự cố hiển thị theo nội dung đã lưu.

## Kiểm tra

### Demo T14 bằng database riêng

```sh
npm run demo:t14
```

Sau `npm ci` và `npm run setup:env`, lệnh này build ứng dụng, tạo PostgreSQL tạm, migrate/seed từ `database/seed.example.json`, mở API/Vite trên cổng trống và in URL cùng hai tài khoản ngẫu nhiên riêng cho phiên demo. Không dùng `DATABASE_URL` vận hành, không đổi `.env` hoặc seed DB đang dùng. Giữ terminal mở; Ctrl+C dừng API/Vite/PostgreSQL và xóa dữ liệu tạm. Có thể chỉ định `DEMO_SEED_DATA_FILE` cho một seed fixture khác. Không chia sẻ thông tin đăng nhập tạm.

Kịch bản, kết quả và giới hạn: [demo tích hợp T14](demo/T14-integrated-demo.md). T35 đã tích hợp qua PR #13; xem [hoàn tất kỹ thuật T14 ngày 23/10](demo/T14-t35-completion.md). Nghiệm thu/demo của từng thành viên vẫn cần được xác nhận riêng.

```sh
npm run build
npm test
npm run format:check
```

`npm test` chạy API integration trên PostgreSQL tạm/HTTP thật và frontend tests với Vitest/jsdom. Có thể chạy riêng `npm run test:api` hoặc `npm run test:web`. Database test dùng port trống, migration/seed riêng rồi dừng/xóa **chỉ cluster test**; không ghi vào database vận hành.

CI còn chạy `scripts/record-demo.mjs` trên một database demo riêng: kiểm tra chuyển VI/EN và nhớ lựa chọn sau tải lại, chọn Hub trước khi thuê/đặt đỗ, cùng năm luồng thuê xe, đỗ, phục hồi sạc, điều chuyển và mô phỏng. Script ghi kết quả từng cảnh vào `verification.json`; lỗi vẫn làm CI thất bại. Foundation kiểm tra thêm hồ sơ/tạo bài hỗ trợ và đóng tài khoản có tài nguyên đang giữ, thu hồi phiên và giữ lịch sử sau đóng.

## Cấu trúc

```text
apps/api/src/           Nest controllers, services, repositories, auth
apps/web/src/components/ UI
apps/web/src/hooks/     state và điều phối giao diện
apps/web/src/api/       HTTP client
apps/web/src/models/    model trình bày
apps/web/src/utils/     định dạng thuần
packages/contracts/    kiểu response dùng chung
database/migrations/   schema có phiên bản
database/seed.example.json dữ liệu giả lập đầu vào
scripts/               setup, database, migration, seed
tests/                 integration test trên PostgreSQL thật
```

Đọc `AGENTS.md`, `docs/guides/DESIGN.md`, `docs/api.md` và `docs/guides/CONTRIBUTING.md` trước khi bổ sung module. Không dùng frontend để quyết định quyền hoặc phân bổ tài nguyên.

Nhóm trưởng dùng `docs/leader-review.md` để review/bàn giao; baseline nghiệp vụ và test chấp nhận tại `docs/business-rules.md`. Các request types dự kiến ở packages/contracts/planned.ts chưa phải endpoint chạy được.

Đặc tả 15 use case: `docs/use-cases.md`; UML source: `docs/diagrams/`; kế hoạch 36 testcase tích hợp và traceability: `docs/integration-test-plan.md`. Kết quả chạy thực tế được ghi riêng tại `docs/testing.md`.

Bản demo dùng chung: [Smart E-Mobility Hub — nhóm 4](https://cnpm-cc01-nhom-4.onrender.com). Render Free chạy web/API cùng origin, PostgreSQL riêng trên Neon Free. Đã kiểm tra đăng nhập hai vai trò, thuê/trả, T28, mô phỏng/history và đặt/hủy qua trình duyệt; [bằng chứng cloud](docs/test-runs/2026-12-08-deployment-prep/cloud-validation.json). [Hướng dẫn deployment](docs/guides/DEPLOYMENT.md) ghi cấu hình và giới hạn gói miễn phí. Tài khoản được cấp riêng cho nhóm, không lưu mật khẩu trong source. Compose/local tiếp tục phục vụ phát triển.

## Simulation T13

Có mô phỏng tăng nhu cầu cho operator: chạy db:seed để thêm settings, nhập tham số và xem baseline/scenario trên cùng snapshot/seed. Engine đầu tiên chỉ mô phỏng lượt xe rời Hub; T22 đã bổ sung ba kịch bản, đề xuất và lịch sử riêng. Xem [docs/simulation.md](docs/simulation.md).

## T20 — xử lý sự cố cổng sạc

Phụ trách: Mai Anh. T20 được tích hợp cùng T19; lỗi giữ pin cũ khi đổi cổng/phiên đã được sửa và có kiểm thử hồi quy.

| Công việc T20   | Chức năng                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Báo hỏng        | Operator chọn cổng, nhập mô tả; cổng failed, chặn cấp/bắt đầu phiên mới.                                                        |
| Gián đoạn phiên | scheduled/charging → interrupted; phiên đang chạy phải nhập đúng pin quan sát và ID phiên.                                      |
| Giữ nhu cầu     | Chưa đạt pin mục tiêu thì đưa request về queued, giữ ID/thời gian chờ; đủ pin thì fulfilled. Operator có thể cấp lại cổng khác. |
| Khôi phục       | Sau khi sửa và kiểm tra, operator xác nhận sửa xong; đóng incident cổng, đưa cổng về available, không chạy lại phiên cũ.        |
| Tích hợp        | Cả API sự cố cũ và UI mới dùng chung transaction; sự cố, pin, xe thuê, phiên và request rollback cùng nhau khi lỗi.             |
| Kiểm chứng      | Kiểm thử gửi lặp, pin/phiên cũ, phân bổ/hoàn tất/xóa cổng đồng thời, rollback và quyền operator.                                |

**Dùng thử:** đăng nhập operator → **Sự cố cổng sạc** → chọn cổng → mô tả và pin thực tế nếu đang sạc → **Báo hỏng cổng và xử lý phiên**. Sau khi sửa, chọn cổng hỏng và bấm **Xác nhận đã sửa xong**.

Không tự tăng pin, tự sửa cổng hoặc tự phân bổ lại theo chu kỳ. Xử lý xe/Hub hỏng và trip đang chạy ngoài phạm vi T20. Hướng dẫn/API chi tiết tại [docs/charging-failure-recovery.md](docs/charging-failure-recovery.md).

Phần T19 phía dưới là chức năng nền được kế thừa.

## T19 — điều phối hàng chờ và phiên sạc

Nhánh: `t19/charging-scheduler`. Cập nhật ngày 23/10/2026 trên main `e918f9d`.
Phụ trách: Mai Anh.

| Công việc T19        | Chức năng trong nhánh                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Xếp hàng ưu tiên     | Chờ quá lâu trước, sau đó cần xe sớm, pin thấp; ngưỡng lấy từ cấu hình DB, cùng dữ liệu có thứ tự ổn định.                                                       |
| Phân bổ cổng         | Operator chọn Hub; hệ thống cấp cổng còn trống cho yêu cầu đủ điều kiện trong cùng giao dịch dữ liệu.                                                            |
| Quản lý phiên        | Bắt đầu, hoàn tất hoặc hủy; hoàn tất cần pin quan sát đạt mục tiêu; lỗi giữa chừng hoàn tác toàn bộ.                                                             |
| Tích hợp xe thuê     | Operator tạo/hủy yêu cầu; khi giữ cổng xe chuyển sang charging, chặn đặt thuê/điều chuyển; kết thúc cập nhật pin và giải phóng xe qua service của module rental. |
| Giao diện và đồng bộ | Hai khung yêu cầu sạc cập nhật sau thao tác; lịch đỗ/yêu cầu sạc theo cột dọc có cuộn và nút Lên/Xuống.                                                          |
| Kiểm chứng           | Test PostgreSQL/HTTP cho gửi lặp, rollback và thao tác cạnh tranh; test hook cho đồng bộ, retry và đổi tài khoản. Kết quả bản cập nhật ghi tại docs/testing.md.  |

Đăng nhập operator → “Điều phối sạc” → gửi yêu cầu xe thuê hoặc chọn Hub để phân bổ → bắt đầu phiên → nhập pin thực tế khi hoàn tất/hủy.
Xe cá nhân: đăng ký → đặt chỗ → check-in đúng Hub → gửi yêu cầu sạc. Yêu cầu còn queued chưa giữ xe thuê; xe được đặt/di chuyển trước đó sẽ không được phân bổ khi không còn đủ điều kiện.

Hạn chế: chưa tự tăng pin hoặc tự chạy phân bổ theo chu kỳ; người vận hành chủ động xác nhận. T20 đã bổ sung xử lý cổng hỏng, interrupted và đưa nhu cầu trở lại hàng chờ như mục phía trên. available vẫn phải đủ pin và ở Hub hoạt động mới thuê được.

## Kiểm tra bộ bàn giao trong thư mục sạch

```sh
npm run verify:delivery
```

Script copy các file candidate do Git quản lý và file mới không bị ignore sang thư mục tạm, bỏ .env/cluster/build/node_modules cũ, chạy npm ci, tạo env riêng, format, build và test rồi dọn thư mục của chính nó. Có thể ghi kết quả máy đọc được bằng `DELIVERY_RESULT_FILE` trỏ tới file mong muốn. Không dùng DB vận hành. Đây là kiểm tra cô lập trên cùng host, chưa thay bước thành viên setup trên máy khác. Không đặt file kết quả vào vị trí có dữ liệu cần giữ vì script sẽ ghi file đó khi thành công.
