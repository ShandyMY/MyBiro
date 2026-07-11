# MyBiro

Sistem manajemen biro hukum sederhana (frontend + backend).

## Ringkasan

Project ini adalah aplikasi full-stack untuk manajemen kasus, konsultasi, dan pengguna (lawyer & customer). Frontend dibuat dengan React + Vite, backend menggunakan Express + MySQL.

## Fitur utama

- Autentikasi (registrasi & login)
- Manajemen lawyer, klien, dan kasus
- Modul konsultasi dan dashboard
- Upload berkas (folder `uploads/`)

## Teknologi

- Frontend: React, Vite
- Backend: Node.js, Express, MySQL
- Lainnya: Axios, Multer, JWT, dotenv

## Prasyarat

- Node.js (v16+ direkomendasikan) dan npm
- MySQL (atau MariaDB) dan akses untuk membuat database

## Struktur proyek (singkat)

- `src/` — kode frontend (React + Vite)
- `backend/` — server Express, koneksi DB, rute dan controller
- `uploads/` — file yang diupload oleh aplikasi

## Menjalankan project (lokal)

1. Clone repository dan masuk ke folder project.

2. Pasang dependensi frontend dan jalankan dev server:

```bash
npm install
npm run dev
```

Frontend akan berjalan default di `http://localhost:5173`.

3. Pasang dependensi backend dan jalankan server:

```bash
cd backend
npm install
# Untuk produksi
npm start

# Untuk development (opsional, jika ingin live-reload dan nodemon terpasang)
npx nodemon server.js
```

Backend default berjalan di `http://localhost:5000` (atau sesuai `PORT` di `.env`).

4. Contoh variabel lingkungan untuk `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_db_password
DB_NAME=mybiro_db
JWT_SECRET=your_jwt_secret
```

Pastikan membuat database dan menjalankan skrip SQL yang diperlukan (tidak disertakan di repo ini).

## Skrip NPM (root)

- `npm run dev` — jalankan Vite dev server
- `npm run build` — build produksi frontend
- `npm run preview` — preview build frontend
- `npm run lint` — jalankan ESLint

## Catatan penting

- Backend menggunakan variabel lingkungan (lihat `backend/db.js` dan `backend/server.js`).
- API base path: `http://localhost:5000/api` (default). Ubah jika `PORT` berbeda.
- Folder `uploads/` berisi file yang diupload. Pastikan hak akses filesystem memadai.

## Kontribusi

Silakan buat issue atau pull request. Sertakan deskripsi perubahan dan langkah untuk menjalankan perubahan secara lokal.

## Lisensi

Lisensi belum ditentukan. Tambahkan file `LICENSE` jika diperlukan.
