# Kiến trúc và dữ liệu nền tảng

## T22 — snapshot và history riêng (đã tích hợp 27/10/2026)

SimulationModule import HubsModule và MobilityModule; mobility export MobilitySnapshotService, dùng ChargingWorkflowService cho queue BR-07 và RentalChargingService cho projection xe read-only. Service mở readSnapshot chung và truyền cùng PoolClient xuống từng module. SimulationRepository chỉ đọc settings và đọc/ghi bảng history thuộc simulation; không truy vấn trực tiếp bảng vận hành của module khác.

HubsService.snapshot nhận PoolClient tùy chọn để ghép snapshot cùng transaction; caller cũ không truyền client vẫn dùng read-only transaction riêng. Timestamp là transaction_timestamp của PostgreSQL. Đầu vào engine là snapshot/params/limits có version; không gọi database, đồng hồ hoặc random toàn cục.

Migration 007 thêm simulation_runs: id UUID, created_by FK users, created_at timestamptz, snapshot/result JSONB, idempotency_key và payload chuẩn hóa; unique(created_by,idempotency_key), index phân trang. Snapshot chứa Hub/resource IDs và số liệu, không credentials/session. Không FK Hub để lưu bằng chứng lịch sử sau đổi/xóa tài nguyên. API detail không trả snapshot raw; history list chỉ metadata. Không thêm đường ghi từ recommendation vào vận hành.

Baseline/scenario dùng cùng snapshot và seed. Ba workflow độc lập, không giả lập hành trình xuyên Hub. Các service time, queue và quy tắc parking là giả định được ghi tại [scenarios.md](scenarios.md); không đồng nhất với năng lượng sạc thật. History lưu kết quả đã hoàn thành, đọc lại không chạy lại engine. UI/hook/client/model tách riêng; form mới không ghi đè nhãn bản cũ.

Sơ đồ này phản ánh bản đang triển khai. Phạm vi module đã triển khai và còn chờ được phân biệt tại tài liệu API và báo cáo T14.

```mermaid
flowchart LR
  UI[React UI] --> Hooks[Hooks / presentation models]
  Hooks --> Client[API client]
  Client --> Controllers[Nest controllers / validation]
  Controllers --> Guard[Session / role guard]
  Guard --> Services[AuthService / HubsService / MobilityService]
  Services --> Repos[Repositories]
  Repos --> DB[(PostgreSQL)]
  Snapshot[Read-only snapshot API] --> Services
  Env[Environment configuration] --> Controllers
  Seed[Configurable seed JSON] --> DB
```

Auth guard chạy trước controller; public endpoints được đánh dấu rõ. HubsService lọc theo role và tổng hợp overview; repositories chứa SQL. Kiểu response dùng chung ở packages/contracts là contract thuần, không chứa code backend.

## T15 — refresh dashboard và thay đổi quyền (20/10/2026)

Logic nằm trong `useFoundation`; UI chỉ hiển thị dữ liệu và nối handler. Polling, nút làm mới, tab visible và mạng trở lại dùng cùng một khóa request. Danh tính/role được đọc lại trước tài nguyên; backend guard vẫn kiểm tra từng request. Reset phía UI làm các hook phụ thuộc user dọn dữ liệu phiên cũ, không gọi logout thay cho người dùng.

```mermaid
sequenceDiagram
  participant Hook as useFoundation
  participant API as API client / deadline
  participant Auth as Backend AuthGuard
  participant Hubs as HubsService / repository
  Hook->>API: refresh (poll / manual / visible / online)
  API->>Auth: GET /auth/me + cookie
  Auth-->>Hook: user hoặc 401
  alt ID hoặc role thay đổi / 401
    Hook->>Hook: xóa dữ liệu và yêu cầu đăng nhập lại
  else danh tính và role khớp
    Hook->>API: GET overview (operator) hoặc hubs (student)
    API->>Auth: xác minh session và quyền lại
    Auth->>Hubs: đọc dữ liệu được phép
    Hubs-->>Hook: trạng thái tài nguyên + thời điểm
    Hook->>Hook: cập nhật dashboard / chi tiết Hub
  end
```

Nếu request tài nguyên trả 403, UI xóa cache; mạng/5xx giữ dữ liệu và timestamp cũ kèm lỗi. `ErrorFilter` chuẩn hóa `{statusCode, code, message}`, che message nội bộ cho mọi 5xx. Không thêm bảng, migration hoặc endpoint.

