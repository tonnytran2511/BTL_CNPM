# Triển khai đầy đủ từ GitHub

## Trạng thái và đích triển khai

Ngày 08/12/2026: đã deploy bản đầy đủ từ repository GitHub tại [https://cnpm-cc01-nhom-4.onrender.com](https://cnpm-cc01-nhom-4.onrender.com). Bản ứng dụng `e2d964299f8e3f38d028b676d517530e682ffac7` kế thừa T27/T28 và đã pass 144 API + 63 web tests cùng hai lượt CI trên Node 22. Deployment đầu `dep-dcbsa0mc6qcc73cqaae0` đã live và được kiểm tra qua API công khai, trình duyệt cùng PostgreSQL thật. Bằng chứng tại [cloud-validation.json](../test-runs/2026-12-08-deployment-prep/cloud-validation.json). Source vẫn nằm trong PR #27 dạng draft, chưa merge main; triển khai không thay nghiệm thu của thành viên.

Đích: Render Free chạy NestJS và bundle Vite cùng một origin; PostgreSQL riêng trên Neon Free. Tạo workspace/dự án CNPM độc lập, không dùng tài nguyên của dự án khác. Không chọn gói trả phí, gắn thẻ hoặc dùng trial có điều kiện thu phí. GitHub lưu source, kiểm thử CI và kích hoạt deploy; GitHub Pages không chạy NestJS/PostgreSQL.

## Cấu hình Render

`render.yaml` khai báo rõ `plan: free`, Node 22, region Singapore, build ở repository root và health check `/api/health`. Chọn nhánh chứa ứng viên đã kiểm tra; không mặc định lấy main cũ. Blueprint đề xuất auto-deploy sau CI checks pass. Bản triển khai ban đầu dùng CLI, tắt auto-deploy và chọn commit đã pass CI; không tự đưa mọi lần push lên web. Xác minh nhánh/commit tại mỗi deployment.

Build chạy `npm ci --include=dev --no-audit --no-fund && npm run build`. Start chạy migration có phiên bản rồi khởi động API; free service không có pre-deploy command. Migration dùng transaction/advisory lock và không chạy lại file đã áp dụng. Không seed trong build/start. Sao lưu và review SQL trước khi nâng schema đã có dữ liệu.

Bản CLI dùng secret file `database.env` trên Render để tránh đưa URL DB vào đối số lệnh. Start command thực tế: `node --env-file=/etc/secrets/database.env scripts/migrate.mjs && node --env-file=/etc/secrets/database.env apps/api/dist/main.js`. File chỉ chứa `DATABASE_URL` pooled, hiện dùng role chủ database để chạy migration lúc khởi động; không lưu biến seed trên runtime. Các biến công khai giữ như bảng dưới. Khi triển khai bằng Blueprint, có thể đặt `DATABASE_URL` dưới dạng environment secret như khai báo sẵn.

| Biến                                    | Cách thiết lập                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                          | Secret: Neon PostgreSQL có TLS, dùng pooled URL cho runtime                                   |
| `WEB_ORIGIN`                            | Nếu đặt, phải là origin HTTPS chính thức, không path/dấu `/` cuối                             |
| `RENDER_EXTERNAL_URL`                   | Render cấp; dùng làm origin nếu không đặt `WEB_ORIGIN`                                        |
| `PORT`                                  | Hosting cấp; ưu tiên hơn `API_PORT`, số nguyên 1–65535                                        |
| `API_HOST`                              | `0.0.0.0` cho hosting; mặc định local `127.0.0.1`                                             |
| `WEB_DIST_DIR`                          | `apps/web/dist`, tương đối với repository root trên Render; để trống khi dùng Vite dev server |
| `TRUST_PROXY_HOPS`                      | `1` cho proxy Render; mặc định local `0`. Kiểm tra lại khi thêm proxy khác                    |
| `DATABASE_POOL_MAX`                     | `3` ban đầu cho demo nhỏ; điều chỉnh theo giới hạn DB/số instance                             |
| `COOKIE_SECURE`                         | `true` khi truy cập HTTPS                                                                     |
| `APP_NAME`, `POLL_INTERVAL_MS`          | Cấu hình công khai, xem `.env.example`                                                        |
| `VITE_API_TIMEOUT_MS`                   | Bắt buộc lúc build; ví dụ `15000` ms; không chứa secret                                       |
| `SESSION_TTL_SECONDS`                   | Thời hạn session, số nguyên dương                                                             |
| `LOGIN_WINDOW_MS`, `LOGIN_MAX_ATTEMPTS` | Cửa sổ và giới hạn đăng nhập, số nguyên dương                                                 |

Web gọi `/api` tương đối, session giữ HttpOnly/SameSite Strict/Secure. Static middleware không nhận `/api` kể cả dạng chữ hoa, không fallback asset thiếu thành HTML, và chỉ phục vụ SPA cho GET/HEAD nhận HTML. `WEB_DIST_DIR` sai hoặc chưa build sẽ chặn khởi động.

## Khởi tạo Neon và dữ liệu

1. Tạo dự án CNPM mới trên Neon Free, chọn region gần Singapore. Xác minh mức phí $0 và không thêm phương thức thanh toán. Database cần hỗ trợ extension `btree_gist` trong migration.
2. Lưu URL DB trong biến môi trường secret; không commit URL, mật khẩu, cookie hoặc token. Không đưa secret vào `VITE_*`, log hoặc đối số lệnh. Preview phải dùng DB riêng.
3. Chạy migration bằng kết nối quản trị/direct trước seed đầu. Có thể dùng file env riêng được gitignore: `node --env-file=.local/deploy/neon-admin.env scripts/migrate.mjs`. File chỉ chủ máy đọc, chứa `DATABASE_URL` và các giá trị quản trị cần thiết.
4. Chỉ khởi tạo lần đầu bằng `node --env-file=.local/deploy/neon-admin.env scripts/seed.mjs` với `SEED_*` và `SEED_DATA_FILE` hợp lệ. Tạo mật khẩu ngẫu nhiên riêng cho operator/student, chia sẻ riêng cho nhóm. Không công khai tài khoản operator.
5. Đặt pooled URL ở Render. Không lưu kết nối quản trị hoặc `SEED_*` trên runtime khi không cần.

Không sao chép nguyên `.env` local lên cloud. Seed chỉ tạo dữ liệu giả lập ban đầu và giữ tài nguyên đã tồn tại; trạng thái vận hành sau đó do backend/PostgreSQL quyết định.

## Xác minh trước khi bàn giao URL

- Trang chính/JS/CSS tải qua HTTPS từ trình duyệt chưa đăng nhập hosting. Refresh đường dẫn web hoạt động.
- `/api/health` trả 200 và đọc được PostgreSQL; endpoint bảo vệ trả 401, API không tồn tại trả JSON 404.
- Đăng nhập operator/student từ web. Cookie có Secure, HttpOnly, SameSite Strict và Path `/api`; refresh giữ session, logout chặn lại tài nguyên.
- Hai phiên riêng thấy cùng dữ liệu DB. Đặt/hủy đọc lại được sau refresh; student không có quyền operator, Origin khác bị từ chối.
- T28: xe đã trả còn incident open không tìm/đặt được; chỉ đặt lại sau khi sự cố cuối được xử lý hợp lệ.
- Simulation dùng snapshot, lưu history riêng và không đổi dữ liệu vận hành. Không chạy runner demo tạo fixture trên DB dùng chung.
- Ghi URL, deployment ID, commit, thời điểm/kết quả/giới hạn; receipt không chứa secret.

## Giới hạn gói miễn phí

Render Free ngủ sau 15 phút không có traffic và có thể mất khoảng một phút để thức dậy. Filesystem runtime không bền vững; dữ liệu nghiệp vụ nằm trên Neon. Không dùng Render Postgres Free vì loại DB đó hết hạn sau 30 ngày. Neon Free có giới hạn dung lượng/compute/egress; kiểm tra quota tại tài khoản, không tự nâng cấp khi hết hạn mức.

Timer dọn reservation chỉ chạy khi process hoạt động; các luồng thuê vẫn kiểm tra hết hạn trước khi phân bổ. Rate limit đăng nhập lưu trong từng process, chưa cộng dồn giữa nhiều instance. Bản này phục vụ học tập/demo nhóm, chưa có đăng ký/quên mật khẩu hoặc cam kết vận hành liên tục. Không đổi bảo vệ Origin/quyền/cookie để xử lý lỗi hosting.

Tài liệu và cấu hình có hỗ trợ AI. Kiểm thử/deploy không thay review, giải thích phần việc của thành viên hoặc biên nhận LMS.

Tham khảo: [Render Free](https://render.com/docs/free), [Blueprint](https://render.com/docs/blueprint-spec), [Neon Free](https://neon.com/pricing), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
