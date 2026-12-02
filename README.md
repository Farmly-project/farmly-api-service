# ⚙️ Farmly API Service (`farmly-api-service`)

Dịch vụ Backend RESTful API cho hệ thống thương mại điện tử nông sản sạch và quản lý vận hành nông trại **Farmly**, xây dựng trên nền tảng **Node.js, Express v5, TypeScript** và **Supabase (PostgreSQL)**.

---

### 🚀 Điểm nhấn Kỹ thuật (Engineering Highlights)

- **Chống tranh chấp tồn kho (Concurrency Control) với FEFO:** Triển khai hàm PL/pgSQL `allocate_fefo` sử dụng khóa dòng mức cơ sở dữ liệu (`SELECT ... FOR UPDATE`). Đảm bảo phân bổ chính xác các lô hàng có hạn sử dụng gần nhất (First Expired, First Out), hỗ trợ tự động tách lô (_Split Batch_) và ngăn chặn triệt để lỗi âm kho (Race Condition) khi nhiều khách đặt hàng cùng lúc.
- **Tích hợp thanh toán PayOS v2 an toàn (Idempotent Webhook + Polling Sync):**
  - Xác thực chữ ký điện tử (_Checksum Verification_) tại endpoint nhận Webhook từ PayOS để loại bỏ request giả mạo.
  - Đảm bảo tính lũy đẳng (_Idempotency_) khi cập nhật trạng thái thanh toán và kích hoạt trừ kho tự động, tránh xử lý trùng lặp nếu cổng thanh toán gửi lại tín hiệu.
  - Cung cấp API đối soát chủ động (`/sync`) gọi trực tiếp sang PayOS để đồng bộ trạng thái đơn hàng trong trường hợp mạng gián đoạn.
- **Xác thực dữ liệu đa tầng với Zod v4:** Kiểm tra chặt chẽ toàn bộ dữ liệu đầu vào (`body`, `params`, `query`) và giới hạn định dạng/dung lượng tệp tải lên (Ảnh $\le 5\text{ MB}$, Video $\le 50\text{ MB}$ cho minh chứng khiếu nại và nhật ký canh tác).
- **Kiến trúc phân lớp rõ ràng & Tài liệu hóa chuẩn OpenAPI:** Tổ chức mã nguồn theo mô hình `Routes → Middlewares → Controllers → Services → Supabase RPC/Queries`, tích hợp sẵn **Swagger UI** phục vụ kiểm thử trực tiếp.

---

### 🛠️ Công nghệ sử dụng

- **Runtime & Framework:** Node.js, Express v5, TypeScript
- **Database & Auth:** PostgreSQL (Supabase), Row-Level Security (RLS), JWT
- **Validation & Docs:** Zod v4, Swagger UI (`swagger-ui-express`)
- **Payment & Utilities:** `@payos/node` v2, Multer, QRCode Generator

---

### 📦 Các phân hệ API chính (71 Endpoints)

1. **Auth & Users:** Đăng ký, đăng nhập, phân quyền 5 vai trò (`guest`, `customer`, `sales`, `farm_staff`, `admin`), quản lý sổ địa chỉ.
2. **Catalog & Products:** Quản lý danh mục, sản phẩm nông sản, đơn vị tính, giá bán và chương trình Flash Sale.
3. **Farm & Traceability:** Quản lý lô thu hoạch (`batches`), nhật ký canh tác (`farming_logs` — tự động khóa chỉnh sửa sau khi phát hành mã QR) và truy xuất nguồn gốc công khai.
4. **Inventory & FEFO:** Nhập kho theo lô, kiểm kê, xuất hủy hàng quá hạn (`inventory_disposals`) và phân bổ tự động FEFO.
5. **Cart & Orders:** Giỏ hàng đồng bộ (khách vãng lai & thành viên), đặt hàng, tự động hủy đơn thiếu hàng sau 24h.
6. **Subscriptions:** Đăng ký và điều phối lịch giao gói nông sản định kỳ theo tuần/tháng.
7. **Payments (PayOS):** Tạo liên kết thanh toán VietQR, xử lý Webhook tự động và đối soát trạng thái giao dịch.
8. **Complaints & Reviews:** Tiếp nhận khiếu nại kèm ảnh/video (khóa khiếu nại sau 24h nhận hàng), đánh giá sản phẩm và thống kê báo cáo.

---

### 💻 Hướng dẫn Cài đặt & Chạy Local

**1. Clone repository và cài đặt thư viện:**

```bash
git clone [https://github.com/Farmly-project/farmly-api-service.git](https://github.com/Farmly-project/farmly-api-service.git)
cd farmly-api-service
npm install
```

**2. Cấu hình biến môi trường:**
Sao chép file `.env.example` thành `.env` và điền đầy đủ thông số kết nối:

```bash
cp .env.example .env
```

```env
PORT=5000
APP_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173

# Supabase
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# PayOS
PAYOS_CLIENT_ID=your_payos_client_id
PAYOS_API_KEY=your_payos_api_key
PAYOS_CHECKSUM_KEY=your_payos_checksum_key

# Cron Job
CRON_SECRET=your_random_cron_secret
```

**3. Khởi chạy server:**

```bash
# Môi trường phát triển (hot-reload)
npm run dev

# Biên dịch TypeScript & chạy bản Production
npm run build
npm start
```

Sau khi khởi chạy thành công, truy cập tài liệu API tại: `http://localhost:5000/api-docs`
