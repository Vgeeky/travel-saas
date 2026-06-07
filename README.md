# 🌍 TravelSaaS - Multi-Tenant Travel Platform

Platform travel SaaS siap pakai dengan fitur lengkap untuk agen perjalanan. Setiap tenant memiliki branding, data, dan konfigurasi masing-masing.

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | NestJS + TypeORM |
| Database | PostgreSQL 15 |
| Frontend | React 18 + Vite + Tailwind CSS |
| Auth | JWT (Passport.js) |
| Payment | Stripe |
| Cache | Redis |
| Container | Docker + Docker Compose |
| API Docs | Swagger UI |

---

## 📁 Struktur Proyek

```
travel-saas/
├── backend/               # NestJS API
│   ├── src/
│   │   ├── auth/          # JWT auth, guards, strategies
│   │   ├── tenants/       # Multi-tenant management
│   │   ├── users/         # User management
│   │   ├── flights/       # Flight CRUD + search
│   │   ├── hotels/        # Hotel CRUD + search
│   │   ├── tours/         # Tour packages CRUD
│   │   ├── bookings/      # Booking management
│   │   ├── payments/      # Stripe + manual payment
│   │   ├── common/        # Middleware, decorators
│   │   └── database/      # Migrations, seeds
│   └── Dockerfile
├── frontend/              # React + Vite
│   ├── src/
│   │   ├── api/           # Axios client + API calls
│   │   ├── store/         # Zustand state (auth, tenant)
│   │   ├── pages/
│   │   │   ├── public/    # Home, Flights, Hotels, Tours, Booking
│   │   │   └── admin/     # Dashboard, CRUD pages, Settings
│   │   ├── components/
│   │   │   └── layout/    # PublicLayout, AdminLayout
│   │   └── utils/         # Format helpers
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

---

## 🚀 Cara Menjalankan

### Option 1: Docker Compose (Recommended)

```bash
# Clone / extract project
cd travel-saas

# Jalankan semua services
docker-compose up -d

# Seed database (pertama kali)
docker exec travel_saas_api npx ts-node src/database/seeds/index.ts

# Akses:
# Frontend : http://localhost
# API      : http://localhost:3000/api/v1
# Swagger  : http://localhost:3000/api/docs
```

### Option 2: Development (Local)

**Prerequisites:** Node.js 20+, PostgreSQL 15, Redis

```bash
# ── BACKEND ──────────────────────────────
cd backend
cp .env.example .env
# Edit .env sesuai konfigurasi lokal Anda
npm install
npm run start:dev

# ── SEED DATABASE (terminal baru) ────────
cd backend
npm run seed

# ── FRONTEND ─────────────────────────────
cd frontend
npm install
npm run dev

# Akses:
# Frontend : http://localhost:5173
# API      : http://localhost:3000/api/v1
# Swagger  : http://localhost:3000/api/docs
```

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@travelsaas.com | password123 |
| Tenant Admin | admin@demo.com | password123 |
| Tenant Staff | staff@demo.com | password123 |
| Customer | user@demo.com | password123 |

---

## 🌐 Multi-Tenant Architecture

Setiap request dikaitkan ke tenant melalui:
1. **Header** `x-tenant-id` → UUID tenant
2. **Header** `x-tenant-slug` → slug (e.g. `demo`)
3. **Subdomain** → `demo.travelsaas.com`

```
Frontend → x-tenant-id: <uuid> → TenantMiddleware → inject req.tenant → semua query difilter per tenant
```

---

## 📋 API Endpoints

```
POST   /api/v1/auth/register        Daftar user baru
POST   /api/v1/auth/login           Login
GET    /api/v1/auth/profile         Profile user (JWT required)

GET    /api/v1/flights/search       Cari penerbangan
GET    /api/v1/flights/:id          Detail penerbangan
POST   /api/v1/flights              Tambah penerbangan (admin)
PUT    /api/v1/flights/:id          Edit penerbangan (admin)
DELETE /api/v1/flights/:id          Hapus penerbangan (admin)

GET    /api/v1/hotels/search        Cari hotel
GET    /api/v1/hotels/:id           Detail hotel
POST   /api/v1/hotels               Tambah hotel (admin)

GET    /api/v1/tours                Cari tour
GET    /api/v1/tours/:id            Detail tour
POST   /api/v1/tours                Tambah tour (admin)

POST   /api/v1/bookings             Buat booking
GET    /api/v1/bookings             List semua booking (admin)
GET    /api/v1/bookings/my-bookings Booking saya
GET    /api/v1/bookings/stats       Statistik (admin)
PUT    /api/v1/bookings/:id/confirm Konfirmasi booking (admin)
PUT    /api/v1/bookings/:id/cancel  Batalkan booking

POST   /api/v1/payments/create-intent/:id  Stripe payment intent
POST   /api/v1/payments/webhook            Stripe webhook
POST   /api/v1/payments/manual/:id         Konfirmasi manual

GET    /api/v1/tenants/me           Info tenant saya
POST   /api/v1/tenants              Daftar tenant baru
PUT    /api/v1/tenants/me           Update profil tenant
PUT    /api/v1/tenants/me/settings  Update settings

GET    /api/v1/users                List users (admin)
PUT    /api/v1/users/me             Update profil saya
POST   /api/v1/users/staff          Tambah staff (admin)
```

---

## 🎨 White-Label Features

Admin dapat mengkustomisasi:
- ✅ Nama brand
- ✅ Logo & favicon
- ✅ Warna utama & sekunder (brand color)
- ✅ Custom domain
- ✅ Mata uang (IDR, USD, SGD, MYR)
- ✅ Timezone & bahasa
- ✅ Enable/disable modul (Flights, Hotels, Tours)
- ✅ Markup harga otomatis (%)

---

## 👥 User Roles

| Role | Akses |
|------|-------|
| `super_admin` | Full access semua tenant |
| `tenant_admin` | Full access dalam tenant sendiri |
| `tenant_staff` | CRUD data, lihat booking |
| `customer` | Cari, booking, lihat booking sendiri |

---

## 💳 Payment Flow

```
Customer → Buat Booking (status: pending)
         → Pilih metode bayar
         → Stripe Card  : createPaymentIntent → Stripe webhook → markPaid
         → Transfer Bank: Upload bukti → Admin konfirmasi → markPaid
         → Status booking: paid ✅
```

---

## 🔧 Konfigurasi Environment

```env
# Backend (.env)
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=travel_saas
JWT_SECRET=your-secret-key
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
SMTP_HOST=smtp.gmail.com
SMTP_USER=your@email.com
SMTP_PASS=app-password
```

---

## 📈 Pengembangan Lanjutan

- [ ] Notifikasi email (booking konfirmasi, e-ticket)
- [ ] Upload gambar produk (Multer + S3)
- [ ] Integrasi GDS (Sabre/Amadeus) untuk harga real-time
- [ ] Laporan & export Excel
- [ ] Mobile app (React Native)
- [ ] Loyalty points system
- [ ] Promo & voucher
- [ ] Review & rating

---

## 📞 Dukungan

Untuk pertanyaan teknis, buka issue atau hubungi tim development.

---

**Built with ❤️ for Indonesian Travel Agencies**
