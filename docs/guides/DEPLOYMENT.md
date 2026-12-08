# Triển khai web dùng chung

## Trạng thái

Ngày 08/12/2026: chuẩn bị cấu hình từ ứng viên bàn giao `a188942` (gồm T27/T28). Chưa có bằng chứng triển khai cloud thành công. Quyền truy cập hosting và database phải hoạt động trước khi tạo tài nguyên hoặc công bố URL. Không dùng database local cho bản cloud.

## Kiến trúc và cấu hình

`vercel.json` dùng Vercel Services (Beta): Vite tại `apps/web`, NestJS tại `apps/api`; `/api/*` giữ nguyên đường dẫn khi đến backend. Web gọi API tương đối, cùng origin để dùng session HttpOnly/SameSite Strict. Không cần URL backend trong bundle web.

Chọn Node 22.x cho dự án. Giữ project root ở thư mục gốc repository để npm workspace và `packages/contracts` có mặt khi build. Mỗi service chạy build của workspace tương ứng. Build Vite chỉ cần `VITE_API_TIMEOUT_MS`; cấu hình proxy localhost chỉ áp dụng khi chạy dev.

| Biến                                    | Giá trị/cách thiết lập trên hosting                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------- |
| `DATABASE_URL`                          | Secret: kết nối PostgreSQL riêng có TLS, ưu tiên pooled URL cho runtime               |
| `WEB_ORIGIN`                            | Origin HTTPS chính thức, không dấu `/` cuối hoặc path                                 |
| `PORT`                                  | Hosting cấp; ưu tiên hơn `API_PORT`, số nguyên 1–65535                                |
| `API_PORT`                              | Chỉ cần nếu hosting không cấp `PORT`                                                  |
| `API_HOST`                              | `0.0.0.0` cho hosting; mặc định local `127.0.0.1`                                     |
| `TRUST_PROXY_HOPS`                      | `1` cho một proxy được hosting quản lý; mặc định `0` ở local                          |
| `DATABASE_POOL_MAX`                     | Số nguyên dương, bắt đầu `3` cho demo nhỏ; điều chỉnh theo giới hạn DB và số instance |
| `COOKIE_SECURE`                         | `true` khi truy cập HTTPS                                                             |
| `APP_NAME`, `POLL_INTERVAL_MS`          | Cấu hình công khai của ứng dụng, xem `.env.example`                                   |
| `VITE_API_TIMEOUT_MS`                   | Thời hạn request phía web, bắt buộc khi build; ví dụ `15000` ms                       |
| `SESSION_TTL_SECONDS`                   | Thời hạn session, số nguyên dương                                                     |
| `LOGIN_WINDOW_MS`, `LOGIN_MAX_ATTEMPTS` | Cửa sổ và giới hạn đăng nhập, số nguyên dương                                         |

Chỉ đặt số proxy tin cậy khi backend không thể bị truy cập trực tiếp để giả mạo header. Vercel ghi đè `X-Forwarded-For` tại edge; nếu thêm proxy bên ngoài, cần kiểm tra lại IP thực tế. Không bật trust proxy toàn cục bằng `true`.

## Khởi tạo dữ liệu

1. Tạo PostgreSQL riêng, kiểm tra mức phí trước khi chọn gói. Không tự nâng cấp trả phí. Database cần hỗ trợ extension `btree_gist` dùng trong migration.
2. Đặt các biến môi trường server dưới dạng secret/config tương ứng; không commit URL DB, mật khẩu, cookie hoặc token. Preview phải dùng DB riêng, không dùng DB của bản dùng chung.
3. Với kết nối trực tiếp dùng cho quản trị, chạy `npm run db:migrate` từ source đã chốt. Script áp dụng SQL có phiên bản, transaction và advisory lock. Sao lưu trước khi nâng schema đã có dữ liệu.
4. Chỉ khởi tạo lần đầu bằng `npm run db:seed` với `SEED_*` và `SEED_DATA_FILE` hợp lệ. Tạo mật khẩu ngẫu nhiên riêng cho operator/student; chia sẻ riêng cho nhóm. Không đưa tài khoản operator vào trang công khai. Seed không chạy tự động trong build hoặc mỗi lần khởi động.
5. Chuyển runtime sang kết nối pool nếu nhà cung cấp hỗ trợ; giữ URL quản trị và biến `SEED_*` ngoài môi trường runtime khi không cần.

Không sao chép nguyên `.env` local lên hosting. Migration/seed đọc biến từ môi trường tiến trình hoặc `.env`; một file tên `.env.local` không tự được script tải. Không in giá trị secret vào log hoặc đặt chúng trong đối số lệnh.

## Xác minh trước khi bàn giao URL

- Trang chính và tài nguyên JS/CSS tải được qua HTTPS từ cửa sổ chưa đăng nhập hosting; truy cập lại một đường dẫn web vẫn trả SPA.
- `/api/health` trả HTTP 200 và `/api/config` trả cấu hình đúng; các endpoint bảo vệ trả 401 khi chưa đăng nhập.
- Đăng nhập operator/student từ web; cookie có `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/api`. Refresh giữ session; logout chặn lại tài nguyên.
- Hai người dùng riêng truy cập cùng dữ liệu PostgreSQL. Kiểm tra một thao tác đặt/hủy có thể đọc lại sau refresh; student không có quyền operator và Origin khác bị từ chối.
- Kiểm tra T28: xe đã trả còn incident open không được tìm/đặt; chỉ cho đặt lại sau khi sự cố cuối cùng được xử lý hợp lệ.
- Simulation đọc snapshot, lưu lịch sử riêng và không đổi dữ liệu vận hành. Không chạy runner demo có seed/fixture trên DB dùng chung.
- Ghi lại URL, deployment ID, commit, thời điểm, kết quả và giới hạn; không lưu secret trong receipt.

## Giới hạn vận hành

Bản này phục vụ học tập/demo nhóm, chưa có đăng ký hoặc quên mật khẩu. Dữ liệu giả lập chỉ là đầu vào khởi tạo; trạng thái sau đó do các service/backend và PostgreSQL quyết định.

NestJS trên Vercel chạy theo request. Timer dọn reservation trong process không bảo đảm chạy khi instance ngủ; các luồng thuê vẫn kiểm tra hết hạn trước khi phân bổ. Không công bố timer nền chạy liên tục. Rate limit đăng nhập hiện lưu trong từng process, chưa cộng dồn giữa nhiều instance; cần shared store/WAF và tác vụ nền bền vững nếu mở rộng ngoài nhóm. Không vô hiệu bảo vệ Origin, quyền hoặc cookie để xử lý lỗi deployment.

Tài liệu/cấu hình có hỗ trợ AI. Kiểm thử và xác minh deployment không thay thế review, giải thích phần việc của các thành viên hoặc xác nhận nộp LMS.

Tham khảo: [Vercel Services](https://vercel.com/docs/services), [routing](https://vercel.com/docs/services/routing), [NestJS trên Vercel](https://vercel.com/docs/frameworks/backend/nestjs), [request headers](https://vercel.com/docs/headers/request-headers).
