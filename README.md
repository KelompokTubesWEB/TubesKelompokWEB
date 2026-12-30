# EcoWaste — Fullstack (Materi W9–W13)

Proyek awal React + Vite EcoWaste dipertahankan dan diperluas dengan backend NestJS, PostgreSQL + Prisma, JWT, automated testing, optimisasi dasar, dan AI Task Composer.

## Arsitektur
- Frontend: React + Vite + React Router (`localhost:5173`)
- Backend: NestJS REST API (`localhost:3001/api`)
- Database: PostgreSQL melalui Prisma ORM
- AI: Groq API dipanggil hanya dari backend; API key tidak pernah ditaruh di frontend

## Persiapan
1. Install Node.js LTS dan PostgreSQL.
2. Buat database PostgreSQL bernama `ecowaste_db`.
3. Buka terminal di folder `backend`, jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_ORIGIN`, dan opsional `GROQ_API_KEY`.
5. Jalankan migrasi dan generate Prisma Client:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

6. Jalankan backend:

```bash
npm run start:dev
```

7. Di terminal lain, dari folder utama jalankan:

```bash
npm install
npm run dev
```

Frontend menggunakan `http://localhost:3001/api` secara default. Untuk mengganti, buat `.env` di root berisi `VITE_API_BASE_URL=http://localhost:3001/api`.

## Endpoint utama
| Method | Endpoint | Keterangan | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registrasi dan hash password bcrypt | Publik |
| POST | `/api/auth/login` | Login dan penerbitan JWT | Publik |
| GET | `/api/auth/profile` | Profil pengguna aktif | JWT |
| GET | `/api/waste-types` | Daftar jenis sampah | Publik |
| GET | `/api/banks` | Daftar bank sampah | Publik |
| GET | `/api/banks/:id` | Detail bank sampah | Publik |
| GET | `/api/deposits` | Riwayat setoran | Publik |
| POST | `/api/deposits` | Membuat setoran | JWT |
| GET | `/api/pickup-requests` | Daftar permintaan jemput | Publik |
| POST | `/api/pickup-requests` | Membuat permintaan jemput | JWT |
| POST | `/api/ai/parse-task` | Mengubah teks menjadi draf aktivitas | JWT + max 5/menit |

## Fitur sesuai materi
- **W9:** pemisahan Module, Controller, Service dan Dependency Injection NestJS.
- **W10:** REST API, DTO + ValidationPipe, PostgreSQL, Prisma, status code dan CORS.
- **W11:** bcrypt, JWT Guard, Helmet, rate limiting global, validasi input, API key/secret di environment.
- **W12:** Jest unit tests dan Supertest E2E starter; query dibatasi `take`, `select` dipakai untuk menghindari over-fetching, PrismaService singleton melalui DI, index pada kolom pencarian, cache TTL 60 detik untuk GET jenis sampah dan bank; React Dashboard tetap memakai `useMemo`; AI page menggunakan lazy loading.
- **W13:** authenticated backend proxy ke Groq, DTO max 500 karakter, rate limit endpoint AI, timeout, output normalization/fallback dan human-in-the-loop.

## Pengujian
```bash
cd backend
npm test
npm run test:e2e
npm run test:cov
```
E2E memerlukan PostgreSQL aktif dan migrasi sudah dijalankan.

## Catatan keamanan dan batasan demo
- Jangan commit `.env`; gunakan `.env.example` tanpa secret.
- Ganti `JWT_SECRET` sebelum dipakai di luar lokal.
- Frontend menyimpan access token di `sessionStorage` untuk demo kelas. Untuk produksi, gunakan strategi refresh token di cookie `HttpOnly`, `Secure`, `SameSite` dan rotasi refresh token.
- Endpoint daftar deposit saat ini mengembalikan data ringkas; sebelum produksi, batasi hasil berdasarkan pemilik/role (RBAC) dan tambahkan pagination.
- Fitur AI menghasilkan draf, bukan keputusan otomatis. Pengguna harus memeriksa dan mengedit hasil sebelum digunakan.
- Jika `GROQ_API_KEY` belum diisi, endpoint AI mengembalikan error aman agar form manual tetap bisa digunakan.
- Data awal `db.json` adalah seed/demo lama. Setelah migrasi ke PostgreSQL, gunakan Prisma seeder atau input melalui Prisma Studio; JSON Server tidak lagi menjadi backend utama.
