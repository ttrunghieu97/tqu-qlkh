# Hệ thống Quản lý Đề tài Khoa học (tqu-qlkh)

Hệ thống quản lý và kê khai sản phẩm nghiên cứu khoa học dành cho giảng viên **Trường Đại học Tân Trào (TTrU)**. Cho phép khai báo thông tin cá nhân, công trình nghiên cứu, và minh chứng kèm tệp đính kèm theo một quy trình thống nhất.

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|-----------|-----------|
| Framework | Next.js 16 (App Router) |
| Ngôn ngữ | TypeScript 5 (strict mode) |
| UI | React 19 + shadcn/ui (Radix Primitives) |
| CSS | Tailwind CSS 3.4 + tailwindcss-animate |
| Form | react-hook-form + Zod |
| Database | MongoDB 6.x |
| File storage | Cloudflare R2 (S3-compatible) |
| Package manager | pnpm 10.x |
| Testing | Vitest |

## Yêu cầu hệ thống

- **Node.js** >= 18.x
- **pnpm** >= 8.x
- **MongoDB** (Atlas hoặc local)
- **Cloudflare R2** bucket (lưu trữ tệp)

## Cài đặt và chạy

### 1. Clone và cài đặt dependencies

```bash
git clone https://github.com/ttrunghieu97/QLKH_local.git
cd tqu-qlkh
pnpm install
```

### 2. Cấu hình môi trường

Tạo file `.env` dựa trên `.env.example`:

