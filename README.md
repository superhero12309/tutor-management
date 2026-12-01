# Tutor Management System

Ứng dụng quản lý lớp gia sư, học sinh, điểm danh, học phí, Discord và Codeforces.
Frontend: React/Vite. Backend: Express/TypeORM và SQL Server.

## Chạy local

Yêu cầu Node.js 20.19+ (khuyến nghị Node.js 24), npm và Docker Desktop.
Trên PowerShell, dùng `npm.cmd` nếu `npm.ps1` bị chặn.

```powershell
npm.cmd ci --prefix tms-backend
npm.cmd ci --prefix tms-frontend
Copy-Item .env.example .env
```

Thay `DB_PASSWORD`, `JWT_SECRET`, `CREDENTIAL_SECRET` và `SYSADMIN_PASSWORD`
trong `.env` bằng giá trị riêng. Giữ `DB_DROP_SCHEMA=false`.

```powershell
docker compose -f docker-compose.local.yml up -d
docker compose -f docker-compose.local.yml logs database
```

Chờ SQL Server sẵn sàng rồi tạo database local (chạy lại được và giữ dữ liệu):

```powershell
npm.cmd run setup:db
```

Sau đó chạy từ thư mục gốc:

```powershell
npm.cmd run build
npm.cmd start
```

Mở http://localhost:4000. Đăng nhập bằng `SYSADMIN_USERNAME` và
`SYSADMIN_PASSWORD` trong `.env`. Backend phục vụ frontend và API cùng cổng.
Kiểm tra database tại http://localhost:4000/api/health.

## Phát triển frontend

Giữ backend chạy ở cổng 4000, mở terminal khác:

```powershell
npm.cmd run dev --prefix tms-frontend
```

Vite hiển thị địa chỉ local và chuyển tiếp `/api` tới `BACKEND_URL` trong `.env`.
Nếu cổng 4000 đang bận, đổi `PORT`, `FRONTEND_URL`, `BACKEND_URL` và
`DISCORD_FALLBACK_URL` trong `.env` sang cổng khác, ví dụ 4001.
Khi sửa backend, build lại và khởi động lại backend để dùng JavaScript đã biên
dịch với đầy đủ decorator metadata của TypeORM. `npm.cmd run dev` tự build lại
và khởi động lại backend khi mã nguồn thay đổi.

## Cấu hình và dữ liệu

- `.env` chỉ lưu local, được Git bỏ qua. Không đưa credentials lên GitHub.
- SQL Server local lưu dữ liệu trong Docker volume `tms-sqlserver`.
  `docker compose -f docker-compose.local.yml down` dừng database và giữ dữ liệu.
- Với Azure SQL, thay các biến `DB_*`, đặt `DB_TRUST_SERVER_CERTIFICATE=false`.
- `DB_SYNCHRONIZE=true` tạo/cập nhật bảng khi phát triển. Production cần migration
  và `DB_SYNCHRONIZE=false`.
- Discord là tùy chọn; để trống cả ba biến credentials của bot nếu chưa dùng.
- `postgres-data/` là dữ liệu local cũ; ứng dụng hiện dùng SQL Server.
- Thư mục bản sao `tms-monorepo-main/`, dữ liệu local, dependencies và build output
  được bỏ qua khi đưa mã nguồn lên GitHub.

## Kiểm tra

`npm.cmd run build` kiểm tra TypeScript cả backend/frontend và build frontend.
GitHub Actions chạy lại hai bước này khi push hoặc tạo pull request.
Project hiện chưa có bộ kiểm thử tự động cho các nghiệp vụ.

Lưu ý hiện có: `AUTH_ALLOW_PUBLIC_REGISTRATION` được đọc từ cấu hình nhưng
route `/api/register` chưa kiểm tra biến này. Không coi biến này là biện pháp
chặn đăng ký khi triển khai ra Internet.