Chọn một backend theo module để ghép công việc của 5 người và demo local đơn giản. Đánh đổi: các module triển khai cùng một ứng dụng; migration/hợp đồng cần review chung. Chưa cần microservice hoặc message broker.

## Class diagram nền tảng

```mermaid
classDiagram
  class AuthController {
    login(body, request, response)
    me(request)
    logout(request, response)
  }
  class AuthGuard {
    canActivate(context)
  }
  class AuthService {
    login(email, password)
    current(token)
    logout(token)
  }
  class AuthRepository {
    credentials(email)
    createSession(tokenHash, userId, ttl)
    session(tokenHash)
    revoke(tokenHash)
  }
  class HubsController {
    list(request)
    detail(id, request)
    overview()
    snapshot()
  }
  class HubsService {
    list(role)
    detail(id, role)
    overview()
    snapshot()
  }
  class HubsRepository {
    summaries(client)
    detail(id, client)
    snapshot(work)
  }
  class Database {
    query(sql, values)
    readSnapshot(work)
    onModuleDestroy()
  }
  AuthController --> AuthService
  AuthGuard --> AuthService
  AuthService --> AuthRepository
  AuthRepository --> Database
  HubsController --> HubsService
  HubsService --> HubsRepository
  HubsRepository --> Database
```

Các dependency được inject bằng Nest. Class diagram này chỉ mô tả lớp nền tảng; các module rental, mobility, operations và simulation đã có code được bổ sung ở các phần sau.