| Biến | Mô tả |
|------|-------|
| `MONGODB_URI` | Kết nối MongoDB |
| `MONGODB_DB` | Tên database (mặc định: NCKH) |
| `R2_ENDPOINT` | Endpoint Cloudflare R2 |
| `R2_ACCESS_KEY_ID` | Access key R2 |
| `R2_SECRET_ACCESS_KEY` | Secret key R2 |
| `R2_BUCKET` | Tên bucket R2 |
| `NEXT_PUBLIC_BASE_URL` | Base URL (mặc định: http://localhost:3000) |
| `MAX_UPLOAD_FILE_SIZE_MB` | Giới hạn tệp (mặc định: 50MB) |
| `MAX_TOTAL_UPLOAD_SIZE_MB` | Tổng giới hạn (mặc định: 500MB) |

### 3. Chạy môi trường phát triển

```bash
pnpm dev
```

Truy cập [http://localhost:3000](http://localhost:3000).

### 4. Build production

```bash
pnpm build
pnpm start
```

## Kiểm tra

```bash
# Kiểm tra TypeScript
pnpm typecheck

# Kiểm tra lint
pnpm lint

# Chạy unit tests
pnpm test
```

## Cấu trúc dự án

```
tqu-qlkh/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── health/route.ts       # Health check
│   │   ├── research/route.ts     # Lấy dữ liệu nghiên cứu (phân trang)
│   │   ├── research/files/archive/route.ts  # Tải ZIP tất cả tệp
│   │   ├── uploads/presign/route.ts         # Presigned URL upload
│   │   └── files/[...path]/route.ts         # Phục vụ tệp từ R2
│   ├── data/page.tsx             # Trang xem dữ liệu
│   ├── page.tsx                  # Trang chủ - form kê khai
│   ├── layout.tsx                # Root layout
│   ├── error.tsx                 # Error boundary
│   └── not-found.tsx             # 404
├── components/
│   ├── features/
│   │   ├── submission/           # Form kê khai (7 bước)
│   │   │   ├── user-form.tsx     # Wizard chính
│   │   │   ├── form-ui.tsx       # UI chung
│   │   │   ├── step-progress.tsx # Thanh tiến trình
│   │   │   ├── section-card.tsx  # Card section
│   │   │   ├── de-tai-form.tsx   # Đề tài
│   │   │   ├── bai-bao-form.tsx  # Bài báo
│   │   │   ├── sach-form.tsx     # Sách
│   │   │   ├── huong-dan-sv-form.tsx # Hướng dẫn SV
│   │   │   └── giai-thuong-form.tsx  # Giải thưởng
│   │   └── research-data/        # Xem & xuất dữ liệu
│   │       ├── research-table.tsx# Bảng tìm kiếm
│   │       ├── data-table.tsx    # Bảng nhóm
│   │       ├── excel-export-button.tsx # Xuất Excel
│   │       └── download-all-files-button.tsx # Tải ZIP
│   ├── layout/                   # Header, Footer, Action sidebar
│   └── ui/                       # shadcn/ui components (~52 files)
├── lib/
│   ├── api/responses.ts          # Helper API response (ok/fail)
│   ├── config/env.ts             # Biến môi trường (typed)
│   ├── db/mongodb.ts             # Singleton kết nối MongoDB
│   ├── research/
│   │   ├── types.ts              # Type definitions + routing config
│   │   ├── schemas.ts            # Zod schemas
│   │   ├── api-types.ts          # API response types
│   │   ├── departments.ts        # Danh sách khoa/bộ môn
│   │   ├── actions.ts            # Server action submit
│   │   ├── submission-service.ts # Xử lý form → upsert MongoDB
│   │   ├── repository.ts         # MongoDB data access
│   │   ├── query-service.ts      # Truy vấn phân trang
│   │   ├── serializers.ts        # BSON → JSON
│   │   └── row-mapper.ts         # Dữ liệu → dạng bảng
│   ├── storage/
│   │   ├── r2.ts                 # Cloudflare R2 client
│   │   ├── paths.ts              # Xử lý đường dẫn
│   │   ├── file-policy.ts        # Validate tệp upload
│   │   ├── local-upload.ts       # Upload local (legacy)
│   │   └── file-utils.ts         # Tiện ích tệp (legacy)
│   └── observability/logger.ts   # Logger có cấu trúc
├── hooks/                        # Custom hooks
│   ├── use-stepper.ts            # Điều hướng wizard
│   └── use-toast.ts              # Toast notifications
├── public/img/                   # Ảnh tĩnh, PDF hướng dẫn
└── docs/                         # Tài liệu
```

## API endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/health` | Health check |
| GET | `/api/research` | Lấy dữ liệu nghiên cứu (hỗ trợ `page`, `pageSize`, `khoa`, `boMon`, `search`) |
| POST | `/api/uploads/presign` | Tạo presigned URL upload lên R2 |
| GET | `/api/files/[...path]` | Phục vụ tệp từ R2 |
| GET | `/api/research/files/archive` | Tải ZIP toàn bộ tệp |

## Quy trình kê khai

Wizard 7 bước trên trang chủ:

1. **Thông tin cá nhân** — họ tên, khoa, bộ môn, định mức
2. **Đề tài** — loại (cấp trường/cấp tỉnh), tên, thành viên, nghiệm thu, tiết quy đổi
3. **Bài báo** — tác giả, tên bài, xếp hạng tạp chí, DOI
4. **Sách** — loại (chuyên khảo/giáo trình/tham khảo), nhà xuất bản, nội bộ
5. **Hướng dẫn SV** — tên đề tài, loại nghiệm thu (xuất sắc/giỏi/khá)
6. **Giải thưởng** — tên giải thưởng
7. **Tổng kết** — xác nhận và gửi

## Database

MongoDB database `NCKH` với 5 collections:

| Collection | Mô tả |
|-----------|-------|
| `deTai` | Đề tài nghiên cứu khoa học |
| `baiBao` | Bài báo khoa học |
| `sach` | Sách (chuyên khảo/giáo trình/tham khảo) |
| `huongDanSV` | Hướng dẫn sinh viên NCKH |
| `giaiThuong` | Giải thưởng NCKH |

Mỗi document được indexed theo `hoVaTen + khoa + boMon` để hỗ trợ upsert.

## File storage

Tệp minh chứng được lưu trên Cloudflare R2 theo cấu trúc:

```
QLKH/{boMon}/{hoVaTen}/{loaiDuLieu}/{filename}
```

Upload sử dụng **presigned URL** (tải trực tiếp từ client lên R2, không qua server). Hỗ trợ: pdf, doc, docx, xls, xlsx, ppt, pptx, jpg, jpeg, png, gif, webp, zip, rar, csv, txt.

## Bảo mật

- Security headers mặc định: HSTS, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection
- Validate tệp upload: kích thước, định dạng, số lượng
- Kiểm tra đường dẫn R2: chỉ cho phép prefix `QLKH/`, chặn path traversal
- Strict TypeScript (`strict: true`)
- ESLint with Next.js core-web-vitals

## Tác giả

**Trung Hiếu** — [ttrunghieu97](https://github.com/ttrunghieu97) — ttrunghieu97@gmail.com