## ERD đã triển khai

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ private_vehicles : owns
  hubs ||--o{ vehicles : located_at
  hubs ||--o{ parking_spaces : contains
  hubs ||--o{ charging_points : contains
  vehicles o|--o| parking_spaces : occupies
  private_vehicles o|--o| parking_spaces : occupies
  users {
    uuid id PK
    text email UK
    text role
    text password_hash
    boolean active
  }
  sessions {
    text token_hash PK
    uuid user_id FK
    timestamptz expires_at
  }
  hubs {
    uuid id PK
    text code UK
    text name
    text location
    text status
  }
  vehicles {
    uuid id PK
    text code UK
    uuid hub_id FK
    text type
    int battery_percent
    text status
  }
  private_vehicles {
    uuid id PK
    uuid owner_id FK
    text code UK
    text type
    integer battery_percent "nullable; pin khai báo"
  }
  parking_spaces {
    uuid id PK
    uuid hub_id FK
    text code
    text status
    uuid vehicle_id FK,UK
    uuid private_vehicle_id FK,UK
    timestamptz hold_expires_at
  }
  charging_points {
    uuid id PK
    uuid hub_id FK
    text code
    text status
  }
  settings {
    text key PK
    jsonb value
  }
```

Vehicle hub_id có thể null khi đang đi; quan hệ Hub/vehicle thực tế là tùy chọn phía vehicle. Một chỗ occupied chứa đúng một xe thuê hoặc cá nhân. `(hub_id,code)` unique với chỗ đỗ/cổng sạc; FK đã có index phù hợp. Database chặn pin ngoài 0–100 và trạng thái không hợp lệ.

Schema chưa có constraint kiểm tra xe đỗ cùng Hub; caller và allocation service phải giữ invariant này trong transaction. Migration 002 bổ sung bảng đặt chỗ và exclusion constraints; base schema 001 riêng vẫn không phải cơ chế chống đặt trùng đầy đủ.

## Mai Anh — dữ liệu và hành vi tuần 1

```mermaid
erDiagram
  users ||--o{ parking_bookings : owns
  private_vehicles ||--o{ parking_bookings : reserves
  parking_spaces ||--o{ parking_bookings : scheduled
  users ||--o{ charging_requests : submits
  hubs ||--o{ charging_requests : receives
  vehicles o|--o{ charging_requests : rental
  private_vehicles o|--o{ charging_requests : private
  charging_requests ||--o{ charging_sessions : has
  charging_points ||--o{ charging_sessions : serves
  users ||--o{ mobility_idempotency : deduplicates
```

charging_requests có đúng một trong vehicle_id/private_vehicle_id; partial unique index chặn hai yêu cầu active cho cùng xe. charging_sessions có vòng đời T19/T20 và constraint tối đa một phiên active/point/request. parking_bookings có starts_at/ends_at và exclusion constraints theo chỗ/xe cho reserved/checked_in; lịch tương lai không cập nhật trạng thái parking_spaces.

```mermaid
stateDiagram-v2
  [*] --> reserved: đặt và còn chỗ
  reserved --> cancelled: chủ lịch hủy
  reserved --> checked_in: đúng giờ và chiếm được chỗ
  checked_in --> completed: check-out và giải phóng chỗ
```

```mermaid
sequenceDiagram
  actor Student
  participant UI
  participant Hook
  participant Service as MobilityService
  participant Repo as MobilityRepository
  participant DB as PostgreSQL
  Student->>UI: đặt lịch
  UI->>Hook: onSubmit
  Hook->>Service: POST + session + Idempotency-Key
  Service->>Repo: transaction
  Repo->>DB: lock key, lock Hub, đọc xe/chỗ
  Service->>Service: kiểm tra chủ xe, thời gian, sức chứa
  Repo->>DB: INSERT lịch + kết quả idempotency
  DB-->>Repo: COMMIT hoặc ROLLBACK
  Service-->>Hook: response hoặc lỗi
  Hook-->>UI: cập nhật danh sách/thông báo
```

Trong triển khai HTTP thực, request đi qua global auth guard và controller/DTO trước service. Xem docs/api.md và docs/guides/CONTRIBUTING.md cho chính sách chỗ vật lý và điểm tích hợp AllocationPort.

## Vòng đời xe thuê và giới hạn

```mermaid
stateDiagram-v2
  available --> reserved: giữ xe nguyên tử
  reserved --> available: hủy / hết hạn
  reserved --> in_use: nhận xe hợp lệ
  in_use --> available: trả xe và có chỗ
  available --> charging: bắt đầu sạc
  charging --> available: hoàn thành / hủy / interrupted
  available --> redistributing: bắt đầu điều chuyển
  redistributing --> available: hoàn thành
  available --> maintenance: phát hiện hỏng
  maintenance --> available: xử lý xong và kiểm tra xe
```

Các chuyển reserve/cancel/expire/pickup/return, charging và redistributing đã có service. maintenance là trạng thái dữ liệu hỗ trợ, incident xe không tự chuyển sang maintenance. T28 kiểm tra incident `open` khi tìm/đặt xe, kể cả xe vừa trả; đặt kiểm tra sau khóa xe trong transaction. Pickup tiếp tục kiểm tra T17; trả xe không đóng sự cố và không xóa lịch sử. Workflow cứu hộ/chủ động xử lý chuyến bị ảnh hưởng còn cần thiết kế thêm; không cho phép cập nhật status tùy ý.

## Thuê xe: reservation và trip (T06, migration 003)

- `vehicle_reservations`: `active → cancelled | expired | fulfilled`; unique index một lượt `active` cho mỗi xe; `closed_at` chỉ có khi đã kết thúc.
- `trips`: `active → completed`; một reservation tạo tối đa một trip (`reservation_id UNIQUE`); trip `completed` bắt buộc có `ended_at`, Hub đích và pin cuối.
- Quy tắc trạng thái nằm ở `apps/api/src/rental/rental.rules.ts`; trạng thái xe đổi theo sự kiện reserve/cancel/expire/pickup/return và phải cập nhật có điều kiện (`WHERE status = from`).
- Settings cần có: `reservationHoldMinutes`, `reservationExpirySweepSeconds`, `minimumRentalBatteryPercent` (seed trong `database/seed.example.json`).

## T13 Simulation

SimulationPanel → useSimulation → simulationApi → SimulationController (operator) → SimulationService → HubsService.snapshot() + SimulationRepository (chỉ đọc settings) → engine thuần departures-v1. Không thêm bảng/migration; kết quả chỉ trả cho client. Xem simulation.md về model và giới hạn.

## T07/T12 sau tích hợp 18/10/2026

Đặt/hủy: UI → useRental/useReservations → API client có deadline → ReservationService → RentalRepository/RentalTx → PostgreSQL. Xác nhận hủy nằm trong hook; component chỉ render và nối sự kiện. Phản hồi mutation từ tài khoản cũ không thay đổi UI của phiên mới.

Sự cố/điều chuyển: OperationsController → DTO → OperationsService → OperationsRepository. Service giữ điều kiện nghiệp vụ; repository giữ SQL/transaction. OperationsService gọi RentalService với cùng PoolClient để khóa và chuyển xe `available → redistributing`; không tự cập nhật bảng vehicles. Hub được khóa theo ID, xe theo ID để các lệnh cạnh tranh tuần tự. Cập nhật xe và order nằm trong cùng transaction.

```mermaid
stateDiagram-v2
  [*] --> pending: tạo lệnh, chưa di chuyển xe
  pending --> cancelled: hủy trước khi bắt đầu
  pending --> in_progress: kiểm tra lại Hub, xe, sự cố và khóa xe
  in_progress --> completed: kiểm tra lại, chuyển chỗ và Hub trong transaction
```

T21 bổ sung hoàn tất điều chuyển: OperationsService khóa Hub theo ID, gọi AllocationPort để giải phóng chỗ nguồn và chiếm chỗ đích, rồi gọi RentalService cập nhật `hub_id` và trạng thái xe, tất cả dùng cùng PoolClient. Đích đầy hoặc điều kiện đổi thì transaction rollback. Lệnh `in_progress` không thể hủy; vị trí thực tế phải được xác nhận bằng hoàn tất. Incident xe/Hub giữ nhật ký open/resolved và chặn điều chuyển xe đang có sự cố mở; không tự chuyển Hub inactive hoặc xe maintenance. Incident cổng sạc đi qua ChargingFailureService của T20 để gián đoạn/phục hồi nguyên tử; actor xử lý được truyền sang nhật ký T37. Workflow reservation/trip/charging bị ảnh hưởng tiếp tục thuộc service chủ quản theo BR-08/BR-10. T17 đã có Idempotency-Key cho thuê xe; điều chuyển và incident xe/Hub không có contract key; client không tự retry mutation.

T37 thêm operation log append-only theo convention ứng dụng: mỗi lần tạo/resolve incident hoặc đổi trạng thái redistribution ghi loại/ID lệnh, actor, thời điểm và trạng thái trước/sau cùng transaction; không lưu payload/secret. Operator tra cứu sự cố, lệnh và lịch sử qua API và trang Vận hành.

## T08 — tích hợp nhận/trả xe

ReservationController/TripController → TripService → RentalRepository/RentalTx → PostgreSQL. TripService gọi AllocationPort của MobilityModule với cùng PoolClient; không tự cập nhật chỗ đỗ. Thứ tự khóa ở nhánh cấp/giải phóng là Hub → xe → chỗ, sau khi đã khóa reservation/trip riêng của thao tác. Cách này tránh vòng khóa ngược với các caller Hub-first; kiểm tra contention trên PostgreSQL nằm trong trip.test.mjs.

Frontend App chỉ nối props/handlers: useRental điều phối đặt/hủy/nhận/trả và refresh; useTrips giữ trạng thái tải/mutation theo generation của tài khoản; useTripTarget giữ Hub đích riêng theo tripId. TripPanel hiển thị mọi chuyến active. Phản hồi mutation của phiên cũ không sửa lỗi, gợi ý hoặc mở khóa mutation của phiên mới. Giữ simulation, mobility, dashboard retry và request deadline khi giải quyết conflict PR #8.

```mermaid
sequenceDiagram
  actor Student
  participant Hook as useRental / useTrips
  participant Trip as TripService
  participant Tx as RentalTx / PostgreSQL
  participant Allocation as AllocationPort
  Student->>Hook: nhận xe
  Hook->>Trip: POST pickup + session
  Trip->>Tx: BEGIN; khóa reservation, Hub nguồn, xe
  Trip->>Allocation: giải phóng chỗ (cùng PoolClient)
  Trip->>Tx: reservation fulfilled; xe in_use; INSERT trip; COMMIT
  Trip-->>Hook: TripView
  Hook->>Hook: tải lại xe/chuyến/dashboard
  Student->>Hook: trả xe vào Hub đã chọn
  Hook->>Trip: POST return + targetHubId
  Trip->>Tx: BEGIN; khóa trip, Hub đích, xe
  Trip->>Allocation: chiếm chỗ hợp lệ (cùng PoolClient)
  alt đủ điều kiện
    Trip->>Tx: hoàn tất trip; xe available tại đích; COMMIT
    Trip-->>Hook: TripView
  else không đủ chỗ / Hub inactive
    Trip->>Tx: ROLLBACK
    Trip-->>Hook: 409 + suggestedHubs từ cấu hình
  end
```

Đã có tự động hết hạn T16 và kiểm tra lại pin/sự cố T17. Telemetry/hao pin trong chuyến chưa có.

## T14 — ranh giới module trên một bản tích hợp

```mermaid
flowchart LR
  UI[React UI] --> Hooks[Hooks / API client]
  Hooks --> Guard[Session / role guard + DTO]
  Guard --> Hubs[HubsService]
  Guard --> HubManagement[HubManagementService]
  Guard --> Trip[TripService / ReservationService]
  Guard --> Mobility[MobilityService / AllocationPort]
  Guard --> Operations[OperationsService]
  Guard --> Simulation[SimulationService]
  Trip --> Mobility
  Operations --> Rental[RentalService]
  Simulation --> Hubs
  Simulation --> Engine[Engine thuần departures-v1 / resource-flow-v1]
  Simulation --> MobilitySnapshot[MobilitySnapshotService]
  MobilitySnapshot --> Charging[ChargingWorkflowService / RentalChargingService]
  Simulation --> History[SimulationRepository / simulation_runs]
  Hubs --> Repo[Repository từng module]
  HubManagement --> Repo
  Trip --> Repo
  Mobility --> Repo
  Operations --> Repo
  Rental --> Repo
  Repo --> DB[(PostgreSQL)]
```

Trip và allocation dùng cùng PoolClient để xe/chỗ/trip commit nguyên tử. Operations gọi RentalService để giữ xe khi start; T21 hoàn tất điều chuyển qua AllocationPort và RentalService trong cùng transaction. Simulation đọc snapshot nhất quán và settings, engine không truy cập DB; không áp dụng kết quả lên vận hành. T35 đã có UI → useHubManagement → API → HubManagementService → HubManagementRepository. CRUD/cấu hình layout không chuyển trạng thái vận hành của xe hay phiên sạc. Mutation khóa Hub; xóa cổng khóa tiếp cổng trước kiểm tra incident để đồng bộ với Operations. Capacity đọc giới hạn từ settings; giữ nguyên booking/lịch sử và rollback nếu không đủ chỗ xóa an toàn.

```mermaid
erDiagram
  users ||--o{ vehicle_reservations : owns
  vehicles ||--o{ vehicle_reservations : reserved
  hubs ||--o{ vehicle_reservations : source
  vehicle_reservations ||--o| trips : fulfils
  users ||--o{ trips : rides
  vehicles ||--o{ trips : used_by
  hubs ||--o{ trips : source_or_target
  users ||--o{ incidents : reports
  users ||--o{ redistributions : creates
  hubs ||--o{ redistributions : source_or_target
  redistributions ||--|{ redistribution_vehicles : contains
  vehicles ||--o{ redistribution_vehicles : assigned
```

ERD trên bổ sung quan hệ các bảng migration 002 operations và 003 rental; cột/constraint chi tiết vẫn theo SQL đã chia sẻ. `incidents.resource_id` là tham chiếu đa hình được service kiểm tra theo resource_type, không phải FK trực tiếp tới một bảng duy nhất. Bảng charging_sessions có vòng đời T19/T20; xem sơ đồ tổng hợp ngày 28/10 ở docs/diagrams/integrated-design.md.

## T19 — tích hợp trạng thái sạc xe thuê (20/10/2026)

ChargingWorkflowService/ChargingAllocationService → RentalChargingService → RentalRepository, tất cả dùng chung PoolClient của MobilityRepository.transaction. Module sạc không tự ghi vehicles.

```mermaid
stateDiagram-v2
  available --> charging: phân bổ cổng, tạo scheduled
  charging --> charging: bắt đầu phiên
  charging --> available: hoàn tất hoặc hủy, ghi pin nếu phiên đã chạy
```

queued chưa giữ xe; reservation và redistribution kiểm tra trạng thái trên cùng hàng xe đã khóa. Pin dưới ngưỡng thuê hoặc Hub inactive vẫn không xuất hiện trong tìm xe dù status available. Sự cố/interrupted chưa thuộc luồng T19 này. Xem charging-scheduler.md về API, transaction và kiểm thử.

## T20 — sự cố cổng sạc

ChargingFailurePanel → useChargingFailures → chargingFailureApi → ChargingFailureController → ChargingFailureService. Service dùng MobilityRepository.transaction, ChargingFailureRepository, RentalChargingService và ChargingIncidentService với cùng PoolClient. OperationsService chuyển incident charging_point sang workflow T20; các incident khác giữ nguyên. ChargingIncidentModule là module lá, không tạo vòng OperationsModule/RentalModule/MobilityModule. Sơ đồ vòng đời và chính sách tại charging-failure-recovery.md.
